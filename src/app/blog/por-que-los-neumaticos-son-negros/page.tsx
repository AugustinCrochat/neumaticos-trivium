import type { Metadata } from "next";
import Link from "@/components/ui/Link";
import { ArticleLayout } from "@/components/blog/ArticleLayout";
import { AhorroLinks } from "@/components/blog/AhorroLinks";
import { canonical } from "@/lib/seo";
import { blogShare } from "@/lib/blog-meta";

const SLUG = "por-que-los-neumaticos-son-negros";
const TITLE = "Por qué los neumáticos son negros si antes eran blancos";
const SUBTITLE =
  "Los primeros neumáticos eran claros. Qué es el negro de humo, qué le agrega a la goma y por qué algunos tuvieron la banda negra y los costados blancos.";

export const metadata: Metadata = {
  ...blogShare(SLUG),
  title: TITLE,
  description:
    "Los primeros neumáticos eran blancos. Por qué hoy son negros: qué es el negro de humo, cómo ayuda contra el desgaste y el sol y qué pasó con los costados blancos.",
  alternates: canonical(`/blog/${SLUG}`),
};

const FAQS = [
  {
    question: "¿De qué color es el caucho natural?",
    answer:
      "Es blanquecino. Por eso los primeros neumáticos eran claros: además, los fabricantes le agregaban óxido de zinc, que lo reforzaba y lo dejaba blanco.",
  },
  {
    question: "¿Qué es el negro de humo?",
    answer:
      "Es un hollín muy fino que se fabrica quemando de forma incompleta gas o derivados del petróleo. En inglés se llama carbon black. Es uno de los ingredientes clave de la goma del neumático.",
  },
  {
    question: "¿El color negro es solo por estética?",
    answer:
      "No. El negro de humo hace que la goma resista mucho más el desgaste y ayuda a protegerla de los rayos ultravioleta y del ozono, que la resecan y la agrietan.",
  },
  {
    question: "¿El negro de humo evita que el neumático envejezca?",
    answer:
      "No. Ayuda a proteger la goma, pero el neumático envejece igual con los años, el calor y el sol. Por eso conviene mirar la fecha de fabricación y el estado de la goma.",
  },
];

export default function Page() {
  return (
    <ArticleLayout slug={SLUG} title={TITLE} subtitle={SUBTITLE} category="Guías" date="2026-11-26" readingMinutes={3} faqs={FAQS}>
      <p>
        Hoy cuesta imaginar un neumático que no sea negro, pero <strong>los primeros eran claros</strong>. El
        cambio de color no empezó por una moda: llegó junto con un ingrediente que hizo la goma mucho más
        resistente.
      </p>

      <h2>Por qué los primeros eran blancos</h2>
      <p>
        El <strong>caucho natural es blanquecino</strong>. Para reforzarlo, los fabricantes le agregaban{" "}
        <strong>óxido de zinc</strong>, un polvo blanco. El resultado era un neumático de color claro, cuyo
        punto débil era el desgaste.
      </p>

      <h2>Qué es el negro de humo</h2>
      <p>
        A principios del siglo XX se descubrió que mezclar el caucho con <strong>negro de humo</strong> lo
        volvía mucho más resistente. Es un <strong>hollín muy fino</strong> que se fabrica con una combustión
        incompleta de gas o derivados del petróleo.
      </p>
      <p>Le aporta dos cosas importantes a la goma:</p>
      <ul>
        <li>
          <strong>Resistencia al desgaste.</strong> Según Michelin, que lo sumó a su compuesto hacia 1917,
          esa resistencia se multiplicó por diez, aproximadamente.
        </li>
        <li>
          <strong>Protección frente al sol.</strong> Ayuda a defenderla de los rayos ultravioleta y del
          ozono, que la resecan y la agrietan.
        </li>
      </ul>
      <p>
        Es uno de los ingredientes clave, pero no el único: la goma de un neumático actual lleva varios
        componentes más.
      </p>

      <h2>La banda negra y los costados blancos</h2>
      <p>
        El cambio no fue de un día para el otro. Antes de que fueran negros del todo, <strong>algunos
        neumáticos tuvieron negra solo la banda de rodamiento</strong>, la parte que toca el piso, y los
        costados claros. Las fuentes no coinciden en el motivo. Más adelante, el costado blanco se usó como
        detalle de lujo.
      </p>

      <h2>Qué significa para tus neumáticos hoy</h2>
      <p>
        Que sean negros ayuda, pero no los hace eternos. La goma sigue envejeciendo aunque el auto casi no se
        use. Conviene mirar cada tanto el costado y entre los tacos:
      </p>
      <ul>
        <li>
          Para saber cuántos años tiene, buscá la fecha en el{" "}
          <Link href="/blog/antiguedad-del-neumatico-codigo-dot">código DOT</Link>.
        </li>
        <li>
          Para saber si la banda todavía sirve, mirá{" "}
          <Link href="/blog/cada-cuantos-km-cambiar-neumaticos">cuándo cambiar los neumáticos</Link>.
        </li>
      </ul>
      <AhorroLinks current={SLUG} />
    </ArticleLayout>
  );
}
