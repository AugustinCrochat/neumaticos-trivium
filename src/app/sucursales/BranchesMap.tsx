"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "@/components/ui/Link";
import maplibregl, { type ExpressionSpecification, type Map, type Marker } from "maplibre-gl";
import type { Branch } from "@/lib/config";
import { km, ubicarUsuario } from "@/lib/geo";
import { useBranch } from "@/contexts/branch-context";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { DirectionsIcon } from "@/components/ui/DirectionsIcon";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

/** Ciudad (aglomeración) para los atajos del mapa: encuadra sus sucursales de una vez. */
export type GrupoMapa = { id: string; nombre: string; branchIds: string[] };

type BranchesMapProps = {
  branches: Branch[];
  /** Ciudades con sucursal: botones arriba del mapa que encuadran cada una. Sin esto, solo se ve el encuadre general. */
  grupos?: GrupoMapa[];
  /** Muestra la grilla de tarjetas debajo del mapa (default). En /sucursales las tarjetas van arriba. */
  conLista?: boolean;
};

type UserLocation = { lat: number; lng: number };

const MAPTILER_KEY = "rZs55HHnOgNdmSMB2Jkn";
const MAP_STYLE_URL = `https://api.maptiler.com/maps/streets-v2/style.json?key=${MAPTILER_KEY}`;
const ARGENTINA_MIN_ZOOM = 3.5;
const MAP_LOCALE = {
  "CooperativeGesturesHandler.WindowsHelpText": "Usa Ctrl + scroll para acercar o alejar el mapa",
  "CooperativeGesturesHandler.MacHelpText": "Usa ⌘ + scroll para acercar o alejar el mapa",
  "CooperativeGesturesHandler.MobileHelpText": "Usa dos dedos para mover el mapa",
};

// Valor por defecto estable: un `= []` en los parámetros crea un array nuevo en
// cada render y, si está en las dependencias del efecto que crea el mapa, cada
// cambio de estado destruiría el mapa y lo recrearía.
const SIN_GRUPOS: GrupoMapa[] = [];
const MAPA_TARDA_MS = 12000;

function getBranchLngLat(branch: Branch): [number, number] {
  return [branch.coordinates.lng, branch.coordinates.lat];
}

// Pines de sucursal como capas nativas del mapa (fuente GeoJSON + symbol
// layers), NO como maplibregl.Marker: el Marker reposiciona un <div> por CSS en
// cada frame y su smartWrap podía dejar el pin corrido de su ubicación real en
// un zoom-out rápido (se vio con San Justo, dos veces). Una capa GL la
// posiciona el renderer a partir de la fuente + cámara, sin estado en JS.
const pinImageExpr = (activeId: string): ExpressionSpecification => [
  "case",
  ["==", ["get", "id"], activeId], "pin-sucursal-activa",
  ["==", ["get", "proxima"], true], "pin-sucursal-proxima",
  "pin-sucursal",
];
const pinSizeExpr = (activeId: string): ExpressionSpecification => [
  "case", ["==", ["get", "id"], activeId], 1.12, 1,
];
const PIN_BORDER = "#000000";
const PIN_BORDER_ACTIVE = "#ff1e00";
// Todavía no abrió: borde gris y punteado, para que no parezca un local en funcionamiento.
const PIN_BORDER_PROXIMA = "#71717a";

