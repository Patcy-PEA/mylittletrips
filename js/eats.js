/* Food Diary: ถ่ายรูปอาหาร วนนิ้วตัดกรอบ บันทึกลงวันนั้น · รายการอยู่ใน S.foods รูปอยู่ใน Pics */
const EAT = { meal: ['ข้าว', 'bowl'], sweet: ['ขนม', 'bread'], drink: ['เครื่องดื่ม', 'cup'], other: ['อื่น ๆ', 'pot'] };
const foods = () => S.foods ||= [];
const foodsOn = d => foods().filter(f => f.date === d).sort((a, b) => a.time.localeCompare(b.time));
const eatSum = l => Object.entries(EAT).map(([k, [th]]) => [th, l.filter(f => f.kind === k).length]).filter(x => x[1]).map(([th, n]) => `${th} ${n}`).join(' ');
const eatImg = f => `<img data-pic="${f.id}" alt="${esc(f.name || EAT[f.kind][0])}">`;
/** ปุ่มกล้องเปิดกล้องหลังทันที อีกปุ่มไว้เลือกรูปที่ถ่ายไว้แล้ว */
const eatShoot = (date, label) => `<div class="eat-add"><label class="btn wide">${ic('camera', 20)}<span>${label}</span><input class="vh" type="file" accept="image/*" capture="environment" data-eat="${date}"></label><label class="btn ghost" title="เลือกรูปในเครื่อง">${ic('image', 20)}<span class="vh">เลือกรูปในเครื่อง</span><input class="vh" type="file" accept="image/*" data-eat="${date}"></label></div>`;

let EA = { m: '', d: '' }; // เดือนกับวันที่กำลังดู
const eatCell = (d, l) => `<b class="eat-n">${+d.slice(8)}</b>${l.length ? `<span class="eat-s n${Math.min(l.length, 4)}">${l.slice(-4).map(eatImg).join('')}</span>` : ''}`;
function eatCal() {
  const [y, m] = EA.m.split('-').map(Number), now = today(), n = new Date(y, m, 0).getDate();
  return `<div class="eat-cal"><div class="eat-dow" aria-hidden="true">${['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(x => `<span>${x}</span>`).join('')}</div><div class="eat-days">${'<i></i>'.repeat(new Date(y, m - 1, 1).getDay())}${Array.from({ length: n }, (_, i) => {
    const d = `${EA.m}-${String(i + 1).padStart(2, '0')}`, l = foodsOn(d);
    return `<button type="button" class="${d === now ? 'now' : ''}" data-act="eatDay" data-d="${d}" aria-pressed="${d === EA.d}" aria-label="${fmt(d)} ${l.length ? eatSum(l) : 'ยังไม่มีบันทึก'}"${d > now ? ' disabled' : ''}>${eatCell(d, l)}</button>`;
  }).join('')}</div></div>`;
}
const eatRow = f => `<li><button type="button" class="eat-row" data-act="eatEdit" data-id="${f.id}"><span class="eat-pic">${eatImg(f)}</span><span class="eat-t"><b>${esc(f.name || EAT[f.kind][0])}</b><small>${f.name ? EAT[f.kind][0] + ' ' : ''}${f.time} น.${f.place ? ` ที่${esc(f.place)}` : ''}</small>${f.note ? `<small>${esc(f.note)}</small>` : ''}</span>${ic('edit', 18)}</button>${f.link || f.place ? `<a class="more eat-map" href="${esc(locUrl(f.link || f.place))}" target="_blank" rel="noopener">${ic('pin', 16)}เปิดแผนที่${f.place ? ` ${esc(f.place)}` : ''}</a>` : ''}</li>`;
/** ช่องรายละเอียด: เวลา ร้าน ลิงก์แผนที่ โน้ต ใช้ทั้งตอนบันทึกใหม่และตอนแก้ */
const eatMore = (f, need) => `<label class="fld"><span>เวลาที่กิน</span><input type="time" name="time" value="${f.time || ''}"${need ? ' required' : ''}></label><label class="fld"><span>ร้าน</span><input name="place" maxlength="60" value="${esc(f.place || '')}" placeholder="เช่น ร้านป้าหน้าบ้าน"></label><label class="fld"><span>ลิงก์ Google Maps</span><input name="link" maxlength="500" inputmode="url" autocomplete="off" value="${esc(f.link || '')}" placeholder="วางลิงก์ตรงนี้"></label><label class="fld"><span>รายละเอียด</span><textarea name="note" maxlength="200" rows="2" placeholder="อร่อยไหม ราคาเท่าไหร่">${esc(f.note || '')}</textarea></label>`;
const eatExtra = v => ({ place: v.place.trim(), link: v.link.trim(), note: v.note.trim() });
const hhmm = (n = new Date()) => `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`;

