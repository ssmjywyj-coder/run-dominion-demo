// 정원 규칙. 화면과 저장에 기대지 않는 순수 계산이라서 그대로 시험할 수 있다.
// 바탕 게임의 수치(자리마다 처음 20, 다시 찾으면 10, 하루 한 번, 최대 100 / 한 자리 50m / 출발·도착 200m 제외)를 그대로 쓴다.
import { mix } from './geo.js';
import { FLOWERS, nextFlower } from './flowers.js';
export const RULES = {
  cellRes: 9, spotRes: 12, minCellM: 50, hideEndsM: 200, first: 20, again: 10, max: 100,
  seedMin: 8, seedsPerDay: 5, bedMin: 5, bedsPerDay: 40, spotEveryM: 20, minWalkM: 200, minWalkMs: 60_000,
  // 꽃밭은 바탕처럼 하루 40곳까지지만, 5분에 한 곳꼴로 묶어서 걷는 사람과 달리는 사람이 같은 시간에 같은 만큼 받는다
  // 바탕은 1km에 경험치 100·골드 25, 하루 15km까지. 빨리 갈수록 유리하지 않게 10분=1km로 바꿔 시간으로 센다
  xpPerMin: 10, sunPerMin: 2.5, minPerDay: 150, xpNewBed: 20, sunNewBed: 5, decorSun: 600, hiddenMax: 5,
};
export const emptyGarden = () => ({ beds: {}, spots: {}, pots: [], met: {}, sun: 0, xp: 0, days: {}, claimed: {}, seen: {}, decor: {}, life: { walks: 0, m: 0, ms: 0, slow: 0, months: {} } });
export const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const today = (g, day) => g.days[day] ?? { ms: 0, seeds: 0, beds: [], fresh: 0 };
/** 1일 새싹, 2일 봉오리, 3일 꽃, 5일 꽃무리 */
export const stageOf = (growth) => (growth >= 60 ? 4 : growth >= 40 ? 3 : growth >= 30 ? 2 : growth > 0 ? 1 : 0);
export const daysOf = (growth) => (growth ? 1 + Math.round((growth - RULES.first) / RULES.again) : 0);
export const xpNeed = (lv) => Math.round(100 * lv ** 1.3);
export function levelOf(xp) { let lv = 1, into = xp; while (into >= xpNeed(lv)) into -= xpNeed(lv++); return { lv, into, need: xpNeed(lv) }; }
/** 오늘 움직인 시간(ms)으로 지금까지 찾은 씨앗 수 */
export const seedsFor = (ms) => Math.min(RULES.seedsPerDay, Math.floor(ms / 60_000 / RULES.seedMin));
/** 숨길 곳: 지금 자리 대신 둘레 구역 번호 7개만 남긴다 */
export const hideCells = (h3, p) => h3.gridDisk(h3.latLngToCell(p.lat, p.lon, RULES.cellRes), 1);

/** 길을 따라 약 10m마다 한 점씩. 출발·도착 200m와 숨긴 곳은 뺀다 */
function* along(h3, route, hidden) {
  const end = (route.at(-1)?.m ?? 0) - RULES.hideEndsM;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1], b = route[i], len = b.m - a.m;
    if (a.seg !== b.seg || len <= 0) continue;
    const n = Math.max(1, Math.ceil(len / 10));
    for (let k = 0; k < n; k++) {
      const f = (k + 0.5) / n, m = a.m + len * f;
      if (m < RULES.hideEndsM || m > end) continue;
      const p = mix(a, b, f), cell = h3.latLngToCell(p.lat, p.lon, RULES.cellRes);
      if (!hidden.has(cell)) yield { ...p, m, t: a.t + (b.t - a.t) * f, len: len / n, cell };
    }
  }
}
/** 지나온 자리(순서대로)와 길꽃 자리 */
export function survey(h3, route, hidden = new Set()) {
  const cells = new Map(), spots = []; let next = RULES.hideEndsM;
  for (const p of along(h3, route, hidden)) {
    const c = cells.get(p.cell) ?? { m: 0, t: p.t }; c.m += p.len; cells.set(p.cell, c);
    if (p.m >= next) { spots.push({ id: h3.latLngToCell(p.lat, p.lon, RULES.spotRes), cell: p.cell }); next = Math.max(next + RULES.spotEveryM, p.m - RULES.spotEveryM); }
  }
  for (const [id, c] of cells) if (c.m < RULES.minCellM) cells.delete(id);
  return { cells, spots };
}
/**
 * 산책 하나를 정원에 심는다. garden 은 바꾸지 않고 새 정원과 결과를 돌려준다.
 * 빠르기는 어디에도 쓰지 않는다. 받는 양은 움직인 시간과 하루 한도로만 정한다.
 */
