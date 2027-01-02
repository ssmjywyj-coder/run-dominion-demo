// 지도. 바탕 지도는 OpenFreeMap 에서 받고, 색과 모양은 여기서 새로 정한 그림이다.
import { boundsOf } from './core/geo.js';
import { RULES, stageOf } from './core/garden.js';
import { FLOWERS } from './core/flowers.js';
import { bud, bunch, head, rng, sprout } from './core/flora.js';
import { lang } from './i18n.js';
const h3 = globalThis.h3, gl = () => globalThis.maplibregl;
const HOST = 'https://tiles.openfreemap.org';
const zoomed = (...a) => ['interpolate', ['exponential', 1.5], ['zoom'], ...a];
const nameIn = (l) => { const k = { ko: ['name:ko'], en: ['name:en', 'name:latin'], ja: ['name:ja'], 'zh-Hans': ['name:zh-Hans', 'name:zh'], 'zh-Hant': ['name:zh-Hant', 'name:zh'] }[l]; return ['coalesce', ...k.map((x) => ['get', x]), ['get', 'name']]; };
export function mapStyle(l = lang()) {
  const road = (id, cls, w, color, from = 5) => ({ id, type: 'line', source: 'omt', 'source-layer': 'transportation', minzoom: from, filter: ['in', ['get', 'class'], ['literal', cls]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': w } });
  const text = (id, layer, extra) => ({ id, type: 'symbol', source: 'omt', 'source-layer': layer, ...extra, layout: { 'text-field': nameIn(l), 'text-font': ['Noto Sans Regular'], 'text-size': 13, 'text-max-width': 8, ...extra.layout }, paint: { 'text-color': '#52695F', 'text-halo-color': '#FBFDF8', 'text-halo-width': 1.5, ...extra.paint } });
  return {
    version: 8, glyphs: `${HOST}/fonts/{fontstack}/{range}.pbf`,
    sources: { omt: { type: 'vector', url: `${HOST}/planet`, attribution: '© <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' } },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': '#F6F8EC' } },
      { id: 'green', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['wood', 'grass', 'farmland', 'wetland']]], paint: { 'fill-color': ['match', ['get', 'class'], 'wood', '#C9E5BC', 'farmland', '#EDF3DA', '#DCEFD0'], 'fill-opacity': 0.85 } },
      { id: 'sand', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['==', ['get', 'class'], 'sand'], paint: { 'fill-color': '#F7EBCB' } },
      { id: 'park', type: 'fill', source: 'omt', 'source-layer': 'park', paint: { 'fill-color': '#D3EBC6', 'fill-opacity': 0.8 } },
      { id: 'yard', type: 'fill', source: 'omt', 'source-layer': 'landuse', filter: ['in', ['get', 'class'], ['literal', ['school', 'university', 'hospital', 'pitch', 'playground', 'cemetery', 'stadium']]], paint: { 'fill-color': ['match', ['get', 'class'], ['pitch', 'playground', 'stadium', 'cemetery'], '#DCEFD0', '#F3EDE0'] } },
      { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': '#BFE3EE' } },
      { id: 'stream', type: 'line', source: 'omt', 'source-layer': 'waterway', paint: { 'line-color': '#BFE3EE', 'line-width': zoomed(10, 1, 16, 5) } },
      { id: 'house', type: 'fill', source: 'omt', 'source-layer': 'building', minzoom: 14, paint: { 'fill-color': '#E9EEDF', 'fill-outline-color': '#DDE4D0' } },
      road('foot-edge', ['path'], zoomed(14, 2, 18, 9), '#E6D9B8', 14), road('foot', ['path'], zoomed(14, 1.2, 18, 6.5), '#FBF1DC', 14),
      road('rail', ['rail', 'transit'], zoomed(11, 0.6, 16, 2), '#D5D8CB', 11),
      road('small-edge', ['minor', 'service', 'track', 'tertiary', 'secondary'], zoomed(12, 1.6, 18, 18), '#E3E8D6', 12), road('small', ['minor', 'service', 'track'], zoomed(12, 0.8, 18, 14), '#FFFFFF', 12),
      road('mid', ['tertiary', 'secondary'], zoomed(9, 0.8, 18, 18), '#FFFFFF', 9),
      road('big-edge', ['primary', 'trunk', 'motorway'], zoomed(6, 1.2, 18, 26), '#E9DDBB'), road('big', ['primary', 'trunk', 'motorway'], zoomed(6, 0.8, 18, 21), '#FFF6DD'),
      { id: 'border', type: 'line', source: 'omt', 'source-layer': 'boundary', filter: ['<=', ['get', 'admin_level'], 4], paint: { 'line-color': '#C7D3C2', 'line-dasharray': [3, 2] } },
      text('river-name', 'waterway', { minzoom: 13, layout: { 'symbol-placement': 'line' }, paint: { 'text-color': '#2F6B82' } }), text('water-name', 'water_name', { paint: { 'text-color': '#2F6B82' } }),
      text('road-name', 'transportation_name', { minzoom: 14.5, layout: { 'symbol-placement': 'line', 'text-size': 12 } }),
      text('spot-name', 'poi', { minzoom: 15, filter: ['all', ['<=', ['get', 'rank'], 12], ['in', ['get', 'class'], ['literal', ['park', 'garden', 'school', 'railway', 'bus', 'library', 'museum', 'attraction']]]], paint: { 'text-color': '#3B6B3F' } }),
      text('place', 'place', { layout: { 'text-size': ['match', ['get', 'class'], 'city', 18, 'town', 16, 14] }, paint: { 'text-color': '#1F3B33' } }),
    ],
  };
}
const pic = (body, size = 64) => new Promise((ok) => { const i = new Image(size, size); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-16 -16 32 32">${body}</svg>`)}`; });
let art = null;
const loadArt = () => (art ??= Promise.all([['sprout', sprout(0, 2, 1.1)], ...FLOWERS.flatMap(({ id }) => [[`b-${id}`, bud(id, 0, 2, 1.1)], [`f-${id}`, head(id, 0, 0, 0.95)], [`g-${id}`, bunch(id, 0.9)]])].map(async ([k, b]) => [k, await pic(b)])));
const seedOf = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 2147483; return h; };
/** 길꽃 하나의 그림. 그 자리의 꽃밭이 자랄수록 활짝 핀다 */
export function spotLook(id, g) {
  const p = h3.cellToLatLng(id), cell = h3.latLngToCell(p[0], p[1], RULES.cellRes), b = g.beds[cell], st = stageOf(b?.growth ?? 0), R = rng(seedOf(id)), ks = Object.keys(b?.met ?? {}), all = Object.keys(g.met);
  const pool = ks.length ? ks : all.length ? all : ['dandelion'], k = pool[Math.floor(R() * pool.length)], r = R();
  const icon = st >= 4 ? (r < 0.6 ? `g-${k}` : `f-${k}`) : st === 3 ? `f-${k}` : st === 2 ? (r < 0.5 ? `b-${k}` : `f-${k}`) : r < 0.5 ? 'sprout' : `f-${k}`;
  return { lat: p[0], lon: p[1], icon, size: (icon === 'sprout' ? 0.85 : 0.8) + R() * 0.3 + (st >= 4 ? 0.25 : 0), turn: Math.round((R() - 0.5) * 30) };
}
const fc = (features) => ({ type: 'FeatureCollection', features });
const pt = (p, properties) => ({ type: 'Feature', properties, geometry: { type: 'Point', coordinates: [p.lon, p.lat] } });
const gardenData = (g) => ({
  beds: fc(Object.entries(g.beds).map(([id, b]) => ({ type: 'Feature', properties: { id, st: stageOf(b.growth) }, geometry: { type: 'Polygon', coordinates: [[...h3.cellToBoundary(id, true)]] } }))),
  spots: fc(Object.keys(g.spots).map((id) => { const s = spotLook(id, g); return pt(s, { icon: s.icon, size: s.size, turn: s.turn }); })),
});
const lines = (route) => { const by = []; let seg = null; for (const p of route) { if (p.seg !== seg) { by.push([]); seg = p.seg; } by.at(-1).push([p.lon, p.lat]); } return fc(by.filter((l) => l.length > 1).map((c) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: c } }))); };
export const gardenBounds = (g) => { const ids = Object.keys(g.beds); return ids.length ? boundsOf(ids.slice(-40).flatMap((id) => h3.cellToBoundary(id).map(([lat, lon]) => ({ lat, lon })))) : null; };

