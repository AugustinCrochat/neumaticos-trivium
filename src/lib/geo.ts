/** Cálculos de distancia compartidos por el listado de sucursales y el mapa. */
export type Punto = { lat: number; lng: number };

/** Distancia en km entre dos puntos (haversine). */
export function km(a: Punto, b: Punto): number {
  const r = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return r * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function distanciaTexto(d: number): string {
  if (d < 1) return "a menos de 1 km";
  if (d < 100) return `a ${Math.round(d)} km`;
  return `a ${Math.round(d / 10) * 10} km`;
}

/** Ubicación del navegador: precisión baja alcanza para elegir sucursal y responde mucho más rápido. */
export function ubicarUsuario(): Promise<Punto> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("sin-geolocalizacion"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) => reject(e),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  });
}
