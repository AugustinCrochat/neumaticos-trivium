import Link from "@/components/ui/Link";
import Image from "next/image";
import type { Metadata } from "next";
import { Calculator, CircleHelp, MapPin, Wrench } from "lucide-react";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ZonasAgrupadas } from "@/components/seo/ZonasAgrupadas";
import { BLOG_POSTS, BRANDS } from "@/lib/data";
import { DEFAULT_BRANCH_ID } from "@/lib/config";
import { getProductosDesdePOS } from "@/lib/pos-api";
import { canonical, absoluteUrl, SITE_NAME } from "@/lib/seo";
import { sizeSlug, sizesFromCatalog } from "@/lib/tire-sizes";
import { LOCALIDADES } from "@/lib/localidades";
import { TOOLS, toolPath } from "@/lib/tools";
import { poolShare } from "@/lib/share-image";
import { SiteSearch, type SearchEntry } from "./SiteSearch";

/** Notas que se ven de cada categoría antes del desplegable, para que las tarjetas queden parejas. */
const NOTAS_VISIBLES = 4;

const TITLE = "Mapa del sitio: neumáticos, medidas, marcas y servicios";
const DESCRIPTION =
  "Todo Neumáticos Trivium en un solo lugar: catálogo por medida y marca, neumáticos A/T y de carga, calculadoras, gomería (alineación, balanceo, rotación), notas del blog y las zonas que atendemos en Córdoba y Buenos Aires.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: canonical("/mapa-del-sitio"),
  openGraph: { title: `Mapa del sitio — ${SITE_NAME}`, description: DESCRIPTION, url: "/mapa-del-sitio", ...poolShare("mapa-del-sitio").openGraph },
  twitter: poolShare("mapa-del-sitio").twitter,
};

type Item = { href: string; label: string; hint: string };
type Foto = { src: string; alt: string };
type Section = { id: string; title: string; lead: string; icon: typeof Wrench; tone: string; foto: Foto; items: Item[] };

function TriviumIcon({ className }: { className?: string }) {
  return <Image src="/images/trivium-icon.svg" alt="" width={20} height={20} className={className} />;
}

