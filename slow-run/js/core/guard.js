// 탈것 가려내기. 걷기와 슬로우 러닝만 기록한다. 휴대폰 안에서만 계산한다.
import { meters } from './geo.js';
export const RIDE = { fastMs: 45_000, fastMps: 7, stepMs: 75_000, stepMps: 2.2, minSteps: 25 };
export class RideGuard {
  constructor() { this.pts = []; this.steps = []; this.counting = false; }
  step(t, n) { this.steps.push({ t, n }); if (this.steps.length > 400) this.steps.shift(); }
  stepsAt(t) { let n = 0; for (const s of this.steps) { if (s.t > t) break; n = s.n; } return n; }
  clear() { this.pts = []; }
  /** 탈것으로 보이면 그 이동이 시작된 때를, 아니면 null 을 돌려준다 */
  add(s) {
    if (!Number.isFinite(s.acc) || s.acc > 35 || s.t <= (this.pts.at(-1)?.t ?? 0)) return null;
    this.pts.push(s);
    while (s.t - this.pts[0].t > RIDE.stepMs + 5000) this.pts.shift();
    const since = (ms) => this.pts.find((p) => s.t - p.t <= ms), mps = (a, b) => (b.t > a.t ? meters(a, b) / ((b.t - a.t) / 1000) : 0);
    const a = since(RIDE.fastMs), m = since(RIDE.fastMs / 2);
    if (s.t - a.t >= RIDE.fastMs * 0.85 && mps(a, s) > RIDE.fastMps && mps(a, m) > RIDE.fastMps * 0.85 && mps(m, s) > RIDE.fastMps * 0.85) return a.t;
    const last = this.steps.at(-1), c = since(RIDE.stepMs);
    if (!this.counting || !last || s.t - last.t > 25_000 || s.t - c.t < RIDE.stepMs * 0.9) return null;
    return mps(c, s) > RIDE.stepMps && this.stepsAt(s.t) - this.stepsAt(c.t) < RIDE.minSteps ? c.t : null;
  }
}
// 너무 빨리 달리는지 본다. 슬로우 러닝은 이야기할 수 있을 만큼 천천히 달리는 것이라, 정한 빠르기를 넘기면 알려 준다.
// 위치 신호는 늘 조금씩 떠다녀서, 많이 빠르면 짧게(25초) 보고 조금 빠르면 길게(70초) 본다.
export const PACE = { shortMs: 25_000, longMs: 70_000, much: 1.22, bit: 1.05, ease: 1.02, againMs: 30_000, sets: [420, 480, 540], base: 480 };
export class PaceGuard {
  /** limit: 1km에 걸리는 초. 이보다 빠르면 알린다 */
  constructor(limit = PACE.base) { this.limit = limit; this.clear(); }
  clear() { this.pts = []; this.mps = null; this.fast = false; this.told = -Infinity; }
  over(ms) { const b = this.pts.at(-1), a = this.pts.find((p) => b.t - p.t <= ms); return b.t - a.t >= ms * 0.85 ? (b.m - a.m) / ((b.t - a.t) / 1000) : null; }
  /** t: 시각(ms), m: 다듬은 누적 거리(m), acc: 오차(m). 오차가 크면(건물 숲) 그만큼 너그럽게 본다. 알려야 하는 순간에만 true 를 돌려준다 */
  add(t, m, acc = 6) {
    const last = this.pts.at(-1); if (last && t <= last.t) return false; this.slack = (this.slack ?? 0) * 0.95 + Math.max(0, Math.min(0.2, (acc - 8) * 0.02)) * 0.05;
    if (last && (t - last.t > 12_000 || m < last.m)) { this.pts = []; this.mps = null; this.fast = false; }
    this.pts.push({ t, m }); while (t - this.pts[0].t > PACE.longMs) this.pts.shift();
    const near = this.over(PACE.shortMs), far = this.over(PACE.longMs), top = 1000 / this.limit; this.mps = near; if (near === null) return false;
    if (near < top * (PACE.ease + this.slack)) { this.fast = false; return false; }
    if (!this.fast && !(near > top * (PACE.much + this.slack) || (far !== null && far > top * (PACE.bit + this.slack)))) return false;
    this.fast = true; if (t - this.told < PACE.againMs) return false;
    this.told = t; return true;
  }
}
