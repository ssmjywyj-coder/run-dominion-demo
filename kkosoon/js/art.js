/* 그림은 모두 이 파일이 코드로 그려요(직접 만든 SVG). 바깥 그림은 쓰지 않아요. */
(() => {
const INK = '#24344D';
const BREEDS = {
  beagle:    { body: 74, h: 42, leg: 30, ear: 'flop', tail: 'up', head: 27, muz: 15, patch: 1, coats: [['#C97B3D', '#FFF6E6', '#5B3A2A'], ['#E3A35B', '#FFF9EE', '#A8622F'], ['#6B4A3A', '#FBEBD3', '#33241F']] },
  corgi:     { body: 88, h: 44, leg: 17, ear: 'point', tail: 'stub', head: 29, muz: 15, patch: 1, coats: [['#E8964A', '#FFF8EA', '#C26F2C'], ['#4A4348', '#FFF4E2', '#C98345'], ['#D9B88A', '#FFFBF2', '#B18C58']] },
  shiba:     { body: 72, h: 42, leg: 30, ear: 'point', tail: 'curl', head: 28, muz: 13, patch: 1, coats: [['#DE8B45', '#FFF4E0', '#B5632A'], ['#3E3A40', '#F7E3C6', '#211F26'], ['#F3E2C4', '#FFFBF1', '#D2B586']] },
  poodle:    { body: 62, h: 42, leg: 30, ear: 'puff', tail: 'pom', head: 25, muz: 13, curly: 1, coats: [['#B9794E', '#D9A077', '#8E5533'], ['#F7F0E4', '#FFFFFF', '#D8CAB3'], ['#6F7480', '#9CA2AE', '#4B4F5A']] },
  dachshund: { body: 104, h: 36, leg: 15, ear: 'flop', tail: 'up', head: 25, muz: 18, patch: 0, coats: [['#9A5530', '#D89A63', '#6B361C'], ['#3B3133', '#C98345', '#211B1E'], ['#D6A468', '#F1D2A2', '#A97539']] },
  jindo:     { body: 74, h: 43, leg: 34, ear: 'point', tail: 'curl', head: 28, muz: 15, patch: 0, coats: [['#FBF3E4', '#FFFFFF', '#DCCBAF'], ['#E0A869', '#FCEBD0', '#B97F43'], ['#5A5560', '#B9B2B5', '#3A3640']] },
  pom:       { body: 56, h: 46, leg: 18, ear: 'tiny', tail: 'plume', head: 29, muz: 11, fluff: 1, coats: [['#F0A55A', '#FFE3BB', '#CC7A33'], ['#FFF8EE', '#FFFFFF', '#E2D3BE'], ['#4D4750', '#8D8590', '#2E2A32']] },
  retriever: { body: 84, h: 48, leg: 33, ear: 'flop', tail: 'plume', head: 30, muz: 17, patch: 0, coats: [['#EBC27D', '#FBE3B4', '#C4944C'], ['#3F3A3E', '#6A6268', '#242125'], ['#A8683E', '#D39A6C', '#784424']] },
};
const P = (d, f, w = 3.5, x = '') => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const E = (x, y, a, b, f, w = 3.5, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${INK}" stroke-width="${w}" ${t}/>`;
const blob = (x, y, r, n, f, w = 3.5) => { let d = ''; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; d += i ? `A${r * 2.5 / n} ${r * 2.5 / n} 0 0 1 ${X.toFixed(1)} ${Y.toFixed(1)}` : `M${X.toFixed(1)} ${Y.toFixed(1)}`; } return P(d + 'Z', f, w); };

/* ── 소품 ── 칸마다 모양이 다르고, 색은 물건마다 달라요 */
const star = (x, y, r, f, w = 2) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return P(d + 'Z', f, w); };
const ITEM = {
  ball: (c, d) => E(0, 0, 12, 12, c, 3) + P('M-11 -4Q0 3 11 -4', 'none', 2.5) + `<circle cx="-4" cy="-5" r="2.4" fill="#fff" opacity=".8"/>`,
  disc: (c, d) => E(0, 0, 16, 7, c, 3) + E(0, -1, 9, 3, d, 2),
  rope: (c, d) => P('M-15 0Q0 -7 15 0', 'none', 9) + `<path d="M-15 0Q0 -7 15 0" fill="none" stroke="${c}" stroke-width="4.5"/>` + E(-15, 1, 5, 5, d, 3) + E(15, 1, 5, 5, d, 3),
  bone: (c, d) => P('M-9 -3Q-15 -10 -17 -3Q-22 2 -15 4Q-12 9 -8 3L8 3Q12 9 15 4Q22 2 17 -3Q15 -10 9 -3Z', c, 3),
  duck: (c, d) => E(0, 2, 13, 8, c, 3) + E(9, -7, 6, 6, c, 3) + P('M14 -8L20 -6L14 -4Z', d, 2) + '<circle cx="10" cy="-8" r="1.4" fill="#24344D"/>',
  kite: (c, d) => P('M0 -15L11 0L0 15L-11 0Z', c, 3) + P('M0 -15L0 15M-11 0L11 0', 'none', 2) + P('M0 15Q6 20 0 24', 'none', 2.5),
  cap: (c, d) => P('M-15 0Q-15 -17 0 -17Q15 -17 15 0Z', c) + P('M12 -3Q26 -3 27 3Q18 4 10 1Z', d) + E(0, -17, 2.5, 2.5, d, 2),
  beanie: (c, d) => P('M-16 0Q-16 -20 0 -20Q16 -20 16 0Z', c) + P('M-18 -3H18V4H-18Z', d) + E(0, -22, 5, 5, d, 3),
  straw: (c, d) => E(0, 0, 25, 6, c) + P('M-13 -1Q-13 -15 0 -15Q13 -15 13 -1Z', c) + P('M-13 -5H13V0H-13Z', d, 2),
  party: (c, d) => P('M-12 2L0 -28L12 2Q0 6 -12 2Z', c) + P('M-7 -9L8 -7', 'none', 3) + star(0, -29, 7, d),
  crown: (c, d) => P('M-15 2L-18 -14L-8 -7L0 -19L8 -7L18 -14L15 2Z', c) + E(0, -3, 3, 3, d, 2),
  ribbon: (c, d) => P('M0 -4Q-20 -20 -19 -3Q-20 10 0 -2Q20 10 19 -3Q20 -20 0 -4Z', c) + E(0, -3, 4.5, 4.5, d, 3),
};
function worn(slot, it, b) {
  const [shape, c, d] = it;
  if (slot === 'coat') { // 등에 입는 옷
    const L = -b.body * .3, R = b.body * .3, t = -b.h * .53, m = b.h * .14;
    const pat = shape === 'stripe' ? [-.18, 0, .18].map((k) => `<path d="M${b.body * k} ${t}V${m}" stroke="${d}" stroke-width="5"/>`).join('') : shape === 'dots' ? [[-.17, -.28], [.02, -.1], [.2, -.3], [-.2, 0], [.18, .03]].map(([x, y]) => `<circle cx="${b.body * x}" cy="${b.h * y}" r="3.2" fill="${d}"/>`).join('') : shape === 'star' ? star(0, -b.h * .18, 8, d) : shape === 'hood' ? P(`M${R - 4} ${t + 2}Q${R + 12} ${t - 8} ${R + 8} ${t + 14}Z`, d, 3) : `<path d="M${L} ${m - 4}H${R}" stroke="${d}" stroke-width="5"/>`;
    return P(`M${L} ${t + 3}Q0 ${t - 5} ${R} ${t + 3}L${R + 2} ${m}Q0 ${m + 7} ${L - 2} ${m}Z`, c) + pat;
  }
  return '';
}
/** 옆모습 강아지. o: {breed, coat, gear:{slot:[모양,색,색2]}, walk, sit} 원점은 발 아래 가운데 */
function dog(o) {
  const b = BREEDS[o.breed] || BREEDS.beagle, [m, l, k] = b.coats[o.coat || 0], g = o.gear || {};
  const B = b.body, H = b.h, cy = -b.leg - H * .42, hx = B * .5 + 5, hy = cy - H * .5 - b.head * .42, r = b.head;
  const leg = (x, f, c) => `<g class="lg ${f}" style="transform-origin:${x}px ${cy + H * .2}px">${P(`M${x - 6.5} ${cy + H * .15}V-5Q${x - 7} 0 ${x - 1} 0H${x + 6}Q${x + 10} 0 ${x + 8} -5L${x + 6.5} -8V${cy + H * .15}Z`, c)}${g.shoes ? P(`M${x - 8} -10H${x + 7.5}V-7Q${x + 12} -6 ${x + 11} 1H${x - 8}Z`, g.shoes[1], 3) + `<path d="M${x - 8} -10H${x + 7.5}" stroke="${g.shoes[2]}" stroke-width="3.4"/>` : ''}</g>`;
  const tx = -B * .5 + 2, ty = cy - H * .2;
  const tail = { up: P(`M${tx + 5} ${ty + 4}Q${tx - 17} ${ty - 8} ${tx - 15} ${ty - 31}Q${tx - 9} ${ty - 37} ${tx - 6} ${ty - 29}Q${tx - 6} ${ty - 12} ${tx + 11} ${ty - 6}Z`, m) + (b.patch ? `<path d="M${tx - 12.5} ${ty - 23}Q${tx - 13} ${ty - 31} ${tx - 9.5} ${ty - 31}Q${tx - 7.5} ${ty - 28} ${tx - 7.5} ${ty - 23}Z" fill="${l}"/>` : ''),
    stub: E(tx - 2, ty + 1, 8, 7, l), curl: P(`M${tx + 8} ${ty + 4}Q${tx - 18} ${ty - 2} ${tx - 14} ${ty - 20}Q${tx - 8} ${ty - 36} ${tx + 8} ${ty - 28}Q${tx + 16} ${ty - 18} ${tx + 5} ${ty - 14}Q${tx - 3} ${ty - 15} ${tx - 2} ${ty - 21}`, m) + `<path d="M${tx - 9} ${ty - 12}Q${tx - 8} ${ty - 27} ${tx + 5} ${ty - 24}" stroke="${l}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    pom: P(`M${tx + 4} ${ty}Q${tx - 8} ${ty - 8} ${tx - 8} ${ty - 18}`, 'none', 8) + blob(tx - 9, ty - 25, 11, 8, m), plume: P(`M${tx + 8} ${ty + 8}Q${tx - 26} ${ty + 4} ${tx - 30} ${ty - 24}Q${tx - 20} ${ty - 22} ${tx - 19} ${ty - 31}Q${tx - 10} ${ty - 24} ${tx - 7} ${ty - 28}Q${tx - 4} ${ty - 12} ${tx + 12} ${ty - 8}Z`, m) }[b.tail];
  const fx = B * .32, bx = -B * .34;
  const torso = b.fluff ? blob(0, cy, H * .66, 11, m) : b.curly ? blob(-B * .16, cy, H * .5, 9, m) + blob(B * .2, cy - 2, H * .54, 9, m) + `<circle cx="0" cy="${cy}" r="${H * .36}" fill="${m}"/>`
    : P(`M${-B * .5} ${cy - 2}Q${-B * .5} ${cy - H * .55} ${-B * .22} ${cy - H * .5}Q${B * .2} ${cy - H * .46} ${B * .36} ${cy - H * .62}Q${B * .6} ${cy - H * .5} ${B * .55} ${cy + 2}Q${B * .5} ${cy + H * .5} ${B * .2} ${cy + H * .43}Q${-B * .1} ${cy + H * .36} ${-B * .28} ${cy + H * .46}Q${-B * .52} ${cy + H * .42} ${-B * .5} ${cy - 2}Z`, m);
  const chest = b.curly ? '' : b.fluff ? blob(B * .36, cy + 4, H * .32, 7, l, 0) : `<path d="M${B * .36} ${cy - H * .42}Q${B * .56} ${cy - H * .3} ${B * .52} ${cy + 4}Q${B * .46} ${cy + H * .44} ${B * .16} ${cy + H * .38}Q${B * .3} ${cy + 2} ${B * .36} ${cy - H * .42}Z" fill="${l}"/>`;
  const neck = `<path d="M${hx - r * .7} ${hy + 4}L${B * .22} ${cy - 2}L${B * .5} ${cy}L${hx + r * .35} ${hy + 6}Z" fill="${m}"/>`;
  const ears = { flop: [P(`M${hx - r * .5} ${hy - r * .7}Q${hx - r * 1.25} ${hy - r * .5} ${hx - r * 1.05} ${hy + r * .62}Q${hx - r * .62} ${hy + r * .95} ${hx - r * .28} ${hy + r * .3}Q${hx - r * .2} ${hy - r * .4} ${hx - r * .5} ${hy - r * .7}Z`, k), ''],
    point: [P(`M${hx - r * .85} ${hy - r * .35}L${hx - r * .72} ${hy - r * 1.5}Q${hx - r * .1} ${hy - r * 1.25} ${hx - r * .05} ${hy - r * .75}Z`, m) + `<path d="M${hx - r * .62} ${hy - r * .62}L${hx - r * .58} ${hy - r * 1.18}L${hx - r * .24} ${hy - r * .82}Z" fill="#F3A7A0"/>`, P(`M${hx + r * .2} ${hy - r * .8}L${hx + r * .52} ${hy - r * 1.45}Q${hx + r * .85} ${hy - r * .95} ${hx + r * .66} ${hy - r * .5}Z`, k)],
    tiny: [P(`M${hx - r * .75} ${hy - r * .6}L${hx - r * .62} ${hy - r * 1.25}L${hx - r * .12} ${hy - r * .9}Z`, k), P(`M${hx + r * .18} ${hy - r * .85}L${hx + r * .5} ${hy - r * 1.22}L${hx + r * .68} ${hy - r * .6}Z`, k)],
    puff: [blob(hx - r * .82, hy + r * .22, r * .48, 7, k), ''] }[b.ear];
  const skull = b.fluff ? blob(hx - 2, hy, r * 1.04, 11, m) : b.curly ? E(hx, hy, r, r * .96, m) + blob(hx - 2, hy - r * .74, r * .62, 7, m) : E(hx, hy, r, r * .96, m);
  const mx = hx + r * .55, my = hy + r * .32, z = b.muz;
  const face = (b.patch ? `<path d="M${hx + r * .12} ${hy - r * .9}Q${hx + r * .5} ${hy - r * .6} ${mx + 2} ${my}L${hx + r * .3} ${hy + r * .2}Q${hx + r * .3} ${hy - r * .4} ${hx + r * .12} ${hy - r * .9}Z" fill="${l}"/>` : '')
    + (o.tongue === false ? '' : P(`M${mx + 1} ${my + z * .55}Q${mx + 2} ${my + z * 1.35} ${mx + 8} ${my + z * 1.2}Q${mx + 12} ${my + z} ${mx + 9} ${my + z * .45}Z`, '#F27C77', 3))
    + E(mx + 2, my, z, z * .72, l) + P(`M${mx + z * .62} ${my - z * .58}Q${mx + z * 1.3} ${my - z * .8} ${mx + z * 1.2} ${my - z * .15}Q${mx + z * .85} ${my + z * .12} ${mx + z * .62} ${my - z * .58}Z`, INK, 1)
    + P(`M${mx - 3} ${my + z * .28}Q${mx + 5} ${my + z * .62} ${mx + z * .8} ${my + z * .2}`, 'none', 2.6)
    + (o.happy ? P(`M${hx + r * .02} ${hy - r * .1}Q${hx + r * .17} ${hy - r * .34} ${hx + r * .34} ${hy - r * .1}`, 'none', 3.4) : `<g class="eye"><ellipse cx="${hx + r * .2}" cy="${hy - r * .15}" rx="3.6" ry="4.6" fill="${INK}"/><circle cx="${hx + r * .2 + 1.3}" cy="${hy - r * .15 - 1.7}" r="1.5" fill="#fff"/></g>`)
    + `<ellipse cx="${hx - r * .02}" cy="${hy + r * .36}" rx="5" ry="3.2" fill="#F3938A" opacity=".65"/>`;
  const hat = g.hat ? `<g transform="translate(${hx + 1} ${hy - r * .78}) rotate(4) scale(${r / 27})">${ITEM[g.hat[0]](g.hat[1], g.hat[2])}</g>` : '';
  const nx = hx - r * .22, ny = hy + r * .95;
  const scarf = g.scarf ? P(`M${nx - 19} ${ny - 7}Q${nx} ${ny + 7} ${nx + 19} ${ny - 4}L${nx + 17} ${ny + 5}Q${nx} ${ny + 15} ${nx - 20} ${ny + 3}Z`, g.scarf[1]) + P(`M${nx - 7} ${ny + 7}L${nx + 11} ${ny + 7}L${nx + 3} ${ny + 25}Z`, g.scarf[0] === 'bow' ? g.scarf[2] : g.scarf[1]) + (g.scarf[0] === 'dots' ? `<circle cx="${nx + 2}" cy="${ny + 13}" r="2.6" fill="${g.scarf[2]}"/><circle cx="${nx - 9}" cy="${ny + 3}" r="2.2" fill="${g.scarf[2]}"/><circle cx="${nx + 10}" cy="${ny + 3}" r="2.2" fill="${g.scarf[2]}"/>` : `<path d="M${nx - 17} ${ny + 1}Q${nx} ${ny + 11} ${nx + 16} ${ny + 2}" stroke="${g.scarf[2]}" stroke-width="2.6" fill="none"/>`) : P(`M${nx - 18} ${ny - 5}Q${nx} ${ny + 8} ${nx + 18} ${ny - 3}`, 'none', 8) + `<path d="M${nx - 18} ${ny - 5}Q${nx} ${ny + 8} ${nx + 18} ${ny - 3}" stroke="#E0533A" stroke-width="4.4" fill="none" stroke-linecap="round"/>`;
  const tag = g.tag ? `<g transform="translate(${nx + 10} ${ny + (g.scarf ? 20 : 9)})">${g.tag[0] === 'star' ? star(0, 0, 9, g.tag[1], 2.6) : E(0, 0, 6.5, 6.5, g.tag[1], 2.6) + `<circle r="2.2" fill="${g.tag[2]}"/>`}</g>` : g.scarf ? '' : E(nx + 9, ny + 8, 4.5, 4.5, '#F2B134', 2.6);
  const toy = g.toy ? `<g transform="translate(${B * .5 + r + 24} -13)">${ITEM[g.toy[0]](g.toy[1], g.toy[2])}</g>` : '';
  return `<g class="dog${o.walk ? ' walk' : ''}"><ellipse cx="4" cy="1" rx="${B * .66}" ry="6" fill="#24344D" opacity=".16"/>${leg(bx + 9, 'b2', k)}${leg(fx - 9, 'a2', k)}<g class="bob"><g class="tail" style="transform-origin:${tx + 6}px ${ty + 2}px">${tail}</g></g>${leg(bx, 'a1', m)}${leg(fx, 'b1', b.patch ? l : m)}<g class="bob">${torso}${chest}${g.coat ? `<g transform="translate(0 ${cy})">${worn('coat', g.coat, b)}</g>` : ''}${neck}${ears[1]}${skull}${face}${ears[0]}${hat}${scarf}${tag}</g>${toy}</g>`;
}
/* 꾸미기를 안 한 강아지가 서 있을 때와 얼굴은 GPT가 그린 그림(img/dog, img/face)으로 보여요. 걷거나 꾸민 모습은 움직여야 해서 코드로 그려요 */
const bare = (o) => !Object.entries(o.gear || {}).some(([k, v]) => v && k !== 'toy'), pic = (k, o) => `img/${k}/${BREEDS[o.breed] ? o.breed : 'beagle'}_${o.coat || 0}.webp`;
const dogSvg = (o, cls = '') => !o.walk && bare(o) && !(o.gear || {}).toy ? `<svg class="${cls}" viewBox="-98 -146 214 154" aria-hidden="true"><image href="${pic('dog', o)}" x="-93.400" y="-152" width="204.800" height="160"/></svg>` : `<svg class="${cls}" viewBox="-98 -146 214 154" aria-hidden="true">${dog(o)}</svg>`;
const headSvg = (o, cls = '') => { if (bare(o)) return `<svg class="${cls}" viewBox="0 0 512 512" aria-hidden="true"><image href="${pic('face', o)}" width="512" height="512"/></svg>`; const b = BREEDS[o.breed] || BREEDS.beagle, cy = -b.leg - b.h * .42, hx = b.body * .5 + 5, hy = cy - b.h * .5 - b.head * .42, s = b.head * 1.72; return `<svg class="${cls}" viewBox="${hx - s + 2} ${hy - s} ${s * 2} ${s * 2}" aria-hidden="true">${dog({ ...o, gear: { ...o.gear, toy: null } })}</svg>`; };
const itemSvg = (slot, it, cls = '') => {
  const [s, c, d] = it;
  const inner = ITEM[s] && (slot === 'toy' || slot === 'hat') ? `<g transform="translate(${slot === 'hat' ? -1 : 0} ${slot === 'hat' ? 10 : 0}) scale(1.25)">${ITEM[s](c, d)}</g>` : slot === 'coat' ? `<g transform="translate(0 7) scale(.95)">${worn('coat', it, BREEDS.beagle)}</g>`
    : slot === 'scarf' ? P('M-24 -13Q0 4 24 -13L22 -2Q0 13 -23 -2Z', c) + P('M-9 3L11 3L2 24Z', s === 'bow' ? d : c) + (s === 'dots' ? `<circle cx="1" cy="10" r="3" fill="${d}"/><circle cx="-13" cy="-3" r="2.6" fill="${d}"/><circle cx="13" cy="-3" r="2.6" fill="${d}"/>` : `<path d="M-21 -6Q0 8 21 -6" stroke="${d}" stroke-width="3" fill="none"/>`)
    : slot === 'shoes' ? [-13, 11].map((x) => P(`M${x - 9} -14H${x + 7}V-2Q${x + 14} 0 ${x + 13} 12H${x - 9}Z`, c) + `<path d="M${x - 9} -14H${x + 7}" stroke="${d}" stroke-width="4"/>`).join('') : P('M-20 -16Q0 8 20 -16', 'none', 4) + (s === 'star' ? star(0, 6, 15, c, 3) : E(0, 6, 12, 12, c) + `<circle cy="6" r="4" fill="${d}"/>`);
  return `<svg class="${cls}" viewBox="-34 -34 68 68" aria-hidden="true">${inner}</svg>`;
};

/* ── 놀이터 친구 6 ── */
const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="${INK}"/><circle cx="${x + 1.4}" cy="${y - 1.5}" r="1.4" fill="#fff"/>`;
const cheek = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.2" fill="#F3938A" opacity=".7"/>`;
const FRIENDS = {
  squirrel: () => P('M28 62Q70 70 64 20Q58 -12 34 -2Q52 14 36 30Q24 42 28 62Z', '#B5642F') + P('M-24 66Q-34 22 0 18Q34 22 26 66Z', '#D9844A') + E(0, 52, 14, 18, '#FBE3C0', 0) + P('M-20 -24L-16 -42L-4 -28Z', '#B5642F') + P('M20 -24L16 -42L4 -28Z', '#B5642F') + E(0, -6, 28, 25, '#D9844A') + E(0, 4, 14, 10, '#FBE3C0', 0) + eye(-11, -7) + eye(11, -7) + E(0, 0, 4, 3, INK, 0) + cheek(-19, 4) + cheek(19, 4) + P('M-10 34Q0 22 10 34Q8 48 0 50Q-8 48 -10 34Z', '#8A5A33') + P('M-12 34Q0 26 12 34Q0 39 -12 34Z', '#5E3B20'),
  duck: () => P('M-44 40Q-50 66 0 68Q52 66 50 30Q40 38 24 32Q-20 20 -44 40Z', '#FFFDF4') + P('M-14 44Q10 32 30 46Q12 62 -14 44Z', '#E9E3D2') + E(-18, 4, 24, 23, '#FFFDF4') + P('M-38 6Q-60 4 -56 13Q-48 20 -36 15Z', '#F2A134') + eye(-24, -1) + cheek(-14, 10) + P('M-20 -19Q-24 -30 -14 -30', 'none'),
  cat: () => P('M34 62Q62 58 56 26Q54 16 46 20Q50 44 28 50Z', '#8C93A3') + P('M-26 66Q-34 24 0 22Q34 24 26 66Z', '#A7AEBD') + E(0, 54, 12, 14, '#F4F1EA', 0) + P('M-28 -16L-28 -44L-8 -28Z', '#A7AEBD') + P('M28 -16L28 -44L8 -28Z', '#A7AEBD') + E(0, -6, 32, 26, '#A7AEBD') + P('M-6 -30V-20M0 -31V-18M6 -30V-20', 'none', 3) + eye(-13, -7) + eye(13, -7) + P('M-3 2H3L0 6Z', '#F27C77', 2) + P('M0 6Q-5 12 -9 7M0 6Q5 12 9 7', 'none', 2.4) + P('M-22 2L-40 -1M-22 7L-39 11M22 2L40 -1M22 7L39 11', 'none', 2),
  hedgehog: () => { let d = 'M-44 60'; for (let i = 0; i <= 12; i++) { const a = Math.PI + i * Math.PI / 12; d += `L${(8 + Math.cos(a) * 60).toFixed(0)} ${(52 + Math.sin(a) * 62).toFixed(0)}L${(8 + Math.cos(a + .13) * 47).toFixed(0)} ${(52 + Math.sin(a + .13) * 48).toFixed(0)}`; } return P(d + 'L50 64Z', '#7A5A48') + P('M-50 56Q-48 20 -14 22Q16 30 12 64L-36 66Q-50 66 -50 56Z', '#F3D9B4') + E(-52, 50, 6, 5, INK, 0) + eye(-26, 38) + cheek(-18, 50) + P('M-44 58Q-36 62 -30 57', 'none', 2.6) + E(-6, 68, 9, 4, '#D9B88A', 3) + E(30, 68, 9, 4, '#D9B88A', 3); },
  turtle: () => E(-44, 58, 12, 9, '#9CC38A') + E(34, 58, 12, 9, '#9CC38A') + P('M44 46Q62 46 60 56Q52 58 42 54Z', '#9CC38A') + P('M-50 50Q-46 -6 2 -6Q48 -6 48 50Z', '#3E8E86') + P('M-20 50L-24 22L0 8L24 22L20 50M-24 22L-42 20M24 22L40 20M0 8V-5', 'none', 3) + P('M-54 50H52V58Q0 64 -54 58Z', '#F2D28B') + E(-62, 26, 20, 18, '#9CC38A') + eye(-68, 22) + cheek(-58, 32) + P('M-76 32Q-70 38 -64 34', 'none', 2.6),
  bear: () => E(-30, -36, 12, 12, '#8B5E3C') + E(30, -36, 12, 12, '#8B5E3C') + P('M-44 68Q-50 14 0 12Q50 14 44 68Z', '#A87148') + E(0, 52, 24, 20, '#E9C79A', 0) + E(0, -12, 40, 34, '#A87148') + E(0, 2, 17, 13, '#E9C79A', 3) + E(0, -4, 6, 4.5, INK, 0) + P('M0 1V6Q-6 11 -9 6M0 6Q6 11 9 6', 'none', 2.6) + eye(-17, -16) + eye(17, -16) + cheek(-27, -2) + cheek(27, -2) + P('M-26 24Q0 38 26 24L24 34Q0 48 -24 34Z', '#E0533A'),
};
const friendSvg = (id, cls = '') => `<svg class="${cls}" viewBox="-86 -56 172 132" aria-hidden="true"><ellipse cx="0" cy="68" rx="56" ry="6" fill="#24344D" opacity=".15"/><image href="img/friend/${id}.webp" x="-85" y="-55" width="170" height="132"/></svg>`;

/* ── 마을 ── 비스듬한 칸 위에 집, 나무, 놀이터를 그려요 */
const shade = (h, k) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
const W2 = 2.4;
const S = (d, f, w = W2) => P(d, f, w);
/** 상자. 원점은 바닥 가운데, a는 오른쪽 아래, b는 왼쪽 아래 방향 길이 */
const box = (a, b, h, c) => `${S(`M0 ${(a + b) / 2}L${-b} ${a / 2 - b / 2 + b / 2 - 0}V${a / 2 - h}L0 ${(a + b) / 2 - h}Z`, shade(c, .82))}${S(`M0 ${(a + b) / 2}L${a} ${b / 2}V${b / 2 - h}L0 ${(a + b) / 2 - h}Z`, c)}${S(`M0 ${(a + b) / 2 - h}L${a} ${b / 2 - h}L${a - b} ${-h}L${-b} ${a / 2 - h}Z`, shade(c, 1.1))}`;
/** 박공지붕 집 */
function house(wall, roof, o = {}) {
  const a = o.a || 20, b = o.b || 17, h = o.h || 20, t = o.t || 15, by = (a + b) / 2;
  const A = [0, by - h], B = [a, b / 2 - h], Cc = [-b, a / 2 - h], r1 = [-b / 2, (by + a / 2) / 2 - h - t], r2 = [a - b / 2, r1[1] - a / 2];
  return S(`M0 ${by}L${-b} ${a / 2}V${Cc[1]}L${r1[0]} ${r1[1] + 2}L0 ${A[1]}Z`, shade(wall, .86)) + S(`M0 ${by}L${a} ${b / 2}V${B[1]}L0 ${A[1]}Z`, wall)
    + S(`M${3} ${A[1] + 4}L${a + 4} ${B[1] + 2}L${r2[0] + 2} ${r2[1]}L${r1[0]} ${r1[1]}Z`, roof) + S(`M${r1[0]} ${r1[1]}L${3} ${A[1] + 4}L${-.5} ${A[1] + 4}L${r1[0]} ${r1[1] + 5}L${-b - 1} ${Cc[1] + 4}L${-b - 4} ${Cc[1] + 1}Z`, shade(roof, .8))
    + S(`M${-b * .66} ${a / 2 + b * .17}V${a / 2 + b * .17 - h * .55}L${-b * .34} ${a / 2 + b * .33 - h * .55}V${a / 2 + b * .33}Z`, '#7A4B36', 2)
    + [0.28, .66].map((k) => S(`M${a * k - 3} ${by - a * k / 2 + 1.5 - h * .38}L${a * k + 3} ${by - a * k / 2 - 1.5 - h * .38}V${by - a * k / 2 - 1.5 - h * .72}L${a * k - 3} ${by - a * k / 2 + 1.5 - h * .72}Z`, '#FFE9A8', 1.8)).join('') + (o.extra || '');
}
const ROOFS = ['#E0533A', '#2F7FB5', '#F2B134', '#7A5BA8', '#2E8F83', '#D97A9A'], WALLS = ['#FFF6E3', '#FFE8D1', '#EAF4F6', '#FFF1C9'];
const SPR = {
  tree: (v) => v % 3 === 1 ? S('M-3 4V-8H3V4Z', '#8A5A3C') + S('M0 -44L15 -6Q0 1 -15 -6Z', '#3D9A78') + S('M0 -44L9 -21Q0 -17 -9 -21Z', '#57B791', 0) : v % 3 === 2 ? S('M-3 4V-12H3V4Z', '#8A5A3C') + blob(0, -26, 16, 8, '#F0A23C', W2) + '<circle cx="-5" cy="-30" r="3" fill="#FFD27A"/>' : S('M-3.5 4V-12H3.5V4Z', '#8A5A3C') + blob(0, -27, 17, 9, '#5BB36A', W2) + '<circle cx="-6" cy="-32" r="3.4" fill="#9ADB94"/>',
  home: (v, rb) => house(WALLS[v % 4], rb ? ROOFS[(v * 5 + 1) % 6] : ROOFS[v % 6], v % 2 ? { h: 26 } : {}) + (v % 3 === 0 ? S('M8 -30V-41H13V-32', '#C77B58', 2) : ''),
  kennel: () => house('#F7D9A6', '#E0533A', { a: 14, b: 13, h: 11, t: 10 }),
  bench: () => S('M-16 -6L12 -18V-12L-16 0Z', '#C98345') + S('M-16 0L-9 4L19 -8L12 -12Z', '#E0A05E') + S('M-9 4V10M18 -7V-1M-15 1V6', 'none', 2.6),
  lamp: () => S('M0 6V-32', 'none', 4) + S('M-6 -32H6L4 -44H-4Z', '#FFE07A') + S('M-8 -44L0 -50L8 -44Z', INK),
  mail: () => S('M-2 6V-10H2V6Z', '#8A5A3C') + S('M-9 -10V-22Q-9 -29 -1 -29H9V-10Z', '#E0533A') + S('M9 -24H15V-19H9', '#F2B134', 2),
  pond: () => `<ellipse cx="0" cy="0" rx="24" ry="12" fill="#6CC1E0" stroke="${INK}" stroke-width="${W2}"/><path d="M-12 -2Q-6 -6 0 -2M4 4Q10 0 15 3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>` + S('M-6 -3Q-10 -12 0 -12Q4 -18 8 -12L13 -10L8 -8Q8 -2 -6 -3Z', '#FFF3C4', 2),
  shop: (v) => house('#FFF1C9', '#2E8F83', { a: 24, b: 19, h: 24, t: 11, extra: S('M1 10L25 -2L29 4L4 17Z', '#fff', 2) + S('M7 8L12 5.5L16 11L10 14ZM18 2.5L23 0L28 5L22 8Z', '#E0533A', 1.4) }),
  play: () => S('M-20 2L-14 -30M-8 8L-14 -30M14 -18L-14 -30M14 -18L8 10M14 -18L20 4', 'none', 3.4) + S('M-5 -26V-4M4 -22V0', 'none', 1.8) + S('M-9 -5L7 2L9 -1L-7 -8Z', '#F2B134', 2),
  slide: () => S('M-16 6V-28M-5 11V-23', 'none', 3) + S('M-16 -2L-5 3M-16 -10L-5 -5M-16 -18L-5 -13', 'none', 2.4) + S('M-16 -28L-5 -23L3 -27L-8 -32Z', '#F2B134') + S('M-5 -23L3 -27Q12 -6 24 -4L16 1Q4 0 -5 -23Z', '#E0533A'),
  seesaw: () => S('M-5 6L0 -6L5 6Z', '#2F7FB5') + S('M-22 2L20 -16L22 -12L-20 6Z', '#F2B134') + S('M-16 -1V-8M15 -14V-21', 'none', 2.6),
  windmill: () => S('M-11 10L-7 -34H7L11 6Q0 14 -11 10Z', '#FFF6E3') + S('M-9 -34L0 -46L9 -34Z', '#E0533A') + `<g class="spin" style="transform-origin:0 -30px">${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a + 20} 0 -30)">${S('M-1 -30L-1 -56H7L3 -30Z', '#fff', 2)}</g>`).join('')}</g>` + E(0, -30, 3, 3, INK, 0),
  clock: () => `<g transform="translate(0 2)">${box(11, 11, 46, '#FFE8D1')}</g>` + S('M-13 -36L0 -62L13 -36L0 -29Z', '#2F7FB5') + E(5, -24, 4.5, 5.5, '#fff', 2) + S('M5 -24V-27M5 -24L7 -23', 'none', 1.6),
  fountain: () => `<ellipse cx="0" cy="2" rx="24" ry="12" fill="#D8DEE6" stroke="${INK}" stroke-width="${W2}"/><ellipse cx="0" cy="-1" rx="18" ry="8" fill="#6CC1E0" stroke="${INK}" stroke-width="2"/>` + S('M-3 -2V-20H3V-2Z', '#D8DEE6') + S('M0 -20Q-14 -32 -14 -6M0 -20Q14 -32 14 -6', 'none', 2) + '<circle cy="-25" r="3" fill="#BFE8F7"/>',
};
/* 마을 물건과 놀이터 친구는 GPT가 그린 그림(img/town, img/friend)으로. 위의 코드 그림은 그림 파일이 없을 때를 위해 남겨 둠 */
const TOWN = ['red', 'blue', 'yellow', 'purple', 'teal', 'pink'];
const TI = (n, s, y = 9) => `<image href="img/town/${n}.webp" x="${-s / 2}" y="${(y - s * 232 / 256).toFixed(1)}" width="${s}" height="${s}"/>`;
Object.assign(SPR, {
  tree: (v) => TI(['tree_round', 'tree_pine', 'tree_autumn'][v % 3], 48, 6), home: (v, rb) => TI('home_' + TOWN[rb ? (v * 5 + 1) % 6 : v % 6], 54, 13), kennel: () => TI('kennel', 46, 11),
  bench: () => TI('bench', 42, 9), lamp: () => TI('lamp', 60, 6), mail: () => TI('mailbox', 42, 7), pond: () => TI('pond', 58, 13), shop: (v) => TI((v || 0) % 2 ? 'bakery' : 'shop', 56, 13),
  play: () => TI('play', 54, 11), slide: () => TI('slide', 56, 12), seesaw: () => TI('seesaw', 54, 11), windmill: () => TI('windmill', 66, 11), clock: () => TI('clock_tower', 66, 12), fountain: () => TI('fountain', 56, 13),
});
const SEQ = ['tree', 'bench', 'tree', 'home', 'lamp', 'tree', 'mail', 'home', 'tree', 'pond', 'tree', 'shop', 'lamp', 'tree', 'bench', 'home', 'tree', 'mail', 'seesaw', 'play'];
const PLAY = ['play', 'slide', 'seesaw'];
/** n번째(0부터) 마을 물건. 250m마다 하나, 1km마다 집이나 가게, 5km마다 놀이터 */
const itemAt = (n) => { const t = SEQ[n % 20]; return t === 'play' ? { t: PLAY[Math.floor(n / 20) % 3], v: 0, big: 1 } : { t, v: (n * 7 + Math.floor(n / 20)) % 12 }; };
const PLOTS = 25;
/** 한 골목(5×5). list: 칸 번호 → 물건 번호 */
function village(o) {
  const night = o.sky === 'night' || o.sky === 'meteor', T = 34, xy = (i) => { const c = i % 5, r = Math.floor(i / 5); return [(c - r) * T, (c + r) * T / 2]; };
  const order = [...Array(PLOTS).keys()].sort((a, b) => (a % 5 + Math.floor(a / 5)) - (b % 5 + Math.floor(b / 5)));
  const sky = night ? `<rect x="-200" y="-150" width="400" height="360" fill="#33477A"/>${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 73) % 390 - 195}" cy="${(i * 41) % 90 - 142}" r="${1 + i % 3 * .6}" fill="#FFF3C4"/>`).join('')}<circle cx="128" cy="-104" r="17" fill="#FFE9A8"/>${o.sky === 'meteor' ? [[-120, -120], [-20, -136], [50, -96]].map(([x, y]) => `<path d="M${x} ${y}l34 16" stroke="#FFE9A8" stroke-width="3" stroke-linecap="round"/>${star(x + 37, y + 17, 6, '#FFE07A', 1.5)}`).join('') : ''}`
    : `<rect x="-200" y="-150" width="400" height="360" fill="#BFE3F2"/><circle cx="132" cy="-106" r="19" fill="#FFD25E"/>${[[-130, -108], [20, -124], [-30, -88]].map(([x, y]) => `<path d="M${x} ${y}a11 11 0 0 1 20 -6a13 13 0 0 1 24 4a9 9 0 0 1 2 18h-44a8 8 0 0 1 -2 -16z" fill="#fff"/>`).join('')}`;
  const hills = `<path d="M-200 -28Q-140 -78 -70 -46Q0 -86 80 -48Q140 -72 200 -36V210H-200Z" fill="${night ? '#3F6A78' : '#9BD3B0'}"/><path d="M-200 0Q-110 -40 0 -16Q110 -42 200 -4V210H-200Z" fill="${night ? '#4A7C80' : '#B4DF9F'}"/>`;
  let g = `<path d="M0 -20L${T * 5 + 8} ${T * 2.5 - 2}V${T * 2.5 + 11}L0 ${T * 5 + 17}L${-T * 5 - 8} ${T * 2.5 + 11}V${T * 2.5 - 2}Z" fill="${night ? '#7A6A58' : '#C98F5E'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`, top = '';
  for (const i of order) {
    const [x, y] = xy(i), n = o.list[i], it = n == null ? null : itemAt(n), odd = (i % 5 + Math.floor(i / 5)) % 2;
    g += `<g ${o.pick ? `class="plot${o.sel === i ? ' sel' : ''}" data-plot="${i}" role="button" tabindex="0" aria-label="${i + 1}"` : ''} transform="translate(${x} ${y})"><path d="M0 -17L34 0L0 17L-34 0Z" fill="${o.sel === i ? '#FFD25E' : night ? (odd ? '#5E9A7E' : '#548E75') : odd ? '#A9DC8B' : '#9AD27F'}" stroke="${INK}" stroke-width="1.2" stroke-opacity=".28"/>${it == null ? '<path d="M-7 1Q0 -5 7 1" stroke="#24344D" stroke-opacity=".18" stroke-width="2" fill="none"/>' : ''}</g>`;
    if (it) top += `<g transform="translate(${x} ${y})" style="pointer-events:none"><ellipse cx="2" cy="3" rx="20" ry="9" fill="#24344D" opacity=".14"/><g class="${o.fresh && n >= o.fresh ? 'pop' : ''}"><g transform="scale(.92)">${SPR[it.t](it.v, o.rainbow)}</g></g></g>`;
  }
  const mark = o.mark ? `<g transform="translate(-142 32) scale(1.15)">${SPR[o.mark]()}</g>` : '';
  const pup = o.dog ? `<g transform="translate(112 ${T * 5 - 4}) scale(.5)">${dog(o.dog)}</g>` : '';
  const lights = o.lights ? `<path d="M-190 -62Q-95 -20 0 -58Q95 -20 190 -62" stroke="${INK}" stroke-width="2" fill="none"/>${[-165, -130, -95, -60, -28, 28, 60, 95, 130, 165].map((x, i) => `<circle cx="${x}" cy="${-62 + 34 * Math.sin(Math.PI * Math.min(1, Math.abs((Math.abs(x) - 190) / 190))) ** 1.2 - 2}" r="6" fill="${ROOFS[i % 6]}" stroke="${INK}" stroke-width="2"/>`).join('')}` : '';
  return `<svg class="village" viewBox="-195 -148 390 352" role="${o.pick ? 'group' : 'img'}" aria-label="${o.label || ''}">${sky}${hills}${mark}${g}${top}${lights}${pup}</svg>`;
}
const spriteSvg = (t, v = 0, cls = '') => `<svg class="${cls}" viewBox="-30 -62 60 78" aria-hidden="true">${SPR[t](v)}</svg>`;
/** 지도 위 산책 자리 표시: 가꾼 정도 20~100 */
const spotKind = (p) => p >= 100 ? 'slide' : p >= 80 ? 'shop' : p >= 60 ? 'home' : p >= 40 ? 'bench' : 'tree';

