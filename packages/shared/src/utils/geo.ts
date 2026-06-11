/** Haversine distance in km between two lat/lng points. */
export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toRad(deg: number) {
  return (deg * Math.PI) / 180;
}

/** ETA minutes at average speed (default 25 km/h for Nepal urban delivery). */
export function estimateEtaMinutes(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
  speedKmh = 25,
): number {
  const km = haversineKm(lat1, lng1, lat2, lng2);
  return Math.max(1, Math.ceil((km / speedKmh) * 60));
}

export interface GpsPing {
  lat: number;
  lng: number;
  timestamp: number;
  partnerId?: string;
}
