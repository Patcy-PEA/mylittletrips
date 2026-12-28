/* router เมนู และตัวรับ event */
const go = h => { if (location.hash === h) render(); else location.hash = h; };
const NAV = [['home', 'Home', 'home'], ['explore', 'Explore', 'compass'], ['trips', 'My Trips', 'suitcase'], ['memories', 'Memories', 'heart'], ['profile', 'Profile', 'user']];
const TOP = [['home', 'Home'], ['explore', 'Explore'], ['food', 'Food & Cafe'], ['photo', 'Photo spots'], ['trips', 'My Trips'], ['memories', 'Memories'], ['play', 'Play']];
const PARENT = { eats: 'home', place: 'explore', trip: 'trips', scene: 'trips', plan: 'trips', join: 'trips', polaroid: 'memories', diary: 'memories', album: 'memories', design: 'profile', install: 'profile', dress: 'play', gmaps: 'explore' };
function route() {
  const [p, q = ''] = location.hash.replace(/^#\/?/, '').split('?'), [name = 'home', ...a] = p.split('/').filter(Boolean);
  return { name, a, q: Object.fromEntries(new URLSearchParams(q)) };
}
function chrome(name = route().name) {
  const top = PARENT[name] || name, bot = { food: 'explore', photo: 'explore', play: 'profile' }[top] || top, cur = (k, n) => k === n ? ' aria-current="page"' : '';
  $('#top').innerHTML = `<div class="top-in"><button type="button" class="ibtn back" data-act="back" aria-label="ย้อนกลับ">${ic('left', 22)}</button><a class="logo" href="#/home" aria-label="My little trips หน้าแรก"><img src="${SPR.j4}" alt=""><span>My little trips</span><img class="lh" src="${SPR.g12}" alt=""></a><nav aria-label="เมนูหลัก">${TOP.map(([k, l]) => `<a href="#/${k}"${cur(k, top)}>${l}</a>`).join('')}</nav><a class="btn newtrip" href="#/plan">${ic('plus', 18)}<span>สร้างทริป</span></a><a class="me" href="#/profile" aria-label="โปรไฟล์"${cur('profile', top)}><img src="${Pixel.faceUrl(S.user.char)}" alt=""></a></div>`;
  $('#bottom').innerHTML = NAV.map(([k, l, i]) => `<a href="#/${k}"${cur(k, bot)}>${ic(i, 24)}<span>${l}</span></a>`).join('');
}
let backTo, started;
function render(keep = false) {
  const { name, a, q } = route(), y = scrollY; clearMaps(); clearTimeout(paintT); stage = null;
  if (!keep) closeSheet();
  let v;
  try { v = !Object.hasOwn(VIEWS, name) ? notFound() : name === 'trip' ? VIEWS.trip(a[0], q, a[1], +a[2]) : VIEWS[name](a[0], q); }
  catch (e) { console.error(e); v = { title: 'เปิดหน้านี้ไม่ได้', html: empty('suitcase', 'เปิดหน้านี้ไม่ได้', 'ข้อมูลบางส่วนอาจเสียหาย กลับหน้าแรกแล้วลองอีกครั้ง', link('กลับหน้าแรก', '#/home')) }; }
  document.title = `${v.title} | My little trips`; backTo = v.back; document.body.dataset.view = name; document.body.classList.toggle('has-back', !!v.back);
  chrome(name); $('#main').innerHTML = v.html; v.mount?.(); showPics($('#main')); enliven(name, a[0]);
  // แท็บหรือชิปที่เลือกอยู่ต้องเห็นเสมอ แม้แถบยาวเกินจอ
  $$('.tabs, .dstrip, .chips.scroll').forEach(b => { const c = $('[aria-current], [aria-pressed=true]', b); if (c) b.scrollLeft = c.offsetLeft - b.offsetLeft - (b.clientWidth - c.offsetWidth) / 2; });
  scrollTo({ top: keep ? y : 0, behavior: 'instant' }); if (!keep && started) $('#main').focus({ preventScroll: true }); started = true;
}
/* หน้าที่เข้าได้จากหลายทาง: ปุ่มย้อนกลับพากลับหน้าที่มาจริง ตรงตำแหน่งเดิม ถ้าเปิดลิงก์ตรงมาใช้หน้าแม่แทน */
const HOP = ['place', 'photo', 'food', 'gmaps', 'eats', 'dress', 'play', 'install'];
const hist = { i: 0, y: {}, back: false };
if (history.state?.i == null) history.replaceState({ i: 0 }, ''); hist.i = history.state.i;
addEventListener('scroll', () => { if (history.state?.i === hist.i) hist.y[hist.i] = scrollY; }, { passive: true });
function moved() {
  const i = history.state?.i; hist.back = i != null && i < hist.i;
  if (i == null) { history.replaceState({ i: ++hist.i }, ''); delete hist.y[hist.i]; } else hist.i = i;
  const y = hist.y[hist.i]; render(); if (hist.back && y) scrollTo({ top: y, behavior: 'instant' }); hist.back = false;
}
ACT.back = () => HOP.includes(route().name) && hist.i > 0 ? history.back() : go(backTo || '#/home');
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el && ACT[el.dataset.act]) { e.preventDefault(); ACT[el.dataset.act](el); }
  else if (e.target === dlg() && !dlg().classList.contains('making')) closeSheet();
});
document.addEventListener('submit', e => { const f = e.target.closest('[data-submit]'); if (f) { e.preventDefault(); SUBMIT[f.dataset.submit](f); } });
// รูปถ่ายที่โหลดไม่ได้ใช้ฉากพิกเซลแทน
document.addEventListener('load', e => e.target.classList?.contains('ph') && e.target.classList.add('in'), true);
document.addEventListener('error', e => { const i = e.target; if (i.classList?.contains('ph') && !i.dataset.bad) { i.dataset.bad = 1; i.src = Pixel.scene(i.dataset.scene, [S.user.char]); } }, true);
const net = () => { $('#offline').hidden = navigator.onLine; };
addEventListener('online', net); addEventListener('offline', net); addEventListener('hashchange', () => S && moved());
Pixel.ready().then(() => { load(); navigator.storage?.persist?.().catch(() => {}); /* ขอเบราว์เซอร์อย่าล้างข้อมูลเองตอนเครื่องเต็ม */ net(); render(); tidyPics().catch(() => {}); });
/* เปิดได้ตอนไม่มีเน็ต: เก็บแอปลงเครื่อง ในเครื่องพัฒนาไม่เปิดใช้ จะได้เห็นไฟล์ที่แก้ทันที (เติม ?sw เพื่อทดสอบ) */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || /[?&]sw\b/.test(location.search))) addEventListener('load', () => {
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => {
    if (localStorage.getItem('little-trip-off')) return; localStorage.setItem('little-trip-off', '1'); toast('พร้อมใช้แบบออฟไลน์แล้ว');
  }).catch(() => {});
});
