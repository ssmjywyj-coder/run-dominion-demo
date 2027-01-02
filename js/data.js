/* 마을, 소품, 이웃 목록. 확률과 숫자(밸런스)는 바탕 게임과 같아요. 이름은 js/strings.js 에 있어요. */
window.Data = (() => {
const BREED_IDS = ['beagle', 'corgi', 'shiba', 'poodle', 'dachshund', 'jindo', 'pom', 'retriever'];
const ROLE = { beagle: 'new', dachshund: 'new', pom: 'new', retriever: 'new', corgi: 'again', jindo: 'again', shiba: 'help', poodle: 'help' };
const RA = { common: 8, rare: 20, epic: 38, legendary: 60 };
const g = (n, slot, rarity, ...look) => ({ id: 'g' + n, slot, rarity, power: RA[rarity], look });
const GEAR = [
  g(0, 'toy', 'common', 'ball', '#E0533A', '#FFF'), g(1, 'toy', 'rare', 'disc', '#9A7BD0', '#D9C8F2'), g(2, 'toy', 'common', 'rope', '#F2B134', '#2F7FB5'), g(3, 'toy', 'common', 'bone', '#DDB27A', '#FFF'), g(4, 'toy', 'epic', 'duck', '#FFD54A', '#F08A3C'), g(5, 'toy', 'legendary', 'kite', '#E0533A', '#F2B134'),
  g(6, 'hat', 'rare', 'cap', '#2F7FB5', '#BFE3F2'), g(7, 'hat', 'epic', 'beanie', '#D97A9A', '#FFF6E3'), g(8, 'hat', 'epic', 'party', '#7A5BA8', '#F2B134'), g(9, 'hat', 'legendary', 'crown', '#F2B134', '#E0533A'), g(10, 'hat', 'common', 'straw', '#EBCB7E', '#E0533A'), g(11, 'hat', 'rare', 'ribbon', '#E0533A', '#FFF6E3'),
  g(12, 'coat', 'rare', 'stripe', '#2F7FB5', '#FFF'), g(13, 'coat', 'common', 'hood', '#FFD54A', '#F2B134'), g(14, 'coat', 'epic', 'dots', '#BFE3F2', '#2F7FB5'), g(15, 'coat', 'epic', 'star', '#33477A', '#FFD54A'), g(16, 'coat', 'rare', 'hood', '#3D9A78', '#57B791'), g(17, 'coat', 'legendary', 'dots', '#E0533A', '#F2B134'),
  g(18, 'scarf', 'common', 'plain', '#E0533A', '#FFF6E3'), g(19, 'scarf', 'rare', 'dots', '#2F7FB5', '#FFF'), g(20, 'scarf', 'epic', 'bow', '#33477A', '#D97A9A'), g(21, 'scarf', 'rare', 'plain', '#E0A12C', '#FFF1C9'), g(22, 'scarf', 'epic', 'bow', '#2E8F83', '#BFE3F2'), g(23, 'scarf', 'legendary', 'bow', '#F2B134', '#E0533A'),
  g(24, 'shoes', 'common', 'x', '#8A5A3C', '#DDB27A'), g(25, 'shoes', 'rare', 'x', '#E0533A', '#FFF'), g(26, 'shoes', 'epic', 'x', '#9A7BD0', '#FFF6E3'), g(27, 'shoes', 'rare', 'x', '#2F7FB5', '#FFF'), g(28, 'shoes', 'epic', 'x', '#2E8F83', '#BFE3F2'), g(29, 'shoes', 'legendary', 'x', '#F2B134', '#FFF1C9'),
  g(30, 'tag', 'rare', 'round', '#6CC1E0', '#FFF'), g(31, 'tag', 'legendary', 'star', '#FFD54A', '#FFF'),
];
const SLOTS = ['toy', 'hat', 'coat', 'scarf', 'shoes', 'tag'], STARTER = ['g0', 'g10', 'g13', 'g18', 'g24'];
const PLACES = [['k1', 'squirrel', 45, 30, ['common', 'rare']], ['k2', 'duck', 100, 45, ['rare']], ['k3', 'cat', 150, 60, ['rare', 'epic']], ['k4', 'hedgehog', 210, 80, ['epic']], ['k5', 'turtle', 280, 100, ['epic', 'legendary']], ['k6', 'bear', 360, 130, ['legendary']]].map(([name, art, power, snack, loot], i) => ({ i: i + 1, name, art, power, snack, loot }));
const VILLAGES = [['sun', ['sunny', 'mallow', 'button']], ['moon', ['nova', 'pebble', 'whisper']], ['maple', ['chestnut', 'crumb', 'rusty']], ['wave', ['ripple', 'misty', 'shell']]].map(([id, pals]) => ({ id, pals }));
const NPC = { sunny: ['retriever', 0, 'hat', 'g10'], mallow: ['pom', 1, 'scarf', 'g19'], button: ['dachshund', 2, 'coat', 'g12'], nova: ['shiba', 1, 'scarf', 'g21'], pebble: ['jindo', 0, 'hat', 'g6'], whisper: ['poodle', 2, 'hat', 'g11'], chestnut: ['corgi', 0, 'hat', 'g7'], crumb: ['beagle', 1, 'scarf', 'g18'], rusty: ['shiba', 0, 'coat', 'g16'], ripple: ['retriever', 1, 'coat', 'g13'], misty: ['poodle', 1, 'scarf', 'g22'], shell: ['dachshund', 0, 'hat', 'g11'] };
const SHOP = [['windmill', 'mark'], ['clock', 'mark'], ['fountain', 'mark'], ['rainbow', 'roof'], ['night', 'sky'], ['trail', 'trail'], ['title', 'title'], ['frame', 'frame']].map(([id, kind]) => ({ id, kind, price: 600 })).concat([{ id: 'meteor', kind: 'sky', price: 0 }]);
const QUESTS = [['move', 10, 30, 20, 1], ['land', 3, 30, 20, 1], ['dungeon', 1, 20, 20, 0], ['help', 1, 20, 20, 0], ['news', 1, 10, 10, 0], ['chat', 1, 10, 10, 0]].map(([id, need, snack, xp, run]) => ({ id, need, snack, xp, run }));
const FIRST = [['f_join', 1], ['f_gear', 3], ['f_land', 1], ['f_siege', 1]].map(([id, need]) => ({ id, need, snack: 20, xp: 20 }));
const BADGES = [['first', 'walks', 1, 'tree'], ['steady', 'walks', 20, 'bench'], ['season4', 'months', 6, 'pond'], ['km50', 'km', 50, 'home'], ['km300', 'km', 300, 'windmill'], ['land1', 'spots', 1, 'mail'], ['land100', 'spots', 100, 'clock'], ['siege1', 'parties', 1, 'lamp'], ['siegewin', 'helper', 1, 'fountain'], ['dungeon6', 'friends', 6, 'play'], ['gear20', 'gear', 20, 'shop'], ['help50', 'helped', 50, 'seesaw']].map(([id, key, need, art]) => ({ id, key, need, art }));
const SEASON = { days: 30, levels: 20, per: 30, minCap: 30, quest: 10, gifts: [2, 5, 8, 11, 14, 17, 20] };
/* 같은 글자를 넣으면 늘 같은 순서의 수가 나와요 */
const rng = (s) => { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } let a = h >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pick = (r, a) => a[Math.floor(r() * a.length)];
/* 이름에 쓸 수 없는 말. 글자 사이에 점이나 빈칸을 넣어도 걸러요 */
const BAD = ['시발', '씨발', '씨바', '병신', '븅신', '지랄', '개새끼', '새끼', '좆', '존나', '느금', '니애미', '엠창', '창녀', '걸레', '보지', '자지', '섹스', '야동', '강간', '성폭', '자살', '살인', '마약', '히틀러', '나치', '운영자', '관리자', 'fuck', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'penis', 'vagina', 'porn', 'sex', 'rape', 'nigg', 'faggot', 'slut', 'whore', 'nazi', 'hitler', 'kill', 'suicide', 'admin', 'official', '死ね', '殺す', 'くたばれ', 'セックス', 'ちんこ', 'まんこ', 'レイプ', 'ばか', '自殺', '運営', '傻逼', '操你', '他妈', '妈的', '婊子', '强奸', '強姦', '自杀', '色情', '纳粹', '管理员', '管理員', '官方'];
const OKWORDS = ['cocker', 'peacock', 'sussex', 'skill'];
const badName = (s) => { let x = s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}\d]/gu, ''); for (const k of OKWORDS) x = x.replaceAll(k, ''); return BAD.some((b) => x.includes(b)) || /\d{7,}/.test(s.replace(/\D/g, '')); };
return { BREED_IDS, ROLE, GEAR, SLOTS, STARTER, PLACES, VILLAGES, NPC, SHOP, QUESTS, FIRST, BADGES, SEASON, rng, pick, badName, gear: (id) => GEAR.find((x) => x.id === id) };
})();