const SECTIONS: Section[] = [
  {
    id: "neumaticos",
    title: "Neumáticos",
    lead: "Todo el stock, por medida, por tipo o por marca.",
    icon: TriviumIcon as typeof Wrench,
    tone: "bg-tire-950",
    foto: { src: "/images/local/neumatico-grenlander-kingpro-one-pickup-trivium.webp", alt: "Neumático Grenlander Kingpro One colocado en una pick-up" },
    items: [
      { href: "/catalogo", label: "Catálogo de neumáticos", hint: "Todo el stock con filtros por medida, marca y precio." },
      { href: "/neumaticos", label: "Neumáticos por medida", hint: "Buscá por ancho, perfil y rodado." },
      { href: "/neumaticos-baratos", label: "Neumáticos baratos", hint: "El mejor precio en cada rodado." },
      { href: "/opiniones-y-comparativas", label: "Opiniones y comparativas", hint: "Comparativas por medida con etiqueta europea y guías de marcas." },
      { href: "/neumaticos-para-remises-taxis-y-uber", label: "Para remises, taxis y Uber", hint: "Medidas por modelo y costo por kilómetro." },
      { href: "/marcas-de-neumaticos-chinos", label: "Marcas de neumáticos chinos", hint: "Kpatos, Sailun, Goodride, Westlake y más." },
      { href: "/alternativas", label: "Alternativas a marcas premium", hint: "Michelin, Bridgestone, Goodyear, Fate y más." },
      { href: "/neumaticos/at", label: "Neumáticos A/T", hint: "Todo terreno para camionetas y 4x4." },
      { href: "/neumaticos/ht", label: "Neumáticos H/T", hint: "Para ruta y uso mixto." },
      { href: "/neumaticos/carga", label: "Neumáticos de carga", hint: "Para utilitarios, furgones y camiones livianos." },
      { href: "/utqg", label: "UTQG: qué significa", hint: "Cómo leer 400 A A y qué neumáticos lo tienen." },
      { href: "/marcas", label: "Marcas", hint: "Cada marca con sus modelos y medidas." },
      { href: "/vehiculos", label: "Por vehículo", hint: "La medida que lleva tu auto o camioneta." },
      { href: "/ofertas", label: "Ofertas", hint: "Precios especiales por tiempo limitado." },
    ],
  },
  {
    id: "herramientas",
    title: "Herramientas",
    lead: "Para decidir con datos antes de comprar.",
    icon: Calculator,
    tone: "bg-black",
    foto: { src: "/images/local/target-alineadora-rueda-auto-elevador-trivium-cordoba.webp", alt: "Target de la alineadora 3D en la rueda de un auto sobre el elevador" },
    items: [
      { href: "/buscador", label: "Buscador de neumáticos", hint: "Por medida o por auto, con stock y precio reales." },
      { href: "/herramientas", label: "Todas las herramientas", hint: "Calculadoras y conversores gratis." },
      { href: "/calculadora-equivalencia-neumaticos", label: "Calculadora de equivalencias", hint: "Verificá si otra medida es compatible con la tuya." },
      ...TOOLS.map((t) => ({ href: toolPath(t.slug), label: t.name, hint: t.short })),
      { href: "/cotizador", label: "Cotizador de neumáticos", hint: "Armá tu presupuesto y mandalo por WhatsApp." },
    ],
  },
  {
    id: "gomeria",
    title: "Gomería y servicios",
    lead: "El taller donde te colocamos las cubiertas.",
    icon: Wrench,
    tone: "bg-tire-700",
    foto: { src: "/images/local/tecnicos-alineando-auto-elevador-gomeria-trivium-cordoba.webp", alt: "Técnicos alineando un auto en el elevador del taller de Trivium" },
    items: [
      { href: "/servicios", label: "Gomería y servicios", hint: "Todo lo que hacemos en el taller." },
      { href: "/servicios/alineacion", label: "Alineación", hint: "Las ruedas apuntando donde deben." },
      { href: "/servicios/balanceo", label: "Balanceo", hint: "Para que el auto no vibre." },
      { href: "/servicios/rotacion-de-ruedas", label: "Rotación de ruedas", hint: "Desgaste parejo en el juego completo." },
      { href: "/servicios/montaje", label: "Arme y desarme", hint: "Montaje de cubiertas en la llanta." },
      { href: "/servicios/reparacion-de-pinchaduras", label: "Reparación de pinchaduras", hint: "Parche con la cubierta revisada por dentro." },
      { href: "/servicios/tuercas-de-seguridad", label: "Tuercas de seguridad y roscas", hint: "Extracción sin llave y rosca dañada." },
      { href: "/tuercas-antirrobo", label: "Tuercas antirrobo", hint: "Seguridad para tus llantas." },
    ],
  },
  {
    id: "contacto",
    title: "Ayuda y contacto",
    lead: "Dónde estamos y cómo hablar con nosotros.",
    icon: MapPin,
    tone: "bg-tire-500",
    foto: { src: "/images/local/fachada-local-neumaticos-trivium-cordoba.webp", alt: "Fachada del local de Neumáticos Trivium en Argüello, Córdoba" },
    items: [
      { href: "/sucursales", label: "Sucursales", hint: "Direcciones, horarios y cómo llegar." },
      { href: "/neumaticos-en", label: "Zonas donde atendemos", hint: "Localidades y barrios de Córdoba, Buenos Aires y Santa Fe." },
      { href: "/contacto", label: "Contacto", hint: "WhatsApp, teléfono y mail." },
      { href: "/garantia-neumaticos", label: "Garantía de 1 año", hint: "Qué cubre y cómo se reclama." },
      { href: "/politica-de-devoluciones", label: "Cambios y devoluciones", hint: "Arrepentimiento y cambios a 30 días." },
    ],
  },
];

