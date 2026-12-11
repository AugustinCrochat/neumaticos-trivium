"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "@/components/ui/Link";
import { medidaQueryHref } from "@/lib/medida-query";
import type { ContentResult } from "@/lib/search-content";
import { ProductCard } from "@/components/ui/ProductCard";
import { AccessoryCard } from "@/components/ui/AccessoryCard";
import type { TireProduct, Accessory } from "@/lib/types";
import { WhatsAppSucursal } from "@/components/ui/SucursalBits";
import { MEDIDAS_PRIORITARIAS, formatSize, sizeSlug } from "@/lib/tire-sizes";

/** Campo para volver a buscar: formulario GET común, con carga completa como el resto de las búsquedas. */
function OtraBusqueda({ inicial = "" }: { inicial?: string }) {
  return (
    <form action="/busqueda" method="get" role="search" className="flex w-full max-w-xl gap-2">
      <input
        type="search"
        name="q"
        defaultValue={inicial}
        required
        aria-label="Buscar"
        placeholder="Medida, auto o marca: 175/65 R14, Gol Trend…"
        className="min-h-12 min-w-0 flex-1 rounded-xl border-2 border-navy-900 bg-white px-4 text-base text-navy-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
      />
      <button type="submit" className="min-h-12 shrink-0 rounded-xl bg-orange-500 px-5 text-sm font-black text-white hover:bg-orange-600">
        Buscar
      </button>
    </form>
  );
}

/** Medidas más pedidas: la salida más común cuando una búsqueda no encuentra nada. */
function MedidasPedidas() {
  return (
    <ul className="flex flex-wrap justify-center gap-2">
      {MEDIDAS_PRIORITARIAS.slice(0, 12).map((m) => (
        <li key={sizeSlug(m)}>
          <Link href={`/neumaticos/${sizeSlug(m)}`} className="inline-block rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-bold text-slate-700 hover:border-orange-400 hover:text-orange-600">
            {formatSize(m)}
          </Link>
        </li>
      ))}
    </ul>
  );
}

type Match = { type: "tire"; item: TireProduct } | { type: "accessory"; item: Accessory };

