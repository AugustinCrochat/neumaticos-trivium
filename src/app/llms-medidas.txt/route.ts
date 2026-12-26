import { SITE_URL, BRANCHES, type Branch } from "@/lib/config";
import { getProductosDesdePOS, getServiciosPrecios } from "@/lib/pos-api";
import { formatSize, sizeSlug } from "@/lib/tire-sizes";
import { cargaSlug } from "@/lib/carga";

// Se genera en el build (hay un deploy programado cada 2 horas hábiles), igual que el sitemap.
export const dynamic = "force-static";

const ars = (n: number) => `$${n.toLocaleString("es-AR")}`;

/** Precios de taller y medidas con stock de un local abierto. */
async function seccion(branch: Branch) {
  const productos = (await getProductosDesdePOS(branch.id)).filter((p) => p.enStock);
  const servicios = await getServiciosPrecios(undefined, branch.id);
  const medidas = new Map<string, { label: string; path: string; desde: number; hasta: number; modelos: Set<string> }>();
  for (const p of productos) {
    const carga = !!p.isCarga;
    const slug = carga ? cargaSlug(p.size) : sizeSlug(p.size);
    const path = carga ? `/neumaticos/carga/${slug}` : `/neumaticos/${slug}`;
    const m = medidas.get(path) ?? { label: formatSize(p.size, carga), path, desde: Infinity, hasta: 0, modelos: new Set<string>() };
    m.desde = Math.min(m.desde, p.price);
    m.hasta = Math.max(m.hasta, p.price);
    m.modelos.add(p.model.toLowerCase().includes(p.brand.toLowerCase()) ? p.model : `${p.brand} ${p.model}`);
    medidas.set(path, m);
  }
  const lista = [...medidas.values()].sort((a, b) => a.label.localeCompare(b.label, "es", { numeric: true }));
  const lineas = lista.map(
    (m) =>
      `- ${m.label}: desde ${ars(m.desde)}${m.hasta > m.desde ? ` hasta ${ars(m.hasta)}` : ""} por unidad con IVA, ${m.modelos.size} ${m.modelos.size === 1 ? "modelo" : "modelos"} (${[...m.modelos].slice(0, 4).join(", ")}) — ${SITE_URL}${m.path}`,
  );
  return `## ${branch.name} (${branch.city}, ${branch.province})

${branch.address}, ${branch.city}${branch.partido ? `, partido de ${branch.partido}` : ""}. ${branch.hours}, por orden de llegada y sin turno. Teléfono y WhatsApp: ${branch.phone}. Ficha: ${SITE_URL}/sucursales/${branch.id}

Precios de gomería:

${servicios.map((s) => `- ${s.nombre.toLowerCase()}: ${ars(s.precio)}`).join("\n")}

${lista.length} medidas con stock:

${lineas.join("\n")}`;
}

/** Medidas con stock y precios de taller de cada local abierto. Complemento de /llms.txt para asistentes de IA. */
export async function GET() {
  const secciones = await Promise.all(BRANCHES.filter((b) => !b.apertura && !b.provisorio).map(seccion));
  const cuerpo = `# Neumáticos Trivium: medidas con stock y precios por local

> Stock y precios de cada local al momento de publicar el sitio. Precio por unidad con IVA incluido; colocación y válvulas sin cargo al comprar en el local. Para confirmar el stock del día, escribir por WhatsApp al local.

${secciones.join("\n\n")}

Más contexto del negocio: ${SITE_URL}/llms.txt
`;
  return new Response(cuerpo, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
