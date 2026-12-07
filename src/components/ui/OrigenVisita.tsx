"use client";

import { useEffect } from "react";
import { capturarOrigen, conCodigoOrigen } from "@/lib/origen-visita";

/** Guarda de dónde llegó la visita y agrega el código de origen a cualquier link a wa.me del sitio al hacer clic
    (los que pasan por goToWhatsApp ya lo agregan ahí). Ver src/lib/origen-visita.ts. */
export function OrigenVisita() {
  useEffect(() => {
    capturarOrigen();
    function alClic(e: MouseEvent) {
      const a = (e.target as Element | null)?.closest?.("a[href^='https://wa.me/']") as HTMLAnchorElement | null;
      if (!a) return;
      const nuevo = conCodigoOrigen(a.href);
      if (nuevo !== a.href) a.href = nuevo;
    }
    // Fase de captura: el href se cambia antes de que el navegador siga el link.
    document.addEventListener("click", alClic, true);
    document.addEventListener("auxclick", alClic, true);
    return () => {
      document.removeEventListener("click", alClic, true);
      document.removeEventListener("auxclick", alClic, true);
    };
  }, []);
  return null;
}
