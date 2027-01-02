/* 산책 한 번을 맡아요. 실제 GPS만 써요. 가짜 위치로 걷는 기능은 없어요. */
window.Walking = (() => {
const { Walk, Guard, RULE, replay, cells, judge, movedIn } = Track;
let w = null, cur = null, samples = [], events = [], guard = null, steps = null, watch = null, lock = null, tick = null, saved = 0, car = false, said = { km: 0, item: 0, hour: 0 }, seen = { n: 0, list: [] }, audio = null, on = () => {}, tell = () => '', mayStep = false;
const S = () => Store.s, T = (k, v) => tell(k, v), now = () => Date.now();
const dayKey = (t = now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const today = () => { const s = S(), d = dayKey(); if (s.today?.d !== d) s.today = { d, m: 0, spots: 0 }; return s.today; };

/* ── 소리와 진동 ── */
const VO = { ko: 'ko', en: 'en', ja: 'ja', 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW' };
/** 기기 안에 있는 목소리만 써요. 인터넷으로 글을 보내 읽는 목소리는 쓰지 않아요 */
function speak(text) {
  if (!S().set.voice || !window.speechSynthesis) return;
  const want = VO[S().lang] || 'en', all = speechSynthesis.getVoices().filter((v) => v.localService), v = all.find((x) => x.lang.replace('_', '-') === want) || all.find((x) => x.lang.slice(0, 2) === want.slice(0, 2));
  if (!v) return; const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; speechSynthesis.speak(u);
}
function chime(up = true) {
  if (!S().set.sound || !audio) return;
  try { void audio.resume(); (up ? [784, 1047] : [659, 523]).forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .16; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.25, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .5); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .55); }); } catch { /* 소리를 못 내는 기기예요 */ }
}
const buzz = (p) => { if (S().set.vib) try { navigator.vibrate?.(p); } catch { /* 진동이 없어요 */ } };
const notify = (text, up = true) => { chime(up); buzz(up ? [120, 80, 120] : [350]); speak(text); };

/* ── 걸음 어림 ── 흔들림의 오르내림을 세요. 기기 밖으로 보내지 않아요 */
async function askSteps() { if (typeof DeviceMotionEvent === 'undefined') return 'none'; try { const r = DeviceMotionEvent.requestPermission ? await DeviceMotionEvent.requestPermission() : 'granted'; mayStep = r === 'granted'; return mayStep ? 'ok' : 'denied'; } catch { return 'none'; } }
function countSteps(g) {
  stopSteps(); if (!mayStep) return;
  let n = 0, avg = 9.8, soft = 0, high = false, at = 0, prev = now(), got = false;
  const f = (e) => { const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; const t = now(), dt = Math.min(.2, Math.max(0, t - prev) / 1000), v = Math.hypot(a.x, a.y || 0, a.z || 0); prev = t; got = true; avg += (v - avg) * (1 - Math.exp(-dt / 1.5)); soft += (v - avg - soft) * (1 - Math.exp(-dt / .04)); if (!high && soft > 1.1 && t - at > 260) { high = true; at = t; n++; } else if (soft < .2) high = false; };
  addEventListener('devicemotion', f);
  const id = setInterval(() => { if (got) { g.on = true; g.step(now(), n); } }, 3000);
  steps = () => { removeEventListener('devicemotion', f); clearInterval(id); steps = null; };
}
const stopSteps = () => steps?.();

/* ── 위치 ── */
const locate = () => new Promise((ok, no) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(ok, no, { enableHighAccuracy: true, timeout: 20000, maximumAge: 5000 }) : no({ code: 2 }));
async function where() { const p = await locate(); return { lat: p.coords.latitude, lon: p.coords.longitude }; }
async function stay() { try { lock = await navigator.wakeLock?.request('screen'); } catch { lock = null; } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && watch !== null) void stay(); if (document.visibilityState === 'hidden') keep(true); });
addEventListener('pagehide', () => keep(true));
function listen() {
  if (watch !== null) return; void stay();
  watch = navigator.geolocation.watchPosition((p) => { const c = p.coords, t = Math.abs(now() - p.timestamp) < 60000 ? Math.round(p.timestamp) : now(); got({ t, lat: c.latitude, lon: c.longitude, acc: c.accuracy }); }, (e) => { if (e.code === 1) on('denied'); }, { enableHighAccuracy: true, maximumAge: 0, timeout: 30000 });
}
function quiet() { if (watch !== null) { navigator.geolocation.clearWatch(watch); watch = null; } void lock?.release?.().catch?.(() => {}); lock = null; stopSteps(); clearInterval(tick); tick = null; }

