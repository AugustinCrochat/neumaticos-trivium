// Corta el deploy si el HTML prearmado salió con un catálogo incompleto.
//
// Pasó (2026-09 y 2026-11): el POS contestó 200 con una lista parcial justo
// cuando corría `next build`, y ese HTML quedó congelado hasta el redeploy
// siguiente. Marcas como Aptany/Nipon/Toledo salían "Sin stock" y el /catalogo
// no las listaba, sin ningún error en el log. El retry de pos-api.ts sólo se
// activa por debajo de un piso fijo, así que una lista "casi completa" pasaba.
//
// Acá se compara contra el POS en vivo: los productos únicos linkeados desde
// /catalogo (prearmado) tienen que cubrir al menos el 97 % de los que el POS
// devuelve ahora. Si no, exit 1 → el deploy no se publica y sigue la versión
// anterior (que estaba completa). Va después de `copy-prerendered-html` y antes
// de `deploy`. Si falla por una respuesta parcial puntual, basta re-correr.
import { readFileSync } from "node:fs";

const BASE = process.env.POS_API_BASE_URL || "https://trivium-erp.vercel.app/api/public";
const TOLERANCIA = 0.97;

const html = readFileSync(".next/server/app/catalogo.html", "utf8");
const enBuild = new Set([...html.matchAll(/href="\/productos\/([^"?#]+)"/g)].map((m) => m[1])).size;

let enVivo = 0;
for (let i = 0; i < 3; i++) {
  try {
    const res = await fetch(`${BASE}/arguello/productos?v=${Date.now()}${i}`, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (res.ok) enVivo = Math.max(enVivo, (await res.json()).productos?.length ?? 0);
  } catch {}
}

console.log(`Catálogo prearmado: ${enBuild} productos · POS en vivo: ${enVivo}`);
if (enVivo === 0) {
  console.warn("No se pudo consultar el POS en vivo: no se puede verificar, se sigue.");
  process.exit(0);
}
if (enBuild < Math.floor(enVivo * TOLERANCIA)) {
  console.error(`El HTML prearmado tiene ${enBuild} de ${enVivo} productos: el POS respondió incompleto durante el build. Se corta el deploy; volver a correr el workflow.`);
  process.exit(1);
}
