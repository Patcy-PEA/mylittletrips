/* ติดตั้งลงหน้าจอ: ปุ่มเดียวใช้ได้ทุกเครื่อง เครื่องที่สั่งติดตั้งจากเว็บได้จะขึ้นหน้าต่างให้เลย เครื่องอื่นบอกวิธีทีละขั้น */
let askInstall = null, insFor = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); askInstall = e; localStorage.removeItem(INS); }); // เบราว์เซอร์ถามติดตั้ง = ยังไม่ได้ติดตั้ง
addEventListener('appinstalled', () => { askInstall = null; markIns(); document.querySelector('.ins-card')?.remove(); if (S && route().name === 'install') render(true); toast('ติดตั้งแล้ว ไอคอนอยู่บนหน้าจอ'); });
const isApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const INS = 'little-trip-installed', markIns = () => localStorage.setItem(INS, '1');
if (isApp()) markIns();
const APPLE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const myKind = () => APPLE ? 'ios' : /Android/.test(navigator.userAgent) ? 'android' : 'pc';
const inChat = () => /\bLine\/|FBAN|FBAV|Instagram/i.test(navigator.userAgent); // เบราว์เซอร์ในแอปแชตติดตั้งไม่ได้
const chatWarn = () => inChat() ? '<p class="ins-warn">ตอนนี้เปิดอยู่ในแอปแชต ติดตั้งจากตรงนี้ไม่ได้ เปิดเมนูแล้วเลือกเปิดในเบราว์เซอร์ก่อน</p>' : '';
const HOWTO = {
  ios: ['iPhone', [['share', 'เปิดเว็บนี้ใน Safari แล้วแตะปุ่มแชร์', 'ถ้าไม่เห็น แตะจุดสามจุดข้างช่องที่อยู่เว็บก่อน'], ['plus', 'เลื่อนลง เลือก “เพิ่มไปยังหน้าจอโฮม”', ''], ['check', 'แตะ “เพิ่ม”', 'ไอคอนจะไปอยู่บนหน้าจอโฮม']]],
  android: ['Android', [['download', 'เปิดเว็บนี้ใน Chrome แล้วกดปุ่มติดตั้งแอป', ''], ['plus', 'ถ้าไม่มีหน้าต่างขึ้นมา แตะจุดสามจุดมุมขวาบน', 'เลือก “ติดตั้งแอป” หรือ “เพิ่มลงในหน้าจอหลัก”'], ['check', 'แตะ “ติดตั้ง”', 'ไอคอนจะไปอยู่บนหน้าจอหลัก']]],
  pc: ['คอมพิวเตอร์', [['download', 'Chrome หรือ Edge: กดปุ่มติดตั้งแอป', 'หรือกดไอคอนติดตั้งท้ายช่องที่อยู่เว็บ'], ['home', 'Safari บน Mac: เมนู “ไฟล์” แล้วเลือก “เพิ่มไปยัง Dock”', ''], ['check', 'เปิดจากไอคอนได้เลย', 'หน้าต่างจะไม่มีแถบเบราว์เซอร์']]],
};
const howto = k => `<ol class="howto">${HOWTO[k][1].map(([i, t, s]) => `<li><i>${ic(i, 24)}</i><div><b>${t}</b>${s ? `<span>${s}</span>` : ''}</div></li>`).join('')}</ol>`;
const appIcon = (n = 192) => `icons/icon-${n}.png?v=3`;
/** จอมือถือจำลอง ไอคอนของเราเด้งอยู่กลางจอ */
function homeScreen() {
  const near = ['g47', 'c31', 'j4', 'b28', 'g46', 'j74', 'b24', 'h26'].map(k => `<span class="app"><i><img src="${Pixel.propUrl(k, 34)}" alt=""></i></span>`);
  near.splice(4, 0, `<span class="app mine"><i><img src="${appIcon()}" alt=""></i><b>My little trips</b></span>`);
  return `<div class="handset" role="img" aria-label="ไอคอน My little trips บนหน้าจอมือถือ"><div class="hs-top"><b>9:41</b>${pix('heart', 16)}</div><div class="apps">${near.join('')}</div></div>`;
}
VIEWS.install = () => {
  const k = insFor || myKind(), on = isApp();
  return { title: 'ติดตั้งแอป', back: '#/profile', html: `<section class="install">${homeScreen()}<div class="ins-t"><h1><span class="nb">พา My little trips</span> <span class="nb">ไปอยู่บนหน้าจอ</span></h1>
    <p>${on ? 'เครื่องนี้ติดตั้งแล้ว เปิดจากไอคอนบนหน้าจอได้เลย' : 'แตะไอคอนแล้วเข้าทริปได้เลย เปิดเต็มจอ ไม่ต้องหาลิงก์ ใช้ฟรี ไม่ต้องล็อกอิน'}</p>
    ${on ? link('ไปดูทริปของฉัน', '#/trips', { icon: 'suitcase' }) : btn('ติดตั้งแอป', 'install', { icon: 'download', kind: 'soft' })}
    ${chatWarn()}</div></section>
    ${on ? '' : section('วิธีติดตั้ง', `<div class="chips" role="group" aria-label="เลือกเครื่อง">${Object.entries(HOWTO).map(([x, [n]]) => chip(n, x === k, 'insFor', { k: x })).join('')}</div>${howto(k)}`)}
    ${section('รู้ไว้ก่อนจดทริป', `<ul class="paper-card ins-note"><li><b>บันทึกให้เอง</b> แต่เก็บในเครื่องนี้เท่านั้น ย้ายเครื่องได้ด้วยไฟล์จากปุ่ม “สำรองข้อมูล” ในหน้า Profile</li>${k === 'ios' ? '<li><b>บน iPhone ติดตั้งก่อนเริ่มจด</b> แอปบนหน้าจอโฮมเก็บข้อมูลแยกจาก Safari แล้วเปิดจากไอคอนตอนมีเน็ตหนึ่งครั้งก่อนออกเดินทาง</li>' : ''}<li><b>ล้างข้อมูลเบราว์เซอร์หรือลบแอป</b> ทริปที่จดไว้อาจหายไปด้วย</li><li><b>ไม่มีเน็ตก็เปิดได้</b> เปิดตอนมีเน็ตครั้งแรกจนขึ้นว่า “พร้อมใช้แบบออฟไลน์แล้ว” จากนั้นดูและแก้ทริปได้ทุกที่ ส่วนแผนที่ ค้นหาร้านใหม่ และรูปที่ยังไม่เคยเปิดต้องใช้เน็ต</li></ul>`)}` };
};
ACT.insFor = el => { insFor = el.dataset.k; render(true); };
ACT.install = async () => {
  if (askInstall) { const e = askInstall; askInstall = null; try { await e.prompt(); return; } catch { /* เบราว์เซอร์ไม่ยอมขึ้นหน้าต่าง บอกวิธีแทน */ } }
  const k = myKind(); sheet(`ติดตั้งบน ${HOWTO[k][0]}`, `${chatWarn()}${howto(k)}${k === 'ios' ? '<p>ถ้าจดทริปใน Safari ไว้แล้ว กด “สำรองข้อมูล” ในหน้า Profile ก่อน แล้วค่อยเอาไฟล์ไปใส่ในแอปที่ติดตั้ง</p>' : ''}<a class="more" href="#/install">รู้ไว้ก่อนจดทริป</a><div class="sheet-foot">${btn('เข้าใจแล้ว', 'closeSheet')}</div>`);
};
/** การ์ดชวนติดตั้ง หายไปเมื่อเปิดจากไอคอนแล้ว */
const installCard = () => isApp() || localStorage.getItem(INS) ? '' : `<section class="paper-card ins-card"><img src="${appIcon()}" width="84" height="84" alt=""><div><h2>เก็บไว้บนหน้าจอ</h2><p>แตะไอคอนเดียว เข้าทริปได้เลย ไม่มีเน็ตก็เปิดได้</p></div>${btn('ติดตั้งแอป', 'install', { icon: 'download', kind: 'soft' })}</section>`;