/* ── 저장 ── 꺼져도 이어 걸을 수 있게 5초마다 적어요 */
function keep(force) {
  if (!cur) return; const t = now(), gap = samples.length > 3600 ? 15000 : 5000;
  if (!force && t - saved < gap) return; saved = t;
  Store.live.set({ ...cur, samples: samples.map((s) => [s.t - cur.at, +s.lat.toFixed(6), +s.lon.toFixed(6), Math.round((s.acc ?? 99) * 10) / 10]), events, blocks: guard?.blocks || [] });
}
const room = () => Math.max(0, RULE.dayM - today().m);
/** 지금까지 걸은 거리로 마을에 새로 올 물건 수 */
const coming = (m) => cur?.mode === 'town' ? Math.floor((S().townM + Math.min(m, room())) / RULE.item) - Math.floor(S().townM / RULE.item) : 0;
function got(s) {
  if (!w || samples.length && s.t <= samples[samples.length - 1].t) return;
  samples.push(s); w.add(s);
  if (w.restAt === null) { guard.add(s); const from = guard.check(); if (from !== null) ride(from); }
  keep(); on('tick');
}
function ride(from) {
  const lastE = events[events.length - 1]?.t ?? 0, t = Math.max(from, cur.at + 1, lastE + 1);
  events = events.filter((e) => e.t < t); events.push({ k: 'pause', t }); guard.cut(t); w = replay(cur.at, cur.auto, samples, events); car = true;
  said.km = Math.floor(w.m / 1000); said.item = coming(w.m); keep(true); notify(T('say_car'), false); on('state');
}
function look() {
  if (!w) return; const km = Math.floor(w.m / 1000), it = coming(w.m), hour = Math.floor(w.moving / 3600000);
  if (it > said.item) { const item = Art.itemAt(Math.floor(S().townM / RULE.item) + it - 1); said.item = it; notify((km > said.km ? T('say_km', { n: km }) + ' ' : '') + T('say_item', { item: T('i_' + item.t) })); said.km = Math.max(said.km, km); on('state'); }
  else if (km > said.km) { said.km = km; notify(T('say_km', { n: km })); }
  if (hour > said.hour) { said.hour = hour; notify(T('say_rest')); }
  on('tick');
}
const attach = () => { listen(); tick ??= setInterval(() => { look(); keep(); }, 1000); };