VIEWS.eats = () => {
  const now = today(); if (!EA.m) EA = { m: now.slice(0, 7), d: now };
  const l = foodsOn(EA.d), first = `${EA.m}-01`, isNow = EA.d === now;
  return { title: 'Food Diary', back: '#/home', html: `<div class="eats"><header class="eat-h"><h1>Food Diary</h1><div class="eat-m">${iconBtn('left', 'เดือนก่อน', 'eatMonth', { n: -1 })}<b aria-live="polite">${fmt(first, { month: 'short', year: 'numeric' })}</b>${EA.m < now.slice(0, 7) ? iconBtn('right', 'เดือนถัดไป', 'eatMonth', { n: 1 }) : '<span class="ibtn"></span>'}</div></header>
    ${eatCal()}${eatShoot(EA.d, isNow ? 'ถ่ายรูปอาหาร' : `เพิ่มของวันที่ ${fmt(EA.d)}`)}
    <section class="eat-list"><h2>${isNow ? `วันนี้ ${fmtDow(EA.d)}` : fmtDow(EA.d)}${l.length ? `<small>${eatSum(l)}</small>` : ''}</h2>${l.length ? `<ul>${l.map(eatRow).join('')}</ul>` : `<p>${isNow ? 'วันนี้ยังไม่ได้บันทึก ถ่ายจานแรกได้เลย' : 'วันนี้ไม่มีบันทึก'}</p>`}</section></div>` };
};
/** การ์ดหน้าแรก: 7 วันล่าสุดกับปุ่มถ่าย */
function eatHome() {
  const now = today(), l = foodsOn(now);
  return section('Food Diary', `<div class="paper-card eat-card"><p>${l.length ? `วันนี้ ${fmt(now)} กิน ${eatSum(l)}` : `วันนี้ ${fmt(now)} กินอะไรไปบ้าง ถ่ายเก็บไว้เลย`}</p>
    <div class="eat-week">${Array.from({ length: 7 }, (_, i) => { const d = addDays(now, i - 6), x = foodsOn(d); return `<a href="#/eats" data-act="eatOpen" data-d="${d}" class="${d === now ? 'now' : ''}" aria-label="${fmtDow(d)} ${x.length ? eatSum(x) : 'ยังไม่มีบันทึก'}"><span>${eatCell(d, x)}</span><small>${i === 6 ? 'วันนี้' : fmt(d, { weekday: 'short' })}</small></a>`; }).join('')}</div>
    ${eatShoot(now, 'ถ่ายรูปอาหาร')}</div>`, ['ดูปฏิทิน', '#/eats']);
}
ACT.eatOpen = el => { EA = { m: el.dataset.d.slice(0, 7), d: el.dataset.d }; go('#/eats'); };
ACT.eatDay = el => { EA.d = el.dataset.d; render(true); $(`[data-act=eatDay][data-d="${EA.d}"]`)?.focus({ preventScroll: true }); };
ACT.eatMonth = el => { const [y, m] = EA.m.split('-').map(Number), k = iso(new Date(y, m - 1 + +el.dataset.n, 1)).slice(0, 7), now = today(); EA = { m: k, d: now.startsWith(k) ? now : foods().filter(f => f.date.startsWith(k)).map(f => f.date).sort().pop() || `${k}-01` }; render(true); };

