/* 원래 게임과 같은 주소에서 번갈아 열어도 서로의 저장이 안 바뀌는지 봐요: URL0=http://localhost:8124 node tools/test/same-origin.cjs
   그 주소 아래 run-dominion-demo/(gps-live 가지)와 puppy/(이 가지)가 있어야 해요 */
const { chromium } = require('playwright'), { fake, style } = require('./fake.cjs'), U = process.env.URL0 || 'http://localhost:8124';
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', hasTouch: true, isMobile: true }); await c.addInitScript(fake); await c.route(/openfreemap/, (r) => r.fulfill({ contentType: 'application/json', body: style }));
  const p = await c.newPage(), errs = []; let fails = 0; p.on('pageerror', (e) => errs.push(e.message)); const ok = (n, x, y = '') => { console.log(x ? 'OK  ' : 'FAIL', n, y); if (!x) fails++; };
  const all = () => p.evaluate(async () => ({ ls: Object.fromEntries(Object.entries(localStorage)), idb: (await indexedDB.databases?.() || []).map((d) => d.name), cache: await caches.keys(), sw: (await navigator.serviceWorker.getRegistrations()).length })), only = (s, f) => JSON.stringify(Object.entries(s.ls).filter(([k]) => f(k)).sort()), ours = (k) => k.startsWith('kkosoonvillage.');
  const base = async () => { await p.goto(`${U}/run-dominion-demo/test/app.html`); await p.waitForTimeout(3500); };
  const pup = async () => { await p.goto(`${U}/puppy/index.html`); await p.waitForTimeout(300); };
  await base(); const t = p.getByText('시작하기').first(); await t.click().catch(() => {}); await p.waitForTimeout(600); for (const x of ['만 14세 이상이에요', '이용약관과 개인정보 처리에 동의해요', '위치정보 이용에 동의해요']) await p.getByText(x).first().click({ timeout: 4000 }).catch(() => {}); await p.getByText('동의하고 계속').first().click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(900);
  const a0 = await all(); ok('원래 게임이 저장함', Object.keys(a0.ls).some((k) => !ours(k)), Object.keys(a0.ls).join());
  await pup(); await p.click('[data-a=begin]'); for (const k of ['age', 'terms', 'loc']) await p.click(`[data-v=${k}]`); await p.click('[data-a=agree]'); await p.click('[data-a=adopt]'); await p.click('[data-a=go]'); await p.waitForSelector('#km'); await p.evaluate(() => __t.walk(900, 1.3)); await p.click('[data-a=end]'); await p.click('[data-a=yes]'); await p.waitForTimeout(400);
  const a1 = await all(); ok('걸은 뒤 원래 게임 저장 그대로', only(a0, (k) => !ours(k)) === only(a1, (k) => !ours(k)));
  for (let i = 0; i < 3; i++) { const x = await all(); await base(); const y = await all(); ok(`${i + 1}번째: 원래 게임을 열어도 꼬순마을 그대로`, only(x, ours) === only(y, ours) && only(y, ours).length > 50); await pup(); const z = await all(); ok(`${i + 1}번째: 꼬순마을을 열어도 원래 게임 그대로`, only(y, (k) => !ours(k)) === only(z, (k) => !ours(k))); }
  const z0 = await all(); await p.evaluate(() => { location.hash = 'set'; }); await p.click('[data-a=wipe]'); await p.click('.dlg [data-a=yes]'); await p.waitForTimeout(200); const z = await all(); ok('모두 지우기도 원래 게임은 안 건드림', only(z0, (k) => !ours(k)) === only(z, (k) => !ours(k)) && !z.ls['kkosoonvillage.save.v1']?.includes('"breed"'));
  ok('따로 쓰는 저장소 없음', !z.idb.length && !z.cache.length && !z.sw, JSON.stringify([z.idb, z.cache, z.sw])); ok('오류 0건', !errs.length, errs.join(' | ')); await b.close(); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
