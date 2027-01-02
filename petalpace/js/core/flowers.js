// 꽃 24가지와 만나는 때. 뽑기(확률)는 없다. 조건이 맞는 꽃 중 덜 만난 꽃부터 차례로 나온다.
export const FLOWERS = [
  ['cherry', 'spring'], ['dandelion', 'spring'], ['violet', 'spring'], ['canola', 'spring'],
  ['sunflower', 'summer'], ['hydrangea', 'summer'], ['morningglory', 'summer'], ['trumpet', 'summer'],
  ['cosmos', 'autumn'], ['mum', 'autumn'], ['aster', 'autumn'], ['buckwheat', 'autumn'],
  ['camellia', 'winter'], ['narcissus', 'winter'], ['adonis', 'winter'], ['plum', 'winter'],
  ['lily', 'dawn'], ['daisy', 'morning'], ['tulip', 'noon'], ['primrose', 'dusk'],
  ['clover', 'walk'], ['lavender', 'walk'], ['wind', 'slow'], ['pink', 'slow'],
].map(([id, when]) => ({ id, when }));
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
/** 남반구는 계절이 반대다 */
export function seasonOf(date, south = false) { const i = Math.floor(((date.getMonth() + 10) % 12) / 3); return SEASONS[(i + (south ? 2 : 0)) % 4]; }
/** 늦은 밤에는 시간꽃이 없다. 밤길을 부추기지 않으려고 일부러 비워 둔다 */
export function timeOf(date) { const h = date.getHours(); return h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 11 ? 'morning' : h >= 11 && h < 16 ? 'noon' : h >= 16 && h < 20 ? 'dusk' : null; }
export function meetable({ date, mode, south }) { const on = [seasonOf(date, south), timeOf(date), mode]; return FLOWERS.filter((f) => on.includes(f.when)).map((f) => f.id); }
/** have: 꽃마다 만난 횟수 */
export function nextFlower(have, ctx) {
  const list = meetable(ctx);
  return list.reduce((a, b) => ((have[b] ?? 0) < (have[a] ?? 0) ? b : a));
}
