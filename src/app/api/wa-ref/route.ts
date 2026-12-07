// Registra en el ERP el código de origen que la web agregó a un mensaje de WhatsApp (ver src/lib/origen-visita.ts).
// El navegador no conoce el secreto: llama acá y este servidor reenvía con x-web-secret (el mismo de /api/patente).
// Solo viajan el código, la fuente, los identificadores de clic (gclid, fbclid…), utm, la página y el número de
// WhatsApp de la sucursal. Nada de la persona.
import { NextResponse } from "next/server";

const POS_BASE = process.env.POS_API_BASE_URL ?? "https://trivium-erp.vercel.app/api/public";
const CODIGO_RE = /^[GBFW][23456789BCDFGHJKMNPQRSTVWXZ]{5}$/;
const CAMPOS = ["codigo", "gclid", "gbraid", "wbraid", "fbclid", "utm_source", "utm_medium", "utm_campaign", "pagina", "whatsapp_destino"] as const;

export async function POST(req: Request) {
  const secreto = process.env.POS_PATENTE_SECRET;
  if (!secreto) return new Response(null, { status: 503 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.codigo !== "string" || !CODIGO_RE.test(body.codigo)) return new Response(null, { status: 400 });
  const limpio: Record<string, string> = {};
  for (const k of CAMPOS) {
    const v = body[k];
    if (typeof v === "string" && v.trim()) limpio[k] = v.trim().slice(0, 300);
  }
  try {
    const res = await fetch(`${POS_BASE}/wa-ref`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-web-secret": secreto },
      body: JSON.stringify(limpio),
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    return new Response(null, { status: res.ok ? 204 : 502 });
  } catch {
    return NextResponse.json({ error: "No disponible" }, { status: 502 });
  }
}
