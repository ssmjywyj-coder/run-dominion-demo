// 이 기기 안에만 저장한다(IndexedDB). 바깥으로 보내는 코드는 없다.
import { emptyGarden, mend, mendWalks } from './core/garden.js';
const NAME = 'petalpace-garden'; // 같은 주소에 올린 다른 게임과 겹치지 않는 이름
let db = null; export let canSave = true;
let onFail = null; export const onSaveFail = (f) => { onFail = f; };
const failed = () => { if (canSave) { canSave = false; onFail?.(); } };
const open = () => new Promise((ok, no) => { const r = indexedDB.open(NAME, 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => { r.result.onclose = () => { db = null; }; ok(r.result); }; r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked')); });
const once = (mode, fn) => new Promise((ok, no) => { const tx = db.transaction('kv', mode), q = fn(tx.objectStore('kv')); tx.oncomplete = () => ok(q?.result); tx.onerror = tx.onabort = () => no(tx.error); });
/** 오래 뒤에 있다 돌아오면 저장소 연결이 끊길 수 있어서 한 번 다시 연다 */
const run = async (mode, fn) => { if (!db) db = await open(); try { return await once(mode, fn); } catch (e) { if (e?.name !== 'InvalidStateError') throw e; db = await open(); return once(mode, fn); } };
const put = (k, v) => run('readwrite', (s) => s.put(v, k)).catch(failed);
const get = (k) => run('readonly', (s) => s.get(k)).catch(() => undefined);
const BASE = { lang: null, consent: null, seenHow: false, set: { sound: true, haptic: true, voice: true, auto: true, pace: 480 }, hidden: [] };
export const S = { app: structuredClone(BASE), garden: emptyGarden(), walks: [], active: null };
export async function load() {
  try { db = await open(); } catch { canSave = false; return; }
  const [app, garden, walks, active] = await Promise.all(['app', 'garden', 'walks', 'active'].map(get));
  if (app && typeof app === 'object') S.app = { ...S.app, ...app, set: { ...S.app.set, ...app.set }, hidden: Array.isArray(app.hidden) ? app.hidden.filter(Array.isArray) : [] }; if (![420, 480, 540].includes(S.app.set.pace)) S.app.set.pace = 480;
  S.garden = mend(garden); S.walks = mendWalks(walks); if (active && typeof active.id === 'string' && Number.isFinite(active.startedAt) && Array.isArray(active.events)) S.active = active;
}
export const saveApp = (p = {}) => { Object.assign(S.app, p); return put('app', S.app); };
export const saveGarden = (g) => { S.garden = g; return put('garden', g); };
/** 산책 하나: 숫자는 walks 에, 걸은 길은 따로 적어서 목록이 길어져도 빠르다 */
const rawRange = (id) => IDBKeyRange.bound(`raw:${id}:`, `raw:${id}:~`);
/** 정원·산책·길을 적고 걷던 기록(GPS 원본)을 지우는 일을 한 번에 한다. 도중에 꺼져도 두 번 심기지 않는다 */
export async function saveWalk(garden, w, route) {
  const walks = [w, ...S.walks.filter((x) => x.id !== w.id)], id = S.active?.id;
  Object.assign(S, { garden, walks }); fresh.set(w.id, route);
  try { await run('readwrite', (s) => { s.put(garden, 'garden'); s.put(walks, 'walks'); s.put(route, `route:${w.id}`); if (id) s.delete(rawRange(id)); return s.delete('active'); }); S.active = null; } catch { S.active = null; failed(); }
}
const fresh = new Map(); // 저장이 안 되는 브라우저에서도 이번에 걸은 길은 보이게
export const saveWalks = (walks) => { S.walks = walks; return put('walks', walks); };
export const routeOf = async (id) => { const r = (await get(`route:${id}`)) ?? fresh.get(id); return Array.isArray(r) ? r.filter((p) => Number.isFinite(p?.[0]) && Number.isFinite(p?.[1])) : []; };
export async function removeWalk(id) { const walks = S.walks.filter((w) => w.id !== id); await run('readwrite', (s) => { s.delete(`route:${id}`); return s.put(walks, 'walks'); }); S.walks = walks; fresh.delete(id); }
// 걷는 중인 기록. GPS 원본은 마치면 바로 지운다
export const saveActive = (a) => { S.active = a; return put('active', a); };
export const addChunk = (id, n, pts) => put(`raw:${id}:${String(n).padStart(6, '0')}`, pts);
export const rawOf = async (id) => ((await run('readonly', (s) => s.getAll(rawRange(id))).catch(() => [])) ?? []).flat().filter((p) => Number.isFinite(p?.t));
export async function wipe() { if (canSave) await run('readwrite', (s) => s.clear()); fresh.clear(); Object.assign(S, { app: { ...structuredClone(BASE), lang: S.app.lang }, garden: emptyGarden(), walks: [], active: null }); }
export async function exportAll() {
  const routes = {}; for (const w of S.walks) routes[w.id] = await routeOf(w.id);
  return { app: 'petalpace', version: 1, exportedAt: new Date().toISOString(), settings: S.app, garden: S.garden, walks: S.walks.map((w) => ({ ...w, route: routes[w.id] })) };
}
