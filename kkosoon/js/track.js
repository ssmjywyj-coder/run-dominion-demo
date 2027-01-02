/* 걸은 거리 계산. 위치는 이 기기 안에서만 계산하고 밖으로 보내지 않아요. */
window.Track = (() => {
const R = 6371008.8, rad = (d) => d * Math.PI / 180;
const dist = (a, b) => { const p = rad(b.lat - a.lat) / 2, q = rad(b.lon - a.lon) / 2, h = Math.sin(p) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(q) ** 2; return 2 * R * Math.asin(Math.min(1, Math.sqrt(h))); };
const RULE = { acc: 35, fast: 12.5, slow: .5, gap: 60000, idle: 10000, km: 1000, item: 250, minWalk: 200, minMove: 60000, edge: 200, cellNeed: 50, dayM: 15000, daySpots: 40 };

/** 신호를 하나씩 넣으면 거리와 시간을 세요. 흔들림, 순간이동, 끊긴 구간은 거리로 잇지 않아요 */
class Walk {
  constructor(at, auto = true) { Object.assign(this, { at, auto, m: 0, moving: 0, idle: 0, rest: 0, restAt: null, route: [], seg: 0, splits: [], splitMs: 0, n: 0, weak: 0, jumps: 0, last: null, lastT: -1, base: null, raw: null, hop: null, est: null }); }
  cut() { if (this.base) this.seg++; this.base = this.raw = this.hop = this.est = null; }
  settle(t) { if (this.base && t - this.base.t > RULE.idle) this.idle += t - this.base.t; }
  pause(t) { if (this.restAt !== null) return; this.settle(t); this.restAt = t; this.cut(); }
  resume(t) { if (this.restAt === null) return; this.rest += Math.max(0, t - this.restAt); this.restAt = null; this.cut(); }
  begin(s) { this.settle(s.t); this.base = { ...s }; this.raw = s; this.hop = null; this.est = { lat: s.lat, lon: s.lon, v: Math.max(3, s.acc) ** 2, t: s.t }; this.route.push({ lat: s.lat, lon: s.lon, t: s.t, m: this.m, seg: this.seg }); }
  add(s) {
    if (this.restAt !== null || s.t < this.at || s.t <= this.lastT || !Number.isFinite(s.lat) || !Number.isFinite(s.lon)) return;
    this.lastT = s.t; this.n++; this.last = s; if (s.mock) this.mock = true;
    if (s.acc == null || s.acc < 0 || s.acc > RULE.acc) { this.weak++; return; }
    if (!this.base) return this.begin(s);
    const sig = this.hop ?? this.raw;
    if (s.t - sig.t > RULE.gap) { this.cut(); return this.begin(s); }
    const far = dist(this.raw, s), dt = (s.t - this.raw.t) / 1000, noise = Math.max(4, Math.min(12, s.acc / 2));
    if (Math.max(0, far - noise) / dt > RULE.fast || (this.hop && dt > 10 && far > 100)) { // 순간이동
      this.jumps++;
      if (this.hop && dist(this.hop, s) / Math.max(.001, (s.t - this.hop.t) / 1000) <= RULE.fast) { this.cut(); this.begin(s); } else this.hop = s;
      return;
    }
    this.hop = null; this.raw = s;
    const e = this.est, r = Math.max(3, s.acc) ** 2, v = e.v + (s.t - e.t) / 1000 * 9, k = v / (v + r); // 흔들림 줄이기
    this.est = { lat: e.lat + k * (s.lat - e.lat), lon: e.lon + k * (s.lon - e.lon), v: v * (1 - k), t: s.t };
    const d = dist(this.base, this.est); if (d < noise) return;
    const ms = s.t - this.base.t, mv = d / (ms / 1000) >= RULE.slow ? ms : 0;
    if (!mv && ms > RULE.idle) this.idle += ms;
    let left = d, lm = mv;
    while (left > 0) { const room = RULE.km * (this.splits.length + 1) - this.m, take = Math.min(room, left), x = lm * take / left; this.m += take; this.splitMs += x; left -= take; lm -= x; if (take === room) { this.splits.push(this.splitMs); this.splitMs = 0; } }
    this.moving += mv; this.base = { lat: this.est.lat, lon: this.est.lon, t: s.t };
    this.route.push({ lat: this.est.lat, lon: this.est.lon, t: s.t, m: this.m, seg: this.seg });
  }
  sum(now) {
    const end = Math.max(now, this.at), open = this.restAt === null && this.base ? end - this.base.t : 0, idling = open > RULE.idle;
    const rest = this.rest + (this.restAt !== null ? Math.max(0, end - this.restAt) : 0), total = end - this.at;
    return { m: this.m, total, moving: this.moving, active: Math.max(0, total - rest - (this.auto ? this.idle + (idling ? open : 0) : 0)), state: this.restAt !== null ? 'rest' : this.auto && idling ? 'idle' : 'on' };
  }
}
/** 저장해 둔 신호로 처음부터 다시 계산해요 */
function replay(at, auto, samples, events) {
  const w = new Walk(at, auto), all = [...samples.map((s) => ({ t: s.t, s })), ...events.map((e) => ({ t: e.t, e }))].sort((a, b) => a.t - b.t);
  for (const x of all) x.s ? w.add(x.s) : x.e.k === 'pause' ? w.pause(x.t) : w.resume(x.t);
  return w;
}

/* ── 산책 자리(육각형 칸). 한 변 약 200m ── */
const SIDE = 200, K = Math.sqrt(3);
const proj = (band, p) => ({ x: R * rad(p.lon) * Math.cos(rad(band)), y: R * rad(p.lat) });
function cell(p) {
  const band = Math.round(p.lat), { x, y } = proj(band, p), q = (K / 3 * x - y / 3) / SIDE, r = 2 / 3 * y / SIDE;
  let a = Math.round(q), b = Math.round(r); const c = Math.round(-q - r), da = Math.abs(a - q), db = Math.abs(b - r), dc = Math.abs(c + q + r);
  if (da > db && da > dc) a = -b - c; else if (db > dc) b = -a - c;
  return `${band}:${a}:${b}`;
}
const un = (band, x, y) => ({ lat: y / R * 180 / Math.PI, lon: x / (R * Math.cos(rad(band))) * 180 / Math.PI });
const center = (id) => { const [band, q, r] = id.split(':').map(Number); return un(band, SIDE * K * (q + r / 2), SIDE * 1.5 * r); };
const corners = (id) => { const [band, q, r] = id.split(':').map(Number), x = SIDE * K * (q + r / 2), y = SIDE * 1.5 * r; return [0, 1, 2, 3, 4, 5].map((i) => un(band, x + SIDE * .96 * Math.sin(i * Math.PI / 3), y + SIDE * .96 * Math.cos(i * Math.PI / 3))); };
const around = (id) => { const [b, q, r] = id.split(':').map(Number); return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]].map(([x, y]) => `${b}:${q + x}:${r + y}`); };
/** 걸은 길이 지나간 칸. live 면 도착 200m를 아직 모르니 출발 쪽만 빼요 */
function cells(route, hidden = [], live = false) {
  const out = new Map(), total = route.length ? route[route.length - 1].m : 0, to = live ? Infinity : total - RULE.edge;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1], b = route[i]; if (a.seg !== b.seg) continue;
    const len = b.m - a.m, n = Math.max(1, Math.ceil(len / 10));
    for (let k = 0; k < n; k++) { const f = (k + .5) / n, at = a.m + len * f; if (at < RULE.edge || at > to) continue; const c = cell({ lat: a.lat + (b.lat - a.lat) * f, lon: a.lon + (b.lon - a.lon) * f }); if (!hidden.includes(c)) out.set(c, (out.get(c) ?? 0) + len / n); }
  }
  return [...out].filter(([, m]) => m >= RULE.cellNeed).map(([c]) => c);
}