/** opt: { garden, route, here, fit, still, onBed, onNoTiles, pad } */
export function makeMap(box, opt) {
  const M = gl(); let map = null, ready = false, cur = { ...opt }, gone = false;
  const sketch = () => { box.innerHTML = sketchSvg(cur); box.classList.add('sketch'); };
  const see = (b) => map.fitBounds([[b.w, b.s], [b.e, b.n]], { padding: cur.pad ?? 40, maxZoom: 16, duration: 0 });
  try {
    if (!M) throw new Error('no map');
    const at = cur.here ?? (cur.route?.[0] || null), c = at ? [at.lon, at.lat] : [126.978, 37.5665];
    map = new M.Map({ container: box, style: mapStyle(), center: c, zoom: at ? 15 : 10.5, interactive: !cur.still, attributionControl: false, pitchWithRotate: false, dragRotate: false, localIdeographFontFamily: '"Apple SD Gothic Neo","Noto Sans CJK KR","Noto Sans KR",sans-serif' });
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
    const d = cur.garden ? gardenData(cur.garden) : null; if (d) { map.getSource('beds').setData(d.beds); map.getSource('spots').setData(d.spots); }
    map.getSource('route').setData(lines(cur.route ?? [])); map.getSource('here').setData(fc(cur.here ? [pt(cur.here, {})] : []));
  };
  const ro = new ResizeObserver(() => map.resize()); ro.observe(box);
  return {
    set(p) { const g = cur.garden; Object.assign(cur, p); if (!ready) return; if (p.garden && p.garden !== g) return paint(); if ('route' in p) map.getSource('route').setData(lines(cur.route ?? [])); if ('here' in p) map.getSource('here').setData(fc(cur.here ? [pt(cur.here, {})] : [])); },
    go(p, z = 15.5) { map.easeTo({ center: [p.lon, p.lat], zoom: Math.max(map.getZoom(), z), duration: 500, padding: cur.view ?? { top: 0, bottom: 0, left: 0, right: 0 } }); }, fit: see,
    remove() { gone = true; ro.disconnect(); map.remove(); },
  };
}
/** 지도를 못 그릴 때의 간단한 그림. 길과 꽃만 그린다 */
function sketchSvg({ garden, route = [], here, fit }) {
  const sp = garden ? Object.keys(garden.spots).slice(-400).map((id) => spotLook(id, garden)) : [], all = [...route, ...sp, ...(here ? [here] : [])];
  if (!all.length && !fit) return `<svg viewBox="0 0 390 600" preserveAspectRatio="xMidYMid slice"><rect width="390" height="600" fill="#F6F8EC"/></svg>`;
  const b = fit ?? boundsOf(all), k = Math.cos((b.n * Math.PI) / 180), w = Math.max(0.002, (b.e - b.w) * k), h = Math.max(0.002, b.n - b.s), s = Math.min(310 / w, 420 / h), x = (p) => 195 + (p.lon - (b.w + b.e) / 2) * k * s, y = (p) => 300 - (p.lat - (b.s + b.n) / 2) * s;
  const art1 = (v) => (v.icon === 'sprout' ? sprout(0, 0, 0.9) : v.icon[0] === 'b' ? bud(v.icon.slice(2), 0, 0, 0.9) : v.icon[0] === 'g' ? bunch(v.icon.slice(2), 0.7) : head(v.icon.slice(2), 0, 0, 0.7));
  const path = lines(route).features.map((f) => `<polyline points="${f.geometry.coordinates.map(([lon, lat]) => `${x({ lon }).toFixed(1)},${y({ lat }).toFixed(1)}`).join(' ')}"/>`).join('');
  return `<svg viewBox="0 0 390 600" preserveAspectRatio="xMidYMid slice"><rect width="390" height="600" fill="#F6F8EC"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#fff" stroke-width="12">${path}</g><g stroke="#4FA477" stroke-width="5">${path}</g></g>${sp.map((v) => `<g transform="translate(${x(v).toFixed(1)} ${y(v).toFixed(1)})">${art1(v)}</g>`).join('')}${here ? `<circle cx="${x(here)}" cy="${y(here)}" r="8" fill="#2C7A58" stroke="#fff" stroke-width="3"/>` : ''}</svg>`;
}
