import type { Metadata } from "next";
import Link from "@/components/ui/Link";
import { ArticleLayout } from "@/components/blog/ArticleLayout";
import { canonical, resumen } from "@/lib/seo";
import { blogShare } from "@/lib/blog-meta";

// Fuentes (5/12/2026): Tire Rack («What are load ranges / ply ratings»), Les Schwab («Understanding tire ply ratings and load
// range»), Discount Tire («Load range and ply rating»): el PR hoy no cuenta capas, es la resistencia equivalente a un diagonal de
// esas telas; las cubiertas de carga radiales tienen una o dos capas de carcasa (o una de acero). Cargas por índice: tabla ETRTO
// (107 = 975 kg, 116 = 1.250 kg). 195/75 R16C 107/105R 8PR: fichas de Mirage MR200, Fulda Conveo Trac 3 y Semperit;
// 225/75 R16C 116/114R 8PR: Grenlander L-MAX9 (EPREL 519407 y flanco).
const SLUG = "telas-del-neumatico-8pr-que-significa";
const TITLE = "«8 telas»: qué significa el PR en una cubierta de carga y por qué ya no son telas";
const SUBTITLE =
  "Se sigue pidiendo la cubierta «de 8 telas», pero adentro no hay 8 telas. Qué quiere decir hoy el 8PR del flanco, por qué dos cubiertas de 8 telas pueden cargar 300 kg de diferencia y qué número mirar en su lugar.";

export const metadata: Metadata = {
  ...blogShare(SLUG),
  title: TITLE,
  description: resumen(
    "El 8PR (8 telas) de una cubierta de carga ya no cuenta capas: es una resistencia equivalente a la de una cubierta diagonal vieja. Qué significa, por qué no alcanza para saber cuánto carga y cómo leer el índice de carga en su lugar.",
  ),
  alternates: canonical(`/blog/${SLUG}`),
};

const FAQS = [
  {
    question: "¿Una cubierta de 8 telas tiene 8 capas adentro?",
    answer:
      "No. En las cubiertas radiales actuales, el 8PR (ply rating) indica que resiste como una cubierta diagonal antigua de 8 telas. Adentro suele tener una o dos capas de carcasa, o una sola de acero, más los cinturones bajo la banda. El número quedó como referencia de resistencia, no como cantidad de capas.",
  },
  {
    question: "¿Cuántos kilos carga una cubierta de 8 telas?",
    answer:
      "Depende de la medida, por eso las telas solas no alcanzan. Una 195/75 R16C de 8 telas lleva índice 107: 975 kg por cubierta. Una 225/75 R16C de 8 telas lleva índice 116: 1.250 kg por cubierta. El dato que dice los kilos es el índice de carga que está pegado a la medida.",
  },
  {
    question: "¿Qué tengo que pedir en la gomería en vez de «8 telas»?",
    answer:
      "La medida completa con el índice de carga, como figura en el flanco de tu cubierta actual o en la etiqueta de la puerta: por ejemplo «225/75 R16C 116/114R». Si el índice de la nueva es igual o mayor que el original, carga lo mismo o más, diga las telas que diga.",
  },
  {
    question: "¿Qué es el rango de carga C, D o E de las cubiertas LT?",
    answer:
      "Es el mismo sistema con letras, usado en las cubiertas LT de origen estadounidense: C equivale a 6 telas, D a 8 y E a 10. Igual que las telas, indica resistencia y presión máxima; los kilos los da el índice de carga.",
  },
  {
    question: "¿Más telas es siempre mejor?",
    answer:
      "No necesariamente. Una cubierta más reforzada de lo que necesita el vehículo suele ser más dura y puede pedir más presión para dar su carga. Lo correcto es igualar o superar el índice de carga que indica el fabricante del vehículo, no buscar el número de telas más alto.",
  },
];

const EJEMPLOS = [
  ["195/75 R16C 107/105R", "8", "107", "975 kg"],
  ["225/75 R16C 116/114R", "8", "116", "1.250 kg"],
];

