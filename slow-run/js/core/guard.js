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
