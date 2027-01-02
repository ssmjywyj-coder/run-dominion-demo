// 거리 계산. 위도·경도는 모두 도(degree), 거리는 m.
const R = 6371008.8, rad = (d) => (d * Math.PI) / 180;
export function meters(a, b) {
  const y = rad(b.lat - a.lat), x = rad(b.lon - a.lon);
  const h = Math.sin(y / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(x / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
export const mix = (a, b, f) => ({ lat: a.lat + (b.lat - a.lat) * f, lon: a.lon + (b.lon - a.lon) * f });
export function boundsOf(pts) {
  let s = 90, n = -90, w = 180, e = -180;
  for (const p of pts) { s = Math.min(s, p.lat); n = Math.max(n, p.lat); w = Math.min(w, p.lon); e = Math.max(e, p.lon); }
  return { s, n, w, e };
}
