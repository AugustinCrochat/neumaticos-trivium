import type { Metadata } from "next";
import Link from "@/components/ui/Link";
import { ArticleLayout } from "@/components/blog/ArticleLayout";
import { PreciosGomeria } from "@/app/neumaticos-en/PreciosGomeria";
import { BRANCHES } from "@/lib/config";
import { canonical, resumen } from "@/lib/seo";
import { blogShare } from "@/lib/blog-meta";

const SLUG = "neumaticos-trivium-san-justo-direccion-horario-y-precios";
const TITLE = "Neumáticos Trivium en San Justo: dirección, horario y precios de gomería";
const SUBTITLE =
  "El local de La Matanza ya está abierto: neumáticos nuevos con precio publicado y taller en el mismo lugar, por orden de llegada.";
const SAN_JUSTO = BRANCHES.find((b) => b.id === "san-justo")!;

export const metadata: Metadata = {
  ...blogShare(SLUG),
  title: TITLE,
  description: resumen(
    "Neumáticos Trivium San Justo está abierto en Pres. Juan Domingo Perón 2847, La Matanza. Lunes a sábado de 9 a 19 h, sin turno. Neumáticos nuevos y gomería.",
  ),
  alternates: canonical(`/blog/${SLUG}`),
};

const FAQS = [
  {
    question: "¿Cuál es la dirección de Neumáticos Trivium en San Justo?",
    answer: "Pres. Juan Domingo Perón 2847, San Justo, partido de La Matanza, Buenos Aires (CP B1754AZW).",
  },
  {
    question: "¿Qué horario tiene el local de San Justo?",
    answer: "Lunes a sábado de 9 a 19 horas, de corrido. Se atiende por orden de llegada, sin turno. Domingos cerrado.",
  },
  {
    question: "¿Cuál es el WhatsApp de la sucursal San Justo?",
    answer: `${SAN_JUSTO.phone}. Podés consultar stock, precio de tu medida y servicios de taller.`,
  },
  {
    question: "¿Venden neumáticos nuevos o usados?",
    answer: "Solo neumáticos nuevos, de importación directa, con un año de garantía por defecto de fabricación.",
  },
];

export default function Page() {
  return (
    <ArticleLayout slug={SLUG} title={TITLE} subtitle={SUBTITLE} category="Guías" date="2026-12-25" readingMinutes={3} faqs={FAQS} branchId="san-justo">
      <p>
        <strong>Neumáticos Trivium San Justo está abierto</strong> en Pres. Juan Domingo Perón 2847, San Justo,
        partido de La Matanza. Atiende de lunes a sábado de 9 a 19 horas corrido, sin turno. El WhatsApp de la
        sucursal es {SAN_JUSTO.phone}.
      </p>

      <h2>Qué vas a encontrar</h2>
      <ul>
        <li>
          Neumáticos nuevos para auto, camioneta y utilitarios, de importación directa. El precio de cada
          medida está en el <Link href="/catalogo">catálogo</Link> y es el mismo del mostrador.
        </li>
        <li>Colocación y válvulas sin cargo comprando las cubiertas en el local.</li>
        <li>Alineación 3D, desmontadora automática, balanceo, rotación y reparación de pinchaduras en el mismo lugar.</li>
        <li>Un año de garantía por defecto de fabricación.</li>
      </ul>

      <PreciosGomeria branch={SAN_JUSTO} />

      <h2>Cómo llegar</h2>
      <p>
        El local está sobre Pres. Juan Domingo Perón al 2800, en San Justo. Los tiempos aproximados en auto son
        de unos 8 minutos desde <Link href="/neumaticos-en/villa-luzuriaga">Villa Luzuriaga</Link>, 12 desde{" "}
        <Link href="/neumaticos-en/ramos-mejia">Ramos Mejía</Link>, 15 desde{" "}
        <Link href="/neumaticos-en/moron">Morón</Link>, <Link href="/neumaticos-en/ciudad-evita">Ciudad Evita</Link> e{" "}
        <Link href="/neumaticos-en/isidro-casanova">Isidro Casanova</Link>, y 20 desde{" "}
        <Link href="/neumaticos-en/laferrere">Laferrere</Link>. En la{" "}
        <Link href="/sucursales/san-justo">página de la sucursal</Link> tenés el mapa y el botón para abrir el
        recorrido.
      </p>

      <h2>Antes de venir</h2>
      <p>
        Fijate la medida en el flanco de tu cubierta (por ejemplo, 185/65 R15) o buscala{" "}
        <Link href="/buscar">por medida o por patente</Link>. Si querés saber si hay stock o cómo está el
        taller en ese momento, escribinos por WhatsApp antes de salir.
      </p>
    </ArticleLayout>
  );
}
