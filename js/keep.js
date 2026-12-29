/* เก็บไว้: แผนทริปเป็นรูป และสำรองข้อมูลทั้งหมดเป็นไฟล์ */
/** มือถือเปิดหน้าต่างแชร์ (มีคำสั่งบันทึกรูป/บันทึกไฟล์) เครื่องอื่นดาวน์โหลด ต้องเรียกตรงจากการกดปุ่ม */
async function saveFile(f, done) {
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
  }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(f), download: f.name }); a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast(done); return true;
}

// ---------- ปุ่มบันทึกกับปุ่มแชร์แยกกัน ----------
const pngFile = async (c, name) => new File([await new Promise(r => c.toBlob(r, 'image/png'))], name, { type: 'image/png' });
/** โพลารอยด์ตัดชิดขอบกระดาษ ไม่มีพื้นรองหรือเงา อุดจุดใสด้วยสีกระดาษ (พื้นใสกลายเป็นสีดำใน IG) */
function tight(c) {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let l = c.width, t = c.height, r = 0, b = 0;
  for (let y = 0, i = 3; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) if (d[i] > 200) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
  const o = newCanvas(r - l + 1, b - t + 1), g = o.getContext('2d'); g.drawImage(c, -l, -t);
  const [R, G, B] = g.getImageData(o.width >> 1, Math.min(8, o.height - 1), 1, 1).data; // สีกระดาษ
  g.globalCompositeOperation = 'destination-over'; g.fillStyle = `rgb(${R},${G},${B})`; g.fillRect(0, 0, o.width, o.height);
  return edged(o);
}
/** เล็มขอบที่เหลื่อมออก ชิดขอบไม่มีพื้นรอง ใส่เงาดำอ่อนที่ริมกระดาษ (ด้านล่างเข้มกว่านิด) */
function edged(c) {
  const W = c.width, k = Math.round(W * .008), w = W - k * 2, h = c.height - k * 2, o = newCanvas(w, h), g = o.getContext('2d');
  g.drawImage(c, -k, -k);
  g.shadowColor = 'rgba(0,0,0,.06)'; g.shadowBlur = W * .025; g.shadowOffsetY = -W * .006;
  g.beginPath(); g.rect(-W, -W, w + W * 2, h + W * 2); g.rect(0, 0, w, h); g.fill('evenodd'); // กรอบนอกรูป เงาจึงตกเข้าด้านใน
  return o;
}
function downloadFile(f, done = 'บันทึกรูปลงเครื่องแล้ว') {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(f), download: f.name }); a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast(done);
}
async function shareFile(f) {
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  downloadFile(f, 'เครื่องนี้แชร์ตรงไม่ได้ บันทึกรูปให้แทน');
}

// เครื่องที่ส่งไฟล์ไปแอปอื่นไม่ได้ ซ่อนปุ่มแชร์ เหลือปุ่มบันทึกอย่างเดียว
if (!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] })) document.documentElement.classList.add('noshare');