/* ── 걷기인지 확인 ── */
const top = (route, win) => { let best = 0, j = 0; for (let i = 0; i < route.length; i++) { j = Math.max(i, j); while (j + 1 < route.length && route[j].t - route[i].t < win) j++; const dt = route[j].t - route[i].t; if (dt >= win) best = Math.max(best, (route[j].m - route[i].m) / (dt / 1000)); } return best; };
/** ok: 마을에 더해요. hold: 탈것이나 튄 GPS 같아서 일기만. short: 200m나 1분이 안 돼요 */
function judge(w, share) {
  if (w.mock) return 'hold'; // 휴대폰이 가짜 위치라고 알려 준 신호가 섞였어요
  const ten = top(w.route, 600000);
  if (top(w.route, 60000) > 6.9 || top(w.route, 180000) > 6.4 || ten > 5.9 || (share != null ? share < .7 : ten > 4.5)) return 'hold';
  if ((w.jumps >= 5 && w.jumps / Math.max(1, w.n) > .05) || (w.n >= 20 && w.weak / w.n > .5)) return 'hold';
  return w.m < RULE.minWalk || w.moving < RULE.minMove ? 'short' : 'ok';
}
/** 걷는 중에 탈것을 알아채요. 속도와 걸음을 함께 봐요 */
class Guard {
  constructor(blocks = []) { this.pts = []; this.steps = []; this.blocks = blocks; this.on = false; this.from = null; }
  step(t, n) { this.steps.push([t, n]); if (this.steps.length > 400) this.steps.shift(); }
  count(t) { let n = 0; for (const [a, b] of this.steps) { if (a > t) break; n = b; } return n; }
  add(s) {
    if (s.acc == null || s.acc > RULE.acc) return; this.pts.push(s); while (s.t - this.pts[0].t > 80000) this.pts.shift();
    if (!this.on) return; if (!this.from) { this.from = s; return; }
    const dt = s.t - this.from.t; if (dt < 60000) return;
    if (dt < 120000 && dist(this.from, s) >= 60) this.blocks.push([this.from.t, this.count(s.t) - this.count(this.from.t) >= 40 ? 1 : 0]);
    this.from = s;
  }
  check() {
    const b = this.pts[this.pts.length - 1]; if (!b) return null;
    const ago = (ms) => this.pts.find((p) => b.t - p.t <= ms), v = (x, y) => y.t > x.t ? dist(x, y) / ((y.t - x.t) / 1000) : 0;
    const a = ago(45000), h = ago(22500);
    if (b.t - a.t >= 38000 && v(a, b) > 7 && v(a, h) > 5.95 && v(h, b) > 5.95) return a.t;
    if (!this.on) return null;
    const c = ago(75000), l = this.steps[this.steps.length - 1];
    if (!l || b.t - l[0] > 25000 || b.t - c.t < 67000) return null;
    return v(c, b) > 2.2 && this.count(b.t) - this.count(c.t) < 25 ? c.t : null;
  }
  cut(t) { this.blocks = this.blocks.filter(([a]) => a + 60000 <= t); this.pts = []; this.from = null; }
  share() { return this.on && this.blocks.length >= 3 ? this.blocks.filter((x) => x[1]).length / this.blocks.length : null; }
}
/** 정해진 시간 안에서 움직인 시간(잔치용) */
const movedIn = (route, a, b) => { let ms = 0; for (let i = 1; i < route.length; i++) { const p = route[i - 1], q = route[i]; if (p.seg !== q.seg || q.t <= p.t || (q.m - p.m) / ((q.t - p.t) / 1000) < RULE.slow) continue; ms += Math.max(0, Math.min(q.t, b) - Math.max(p.t, a)); } return ms; };
return { dist, RULE, Walk, replay, cell, cells, center, corners, around, judge, Guard, movedIn };
})();
