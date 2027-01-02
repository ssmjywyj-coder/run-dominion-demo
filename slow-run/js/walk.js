// 산책 한 번: 진짜 GPS만 쓴다. 가짜 위치로 걷는 기능은 없다.
import { Tracker, replay } from './core/track.js';
import { PaceGuard, RideGuard } from './core/guard.js';
import { RULES, dayKey, plant, seedsFor, today } from './core/garden.js';
import { S, addChunk, rawOf, saveActive, saveWalk } from './store.js';
import { lang, t } from './i18n.js';
const h3 = globalThis.h3;
let trk = null, guard = new RideGuard(), pace = new PaceGuard(), watch = null, lock = null, tick = null, buf = [], chunk = 0, lastFix = null, pts = [], seeds = 0, cells = new Map(), ride = false, offSteps = null, saving = Promise.resolve();
const subs = new Set(); export const onWalk = (f) => { subs.add(f); return () => subs.delete(f); };
const emit = () => { const v = live(); subs.forEach((f) => f(v)); };
export const isWalking = () => !!trk;

// ── 알림: 소리, 진동, 말 ──
let audio = null;
export function wakeSound() { try { audio ??= new (window.AudioContext ?? window.webkitAudioContext)(); void audio.resume(); } catch { audio = null; } }
function chime(notes) {
  if (!S.app.set.sound || !audio) return;
  notes.forEach((f, i) => { const at = audio.currentTime + i * 0.16, o = audio.createOscillator(), g = audio.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.16, at + 0.02); g.gain.exponentialRampToValueAtTime(0.001, at + 0.7); o.connect(g).connect(audio.destination); o.start(at); o.stop(at + 0.75); });
}
const buzz = (p) => { if (S.app.set.haptic) try { navigator.vibrate?.(p); } catch { /* 진동이 없는 기기 */ } };
const VOICE = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW' };
// 안내말은 기기 안의 목소리로만 읽는다. 글이 바깥 음성 서비스로 나가지 않게 한다
function say(k, v) { if (!S.app.set.voice || !('speechSynthesis' in window)) return; const l = VOICE[lang()], own = speechSynthesis.getVoices().find((x) => x.localService && x.lang.replace('_', '-').startsWith(l.slice(0, 2))); if (!own) return; const u = new SpeechSynthesisUtterance(t(k, v)); u.voice = own; u.lang = own.lang; u.rate = 0.95; speechSynthesis.speak(u); }

// ── 걸음: 휴대폰 흔들림으로 어림한다. 탈것을 가려낼 때만 쓰고 저장하지 않는다 ──
async function steps(g) {
  const M = window.DeviceMotionEvent; if (!M) return;
  try { if (M.requestPermission && (await M.requestPermission()) !== 'granted') return; } catch { return; }
  offSteps?.(); let n = 0, mean = 9.8, fast = 0, up = false, last = 0, prev = 0;
  const f = (e) => {
    const a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
    const now = Date.now(), dt = Math.min(0.2, (now - prev) / 1000), v = Math.hypot(a.x, a.y ?? 0, a.z ?? 0); prev = now; g.counting = true;
    mean += (v - mean) * (1 - Math.exp(-dt / 1.5)); fast += (v - mean - fast) * (1 - Math.exp(-dt / 0.04));
    if (!up && fast > 1.1 && now - last > 260) { up = true; last = now; n++; } else if (fast < 0.2) up = false;
  };
  window.addEventListener('devicemotion', f); const i = setInterval(() => g.step(Date.now(), n), 5000);
  offSteps = () => { window.removeEventListener('devicemotion', f); clearInterval(i); };
}
const keepOn = async () => { try { lock = await navigator.wakeLock.request('screen'); } catch { lock = null; } };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (watch !== null) void keepOn(); } else flush(); });
window.addEventListener('pagehide', () => flush());

