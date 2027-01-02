/* 시험용 가짜 GPS와 시계. 게임에는 들어가지 않아요 */
const fake = () => {
  let off = 0; const D0 = Date, real = D0.now.bind(D0);
  class D1 extends D0 { constructor(...a) { a.length ? super(...a) : super(real() + off); } static now() { return real() + off; } }
  const keepOff = () => sessionStorage.setItem('__off', off); off = +(sessionStorage.getItem('__off') || 0); window.Date = D1;
  let cb = null, deny = false; const at = { lat: 37.5301, lon: 127.0502 }; try { Object.assign(at, JSON.parse(sessionStorage.getItem('__at'))); } catch {}
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647 - .5;
  const pos = (n = 0) => ({ timestamp: D1.now(), coords: { latitude: at.lat + rnd() * n / 111195, longitude: at.lon + rnd() * n / 88000, accuracy: 6 } });
  let motion = 'granted'; window.DeviceMotionEvent = class extends Event { static async requestPermission() { return motion; } };
  window.__said = []; window.__buzz = 0;
  const geo = { getCurrentPosition: (ok, no) => setTimeout(() => deny ? no({ code: 1 }) : ok(pos()), 20), watchPosition: (ok) => { cb = ok; return 1; }, clearWatch: () => { cb = null; } };
  Object.defineProperty(navigator, 'geolocation', { value: geo }); Object.defineProperty(navigator, 'vibrate', { value: () => { window.__buzz++; return true; } });
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'ko-KR', localService: true }, { lang: 'en-US', localService: false }], speak: (u) => window.__said.push(u.text) } }); window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  window.__t = { deny: (x) => { deny = x; }, motion: (x) => { motion = x; }, skip: (ms) => { off += ms; keepOff(); }, set: (iso) => { off = new D0(iso).getTime() - real(); keepOff(); },
    jump: (m) => { at.lat += m / 111195; cb?.(pos()); },
    walk: async (sec, mps, dir = 90, slow = 0) => { for (let i = 0; i < sec; i++) { off += 1000; at.lat += Math.cos(dir * Math.PI / 180) * mps / 111195; at.lon += Math.sin(dir * Math.PI / 180) * mps / (111195 * Math.cos(at.lat * Math.PI / 180)); cb?.(pos(2)); if (slow && i % slow === 0) await new Promise((r) => setTimeout(r, 1050)); } keepOff(); sessionStorage.setItem('__at', JSON.stringify(at)); } };
};
const style = JSON.stringify({ version: 8, sources: {}, layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#fff' } }] });
module.exports = { fake, style };
