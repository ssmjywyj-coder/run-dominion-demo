/* 새 이용자로 여러 번 처음부터 돌려요. 시험마다 강아지, 언어, 화면 크기, 고르는 것이 달라요: node tools/test/many.cjs [번호 수] [그림 폴더] */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { fake, style } = require('./fake.cjs');
const N = +process.argv[2] || 12, out = process.argv[3], FROM = +process.env.FROM || 0, URL0 = process.env.URL0 || 'http://localhost:8123/index.html'; if (out) fs.mkdirSync(out, { recursive: true });
const LANG = ['ko', 'en', 'ja', 'zh-Hans', 'zh-Hant'], SIZE = [[390, 844], [360, 640], [430, 932]], BREED = ['beagle', 'corgi', 'shiba', 'poodle', 'dachshund', 'jindo', 'pom', 'retriever'];
const PAGES = ['home', 'town', 'pals', 'dog', 'diary', 'village:sun', 'village:moon', 'village:maple', 'village:wave', 'news', 'build', 'party', 'shop', 'gear', 'play', 'quests', 'season', 'stamps', 'review', 'set', 'pick'];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), found = new Map(), rows = []; const note = (r, k) => { if (!found.has(k)) console.log('  ! ', r, k); found.set(k, [...(found.get(k) || []), r]); };
  for (let r = FROM; r < FROM + N; r++) {
    let sd = 1000 + r * 7919; const rnd = () => (sd = (sd * 48271) % 2147483647) / 2147483647, pick = (a) => a[Math.floor(rnd() * a.length)];
    const lang = LANG[r % 5], [w, h] = SIZE[r % 3], offline = r % 4 === 3, c = await b.newContext({ viewport: { width: w, height: h }, timezoneId: pick(['Asia/Seoul', 'America/New_York', 'Europe/London']), locale: { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW' }[lang], hasTouch: true, isMobile: true });
    await c.addInitScript(fake); await c.route(/openfreemap/, (x) => offline ? x.abort() : x.fulfill({ contentType: 'application/json', body: style }));
    const p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', (e) => note(r, '오류: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !(offline && /ERR_FAILED/.test(m.text()))) note(r, '콘솔: ' + m.text()); }); p.on('response', (x) => { if (x.status() >= 400) note(r, '못 불러온 파일: ' + x.url()); });
    const look = async (where) => { const bad = await p.evaluate(() => { const a = document.querySelector('#app'), t = a.innerText, o = []; if (/undefined|NaN|\[object|\{\w+[\^}]/.test(t)) o.push('이상한 글자 ' + t.match(/.{0,20}(undefined|NaN|\[object|\{\w+[\^}]).{0,10}/)[0]); if (!t.trim()) o.push('빈 화면'); for (const e of a.querySelectorAll('button,b,h1,h2,h3,p,span,a,label')) { if (!e.getClientRects().length || e.closest('.slots,.maplibregl-map,svg')) continue; const q = e.getBoundingClientRect(); if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' || q.right > innerWidth + 1 || q.left < -1) o.push('잘림 ' + e.textContent.slice(0, 30)); } return o; }); for (const x of bad) note(r, `${lang} ${w} ${where} ${x}`); };
    const tap = async (s) => { await p.locator(s).first().click(); }, sv = () => p.evaluate(() => JSON.parse(localStorage.getItem('kkosoonvillage.save.v1'))), to = async (x) => { await p.evaluate((y) => { location.hash = y; }, x); await p.waitForTimeout(60); };
    const yes = async () => { if (await p.locator('.dlg').count()) await tap('.dlg [data-a=yes]'); };
    try {
      await p.goto(URL0); await look('title'); await tap('[data-a=begin]'); await look('consent'); for (const k of ['age', 'terms', 'loc']) await tap(`[data-v=${k}]`); await tap('[data-a=agree]'); await tap(`[data-v=${BREED[r % 8]}]`); await tap(`[data-a=coat][data-v="${r % 3}"]`); await look('pick'); await tap('[data-a=adopt]');
      let meters = 0; const days = 4 + Math.floor(rnd() * 4);
      for (let d = 0; d < days; d++) {
        if (rnd() < .5) { await to('village:' + pick(['sun', 'moon', 'maple', 'wave'])); if (await p.locator('[data-a=join]').count()) await tap('[data-a=join]'); await tap('[data-a=wave]'); }
        if (rnd() < .6) { await to('party'); if (await p.locator('[data-a=party]').count()) await tap('[data-a=party]'); }
        await to('home'); const mode = rnd() < .8 ? 'town' : 'free'; await tap(`[data-a=mode][data-v=${mode}]`); await tap('[data-a=go]'); await p.waitForSelector('#km'); const legs = 1 + Math.floor(rnd() * 3);
        for (let i = 0; i < legs; i++) { const sec = 300 + Math.floor(rnd() * 900), v = .9 + rnd() * .7; await p.evaluate(([a, b, c]) => __t.walk(a, b, c), [sec, v, rnd() * 360]); meters += sec * v; if (rnd() < .3) { await tap('[data-a=rest]'); await p.evaluate(() => __t.skip(90000)); await p.waitForTimeout(120); await tap('[data-a=resume]'); } if (rnd() < .25) { await p.waitForTimeout(60); await p.reload(); await p.waitForSelector('.dlg'); await yes(); await p.waitForTimeout(80); } }
        await p.waitForTimeout(1100); await look('walk'); await tap('[data-a=end]'); await yes(); await p.waitForTimeout(250); await look('result');
        for (let k = 0; k < 3; k++) { await to('play'); const g = p.locator('[data-go^="game:"]:not([disabled])'); if (!(await g.count())) break; await g.nth(Math.floor(rnd() * 2)).click(); await p.waitForTimeout(400 + rnd() * 500); await tap('[data-a=hit]'); await p.waitForTimeout(1800); await look('game'); if (await p.locator('[data-a=wear]').count()) await tap('[data-a=wear]'); }
        for (const q of ['quests', 'season']) { await to(q); for (let k = 0; k < 8 && await p.locator('[data-a=quest]:not([disabled]),[data-a=first]:not([disabled]),[data-a=gift]:not([disabled])').count(); k++) await tap('[data-a=quest]:not([disabled]),[data-a=first]:not([disabled]),[data-a=gift]:not([disabled])'); }
        await to('build'); for (let k = 0; k < 3; k++) await tap('[data-a=help]:not([disabled])');
        await p.evaluate((x) => __t.skip(x), (1 + Math.floor(rnd() * 3)) * 864e5 - 4e6);
      }
      for (const x of PAGES) { await to(x); await look(x); }
      for (let k = 0; k < 90; k++) { // 아무 단추나 눌러 보기
        if (await p.locator('.dlg').count()) { await tap(rnd() < .5 ? '.dlg [data-a=yes]' : '.dlg .btn'); continue; }
        if (await p.locator('#km').count()) { await p.evaluate(() => __t.walk(60, 1.2)); await tap('[data-a=end]'); await yes(); await p.waitForTimeout(120); continue; }
        const bs = p.locator('#app [data-a]:not([disabled]):not([data-a=wipe]):not([data-a=delWalk]):not([data-a=save]):not([data-a=lang]),#app [data-go]'), n = await bs.count(); if (!n) { await to('home'); continue; } await bs.nth(Math.floor(rnd() * n)).click({ timeout: 2500, force: true }).catch(() => {}); if (rnd() < .15) await look('아무거나'); if (!(await p.evaluate(() => Store.s.dog))) break;
      }
      const s = await sv(); await p.reload(); await p.waitForTimeout(150); await yes(); await p.waitForTimeout(150); const s2 = await sv();
      if (Math.abs(s2.townM - s.townM) > .01 || s2.walks.length < s.walks.length) note(r, '저장 뒤 달라짐'); if (s.snack < 0 || s.xp < 0) note(r, '음수');
      const min = Math.round(s.walks.reduce((a, x) => a + x.moving, 0) / 60000), km = s.stat.m / 1000; if (Math.abs(km * 1000 - meters) > meters * .06 + 800) note(r, `거리 차이 ${km} / ${meters / 1000}`); if (Math.floor(s.townM / 250) !== s.walks.reduce((a, x) => a + x.items, 0)) note(r, '물건 수가 거리와 다름'); if (min < 30) note(r, '30분이 안 됨');
      rows.push(`${r + 1}번 ${lang} ${w}×${h}${offline ? ' 지도끊김' : ''}: ${min}분 ${km.toFixed(1)}km, 마을 ${Math.floor(s.townM / 250)}개, 자리 ${Object.keys(s.spots).length}, 소품 ${s.gear.length}, 간식 ${s.snack}`);
      if (out) { await to('town'); await p.waitForTimeout(200); await p.screenshot({ path: path.join(out, `m${r + 1}-town.png`) }); await to('home'); await p.waitForTimeout(300); await p.screenshot({ path: path.join(out, `m${r + 1}-home.png`) }); }
    } catch (e) { note(r, '멈춤: ' + e.message.split('\n')[0]); }
    await c.close(); console.log(rows[rows.length - 1]);
  }
  // 깨진 저장, 빈 저장, 저장소를 못 쓰는 경우, 화면을 내렸다 올린 경우
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR' }), p = await c.newPage(); p.on('pageerror', (e) => note('깨진 저장', e.message)); await c.route(/openfreemap/, (x) => x.fulfill({ contentType: 'application/json', body: style }));
  const J = JSON.stringify, D = { breed: 'corgi', coat: 0, name: '보리' }, O = { at: 1 };
  for (const v of ['', '{', 'null', '[]', '12', '{"v":1}', J({ v: 1, ok: O, dog: D, walks: 'x', gear: null, spots: [], on: 5, set: null, stat: null, quest: 3, season: { i: 1 }, party: 1, order: { 0: [1] } }), J({ v: 1, ok: O, dog: { breed: 'zzz' } }), J({ v: 1, ok: O, dog: { ...D, coat: 9 }, xp: null, snack: -5, walks: [null, { id: 'a' }, { id: 'b', at: 1, m: 300, moving: 1, active: 1 }], lang: 'xx', on: { hat: 'g0' }, hidden: [1, ['a']], spots: { bad: {}, '37:1:1': { p: 20 } } })]) {
    for (const live of [null, '{', J({ id: 1 }), J({ id: 'z', mode: 'town', at: Date.now() - 1e5, auto: true, samples: [[1, 2], ['a', 1, 1, 1]], events: [] })]) {
      await p.goto(URL0); await p.evaluate(([a, l]) => { localStorage.clear(); localStorage.setItem('kkosoonvillage.save.v1', a); if (l) localStorage.setItem('kkosoonvillage.walk.v1', l); }, [v, live]); await p.reload(); await p.waitForTimeout(60); if (await p.locator('.dlg').count()) { await p.locator('.dlg [data-a=no]').click(); await p.waitForTimeout(60); }
      for (const h of PAGES) { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(5); } if (!(await p.evaluate(() => document.querySelector('#app').innerText.trim()))) note('깨진 저장', '빈 화면 ' + v.slice(0, 40));
    }
  }
  const c2 = await b.newContext({ locale: 'ko-KR' }), q = await c2.newPage(); q.on('pageerror', (e) => note('저장 불가', e.message)); await c2.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('막힘'); } }); }); await q.goto(URL0); await q.waitForTimeout(200); if (!(await q.locator('[data-a=begin]').count())) note('저장 불가', '빈 화면');
  console.log(found.size ? '찾은 것:' : '찾은 것 없음'); for (const [k, r] of found) console.log(' -', k, '(번호', [...new Set(r)].map((x) => Number.isInteger(x) ? x + 1 : x).join(','), ')'); await b.close(); process.exit(found.size ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