// ---------- แผนทริปเป็นรูป ----------
/** รูปแนวตั้งกว้าง 1080: ฉากกับตัวละครด้านบน แล้วไล่ทีละวัน */
async function tripPic(t) {
  await Promise.all(['700 60px "Chakra Petch"', '600 36px "Chakra Petch"', '500 30px "Chakra Petch"', '400 44px "Jersey 10"'].map(f => document.fonts.load(f, 'กa1').catch(() => {})));
  const W = 1080, M = 60, F = '"Chakra Petch", sans-serif', top = await loadImg(Pixel.scene(t.city === 'seoul' ? 'bench' : stampScene(t.city), chars(t)));
  const m = newCanvas(10, 10).getContext('2d'), lines = (font, s, w) => { m.font = font; return wrapText(m, s, w); };
  const days = t.days.map((d, i) => {
    const date = addDays(t.start, i), rows = [...t.bookings.filter(b => b.date === date).map(b => [b.time, b.title, true]), ...schedule(t, d).map(e => [clock(e.time), e.p?.name || e.it.title || '', false, e.it.note || (/^https:/i.test(e.it.loc || '') ? '' : e.it.loc) || e.p?.addr || ''])].sort((a, b) => a[0].localeCompare(b[0]))
      .map(([at, name, book, info]) => ({ at, book, name: lines(`600 34px ${F}`, name, W - M * 2 - 220), info: info ? lines(`500 28px ${F}`, info, W - M * 2 - 220) : [] }));
    const head = lines(`700 40px ${F}`, d.title || 'ยังไม่ตั้งชื่อวัน', W - M * 2 - 72);
    return { date, i, head, rows, h: 100 + head.length * 52 + (rows.length ? rows.reduce((s, r) => s + r.name.length * 46 + r.info.length * 38 + 16, 0) : 56) + 24 };
  });
  const title = lines(`700 60px ${F}`, t.name, W - M * 2), y0 = 540 + 56 + title.length * 74 + 70, H = y0 + days.reduce((s, d) => s + d.h + 40, 0) + 90;
  const c = newCanvas(W, Math.min(H, 16000)), g = c.getContext('2d'), R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, T = (s, x, y, font, col = INK) => { g.font = font; g.fillStyle = col; g.fillText(s, x, y); };
  R('#FFF8F0', 0, 0, W, c.height); g.imageSmoothingEnabled = false; g.drawImage(top, 0, 540 - W * top.height / top.width, W, W * top.height / top.width);
  R('#FFF8F0', 0, 540, W, 90); R(INK, 0, 540, W, 6);
  let y = 540 + 56; title.forEach(l => { T(l, M, y + 52, `700 60px ${F}`); y += 74; });
  T(`${CITIES[t.city].name} ${range(t)}${t.members.length ? ` กับ${t.members.map(x => x.name).join(', ')}` : ''}`, M, y + 34, `600 34px ${F}`, '#6F564C'); y = y0;
  const COL = ['#F4C8D2', '#DCD0F0', '#F8E5A6'];
  for (const d of days) {
    const x = M, w = W - M * 2, h = d.h, e = 6; R(COL[d.i % 3], x, y + h, w, 16); R(INK, x, y - e, w, h + e * 2); R(INK, x - e, y, w + e * 2, h); R('#FFFCF8', x, y, w, h);
    R(COL[d.i % 3], x, y, w, 66); T(`วันที่ ${d.i + 1}`, x + 36, y + 46, `700 34px ${F}`); g.textAlign = 'right'; T(fmtDow(d.date), x + w - 36, y + 46, `600 32px ${F}`); g.textAlign = 'left';
    let q = y + 66; d.head.forEach(l => { q += 52; T(l, x + 36, q, `700 40px ${F}`); }); q += 34;
    if (!d.rows.length) T('ยังไม่มีแผน', x + 36, q + 28, `500 30px ${F}`, '#6F564C');
    for (const r of d.rows) { if (r.book) R('#DCD0F0', x + 28, q - 2, 124, 44); T(r.at, x + 36, q + 34, '400 44px "Jersey 10"', r.book ? INK : '#A5566B'); r.name.forEach((l, k) => T(l, x + 184, q + 32 + k * 46, `600 34px ${F}`)); q += r.name.length * 46; r.info.forEach((l, k) => T(l, x + 184, q + 26 + k * 38, `500 28px ${F}`, '#6F564C')); q += r.info.length * 38 + 16; }
    y += h + 40;
  }
  g.textAlign = 'center'; T('My little trips', W / 2, y + 36, `700 32px ${F}`, '#A5566B');
  return new File([await new Promise(r => c.toBlob(r, 'image/png'))], `little-trip-${t.start}.png`, { type: 'image/png' });
}
let picFile = null;
ACT.tripPic = async el => {
  const t = trip(el.dataset.id); toast('กำลังวาดรูปแผนทริป');
  try { picFile = await tripPic(t); } catch { return toast('ทำรูปไม่ได้ ลองอีกครั้ง', 'bad'); }
  const u = URL.createObjectURL(picFile), d = sheet('แผนทริปเป็นรูป', `<div class="trip-pic" tabindex="0" role="group" aria-label="เลื่อนดูรูป"><img src="${u}" alt="รูปแผนทริป ${esc(t.name)}"></div><div class="sheet-foot">${btn('บันทึกรูป', 'savePic', { icon: 'download' })}</div><p class="hint">บนมือถือเลือก “บันทึกรูปภาพ” หรือแตะค้างที่รูปก็ได้</p>`);
  d.addEventListener('close', () => URL.revokeObjectURL(u), { once: true });
};
ACT.savePic = () => saveFile(picFile, 'ดาวน์โหลดรูปแล้ว');

