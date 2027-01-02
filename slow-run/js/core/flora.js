// 꽃, 꾸미기, 풍경 그림. 모두 코드로 새로 그렸다(가져온 그림 없음).
export const rng = (s) => { s = (s % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const ring = (n, d, fill, extra = '', off = 0) => Array.from({ length: n }, (_, i) => `<path d="${d}" fill="${fill}" transform="rotate(${Math.round((i * 360) / n + off)})" ${extra}/>`).join('');
const dot = (r, c, x = 0, y = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const edge = (c, w = 0.5) => `stroke="${c}" stroke-width="${w}"`;
const WIDE = 'M0 0C-5.6-3-5-10 0-10.4C5-10 5.6-3 0 0Z', SLIM = 'M0 0C-2.2-4-1.8-9 0-10.4C1.8-9 2.2-4 0 0Z', NOTCH = 'M0 0C-6-3-6.5-9-2.4-10.6L0-9L2.4-10.6C6.5-9 6-3 0 0Z';
/** 위에서 본 꽃머리. 반지름 약 10 */
const HEAD = {
  cherry: () => ring(5, NOTCH, '#F9B4C8', edge('#EE8FAC')) + ring(5, 'M0-1V-5', 'none', edge('#D9557F', 0.8)) + dot(1.9, '#F6D66B'),
  dandelion: () => ring(14, SLIM, '#FFC933') + ring(9, 'M0 0C-1.8-3-1.4-6 0-6.8C1.4-6 1.8-3 0 0Z', '#F5A81C') + dot(1.8, '#E58E12'),
  violet: () => [0, 52, -52, 128, -128].map((a, i) => `<path d="${WIDE}" fill="${i < 3 && i ? '#8C78D8' : i ? '#A796E8' : '#7A64CC'}" transform="rotate(${a})"/>`).join('') + '<path d="M0 0L-2.4 4.5H2.4Z" fill="#fff" opacity=".85"/>' + dot(1.7, '#FFC933'),
  canola: () => ring(4, 'M0 0C-7-2-6.4-9.6 0-9.6C6.4-9.6 7-2 0 0Z', '#FFE04D', edge('#EFC21E')) + dot(2.1, '#9CBF3B'),
  sunflower: () => ring(16, SLIM, '#F7B52C') + ring(16, 'M0 0C-1.8-4-1.5-8 0-9C1.5-8 1.8-4 0 0Z', '#FFD252', '', 11) + dot(4.8, '#8A5A33') + dot(3, '#6E4526') + ring(8, 'M0-3.9V-4', 'none', 'stroke="#C48A4C" stroke-width="1" stroke-linecap="round"'),
  hydrangea: () => [[0, 0], [-5.4, -2.6], [5.2, -3], [-3.4, 4.8], [4, 4.6], [0, -6.6]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 23}) scale(.45)">${ring(4, 'M0 0C-7-2-6.4-9.6 0-9.6C6.4-9.6 7-2 0 0Z', i % 2 ? '#8FB6F0' : '#A9A4F0', edge('#7C93DC', 0.8))}${dot(1.8, '#FFF6D8')}</g>`).join(''),
  morningglory: () => dot(10, '#5E7FE0') + ring(5, 'M0 0L-1.8-9.6H1.8Z', '#AFC2FA') + dot(3.6, '#FFFFFF') + dot(1.5, '#FFE28A'),
  trumpet: () => ring(5, 'M0 0C-6.4-3-6-10 0-10.2C6-10 6.4-3 0 0Z', '#FF9A5A', edge('#F07B3A')) + ring(5, 'M0-2V-7', 'none', edge('#E2562E', 0.7)) + dot(2.9, '#F25F33') + dot(1.3, '#FFD98A'),
  cosmos: () => ring(8, 'M0 0C-4-4-4.2-9-2-10.3L0-9.6L2-10.3C4.2-9 4-4 0 0Z', '#F08BC0', edge('#DB6BA6')) + dot(2.5, '#FFD045') + dot(1.1, '#E8A01F'),
  mum: () => ring(18, SLIM, '#F6C445') + ring(13, 'M0 0C-2-3-1.6-7 0-7.8C1.6-7 2-3 0 0Z', '#FFDB73', '', 9) + ring(8, 'M0 0C-1.6-2-1.2-4.4 0-5C1.2-4.4 1.6-2 0 0Z', '#FFEFAE'),
  aster: () => ring(13, SLIM, '#B59BEA', edge('#9A7CDA', 0.4)) + dot(3, '#FFCF4A') + dot(1.5, '#EFA928'),
  buckwheat: () => [[0, -5], [-5, 0.5], [5, 0.5], [-2.8, 5.8], [3, 5.6], [0, 0.6]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 31}) scale(.44)">${ring(5, WIDE, '#FFFFFF', edge('#DCC9CF', 0.9))}${dot(2, '#F2A9B8')}</g>`).join(''),
  camellia: () => ring(6, 'M0 0C-7-3-6.6-10 0-10.3C6.6-10 7-3 0 0Z', '#E2495B', edge('#C6344A')) + ring(5, 'M0 0C-4-2-4-6.6 0-7C4-6.6 4-2 0 0Z', '#F06A78', '', 30) + dot(3, '#FFD45C') + ring(7, 'M0-2.4V-2.5', 'none', 'stroke="#FFF2C4" stroke-width="1.1" stroke-linecap="round"'),
  narcissus: () => ring(6, WIDE, '#FFFDF0', edge('#E5DDB4')) + dot(4, '#FFC53A') + dot(2.4, '#F29A1F'),
  adonis: () => ring(12, 'M0 0C-3-4-2.8-9 0-10.3C2.8-9 3-4 0 0Z', '#FFD21F', edge('#EDB90C', 0.4)) + dot(2.8, '#A8C23C') + ring(8, 'M0-3.6V-3.7', 'none', 'stroke="#F29A1F" stroke-width="1" stroke-linecap="round"'),
  plum: () => ring(5, 'M0 0C-6.6-3-6.2-10 0-10C6.2-10 6.6-3 0 0Z', '#FFF0F3', edge('#F0B4C2', 0.6)) + ring(10, 'M0-1.4V-4.8', 'none', edge('#E27A93', 0.5)) + dot(1.8, '#E8A33A'),
  lily: () => '<path d="M-7 8C-5-4 2-9 8-9" fill="none" stroke="#6DB27C" stroke-width="1.5" stroke-linecap="round"/>' + [[-5.4, 2.6, 1], [-1.4, -2.6, 0.95], [4.4, -5.6, 0.85]].map(([x, y, s]) => `<path d="M0 0C-4 0-4.4 4-4.6 7.4L-2.4 6.4L0 7.8L2.4 6.4L4.6 7.4C4.4 4 4 0 0 0Z" fill="#fff" ${edge('#C7D8CF', 0.7)} transform="translate(${x} ${y}) scale(${s})"/>`).join(''),
  daisy: () => ring(13, SLIM, '#FFFFFF', edge('#D6DEE4', 0.5)) + dot(3.3, '#FFCB3D') + dot(1.6, '#F2AE24'),
  tulip: () => '<path d="M0 10V3" stroke="#5BA36C" stroke-width="1.8" stroke-linecap="round"/><path d="M0 6C-7 4-8.4-3-7.4-9.6L-3.4-5.6L0-10.4L3.4-5.6L7.4-9.6C8.4-3 7 4 0 6Z" fill="#F47C7C"/><path d="M0 6C-4 3-4.2-4 0-10.4C4.2-4 4 3 0 6Z" fill="#FF9F97"/>',
  primrose: () => ring(4, 'M0 0C-7.4-2-7.6-9-3-10.4L0-8.6L3-10.4C7.6-9 7.4-2 0 0Z', '#FFF08A', edge('#E6D04E')) + ring(4, 'M0-1V-4.6', 'none', edge('#B5C24A', 1), 45) + dot(1.5, '#C8D45A'),
  clover: () => ring(11, 'M0 0C-2.4-4-2-8.6 0-9C2-8.6 2.4-4 0 0Z', '#F5E9F2', edge('#DDB9D2')) + ring(7, 'M0 0C-1.8-2-1.5-5 0-5.4C1.5-5 1.8-2 0 0Z', '#E9C4DC'),
  lavender: () => '<path d="M0 10V-6" stroke="#6DB27C" stroke-width="1.5" stroke-linecap="round"/>' + [[-9.4, 2.2], [-6.4, 2.9], [-3, 3.3], [0.4, 3.3], [3.6, 2.8]].map(([y, r]) => `<ellipse cx="${-r * 0.75}" cy="${y}" rx="${r * 0.85}" ry="1.9" fill="#9A83DE" transform="rotate(24 ${-r * 0.75} ${y})"/><ellipse cx="${r * 0.75}" cy="${y}" rx="${r * 0.85}" ry="1.9" fill="#B7A2EE" transform="rotate(-24 ${r * 0.75} ${y})"/>`).join(''),
  wind: () => ring(7, 'M0 0C-4.6-3-4-10 0-10.4C4-10 4.6-3 0 0Z', '#FFFFFF', edge('#B9CFDD', 0.6)) + dot(3, '#F4CF4A') + dot(1.3, '#8DB04A'),
  pink: () => ring(5, 'M0 0C-5-3-6.6-8-5-9.6L-3.2-8.8L-1.8-10.4L0-9.2L1.8-10.4L3.2-8.8L5-9.6C6.6-8 5-3 0 0Z', '#F06A9B', edge('#D94C80')) + ring(5, 'M0-2.6L-1.6-4.6H1.6Z', '#FFD5E4') + dot(1.5, '#FFF3D6'),
};
/** 봉오리와 꽃가루 색 */
export const TINT = { cherry: '#F49DB6', dandelion: '#FFC933', violet: '#8C78D8', canola: '#FFE04D', sunflower: '#F7B52C', hydrangea: '#9CADF0', morningglory: '#5E7FE0', trumpet: '#FF9A5A', cosmos: '#F08BC0', mum: '#F6C445', aster: '#B59BEA', buckwheat: '#F7E3E8', camellia: '#E2495B', narcissus: '#FFE9A8', adonis: '#FFD21F', plum: '#FBCFD9', lily: '#EAF4EE', daisy: '#FFFFFF', tulip: '#F47C7C', primrose: '#FFF08A', clover: '#E9C4DC', lavender: '#9A83DE', wind: '#F3F8FB', pink: '#F06A9B' };
const n1 = (x) => +x.toFixed(1);
export const head = (k, x = 0, y = 0, s = 1, r = 0) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${Math.round(r)}) scale(${+s.toFixed(2)})">${HEAD[k]()}</g>`;
const LEAF = 'M0 0C-4-3-4-9 0-12C4-9 4-3 0 0Z';
export const leaf = (x, y, s, r, c = '#6DB27C') => `<path d="${LEAF}" fill="${c}" transform="translate(${n1(x)} ${n1(y)}) rotate(${Math.round(r)}) scale(${+s.toFixed(2)})"/>`;
export const sprout = (x = 0, y = 0, s = 1) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})"><path d="M0 4V-3" stroke="#4F9A63" stroke-width="1.8" stroke-linecap="round"/>${leaf(0, -2, 0.75, -52, '#8CCB87')}${leaf(0, -2, 0.75, 52, '#6DB27C')}</g>`;
export const bud = (k, x = 0, y = 0, s = 1) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})">${leaf(0, 3, 0.7, -60)}${leaf(0, 3, 0.7, 60)}<path d="M0 3C-5 1-4.4-6 0-9C4.4-6 5 1 0 3Z" fill="${TINT[k]}" stroke="#00000018" stroke-width=".5"/><path d="M-3.8-.5C-2 3.6 2 3.6 3.8-.5L0 1.4Z" fill="#5FA871"/></g>`;
export const bunch = (k, s = 1) => `<g transform="scale(${s})">${leaf(-9, 6, 0.9, -70)}${leaf(9, 6, 0.9, 70)}${head(k, -6, 4, 0.8)}${head(k, 7, 3, 0.75, 20)}${head(k, 0, -6, 0.82, UPRIGHT.has(k) ? 0 : 40)}</g>`;
const UPRIGHT = new Set(['lily', 'tulip', 'lavender']);
/** 자란 정도(1~4)에 맞는 그림 */
export const grown = (k, stage, s = 1) => (stage <= 0 ? '' : stage === 1 ? sprout(0, 2, s * 1.25) : stage === 2 ? bud(k, 0, 2, s * 1.25) : stage === 3 ? head(k, 0, 0, s * 1.1) : bunch(k, s));
/** 옆에서 본, 줄기 있는 꽃. (x,y)는 땅에 닿는 곳 */
export const stem = (k, x, y, h, s, lean = 0) => `<path d="M${n1(x)} ${n1(y)}Q${n1(x)} ${n1(y - h * 0.6)} ${n1(x + lean)} ${n1(y - h)}" fill="none" stroke="#5BA36C" stroke-width="${n1(1.7 * s)}" stroke-linecap="round"/>${leaf(x, y - h * 0.15, s * 0.9, -48)}${leaf(x, y - h * 0.28, s * 0.8, 46, '#82C48A')}<g transform="translate(${n1(x + lean)} ${n1(y - h)}) scale(1 .88)">${head(k, 0, 0, s, UPRIGHT.has(k) ? 0 : (x * 7) % 70)}</g>`;
const wrap = (w, h, body, x = 0, y = 0, label = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`;
/* 만난 꽃은 GPT가 그린 그림(img/flower)으로, 못 만난 꽃은 그림자로 */
export const flowerSvg = (k, on = true) => wrap(30, 30, on ? `<image href="img/flower/${k}.webp" x="-14.500" y="-14.500" width="29" height="29"/>` : on ? head(k, 0, 0, 1.15) : `<g opacity=".2">${head(k, 0, 0, 1.15).replace(/fill="#[0-9A-F]{6}"/gi, 'fill="#1F3B33"').replace(/stroke="#[0-9A-F]{6}"/gi, 'stroke="#1F3B33"')}</g>`, -15, -15);
export const stageSvg = (k, stage) => wrap(40, 40, grown(k, stage), -20, -20);
export const seedSvg = (on) => wrap(30, 30, `<path d="M0 11C-9 7-8-5 0-12C8-5 9 7 0 11Z" fill="${on ? '#F0B429' : 'none'}" stroke="${on ? '#D0911A' : '#8FAE9A'}" stroke-width="1.6" ${on ? '' : 'stroke-dasharray="3 3"'}/>${on ? '<path d="M-3-1C-3-4-1.5-6.5 0-8" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>' : ''}`, -15, -15);
export const sunSvg = () => wrap(24, 24, `<g stroke="#E39A12" stroke-width="2" stroke-linecap="round">${Array.from({ length: 8 }, (_, i) => `<path d="M0-8.4V-10.4" transform="rotate(${i * 45})"/>`).join('')}</g>${dot(5.6, '#FFC933')}${dot(3.4, '#FFE08A', -1, -1)}`, -12, -12);

// ── 꽃밭 ──
export const mound = (x, y, w, h) => `<ellipse cx="${x}" cy="${y + 5}" rx="${w}" ry="${h}" fill="#86BF83" opacity=".55"/><ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#C79F7C"/><ellipse cx="${x}" cy="${y - 3}" rx="${w - 5}" ry="${h - 4}" fill="#D8B592"/>`;
/** 꽃밭에 놓을 것들. kinds: 이 꽃밭에 심은 꽃. 없으면 민들레와 토끼풀로 채운다. 뒤쪽부터 차례로 */
export function bedItems(x, y, w, h, stage, kinds, seed = 1) {
  const R = rng(seed), ks = kinds.length ? kinds : ['dandelion', 'clover'], n = [0, 7, 11, 18, 40][stage], o = [];
  for (let i = 0; i < n; i++) { const a = i * 2.399, d = Math.sqrt((i + 0.5) / n); o.push({ x: x + Math.cos(a) * d * (w - 16), y: y - 3 + Math.sin(a) * d * (h - 9), k: ks[Math.floor(R() * ks.length)], h: 20 + R() * 20, s: 0.8 + R() * 0.32, lean: (R() - 0.5) * 8 }); }
  return o.sort((p, q) => p.y - q.y);
}
export const budStem = (k, x, y) => `<path d="M${n1(x)} ${n1(y)}V${n1(y - 15)}" stroke="#5BA36C" stroke-width="2"/>${bud(k, x, y - 17, 1.1)}`;
export function bed(x, y, w, h, stage, kinds, seed = 1) {
  return mound(x, y, w, h) + bedItems(x, y, w, h, stage, kinds, seed).map((i) => (stage === 1 ? sprout(i.x, i.y - 4, 1.2) : stage === 2 ? budStem(i.k, i.x, i.y) : stem(i.k, i.x, i.y, i.h, i.s, i.lean))).join('');
}
export const bedSvg = (stage, kinds, seed) => wrap(200, 104, bed(100, 68, 92, 28, stage, kinds, seed));
export const pot = (x, y, k) => `${stem(k, x, y - 18, 30, 1.15, 2)}<path d="M${x - 17} ${y - 22}H${x + 17}L${x + 12} ${y + 8}H${x - 12}Z" fill="#E58F6B"/><rect x="${x - 20}" y="${y - 26}" width="40" height="9" rx="3" fill="#F0A27F"/>`;
export const potSvg = (k) => wrap(56, 78, pot(28, 66, k));

// ── 꾸미기 12가지: 64×64 칸, 바닥이 y=58 ──
const WOOD = '#B98A5E', DARK = '#8F6742', WHITE = '#FFFDF6', GREEN = '#5FA871', PINK = '#F49DB6', BLUE = '#8CC7DE';
const D = {
  fence: () => `<g fill="${WHITE}" stroke="#D9CDB6" stroke-width="1">${[6, 19, 32, 45].map((x) => `<path d="M${x} 58V28L${x + 5} 21L${x + 10} 28V58Z"/>`).join('')}<path d="M2 34H62V39H2ZM2 47H62V52H2Z"/></g>${head('pink', 13, 44, 0.55)}${head('daisy', 42, 32, 0.5)}`,
  bench: () => `<g fill="${WOOD}"><rect x="7" y="22" width="50" height="6" rx="2"/><rect x="7" y="31" width="50" height="6" rx="2"/><rect x="4" y="41" width="56" height="6" rx="2"/></g><path d="M11 20V58M53 20V58" stroke="${DARK}" stroke-width="4" stroke-linecap="round"/>`,
  birdhouse: () => `<path d="M32 58V38" stroke="${DARK}" stroke-width="5"/><path d="M18 20H46V42H18Z" fill="${BLUE}"/><path d="M12 22L32 6L52 22Z" fill="#E58F6B"/><circle cx="32" cy="28" r="5" fill="#3E5D51"/><path d="M32 36V40" stroke="${DARK}" stroke-width="2.4" stroke-linecap="round"/><path d="M47 14q4-6 9-3l3 1l-3 2q-3 5-9 0Z" fill="#FFC933"/>`,
  lantern: () => `<path d="M32 58V30" stroke="#5B6E64" stroke-width="4"/><path d="M22 58H42" stroke="#5B6E64" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="20" r="18" fill="#FFE9A8" opacity=".55"/><path d="M24 12H40L37 30H27Z" fill="#FFD766" stroke="#5B6E64" stroke-width="2.4"/><path d="M21 12L32 4L43 12Z" fill="#5B6E64"/>`,
  pond: () => `<ellipse cx="32" cy="46" rx="30" ry="13" fill="#CDBFA6"/><ellipse cx="32" cy="45" rx="26" ry="10" fill="#A9DCEB"/><path d="M18 44q5-3 10 0M36 49q5-3 10 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="42" cy="41" rx="6" ry="2.6" fill="${GREEN}"/>${head('clover', 42, 38, 0.5)}<ellipse cx="22" cy="50" rx="4.5" ry="2" fill="#7CC088"/>`,
  mailbox: () => `<path d="M32 58V36" stroke="${DARK}" stroke-width="5"/><path d="M14 36V22A9 9 0 0 1 23 13H43A9 9 0 0 1 52 22V36Z" fill="#E86F6F"/><path d="M14 36V22A9 9 0 0 1 32 22V36Z" fill="#F58F86"/><path d="M19 25H27" stroke="#8F3A3A" stroke-width="2.4" stroke-linecap="round"/><path d="M46 24V10H54V16H46" fill="#FFC933"/>`,
  windmill: () => `<path d="M22 58L27 24H37L42 58Z" fill="${WHITE}" stroke="#D9CDB6"/><path d="M25 26L32 14L39 26Z" fill="#E58F6B"/><g transform="translate(32 25) rotate(20)">${[0, 90, 180, 270].map((a) => `<path d="M-1 0V-21H7V-5Z" fill="${a % 180 ? BLUE : PINK}" transform="rotate(${a})"/>`).join('')}<circle r="3" fill="${DARK}"/></g><path d="M29 58V49A3 3 0 0 1 35 49V58Z" fill="${DARK}"/>`,
  wateringcan: () => `<path d="M20 30H46V56H20Z" fill="#7FB9A0"/><ellipse cx="33" cy="30" rx="13" ry="4" fill="#5F9C83"/><path d="M20 46L6 30" stroke="#7FB9A0" stroke-width="6" stroke-linecap="round"/><path d="M1 32L11 23" stroke="#5F9C83" stroke-width="5" stroke-linecap="round"/><path d="M46 34C60 32 60 52 46 51" fill="none" stroke="#5F9C83" stroke-width="4"/>${head('daisy', 33, 44, 0.65)}`,
  arch: () => `<path d="M11 58V30A21 21 0 0 1 53 30V58" fill="none" stroke="${WHITE}" stroke-width="7"/><path d="M11 58V30A21 21 0 0 1 53 30V58" fill="none" stroke="#9FD199" stroke-width="3.5"/>${[[11, 50, 'cherry'], [11, 36, 'plum'], [15, 20, 'cherry'], [25, 11, 'pink'], [38, 11, 'cherry'], [49, 20, 'plum'], [53, 35, 'cherry'], [53, 50, 'pink']].map(([x, y, k]) => head(k, x, y, 0.55)).join('')}`,
  swing: () => `<path d="M8 58L16 10H48L56 58" fill="none" stroke="${WOOD}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M24 11V42M40 11V42" stroke="#8D9B93" stroke-width="1.8"/><rect x="19" y="41" width="26" height="5" rx="2" fill="${PINK}"/>`,
  beehive: () => `<path d="M14 58V50H50V58" fill="none" stroke="${DARK}" stroke-width="4"/><path d="M14 50C10 30 20 12 32 12S54 30 50 50Z" fill="#F6C445"/><path d="M13 41H51M15 31H49M20 21H44" stroke="#DDA324" stroke-width="2.6"/><circle cx="32" cy="43" r="4.5" fill="#6E4526"/><g transform="translate(54 16)"><ellipse cx="-1" cy="-3" rx="3" ry="2" fill="#DCEFF5"/><ellipse rx="4" ry="2.8" fill="#FFC933"/><path d="M0-2.600V2.6" stroke="#6E4526" stroke-width="1.4"/></g>`,
  parasol: () => `<path d="M32 58V14" stroke="${DARK}" stroke-width="3.5"/><path d="M4 30C6 14 18 6 32 6S58 14 60 30Q53 25 46 30Q39 25 32 30Q25 25 18 30Q11 25 4 30Z" fill="#8FC9B0"/><path d="M18 30Q20 12 32 6Q44 12 46 30Q39 25 32 30Q25 25 18 30Z" fill="${WHITE}"/><path d="M20 58H44" stroke="${DARK}" stroke-width="4" stroke-linecap="round"/><rect x="38" y="46" width="18" height="4" rx="2" fill="${WOOD}"/>`,
};
/* 정원 물건은 GPT가 그린 그림(img/decor)으로. 위의 코드 그림은 예비로 남겨 둠 */
const DP = (id) => `<image href="img/decor/${id}.webp" x="-3" y="-5" width="70" height="70"/>`;
export const decorAt = (id, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s}) translate(-32 -58)"><ellipse cx="32" cy="58" rx="28" ry="5" fill="#5E9A62" opacity=".28"/>${DP(id)}</g>`;
export const decorSvg = (id, on = true) => wrap(64, 66, `<g ${on ? '' : 'opacity=".55"'}>${DP(id)}</g>`);

