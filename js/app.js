import { S, canSave, exportAll, load, onSaveFail, removeWalk, routeOf, saveApp, saveGarden, saveWalks, wipe } from './store.js';
import { LANGS, clock, day, guess, km, lang, mmss, num, setLang, span, t } from './i18n.js';
import { DECOR, FIRSTS, MARKS, RULES, buyDecor, claim, claimKey, clearArea, clearWalk, dailyTasks, dayKey, daysOf, hideCells, levelOf, lifeOf, moveDecor, stageOf, taskHave, today, weeks } from './core/garden.js';
import { PACE } from './core/guard.js';
import { FLOWERS, seasonOf } from './core/flowers.js';
import { bedSvg, decorSvg, flowerSvg, gardenSvg, logoSvg, potSvg, sceneSvg, seedSvg, stageSvg, sunSvg } from './core/flora.js';
import { makeMap } from './map.js';
import { gardenBounds } from './core/mapdata.js';
import { begin, finish, isWalking, live, locate, onWalk, pause, recover, resume, setMode } from './walk.js';
import { boundsOf } from './core/geo.js';
const VERSION = '1.0.0', h3 = globalThis.h3;
const $ = (q, r = document) => r.querySelector(q), view = $('#view'), tabs = $('#tabs'), layer = $('#layer');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const now = () => dayKey(Date.now());
const IC = {
  map: '<path d="M9 4L3.5 6.500v13L9 17l6 2.5 5.5-2.500V4L15 6.500z"/><path d="M9 4v13M15 6.500v13" fill="none"/>', garden: '<circle cx="12" cy="7" r="3"/><circle cx="7" cy="11" r="3"/><circle cx="17" cy="11" r="3"/><circle cx="9" cy="16.5" r="3"/><circle cx="15" cy="16.5" r="3"/>', records: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4M8 15l2.5 2 5-4" fill="none"/>', more: '<path d="M12 21v-9"/><path d="M12 13C6 13 4 9 4 5c5 0 8 3 8 8zM12 11c0-4 3-6.5 8-6.500C20 9 17 11 12 11z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', check: '<path d="M5 12.500l5 5 9-11"/>', here: '<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.500a2.5 2.5 0 1 1 3.6 2.200c-.8.4-1.1.9-1.1 1.800M12 16.800v.1"/>', down: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', bin: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>', hide: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M9 20v-6h6v6"/>', book: '<path d="M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v13"/>', task: '<path d="M6 11h10v9H6zM6 17L2 12M16 12c5-1 5 6 0 5"/><path d="M8 8c0-2 2-2 2-4M12 8c0-2 2-2 2-4"/>', star: '<path d="M12 4l2.4 5 5.6.700-4 3.9 1 5.4-5-2.700L7 19l1-5.4-4-3.9 5.6-.700z"/>', gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.600l2.2 2.200M16.2 16.200l2.2 2.200M18.4 5.600l-2.2 2.200M7.8 16.200l-2.2 2.2"/>', doc: '<path d="M6 3h8l4 4v14H6zM9 12h6M9 16h6"/>', decor: '<path d="M5 20V9a7 7 0 0 1 14 0v11M5 14h14"/>', edit: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>',
};
const ic = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const btn = (label, act, cls = '', data = '') => `<button class="btn ${cls}" data-act="${act}" ${data}>${label}</button>`;
const bar = (title, to = '') => `<div class="bar"><button class="ib" data-act="back" data-to="${to}" aria-label="${t('back')}">${ic('back')}</button><h1>${title}</h1></div>`;
const meter = (v) => `<div class="meter"><i style="width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%"></i></div>`;
const LEGAL = (f) => `${f}.html#${lang()}`;

// ── 창과 알림 ──
let closePop = null;
function pop(html, { label = '', onClose } = {}) {
  closePop?.(); const from = document.activeElement;
  layer.innerHTML = `<div class="dim"><div class="pop" role="dialog" aria-modal="true" aria-label="${esc(label)}" tabindex="-1">${html}</div></div>`;
  const box = $('.pop', layer); box.focus({ preventScroll: true });
  const key = (e) => { if (e.key === 'Escape') closePop?.(); if (e.key === 'Tab') { const f = [...box.querySelectorAll('button,a,input')].filter((x) => !x.disabled); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); } } };
  document.addEventListener('keydown', key);
  closePop = () => { document.removeEventListener('keydown', key); layer.innerHTML = ''; closePop = null; from?.focus?.({ preventScroll: true }); onClose?.(); };
  layer.firstChild.addEventListener('click', (e) => { if (e.target === layer.firstChild) closePop?.(); });
  return box;
}
const tell = (title, body, art = '') => pop(`${art}<h2>${title}</h2>${body ? `<p class="sub">${body}</p>` : ''}${btn(t('ok'), 'pop-close')}`, { label: title });
const ask = (title, body, yes, red = false) => new Promise((ok) => { let r = false; const b = pop(`<h2>${title}</h2>${body ? `<p class="sub">${body}</p>` : ''}<div class="two">${btn(t('cancel'), 'pop-close', 'soft')}<button class="btn ${red ? 'red' : ''}" id="yes">${yes}</button></div>`, { label: title, onClose: () => ok(r) }); $('#yes', b).onclick = () => { r = true; closePop(); }; });
let toastT = 0; const toast = (s) => { const e = $('#toast'); e.textContent = s; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); };

