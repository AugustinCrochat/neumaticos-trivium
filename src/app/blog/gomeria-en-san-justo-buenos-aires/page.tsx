import type { Metadata } from "next";
import Link from "@/components/ui/Link";
import { ArticleLayout } from "@/components/blog/ArticleLayout";
import { canonical, resumen } from "@/lib/seo";
import { blogShare } from "@/lib/blog-meta";
import { PreciosGomeria } from "@/app/neumaticos-en/PreciosGomeria";
import { BRANCHES } from "@/lib/config";

const SLUG = "gomeria-en-san-justo-buenos-aires";
const SAN_JUSTO = BRANCHES.find((b) => b.id === "san-justo")!;
const TITLE = "Gomería en San Justo y La Matanza: servicios y qué mirar antes de elegir";
const SUBTITLE =
  "Qué servicios necesita tu auto en el oeste del Gran Buenos Aires (alineación, balanceo, rotación, arme y desarme) y cómo elegir un taller. Neumáticos Trivium San Justo ya está abierto.";

export const metadata: Metadata = {
  ...blogShare(SLUG),
  title: TITLE,
  description:
    resumen("Guía de gomería en San Justo, La Matanza y el oeste de Buenos Aires: arme y desarme, balanceo, alineación, rotación, pinchaduras y tuercas de seguridad. Neumáticos Trivium San Justo ya está abierto."),
  alternates: canonical(`/blog/${SLUG}`),
};

const FAQS = [
  {
    question: "¿Dónde queda Neumáticos Trivium San Justo?",
    answer:
      "En Pres. Juan Domingo Perón 2847, San Justo, partido de La Matanza, Buenos Aires. La sucursal ya está abierta: podés consultar stock y precios en la web y por WhatsApp.",
  },
  {
    question: "¿Qué servicios hay en San Justo?",
    answer:
      "Venta de neumáticos con stock y taller propio: colocación, balanceo, alineación, rotación y reparación de pinchaduras, por orden de llegada y sin turno. Precios por WhatsApp al +54 9 11 6123-9563.",
  },
  {
    question: "¿Qué zonas cubre la sucursal San Justo?",
    answer:
      "La Matanza (San Justo, Ramos Mejía, Villa Luzuriaga, Ciudad Evita, Isidro Casanova, Laferrere, González Catán), Morón, Hurlingham, Tres de Febrero, Merlo, Ituzaingó, Ezeiza. Para el oeste de Capital Federal está la sucursal de Lomas del Mirador.",
  },
  {
    question: "¿Cuánto cuesta la alineación y el balanceo en Buenos Aires?",
    answer:
      "Depende del vehículo. En Neumáticos Trivium San Justo el precio vigente de cada servicio, para auto y camioneta, está publicado en esta nota y en la página de la sucursal.",
  },
];

export default function Page() {
  return (
    <ArticleLayout slug={SLUG} title={TITLE} subtitle={SUBTITLE} category="Guías" date="2026-10-23" updated="2026-12-25" readingMinutes={5} faqs={FAQS} branchId="san-justo">
      <p>
        En el oeste del Gran Buenos Aires hay muchas gomerías, pero no todas hacen lo mismo ni con
        el mismo equipo. Esta guía resume qué servicios necesita un auto, qué mirar al elegir un taller
        en San Justo, La Matanza y alrededores, y dónde está nuestra sucursal.
      </p>

      <h2>Neumáticos Trivium San Justo</h2>
      <p>
        Nuestra sucursal de Buenos Aires está en Pres. Juan Domingo Perón 2847, San Justo, y{" "}
        <strong>ya está abierta</strong>. Atendemos de lunes a sábados de 9 a 19 horas corrido,
        igual que en Argüello. Podés ver el stock y los precios en el{" "}
        <Link href="/catalogo">catálogo</Link> y escribirnos por WhatsApp. Más datos en la{" "}
        <Link href="/sucursales/san-justo">página de la sucursal San Justo</Link>.
      </p>

      <PreciosGomeria branch={SAN_JUSTO} />

      <h2>Los servicios que necesita tu auto</h2>
      <ul>
        <li>
          <strong>Arme y desarme:</strong> cambio de neumáticos con desmontadora automática y válvula nueva. Mirá{" "}
          <Link href="/blog/arme-y-desarme-de-neumaticos">cómo se hace bien</Link>.
        </li>
        <li>
          <strong>Balanceo:</strong> evita vibraciones en el volante. Siempre después de un arme.
        </li>
        <li>
          <strong>Alineación:</strong> corrige los ángulos para que el auto vaya derecho y la
          cubierta dure más. <Link href="/blog/alineacion-y-balanceo">Alineación y balanceo</Link>.
        </li>
        <li>
          <strong>Rotación:</strong> reparte el desgaste entre las cuatro ruedas.{" "}
          <Link href="/blog/rotacion-de-neumaticos">Guía de rotación</Link>.
        </li>
        <li>
          <strong>Pinchaduras:</strong> cómo se repara y cuándo no se puede, en{" "}
          <Link href="/blog/reparacion-de-pinchaduras-parche-mecha">parche, minicombi o tarugo</Link>.
        </li>
        <li>
          <strong>Tuercas de seguridad:</strong> uso, cuidado y extracción en{" "}
          <Link href="/blog/tuercas-y-bulones-de-seguridad">esta guía</Link>.
        </li>
      </ul>

      <h2>Cómo elegir una gomería en La Matanza</h2>
      <p>
        Pedí que te digan qué máquinas usan: una alineadora 3D, una balanceadora computarizada y una
        desmontadora automática marcan la diferencia con el trabajo a ojo. Preguntá el precio por
        rueda antes de empezar y si cambian la válvula. En nuestro local de San Justo trabajamos con
        alineadora 3D y desmontadora automática. Las máquinas que usamos están explicadas en{" "}
        <Link href="/blog/maquinas-hofmann-y-elevadores-rotary-lift-gomeria">este artículo</Link>.
      </p>

      <h2>Neumáticos para zona oeste</h2>
      <p>
        Podés buscar tu medida y reservar. También armamos landings por zona:{" "}
        <Link href="/neumaticos-en/san-justo">San Justo</Link>,{" "}
        <Link href="/neumaticos-en/la-matanza">La Matanza</Link>,{" "}
        <Link href="/neumaticos-en/moron">Morón</Link> y{" "}
        <Link href="/neumaticos-en/merlo">Merlo</Link>.
      </p>
    </ArticleLayout>
  );
}
