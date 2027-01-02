/* SAUCER STREET 저장소: 버전이 붙은 게임 파일과 지도 조각은 휴대폰에 저장, 첫 페이지는 항상 새것을 먼저 확인 */
const C='saucerstreet-1',MAPC='saucerstreet-map-1';
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const first=async(n,q)=>{const c=await caches.open(n),h=await c.match(q);if(h)return h;const r=await fetch(q);if(r.ok)c.put(q,r.clone()).catch(()=>{});return r};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
  if(u.origin===location.origin){if(q.mode==='navigate')return e.respondWith((async()=>{const c=await caches.open(C);try{const r=await Promise.race([fetch(q),new Promise((_,n)=>setTimeout(n,4000))]);if(r.ok)c.put(u.origin+u.pathname,r.clone()).catch(()=>{});return r}catch(x){return await c.match(u.origin+u.pathname)||fetch(q)}})());if(u.searchParams.has('v'))e.respondWith(first(C,q));return}
  if(u.host==='tiles.openfreemap.org'&&/\.pbf$/.test(u.pathname)||/^fonts\./.test(u.host))e.respondWith(first(MAPC,q))});
/* 새 버전이 열리면 옛 버전 파일을 지움 */
self.addEventListener('message',e=>{const v=e.data&&e.data.v2,a=e.data&&e.data.a;if(!v)return;e.waitUntil((async()=>{const c=await caches.open(C);for(const q of await c.keys()){const u=new URL(q.url),p=u.searchParams.get('v');if(p&&p.length>5&&'?v='+p!==v&&'?v='+p!==a)c.delete(q)}const m=await caches.open(MAPC),k=await m.keys();for(const q of k.slice(0,max0(k.length-260)))m.delete(q)})())});const max0=n=>n>0?n:0;