export function plant(h3, garden, walk, hidden = new Set()) {
  const g = structuredCloneSafe(garden), day = dayKey(walk.startedAt), d = structuredCloneSafe(today(g, day)); // 원본은 그대로 둔다
  const out = { seeds: [], grown: [], fresh: 0, spots: 0, xp: 0, sun: 0, short: false, full: false };
  g.life.walks++; g.life.m += walk.distanceM; g.life.ms += walk.movingMs; if (walk.mode === 'slow') g.life.slow++; g.life.months[day.slice(0, 7)] = 1;
  if (walk.distanceM < RULES.minWalkM || walk.movingMs < RULES.minWalkMs) { out.short = true; d.ms += walk.movingMs; finishSeeds([]); g.days[day] = d; return { garden: g, out }; }
  const { cells, spots } = survey(h3, walk.route, hidden);
  const room = Math.max(0, Math.min(RULES.bedsPerDay - d.beds.length, Math.max(1, Math.floor(walk.movingMs / 60_000 / RULES.bedMin))));
  const open = [...cells.keys()].filter((c) => !d.beds.includes(c));
  for (const c of open.slice(0, room)) {
    const old = g.beds[c], before = old?.growth ?? 0;
    g.beds[c] = { ...(old ?? { first: day, met: {} }), growth: Math.min(RULES.max, before + (before ? RULES.again : RULES.first)), last: day };
    d.beds.push(c); out.grown.push({ cell: c, from: stageOf(before), to: stageOf(g.beds[c].growth) });
    if (!before) { out.fresh++; d.fresh++; }
  }
  for (const s of spots) { if (!(s.id in g.spots)) { g.spots[s.id] = 1; out.spots++; } }
  const minLeft = Math.max(0, RULES.minPerDay - d.ms / 60_000), min = Math.min(walk.movingMs / 60_000, minLeft);
  out.xp = Math.floor(min * RULES.xpPerMin) + out.fresh * RULES.xpNewBed; out.sun = Math.floor(min * RULES.sunPerMin) + out.fresh * RULES.sunNewBed;
  g.xp += out.xp; g.sun += out.sun; d.ms += walk.movingMs;
  finishSeeds([...cells].filter(([c]) => g.beds[c]));
  out.full = d.seeds >= RULES.seedsPerDay;
  g.days[day] = d;
  return { garden: g, out };

  function finishSeeds(beds) {
    const total = seedsFor(d.ms);
    for (let i = d.seeds; i < total; i++) {
      const id = nextFlower(g.met, { date: new Date(walk.startedAt), mode: walk.mode, south: !!walk.south });
      const at = beds.length ? beds[(i - d.seeds) % beds.length][0] : null;
      g.met[id] = (g.met[id] ?? 0) + 1;
      if (at) g.beds[at].met[id] = (g.beds[at].met[id] ?? 0) + 1; else g.pots.push({ id, day });
      out.seeds.push({ id, cell: at });
    }
    d.seeds = Math.max(d.seeds, total);
  }
}
function structuredCloneSafe(x) { return JSON.parse(JSON.stringify(x)); }

// ── 오늘의 정원 일: 하루 3개(걷기 1, 쉬는 날에도 할 수 있는 것 2). 첫걸음은 한 번씩 ──
export const TASKS = [
  { id: 'move', need: 10, sun: 30, xp: 20, walk: true }, { id: 'beds', need: 3, sun: 30, xp: 20, walk: true },
  { id: 'water', need: 1, sun: 20, xp: 20 }, { id: 'visit', need: 1, sun: 20, xp: 20 }, { id: 'book', need: 1, sun: 10, xp: 10 }, { id: 'look', need: 1, sun: 10, xp: 10 },
];
export const FIRSTS = [{ id: 'f_walk', need: 1 }, { id: 'f_bed', need: 1 }, { id: 'f_met', need: 3 }, { id: 'f_decor', need: 1 }].map((q) => ({ ...q, sun: 20, xp: 20 }));
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export function dailyTasks(day) { const w = TASKS.filter((x) => x.walk), r = TASKS.filter((x) => !x.walk), h = hash(day), i = h % r.length, j = (i + 1 + ((h >>> 8) % (r.length - 1))) % r.length; return [w[(h >>> 16) % w.length], r[i], r[j]]; }
export function taskHave(g, id, day) {
  const d = today(g, day);
  return { move: Math.floor(d.ms / 60_000), beds: d.beds.length, f_walk: g.life.walks, f_bed: Object.keys(g.beds).length, f_met: Object.keys(g.met).length, f_decor: Object.keys(g.decor).length }[id] ?? (g.seen[id] === day ? 1 : 0);
}
export const claimKey = (id, day) => (id.startsWith('f_') ? id : `${day}:${id}`);
export function claim(g, q, day) {
  const k = claimKey(q.id, day);
  if (g.claimed[k] || taskHave(g, q.id, day) < q.need) return g;
  return { ...g, claimed: { ...g.claimed, [k]: 1 }, sun: g.sun + q.sun, xp: g.xp + q.xp };
}
// ── 발자취 12개 ──
export const MARKS = [
  ['first', 'walks', 1], ['steady', 'walks', 20], ['months', 'months', 6], ['km50', 'km', 50], ['km300', 'km', 300], ['bed1', 'beds', 1],
  ['bed100', 'beds', 100], ['bloom1', 'blooms', 1], ['slow10', 'slow', 10], ['met6', 'met', 6], ['met20', 'met', 20], ['decor6', 'decor', 6],
].map(([id, key, need]) => ({ id, key, need }));
export function lifeOf(g) {
  const beds = Object.values(g.beds);
  return { walks: g.life.walks, months: Object.keys(g.life.months).length, km: g.life.m / 1000, beds: beds.length, blooms: beds.filter((b) => stageOf(b.growth) === 4).length, slow: g.life.slow, met: Object.keys(g.met).length, decor: Object.keys(g.decor).length };
}
export const DECOR = ['fence', 'bench', 'birdhouse', 'lantern', 'pond', 'mailbox', 'windmill', 'wateringcan', 'arch', 'swing', 'beehive', 'parasol'];
export function buyDecor(g, id) { return !DECOR.includes(id) || g.decor[id] || g.sun < RULES.decorSun ? g : { ...g, sun: g.sun - RULES.decorSun, decor: { ...g.decor, [id]: 1 } }; }
/** 놓기(1)와 넣어 두기(2) */
export const moveDecor = (g, id) => (g.decor[id] ? { ...g, decor: { ...g.decor, [id]: g.decor[id] === 1 ? 2 : 1 } } : g);

