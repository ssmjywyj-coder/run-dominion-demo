/* 지도. OpenFreeMap 지도를 이 게임 색으로 바꿔 그려요. 못 불러오면 간단한 밑그림을 보여 줘요. */
window.MapView = (() => {
const STYLE = 'https://tiles.openfreemap.org/styles/positron', INK = '#24344D';
let map = null, box = null, ready = false, failed = false, cur = null, marks = [], raw = null, slot = null, ro = null;
const LANG = { ko: ['ko'], en: ['en'], ja: ['ja'], 'zh-Hans': ['zh-Hans', 'zh'], 'zh-Hant': ['zh-Hant', 'zh'] };
const label = (l) => ['coalesce', ...(LANG[l] || ['en']).map((x) => ['get', 'name:' + x]), ['get', 'name']];
function paint(s, lang) {
  return { ...s, layers: s.layers.map((l) => {
    const src = l['source-layer'] || '', p = { ...l.paint }, y = { ...l.layout };
    if (l.type === 'background') p['background-color'] = '#FBF1DC';
    if (src === 'water' && l.type === 'fill') p['fill-color'] = '#8FD0E8';
    if (src === 'waterway') p['line-color'] = '#8FD0E8';
    if (l.type === 'fill' && /park|landcover|landuse/.test(src)) { delete p['fill-pattern']; p['fill-color'] = /residential/.test(l.id) ? '#F8E9CE' : /ice|glacier/.test(l.id) ? '#F4FAFC' : '#C3E5A8'; }
    if (src === 'building' && l.type === 'fill') { p['fill-color'] = '#F3D7B3'; p['fill-outline-color'] = '#DDB98E'; }
    if (src === 'transportation' && l.type === 'line') p['line-color'] = /casing/.test(l.id) ? '#E6C79B' : /rail/.test(l.id) ? '#C9B9A4' : /path/.test(l.id) ? '#E3B77E' : '#FFFFFF';
    if (l.type === 'symbol' && y['text-field']) { if (!/shield|motorway/.test(l.id)) { y['text-field'] = label(lang); y['text-transform'] = 'none'; } p['text-color'] = src === 'water_name' ? '#2F7FB5' : INK; p['text-halo-color'] = '#FFF9EC'; p['text-halo-width'] = 1.4; }
    return { ...l, paint: p, layout: y };
  }) };
}
const fc = (f) => ({ type: 'FeatureCollection', features: f });
const spots = (c) => fc(c.map((x) => ({ type: 'Feature', properties: { id: x.id, p: x.p }, geometry: { type: 'Polygon', coordinates: [[...x.ring, x.ring[0]].map((q) => [q.lon, q.lat])] } })));
const lines = (r) => fc(r.filter((x) => x.length > 1).map((x) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: x.map((q) => [q.lon, q.lat]) } })));
const bounds = (pts) => pts.reduce((b, p) => [Math.min(b[0], p.lon), Math.min(b[1], p.lat), Math.max(b[2], p.lon), Math.max(b[3], p.lat)], [180, 90, -180, -90]);

