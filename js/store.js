/* 저장은 이 기기 안에만 해요. 다른 게임과 이름이 겹치지 않아요. */
window.Store = (() => {
const KEY = 'kkosoonvillage.save.v1', LIVE = 'kkosoonvillage.walk.v1';
const fresh = () => ({ v: 1, lang: null, ok: null, dog: null, set: { voice: true, sound: true, vib: true, auto: true }, xp: 0, snack: 0, townM: 0, order: {}, spots: {}, hidden: [], walks: [], gear: [...Data.STARTER], on: {}, own: [], use: {}, ball: { day: '', n: 0 }, friends: [], buddy: null, ribbon: 0, proj: {}, helped: 0, quest: {}, first: {}, goal: {}, party: null, partyN: 0, partyHelp: 0, season: null, seen: 0, stat: { walks: 0, m: 0, spots: 0, months: [] } });
let s = fresh(), broken = false, say = () => {};
/* 저장된 값이 깨졌거나 빠졌으면 그 칸만 처음 값으로 둬요 */
const isMap = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const NUMS = ['xp', 'snack', 'townM', 'ribbon', 'helped', 'partyN', 'partyHelp', 'seen'], LISTS = ['hidden', 'walks', 'gear', 'own', 'friends'], MAPS = ['order', 'spots', 'on', 'use', 'proj', 'first'];
function mend(x) {
  const f = fresh(), o = { ...f, ...x };
  for (const k of NUMS) if (!Number.isFinite(o[k]) || o[k] < 0) o[k] = 0;
  for (const k of LISTS) if (!Array.isArray(o[k])) o[k] = f[k];
  for (const k of MAPS) if (!isMap(o[k])) o[k] = {};
  for (const k of ['ball', 'quest', 'goal', 'stat', 'set']) o[k] = isMap(o[k]) ? { ...f[k], ...o[k] } : f[k];
  if (!isMap(o.dog) || !Data.BREED_IDS.includes(o.dog.breed) || typeof o.dog.name !== 'string') o.dog = null; else if (![0, 1, 2].includes(o.dog.coat)) o.dog.coat = 0;
  if (!['ko', 'en', 'ja', 'zh-Hans', 'zh-Hant'].includes(o.lang)) o.lang = null;
  o.walks = o.walks.filter((w) => isMap(w) && typeof w.id === 'string' && ['at', 'm', 'moving', 'active'].every((k) => Number.isFinite(w[k]))).map((w) => ({ items: 0, from: 0, fresh: 0, again: 0, snack: 0, xp: 0, verdict: 'ok', mode: 'town', end: w.at, ...w, splits: Array.isArray(w.splits) ? w.splits : [], route: Array.isArray(w.route) ? w.route : null }));
  o.hidden = o.hidden.filter(Array.isArray).slice(0, 5); o.gear = [...new Set([...Data.STARTER, ...o.gear.filter((g) => Data.gear(g))])];
  for (const [k, v] of Object.entries(o.spots)) if (!/^-?\d+:-?\d+:-?\d+$/.test(k) || !isMap(v) || !Number.isFinite(v.p)) delete o.spots[k];
  for (const [k, v] of Object.entries(o.order)) if (!Array.isArray(v) || v.length !== 25 || new Set(v).size !== 25 || v.some((n) => !(n >= 0 && n < 25))) delete o.order[k];
  for (const [k, v] of Object.entries(o.on)) if (v && Data.gear(v)?.slot !== k) delete o.on[k];
  if (!isMap(o.season) || !Number.isFinite(o.season.pts) || !Array.isArray(o.season.got)) o.season = null;
  if (!isMap(o.party) || !Number.isFinite(o.party.to) || !Number.isFinite(o.party.n)) o.party = null;
  if (!isMap(o.quest.c)) o.quest.c = {}; if (!Array.isArray(o.quest.got)) o.quest.got = []; if (!Array.isArray(o.stat.months)) o.stat.months = []; if (!isMap(o.today)) delete o.today;
  return o;
}
/* 휴대폰 앱에서는 앱이 저장을 맡아요(window.NATIVE). 브라우저에서는 이 값이 없어요 */
const N = window.NATIVE || null, send = (m) => window.ReactNativeWebView?.postMessage(JSON.stringify(m));
if (N) { const x = N.save; if (x && x.v === 1) s = mend(x); if (!s.lang && N.lang) s.lang = N.lang; }
else {
  let raw = null; try { raw = localStorage.getItem(KEY); } catch { broken = true; }
  // 글이 깨져 있으면 지우지 않고 옆에 옮겨 둔 뒤 새로 시작해요
  if (raw) try { const x = JSON.parse(raw); if (x && x.v === 1) s = mend(x); } catch { try { localStorage.setItem(KEY + '.broken', raw); } catch { /* 자리가 없어요 */ } }
}
let gone = false;
const save = () => {
  if (gone) return;
  if (N) { send({ k: 'save', v: s }); return; }
  for (let i = 0; i < 40; i++) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); broken = false; return; } catch { const old = [...s.walks].reverse().filter((w) => w.route).slice(0, 5); if (!old.length) { broken = true; say('nosave'); return; } old.forEach((w) => { w.route = null; }); say('full'); }
  }
};
/* 다른 창에서 기록을 바꾸거나 지우면 이 창은 덮어쓰지 않고 새로 불러와요 */
if (!N) addEventListener('storage', (e) => { if (e.storageArea && (e.key === null || e.key === KEY && !e.newValue)) { gone = true; location.reload(); } });
return {
  get s() { return s; }, save, onProblem: (f) => { say = f; }, broken: () => broken,
  native: N, send, live: { get: () => { if (N) return N.walk; try { const x = JSON.parse(localStorage.getItem(LIVE)); return x && typeof x.id === 'string' && Number.isFinite(x.at) && Array.isArray(x.samples) && Array.isArray(x.events) && ['town', 'free'].includes(x.mode) ? { ...x, samples: x.samples.filter((a) => Array.isArray(a) && a.length >= 4 && a.every(Number.isFinite)) } : null; } catch { return null; } }, set: (x) => { if (N) return; try { localStorage.setItem(LIVE, JSON.stringify(x)); } catch { say('nosave'); } }, del: () => { if (N) return; try { localStorage.removeItem(LIVE); } catch { /* 저장소가 없어요 */ } } },
  wipe: () => { const { lang } = s; s = fresh(); s.lang = lang; if (N) { N.walk = null; return; } try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '.broken'); localStorage.removeItem(LIVE); } catch { /* 저장소가 없어요 */ } },
};
})();
