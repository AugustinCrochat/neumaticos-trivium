"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "@/components/ui/Link";
import type { Branch } from "@/lib/config";
import { useBranch } from "@/contexts/branch-context";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { DirectionsIcon } from "@/components/ui/DirectionsIcon";
import { GoogleRatingBadge } from "@/components/ui/GoogleRatingBadge";
import { km, distanciaTexto, ubicarUsuario } from "@/lib/geo";
import { REGIONES, type Region } from "@/lib/regiones";
import { BranchStatusBadge } from "./[id]/BranchStatusBadge";
import { DirectionsButton } from "./[id]/DirectionsButton";

export type SucursalItem = {
  branch: Branch;
  /** Precio del neumático más barato con stock (null si no hay datos). */
  desde: number | null;
  /** Precio del combo de alineado + balanceo para auto (null si no hay datos). */
  combo: number | null;
  /** Nombre del servicio de taller como se dice en la zona. */
  taller: string;
  /** Localidades que atiende, ya listas para mostrar. */
  zonas: string[];
};

const peso = (n: number) => `$${n.toLocaleString("es-AR")}`;

function Tarjeta({
  item,
  destacada,
  esTuya,
  distancia,
  ancha = false,
}: {
  item: SucursalItem;
  destacada: boolean;
  esTuya: boolean;
  distancia: number | null;
  /** Una sola sucursal abierta: la tarjeta ocupa el ancho, con la foto al costado en pantallas grandes. */
  ancha?: boolean;
}) {
  const { branch } = item;
  const abierta = !branch.apertura;
  const lugar = branch.neighborhood ?? branch.city;
  const tel = `tel:${branch.phone.replace(/[^\d+]/g, "")}`;
  const wa = `https://wa.me/${branch.whatsapp}?text=${encodeURIComponent(
    `¡Hola! Te escribo desde la web, sucursal ${branch.shortName}. Quería hacer una consulta.`
  )}`;

  return (
    <article
      id={`sucursal-${branch.id}`}
      className={`flex scroll-mt-24 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-shadow ${ancha ? "md:flex-row" : ""} ${
        destacada ? "border-[#ff1e00] shadow-lg shadow-[#ff1e00]/10" : "border-slate-200"
      }`}
    >
      {branch.facadePhoto ? (
        <div className={`relative aspect-[16/10] w-full ${ancha ? "md:aspect-auto md:min-h-[22rem] md:w-1/2" : ""}`}>
          <Image
            src={branch.facadePhoto}
            alt={`Fachada del local de Neumáticos Trivium ${branch.shortName}, ${branch.address}, ${branch.city}`}
            fill
            className="object-cover"
            sizes={ancha ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 400px"}
          />
        </div>
      ) : (
        <div className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-700">
          <div className="text-center">
            <Image src="/icon.svg" alt="" width={44} height={44} className="mx-auto h-11 w-11 object-contain opacity-90" />
            <p className="mt-2 text-xs font-bold uppercase tracking-widest text-orange-400">Próxima apertura</p>
          </div>
        </div>
      )}

      <div className={`flex flex-1 flex-col p-5 ${ancha ? "md:p-8" : ""}`}>
        <div className="flex flex-wrap items-center gap-2">
          {esTuya && (
            <span className="rounded-full bg-[#ff1e00]/10 px-2.5 py-0.5 text-xs font-black text-[#cc1800]">Tu sucursal</span>
          )}
          {distancia !== null && (
            <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-bold text-navy-700">
              {distanciaTexto(distancia)}
            </span>
          )}
        </div>

        <h3 className="mt-2 text-xl font-black leading-tight text-navy-900">
          <Link href={`/sucursales/${branch.id}`} className="hover:text-[#ff1e00]">
            Gomería y neumáticos en {lugar}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          {branch.address}, {branch.city}
          {branch.province !== branch.city ? `, ${branch.province}` : ""}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {abierta ? (
            <BranchStatusBadge branch={branch} />
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-sm font-bold text-orange-700">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              Abrimos {branch.apertura}
            </span>
          )}
          {abierta && branch.googleRating && !branch.provisorio && (
            <GoogleRatingBadge branchId={branch.id} className="text-sm text-slate-700" />
          )}
        </div>

        {abierta ? (
          <dl className="mt-4 space-y-1.5 text-sm">
            <div className="flex gap-2">
              <dt className="w-20 shrink-0 font-bold text-slate-400">Horario</dt>
              <dd className="text-slate-700">{branch.hours}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-20 shrink-0 font-bold text-slate-400">Teléfono</dt>
              <dd>
                <a href={tel} className="font-semibold text-slate-700 hover:text-[#ff1e00]">
                  {branch.phone}
                </a>
              </dd>
            </div>
            {item.combo !== null && (
              <div className="flex gap-2">
                <dt className="w-20 shrink-0 font-bold text-slate-400">{item.taller.split(" ")[0]}</dt>
                <dd className="text-slate-700">
                  Combo {item.taller.toLowerCase()} desde <strong>{peso(item.combo)}</strong>
                </dd>
              </div>
            )}
            {item.desde !== null && (
              <div className="flex gap-2">
                <dt className="w-20 shrink-0 font-bold text-slate-400">Neumáticos</dt>
                <dd className="text-slate-700">
                  Nuevos desde <strong>{peso(item.desde)}</strong>
                </dd>
              </div>
            )}
          </dl>
        ) : (
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            Neumáticos nuevos con stock propio y taller en {branch.address}. Todavía no atendemos acá: abrimos {branch.apertura}.
            Mientras tanto, usá la sucursal abierta que te quede más cerca.
          </p>
        )}

        {abierta && (
          <ul className="mt-4 flex flex-wrap gap-1.5 text-xs font-bold text-navy-800">
            {["Sin turno", "Colocación y válvulas sin cargo", "1 año de garantía"].map((t) => (
              <li key={t} className="rounded-full bg-slate-100 px-2.5 py-1">
                {t}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          {abierta && (
            <WhatsAppLink
              href={wa}
              className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#25d366] px-4 text-sm font-black text-white shadow-sm shadow-[#25d366]/20 transition-colors hover:bg-[#1fbd59]"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Escribir por WhatsApp
            </WhatsAppLink>
          )}
          <DirectionsButton
            lat={branch.coordinates.lat}
            lng={branch.coordinates.lng}
            label={`Neumáticos Trivium ${branch.shortName}`}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-black text-navy-900 transition-colors hover:border-[#ff1e00] hover:text-[#cc1800]"
          >
            <DirectionsIcon className="h-5 w-5 text-[#ff1e00]" />
            Cómo llegar
          </DirectionsButton>
          <Link
            href={`/sucursales/${branch.id}`}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-black px-3 text-sm font-black text-white transition-colors hover:bg-zinc-800"
          >
            Ver sucursal
          </Link>
        </div>
      </div>
    </article>
  );
}

/**
 * Sucursal que todavía no abrió: tarjeta compacta, sin repetir el mismo párrafo en cada una.
 * No manda a otra ciudad (Córdoba queda a cientos de km): invita a ver precios y a pedir el aviso de apertura.
 */
function TarjetaProxima({ item, distancia, ancha = false }: { item: SucursalItem; distancia: number | null; ancha?: boolean }) {
  const { branch } = item;
  const lugar = branch.neighborhood ?? branch.city;
  const avisar = `https://wa.me/${branch.whatsapp}?text=${encodeURIComponent(
    `¡Hola! Quiero que me avisen cuando abra la sucursal ${branch.shortName} (${branch.address}).`
  )}`;
  return (
    <article id={`sucursal-${branch.id}`} className={`flex scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${ancha ? "md:flex-row" : ""}`}>
      {branch.facadePhoto ? (
        <div className={`relative aspect-[16/9] w-full ${ancha ? "md:aspect-auto md:min-h-[22rem] md:w-1/2" : ""}`}>
          <Image
            src={branch.facadePhoto}
            alt={`Fachada del local de Neumáticos Trivium ${branch.shortName}, ${branch.address}, ${branch.city}`}
            fill
            className="object-cover"
            sizes={ancha ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 400px"}
          />
          <span className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-black/80 px-3 py-1 text-xs font-black uppercase tracking-wide text-white backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-[#ff1e00]" />
            Abrimos {branch.apertura}
          </span>
        </div>
      ) : (
        <div className="flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-700">
          <p className="text-xs font-bold uppercase tracking-widest text-orange-400">Abrimos {branch.apertura}</p>
        </div>
      )}
      <div className={`flex flex-1 flex-col p-5 ${ancha ? "md:justify-center md:p-8" : ""}`}>
        <h3 className="text-lg font-black leading-tight text-navy-900">
          <Link href={`/sucursales/${branch.id}`} className="hover:text-[#ff1e00]">
            Gomería y neumáticos en {lugar}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          {branch.address}, {branch.city}
          {branch.province !== branch.city ? `, ${branch.province}` : ""}
          {distancia !== null && <span className="font-bold text-navy-700"> · {distanciaTexto(distancia)}</span>}
        </p>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
          <WhatsAppLink
            href={avisar}
            className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#25d366] px-4 text-sm font-black text-white transition-colors hover:bg-[#1fbd59]"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Avisame cuando abra
          </WhatsAppLink>
          <DirectionsButton
            lat={branch.coordinates.lat}
            lng={branch.coordinates.lng}
            label={`Neumáticos Trivium ${branch.shortName}`}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-black text-navy-900 transition-colors hover:border-[#ff1e00] hover:text-[#cc1800]"
          >
            <DirectionsIcon className="h-5 w-5 text-[#ff1e00]" />
            Ubicación
          </DirectionsButton>
          <Link
            href={`/sucursales/${branch.id}`}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-black px-3 text-sm font-black text-white transition-colors hover:bg-zinc-800"
          >
            Ver sucursal
          </Link>
        </div>
      </div>
    </article>
  );
}

type Grupo = { region: Region; items: { item: SucursalItem; d: number | null }[]; distancia: number | null };

/** Clases de la grilla según cuántas sucursales tiene la ciudad: una sola ocupa el ancho, dos van en mitades. */
function grilla(n: number) {
  if (n === 1) return "grid grid-cols-1 gap-5";
  if (n === 2) return "grid grid-cols-1 gap-5 md:grid-cols-2";
  return "grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3";
}

function resumenCiudad(items: SucursalItem[]) {
  const abiertas = items.filter((i) => !i.branch.apertura).length;
  const proximas = items.filter((i) => i.branch.apertura);
  const partes: string[] = [];
  if (abiertas) partes.push(abiertas === 1 ? "1 sucursal abierta" : `${abiertas} sucursales abiertas`);
  if (proximas.length) {
    const cuando = [...new Set(proximas.map((i) => i.branch.apertura))].join(" y ");
    partes.push(proximas.length === 1 ? `1 abre ${cuando}` : `${proximas.length} abren ${cuando}`);
  }
  return partes.join(" · ");
}

/**
 * Las sucursales como tarjetas, agrupadas por ciudad (Córdoba, Buenos Aires, Santa Fe), antes que el mapa:
 * lo que la gente viene a buscar es la dirección, el horario y el botón de cómo llegar, no explorar un mapa.
 * Con la ubicación del usuario, las ciudades se ordenan por cercanía; si no, primero la que ya eligió y las que ya atienden.
 */
export function ListaSucursales({ items }: { items: SucursalItem[] }) {
  const { selectedBranch, hasConfirmedBranch } = useBranch();
  const [ubicacion, setUbicacion] = useState<{ lat: number; lng: number } | null>(null);
  const [estado, setEstado] = useState<"idle" | "buscando" | "listo" | "error">("idle");

  const grupos = useMemo<Grupo[]>(() => {
    const porAbrir = (i: SucursalItem) => (i.branch.apertura ? 1 : 0);
    const gs: Grupo[] = REGIONES.map((region) => {
      const conDistancia = items
        .filter((i) => region.branchIds.includes(i.branch.id))
        .map((item) => ({ item, d: ubicacion ? km(ubicacion, item.branch.coordinates) : null }))
        // Dentro de la ciudad: las que ya atienden primero y, con ubicación, la más cercana.
        .sort((a, b) => porAbrir(a.item) - porAbrir(b.item) || (a.d ?? 0) - (b.d ?? 0));
      return { region, items: conDistancia, distancia: conDistancia.length && ubicacion ? Math.min(...conDistancia.map((x) => x.d ?? Infinity)) : null };
    }).filter((g) => g.items.length > 0);
    const abierta = (g: Grupo) => (g.items.some((x) => !x.item.branch.apertura) ? 0 : 1);
    return gs.sort((a, b) => {
      if (ubicacion) return (a.distancia ?? 0) - (b.distancia ?? 0);
      if (hasConfirmedBranch) {
        if (a.region.branchIds.includes(selectedBranch.id)) return -1;
        if (b.region.branchIds.includes(selectedBranch.id)) return 1;
      }
      return abierta(a) - abierta(b);
    });
  }, [items, ubicacion, hasConfirmedBranch, selectedBranch.id]);

  const destacadaId = ubicacion ? grupos[0]?.items.find((x) => !x.item.branch.apertura)?.item.branch.id : undefined;

  async function ubicar() {
    setEstado("buscando");
    try {
      setUbicacion(await ubicarUsuario());
      setEstado("listo");
      requestAnimationFrame(() => document.getElementById("lista-sucursales")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch {
      setEstado("error");
    }
  }

  return (
    <section id="lista-sucursales" className="scroll-mt-20">
      <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/local-trivium-negro.svg" alt="" aria-hidden="true" className="h-12 w-auto shrink-0" />
        <button
          type="button"
          onClick={ubicar}
          disabled={estado === "buscando"}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#ff1e00] px-4 text-sm font-black text-white shadow-sm transition-colors hover:bg-[#cc1800] disabled:cursor-wait disabled:opacity-80"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 8a4 4 0 100 8 4 4 0 000-8zm8.94 3A8.994 8.994 0 0013 3.06V1h-2v2.06A8.994 8.994 0 003.06 11H1v2h2.06A8.994 8.994 0 0011 20.94V23h2v-2.06A8.994 8.994 0 0020.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z" />
          </svg>
          {estado === "buscando" ? "Buscando…" : "Usar mi ubicación"}
        </button>
        <p className="text-sm font-semibold text-slate-700">
          {ubicacion ? "Ciudades y sucursales ordenadas por distancia desde tu ubicación." : "Elegí tu ciudad."}
        </p>
      </div>
      {estado === "error" && (
        <p role="status" className="mb-4 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-700">
          No pudimos obtener tu ubicación. Elegí tu ciudad de la lista.
        </p>
      )}

      {/* Atajos a cada ciudad. */}
      <nav aria-label="Ciudades con sucursal" className="mb-8 flex flex-wrap gap-2">
        {grupos.map(({ region, items: its }) => (
          <a
            key={region.slug}
            href={`#ciudad-${region.slug}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-black text-navy-900 transition-colors hover:border-[#ff1e00] hover:text-[#cc1800]"
          >
            {region.nombre}
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">{its.length}</span>
          </a>
        ))}
      </nav>

      <div className="space-y-12">
        {grupos.map(({ region, items: its }) => (
          <div key={region.slug} id={`ciudad-${region.slug}`} className="scroll-mt-24">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
              <div>
                <h2 className="text-2xl font-black text-navy-900 md:text-3xl">{region.nombre}</h2>
                <p className="text-sm text-slate-600">{resumenCiudad(its.map((x) => x.item))}</p>
              </div>
              <Link href={`/${region.slug}`} className="text-sm font-black text-[#cc1800] underline underline-offset-4 hover:text-[#ff1e00]">
                Neumáticos en {region.nombre} →
              </Link>
            </div>
            <div className={grilla(its.length)}>
              {its.map(({ item, d }) =>
                item.branch.apertura ? (
                  <TarjetaProxima key={item.branch.id} item={item} distancia={d} ancha={its.length === 1} />
                ) : (
                  <Tarjeta
                    key={item.branch.id}
                    item={item}
                    ancha={its.length === 1}
                    destacada={item.branch.id === destacadaId}
                    esTuya={hasConfirmedBranch && item.branch.id === selectedBranch.id}
                    distancia={d}
                  />
                )
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
