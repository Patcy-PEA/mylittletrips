/* ตรวจทุกหน้า: วางใน console ของหน้าเว็บ หรือโหลดด้วย <script> แล้วเรียก await sweep() */
window.errs = [];
addEventListener('error', e => e.message && errs.push(`${location.hash} ${e.message}`));
addEventListener('unhandledrejection', e => errs.push(`${location.hash} rejection: ${e.reason}`));
const consoleError = console.error;
console.error = (...a) => { errs.push(`${location.hash} ${a.map(x => x?.stack || x).join(' ').slice(0, 300)}`); consoleError(...a); };
const ROUTES = ['home', 'eats', 'play/tap', 'explore', 'explore?view=map', 'place/moon-butter', 'place/gyeongbok', 'food', 'food/seoul', 'photo', 'photo/gyeongbok', 'gmaps', 'trips', 'plan', 'plan/seoul-trip', 'trip/seoul-trip', 'trip/seoul-trip/day/1', 'trip/seoul-trip/moments', 'trip/cm-trip/moments', 'trip/seoul-trip/places', 'trip/seoul-trip/budget', 'trip/seoul-trip/check', 'trip/seoul-trip/people', 'trip/seoul-trip/sos', 'trip/cm-trip', 'polaroid', 'memories', 'memories?tab=polas', 'memories?tab=albums','diary/cm-page', 'play', 'play/catch', 'play/match', 'play/crush', 'dress', 'profile', 'install', 'design'];
window.sweep = async () => {
  const bad = [];
  if (!window.demo) await new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'test/demo.js'; e.onload = ok; e.onerror = no; document.head.append(e); });
  if (!S.trips.length) demo();
  for (const r of ROUTES) {
    location.hash = '#/' + r; await new Promise(z => setTimeout(z, 420));
    const W = document.documentElement.clientWidth, main = document.querySelector('#main');
    if (/ไม่เจอหน้านี้|เปิดหน้านี้ไม่ได้/.test(document.title)) bad.push(`${r}: หน้าไม่เปิด`);
    const wide = [...document.querySelectorAll('#main *, #top *')].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.right > W + 4 && !e.closest('.rail,.scroll,.tabs,.dstrip,.leaflet-container,.vh'); }).slice(0, 3).map(e => e.className?.baseVal ?? (e.className || e.tagName));
    if (wide.length) bad.push(`${r}: ล้นจอ ${wide.join(' | ')}`);
    const odd = /undefined|NaN|\[object|null/.exec(main.innerText); if (odd) bad.push(`${r}: พบคำว่า ${odd[0]}`);
    if (document.querySelector('path[d=undefined]')) bad.push(`${r}: ไอคอนหาย`);
    const dead = [...main.querySelectorAll('img')].filter(i => i.complete && !i.naturalWidth && i.src).length; if (dead) bad.push(`${r}: รูปเสีย ${dead}`);
  }
  return { checked: ROUTES.length, bad, errs };
};