export const locate = () => new Promise((ok, no) => { if (!navigator.geolocation) return no({ code: 2 }); navigator.geolocation.getCurrentPosition((p) => ok({ lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy }), no, { enableHighAccuracy: true, timeout: 15_000, maximumAge: 5000 }); });
function listen() {
  if (watch !== null) return; void keepOn();
  watch = navigator.geolocation.watchPosition((p) => { const c = p.coords, n = Date.now(), at = Math.abs(n - p.timestamp) < 60_000 ? Math.round(p.timestamp) : n; take({ t: at, lat: c.latitude, lon: c.longitude, acc: c.accuracy }); }, () => emit(), { enableHighAccuracy: true, maximumAge: 0, timeout: 30_000 });
}
/** 쉬는 동안에는 위치를 받지 않는다 */
function deafen() { if (watch !== null) navigator.geolocation.clearWatch(watch); watch = null; offSteps?.(); offSteps = null; void lock?.release?.(); lock = null; }
function take(s) {
  if (!trk || trk.pausedAt !== null) return;
  lastFix = s; pts.push(s); buf.push(s); if (buf.length >= 5) flush();
  trk.add(s); passCell(s);
  if (!ride && trk.pausedAt === null) { const from = guard.add(s); if (from !== null) { stopRide(from); return; } }
  pace.limit = S.app.set.pace; if (s.acc <= 25 && trk.pausedAt === null && pace.add(s.t, trk.dist, s.acc)) { chime([659, 523, 659, 523]); buzz([350, 120, 350]); say('v_fast'); }
  const sum = trk.summary(s.t), base = today(S.garden, dayKey(S.active.startedAt)).ms, n = seedsFor(base + sum.movingMs);
  if (n > seeds) { seeds = n; chime([784, 988, 1175]); buzz(220); say(n >= RULES.seedsPerDay ? 'v_full' : 'v_seed', { n }); }
  emit();
}
let lastM = 0, lastCell = null;
function passCell(s) { const d = trk.dist - lastM; lastM = trk.dist; lastCell = h3.latLngToCell(s.lat, s.lon, RULES.cellRes); if (d > 0 && trk.dist > RULES.hideEndsM && !hiddenSet().has(lastCell)) cells.set(lastCell, (cells.get(lastCell) ?? 0) + d); }
export const hiddenSet = () => new Set(S.app.hidden.flat());
function flush() { if (!buf.length || !S.active) return saving; const b = buf; buf = []; saving = saving.then(() => addChunk(S.active?.id, chunk++, b)); return saving; }
const note = (type, at) => { S.active.events.push({ type, t: at }); return saveActive(S.active); };
function stopRide(from) {
  const at = Math.max(from, S.active.startedAt + 1, (S.active.events.at(-1)?.t ?? 0) + 1); ride = true; guard.clear(); pace.clear(); deafen();
  void note('pause', at); void flush();
  trk = replay(S.active.startedAt, Date.now(), pts, S.active.events, S.active.auto); lastM = trk.dist;
  buzz([200, 120, 200]); chime([523, 392]); say('v_ride'); emit();
}
export function live() {
  if (!trk) return null;
  const n = Date.now(), s = trk.summary(n);
  return { ...s, mode: S.active?.mode ?? 'walk', seeds, ride, beds: [...cells.values()].filter((m) => m >= RULES.minCellM).length, here: lastFix, route: trk.route, fast: pace.fast && trk.pausedAt === null, mps: trk.pausedAt === null && lastFix && n - lastFix.t < 15_000 ? pace.mps : null, signal: !lastFix ? 'find' : n - lastFix.t > 15_000 ? 'lost' : lastFix.acc > 25 ? 'weak' : 'good' };
}
/** 버튼을 누른 순간에 부른다. 거절되면 이유를 돌려준다: 'denied' | 'none' | null */
export async function begin(mode) {
  if (trk) return null;
  wakeSound(); const g = new RideGuard(), st = steps(g);
  let first; try { first = await locate(); } catch (e) { offSteps?.(); offSteps = null; return e?.code === 1 ? 'denied' : 'none'; }
  await st; guard = g; reset();
  const at = Date.now();
  trk = new Tracker(at, S.app.set.auto); seeds = seedsFor(today(S.garden, dayKey(at)).ms);
  await saveActive({ id: `${at.toString(36)}${Math.random().toString(36).slice(2, 6)}`, mode, startedAt: at, auto: S.app.set.auto, events: [], south: first.lat < 0 });
  listen(); tick ??= setInterval(emit, 1000); say('v_start'); emit(); return null;
}
function reset() { pace.clear(); buf = []; chunk = 0; lastFix = null; pts = []; cells = new Map(); ride = false; lastM = 0; }
export function pause() { if (!trk || trk.pausedAt !== null) return; const at = Date.now(); trk.pause(at); pace.clear(); deafen(); void flush(); void note('pause', at); say('v_pause'); emit(); }
export function resume() { if (!trk || trk.pausedAt === null) return; wakeSound(); guard = new RideGuard(); void steps(guard); listen(); tick ??= setInterval(emit, 1000); const at = Date.now(); trk.resume(at); ride = false; lastM = trk.dist; void note('resume', at); say('v_resume'); emit(); }
export function setMode(m) { if (S.active) { S.active.mode = m; void saveActive(S.active); emit(); } }
function stop() { deafen(); clearInterval(tick); tick = null; trk = null; }
/** 창이 닫혔다가 다시 열렸을 때. 마지막 신호까지의 기록을 되살려 쉬는 상태로 둔다 */
export async function recover() {
  const a = S.active; if (!a || trk) return false;
  const raw = await rawOf(a.id), end = raw.at(-1)?.t ?? a.startedAt; reset(); pts = raw; chunk = raw.length + 1000;
  const e = a.events.at(-1); if (e?.type !== 'pause') await note('pause', Math.max(end, e?.t ?? 0) + 1);
  trk = replay(a.startedAt, Date.now(), raw, a.events, a.auto); lastFix = raw.at(-1) ?? null;
  const hid = hiddenSet(); trk.route.forEach((p, i) => { const b = trk.route[i - 1]; if (!b || b.seg !== p.seg || p.m < RULES.hideEndsM) return; const c = h3.latLngToCell(p.lat, p.lon, RULES.cellRes); if (!hid.has(c)) cells.set(c, (cells.get(c) ?? 0) + p.m - b.m); }); lastM = trk.dist;
  seeds = seedsFor(today(S.garden, dayKey(a.startedAt)).ms + trk.moving); return true;
}
export async function finish() {
  const a = S.active; if (!a || !trk) return null;
  const ev = a.events.at(-1), end = ev?.type === 'pause' ? Math.max(ev.t, a.startedAt + 1) : Date.now();
  const k = replay(a.startedAt, end, pts, a.events, a.auto), s = k.summary(end);
  stop();
  const walk = { id: a.id, mode: a.mode, startedAt: a.startedAt, endedAt: end, distanceM: Math.round(s.distanceM), movingMs: Math.round(s.movingMs), activeMs: s.activeMs, totalMs: s.totalMs, splits: s.splits };
  const { garden, out } = plant(h3, S.garden, { ...walk, route: k.route, south: a.south }, hiddenSet());
  buf = []; await saving; await saveWalk(garden, { ...walk, out }, k.route.map((p) => [+p.lat.toFixed(6), +p.lon.toFixed(6), p.seg])); pts = [];
  say('v_end'); emit(); return a.id;
}