/* ── 작은 아이콘 ── */
const IC = {
  walk: 'M8 6.5a2 2.6 0 1 0 .01 0M16 6.5a2 2.6 0 1 0 .01 0M4.5 11.5a1.7 2.2 0 1 0 .01 0M19.5 11.5a1.7 2.2 0 1 0 .01 0M12 12c-3 0-5.5 3.2-5.5 5.6 0 2.6 3 2.4 5.5 2.4s5.5.2 5.5-2.4C17.500 15.200 15 12 12 12Z',
  town: 'M3 11.500 12 4l9 7.500M5.500 10v10h13V10M10 20v-6h4v6', pals: 'M8 11a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400ZM16.500 11.500a2.700 2.700 0 1 0 0-5.400M2.500 19.500c0-3.500 2.500-5.500 5.500-5.500s5.500 2 5.500 5.500M16 14c3 0 5.300 2 5.300 5',
  dog: 'M6 5 3.500 11.500 6.500 13M18 5l2.500 6.500-3 1.500M6 5c2-1 3.500-.5 4.500 0h3c1-.5 2.500-1 4.500 0M6.500 9v6c0 3 2.500 5 5.500 5s5.500-2 5.500-5V9M9.500 11.500h.01M14.500 11.500h.01M12 14.500v1.500M10.500 14h3',
  diary: 'M6 3.500h12.500v17H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2ZM8.500 3.500v17M11.500 8.500h4M11.500 12h4', back: 'M14.500 5 7.500 12l7 7', next: 'm9.500 5 7 7-7 7', gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100',
  check: 'm5 12.500 4.500 4.500L19 7.500', pause: 'M8 5v14M16 5v14', play: 'M7 4.500v15l12-7.500Z', stop: 'M6 6h12v12H6Z', locate: 'M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7ZM12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3', help: 'M9 9.500A3 3 0 1 1 13 12c-1 .5-1 1.200-1 2M12 17.500h.01', swap: 'M7 4 3.500 7.500 7 11M3.500 7.500H17M17 13l3.500 3.500L17 20M20.500 16.500H7',
};
const icon = (n, s = 24) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const bone = (s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="-20 -14 40 28" aria-hidden="true">${ITEM.bone('#F8D9A0')}</svg>`;
window.Art = { BREEDS, INK, dogSvg, headSvg, itemSvg, friendSvg, village, spriteSvg, itemAt, spotKind, icon, bone, PLOTS, star };
})();
