// 지도 화면. 모양과 자료는 core/mapdata.js 에 있다.
import { FLOWERS } from './core/flowers.js';
import { bud, bunch, head, sprout } from './core/flora.js';
import { fc, gardenData, lines, mapStyle, pt, sketchSvg } from './core/mapdata.js';
import { lang } from './i18n.js';
const h3 = globalThis.h3, gl = () => globalThis.maplibregl;
const pic = (body, size = 64) => new Promise((ok) => { const i = new Image(size, size); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-16 -16 32 32">${body}</svg>`)}`; });
let art = null;
const loadArt = () => (art ??= Promise.all([['sprout', sprout(0, 2, 1.1)], ...FLOWERS.flatMap(({ id }) => [[`b-${id}`, bud(id, 0, 2, 1.1)], [`f-${id}`, head(id, 0, 0, 0.95)], [`g-${id}`, bunch(id, 0.9)]])].map(async ([k, b]) => [k, await pic(b)])));
/** opt: { garden, route, here, fit, still, onBed, onNoTiles, pad } */
export function makeMap(box, opt) {
  const M = gl(); let map = null, ready = false, cur = { ...opt }, gone = false;
  const sketch = () => { box.innerHTML = sketchSvg(h3, cur); box.classList.add('sketch'); };
  const see = (b) => map.fitBounds([[b.w, b.s], [b.e, b.n]], { padding: cur.pad ?? 40, maxZoom: 16, duration: 0 });
  try {
    if (!M) throw new Error('no map');
    const at = cur.here ?? (cur.route?.[0] || null), c = at ? [at.lon, at.lat] : [126.978, 37.5665];
    map = new M.Map({ container: box, style: mapStyle(lang()), center: c, zoom: at ? 15 : 10.5, interactive: !cur.still, attributionControl: false, pitchWithRotate: false, dragRotate: false, localIdeographFontFamily: '"Apple SD Gothic Neo","Noto Sans CJK KR","Noto Sans KR",sans-serif' });
    map.addControl(new M.AttributionControl({ compact: true }), 'bottom-left'); map.touchZoomRotate.disableRotation();
  } catch { sketch(); opt.onSketch?.(); return { set: (p) => { Object.assign(cur, p); sketch(); }, go() {}, fit() {}, remove() {} }; }
  let warned = false; map.on('error', (e) => { if (!warned && /tiles\.openfreemap|Failed to fetch|NetworkError|AJAX/i.test(String(e?.error?.message ?? e?.error?.url ?? ''))) { warned = true; opt.onNoTiles?.(); } });
  if (cur.fit) see(cur.fit);
  map.on('style.load', async () => {
    for (const [k, i] of await loadArt()) if (i && !gone && !map.hasImage(k)) map.addImage(k, i, { pixelRatio: 2 });
    if (gone) return;
    const none = fc([]);
    for (const s of ['beds', 'spots', 'route', 'here']) map.addSource(s, { type: 'geojson', data: none });
    map.addLayer({ id: 'bed-fill', type: 'fill', source: 'beds', paint: { 'fill-color': ['match', ['get', 'st'], 1, '#BFE3B4', 2, '#CDE7A6', 3, '#F9D3DE', '#F7B9CC'], 'fill-opacity': 0.34 } });
    map.addLayer({ id: 'bed-line', type: 'line', source: 'beds', layout: { 'line-join': 'round' }, paint: { 'line-color': ['match', ['get', 'st'], 1, '#7CC088', 2, '#9CBF3B', 3, '#F08BAA', '#E26A90'], 'line-width': 1.6, 'line-dasharray': [1, 1.6], 'line-opacity': 0.8 } });
    map.addLayer({ id: 'route-edge', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 11 } });
    map.addLayer({ id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#4FA477', 'line-width': 5 } });
    map.addLayer({ id: 'spots', type: 'symbol', source: 'spots', layout: { 'icon-image': ['get', 'icon'], 'icon-rotate': ['get', 'turn'], 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], 11, 0.22, 14, ['*', 0.6, ['get', 'size']], 16, ['*', 1, ['get', 'size']], 18, ['*', 1.5, ['get', 'size']]] } });
    map.addLayer({ id: 'here-halo', type: 'circle', source: 'here', paint: { 'circle-radius': 17, 'circle-color': '#2C7A58', 'circle-opacity': 0.18 } });
    map.addLayer({ id: 'here', type: 'circle', source: 'here', paint: { 'circle-radius': 8, 'circle-color': '#2C7A58', 'circle-stroke-color': '#fff', 'circle-stroke-width': 3 } });
    map.on('click', 'bed-fill', (e) => cur.onBed?.(e.features[0].properties.id));
    ready = true; paint(); box.dataset.ready = '1';
  });
  const paint = () => {
    if (!ready) return;
    const d = cur.garden ? gardenData(h3, cur.garden) : null; if (d) { map.getSource('beds').setData(d.beds); map.getSource('spots').setData(d.spots); }
    map.getSource('route').setData(lines(cur.route ?? [])); map.getSource('here').setData(fc(cur.here ? [pt(cur.here, {})] : []));
  };
  const ro = new ResizeObserver(() => map.resize()); ro.observe(box);
  return {
    set(p) { const g = cur.garden; Object.assign(cur, p); if (!ready) return; if (p.garden && p.garden !== g) return paint(); if ('route' in p) map.getSource('route').setData(lines(cur.route ?? [])); if ('here' in p) map.getSource('here').setData(fc(cur.here ? [pt(cur.here, {})] : [])); },
    go(p, z = 15.5) { map.easeTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), z), duration: 500, padding: cur.view ?? { top: 0, bottom: 0, left: 0, right: 0 } }); }, fit: see,
    remove() { gone = true; ro.disconnect(); map.remove(); },
  };
}
