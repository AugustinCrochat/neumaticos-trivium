import Link from "@/components/ui/Link";
import type { Branch } from "@/lib/config";
import { getServiciosPrecios } from "@/lib/pos-api";
import { formatPrecio, splitAutoCamioneta } from "@/lib/servicios";

const FILAS: [grupo: string, servicio: string, nombre: string][] = [
  ["combo", "combo-alineado-y-balanceado", "Alineación + 4 balanceos con rotación"],
  ["alineacion", "alineacion", "Alineación"],
  ["balanceo", "balanceo", "Balanceo (por rueda)"],
  ["montaje", "montaje", "Arme y desarme (por rueda, cubierta que no es nuestra)"],
  ["rotacion", "rotacion-de-ruedas", "Rotación sola"],
];

/** Tabla de precios de gomería del local (POS), para las zonas que atiende. */
export async function PreciosGomeria({ branch }: { branch: Branch }) {
  const precios = await getServiciosPrecios(undefined, branch.id);
  const filas = FILAS.map(([grupo, id, nombre]) => ({
    id,
    nombre,
    ...splitAutoCamioneta(precios.filter((p) => p.grupo === grupo)),
  })).filter((f) => f.auto);
  if (filas.length === 0) return null;

  return (
    <section className="mb-12">
      <h2 className="mb-2 text-2xl font-black text-navy-900">Precios de gomería en {branch.shortName}</h2>
      <p className="mb-4 max-w-3xl leading-relaxed text-slate-600">
        {branch.address}, {branch.city}. {branch.hours}, por orden de llegada y sin turno.
      </p>
      <div className="max-w-3xl overflow-hidden rounded-xl border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-black text-white">
            <tr>
              <th className="px-3 py-2.5 font-black">Servicio</th>
              <th className="px-3 py-2.5 font-black">Auto</th>
              <th className="px-3 py-2.5 font-black">Camioneta</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => (
              <tr key={f.id} className="border-t border-slate-100">
                <td className="px-3 py-2.5">
                  <Link href={`/servicios/${f.id}/${branch.id}`} className="font-bold text-navy-800 underline underline-offset-2">
                    {f.nombre}
                  </Link>
                </td>
                <td className="px-3 py-2.5 font-black text-navy-900">{formatPrecio(f.auto!.precio)}</td>
                <td className="px-3 py-2.5 font-black text-navy-900">{f.camioneta ? formatPrecio(f.camioneta.precio) : "Consultar"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
