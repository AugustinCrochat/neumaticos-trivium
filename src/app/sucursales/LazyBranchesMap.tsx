"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { Branch } from "@/lib/config";
import type { GrupoMapa } from "./BranchesMap";

// maplibre-gl pesa ~270 KB comprimido: el mapa ya no es lo primero de la
// página, así que se baja recién cuando está por entrar en pantalla.
const BranchesMap = dynamic(() => import("./BranchesMap").then((m) => m.BranchesMap), { ssr: false });

export function LazyBranchesMap({ branches, grupos }: { branches: Branch[]; grupos?: GrupoMapa[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      // Navegador sin IntersectionObserver: se carga igual, fuera del cuerpo del efecto.
      const t = globalThis.setTimeout(() => setVisible(true), 0);
      return () => globalThis.clearTimeout(t);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "500px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (visible) return <BranchesMap branches={branches} grupos={grupos} conLista={false} />;
  return (
    <div ref={ref} className="mx-auto max-w-7xl px-4 py-8 xl:max-w-[112.5rem] xl:px-8 2xl:px-10">
      <div className="h-[54vh] min-h-[360px] w-full rounded-2xl border border-slate-200 bg-slate-200 md:h-[720px]" />
    </div>
  );
}