const api = {
  init: (f, t) => { on = f; tell = t; }, askSteps, where, dayKey, today, notify, speak,
  /** 버튼을 누른 바로 그 순간에 불러야 소리를 쓸 수 있어요 */
  wake() { try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); void audio.resume(); } catch { audio = null; } window.speechSynthesis?.getVoices(); },
  get on() { return !!cur; }, get cur() { return cur; }, get car() { return car; },
  start(mode) {
    if (cur) return; const at = now(); cur = { id: at.toString(36), mode, at, auto: S().set.auto }; w = new Walk(at, cur.auto); samples = []; events = []; guard = new Guard(); car = false; said = { km: 0, item: 0, hour: 0 }; seen = { n: 0, list: [] };
    countSteps(guard); attach(); keep(true); notify(T('say_start', { dog: S().dog.name }));
  },
  pause() { if (!w || w.restAt !== null) return; const t = now(); events.push({ k: 'pause', t }); w.pause(t); keep(true); notify(T('say_pause'), false); on('state'); },
  resume() { if (!w) return; const t = now(); events.push({ k: 'resume', t }); w.resume(t); guard.cut(t); car = false; keep(true); notify(T('say_resume')); on('state'); },
  /** 앱이 꺼졌다 켜졌을 때 되살려요 */
  recover() {
    const x = Store.live.get(); if (!x || cur) return null;
    const { samples: sm, events: ev, blocks, ...c } = x; cur = c; events = ev; samples = sm.map(([t, lat, lon, acc]) => ({ t: t + c.at, lat, lon, acc })); guard = new Guard(blocks); w = replay(c.at, c.auto, samples, events); said = { km: Math.floor(w.m / 1000), item: coming(w.m), hour: Math.floor(w.moving / 3600000) };
    return Math.max(c.at + 1, samples[samples.length - 1]?.t ?? 0, events[events.length - 1]?.t ?? 0);
  },
  goOn(lastAt) { if (events[events.length - 1]?.k !== 'pause') { events.push({ k: 'pause', t: lastAt + 1 }); w.pause(lastAt + 1); } countSteps(guard); attach(); api.resume(); },
  state() {
    if (!w) return null; const t = now(), s = w.sum(t), l = w.last;
    if (w.route.length !== seen.n) { seen.n = w.route.length; seen.list = cur.mode === 'town' ? cells(w.route, S().hidden.flat(), true) : []; }
    const add = Math.min(s.m, room()), items = coming(s.m);
    return { ...s, sig: !l ? 'find' : t - l.t > 15000 ? 'lost' : l.acc == null || l.acc > 25 ? 'weak' : 'good', items, next: add < s.m ? null : Math.ceil(RULE.item - (S().townM + add) % RULE.item), spots: seen.list.length, route: w.route, me: l && w.route.length ? w.route[w.route.length - 1] : l, car };
  },
  /** 끝내고 마을, 자리, 간식을 한 번에 더해요 */
  finish(at) {
    if (!w) return null; const end = Math.max(at ?? now(), cur.at + 1), s = S(), r = w.sum(end), share = guard.share(), verdict = judge(w, share), d = today();
    const res = { id: cur.id, mode: cur.mode, at: cur.at, end, m: Math.round(r.m), active: r.active, moving: r.moving, total: r.total, splits: w.splits.map(Math.round), verdict, from: 0, items: 0, fresh: 0, again: 0, snack: 0, xp: 0, cap: false, lantern: 0, route: null };
    const step = Math.max(1, Math.ceil(w.route.length / 400)); let seg = -1;
    res.route = w.route.filter((p, i) => { const f = p.seg !== seg; seg = p.seg; return f || i % step === 0 || i === w.route.length - 1; }).map((p) => [+p.lat.toFixed(5), +p.lon.toFixed(5), p.seg]);
    if (verdict === 'ok') {
      const m = Math.min(r.m, room()); res.cap = m < r.m - 1; res.from = Math.floor(s.townM / RULE.item);
      if (cur.mode === 'town') {
        s.townM += m; res.items = Math.floor(s.townM / RULE.item) - res.from;
        let score = 0;
        for (const c of cells(w.route, s.hidden.flat())) {
          const x = s.spots[c] ??= { p: 0, n: 0, d: '', u: 0 }; if (x.d !== d.d) { x.d = d.d; x.u = 0; }
          const isNew = x.p === 0, p = Math.min(isNew ? 20 : 10, 20 - x.u); if (p <= 0) continue;
          x.p = Math.min(100, x.p + p); x.u += p; x.n++; score += p; isNew ? res.fresh++ : res.again++;
        }
        s.ribbon += Math.min(5, Math.floor(score / 20)); s.stat.spots += res.fresh;
      }
      const sp = Math.max(0, Math.min(res.fresh, RULE.daySpots - d.spots));
      res.xp = Math.floor(m / 1000 * 100) + sp * 20; res.snack = Math.floor(m / 1000 * 25) + sp * 5; d.m += m; d.spots += sp;
    }
    if (verdict !== 'hold') {
      s.ball.n = Math.min(5, s.ball.n + Math.floor(r.m / 1000));
      const p = s.party; if (p && end > p.from) { res.lantern = Math.max(0, Math.min(100 - p.n, Math.floor(movedIn(w.route, Math.max(p.from, p.joined), p.to) / 60000 * 4))); p.n += res.lantern; }
    }
    s.stat.walks++; s.stat.m += r.m; const mon = dayKey(cur.at).slice(0, 7); if (!s.stat.months.includes(mon)) s.stat.months.push(mon);
    s.walks.unshift(res); quiet(); Store.live.del(); speak(T('say_done', { n: (r.m / 1000).toFixed(1) })); cur = w = null; samples = []; events = [];
    return res;
  },
};
return api;
})();
