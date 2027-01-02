// 이 기기 안에만 저장한다(IndexedDB). 바깥으로 보내는 코드는 없다.
import { emptyGarden } from './core/garden.js';
const NAME = 'petalpace-garden'; // 같은 주소에 올린 다른 게임과 겹치지 않는 이름
let db = null; export let canSave = true;
const open = () => new Promise((ok, no) => { const r = indexedDB.open(NAME, 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked')); });
const run = (mode, fn) => new Promise((ok, no) => { if (!db) return ok(undefined); const tx = db.transaction('kv', mode), q = fn(tx.objectStore('kv')); tx.oncomplete = () => ok(q?.result); tx.onerror = tx.onabort = () => no(tx.error); });
const put = (k, v) => run('readwrite', (s) => s.put(v, k)).catch(() => { canSave = false; });
const drop = (k) => run('readwrite', (s) => s.delete(k)).catch(() => {});
const get = (k) => run('readonly', (s) => s.get(k));
const BASE = { lang: null, consent: null, seenHow: false, set: { sound: true, haptic: true, voice: false, auto: true }, hidden: [] };
export const S = { app: structuredClone(BASE), garden: emptyGarden(), walks: [], active: null };
export async function load() {
  try { db = await open(); } catch { canSave = false; return; }
  const [app, garden, walks, active] = await Promise.all(['app', 'garden', 'walks', 'active'].map(get));
  if (app) S.app = { ...S.app, ...app, set: { ...S.app.set, ...app.set } };
  if (garden) S.garden = { ...S.garden, ...garden }; if (walks) S.walks = walks; if (active) S.active = active;
}
export const saveApp = (p = {}) => { Object.assign(S.app, p); return put('app', S.app); };
export const saveGarden = (g) => { S.garden = g; return put('garden', g); };
/** 산책 하나: 숫자는 walks 에, 걸은 길은 따로 적어서 목록이 길어져도 빠르다 */
export async function addWalk(w, route) { S.walks = [w, ...S.walks]; await put(`route:${w.id}`, route); await put('walks', S.walks); }
export const routeOf = async (id) => (await get(`route:${id}`).catch(() => null)) ?? [];
export async function removeWalk(id) { S.walks = S.walks.filter((w) => w.id !== id); await drop(`route:${id}`); await put('walks', S.walks); }
// 걷는 중인 기록. GPS 원본은 마치면 바로 지운다
export const saveActive = (a) => { S.active = a; return put('active', a); };
export const addChunk = (id, n, pts) => put(`raw:${id}:${String(n).padStart(6, '0')}`, pts);
export const rawOf = async (id) => ((await run('readonly', (s) => s.getAll(IDBKeyRange.bound(`raw:${id}:`, `raw:${id}:~`))).catch(() => [])) ?? []).flat();
export async function clearActive() { const a = S.active; S.active = null; if (a) await run('readwrite', (s) => { s.delete('active'); return s.delete(IDBKeyRange.bound(`raw:${a.id}:`, `raw:${a.id}:~`)); }).catch(() => {}); }
export async function wipe() { await run('readwrite', (s) => s.clear()).catch(() => {}); Object.assign(S, { app: { ...structuredClone(BASE), lang: S.app.lang }, garden: emptyGarden(), walks: [], active: null }); }
export async function exportAll() {
  const routes = {}; for (const w of S.walks) routes[w.id] = await routeOf(w.id);
  return { app: 'petalpace', version: 1, exportedAt: new Date().toISOString(), settings: S.app, garden: S.garden, walks: S.walks.map((w) => ({ ...w, route: routes[w.id] })) };
}
