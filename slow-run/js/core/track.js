// 산책 기록 계산기. GPS 점을 하나씩 넣으면 거리와 움직인 시간을 센다.
// 신호가 끊기거나 위치가 튀거나 잠깐 쉰 구간은 거리로 잇지 않는다.
import { meters } from './geo.js';
export const TRACK = {
  maxAcc: 35,        // 이보다 부정확한 점은 버린다(m)
  maxMps: 12.5,      // 걷거나 달려서 낼 수 없는 속도
  minMps: 0.5,       // 이보다 느리면 멈춘 것으로 본다
  gapMs: 60_000, idleMs: 10_000, smooth: 3, splitM: 1000,
};
export class Tracker {
  constructor(startedAt, autoPause = true) {
    Object.assign(this, { startedAt, autoPause, route: [], dist: 0, moving: 0, seg: 0, splits: [], pausedAt: null, pausedMs: 0, idle: 0 });
    this.used = 0; this.weak = 0; this.jumps = 0; this.lastT = -Infinity; this.splitMs = 0; this.reset();
  }
  reset() { this.fix = null; this.raw = null; this.odd = null; this.k = null; }
  cutLine() { if (this.fix) this.seg++; this.reset(); }
  rest(t) { if (this.fix && t - this.fix.t > TRACK.idleMs) this.idle += t - this.fix.t; }
  pause(t) { if (this.pausedAt !== null) return; this.rest(t); this.pausedAt = t; this.cutLine(); }
  resume(t) { if (this.pausedAt === null) return; this.pausedMs += Math.max(0, t - this.pausedAt); this.pausedAt = null; this.cutLine(); }
  begin(s) { this.rest(s.t); this.raw = s; this.odd = null; this.k = null; const p = this.soft(s); this.fix = p; this.used++; this.route.push({ lat: p.lat, lon: p.lon, t: s.t, m: this.dist, seg: this.seg }); }
  /** 흔들림 줄이기: 정확한 점일수록 더 믿는 한 줄짜리 칼만 필터 */
  soft(s) {
    const r = Math.max(3, s.acc) ** 2;
    if (!this.k) { this.k = { lat: s.lat, lon: s.lon, v: r, t: s.t }; return s; }
    const k = this.k, v = k.v + ((s.t - k.t) / 1000) * TRACK.smooth ** 2, g = v / (v + r);
    this.k = { lat: k.lat + g * (s.lat - k.lat), lon: k.lon + g * (s.lon - k.lon), v: v * (1 - g), t: s.t };
    return { ...s, lat: this.k.lat, lon: this.k.lon };
  }
  add(s) {
    if (this.pausedAt !== null || !(s.t > this.lastT) || s.t < this.startedAt) return;
    if (!Number.isFinite(s.lat) || !Number.isFinite(s.lon) || Math.abs(s.lat) > 90 || Math.abs(s.lon) > 180) return;
    this.lastT = s.t;
    if (!Number.isFinite(s.acc) || s.acc < 0 || s.acc > TRACK.maxAcc) { this.weak++; return; }
    if (!this.fix) return this.begin(s);
    const before = this.odd ?? this.raw;
    if (s.t - before.t > TRACK.gapMs) { this.cutLineKeepIdle(s); return; }
    const wobble = Math.max(4, Math.min(12, s.acc * 0.5)), sec = (s.t - this.raw.t) / 1000, d = meters(this.raw, s);
    if (Math.max(0, d - wobble) / sec > TRACK.maxMps || (this.odd && sec > 10 && d > 100)) {
      // 한 번 튄 점은 버리고, 튄 자리에서 계속 이어지면 거기서 새 줄을 시작한다
      this.jumps++;
      const o = this.odd;
      if (o && meters(o, s) / Math.max(0.001, (s.t - o.t) / 1000) <= TRACK.maxMps) this.cutLineKeepIdle(s); else this.odd = s;
      return;
    }
    this.odd = null; this.raw = s; this.used++;
    const p = this.soft(s), step = meters(this.fix, p);
    if (step < wobble) return;
    const dt = s.t - this.fix.t, walked = step / (dt / 1000) >= TRACK.minMps;
    if (!walked && dt > TRACK.idleMs) this.idle += dt;
    this.advance(step, walked ? dt : 0);
    this.fix = p; this.route.push({ lat: p.lat, lon: p.lon, t: s.t, m: this.dist, seg: this.seg });
  }
  cutLineKeepIdle(s) { this.rest(s.t); this.seg++; this.reset(); this.begin(s); }
  advance(d, ms) {
    let left = d, leftMs = ms;
    while (left > 0) {
      const room = TRACK.splitM * (this.splits.length + 1) - this.dist, take = Math.min(room, left), part = leftMs * (take / left);
      this.dist += take; this.splitMs += part; left -= take; leftMs -= part;
      if (take === room) { this.splits.push({ m: TRACK.splitM, ms: Math.round(this.splitMs) }); this.splitMs = 0; }
    }
    this.moving += ms;
  }
  summary(now) {
    const end = Math.max(now, this.startedAt), held = this.pausedMs + (this.pausedAt !== null ? Math.max(0, end - this.pausedAt) : 0);
    const open = this.pausedAt === null && this.fix ? end - this.fix.t : 0, still = open > TRACK.idleMs;
    const total = end - this.startedAt, tail = this.dist - this.splits.length * TRACK.splitM;
    return {
      totalMs: total, activeMs: Math.max(0, total - held - (this.autoPause ? this.idle + (still ? open : 0) : 0)), movingMs: this.moving, distanceM: this.dist,
      splits: tail >= 1 ? [...this.splits, { m: Math.round(tail), ms: Math.round(this.splitMs), part: true }] : [...this.splits],
      status: this.pausedAt !== null ? 'paused' : this.autoPause && still ? 'resting' : 'walking',
    };
  }
}
/** 저장해 둔 점과 쉰 기록으로 처음부터 다시 계산한다 */
export function replay(startedAt, endedAt, samples, events, autoPause = true) {
  const k = new Tracker(startedAt, autoPause);
  const all = [...samples.map((s) => ({ t: s.t, s })), ...events.map((e) => ({ t: e.t, e }))].filter((x) => x.t <= endedAt).sort((a, b) => a.t - b.t || (a.e ? -1 : 1));
  for (const x of all) { if (x.s) k.add(x.s); else if (x.e.type === 'pause') k.pause(x.t); else k.resume(x.t); }
  return k;
}