const ZONAS = [
  { branchId: "arguello", titulo: "Sucursal Argüello · Córdoba" },
  { branchId: "lomas-del-mirador", titulo: "Sucursal Lomas del Mirador · Buenos Aires" },
  { branchId: "san-justo", titulo: "Sucursal San Justo · Buenos Aires" },
  { branchId: "santa-fe", titulo: "Sucursal Santa Fe · Santa Fe" },
];

const fecha = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("es-AR", { day: "numeric", month: "short", year: "numeric" });

export default async function MapaDelSitioPage() {
  const productos = await getProductosDesdePOS(DEFAULT_BRANCH_ID);
  const enStock = productos.filter((p) => p.enStock && !p.isCarga);

  // Medidas con stock agrupadas por rodado, con el precio mínimo de cada una.
  const medidas = sizesFromCatalog(enStock).map(({ size, count }) => ({
    size,
    count,
    desde: Math.min(...enStock.filter((p) => sizeSlug(p.size) === sizeSlug(size)).map((p) => p.price)),
  }));
  const porRodado = [...medidas.reduce((m, e) => m.set(e.size.rim, [...(m.get(e.size.rim) ?? []), e]), new Map<number, typeof medidas>())]
    .map(([rim, items]) => ({ rim, items: items.sort((a, b) => a.size.width - b.size.width || a.size.profile - b.size.profile) }))
    .sort((a, b) => a.rim - b.rim);

  const marcas = BRANDS.map((brand) => ({
    brand,
    total: productos.filter((p) => p.brandId === brand.id).length,
  })).filter((m) => m.total > 0);

  const posts = [...BLOG_POSTS].sort((a, b) => b.date.localeCompare(a.date));
  const categorias = [...new Set(posts.map((p) => p.category))];

  const toolSlugs = new Set(TOOLS.map((t) => toolPath(t.slug)));
  const buscables: SearchEntry[] = [
    ...posts.map((p) => ({ title: p.title, href: `/blog/${p.slug}`, kind: `Nota · ${p.category}`, text: p.excerpt })),
    ...TOOLS.map((t) => ({ title: t.name, href: toolPath(t.slug), kind: "Herramienta", text: `${t.short} ${t.metaDescription}` })),
    ...SECTIONS.flatMap((s) => s.items)
      .filter((i) => !toolSlugs.has(i.href))
      .map((i) => ({ title: i.label, href: i.href, kind: "Página", text: i.hint })),
    ...marcas.map(({ brand }) => ({ title: brand.name, href: `/marcas/${brand.id}`, kind: "Marca", text: brand.description ?? "" })),
    { title: "UTQG: qué significa y cómo leerlo", href: "/utqg", kind: "Página", text: "Treadwear, tracción y temperatura de un neumático, como 400 A A." },
    { title: "Opiniones y comparativas", href: "/opiniones-y-comparativas", kind: "Página", text: "Comparativas por medida y marcas chinas: quién las fabrica." },
    { title: "Marcas de neumáticos chinos", href: "/marcas-de-neumaticos-chinos", kind: "Página", text: "Kpatos, Xbri, Double King, Linglong, Sailun y más." },
  ];

  const stats = [
    { n: enStock.length, label: "modelos con stock" },
    { n: medidas.length, label: "medidas disponibles" },
    { n: marcas.length, label: "marcas" },
    { n: posts.length, label: "guías en el blog" },
  ];

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: TITLE,
    description: DESCRIPTION,
    url: absoluteUrl("/mapa-del-sitio"),
    isPartOf: { "@id": `${absoluteUrl("/")}#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: SECTIONS.flatMap((s) => s.items).map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.label,
        url: absoluteUrl(item.href),
      })),
    },
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <JsonLd data={collectionJsonLd} />

      <header className="relative overflow-hidden bg-black text-white">
        <Image
          src="/images/local/fachada-local-neumaticos-trivium-cordoba.webp"
          alt="Fachada del local de Neumáticos Trivium en Argüello, Córdoba"
          fill
          sizes="100vw"
          priority
          className="object-cover opacity-30"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/30" />
        <div className="relative mx-auto max-w-6xl px-4 py-10 md:py-16">
          <Breadcrumbs
            dark
            crumbs={[
              { name: "Inicio", path: "/" },
              { name: "Mapa del sitio", path: "/mapa-del-sitio" },
            ]}
          />
          <h1 className="mt-4 max-w-3xl text-3xl font-black leading-tight md:text-5xl">
            Todo Neumáticos Trivium, <span className="text-orange-500">en un solo lugar</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-300 md:text-lg">
            Neumáticos nuevos con importación directa, gomería con alineación y balanceo, y herramientas para elegir bien
            la medida. Acá está cada sección del sitio, con las medidas que tenemos en stock hoy.
          </p>

          <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-3xl font-black text-white">{s.n}</dd>
                <dd className="text-xs font-bold uppercase tracking-wide text-slate-400">{s.label}</dd>
              </div>
            ))}
          </dl>

          <nav aria-label="Secciones" className="mt-8 flex flex-wrap gap-2">
            {[
              ...SECTIONS.map((s) => ({ id: s.id, title: s.title })),
              { id: "medidas", title: "Medidas con stock" },
              { id: "marcas", title: "Marcas" },
              { id: "blog", title: "Blog" },
              { id: "zonas", title: "Zonas" },
            ].map((a) => (
              <a
                key={a.id}
                href={`#${a.id}`}
                className="rounded-full border border-white/20 px-3.5 py-1.5 text-sm font-bold text-white transition-colors hover:bg-white hover:text-tire-950"
              >
                {a.title}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-14 px-4 py-10 md:py-14">
        <SiteSearch entries={buscables} />

        <div className="grid gap-5 md:grid-cols-2">
          {SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <section key={section.id} id={section.id} className="scroll-mt-24 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="relative aspect-[16/6] w-full bg-slate-200">
                  <Image src={section.foto.src} alt={section.foto.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>
                <div className="p-5 md:p-6">
                <div className="flex items-center gap-3">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white ${section.tone}`}>
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <h2 className="text-xl font-black text-tire-950">{section.title}</h2>
                    <p className="text-sm text-slate-500">{section.lead}</p>
                  </div>
                </div>
                <ul className="mt-4 grid gap-1 sm:grid-cols-2">
                  {section.items.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="group block h-full rounded-xl px-3 py-2.5 transition-colors hover:bg-slate-50">
                        <span className="font-black text-tire-950 group-hover:text-orange-600">{item.label}</span>
                        <span className="block text-sm leading-snug text-slate-500">{item.hint}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                </div>
              </section>
            );
          })}
        </div>

        <section id="medidas" className="scroll-mt-24">
          <h2 className="text-2xl font-black text-tire-950 md:text-3xl">Medidas de neumáticos con stock</h2>
          <p className="mt-2 max-w-3xl text-slate-600">
            Cada medida lleva a su página con los modelos, precios y los autos que la usan. Ordenadas por rodado, con el
            precio desde por unidad.
          </p>
          <div className="mt-6 space-y-5">
            {porRodado.map(({ rim, items }) => (
              <div key={rim} className="rounded-3xl border border-slate-200 bg-white p-4 md:p-5">
                <h3 className="mb-3 text-sm font-black uppercase tracking-widest text-slate-500">Rodado {rim}</h3>
                <ul className="flex flex-wrap gap-2">
                  {items.map(({ size, desde }) => (
                    <li key={sizeSlug(size)}>
                      <Link
                        href={`/neumaticos/${sizeSlug(size)}`}
                        className="flex flex-col rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 transition-colors hover:border-orange-500 hover:bg-white"
                      >
                        <span className="text-sm font-black text-tire-950">
                          {size.width}/{size.profile} R{size.rim}
                        </span>
                        <span className="text-xs text-slate-500">desde ${desde.toLocaleString("es-AR")}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="marcas" className="scroll-mt-24">
          <h2 className="text-2xl font-black text-tire-950 md:text-3xl">Marcas que vendemos</h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {marcas.map(({ brand, total }) => (
              <li key={brand.id}>
                <Link
                  href={`/marcas/${brand.id}`}
                  className="flex h-full flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-center transition-colors hover:border-orange-500"
                >
                  <span className="relative flex h-12 w-full items-center justify-center">
                    {brand.logoUrl ? (
                      <Image src={brand.logoUrl} alt={`Logo de ${brand.name}`} width={120} height={48} className="max-h-12 w-auto object-contain" />
                    ) : null}
                  </span>
                  <span className="text-sm font-black text-tire-950">{brand.name}</span>
                  <span className="text-xs text-slate-500">{total} {total === 1 ? "modelo" : "modelos"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="blog" className="scroll-mt-24">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-tire-700 text-white">
              <CircleHelp className="h-5 w-5" aria-hidden />
            </span>
            <h2 className="text-2xl font-black text-tire-950 md:text-3xl">Guías y notas del blog</h2>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
            {posts.slice(0, 3).map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <span className="relative block aspect-[16/9] bg-slate-200">
                    <Image src={p.imageUrl} alt={p.title} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover transition-transform group-hover:scale-105" />
                  </span>
                  <span className="block p-3">
                    <span className="block text-xs font-black uppercase tracking-wide text-orange-600">{p.category}</span>
                    <span className="block text-sm font-black leading-snug text-tire-950">{p.title}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {categorias.map((cat) => {
              const delCat = posts.filter((p) => p.category === cat);
              const visibles = delCat.slice(0, NOTAS_VISIBLES);
              const resto = delCat.slice(NOTAS_VISIBLES);
              const item = (p: (typeof posts)[number]) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="group block">
                    <span className="font-bold leading-snug text-tire-950 group-hover:text-orange-600">{p.title}</span>
                    <span className="block text-xs text-slate-400">{fecha(p.date)}</span>
                  </Link>
                </li>
              );
              return (
                <div key={cat} className="rounded-3xl border border-slate-200 bg-white p-5">
                  <h3 className="mb-2 text-sm font-black uppercase tracking-widest text-slate-500">
                    {cat} <span className="font-bold text-slate-400">({delCat.length})</span>
                  </h3>
                  <ul className="space-y-2">{visibles.map(item)}</ul>
                  {resto.length > 0 && (
                    <details className="group/mas mt-3">
                      <summary className="cursor-pointer list-none text-sm font-black text-orange-600 hover:text-orange-700 [&::-webkit-details-marker]:hidden">
                        <span className="group-open/mas:hidden">Ver las {resto.length} restantes ▾</span>
                        <span className="hidden group-open/mas:inline">Ver menos ▴</span>
                      </summary>
                      <ul className="mt-3 space-y-2">{resto.map(item)}</ul>
                    </details>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section id="zonas" className="scroll-mt-24">
          <h2 className="text-2xl font-black text-tire-950 md:text-3xl">Zonas que atendemos</h2>
          <p className="mt-2 max-w-3xl text-slate-600">
            {LOCALIDADES.length} localidades y barrios con su página: cómo llegar al local, tiempos y qué hacemos en cada zona.
          </p>
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            {ZONAS.map((z) => (
              <div key={z.branchId} className="rounded-3xl border border-slate-200 bg-white p-5">
                <h3 className="mb-4 text-sm font-black uppercase tracking-widest text-slate-500">{z.titulo}</h3>
                <ZonasAgrupadas variant="light" prefijo branchId={z.branchId} />
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