// ── 기록 모아 보기(휴대폰 안에서만 계산) ──
export function weeks(walks, now, n = 8) {
  const mon = new Date(now); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
  return Array.from({ length: n }, (_, i) => {
    const a = new Date(mon), b = new Date(mon); a.setDate(a.getDate() - 7 * (n - 1 - i)); b.setDate(b.getDate() - 7 * (n - 2 - i));
    const w = walks.filter((x) => x.startedAt >= +a && x.startedAt < +b);
    return { start: +a, count: w.length, min: w.reduce((s, x) => s + x.movingMs, 0) / 60_000, m: w.reduce((s, x) => s + x.distanceM, 0) };
  });
}
/** 숨긴 곳의 꽃밭과 길꽃을 정원에서 뺀다 */
export function clearArea(h3, g, cells) {
  const off = new Set(cells), inside = (id) => { const [a, b] = h3.cellToLatLng(id); return off.has(h3.latLngToCell(a, b, RULES.cellRes)); };
  const days = Object.fromEntries(Object.entries(g.days).map(([k, d]) => [k, { ...d, beds: d.beds.map((c) => (off.has(c) ? '' : c)) }]));
  return { ...g, days, beds: Object.fromEntries(Object.entries(g.beds).filter(([c]) => !off.has(c))), spots: Object.fromEntries(Object.entries(g.spots).filter(([id]) => !inside(id))) };
}
/** 숨긴 곳의 구역 번호를 산책 기록에서도 지운다 */
export function clearWalk(w, cells) { const off = new Set(cells); return { ...w, out: { ...w.out, grown: w.out.grown.filter((x) => !off.has(x.cell)), seeds: w.out.seeds.map((s) => (off.has(s.cell) ? { ...s, cell: null } : s)) } }; }
/** 저장이 깨졌거나 옛 모양일 때 쓸 수 있는 것만 살린다 */
export function mend(x) {
  const e = emptyGarden(), o = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), n = (v) => (Number.isFinite(v) && v >= 0 ? v : 0), g = o(x), pick = (v, ok) => Object.fromEntries(Object.entries(o(v)).filter(([, y]) => ok(y)));
  const life = o(g.life), num = (v) => Number.isFinite(v) && v > 0;
  return { ...e, beds: Object.fromEntries(Object.entries(pick(g.beds, (b) => num(b?.growth) && /^\d{4}-\d\d-\d\d$/.test(b.last))).filter(([k]) => /^[0-9a-f]{15}$/.test(k)).map(([k, b]) => [k, { ...b, growth: Math.min(RULES.max, b.growth), met: pick(b.met, num) }])), spots: Object.fromEntries(Object.entries(o(g.spots)).filter(([k]) => /^[0-9a-f]{15}$/.test(k))), pots: Array.isArray(g.pots) ? g.pots.filter((p) => FLOWERS.some((f) => f.id === p?.id)) : [], met: Object.fromEntries(Object.entries(pick(g.met, num)).filter(([k]) => FLOWERS.some((f) => f.id === k))), sun: Math.floor(n(g.sun)), xp: Math.floor(n(g.xp)), days: pick(g.days, (d) => d && Array.isArray(d.beds) && Number.isFinite(d.ms) && Number.isFinite(d.seeds)), claimed: o(g.claimed), seen: o(g.seen), decor: pick(g.decor, (v) => v === 1 || v === 2), life: { walks: n(life.walks), m: n(life.m), ms: n(life.ms), slow: n(life.slow), months: o(life.months) } };
}
export const mendWalks = (l) => (Array.isArray(l) ? l.filter((w) => w && typeof w.id === 'string' && Number.isFinite(w.startedAt) && Number.isFinite(w.distanceM) && Number.isFinite(w.movingMs) && Number.isFinite(w.totalMs) && Array.isArray(w.splits) && Array.isArray(w.out?.seeds) && Array.isArray(w.out?.grown)) : []);
