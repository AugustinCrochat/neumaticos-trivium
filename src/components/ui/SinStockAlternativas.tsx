import Link from "@/components/ui/Link";
import { HomeProductCarousel } from "@/components/home/HomeProductCarousel";
import { SizeOrVehicleSearch } from "@/components/ui/SizeOrVehicleSearch";
import { formatSize, sizeSlug, sizesFromCatalog } from "@/lib/tire-sizes";
import type { TireProduct } from "@/lib/types";

const money = (n: number) =>
  new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n);

const ATAJOS = [
  { href: "/ofertas", label: "Ofertas" },
  { href: "/neumaticos-baratos", label: "Neumáticos baratos" },
  { href: "/neumaticos/at", label: "Todo terreno (A/T)" },
  { href: "/neumaticos/carga", label: "De carga" },
  { href: "/marcas", label: "Todas las marcas" },
  { href: "/catalogo", label: "Catálogo completo" },
];

/**
 * Para las páginas donde lo buscado no tiene stock: en vez de dejar un cartel
 * vacío, muestra que el local sí tiene mercadería — buscador de medida, cinta
 * con lo más vendido, medidas disponibles con su precio y atajos a las
 * categorías. Recibe el catálogo completo y usa sólo lo que tiene stock.
 */
export function SinStockAlternativas({ productos }: { productos: TireProduct[] }) {
  const conStock = productos.filter((p) => p.enStock);
  if (conStock.length === 0) return null;

  const medidas = sizesFromCatalog(conStock.filter((p) => !p.isCarga)).slice(0, 14);
  const desde = (size: TireProduct["size"]) =>
    Math.min(...conStock.filter((p) => sizeSlug(p.size) === sizeSlug(size) && !p.isCarga).map((p) => p.price));

  return (
    <div className="mt-14 space-y-12">
      <section>
        <h2 className="mb-4 text-2xl font-black text-navy-900 md:text-3xl">Buscá tu medida</h2>
        <SizeOrVehicleSearch compact />
      </section>

      <div className="-mx-4 md:mx-0">
        <HomeProductCarousel productos={productos} />
      </div>

      {medidas.length > 0 && (
        <section>
          <h2 className="mb-4 text-2xl font-black text-navy-900 md:text-3xl">Medidas con stock hoy</h2>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
            {medidas.map(({ size }) => (
              <li key={sizeSlug(size)}>
                <Link
                  href={`/neumaticos/${sizeSlug(size)}`}
                  className="block rounded-2xl border border-slate-200 bg-white p-3 transition-colors hover:border-black"
                >
                  <span className="block text-lg font-black text-navy-900">{formatSize(size)}</span>
                  <span className="text-sm font-semibold text-slate-500">desde {money(desde(size))}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-4 text-2xl font-black text-navy-900 md:text-3xl">Seguí mirando</h2>
        <div className="flex flex-wrap gap-2">
          {ATAJOS.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="rounded-full border-2 border-slate-200 bg-white px-5 py-2.5 text-sm font-black text-navy-900 transition-colors hover:border-black"
            >
              {a.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
