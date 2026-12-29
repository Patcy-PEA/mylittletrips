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
/** โปสเตอร์ภาพรวมทั้งทริป: ปลายทาง เส้นทางทีละวัน ที่พัก ของที่เตรียม และงบ */
async function tripOverview(t) {
  await Promise.all(['700 80px "Chakra Petch"', '600 36px "Chakra Petch"', '500 28px "Chakra Petch"', '400 44px "Jersey 10"'].map(f => document.fonts.load(f, 'กa1').catch(() => {})));
  const W = 1080, M = 46, F = '"Chakra Petch", sans-serif', PX = '"Jersey 10"', cs = t.members.length ? chars(t) : [S.user.char];
  const ICON = { sight: 'a28', eat: 'h35', cafe: 'c31', hotel: 'bed0', move: 'g46' };
  const ids = ['a28', 'h35', 'c31', 'bed0', 'g46', 'j3', 'g12', 'g47', 'f17', 'g66', 'b73'];
  const art = Object.fromEntries(await Promise.all(ids.map(async k => [k, await loadImg(SPR[k])])));
  const scene = await loadImg(Pixel.scene(t.city === 'seoul' ? 'bench' : stampScene(t.city), cs)), faces = await Promise.all(cs.slice(0, 4).map(c => loadImg(Pixel.faceUrl(c))));
  const m = newCanvas(10, 10).getContext('2d'), lines = (font, s, w, max = 9) => { m.font = font; const l = wrapText(m, s, w); if (l.length > max) { l.length = max; l[max - 1] = l[max - 1].replace(/.{2}$/, '') + '…'; } return l; };
  const kindOf = e => e.p ? (e.p.types.some(x => ['cafe', 'coffee', 'bakery'].includes(x)) ? 'cafe' : e.p.types.includes('sight') ? 'sight' : 'eat') : /caf|coffee|กาแฟ|dripper/i.test(e.it.title) ? 'cafe' : ICON[e.it.kind] ? e.it.kind : 'sight';
  const days = t.days.map((d, i) => {
    const stops = schedule(t, d).map(e => ({ at: clock(e.time), kind: kindOf(e), party: /countdown|คอนเสิร์ต|เคาท์/i.test(e.p?.name || e.it.title || ''), name: lines(`600 27px ${F}`, e.p?.name || e.it.title || '', 208, 3) }));
    const head = lines(`700 36px ${F}`, d.title || 'ยังไม่ตั้งชื่อวัน', W - M * 2 - 80, 2), rows = Math.max(1, Math.ceil(stops.length / 4));
    return { i, date: addDays(t.start, i), stops, head, rows, h: 66 + head.length * 46 + 30 + rows * 292 };
  });
  const beds = t.bookings.filter(b => b.type === 'bed'), stayH = beds.length ? 66 + beds.length * 150 : 0;
  const todo = t.check.slice(0, 40), todoH = todo.length ? 66 + Math.ceil(todo.length / 2) * 46 + 30 : 0, budH = 66 + 130;
  const H = 640 + 210 + days.reduce((s, d) => s + d.h + 40, 0) + (stayH ? stayH + 40 : 0) + (todoH ? todoH + 40 : 0) + budH + 120;
  const c = newCanvas(W, Math.min(H, 16000)), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const T = (s, x, y, font, col = INK, align = 'left') => { g.font = font; g.fillStyle = col; g.textAlign = align; g.fillText(s, x, y); g.textAlign = 'left'; };
  const pic = (im, cx, cy, size) => { const k = size / Math.max(im.width, im.height); g.drawImage(im, Math.round(cx - im.width * k / 2), Math.round(cy - im.height * k / 2), im.width * k, im.height * k); };
  const box = (x, y, w, h, fill = '#FFFCF8', shade = '#F4C8D2') => { const e = 6; R(shade, x, y + h, w, 14); R(INK, x, y - e, w, h + e * 2); R(INK, x - e, y, w + e * 2, h); R(fill, x, y, w, h); };
  const bar = (x, y, w, col, title, right = '') => { R(col, x, y, w, 66); R(INK, x, y + 66, w, 6); T(title, x + 24, y + 45, `700 32px ${F}`); if (right) T(right, x + w - 24, y + 45, `600 30px ${F}`, INK, 'right'); };
  R('#FFF8F0', 0, 0, W, H);

  // ---- หัวโปสเตอร์ ----
  box(M, 40, W - M * 2, 250, '#F8E5A6', '#E8CB77');
  for (let i = 0; i < 5; i++) pic(art.g12, M + 52 + i * 46, 80, 38);
  pic(art.j3, W - M - 130, 92, 110); pic(art.g46, M + 74, 232, 84); pic(art.g47, W - M - 74, 232, 80);
  let size = 76; do { m.font = `700 ${size}px ${F}`; } while (m.measureText(t.name).width > 620 && --size > 44);
  const title = lines(`700 ${size}px ${F}`, t.name, 640, 1);
  T('MY TRIP PLANNER', W / 2, 142, `400 58px ${PX}`, '#A5566B', 'center'); T(title[0], W / 2, 232, `700 ${size}px ${F}`, INK, 'center');
  const sh = 300, sw = W - M * 2; box(M, 324, sw, sh, '#fff', '#DCD0F0'); { const k = Math.max(sw / scene.width, sh / scene.height), cw = sw / k, ch = sh / k; g.drawImage(scene, (scene.width - cw) / 2, scene.height - ch, cw, ch, M, 324, sw, sh); }

  // ---- ปลายทาง / วันที่ / คนไป ----
  let y = 660; const bw = (W - M * 2 - 40) / 3, n = t.days.length;
  [['ปลายทาง', '#F4C8D2'], ['วันที่', '#DCD0F0'], ['คนไป', '#F8E5A6']].forEach(([label, col], i) => { const x = M + i * (bw + 20); box(x, y, bw, 160, '#FFFCF8', col); R(col, x, y, bw, 52); R(INK, x, y + 52, bw, 5); T(label, x + bw / 2, y + 37, `700 28px ${F}`, INK, 'center'); });
  T(CITIES[t.city].th, M + bw / 2, y + 122, `700 36px ${F}`, INK, 'center');
  const x2 = M + bw + 20; T(range(t), x2 + bw / 2, y + 108, `700 34px ${F}`, INK, 'center'); T(n > 1 ? `${n} วัน ${n - 1} คืน` : '1 วัน', x2 + bw / 2, y + 144, `500 26px ${F}`, '#6F564C', 'center');
  const x3 = M + (bw + 20) * 2; faces.forEach((f, i) => pic(f, x3 + 60 + i * 74, y + 108, 92)); T(`${t.travelers} คน`, x3 + bw - 28, y + 122, `700 36px ${F}`, INK, 'right');
  y += 200;

  // ---- แต่ละวันเป็นเส้นทาง ----
  const DAY = [['#F4C8D2', '#D995A5'], ['#DCD0F0', '#C6B4E6'], ['#F8E5A6', '#E8CB77']];
  for (const d of days) {
    const [col, deep] = DAY[d.i % 3], x = M, w = W - M * 2; box(x, y, w, d.h, '#FFFCF8', col); bar(x, y, w, col, `วันที่ ${d.i + 1}`, fmtDow(d.date));
    let q = y + 66; d.head.forEach(l => { q += 46; T(l, W / 2, q, `700 36px ${F}`, INK, 'center'); }); q += 30;
    const cell = w / 4, pos = d.stops.map((_, k) => { return [x + cell * (k % 4 + .5), q + Math.floor(k / 4) * 292 + 58]; }); // อ่านซ้ายไปขวาทุกแถว
    g.fillStyle = deep; for (let k = 1; k < pos.length; k++) { const [ax, ay] = pos[k - 1], [bx, by] = pos[k]; if (ay !== by) continue; const steps = Math.floor(Math.hypot(bx - ax, by - ay) / 24); for (let s = 1; s < steps; s++) g.fillRect(Math.round(ax + (bx - ax) * s / steps - 6), Math.round(ay + (by - ay) * s / steps - 6), 12, 12); }
    if (!d.stops.length) T('ยังไม่มีแผน', W / 2, q + 90, `500 30px ${F}`, '#6F564C', 'center');
    d.stops.forEach((s, k) => {
      const [cx, cy] = pos[k]; box(cx - 52, cy - 52, 104, 104, '#FFF8F0', col); pic(art[s.party ? 'g12' : ICON[s.kind]], cx, cy, 82);
      R('#FFFCF8', cx - 62, cy + 70, 124, 38); T(s.at, cx, cy + 101, `400 44px ${PX}`, '#A5566B', 'center');
      s.name.forEach((l, j) => { g.font = `600 27px ${F}`; const tw = g.measureText(l).width; R('#FFFCF8', cx - tw / 2 - 4, cy + 112 + j * 34, tw + 8, 34); T(l, cx, cy + 138 + j * 34, `600 27px ${F}`, INK, 'center'); });
    });
    y += d.h + 40;
  }

  // ---- ที่พัก ----
  if (stayH) {
    const x = M, w = W - M * 2; box(x, y, w, stayH, '#FFFCF8', '#DCD0F0'); bar(x, y, w, '#DCD0F0', 'ที่พัก');
    beds.forEach((b, i) => { const q = y + 72 + i * 150; pic(art.bed0, x + 84, q + 74, 110); const name = lines(`700 32px ${F}`, b.title, w - 200, 2); name.forEach((l, j) => T(l, x + 170, q + 46 + j * 42, `700 32px ${F}`)); T(`เข้าพัก ${fmtDow(b.date)} ${b.time || ''}`, x + 170, q + 52 + name.length * 42, `500 28px ${F}`, '#6F564C'); });
    y += stayH + 40;
  }

  // ---- ของที่ต้องเตรียม / งบ ----
  const fw = W - M * 2;
  if (todoH) {
    box(M, y, fw, todoH, '#FBE7EB', '#F4C8D2'); bar(M, y, fw, '#F4C8D2', 'เตรียมของ');
    todo.forEach((c2, i) => { const x = M + (i % 2) * fw / 2, q = y + 96 + Math.floor(i / 2) * 46; R(INK, x + 24, q, 26, 26); R('#fff', x + 28, q + 4, 18, 18); if (c2.d) R('#A5566B', x + 31, q + 7, 12, 12); T(lines(`500 26px ${F}`, c2.t, fw / 2 - 90, 1)[0], x + 66, q + 23, `500 26px ${F}`); });
    y += todoH + 40;
  }
  box(M, y, fw, budH, '#FFFCF8', '#F8E5A6'); bar(M, y, fw, '#F8E5A6', 'งบ');
  if (t.budget) { [['ทั้งทริป', t.budget, 0, INK], ['ต่อคน', Math.round(t.budget / t.travelers), 380, '#A5566B']].forEach(([label, v, dx, col]) => { T(label, M + 28 + dx, y + 112, `500 28px ${F}`, '#6F564C'); T(`฿${v.toLocaleString('en-US')}`, M + 28 + dx, y + 176, `400 70px ${PX}`, col); }); }
  else T('ยังไม่ได้ตั้งงบ', M + 28, y + 140, `500 28px ${F}`, '#6F564C');
  pic(art.b73, W - M - 90, y + 132, 90);
  y += budH + 70;
  T('My little trips', W / 2, y, `700 32px ${F}`, '#A5566B', 'center'); pic(art.g12, W / 2 - 150, y - 12, 34); pic(art.g12, W / 2 + 150, y - 12, 34);
  return new File([await new Promise(r => c.toBlob(r, 'image/png'))], `little-trip-${t.start}-overview.png`, { type: 'image/png' });
}

