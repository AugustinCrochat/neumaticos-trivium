/**
 * Código de origen en el mensaje de WhatsApp (2026-12-07).
 *
 * Al entrar, se mira de dónde llegó la persona y se guarda un código corto en localStorage (30 días):
 *   G = anuncio de Google (gclid / gbraid / wbraid)   B = Google sin anuncio (búsqueda o Maps)
 *   F = Facebook o Instagram (fbclid o utm)            W = directo u otro sitio
 * Cada botón de WhatsApp agrega «(ref. G7K3QX)» al mensaje. En el POS el vendedor pega el primer mensaje y la venta
 * queda unida a la fuente; el servidor de la web registra el código en el ERP (/api/wa-ref → /api/public/wa-ref)
 * con el gclid, para subir la venta a Google más adelante. No se guarda nada de la persona.
 *
 * Una visita directa no pisa un código anterior (alguien que vino por un anuncio y vuelve escribiendo la dirección
 * sigue contando como anuncio); cualquier otra fuente nueva sí lo reemplaza (último clic).
 */
const CLAVE = "trivium_ref";
const VIGENCIA_MS = 30 * 24 * 3600 * 1000;
// Sin vocales ni caracteres confundibles: no forma palabras y se dicta sin errores. Igual que en el ERP.
const ALFABETO = "23456789BCDFGHJKMNPQRSTVWXZ";

type Fuente = "google_anuncio" | "google_organico" | "meta" | "web";
const LETRA: Record<Fuente, string> = { google_anuncio: "G", google_organico: "B", meta: "F", web: "W" };

type Ref = {
  codigo: string;
  fuente: Fuente;
  ts: number;
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  fbclid?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  pagina?: string;
};

function nuevoCodigo(f: Fuente): string {
  const r = new Uint32Array(5);
  crypto.getRandomValues(r);
  return LETRA[f] + Array.from(r, (n) => ALFABETO[n % ALFABETO.length]).join("");
}

function leer(): Ref | null {
  try {
    const r = JSON.parse(localStorage.getItem(CLAVE) ?? "null") as Ref | null;
    return r && Date.now() - r.ts < VIGENCIA_MS ? r : null;
  } catch {
    return null;
  }
}

/** Fuente de esta entrada, o null si fue directa (o navegación dentro del sitio). */
function fuenteDeEstaEntrada(q: URLSearchParams): Fuente | null {
  if (q.get("gclid") || q.get("gbraid") || q.get("wbraid")) return "google_anuncio";
  const utm = `${q.get("utm_source") ?? ""} ${q.get("utm_medium") ?? ""}`.toLowerCase();
  if (/google/.test(utm) && /cpc|ppc|paid|ads/.test(utm)) return "google_anuncio";
  if (q.get("fbclid") || /facebook|instagram|\bfb\b|\big\b|meta/.test(utm)) return "meta";
  let ref = "";
  try {
    ref = document.referrer ? new URL(document.referrer).hostname : "";
  } catch {}
  if (ref && ref !== location.hostname) {
    if (/(^|\.)google\.[a-z.]+$/.test(ref) || ref === "maps.app.goo.gl") return "google_organico";
    if (/facebook\.com$|instagram\.com$|fb\.me$/.test(ref)) return "meta";
    return "web";
  }
  if (q.get("utm_source")) return "web";
  return null;
}

/** Se llama una vez al cargar la página (OrigenVisita en el layout). */
export function capturarOrigen() {
  if (typeof window === "undefined") return;
  try {
    const q = new URLSearchParams(location.search);
    const fuente = fuenteDeEstaEntrada(q);
    const previo = leer();
    if (!fuente && previo) return;
    const f = fuente ?? "web";
    const ref: Ref = { codigo: nuevoCodigo(f), fuente: f, ts: Date.now(), pagina: location.pathname.slice(0, 200) };
    for (const k of ["gclid", "gbraid", "wbraid", "fbclid", "utm_source", "utm_medium", "utm_campaign"] as const) {
      const v = q.get(k);
      if (v) ref[k] = v.slice(0, 300);
    }
    localStorage.setItem(CLAVE, JSON.stringify(ref));
  } catch {
    // Sin localStorage (modo privado estricto): los botones funcionan igual, sin código.
  }
}

function registrar(ref: Ref, destino: string) {
  try {
    void fetch("/api/wa-ref", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...ref, whatsapp_destino: destino }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

/**
 * Devuelve el link a wa.me con «(ref. X)» al final del mensaje y registra el código. Si no hay código, o el mensaje
 * ya lo tiene, devuelve el link sin tocar. Nunca rompe el botón.
 */
export function conCodigoOrigen(url: string): string {
  if (typeof window === "undefined") return url;
  try {
    const m = url.match(/^https:\/\/wa\.me\/(\d+)/);
    if (!m) return url;
    let ref = leer();
    if (!ref) {
      capturarOrigen();
      ref = leer();
    }
    if (!ref) return url;
    const u = new URL(url);
    const texto = u.searchParams.get("text") ?? "";
    if (/\(ref\.\s*[A-Z0-9]+\)/.test(texto)) return url;
    // encodeURIComponent y no searchParams.set: URLSearchParams pone «+» por espacio y WhatsApp no siempre lo traduce.
    registrar(ref, m[1]);
    return `https://wa.me/${m[1]}?text=${encodeURIComponent(`${texto.trim() || "Hola!"}\n\n(ref. ${ref.codigo})`)}`;
  } catch {
    return url;
  }
}