export default function Page() {
  return (
    <ArticleLayout
      slug={SLUG}
      title={TITLE}
      subtitle={SUBTITLE}
      category="Guías"
      date="2026-12-05"
      readingMinutes={4}
      faqs={FAQS}
    >
      <p>
        En el mostrador se sigue pidiendo así: «una cubierta de 8 telas para la camioneta». Y en el flanco
        de muchas cubiertas de carga todavía figura <strong>8PR</strong>. Pero si cortaras una cubierta
        radial moderna, no encontrarías 8 telas. El número sigue, lo que cambió es lo que significa.
      </p>

      <h2>De dónde viene lo de las telas</h2>
      <p>
        Las cubiertas viejas eran <strong>diagonales</strong>: se armaban superponiendo capas de tela
        engomada cruzadas. Cuantas más telas, más resistente la carcasa y más peso aguantaba. Ahí sí «8 telas»
        quería decir 8 capas, y era una forma razonable de comparar.
      </p>
      <p>
        Con la llegada de la cubierta <Link href="/blog/neumatico-radial-que-significa-la-r">radial</Link>{" "}
        (la R de la medida), la resistencia dejó de depender de la cantidad de capas: hoy una cubierta de
        carga tiene <strong>una o dos capas de carcasa, o una sola de acero</strong>, más los cinturones
        debajo de la banda.
      </p>

      <h2>Qué quiere decir hoy el 8PR</h2>
      <p>
        PR es <em>ply rating</em>, «clasificación en telas». Un <strong>8PR</strong> indica que la cubierta
        resiste como una diagonal de 8 telas, aunque no tenga 8 capas. Es una{" "}
        <strong>resistencia equivalente</strong>: por eso en nuestros avisos ponemos «equivalente a 8 telas».
      </p>
      <p>
        En las cubiertas LT de origen estadounidense aparece lo mismo con letras, el{" "}
        <strong>rango de carga</strong>: C equivale a 6 telas, D a 8 y E a 10.
      </p>

      <h2>Por qué las telas no te dicen cuánto carga</h2>
      <p>
        Dos cubiertas de 8 telas pueden cargar cosas muy distintas, porque la carga depende también del
        tamaño de la cubierta y de la presión:
      </p>
      <table>
        <thead>
          <tr>
            <th>Medida</th>
            <th>Telas (PR)</th>
            <th>Índice de carga</th>
            <th>Carga por cubierta (montaje simple)</th>
          </tr>
        </thead>
        <tbody>
          {EJEMPLOS.map(([medida, pr, indice, kg]) => (
            <tr key={medida}>
              <td><strong>{medida}</strong></td>
              <td>{pr}</td>
              <td>{indice}</td>
              <td>{kg}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Las dos dicen «8 telas» y hay <strong>275 kg de diferencia por cubierta</strong>. El dato que
        de verdad dice los kilos es el <strong>índice de carga</strong>, el número que va después de la
        medida (el 116 de «116/114R»). El segundo número es para rodado dual; lo explicamos en{" "}
        <Link href="/blog/carga-simple-y-dual-neumaticos-c">carga simple y dual en cubiertas C</Link>, y
        la tabla de índices a kilos está en{" "}
        <Link href="/herramientas/indice-carga-velocidad">índice de carga y velocidad</Link>.
      </p>

      <h2>Cómo elegir sin hablar de telas</h2>
      <ol>
        <li>
          Mirá el flanco de tu cubierta actual o la etiqueta de la puerta y anotá la medida completa con el
          índice: por ejemplo <strong>225/75 R16C 116/114R</strong>.
        </li>
        <li>
          La nueva tiene que tener la <strong>misma medida</strong> y un{" "}
          <strong>índice de carga igual o mayor</strong>. Si lo cumple, carga lo que necesitás.
        </li>
        <li>
          Si trabajás cargado, inflá según la carga: lo vemos en{" "}
          <Link href="/blog/presion-neumaticos-utilitarios-con-carga">presión con el utilitario cargado</Link>.
        </li>
      </ol>
      <p>
        Las telas sirven como referencia rápida y no está mal nombrarlas, pero para comprar bien mandá
        la medida con el índice. ¿Dudás entre una cubierta C y una de auto? Mirá{" "}
        <Link href="/blog/neumatico-c-o-de-auto-utilitario">cubierta C o de auto para el utilitario</Link>.
      </p>
      <p>
        <Link href="/neumaticos/carga">Mirá las cubiertas de carga</Link> con stock y precio, o escribinos con
        la medida y te decimos cuál corresponde.
      </p>
    </ArticleLayout>
  );
}