let picFile = null, picTrip = null, picUrl = '';
const PIC_KINDS = [['all', 'ภาพรวม', tripOverview], ['full', 'แผนทริป', tripPic]];
/** วาดรูปแบบที่เลือกแล้วจำไว้ให้ปุ่มบันทึก คืน URL ไว้โชว์ (ว่าง = วาดไม่ได้) */
async function drawPic(kind) {
  try { picFile = await PIC_KINDS.find(([k]) => k === kind)[2](picTrip); } catch { toast('ทำรูปไม่ได้ ลองอีกครั้ง', 'bad'); return ''; }
  URL.revokeObjectURL(picUrl); return picUrl = URL.createObjectURL(picFile);
}
ACT.tripPic = async el => {
  picTrip = trip(el.dataset.id); toast('กำลังวาดรูปแผนทริป');
  const u = await drawPic('all'); if (!u) return;
  const d = sheet('แผนทริปเป็นรูป', `<div class="tabs small" id="pic-k" role="group" aria-label="แบบรูป">${PIC_KINDS.map(([k, l], i) => `<button type="button" data-act="picKind" data-k="${k}" aria-pressed="${!i}">${l}</button>`).join('')}</div><div class="trip-pic" tabindex="0" role="group" aria-label="เลื่อนดูรูป"><img src="${u}" alt="รูปแผนทริป ${esc(picTrip.name)}"></div><div class="sheet-foot">${btn('แชร์', 'sharePic', { icon: 'share', kind: 'soft' })}${btn('บันทึกรูป', 'savePic', { icon: 'download' })}</div><p class="hint">บนมือถือเลือก “บันทึกรูปภาพ” หรือแตะค้างที่รูปก็ได้</p>`);
  d.addEventListener('close', () => URL.revokeObjectURL(picUrl), { once: true });
};
ACT.picKind = async el => {
  const u = await drawPic(el.dataset.k), im = $('#sheet .trip-pic img'); if (!u || !im) return;
  im.src = u; $$('#pic-k button').forEach(b => b.setAttribute('aria-pressed', b === el));
};
ACT.savePic = () => saveFile(picFile, 'ดาวน์โหลดรูปแล้ว');
ACT.sharePic = () => shareFile(picFile);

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