// ---------- สำรองข้อมูล ----------
const toData = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
async function makeBackup() {
  save(); const pics = {};
  for (const id of new Set(fileIds())) { const u = await Pics.url(id); if (u) pics[id] = await toData(await (await fetch(u)).blob()); }
  return new File([JSON.stringify({ app: 'little-trip', v: 1, at: new Date().toISOString(), data: JSON.parse(localStorage.getItem(KEY)), pics })], `little-trip-backup-${today()}.json`, { type: 'application/json' });
}
/** ไฟล์มาจากข้างนอก: ตัดอักขระที่แทรกเป็นโค้ดได้ออกจากข้อความทุกช่อง */
const scrub = v => typeof v === 'string' ? (/^\s*javascript:/i.test(v) ? '' : v.replace(/</g, '‹').replace(/>/g, '›').replace(/"/g, '”')) : Array.isArray(v) ? v.map(scrub) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => /^[^<>"]+$/.test(k) && k !== '__proto__').map(([k, x]) => [k, scrub(x)])) : v;
function readBackup(text) {
  const j = JSON.parse(text), d = scrub(j.data), ok = x => Array.isArray(x);
  if (j.app !== 'little-trip' || !d?.user?.char || !ok(d.trips) || !ok(d.favs) || !d.trips.every(t => t.id && t.start && ok(t.members) && ok(t.bookings) && ok(t.days) && t.days.every(x => ok(x.am) && ok(x.pm) && ok(x.eve)))) throw new Error('format');
  const pics = Object.entries(j.pics || {}).filter(([k, v]) => /^[\w-]+$/.test(k) && /^data:(image\/(png|jpeg|webp|gif)|application\/pdf);base64,[\w+/=]+$/.test(v));
  return { data: d, pics, at: new Date(j.at) };
}
let backupFile = null, incoming = null;
ACT.backup = async () => {
  toast('กำลังรวมข้อมูล'); try { backupFile = await makeBackup(); } catch { return toast('รวมข้อมูลไม่ได้ ลองอีกครั้ง', 'bad'); }
  sheet('ไฟล์สำรองพร้อมแล้ว', `<p>มี ${S.trips.length} ทริป ${albums().reduce((n, a) => n + a.pics.length, 0)} รูปในอัลบั้ม ขนาด ${(backupFile.size / 1e6).toFixed(1)} MB เก็บไว้ในไฟล์ของเครื่องหรือส่งให้ตัวเอง แล้วเปิดกลับจากปุ่ม “เปิดไฟล์สำรอง” ในเครื่องไหนก็ได้</p><div class="sheet-foot">${btn('บันทึกไฟล์', 'saveBackup', { icon: 'download' })}</div>`);
};
ACT.saveBackup = async () => { if (await saveFile(backupFile, 'ดาวน์โหลดไฟล์สำรองแล้ว')) closeSheet(); };
document.addEventListener('change', async e => {
  if (e.target.id !== 'restore' || !e.target.files[0]) return; const f = e.target.files[0]; e.target.value = '';
  try { incoming = readBackup(await f.text()); } catch { return toast('ไฟล์นี้ไม่ใช่ไฟล์สำรองของ My little trips', 'bad'); }
  sheet('เปิดไฟล์สำรองนี้ไหม', `<p>สำรองไว้เมื่อ ${incoming.at.toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })} มี ${incoming.data.trips.length} ทริป ${incoming.pics.length} รูป</p><p>ข้อมูลที่อยู่ในเครื่องนี้ตอนนี้จะถูกแทนที่ทั้งหมด ถ้ายังอยากเก็บ กดสำรองก่อน</p><div class="sheet-foot">${btn('ยังไม่เปิด', 'closeSheet', { kind: 'ghost' })}${btn('แทนที่ด้วยไฟล์นี้', 'restoreYes')}</div>`);
});
ACT.restoreYes = async () => {
  const old = localStorage.getItem(KEY);
  try { for (const [id, u] of incoming.pics) await Pics.put(id, await (await fetch(u)).blob()); localStorage.setItem(KEY, JSON.stringify(incoming.data)); load(); render(); }
  catch { localStorage.setItem(KEY, old); load(); render(); return toast('เปิดไฟล์ไม่สำเร็จ ข้อมูลเดิมยังอยู่ครบ', 'bad'); }
  incoming = null; go('#/trips'); toast('เปิดไฟล์สำรองแล้ว'); tidyPics().catch(() => {});
};
const keepCard = () => `<section class="paper-card"><h2>สำรองข้อมูล</h2><p>เก็บทริป ไดอารี่ Food Diary โพลารอยด์ และอัลบั้มเป็นไฟล์เดียว ย้ายเครื่องหรือล้างเบราว์เซอร์แล้วเปิดกลับมาได้</p><div class="acts">${btn('สำรองข้อมูล', 'backup', { icon: 'download' })}<label class="btn soft">${ic('image', 19)}<span>เปิดไฟล์สำรอง</span><input class="vh" type="file" accept=".json,application/json" id="restore"></label></div></section>`;
