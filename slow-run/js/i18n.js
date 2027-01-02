import { STR } from './core/strings.js';
export const LANGS = [['ko', '한국어'], ['en', 'English'], ['ja', '日本語'], ['zh-Hans', '简体中文'], ['zh-Hant', '繁體中文']];
export function guess(list = navigator.languages ?? [navigator.language ?? 'ko']) {
  for (const x of list) { const l = x.toLowerCase(); if (l.startsWith('zh')) return /tw|hk|mo|hant/.test(l) ? 'zh-Hant' : 'zh-Hans'; const k = ['ko', 'en', 'ja'].find((y) => l.startsWith(y)); if (k) return k; }
  return 'en';
}
let now = 'ko';
export const lang = () => now;
export function setLang(l) { now = STR[l] ? l : 'en'; document.documentElement.lang = now; document.title = t('app'); }
export const t = (k, v = {}) => { const s = STR[now][k] ?? STR.ko[k]; if (s === undefined) { console.error('없는 글', k); return k; } return s.replace(/\{(\w+)\}/g, (_, x) => v[x] ?? ''); };
export const day = (d) => new Intl.DateTimeFormat(now, { month: 'long', day: 'numeric', weekday: 'short' }).format(typeof d === 'string' ? new Date(`${d}T12:00`) : new Date(d));
export const clock = (d) => new Intl.DateTimeFormat(now, { hour: 'numeric', minute: '2-digit' }).format(new Date(d));
export const num = (n) => new Intl.NumberFormat(now).format(n);
export const km = (m) => (m / 1000).toFixed(m < 10_000 ? 2 : 1);
export const span = (ms) => { const m = Math.floor(ms / 60_000); return m >= 60 ? t('hm', { h: Math.floor(m / 60), m: m % 60 }) : t('mins', { n: m }); };
export const mmss = (ms) => `${Math.floor(ms / 60_000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
