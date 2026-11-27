/**
 * Videos cortos (YouTube Shorts) que acompañan a una nota del blog. Para sumar
 * uno: poner el ID (lo que va después de `/shorts/`) en la nota; con varios
 * videos, una lista en orden de publicación. Mientras sea `null` la nota no
 * muestra reproductor.
 */
export const VIDEOS_NOTAS: Record<string, string | string[] | null> = {
  "rotacion-de-neumaticos": "yZPBtPf89jA",
  "neumaticos-direccionales-y-asimetricos-como-se-montan": null,
  // Cortos de la edad del neumático: el DOT lleva tres (leer la fecha, cuántos años, mito del dibujo) y el auxilio uno.
  "antiguedad-del-neumatico-codigo-dot": ["u1139ql4eo4"],
  "rueda-de-auxilio-como-revisarla": null,
  // Corte 1 de «Mitos y curiosidades»: falta publicar el Short en YouTube para poner su ID.
  "por-que-los-neumaticos-son-negros": null,
};

export const videosDeNota = (slug: string): string[] => {
  const y = VIDEOS_NOTAS[slug];
  return y == null ? [] : Array.isArray(y) ? y : [y];
};