export function BusquedaClient() {
  const query = useSearchParams().get("q")?.trim() ?? "";
  const medidaHref = medidaQueryHref(query);
  // `done` guarda la consulta ya resuelta: mientras no coincida con `query`
  // se muestra "Buscando…" sin tener que resetear estado dentro del efecto.
  const [state, setState] = useState<{ done: string; matches: Match[]; content: ContentResult[]; failed: boolean }>({
    done: "",
    matches: [],
    content: [],
    failed: false,
  });

  useEffect(() => {
    // Una medida pegada (/busqueda?q=1756514) se resuelve como búsqueda por medida.
    if (medidaHref) {
      window.location.replace(medidaHref);
      return;
    }
    if (!query) return;
    let cancelled = false;
    fetch(`/api/search?q=${encodeURIComponent(query)}&full=1`)
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((data: { matches: Match[]; content?: ContentResult[] }) => {
        if (!cancelled) setState({ done: query, matches: data.matches, content: data.content ?? [], failed: false });
      })
      .catch(() => {
        if (!cancelled) setState({ done: query, matches: [], content: [], failed: true });
      });
    return () => {
      cancelled = true;
    };
  }, [query, medidaHref]);

  if (!query) {
    return (
      <div className="max-w-7xl xl:max-w-[112.5rem] xl:px-8 2xl:px-10 mx-auto flex flex-col items-center gap-6 px-4 py-16 text-center">
        <h1 className="text-2xl md:text-3xl font-black text-navy-900">¿Qué estás buscando?</h1>
        <OtraBusqueda />
        <div>
          <p className="mb-3 text-sm font-bold text-slate-500">Medidas más pedidas</p>
          <MedidasPedidas />
        </div>
      </div>
    );
  }

  if (medidaHref || state.done !== query) {
    return <div className="max-w-7xl xl:max-w-[112.5rem] xl:px-8 2xl:px-10 mx-auto px-4 py-20 text-center text-slate-400">Buscando…</div>;
  }

  const { matches, failed } = state;
  // Las fichas de auto van arriba de todo: quien escribe "gol trend" busca la medida de su auto.
  const autos = state.content.filter((c) => c.kind === "Auto");
  const content = state.content.filter((c) => c.kind !== "Auto");

  return (
    <div className="max-w-7xl xl:max-w-[112.5rem] xl:px-8 2xl:px-10 mx-auto px-4 py-8">
      <h1 className="text-2xl md:text-3xl font-black text-navy-900 mb-1">
        Resultados para &quot;{query}&quot;
      </h1>
      {!failed && (
        <p className="text-slate-500 mb-6">
          {matches.length} producto{matches.length !== 1 ? "s" : ""}{autos.length > 0 ? ` y ${autos.length} auto${autos.length !== 1 ? "s" : ""}` : ""}{content.length > 0 ? ` y ${content.length} nota${content.length !== 1 ? "s" : ""} o página${content.length !== 1 ? "s" : ""}` : ""}
        </p>
      )}

      {failed ? (
        <div className="py-20 text-center">
          <p className="text-slate-500 font-medium">No pudimos buscar ahora. Probá de nuevo en un momento.</p>
        </div>
      ) : matches.length === 0 && content.length === 0 && autos.length === 0 ? (
        <div className="flex flex-col items-center gap-6 py-12 text-center">
          <div>
            <p className="font-bold text-navy-900">No encontramos nada para &quot;{query}&quot;.</p>
            <p className="mt-1 text-sm text-slate-500">Probá con la medida (está en el costado de la cubierta), el auto o la marca.</p>
          </div>
          <OtraBusqueda inicial={query} />
          <div>
            <p className="mb-3 text-sm font-bold text-slate-500">Medidas más pedidas</p>
            <MedidasPedidas />
          </div>
          <WhatsAppSucursal
            texto={`Hola, busqué "${query}" en la web y no lo encontré. ¿Me pueden ayudar?`}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#25D366] px-5 text-sm font-black text-white hover:bg-[#1ebe57]"
          >
            Preguntanos por WhatsApp
          </WhatsAppSucursal>
        </div>
      ) : (
        <>
        {autos.length > 0 && (
          <section className="mb-10">
            <h2 className="mb-3 text-lg font-black text-navy-900">Medidas para tu auto</h2>
            <ul className="grid gap-3 md:grid-cols-2">
              {autos.map((c) => (
                <li key={c.href}>
                  <Link href={c.href} className="flex h-full items-center justify-between gap-3 rounded-2xl border-2 border-navy-900 bg-white p-4 transition-colors hover:border-orange-500">
                    <span className="min-w-0">
                      <span className="block font-black text-navy-900">{c.title}</span>
                      <span className="mt-0.5 block text-sm text-slate-500">{c.description}</span>
                    </span>
                    <span aria-hidden="true" className="shrink-0 text-xl font-black text-orange-500">»</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {matches.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {matches.map((m) =>
            m.type === "tire" ? (
              <ProductCard key={`tire-${m.item.id}`} product={m.item} />
            ) : (
              <AccessoryCard key={`accessory-${m.item.id}`} accessory={m.item} />
            )
          )}
        </div>
        )}
        {content.length > 0 && (
          <section className={matches.length > 0 ? "mt-12" : ""}>
            <h2 className="mb-3 text-lg font-black text-navy-900">Notas y páginas</h2>
            <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
              {content.map((c) => (
                <li key={c.href + c.title}>
                  <Link href={c.href} className="flex items-start gap-3 p-4 transition-colors hover:bg-slate-50">
                    <span className="mt-0.5 shrink-0 rounded-md bg-slate-100 px-2 py-1 text-[10px] font-black uppercase tracking-wide text-slate-500">{c.kind}</span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-navy-900">{c.title}</span>
                      <span className="block text-sm text-slate-500">{c.description}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        </>
      )}
    </div>
  );
}