/* 지도가 없을 때: 밑그림 위에 길과 자리만 */
function plain(o) {
  const pts = [...o.route.flat(), ...o.cells.flatMap((c) => c.ring), ...(o.me ? [o.me] : [])];
  let g = '';
  if (pts.length) {
    let [w, s, e, n] = bounds(o.route.flat().length > 1 ? [...o.route.flat(), ...(o.me ? [o.me] : [])] : pts); const k = Math.cos((s + n) / 2 * Math.PI / 180), cx = (w + e) / 2, cy = (s + n) / 2, size = Math.max((e - w) * k, n - s, .0035) * 1.35, f = 400 / size;
    const xy = (p) => [(200 + (p.lon - cx) * k * f).toFixed(1), (200 - (p.lat - cy) * f).toFixed(1)];
    g = o.cells.map((c) => `<polygon points="${c.ring.map((p) => xy(p).join()).join(' ')}" fill="#F2B134" fill-opacity=".38" stroke="#E0533A" stroke-width="2.5"/>`).join('') + o.route.filter((r) => r.length > 1).map((r) => { const d = r.map((p) => xy(p).join()).join(' '); return `<polyline points="${d}" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><polyline points="${d}" fill="none" stroke="${o.color}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" ${o.crumb ? 'stroke-dasharray="1 11"' : ''}/>`; }).join('');
    if (o.me) { const [x, y] = xy(o.me); g += `<circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="${INK}" stroke-width="3"/><svg x="${x - 15}" y="${y - 15}" width="30" height="30">${o.head || ''}</svg>`; }
  }
  box.innerHTML = `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block"><rect x="-400" y="-400" width="1200" height="1200" fill="#FBF1DC"/><path d="M-400 90Q60 40 190 150T800 210M70 -400Q120 160 60 800M320 -400Q270 200 340 800M-400 310Q160 270 800 340" stroke="#fff" stroke-width="16" fill="none"/><path d="M95 205q60-40 110 5t75 55q-70 50-140 20t-45-80Z" fill="#C3E5A8"/>${g}</svg>`;
}
function pin(at, html, cls) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; marks.push(new maplibregl.Marker({ element: d }).setLngLat([at.lon, at.lat]).addTo(map)); }
function draw(fit) {
  if (!cur) return; const o = cur;
  if (failed) { plain(o); o.onFail?.(); return; }
  if (!ready) return;
  map.getSource('spots').setData(spots(o.cells)); map.getSource('way').setData(lines(o.route));
  map.setPaintProperty('way', 'line-color', o.color); map.setPaintProperty('way', 'line-dasharray', o.crumb ? [.1, 1.7] : [1, 0]);
  marks.forEach((m) => m.remove()); marks = [];
  const near = o.cells.slice(0, 120); near.forEach((c) => pin(c.at, c.art, 'pin'));
  if (o.me) pin(o.me, o.head || '', 'me');
  if (fit) view();
}
function view() {
  const o = cur; if (!o || !map) return; const r = o.route.flat();
  if (o.fit && r.length > 1) { const b = bounds(r); map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: 42, maxZoom: 16.5, duration: 0 }); }
  else if (o.me) map.jumpTo({ center: [o.me.lon, o.me.lat], zoom: Math.max(map.getZoom(), 15) });
  else if (o.cells.length) { const b = bounds(o.cells.flatMap((c) => c.ring)); map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: 40, maxZoom: 15, duration: 0 }); }
}
async function boot() {
  try {
    if (!window.maplibregl) throw 0;
    if (!raw) { const r = await fetch(STYLE, { referrerPolicy: 'no-referrer', credentials: 'omit' }); if (!r.ok) throw 0; raw = await r.json(); }
    map = new maplibregl.Map({ container: box, style: paint(raw, cur?.lang), center: [127.5, 36.5], zoom: 6, pitchWithRotate: false, dragRotate: false, attributionControl: { compact: true }, transformRequest: (url) => ({ url, credentials: 'omit', referrerPolicy: 'no-referrer' }) });
    map.touchZoomRotate.disableRotation();
    const slow = setTimeout(fail, 12000);
    map.on('load', () => {
      clearTimeout(slow); if (failed) return;
      map.addSource('spots', { type: 'geojson', data: fc([]) }); map.addSource('way', { type: 'geojson', data: fc([]) });
      map.addLayer({ id: 'spots', type: 'fill', source: 'spots', paint: { 'fill-color': '#F2B134', 'fill-opacity': ['interpolate', ['linear'], ['get', 'p'], 20, .22, 100, .55] } });
      map.addLayer({ id: 'spotline', type: 'line', source: 'spots', paint: { 'line-color': '#E0533A', 'line-width': 2 } });
      const l = { 'line-cap': 'round', 'line-join': 'round' };
      map.addLayer({ id: 'wayedge', type: 'line', source: 'way', layout: l, paint: { 'line-color': INK, 'line-width': 9 } }); map.addLayer({ id: 'way', type: 'line', source: 'way', layout: l, paint: { 'line-color': '#E0533A', 'line-width': 5.5 } });
      const far = () => box.classList.toggle('far', map.getZoom() < 13.4); map.on('zoom', far); far();
      map.on('click', 'spots', (e) => cur?.onSpot?.(e.features[0].properties.id));
      ready = true; draw(true);
    });
  } catch { fail(); }
}
function fail() { if (ready) return; failed = true; try { map?.remove(); } catch { /* 이미 지워졌어요 */ } map = null; if (cur) plain(cur); cur?.onFail?.(); }
return {
  /** el 자리에 지도를 붙여요 */
  show(el, o) {
    cur = { cells: [], route: [], color: '#E0533A', ...o }; slot = el;
    const first = !box; if (first) { box = document.createElement('div'); box.className = 'mapbox'; }
    if (box.parentNode !== el) el.appendChild(box);
    if (first) { ro = new ResizeObserver(() => map?.resize()); ro.observe(box); boot(); return; }
    map?.resize(); if (map && ready) map[o.still ? 'stop' : 'triggerRepaint'](); draw(true);
  },
  update(o) { if (!cur) return; cur = { ...cur, ...o }; draw(!!o.follow); },
  hide() { cur = null; box?.remove(); },
  lang(l) { if (map && ready) for (const y of map.getStyle().layers) if (y.type === 'symbol' && y.layout?.['text-field'] && !/shield|motorway/.test(y.id)) map.setLayoutProperty(y.id, 'text-field', label(l)); },
  retry() { if (failed) { failed = false; box.innerHTML = ''; boot(); } },
  get failed() { return failed; }, paint,
};
})();
