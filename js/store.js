/* 저장은 이 기기 안에만 해요. 다른 게임과 이름이 겹치지 않아요. */
window.Store = (() => {
const KEY = 'wagglewood.save.v1', LIVE = 'wagglewood.walk.v1';
const fresh = () => ({ v: 1, lang: null, ok: null, dog: null, set: { voice: true, sound: true, vib: true, auto: true }, xp: 0, snack: 0, townM: 0, order: {}, spots: {}, hidden: [], walks: [], gear: [...Data.STARTER], on: {}, own: [], use: {}, ball: { day: '', n: 0 }, friends: [], buddy: null, ribbon: 0, proj: {}, helped: 0, quest: {}, first: {}, goal: {}, party: null, partyN: 0, partyHelp: 0, season: null, seen: 0, stat: { walks: 0, m: 0, spots: 0, months: [] } });
let s = fresh(), broken = false, say = () => {};
try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 1) s = { ...fresh(), ...x, set: { ...fresh().set, ...x.set } }; } catch { broken = true; }
const save = () => {
  for (let i = 0; i < 40; i++) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); broken = false; return; } catch { const old = [...s.walks].reverse().filter((w) => w.route).slice(0, 5); if (!old.length) { broken = true; say('nosave'); return; } old.forEach((w) => { w.route = null; }); say('full'); }
  }
};
return {
  get s() { return s; }, save, onProblem: (f) => { say = f; }, broken: () => broken,
  live: { get: () => { try { return JSON.parse(localStorage.getItem(LIVE)); } catch { return null; } }, set: (x) => { try { localStorage.setItem(LIVE, JSON.stringify(x)); } catch { say('nosave'); } }, del: () => { try { localStorage.removeItem(LIVE); } catch { /* 저장소가 없어요 */ } } },
  wipe: () => { const { lang } = s; s = fresh(); s.lang = lang; try { localStorage.removeItem(KEY); localStorage.removeItem(LIVE); } catch { /* 저장소가 없어요 */ } },
};
})();
