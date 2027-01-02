// 앱 아이콘 만들기: node tools/icons.mjs (playwright 필요)
import { createRequire } from 'node:module'; import { iconArt } from '../js/core/flora.js';
const { chromium } = createRequire('/')('playwright'); const b = await chromium.launch(), p = await b.newPage();
for (const s of [180, 192, 512, 1024]) { await p.setViewportSize({ width: s, height: s }); await p.setContent(`<style>*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 100 100">${iconArt()}</svg>`); await p.screenshot({ path: new URL(`../img/icon-${s}.png`, import.meta.url).pathname }); }
await b.close();