// Dibuja la insignia (cuadrado blanco redondeado con borde, logo y puntero) a
// 2x para pantallas retina; se registra con pixelRatio 2 (52×60 px CSS).
function drawPinImage(logo: HTMLImageElement, borderColor: string, punteado = false) {
  const ratio = 2;
  const w = 56;
  const h = 66;
  const canvas = document.createElement("canvas");
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(ratio, ratio);
  const box = 52;
  const x0 = (w - box) / 2;
  const y0 = 2;
  ctx.shadowColor = "rgba(10,26,48,0.35)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x0 + 1, y0 + 1, box - 2, box - 2, 15);
  ctx.fill();
  ctx.shadowColor = "transparent";
  if (punteado) ctx.setLineDash([5, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
  const pad = 8;
  const inner = box - pad * 2;
  const scale = Math.min(inner / logo.naturalWidth, inner / logo.naturalHeight);
  const lw = logo.naturalWidth * scale;
  const lh = logo.naturalHeight * scale;
  ctx.drawImage(logo, x0 + (box - lw) / 2, y0 + (box - lh) / 2, lw, lh);
  ctx.fillStyle = borderColor;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 6, y0 + box - 1);
  ctx.lineTo(w / 2 + 6, y0 + box - 1);
  ctx.lineTo(w / 2, y0 + box + 8);
  ctx.closePath();
  ctx.fill();
  return { data: ctx.getImageData(0, 0, canvas.width, canvas.height), ratio };
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function createUserMarkerElement() {
  const wrapper = document.createElement("div");
  wrapper.className = "trivium-user-pin";
  wrapper.setAttribute("aria-label", "Tu ubicacion");
  return wrapper;
}

type BranchSummaryProps = {
  branch: Branch;
  isActive: boolean;
  isSelected: boolean;
  onSelectBranch: (branch: Branch) => void;
};

function BranchSummary({
  branch,
  isActive,
  isSelected,
  onSelectBranch,
}: BranchSummaryProps) {
  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-all ${
        isActive
          ? "border-orange-500 shadow-xl shadow-orange-500/10"
          : "border-slate-200 hover:border-navy-200"
      }`}
    >
      {branch.facadePhoto && (
        // aspect-[4/3]: es la proporción real de la foto — con una altura fija
        // (antes h-44) se recortaba de más según el ancho de la tarjeta.
        <div className="relative aspect-[4/3] w-full">
          <Image
            src={branch.facadePhoto}
            alt={`Fachada del local de Neumáticos Trivium ${branch.shortName}`}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 512px"
          />
        </div>
      )}
      <div className="p-5">
      <button
        type="button"
        onClick={() => onSelectBranch(branch)}
        className="flex w-full items-start gap-4 text-left"
      >
        <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-navy-50">
          <Image src="/icon.svg" alt="" width={32} height={32} className="h-8 w-8 object-contain" />
        </span>
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-2">
            <span className="block text-lg font-black text-navy-900">{branch.shortName}</span>
            {isSelected && (
              <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-700">
                Tu sucursal
              </span>
            )}
          </span>
          <span className="mt-1 block text-sm text-slate-600">{branch.address}</span>
          <span className="block text-sm text-slate-600">{branch.city}</span>
        </span>
      </button>

      {branch.apertura ? (
        <p className="mt-4 rounded-xl bg-orange-50 px-3 py-2 text-sm font-bold text-orange-700">
          Próxima apertura: abrimos {branch.apertura}.
        </p>
      ) : (
      <dl className="mt-4 grid grid-cols-1 gap-3 text-sm">
        <div>
          <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">
            Horarios
          </dt>
          <dd className="mt-0.5 text-slate-700">{branch.hours}</dd>
        </div>
        <div>
          <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">
            Telefono
          </dt>
          <dd className="mt-0.5 text-slate-700">{branch.phone}</dd>
        </div>
      </dl>
      )}

      <div className={`mt-5 grid grid-cols-1 gap-2 ${branch.apertura ? "" : "sm:grid-cols-2"}`}>
        {!branch.apertura && <WhatsAppLink
          href={`https://wa.me/${branch.whatsapp}`}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#25d366] px-4 py-2.5 text-sm font-black text-white shadow-sm shadow-[#25d366]/20 transition-colors hover:bg-[#1fbd59]"
        >
          <WhatsAppIcon className="mr-2 h-5 w-5" />
          WhatsApp
        </WhatsAppLink>}
        <a
          href={branch.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-navy-200 bg-white px-4 py-2.5 text-sm font-black text-navy-900 shadow-sm transition-colors hover:border-orange-500 hover:bg-orange-50 hover:text-orange-700"
        >
          <DirectionsIcon className="mr-2 h-6 w-6" />
          Cómo llegar
        </a>
      </div>

      <Link
        href={`/sucursales/${branch.id}`}
        className="mt-2 inline-flex w-full min-h-11 items-center justify-center gap-1.5 rounded-xl bg-black px-4 py-2.5 text-sm font-black text-white transition-colors hover:bg-black"
      >
        Ver información de la sucursal
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </Link>
      </div>
    </article>
  );
}

/** Encuadra un conjunto de sucursales (y, si se pasa, al usuario) con un padding que el mapa pueda cumplir. */
function encuadrar(map: Map, puntos: [number, number][], maxZoom: number) {
  if (puntos.length === 0) return;
  const bounds = new maplibregl.LngLatBounds(puntos[0], puntos[0]);
  puntos.forEach((p) => bounds.extend(p));
  // Con un padding fijo, un mapa más bajo/angosto no puede "contener" los bounds
  // y MapLibre deja la cámara quieta sin avisar: el padding se limita al tamaño real.
  const { clientWidth, clientHeight } = map.getContainer();
  // Lo que tapa el mapa: los botones de arriba, la tarjeta de la sucursal (a la derecha en pantallas grandes)
  // o el popup compacto (abajo en el celular). Los pines tienen que quedar en la parte libre.
  const grande = clientWidth >= 1024;
  const padX = Math.min(90, Math.floor(clientWidth * 0.12));
  const padY = Math.min(70, Math.floor(clientHeight * 0.1));
  const padding = {
    top: padY + (grande ? 50 : 125),
    left: padX,
    right: padX + (grande ? 420 : 0),
    bottom: padY + (grande ? 0 : 80),
  };
  map.resize();
  // essential: false → con "reducir movimiento" activado la cámara salta sin animar.
  map.fitBounds(bounds, { padding, maxZoom, essential: false });
}

export function BranchesMap({ branches, grupos = SIN_GRUPOS, conLista = true }: BranchesMapProps) {
  const { selectedBranch, hasConfirmedBranch } = useBranch();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const userMarkerRef = useRef<Marker | null>(null);
  const activeIdRef = useRef<string>("");
  const selectRef = useRef<(branch: Branch) => void>(() => {});
  const [activeBranchId, setActiveBranchId] = useState<string | null>(null);
  const [grupoId, setGrupoId] = useState<string>(() => (hasConfirmedBranch ? grupos.find((g) => g.branchIds.includes(selectedBranch.id))?.id : undefined) ?? "todas");
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [geoStatus, setGeoStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [geoError, setGeoError] = useState("");
  const [mapaFallo, setMapaFallo] = useState(false);

  const activeBranch = useMemo(
    () =>
      branches.find((branch) => branch.id === (activeBranchId ?? selectedBranch.id)) ??
      branches[0],
    [activeBranchId, branches, selectedBranch.id]
  );

  const sortedBranches = useMemo(() => {
    return [...branches].sort((a, b) => {
      if (a.id === activeBranch.id) return -1;
      if (b.id === activeBranch.id) return 1;
      return a.shortName.localeCompare(b.shortName);
    });
  }, [activeBranch.id, branches]);

  // Encuadre inicial (se decide una sola vez): con una sucursal ya elegida, su ciudad; si no, todas las
  // sucursales a la vez (antes arrancaba cerca de una sola y las demás ni se veían).
  const [grupoInicial] = useState(() =>
    hasConfirmedBranch ? grupos.find((g) => g.branchIds.includes(selectedBranch.id)) : undefined
  );

  const puntosDe = (ids: string[] | null) =>
    (ids ? branches.filter((b) => ids.includes(b.id)) : branches).map(getBranchLngLat);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const contenedor = mapContainerRef.current;

    const map = new maplibregl.Map({
      container: contenedor,
      style: MAP_STYLE_URL,
      center: getBranchLngLat(branches[0]),
      zoom: 5,
      minZoom: ARGENTINA_MIN_ZOOM,
      maxZoom: 17,
      cooperativeGestures: true,
      // Sin copias del mundo no hay smartWrap que corra un pin ±360°; solo se muestra Argentina.
      renderWorldCopies: false,
      locale: MAP_LOCALE,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false, visualizePitch: false }), "top-right");
    map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-left");

    // Si el proveedor de mapas no responde (o está bloqueado), se avisa y se ofrecen los enlaces a Google Maps.
    const timer = window.setTimeout(() => { if (!map.loaded()) setMapaFallo(true); }, MAPA_TARDA_MS);
    map.on("error", (e) => {
      const status = (e.error as { status?: number } | undefined)?.status;
      if (!map.isStyleLoaded() && (status === undefined || status >= 400)) setMapaFallo(true);
    });

    // El contenedor cambia de tamaño al girar el celular o al abrir/cerrar paneles: el mapa lo sigue solo.
    const observer = new ResizeObserver(() => map.resize());
    observer.observe(contenedor);

    map.on("load", () => {
      window.clearTimeout(timer);
      setMapaFallo(false);
      map.resize();
      encuadrar(map, grupoInicial ? puntosDe(grupoInicial.branchIds) : puntosDe(null), grupoInicial ? 13 : 12);

      loadImage("/pin-trivium.png")
        .then((logo) => {
          const imagenes: [string, ReturnType<typeof drawPinImage>][] = [
            ["pin-sucursal", drawPinImage(logo, PIN_BORDER)],
            ["pin-sucursal-activa", drawPinImage(logo, PIN_BORDER_ACTIVE)],
            ["pin-sucursal-proxima", drawPinImage(logo, PIN_BORDER_PROXIMA, true)],
          ];
          imagenes.forEach(([nombre, img]) => {
            if (!map.hasImage(nombre)) map.addImage(nombre, img.data, { pixelRatio: img.ratio });
          });

          map.addSource("branches", {
            type: "geojson",
            data: {
              type: "FeatureCollection",
              features: branches.map((branch) => ({
                type: "Feature",
                properties: {
                  id: branch.id,
                  proxima: !!branch.apertura,
                  name: branch.apertura ? `${branch.shortName} · abre ${branch.apertura}` : branch.shortName,
                },
                geometry: { type: "Point", coordinates: getBranchLngLat(branch) },
              })),
            },
          });
          map.addLayer({
            id: "branches-label",
            type: "symbol",
            source: "branches",
            layout: {
              "text-field": ["get", "name"],
              "text-size": 12,
              "text-offset": [0, 0.6],
              "text-anchor": "top",
              "text-allow-overlap": false,
              "text-optional": true,
            },
            paint: { "text-color": "#000000", "text-halo-color": "#ffffff", "text-halo-width": 2 },
          });
          map.addLayer({
            id: "branches-icon",
            type: "symbol",
            source: "branches",
            layout: {
              "icon-image": pinImageExpr(activeIdRef.current),
              "icon-size": pinSizeExpr(activeIdRef.current),
              "icon-anchor": "bottom",
              "icon-allow-overlap": true,
            },
          });
          map.on("click", "branches-icon", (e) => {
            const id = e.features?.[0]?.properties?.id;
            const branch = branches.find((b) => b.id === id);
            if (branch) selectRef.current(branch);
          });
          map.on("mouseenter", "branches-icon", () => { map.getCanvas().style.cursor = "pointer"; });
          map.on("mouseleave", "branches-icon", () => { map.getCanvas().style.cursor = ""; });
        })
        .catch(() => {});
    });

    mapRef.current = map;

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      userMarkerRef.current?.remove();
      userMarkerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // El mapa se crea una sola vez: los cambios de selección van por refs y efectos aparte.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Resalta el pin de la sucursal activa: las expresiones de la capa leen el id
  // activo, así que se vuelven a setear con el valor nuevo.
  // El click en un pin (registrado una sola vez al crear el mapa) llama siempre a la versión vigente.
  useEffect(() => {
    selectRef.current = selectBranch;
  });

  useEffect(() => {
    activeIdRef.current = activeBranch.id;
    const map = mapRef.current;
    if (!map || !map.getLayer("branches-icon")) return;
    map.setLayoutProperty("branches-icon", "icon-image", pinImageExpr(activeBranch.id));
    map.setLayoutProperty("branches-icon", "icon-size", pinSizeExpr(activeBranch.id));
  }, [activeBranch.id]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !userLocation) return;

    userMarkerRef.current?.remove();
    userMarkerRef.current = new maplibregl.Marker({
      element: createUserMarkerElement(),
      anchor: "center",
    })
      .setLngLat([userLocation.lng, userLocation.lat])
      .addTo(map);
  }, [userLocation]);

  if (!activeBranch) return null;

  function selectBranch(branch: Branch) {
    setActiveBranchId(branch.id);
    const grupo = grupos.find((g) => g.branchIds.includes(branch.id));
    if (grupo) setGrupoId(grupo.id);
    mapRef.current?.flyTo({
      center: getBranchLngLat(branch),
      zoom: Math.max(mapRef.current.getZoom(), 13),
      essential: false,
    });
  }

  /** Botón de ciudad: encuadra sus sucursales y deja activa la que ya atiende (o la primera). */
  function irAGrupo(id: string) {
    setGrupoId(id);
    const map = mapRef.current;
    if (id === "todas") {
      if (map) encuadrar(map, puntosDe(null), 12);
      return;
    }
    const grupo = grupos.find((g) => g.id === id);
    if (!grupo) return;
    const delGrupo = branches.filter((b) => grupo.branchIds.includes(b.id));
    const activa = delGrupo.find((b) => !b.apertura) ?? delGrupo[0];
    if (activa) setActiveBranchId(activa.id);
    if (map) encuadrar(map, puntosDe(grupo.branchIds), 13);
  }

  async function locateNearestBranch() {
    setGeoStatus("loading");
    setGeoError("");
    try {
      const ubicacion = await ubicarUsuario();
      const nearestBranch = branches.reduce((nearest, branch) =>
        km(ubicacion, branch.coordinates) < km(ubicacion, nearest.coordinates) ? branch : nearest
      , branches[0]);
      setUserLocation(ubicacion);
      setActiveBranchId(nearestBranch.id);
      const grupo = grupos.find((g) => g.branchIds.includes(nearestBranch.id));
      if (grupo) setGrupoId(grupo.id);
      setGeoStatus("ready");
      const map = mapRef.current;
      if (map) encuadrar(map, [[ubicacion.lng, ubicacion.lat], getBranchLngLat(nearestBranch)], 13);
    } catch (error) {
      setGeoStatus("error");
      setGeoError(
        error instanceof Error && error.message === "sin-geolocalizacion"
          ? "Tu navegador no permite obtener la ubicación."
          : "No pudimos acceder a tu ubicación."
      );
    }
  }

  return (
    <section className="bg-slate-50" aria-label="Mapa de sucursales">
      <div className="max-w-7xl xl:max-w-[112.5rem] xl:px-8 2xl:px-10 mx-auto px-4 py-8 md:py-10">
        <div className="grid grid-cols-1 gap-6">
          <div className="relative isolate h-[54vh] min-h-[360px] max-h-[520px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 shadow-xl shadow-slate-200/80 md:h-[720px] md:max-h-none">
            <div ref={mapContainerRef} className="absolute inset-0 min-h-full w-full" />
            <div className="absolute left-3 top-3 z-10 flex max-w-[calc(100%-4.5rem)] flex-col items-start gap-2 md:left-4 md:top-4 md:max-w-[calc(100%-5rem)] md:flex-row md:flex-wrap md:items-center">
              <button
                type="button"
                onClick={locateNearestBranch}
                className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-black shadow-xl md:px-4 md:py-3 md:text-sm transition-all active:scale-[0.98] disabled:cursor-wait disabled:opacity-80 ${
                  hasConfirmedBranch
                    ? "bg-black text-white hover:bg-zinc-800"
                    : "bg-[#ff1e00] text-white ring-4 ring-[#ff1e00]/30 hover:bg-[#cc1800]"
                }`}
                disabled={geoStatus === "loading"}
              >
                <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 8a4 4 0 100 8 4 4 0 000-8zm8.94 3A8.994 8.994 0 0013 3.06V1h-2v2.06A8.994 8.994 0 003.06 11H1v2h2.06A8.994 8.994 0 0011 20.94V23h2v-2.06A8.994 8.994 0 0020.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z" />
                </svg>
                {geoStatus === "loading" ? "Buscando..." : "Sucursal más cercana"}
              </button>
              {grupos.length > 1 && (
                <div role="group" aria-label="Ver por ciudad" className="flex flex-nowrap gap-0.5 rounded-xl bg-white/95 p-1 shadow-xl md:gap-1">
                  {[{ id: "todas", nombre: "Todas" }, ...grupos].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      aria-pressed={grupoId === g.id}
                      onClick={() => irAGrupo(g.id)}
                      className={`min-h-9 whitespace-nowrap rounded-lg px-2 text-xs font-black transition-colors md:min-h-10 md:px-3 md:text-sm ${
                        grupoId === g.id ? "bg-black text-white" : "text-navy-900 hover:bg-slate-100"
                      }`}
                    >
                      {g.nombre}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {geoError && (
              <p role="status" className="absolute left-3 top-28 z-10 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-700 shadow-lg md:top-20">
                {geoError}
              </p>
            )}
            {mapaFallo && (
              <div role="alert" className="absolute inset-0 z-20 flex items-center justify-center bg-slate-100/95 p-6">
                <div className="max-w-md text-center">
                  <p className="font-black text-navy-900">No pudimos cargar el mapa.</p>
                  <p className="mt-1 text-sm text-slate-600">Podés abrir cada sucursal directo en Google Maps:</p>
                  <ul className="mt-3 flex flex-wrap justify-center gap-2">
                    {branches.map((b) => (
                      <li key={b.id}>
                        <a
                          href={b.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-black text-navy-900 hover:border-[#ff1e00]"
                        >
                          {b.shortName}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            {/* Mobile: popup compacto con "Cómo llegar" a mano apenas se toca un
                pin — antes solo existía la tarjeta completa de abajo (hidden
                lg:block), así que en el celular había que bajar a buscarla. */}
            <div className="pointer-events-auto absolute inset-x-4 bottom-4 z-10 lg:hidden">
              <div className="flex items-center gap-3 rounded-2xl border border-orange-500 bg-white p-3 shadow-xl shadow-orange-500/10">
                <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-navy-50">
                  <Image src="/icon.svg" alt="" width={28} height={28} className="h-7 w-7 object-contain" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black text-navy-900">{activeBranch.shortName}</p>
                  <p className="truncate text-xs text-slate-500">
                    {activeBranch.apertura ? `Abrimos ${activeBranch.apertura} · ` : ""}
                    {activeBranch.address}
                  </p>
                </div>
                <a
                  href={activeBranch.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Cómo llegar"
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-3.5 text-xs font-black text-white transition-colors hover:bg-orange-600"
                >
                  <DirectionsIcon className="h-5 w-5" />
                  Cómo llegar
                </a>
              </div>
            </div>

            <div className="pointer-events-auto absolute bottom-5 right-5 z-10 hidden w-[min(390px,calc(100%-40px))] lg:block">
              <BranchSummary
                branch={activeBranch}
                isActive
                isSelected={selectedBranch.id === activeBranch.id}
                onSelectBranch={selectBranch}
              />
            </div>
          </div>

          <div className={`grid grid-cols-1 content-start gap-4 lg:grid-cols-2 ${conLista ? "" : "hidden"}`}>
            {sortedBranches.map((branch) => (
              <BranchSummary
                key={branch.id}
                branch={branch}
                isActive={branch.id === activeBranch.id}
                isSelected={selectedBranch.id === branch.id}
                onSelectBranch={selectBranch}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