// ── 풍경 ──
const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-26" stroke="#A9876B" stroke-width="5" stroke-linecap="round"/><circle cx="-13" cy="-36" r="15" fill="${c}"/><circle cx="13" cy="-36" r="15" fill="${c}"/><circle cy="-50" r="18" fill="${c}"/><circle cx="-6" cy="-52" r="7" fill="#fff" opacity=".28"/></g>`;
const puff = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" stroke="#fff" stroke-width="1.3" stroke-linecap="round"><path d="M0 12V0M0 0L-8-7M0 0L-4-10M0 0V-11M0 0L4-10M0 0L8-7"/><ellipse cy="13" rx="1.7" ry="3.2" fill="#8A6A4E" stroke="none"/></g>`;
const LOOK = { spring: ['#F8BCCD', '#FACBD8', ['cherry', 'dandelion', 'violet', 'canola', 'clover']], summer: ['#8FCB8A', '#A9D8A4', ['sunflower', 'hydrangea', 'morningglory', 'trumpet', 'clover']], autumn: ['#F0B36A', '#F4C98B', ['cosmos', 'mum', 'aster', 'buckwheat', 'clover']], winter: ['#DCE8E4', '#CFE3DD', ['camellia', 'narcissus', 'adonis', 'plum', 'lavender']] };
/** 걷는 길 풍경(390×844). full 이면 길이 화면 끝까지 이어진다 */
export function pathScene(season = 'spring', full = false) {
  const R = rng(41), [c1, c2, ks] = LOOK[season], far = full ? 844 : 628, span = far - 372, o = [];
  const at = (y) => { const f = (y - 372) / span; return { c: 212 - Math.sin(f * 3.1) * 46 * (1 - f * 0.1) - f * 22, w: 5 + f * f * (full ? 130 : 92) }; };
  let l = '', r = '';
  for (let y = 372; y <= far + 4; y += 6) { const e = at(y); l += `${y === 372 ? 'M' : 'L'}${n1(e.c - e.w)} ${y}`; r = `L${n1(e.c + e.w)} ${y}${r}`; }
  for (let y = 384; y < far; y += 3.4 + (y - 372) * (full ? 0.03 : 0.022)) {
    const e = at(y), f = (y - 372) / span;
    for (const d of [-1, 1]) for (let k = 0; k < 2; k++) { const s = 0.16 + f * (full ? 1.5 : 1.05), x = e.c + d * (e.w + 3 + f * 10 + R() * (10 + f * 62)); o.push([y, stem(ks[Math.floor(R() * ks.length)], x, y, 10 + f * (full ? 58 : 40) * (0.6 + R() * 0.6), s * (0.8 + R() * 0.4), (R() - 0.5) * 10 * f)]); }
  }
  const trees = tree(56, 404, 0.95, c1) + tree(98, 390, 0.6, c2) + tree(330, 398, 0.85, c1) + tree(292, 384, 0.5, '#A9D8A4') + tree(366, 412, 1.05, '#A9D8A4') + tree(18, 420, 1.1, '#9DD09B');
  return `<defs><linearGradient id="sky${+full}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#AEDDF0"/><stop offset=".3" stop-color="#D2ECF2"/><stop offset=".48" stop-color="#FDF0DC"/></linearGradient></defs><rect width="390" height="844" fill="url(#sky${+full})"/><path d="M0 352C60 308 120 318 176 344S300 300 390 338V844H0Z" fill="#CFE8CF"/><path d="M0 384C90 352 150 368 214 372S330 350 390 372V844H0Z" fill="#B5DDAE"/>${trees}<path d="M0 410C80 380 160 376 212 372C280 376 340 384 390 408V844H0Z" fill="#9FD199"/><path d="M0 500C60 470 110 470 150 474V844H0Z" fill="#92C98F" opacity=".7"/><path d="${l}${r}Z" fill="#FBF1DC"/>${o.map((x) => x[1]).join('')}${puff(92, 300, 1.25, 24)}${puff(304, 276, 1, -18)}${puff(238, 322, 0.75, 30)}`;
}
export const sceneSvg = (season, full, slice = 'xMidYMax') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 844" preserveAspectRatio="${slice} slice" aria-hidden="true">${pathScene(season, full)}</svg>`;
/** 내 정원(390×430): 꽃밭 세 곳, 화분 세 개, 놓은 꾸미기. beds: {stage, kinds} */
export const PLACES = { fence: [136, 392, 0.95], bench: [300, 338, 0.9], birdhouse: [356, 204, 0.9], lantern: [238, 312, 0.9], pond: [54, 366, 1.3], mailbox: [28, 176, 0.85], windmill: [330, 142, 1.15], wateringcan: [60, 418, 0.8], arch: [268, 128, 1], swing: [150, 128, 0.85], beehive: [34, 290, 0.8], parasol: [358, 344, 0.9] };
const GROUND = `<defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CDEBF3"/><stop offset=".3" stop-color="#EEF8EE"/></linearGradient></defs><rect width="390" height="430" fill="url(#gs)"/><path d="M0 96C70 68 150 70 216 86S330 96 390 72V430H0Z" fill="#C9E7C0"/><path d="M0 134C110 96 250 126 390 106V430H0Z" fill="#B5DCAD"/><path d="M196 430C176 390 236 366 214 322S176 268 206 224S236 160 216 112" fill="none" stroke="#FBF1DC" stroke-width="22" stroke-linecap="round"/>`;
export const BEDS = [[112, 212, 92, 30], [300, 250, 76, 25], [136, 300, 76, 24]], POTS = [246, 292, 338];
export const gardenBack = () => GROUND;
export function gardenScene(beds, pots, decor) {
  const spots = BEDS;
  const items = beds.slice(0, 3).map((b, i) => [spots[i][1], bed(...spots[i], b.stage, b.kinds, i + 3)]);
  for (const id of decor) { const [x, y, s] = PLACES[id]; items.push([y, decorAt(id, x, y, s)]); }
  pots.slice(0, 3).forEach((k, i) => items.push([392 + i, pot(POTS[i], 392 + (i % 2) * 4, k)]));
  return `${GROUND}${items.sort((a, b) => a[0] - b[0]).map((x) => x[1]).join('')}`;
}
export const gardenSvg = (b, p, d, label) => wrap(390, 430, gardenScene(b, p, d), 0, 0, label);
/** 앱 그림(아이콘): 꽃잎 한 장이 발자국처럼 이어지는 길 위의 꽃 */
export const iconArt = (bg = true) => `${bg ? '<defs><linearGradient id="ic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE6EE"/><stop offset=".5" stop-color="#DFF2DC"/></linearGradient></defs><rect width="100" height="100" fill="url(#ic)"/><path d="M0 62C26 48 58 50 100 58V100H0Z" fill="#8FCB8A"/><path d="M0 74C30 60 64 62 100 72V100H0Z" fill="#6DB27C"/><path d="M30 100C34 84 62 80 52 66L58 66C74 80 62 88 70 100Z" fill="#FBF1DC"/>' : ''}<g transform="translate(50 39)"><path d="M0 8C1 20 3 26 5 35" stroke="#3E8A58" stroke-width="4" fill="none" stroke-linecap="round"/>${leaf(3.5, 31, 1.2, 62, '#4F9A63')}${leaf(3, 31, 1, -58, '#5FA871')}${head('cherry', 0, 0, 2.55)}</g>`;
export const logoSvg = () => wrap(30, 30, head('cherry', 0, 0, 1.25), -15, -15);