// ── 길 찾기 ──
const go = (h, swap = false) => { const u = `#/${h}`; if (location.hash === u) return render(); if (swap) { history.replaceState(null, '', u); render(); } else location.hash = u; };
let map = null, offLive = null, focusBed = null, here = null;
const SCREENS = {};
function render() {
  closePop?.(); map?.remove(); map = null; offLive?.(); offLive = null;
  let [name, arg] = location.hash.replace(/^#\/?/, '').split('/');
  if (!S.app.consent && name !== 'consent') name = 'title';
  if (S.app.consent && !SCREENS[name]) name = 'map';
  if (name === 'walk' && !isWalking()) { go('map', true); return; }
  const main = ['map', 'garden', 'records', 'more'];
  tabs.hidden = !main.includes(name);
  if (!tabs.hidden) tabs.innerHTML = main.map((k) => `<a href="#/${k}" ${k === name ? 'aria-current="page"' : ''}>${ic(k)}${t(`t_${k}`)}</a>`).join('');
  const s = SCREENS[name]; view.innerHTML = s.html(arg) + (isWalking() && !['walk', 'map'].includes(name) && !tabs.hidden ? `<div style="height:76px"></div>` : ''); view.scrollTop = 0; view.dataset.screen = name; s.on?.(arg);
}
const redraw = () => { const y = view.scrollTop; render(); view.scrollTop = y; };
const mark = (id) => { if (S.garden.seen[id] !== now()) void saveGarden({ ...S.garden, seen: { ...S.garden.seen, [id]: now() } }); };

// ── 시작과 동의 ──
/* 계절 그림(GPT가 그림). 못 불러오면 코드로 그린 풍경이 그대로 보여요 */
const pic = (k) => `<img class="pic" src="img/scene-${k}.webp" alt="" onerror="this.remove()">`;
SCREENS.title = { html: () => `<div class="title"><div class="back">${sceneSvg(seasonOf(new Date()), true)}${pic(seasonOf(new Date()))}</div><div><div class="logo">${logoSvg()}${t('app')}</div><h1>${t('tagline')}</h1></div><div class="foot"><p>${t('title_sub')}</p>${btn(S.app.consent ? t('resume_app') : t('start'), 'start')}<label class="between sm"><span>${t('s_lang')}</span><select id="lang" style="font:inherit;min-height:40px;border:1px solid #B9CDBD;border-radius:12px;padding:4px 8px;background:#fff;color:inherit">${LANGS.map(([k, n]) => `<option value="${k}" ${k === lang() ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div></div>`, on: () => { $('#lang').onchange = (e) => { setLang(e.target.value); void saveApp({ lang: lang() }); render(); }; } };
const agreed = new Set();
SCREENS.consent = { html: () => `<div class="page">${bar(t('c_title'), 'title')}<p class="sub">${t('c_sub')}</p>${['age', 'terms', 'loc'].map((k) => `<button class="pick" role="checkbox" aria-checked="${agreed.has(k)}" data-act="agree" data-k="${k}"><span class="bx">${ic('check')}</span><span><b>${t(`c_${k}`)}</b><span>${t(`c_${k}_b`)}</span></span></button>`).join('')}<div class="list"><a href="${LEGAL('terms')}" target="_blank" rel="noopener">${ic('doc')}<span class="grow">${t('terms')}</span>${ic('next')}</a><a href="${LEGAL('privacy')}" target="_blank" rel="noopener">${ic('doc')}<span class="grow">${t('privacy')}</span>${ic('next')}</a></div><div class="card warn"><h3>${t('safe_t')}</h3><p class="sub">${t('safe_b')}</p></div><div class="foot-gap"></div>${agreed.size < 3 ? `<p class="sub sm" style="text-align:center">${t('c_left', { n: agreed.size })}</p>` : ''}<button class="btn" data-act="consent" ${agreed.size < 3 ? 'disabled' : ''}>${t('c_go')}</button></div>` };

// ── 지도 ──
let mode = 'slow';
SCREENS.map = {
  html: () => {
    const g = S.garden, d = today(g, now()), n = Object.keys(g.beds).length, full = d.seeds >= RULES.seedsPerDay, w = isWalking();
    return `<div class="mapwrap"><div class="maparea"><div class="mapbox" id="map"></div><div class="maptop"><h1>${n ? t('m_total', { n }) : t('m_empty_t')}</h1><p class="sub">${full ? t('m_today_full') : n || d.ms ? t('m_today', { min: Math.floor(d.ms / 60_000), s: d.seeds, b: d.beds.length }) : t('m_empty_b')}</p></div><div class="fab"><button data-act="legend" aria-label="${t('m_legend')}">${ic('help')}</button><button data-act="here" aria-label="${t('m_here')}">${ic('here')}</button></div></div><div class="sheet">${w ? btn(t('walking_bar'), 'to-walk') : `<div class="seg">${['slow', 'walk'].map((m) => `<button data-act="mode" data-k="${m}" aria-pressed="${m === mode}">${t(m)}</button>`).join('')}</div>${btn(t(mode === 'slow' ? 'go_slow' : 'go'), 'begin')}`}</div></div>`;
  },
  on: () => {
    const b = focusBed ? boundsOf(h3.cellToBoundary(focusBed).map(([lat, lon]) => ({ lat, lon }))) : gardenBounds(h3, S.garden); focusBed = null;
    map = makeMap($('#map'), { garden: S.garden, here, fit: b, pad: { top: 110, bottom: 60, left: 40, right: 40 }, onBed: openBed, onNoTiles: () => toast(t('m_notile')), onSketch: () => toast(t('e_gl')) });
    const m = map; void navigator.permissions?.query({ name: 'geolocation' }).then(async (q) => { if (q.state !== 'granted' || here) return; try { here = await locate(); if (m === map) { m.set({ here }); if (!b) m.go(here); } } catch { /* 못 찾으면 그대로 둔다 */ } }, () => {});
  },
};
const ladder = (on = 0) => `<div class="steps">${[1, 2, 3, 4].map((s) => `<div class="${s === on ? 'on' : ''}">${stageSvg('cherry', s)}${s === 4 ? t('st_day5') : t('st_day', { n: s })}<br>${t(`st${s}`)}</div>`).join('')}</div>`;
const bedList = () => Object.entries(S.garden.beds).map(([id, b], i) => ({ id, ...b, stage: stageOf(b.growth), name: b.name || t('bed_n', { n: i + 1 }) }));
function openBed(id) {
  const b = bedList().find((x) => x.id === id); if (!b) return; mark('visit');
  const met = Object.keys(b.met);
  pop(`<div class="art" style="width:220px">${bedSvg(b.stage, met, id.length + b.growth)}</div><div class="between"><h2>${esc(b.name)}</h2><button class="ib" data-act="bed-name" data-id="${id}" aria-label="${t('bed_name')}">${ic('edit')}</button></div><p class="sub">${t('bed_days', { n: daysOf(b.growth), s: t(`st${b.stage}`) })} · ${t('bed_last', { d: day(b.last) })}</p>${ladder(b.stage)}<p class="sub">${b.stage === 4 ? t('bed_max') : t('bed_next')}</p>${met.length ? `<div class="flowers">${met.map((k) => `<div>${flowerSvg(k)}${t(`f_${k}`)}</div>`).join('')}</div>` : ''}<div class="two">${location.hash.startsWith('#/map') ? '' : btn(t('bed_map'), 'bed-map', 'soft', `data-id="${id}"`)}${btn(t('close'), 'pop-close')}</div>`, { label: b.name });
}

// ── 걷는 중 ──
let onMap = false;
/** 1km에 걸리는 시간. 멈춰 있거나 아직 모르면 줄표 */
const paceTxt = (mps) => { if (!(mps > 0.5)) return '–'; const s = Math.round(1000 / mps / 5) * 5; return `${Math.floor(s / 60)}'${String(s % 60).padStart(2, '0')}"`; };
const KEEP = ['w_keep', 'w_keep_b'];
SCREENS.walk = {
  html: () => { const v = live(); return `<div class="wk ${onMap ? 'onmap' : ''}">${onMap ? '<div class="mapbox" id="map"></div>' : `<div class="back">${sceneSvg(seasonOf(new Date(), S.active?.south), false, 'xMidYMid')}${pic(seasonOf(new Date(), S.active?.south))}</div>`}<div class="wktop"><div class="seg">${['slow', 'walk'].map((m) => `<button data-act="live-mode" data-k="${m}" aria-pressed="${m === v.mode}">${t(m)}</button>`).join('')}</div><div class="big"><b id="w-min" style="font-weight:400"></b><span>${t('w_min')}</span></div><div class="alarm" id="w-fast" role="alert" hidden><b>${t('w_fast_t')}</b><span>${t('w_fast_b')}</span></div><p class="say" id="w-say"></p><div class="gps" id="w-gps"><i></i><span></span></div></div><div class="wkcard" id="w-card"></div></div>`; },
  on: () => {
    let sig = ''; if (onMap) { const v = live(); map = makeMap($('#map'), { garden: S.garden, route: v.route, here: v.here, view: { top: 170, bottom: 330, left: 0, right: 0 }, onNoTiles: () => toast(t('m_notile')), onSketch: () => toast(t('e_gl')) }); }
    let drawn = 0;
    const up = (v) => {
      if (!v || !$('#w-min')) return;
      $('#w-min').textContent = Math.floor(v.activeMs / 60_000); const rest = v.status === 'paused'; $('.wk').classList.toggle('fast', v.fast); $('#w-fast').hidden = !v.fast;
      $('#w-say').textContent = rest ? t('w_paused') : v.status === 'resting' && v.distanceM > 0 ? t('w_resting') : v.seeds >= RULES.seedsPerDay ? t('w_full') : t('w_talk');
      const g = $('#w-gps'); g.hidden = rest; g.className = `gps ${v.signal}`; $('span', g).textContent = t(`gps_${v.signal}`);
      const k = [v.seeds, rest, v.ride, v.beds, km(v.distanceM), paceTxt(v.mps)].join();
      if (k !== sig) { sig = k; $('#w-card').innerHTML = `<div class="row"><h2 class="grow">${t('w_seeds', { n: v.seeds })}</h2><div class="seeds">${[0, 1, 2, 3, 4].map((i) => seedSvg(i < v.seeds)).join('')}</div></div><div class="facts"><span>${t('w_dist', { km: km(v.distanceM) })}</span><span>${t('w_pace', { p: paceTxt(v.mps) })}</span><span>${t('w_beds', { n: v.beds })}</span></div><div class="note">${v.ride ? `<b>${t('w_ride_t')}</b><span>${t('w_ride_b')}</span>` : `<b>${t(KEEP[0])}</b><span>${t(KEEP[1])}</span>`}</div><div class="two">${btn(t(onMap ? 'w_scene' : 'w_map'), 'live-map', 'soft')}${btn(t(rest ? 'w_resume' : 'w_pause'), rest ? 'resume' : 'pause', rest ? '' : 'soft')}</div>${btn(t('w_end'), 'end', rest ? 'soft' : '')}`; }
      if (map && Date.now() - drawn > 3000) { drawn = Date.now(); map.set({ route: v.route, here: v.here }); if (v.here) map.go(v.here); }
    };
    up(live()); offLive = onWalk(up);
  },
};
async function endWalk() {
  const v = live(); if (!v) return;
  if (!(await ask(t('e_t'), `${span(v.activeMs)} · ${km(v.distanceM)}km\n${t('e_b')}`, t('e_go')))) return;
  const before = { ...S.garden.met }, id = await finish(); onMap = false;
  fresh = new Set(Object.keys(S.garden.met).filter((k) => !before[k])); go(`done/${id}`, true);
}
let fresh = new Set();

// ── 결과와 기록 하나 ──
const walkOf = (id) => S.walks.find((w) => w.id === id);
const grewHtml = (w, isNew) => {
  const o = w.out, names = Object.fromEntries(bedList().map((b) => [b.id, b.name])), by = {}; for (const s of o.seeds) by[s.id] = (by[s.id] ?? 0) + 1;
  return `${o.grown.length ? `<h2>${t('r_beds')}</h2><div class="list">${o.grown.map((x) => `<button data-act="bed" data-id="${x.cell}"><span class="thumb">${stageSvg(Object.keys(S.garden.beds[x.cell]?.met ?? {})[0] ?? 'dandelion', x.to)}</span><span class="grow"><b>${esc(names[x.cell] ?? t('r_beds'))}</b><small>${!x.from ? t('r_new') : x.from === x.to ? t('r_same') : t('r_grow', { a: t(`st${x.from}`), b: t(`st${x.to}`) })}</small></span>${ic('next')}</button>`).join('')}</div>` : ''}${o.seeds.length ? `<h2>${t('r_seeds')}</h2><div class="flowers">${Object.entries(by).map(([k, n]) => `<div>${flowerSvg(k)}${t(`f_${k}`)}${n > 1 ? ` ×${n}` : ''}${isNew && fresh.has(k) ? `<em>${t('r_first')}</em>` : ''}</div>`).join('')}</div>` : ''}`;
};
const statsHtml = (w) => `<div class="stats"><div><b>${span(w.movingMs)}</b><span>${t('time')}</span></div><div><b>${km(w.distanceM)}<small style="font-size:15px">km</small></b><span>${t('dist')}</span></div><div><b>${span(w.totalMs)}</b><span>${t('total')}</span></div></div>`;
async function walkMap(id, still) {
  const r = (await routeOf(id)).map(([lat, lon, seg]) => ({ lat, lon, seg })), box = $('#map'); if (!box) return;
  map = makeMap(box, { garden: S.garden, route: r, fit: r.length > 1 ? boundsOf(r) : null, still, pad: 36, onBed: still ? null : openBed, onNoTiles: () => toast(t('m_notile')) });
}
SCREENS.done = {
  html: (id) => { const w = walkOf(id); if (!w) return ''; const o = w.out; return `<div class="page" style="padding-top:0"><div class="hero"><div class="mapbox" id="map"></div></div><h1>${o.short ? t('r_short_t') : t('r_t')}</h1>${o.short ? `<p class="sub">${t('r_short_b')}</p>` : `<p class="sub">${o.spots ? t('r_path', { n: o.spots }) : t('r_hide_b')}</p>`}<div class="card">${statsHtml(w)}</div>${grewHtml(w, true)}${o.xp ? `<p class="row sub"><span style="width:24px">${sunSvg()}</span>${t('r_got', { s: o.sun, x: o.xp })}</p>` : ''}${o.full ? `<div class="card warn"><p>${t('m_today_full')}</p></div>` : ''}<div class="foot-gap"></div>${btn(t('r_done'), 'to-garden')}</div>`; },
  on: (id) => { if (!walkOf(id)) return go('map', true); void walkMap(id, true); },
};
SCREENS.record = {
  html: (id) => { const w = walkOf(id); if (!w) return ''; const top = Math.max(...w.splits.map((s) => s.ms / s.m), 1e-9); return `<div class="page">${bar(day(w.startedAt), 'records')}<p class="sub">${t(w.mode)} · ${clock(w.startedAt)}</p><div class="hero" style="border-radius:20px;margin:0"><div class="mapbox" id="map"></div></div><p class="sub sm">${t('rec_only')}</p><div class="card">${statsHtml(w)}</div>${w.splits.some((s) => !s.part) ? `<div class="card"><h3>${t('rec_split')}</h3><div class="splits">${w.splits.filter((s) => !s.part).map((s, i) => `<div><span>${i + 1}km</span><i style="width:${Math.round((s.ms / s.m / top) * 100)}%"></i><b>${mmss(s.ms)}</b></div>`).join('')}</div></div>` : ''}${grewHtml(w)}<div class="foot-gap"></div>${btn(t('rec_del'), 'del-walk', 'red', `data-id="${w.id}"`)}</div>`; },
  on: (id) => { if (!walkOf(id)) return go('records', true); void walkMap(id, false); },
};

// ── 기록 ──
let period = 'week', shown = 20;
SCREENS.records = { html: () => {
  const d = new Date(); d.setHours(0, 0, 0, 0); if (period === 'week') d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); else d.setDate(1);
  const l = S.walks.filter((w) => period === 'all' || w.startedAt >= +d), sum = (k) => l.reduce((a, w) => a + w[k], 0), ws = weeks(S.walks, Date.now()), top = Math.max(...ws.map((w) => w.min), 1);
  return `<div class="page"><h1>${t('t_records')}</h1><div class="seg">${['week', 'month', 'all'].map((k) => `<button data-act="period" data-k="${k}" aria-pressed="${k === period}">${t(`p_${k}`)}</button>`).join('')}</div><div class="card"><div class="stats"><div><b>${span(sum('movingMs'))}</b><span>${t('time')}</span></div><div><b>${km(sum('distanceM'))}<small style="font-size:15px">km</small></b><span>${t('dist')}</span></div><div><b>${t('times', { n: l.length })}</b><span>${t('count')}</span></div></div></div>${S.walks.length ? `<div class="card"><h3>${t('rec_week8')}</h3><div class="chart" role="img" aria-label="${t('rec_week8')}: ${ws.map((w) => Math.round(w.min)).join(', ')}">${ws.map((w, i) => `<div class="${i === 7 ? 'on' : ''}"><b>${w.min ? Math.round(w.min) : ''}</b><i style="height:${Math.round((w.min / top) * 72)}px"></i>${new Date(w.start).getMonth() + 1}/${new Date(w.start).getDate()}</div>`).join('')}</div></div>` : ''}${l.length ? `<div class="list">${l.slice(0, shown).map((w) => `<button data-act="open-walk" data-id="${w.id}"><span class="thumb">${flowerSvg(w.out.seeds[0]?.id ?? 'dandelion')}</span><span class="grow"><b>${day(w.startedAt)}</b><small>${t(w.mode)} · ${span(w.movingMs)} · ${km(w.distanceM)}km</small></span>${ic('next')}</button>`).join('')}</div>${l.length > shown ? btn(t('more_show'), 'show-walks', 'soft') : ''}` : `<div class="card" style="text-align:center"><div style="width:90px;margin:0 auto">${stageSvg('cherry', 1)}</div><p class="sub">${t(S.walks.length ? 'rec_empty_p' : 'rec_empty')}</p></div>`}</div>`;
} };

// ── 내 정원 ──
let bedsShown = 12;
SCREENS.garden = { html: () => {
  const g = S.garden, lv = levelOf(g.xp), bs = bedList().sort((a, b) => b.growth - a.growth || (a.last < b.last ? 1 : -1)), met = Object.keys(g.met), ps = g.pots.map((p) => p.id).reverse(), wet = g.seen.water === now();
  return `<div class="page" style="padding-top:0"><div class="scene">${gardenSvg(bs.map((b) => ({ stage: b.stage, kinds: Object.keys(b.met) })), ps, DECOR.filter((d) => g.decor[d] === 1), t('t_garden'))}<div class="gtop"><div><h1>${t('t_garden')}</h1><p class="sm">${t('g_sub')}</p></div><span class="pill">${sunSvg()}${num(g.sun)}</span></div></div><div class="card"><div class="between"><b>${t('g_level', { n: lv.lv })}</b><span class="sub sm">${num(lv.into)} / ${num(lv.need)}</span></div>${meter(lv.into / lv.need)}</div><div class="two">${btn(wet ? t('g_watered') : t('g_water'), 'water', wet ? 'soft' : '', wet ? 'disabled' : '')}${btn(t('decor'), 'to-decor', 'soft')}</div><div class="between"><h2>${t('book')}</h2><a href="#/book" class="sm"><b>${t('book_n', { n: met.length })}</b></a></div><div class="flowers">${(met.length ? met.slice(-4) : ['cherry', 'sunflower', 'cosmos', 'camellia']).map((k) => `<button data-act="flower" data-id="${k}" class="${g.met[k] ? '' : 'no'}">${flowerSvg(k, !!g.met[k])}${t(`f_${k}`)}</button>`).join('')}</div><h2>${t('g_beds')}</h2>${bs.length ? `<div class="beds">${bs.slice(0, bedsShown).map((b) => `<button data-act="bed" data-id="${b.id}">${bedSvg(b.stage, Object.keys(b.met), b.growth + b.id.length)}<b>${esc(b.name)}</b><span>${t('bed_days', { n: daysOf(b.growth), s: t(`st${b.stage}`) })}</span></button>`).join('')}</div>${bs.length > bedsShown ? btn(t('more_show'), 'show-beds', 'soft') : ''}` : `<p class="sub">${t('g_none')}</p>`}${ps.length ? `<h2>${t('g_pots')}</h2><p class="sub">${t('g_pots_b')}</p><div class="pots">${ps.slice(0, 24).map((k) => potSvg(k)).join('')}</div>` : ''}</div>`;
} };
SCREENS.book = { on: () => mark('book'), html: () => `<div class="page">${bar(t('book'), 'garden')}<p><b>${t('book_n', { n: Object.keys(S.garden.met).length })}</b></p><p class="sub">${t('book_b')}</p><div class="flowers">${FLOWERS.map(({ id }) => `<button data-act="flower" data-id="${id}" class="${S.garden.met[id] ? '' : 'no'}">${flowerSvg(id, !!S.garden.met[id])}${t(`f_${id}`)}</button>`).join('')}</div></div>` };
SCREENS.decor = { on: () => mark('look'), html: () => { const g = S.garden; return `<div class="page">${bar(t('decor'), 'garden')}<div class="between"><span class="pill" style="background:#FFF7E3">${sunSvg()}${t('g_sun', { n: num(g.sun) })}</span></div><p class="sub">${t('decor_b')}</p><div class="tiles">${DECOR.map((d) => `<div class="tile">${decorSvg(d)}<b>${t(`d_${d}`)}</b>${g.decor[d] ? btn(t(g.decor[d] === 1 ? 'd_out' : 'd_put'), 'decor-move', 'mini soft', `data-id="${d}"`) : btn(t('d_get', { n: RULES.decorSun }), 'decor-get', `mini ${g.sun < RULES.decorSun ? 'soft' : ''}`, `data-id="${d}"`)}</div>`).join('')}</div></div>`; } };

// ── 더보기 ──
const ready = () => [...dailyTasks(now()), ...FIRSTS].filter((q) => !S.garden.claimed[claimKey(q.id, now())] && taskHave(S.garden, q.id, now()) >= q.need).length;
SCREENS.more = { html: () => { const n = ready(), lf = lifeOf(S.garden); return `<div class="page"><h1>${t('t_more')}</h1><div class="list">${[['tasks', 'task', n ? `<span class="pill" style="background:var(--pink-s)">${n}</span>` : ''], ['marks', 'star', `<span class="sub sm">${MARKS.filter((m) => lf[m.key] >= m.need).length} / 12</span>`], ['book', 'book', ''], ['decor', 'decor', ''], ['how', 'help', ''], ['settings', 'gear', '']].map(([k, i, x]) => `<a href="#/${k}">${ic(i)}<b class="grow">${t(k)}</b>${x}${ic('next')}</a>`).join('')}</div><h2>${t('s_law')}</h2>${lawList()}<p class="sub sm">${t('s_map')}\n${t('s_ver', { v: VERSION })}</p></div>`; } };
const lawList = () => `<div class="list">${['privacy', 'terms', 'support'].map((k) => `<a href="${LEGAL(k)}" target="_blank" rel="noopener">${ic('doc')}<span class="grow">${t(k)}</span>${ic('next')}</a>`).join('')}</div>`;
const TO = { move: 'map', beds: 'map', water: 'garden', visit: 'garden', book: 'book', look: 'decor', f_walk: 'map', f_bed: 'map', f_met: 'book', f_decor: 'decor' };
SCREENS.tasks = { html: () => { const d = now(), g = S.garden, item = (q) => { const have = Math.min(q.need, taskHave(g, q.id, d)), got = g.claimed[claimKey(q.id, d)]; return `<div class="card"><div class="between"><b>${t(`q_${q.id}`)}</b><span class="sub sm">${have} / ${q.need}</span></div>${meter(have / q.need)}<div class="row"><span class="sub sm grow">${t('tk_win', { s: q.sun, x: q.xp })}</span>${got ? `<b class="sub">${t('tk_got')}</b>` : have >= q.need ? btn(t('tk_get'), 'claim', 'mini', `data-id="${q.id}"`) : `<a class="btn mini soft" href="#/${TO[q.id]}">${t('tk_do')}</a>`}</div></div>`; }; return `<div class="page">${bar(t('tasks'), 'more')}<p class="sub">${t('tasks_b')}</p><h2>${t('tk_today')}</h2>${dailyTasks(d).map(item).join('')}<h2>${t('tk_first')}</h2>${FIRSTS.map(item).join('')}</div>`; } };
const MARK_ART = { first: 'daisy', steady: 'clover', months: 'cosmos', km50: 'canola', km300: 'sunflower', bed1: 'violet', bed100: 'hydrangea', bloom1: 'cherry', slow10: 'wind', met6: 'pink', met20: 'camellia', decor6: 'tulip' };
SCREENS.marks = { html: () => { const lf = lifeOf(S.garden), on = (m) => lf[m.key] >= m.need; return `<div class="page">${bar(t('marks'), 'more')}<div class="card"><div class="between"><b>${t('marks_n', { n: MARKS.filter(on).length })}</b></div>${meter(MARKS.filter(on).length / 12)}</div>${[...MARKS].sort((a, b) => on(b) - on(a)).map((m) => `<div class="card mk"><span class="thumb">${flowerSvg(MARK_ART[m.id], on(m))}</span><div class="grow"><b>${t(`k_${m.id}`)}</b><p class="sub sm">${t(`k_${m.id}_h`)}</p>${on(m) ? `<b class="sm" style="color:var(--leaf-d)">${t('mk_done')}</b>` : `${meter(lf[m.key] / m.need)}<span class="sub sm">${t('mk_left', { n: Math.ceil(m.need - lf[m.key]) })}</span>`}</div></div>`).join('')}</div>`; } };
SCREENS.how = { html: () => `<div class="page">${bar(t('how'), 'more')}${[[stageSvg('cherry', 3), 1], [seedSvg(true), 2], [stageSvg('cherry', 4), 3], [stageSvg('violet', 2), 4]].map(([a, i]) => `<div class="card mk"><span class="thumb">${a}</span><div class="grow"><b>${t(`how_${i}`)}</b><p class="sub">${t(`how_${i}b`)}</p></div></div>`).join('')}<div class="card">${ladder()}</div><div class="card warn"><h3>${t('safe_t')}</h3><p class="sub">${t('safe_b')}</p></div>${btn(t('ok'), 'how-ok')}</div>` };
SCREENS.settings = { html: () => { const s = S.app.set, n = S.app.hidden.length; return `<div class="page">${bar(t('settings'), 'more')}<h2>${t('s_lang')}</h2><div class="list" role="radiogroup" aria-label="${t('s_lang')}">${LANGS.map(([k, name]) => `<button role="radio" aria-checked="${k === lang()}" data-act="lang" data-k="${k}" lang="${k}"><span class="grow">${name}</span>${k === lang() ? ic('check') : ''}</button>`).join('')}</div><h2>${t('s_walk')}</h2><div class="list">${['sound', 'haptic', 'voice', 'auto'].map((k) => `<button role="switch" aria-checked="${s[k]}" data-act="set" data-k="${k}"><span class="grow"><b>${t(`s_${k}`)}</b><small>${t(`s_${k}_b`)}</small></span><span class="sw"></span></button>`).join('')}</div><h2>${t('s_pace')}</h2><p class="sub">${t('s_pace_b')}</p><div class="list" role="radiogroup" aria-label="${t('s_pace')}">${PACE.sets.map((k) => `<button role="radio" aria-checked="${k === s.pace}" data-act="pace" data-k="${k}"><span class="grow">${t('s_pace_n', { n: k / 60 })}</span>${k === s.pace ? ic('check') : ''}</button>`).join('')}</div><h2>${t('s_hide')}</h2><p class="sub">${t('s_hide_b')}</p><div class="list"><button data-act="hide">${ic('hide')}<span class="grow"><b>${t('s_hide_add')}</b><small>${t('s_hide_n', { n })}</small></span>${ic('next')}</button>${n ? `<button data-act="unhide">${ic('here')}<span class="grow">${t('s_hide_clear')}</span></button>` : ''}</div><h2>${t('s_data')}</h2><div class="list"><button data-act="export">${ic('down')}<span class="grow"><b>${t('s_export')}</b><small>${t('s_export_b')}</small></span></button><button data-act="wipe" class="red">${ic('bin')}<b class="grow">${t('s_wipe')}</b></button></div><h2>${t('s_law')}</h2>${lawList()}<p class="sub sm">${t('s_map')}\n${t('s_ver', { v: VERSION })}</p></div>`; } };

// ── 누르기 ──
const denied = (why) => tell(t(why === 'denied' ? 'p_deny_t' : 'p_none_t'), t(why === 'denied' ? 'p_deny_b' : 'p_none_b'));
const ACT = {
  'pop-close': () => closePop?.(), back: (d) => go(d.to || 'map', false),
  start: () => go(S.app.consent ? 'map' : 'consent'), agree: (d) => { agreed.has(d.k) ? agreed.delete(d.k) : agreed.add(d.k); redraw(); $(`[data-k="${d.k}"]`)?.focus({ preventScroll: true }); },
  consent: async () => { if (agreed.size < 3) return; await saveApp({ consent: { age14: true, terms: true, location: true, version: '2027-01-15', at: new Date().toISOString() } }); void navigator.storage?.persist?.(); go('how', true); },
  'how-ok': async () => { const first = !S.app.seenHow; await saveApp({ seenHow: true }); go(first ? 'map' : 'more', true); },
  mode: (d) => { mode = d.k; view.querySelectorAll('[data-act=mode]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === mode)); $('[data-act=begin]').textContent = t(mode === 'slow' ? 'go_slow' : 'go'); },
  begin: async (_, el) => { el.disabled = true; const why = await begin(mode); if (!why) { onMap = false; go('walk'); } else { el.disabled = false; denied(why); } },
  'to-walk': () => go('walk'), 'live-mode': (d) => { setMode(d.k); redraw(); }, 'live-map': () => { onMap = !onMap; render(); }, pause, resume, end: endWalk,
  here: async (_, el) => { el.disabled = true; try { here = await locate(); map?.set({ here }); map?.go(here); } catch (e) { denied(e?.code === 1 ? 'denied' : 'none'); } el.disabled = false; },
  legend: () => pop(`<h2>${t('m_legend')}</h2>${ladder()}<p class="sub">${t('lg_b')}</p><p class="sub">${t('lg_c')}</p>${btn(t('ok'), 'pop-close')}`, { label: t('m_legend') }),
  bed: (d) => openBed(d.id), 'bed-map': (d) => { focusBed = d.id; closePop(); go('map'); },
  'bed-name': (d) => { const b = pop(`<h2>${t('bed_name')}</h2><input type="text" id="nm" maxlength="16" aria-label="${t('bed_name')}"><p class="sub">${t('bed_name_b')}</p><div class="two">${btn(t('cancel'), 'pop-close', 'soft')}${btn(t('save'), 'bed-save', '', `data-id="${d.id}"`)}</div>`, { label: t('bed_name') }); const i = $('#nm', b); i.value = S.garden.beds[d.id].name ?? ''; i.focus(); },
  'bed-save': async (d) => { const name = $('#nm').value.trim().slice(0, 16); await saveGarden({ ...S.garden, beds: { ...S.garden.beds, [d.id]: { ...S.garden.beds[d.id], name: name || undefined } } }); closePop(); if (!location.hash.startsWith('#/map')) redraw(); openBed(d.id); },
  'to-garden': () => go('garden'), 'to-decor': () => go('decor'), 'show-beds': () => { bedsShown += 24; redraw(); }, 'show-walks': () => { shown += 30; redraw(); }, period: (d) => { period = d.k; shown = 20; redraw(); },
  'open-walk': (d) => go(`record/${d.id}`), 'del-walk': async (d) => { if (await ask(t('rec_del'), t('rec_del_b'), t('del'), true)) { try { await removeWalk(d.id); go('records', true); } catch { toast(t('e_fail')); } } },
  water: () => { mark('water'); redraw(); toast(t('g_watered')); },
  flower: (d) => { const n = S.garden.met[d.id] ?? 0; pop(`<div class="art">${flowerSvg(d.id, n > 0)}</div><h2>${t(`f_${d.id}`)}</h2><p class="sub">${t(`wh_${FLOWERS.find((f) => f.id === d.id).when}`)}\n${n ? t('book_met', { n }) : t('book_not')}</p>${btn(t('ok'), 'pop-close')}`, { label: t(`f_${d.id}`) }); },
  'decor-get': async (d) => { const g = S.garden, name = t(`d_${d.id}`); if (g.sun < RULES.decorSun) return tell(name, t('d_lack', { n: num(RULES.decorSun - g.sun) }), `<div class="art">${decorSvg(d.id)}</div>`); if (await ask(t('d_ask', { d: name, n: RULES.decorSun }), t('decor_b'), t('d_yes'))) { await saveGarden(buyDecor(S.garden, d.id)); redraw(); } },
  'decor-move': async (d) => { await saveGarden(moveDecor(S.garden, d.id)); redraw(); },
  claim: async (d) => { const q = [...dailyTasks(now()), ...FIRSTS].find((x) => x.id === d.id); if (!q) return redraw(); await saveGarden(claim(S.garden, q, now())); redraw(); toast(t('tk_win', { s: q.sun, x: q.xp })); },
  pace: async (d) => { await saveApp({ set: { ...S.app.set, pace: Number(d.k) } }); redraw(); }, lang: async (d) => { setLang(d.k); await saveApp({ lang: d.k }); redraw(); }, set: async (d) => { await saveApp({ set: { ...S.app.set, [d.k]: !S.app.set[d.k] } }); redraw(); $(`[data-act=set][data-k="${d.k}"]`)?.focus({ preventScroll: true }); },
  hide: async () => { if (isWalking()) return toast(t('s_busy')); if (S.app.hidden.length >= RULES.hiddenMax) return toast(t('s_hide_max')); if (!(await ask(t('s_hide_add'), t('s_hide_ask'), t('s_hide_ok')))) return; try { const p = await locate(); if (!(p.acc <= 100)) return tell(t('p_rough_t'), t('p_rough_b')); const cells = hideCells(h3, p); await saveApp({ hidden: [...S.app.hidden, cells] }); await saveGarden(clearArea(h3, S.garden, cells)); await saveWalks(S.walks.map((w) => clearWalk(w, cells))); redraw(); toast(t('s_hide_done')); } catch (e) { denied(e?.code === 1 ? 'denied' : 'none'); } },
  unhide: async () => { if (await ask(t('s_hide_clear'), t('s_hide_clear_b'), t('ok'))) { await saveApp({ hidden: [] }); redraw(); } },
  export: async () => { const u = URL.createObjectURL(new Blob([JSON.stringify(await exportAll(), null, 1)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = `petalpace-${now()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); },
  wipe: async () => { if (isWalking()) return toast(t('s_busy')); if (await ask(t('s_wipe'), t('s_wipe_b'), t('s_wipe_ok'), true)) { try { await wipe(); } catch { return toast(t('e_fail')); } agreed.clear(); here = null; go('title', true); } },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) void ACT[b.dataset.act]?.(b.dataset, b); });
window.addEventListener('hashchange', render);

setLang(guess());
// 두 창에서 함께 쓰면 기록이 섞여서 한 창만 연다
if (navigator.locks && !(await new Promise((ok) => { const c = new AbortController(), i = setTimeout(() => c.abort(), 2500); navigator.locks.request('petalpace-one-window', { signal: c.signal }, () => { clearTimeout(i); ok(true); return new Promise(() => {}); }).catch(() => ok(false)); }))) {
  view.innerHTML = `<div class="page" style="justify-content:center;text-align:center"><div style="width:110px;margin:0 auto">${stageSvg('cherry', 2)}</div><h1>${t('e_tab')}</h1><p class="sub">${t('e_tab_b')}</p><button class="btn" id="re">${t('retry')}</button></div>`; $('#re').onclick = () => location.reload(); await new Promise(() => {});
}
onSaveFail(() => toast(t('e_fail'))); await load(); setLang(S.app.lang ?? guess());
const back = await recover(); render();
if (!canSave) toast(t('e_store'));
if (back) {
  go('walk', true);
  const b = pop(`<h2>${t('rc_t')}</h2><p class="sub">${t('rc_b')}</p>${btn(t('rc_go'), 'x')}${btn(t('rc_end'), 'x', 'soft')}`, { label: t('rc_t') }), [a, c] = b.querySelectorAll('.btn');
  a.onclick = () => { closePop(); resume(); }; c.onclick = async () => { closePop(); const id = await finish(); go(`done/${id}`, true); };
}