// ---------- ตัดกรอบ ----------
/** ตัดตามเส้นเป็นสติกเกอร์ ขอบขาวกับเส้นเข้มหยักเป็นเม็ดพิกเซล ตัวรูปอาหารคมตามเดิม */
function cutFood(im, pts) {
  const G = 72, P = 6, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const k = (G - 8) / Math.max(w, h), ox = (G - w * k) / 2, oy = (G - h * k) / 2, m = newCanvas(G, G), q = m.getContext('2d');
  q.beginPath(); pts.forEach(([x, y]) => q.lineTo(ox + (x - x0) * k, oy + (y - y0) * k)); q.fill();
  const d = q.getImageData(0, 0, G, G), on = (x, y) => x >= 0 && y >= 0 && x < G && y < G && d.data[(y * G + x) * 4 + 3] > 127;
  const near = (x, y, r) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 1 && on(x + a, y + b)) return true; return false; };
  const c = newCanvas(G * P, G * P), g = c.getContext('2d'), ph = newCanvas(G * P, G * P), f = ph.getContext('2d');
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
    if (on(x, y)) f.fillRect(x * P, y * P, P, P);
    if (near(x, y, 3)) { g.fillStyle = near(x, y, 2) ? '#FFFCF8' : INK; g.fillRect(x * P, y * P, P, P); }
  }
  f.globalCompositeOperation = 'source-in'; f.imageSmoothingQuality = 'high'; f.drawImage(im, (ox - x0 * k) * P, (oy - y0 * k) * P, im.width * k * P, im.height * k * P);
  g.drawImage(ph, 0, 0); return c;
}
const cutOval = (w, h, r = .42) => Array.from({ length: 72 }, (_, i) => { const a = i / 36 * Math.PI, e = v => Math.sign(v) * Math.abs(v) ** .7, s = Math.min(w, h) * r; return [w / 2 + e(Math.cos(a)) * s, h / 2 + e(Math.sin(a)) * s]; });
const cutBox = p => { const x = p.map(a => a[0]), y = p.map(a => a[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
/** จุดจับกลางด้านทั้งสี่ ดันเข้ามาไม่ให้ตกขอบรูป */
const cutGrips = (p, w, h, m) => { const [x0, y0, x1, y1] = cutBox(p), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; return [['l', x0, cy], ['r', x1, cy], ['t', cx, y0], ['b', cx, y1]].map(([s, x, y]) => [s, clamp(x, m, w - m), clamp(y, m, h - m)]); };
/** ยืดหรือหดกรอบจากด้านเดียว ด้านตรงข้ามอยู่กับที่ */
function cutStretch(p, side, x, y, min) {
  const [x0, y0, x1, y1] = cutBox(p), h = side === 'l' || side === 'r', from = { l: x0, r: x1, t: y0, b: y1 }[side], keep = { l: x1, r: x0, t: y1, b: y0 }[side];
  const to = side === 'l' || side === 't' ? Math.min(h ? x : y, keep - min) : Math.max(h ? x : y, keep + min), k = (to - keep) / (from - keep);
  return p.map(([a, b]) => h ? [keep + (a - keep) * k, b] : [a, keep + (b - keep) * k]);
}
const cutMove = (p, dx, dy, w, h) => { const [x0, y0, x1, y1] = cutBox(p), a = clamp(dx, -x0, w - x1), b = clamp(dy, -y0, h - y1); return p.map(([x, y]) => [x + a, y + b]); };
const eatKinds = on => `<fieldset class="eat-k"><legend class="vh">นี่คืออะไร</legend>${Object.entries(EAT).map(([k, [th, i]]) => `<label><input class="vh" type="radio" name="kind" value="${k}"${k === on ? ' checked' : ''}><span>${pix(i, 30)}${th}</span></label>`).join('')}</fieldset>`;
const eatName = v => `<label class="fld"><span>ชื่อเมนู (ไม่ใส่ก็ได้)</span><input name="name" maxlength="40" list="eat-names" value="${esc(v)}" placeholder="เช่น ลาเต้เย็น" autocomplete="off"></label><datalist id="eat-names">${[...new Set(foods().map(f => f.name).filter(Boolean))].map(n => `<option value="${esc(n)}">`).join('')}</datalist>`;

let cut = null; // รูปที่กำลังตัด
async function openCut(file, date) {
  const im = await loadImg(await readPhoto(file, 1100)), h = new Date().getHours();
  cut = { im, date, pts: cutOval(im.width, im.height) };
  const d = sheet('ปรับกรอบรูป', `<form data-submit="eatSave"><div class="eat-cut"><canvas width="${im.width}" height="${im.height}" aria-label="รูปอาหาร ลากจุดสี่ด้านเพื่อปรับขนาดกรอบ"></canvas></div><p class="eat-tip">ลากจุด 4 ด้านปรับขนาด ลากข้างในเพื่อย้าย หรือวนนิ้วนอกกรอบเพื่อตัดตามรูป</p>${eatKinds(h >= 14 && h < 17 ? 'sweet' : 'meal')}${eatName('')}<details class="eat-more"><summary>ใส่เวลา ร้าน แผนที่ หรือรายละเอียด</summary><div>${eatMore({ time: hhmm() }, false)}</div></details><button class="btn wide" type="submit">${ic('check', 20)}<span>${date === today() ? 'บันทึกลงวันนี้' : `บันทึกลงวันที่ ${fmt(date)}`}</span></button></form>`);
  const c = $('canvas', d), g = c.getContext('2d'), W = c.width, H = c.height, MIN = Math.min(W, H) * .12;
  const px = () => W / (c.getBoundingClientRect().width || 300); // 1 พิกเซลบนจอ = กี่พิกเซลของรูป
  const at = e => { const r = c.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width, 0, 1) * W, clamp((e.clientY - r.top) / r.height, 0, 1) * H]; };
  let line = null, drag = null;
  const path = p => { g.beginPath(); p.forEach(a => g.lineTo(...a)); };
  const draw = () => {
    const p = line || cut.pts, u = px(); g.drawImage(im, 0, 0); path(p);
    if (!line) { g.closePath(); g.save(); g.rect(0, 0, W, H); g.fillStyle = 'rgba(64,48,58,.55)'; g.fill('evenodd'); g.restore(); path(p); g.closePath(); }
    g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = u * 4.5; g.stroke(); g.strokeStyle = '#FFFCF8'; g.lineWidth = u * 2.4; g.stroke();
    if (line) return;
    for (const [, x, y] of cutGrips(cut.pts, W, H, u * 11)) { g.fillStyle = INK; g.fillRect(x - u * 11, y - u * 11, u * 22, u * 22); g.fillStyle = '#F4C8D2'; g.fillRect(x - u * 8, y - u * 8, u * 16, u * 16); }
  };
  c.onpointerdown = e => {
    e.preventDefault(); c.setPointerCapture?.(e.pointerId);
    const [x, y] = at(e), u = px(), [x0, y0, x1, y1] = cutBox(cut.pts);
    const grip = cutGrips(cut.pts, W, H, u * 11).map(([s, gx, gy]) => [s, Math.hypot(x - gx, y - gy)]).filter(a => a[1] < u * 24).sort((a, b) => a[1] - b[1])[0]?.[0];
    if (grip || (x > x0 && x < x1 && y > y0 && y < y1)) drag = { grip, x, y, pts: cut.pts };
    else line = [[x, y]];
    draw();
  };
  c.onpointermove = e => {
    if (drag) { cut.pts = drag.grip ? cutStretch(drag.pts, drag.grip, ...at(e), MIN) : cutMove(drag.pts, at(e)[0] - drag.x, at(e)[1] - drag.y, W, H); draw(); }
    else if (line) { line.push(at(e)); draw(); }
  };
  c.onpointerup = c.onpointercancel = e => {
    if (drag) { drag = null; return draw(); }
    if (!line) return; const [x0, y0, x1, y1] = cutBox(line);
    if (Math.min(x1 - x0, y1 - y0) > MIN && e.type === 'pointerup') cut.pts = line; line = null; draw(); // แตะพลาดหรือขีดสั้น ใช้กรอบเดิม
  };
  draw(); requestAnimationFrame(draw); // วาดซ้ำเมื่อแผ่นจัดขนาดแล้ว จุดจับจะได้ขนาดถูก
}
document.addEventListener('change', async e => {
  const el = e.target; if (!el.dataset?.eat || !el.files[0]) return; const f = el.files[0], date = el.dataset.eat; el.value = '';
  try { await openCut(f, date); } catch (x) { toast(x.message, 'bad'); }
});
const SAVING = { on: false };
SUBMIT.eatSave = async form => {
  if (SAVING.on || !cut) return; SAVING.on = true;
  const v = formData(form), f = { id: 'e' + uid(), date: cut.date, time: v.time || hhmm(), kind: v.kind, name: v.name.trim(), ...eatExtra(v) };
  try {
    const c = cutFood(cut.im, cut.pts), b = await new Promise(r => c.toBlob(r, 'image/webp', .88)); await Pics.put(f.id, b);
    foods().push(f); if (!save()) { S.foods = foods().filter(x => x !== f); return; }
    cut = null; navigator.storage?.persist?.().catch(() => {}); if (route().name === 'eats') EA = { m: f.date.slice(0, 7), d: f.date };
    closeSheet(); render(true); toast(`บันทึก${f.name || EAT[f.kind][0]}แล้ว`);
  } catch (x) { console.warn(x); toast('บันทึกรูปไม่ได้ พื้นที่ในเครื่องอาจเต็ม', 'bad'); } finally { SAVING.on = false; }
};

// ---------- แก้ไข / ลบ ----------
ACT.eatEdit = el => {
  const f = foods().find(x => x.id === el.dataset.id); if (!f) return;
  const d = sheet('แก้บันทึก', `<form data-submit="eatEdit" data-id="${f.id}"><div class="eat-big">${eatImg(f)}</div>${eatKinds(f.kind)}${eatName(f.name)}<label class="fld"><span>วันที่</span><input type="date" name="date" value="${f.date}" max="${today()}" required></label>${eatMore(f, true)}<button class="btn wide" type="submit">${ic('check', 20)}<span>บันทึก</span></button>${btn('ลบรายการนี้', 'eatDel', { icon: 'trash', kind: 'ghost wide', data: { id: f.id } })}</form>`);
  showPics(d);
};
SUBMIT.eatEdit = form => {
  const f = foods().find(x => x.id === form.dataset.id), v = formData(form); Object.assign(f, { kind: v.kind, name: v.name.trim(), date: v.date, time: v.time, ...eatExtra(v) });
  if (!save()) return; EA = { m: f.date.slice(0, 7), d: f.date }; closeSheet(); render(true); toast('แก้แล้ว');
};
ACT.eatDel = el => { // ไฟล์รูปถูกเก็บกวาดตอนเปิดแอปครั้งหน้า จึงเลิกทำได้
  const i = foods().findIndex(x => x.id === el.dataset.id), [f] = foods().splice(i, 1); save(); closeSheet(); render(true);
  toast(`ลบ${f.name || EAT[f.kind][0]}แล้ว`, 'ok', () => { foods().push(f); save(); render(true); });
};
