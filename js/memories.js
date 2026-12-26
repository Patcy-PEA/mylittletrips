/* หน้า Polaroid Studio, Memories, Diary, Profile, Design system */
const LAYOUTS = {
  one: ['ใบเดียว', 1080, 1300, [[70, 70, 940, 940]]],
  two: ['คู่', 1080, 1120, [[60, 60, 465, 790], [555, 60, 465, 790]]],
  four: ['สี่ช่อง', 1080, 1300, [[60, 60, 465, 500], [555, 60, 465, 500], [60, 590, 465, 500], [555, 590, 465, 500]]],
  strip: ['โฟโต้บูธ', 640, 1840, [0, 1, 2, 3].map(i => [50, 50 + i * 400, 540, 375])],
  trio: ['คอลลาจ', 1080, 1300, [[60, 60, 620, 1030], [710, 60, 310, 500], [710, 590, 310, 500]]],
};
let PO, poTab = 'photo';
const newPola = () => ({ layout: 'one', frame: '', pat: 'pink', filter: 'pola', ph: [101, 54, 12, 28].map(n => ({ src: photoUrl(n, 900), z: 1, x: 0, y: 0 })), act: 0, cap: 'วันนี้อร่อยมาก', date: today(), place: 'Seoul', stamp: 'film', objs: [{ t: 'sticker', id: 'g27', x: 930, y: 110, w: 200, r: 14 }] });
const framed = () => PO.frame && PO.layout === 'one';
function poShape() {
  if (!framed()) { const [, w, h, cells] = LAYOUTS[PO.layout]; return { w, h, cells }; }
  const [w, h, x, y, a, b] = FRAME_BOX[PO.frame], k = 1000 / w;
  return { w: 1080, h: Math.round(h * k + 80), k, cells: [[40 + x * k - 6, 40 + y * k - 6, a * k + 12, b * k + 12]] };
}
async function poBack(g, w, h) {
  const { cells, k } = poShape(), fr = framed();
  if (fr) { g.fillStyle = '#FFF8F0'; g.fillRect(0, 0, w, h); } else pattern(g, PO.pat, w, h);
  for (const [i, [x, y, cw, ch]] of cells.entries()) {
    const p = PO.ph[i]; if (!fr) pxBox(g, x, y, cw, ch, '#FFF8F0');
    try { const im = await loadImg(p.src); shot(g, im, PO.filter, x, y, cw, ch, p.z, p.x, p.y); }
    catch { g.fillStyle = INK; g.font = `600 34px ${HAND}`; g.textAlign = 'center'; g.fillText('โหลดรูปนี้ไม่ได้', x + cw / 2, y + ch / 2); }
    g.imageSmoothingEnabled = true;
  }
  if (fr) { const im = await loadImg(SPR[PO.frame]); g.imageSmoothingEnabled = false; g.drawImage(im, 40, 40, im.width * k, im.height * k); g.imageSmoothingEnabled = true; }
  await fontsReady(PO.cap + PO.place);
  const base = Math.max(...cells.map(c => c[1] + c[3])), room = h - base, [lx, ly, lw, lh] = cells[cells.length - 1];
  if (!fr && ['gingham', 'dots', 'stripe'].includes(PO.pat) && (PO.cap || PO.place)) pxBox(g, w * .12, base + room * .18, w * .76, room * .64, '#FFFCF8');
  const ds = PO.date ? PO.date.slice(2).replace(/-/g, '.') : '';
  g.textAlign = 'center'; g.fillStyle = INK; g.font = `600 ${w * .056}px ${HAND}`; g.fillText(PO.cap, w / 2, base + room * .48, w * (fr ? .6 : .72));
  if (PO.stamp !== 'none') { g.font = `400 ${w * .034}px ${HAND}`; g.fillText(PO.stamp === 'film' ? PO.place : [PO.place, ds].filter(Boolean).join(', '), w / 2, base + room * .7, w * .6); }
  if (PO.stamp === 'film' && ds) { g.textAlign = 'right'; g.font = `600 ${lw * .075}px ${PIXEL}`; g.fillStyle = '#FFB26B'; g.shadowColor = '#B5502A'; g.shadowBlur = 10; g.fillText(ds, lx + lw - 26, ly + lh - 28); g.shadowBlur = 0; }
}
VIEWS.polaroid = () => {
  PO ||= newPola(); poTab = 'photo';
  const T = { photo: ['รูป', 'image'], frame: ['กรอบ', 'frame'], filter: ['ฟิลเตอร์', 'sun'], sticker: ['สติกเกอร์', 'sticker'], text: ['ข้อความ', 'type'] };
  return { title: 'Polaroid Studio', back: '#/memories', html: `<div class="studio"><div class="canvas-w"><canvas id="cv" tabindex="0" aria-label="โพลารอยด์ ลากรูปหรือสติกเกอร์เพื่อจัดตำแหน่ง"></canvas></div><div class="tools"><h1>Polaroid Studio</h1>
    <div class="tabs small" id="po-t">${Object.entries(T).map(([k, [l, i]], n) => `<button type="button" data-act="poTab" data-k="${k}" aria-pressed="${!n}">${ic(i, 19)}${l}</button>`).join('')}</div><div id="po-b"></div>
    <div class="acts end">${btn('บันทึกลงความทรงจำ', 'poSave', { icon: 'heart' })}${btn('ส่งออก PNG', 'poExport', { icon: 'download', kind: 'soft' })}</div></div></div>`,
    mount() {
      let from; const start = (x, y) => { const i = poShape().cells.findIndex(([a, b, w, h]) => x > a && x < a + w && y > b && y < b + h); if (i < 0) return false; PO.act = i; from = { ...PO.ph[i] }; if (poTab === 'photo') poPanel(); return true; };
      stage = new Stage($('#cv'), { size: () => { const s = poShape(); return [s.w, s.h]; }, back: poBack, objs: PO.objs, drag: { start, move(dx, dy) { Object.assign(PO.ph[PO.act], { x: from.x + dx, y: from.y + dy }); stage.draw(); } } });
      poPanel();
    } };
};
const POP = {
  photo(p, n) { return `${n > 1 ? `<div class="chips">${Array.from({ length: n }, (_, i) => chip(`ช่อง ${i + 1}`, i === PO.act, 'poCell', { i })).join('')}</div>` : ''}${upload('po-up')}<label class="fld"><span>ซูมรูป</span><input type="range" id="po-z" min="1" max="3" step=".05" value="${p.z}"></label><p class="hint">ลากรูปในกรอบเพื่อเลื่อน</p><h3>หรือลองรูปตัวอย่าง</h3>${samplePick('poSample')}`; },
  frame() { return `<h3>จัดวาง</h3><div class="chips">${Object.entries(LAYOUTS).map(([k, l]) => chip(l[0], PO.layout === k, 'poSet', { k: 'layout', v: k })).join('')}</div><h3>กรอบน่ารัก</h3><div class="frames">${Object.keys(FRAME_BOX).map((f, i) => `<button type="button" data-act="poSet" data-k="frame" data-v="${f}" aria-pressed="${PO.frame === f && PO.layout === 'one'}" aria-label="กรอบแบบที่ ${i + 1}"><img src="${SPR[f]}" alt=""></button>`).join('')}</div><h3>กรอบเรียบ</h3><div class="chips">${Object.entries(PATTERNS).map(([k, l]) => chip(l, PO.pat === k && !framed(), 'poSet', { k: 'pat', v: k }, `<i class="sw sw-${k}"></i>`)).join('')}</div>`; },
  filter() { return `<div class="filts">${Object.entries(FILTERS).map(([k, f]) => `<button type="button" data-act="poSet" data-k="filter" data-v="${k}" aria-pressed="${PO.filter === k}"><canvas data-f="${k}" width="120" height="120"></canvas>${f.th}</button>`).join('')}</div>`; },
  sticker: () => tray(),
  text() { return `<div class="form"><label class="fld"><span>เขียนใต้รูป</span><input id="po-cap" maxlength="40" value="${esc(PO.cap)}"></label><div class="two"><label class="fld"><span>วันที่</span><input type="date" id="po-date" value="${PO.date}"></label><label class="fld"><span>สถานที่</span><input id="po-place" maxlength="30" value="${esc(PO.place)}"></label></div><fieldset><legend>ตราวันที่</legend><div class="chips">${[['film', 'บนฟิล์ม'], ['line', 'ใต้ข้อความ'], ['none', 'ไม่ใส่']].map(([v, l]) => chip(l, PO.stamp === v, 'poSet', { k: 'stamp', v })).join('')}</div></fieldset></div>`; },
};
function poPanel() {
  const n = poShape().cells.length; PO.act = Math.min(PO.act, n - 1); const p = PO.ph[PO.act];
  $('#po-b').innerHTML = POP[poTab](p, n);
  if (poTab === 'photo') {
    $('#po-up').onchange = async e => { try { Object.assign(PO.ph[PO.act], { src: await readPhoto(e.target.files[0]), z: 1, x: 0, y: 0 }); poPanel(); stage.draw(); } catch (x) { toast(x.message, 'bad'); } };
    $('#po-z').oninput = e => { p.z = +e.target.value; stage.draw(); };
  }
  if (poTab === 'filter') loadImg(p.src).then(im => $$('[data-f]').forEach(c => shot(c.getContext('2d'), im, c.dataset.f, 0, 0, 120, 120, 1, 0, 0, 160))).catch(() => {});
  if (poTab === 'text') for (const k of ['cap', 'date', 'place']) $(`#po-${k}`).oninput = e => { PO[k] = e.target.value; stage.draw(); };
}
Object.assign(ACT, {
  poTab(el) { poTab = el.dataset.k; $$('#po-t button').forEach(b => b.setAttribute('aria-pressed', b === el)); poPanel(); },
  poCell(el) { PO.act = +el.dataset.i; poPanel(); },
  poSample(el) { Object.assign(PO.ph[PO.act], { src: el.dataset.src, z: 1, x: 0, y: 0 }); stage.draw(); },
  poSet(el) { const { k, v } = el.dataset; PO[k] = v; if (k === 'frame') PO.layout = 'one'; if (k === 'pat') PO.frame = ''; const { w, h } = poShape(); PO.objs.forEach(o => { o.x = Math.min(o.x, w - 60); o.y = Math.min(o.y, h - 60); }); poPanel(); stage.draw(); },
  async poSave() {
    try {
      const c = await stage.snap(560); S.polas.unshift({ id: uid(), url: c.toDataURL('image/jpeg', .85), cap: PO.cap, date: PO.date, place: PO.place });
      if (!save()) return void S.polas.shift();
      PO = null; go('#/memories?tab=polas'); toast('บันทึกลงความทรงจำแล้ว');
    } catch { toast('บันทึกรูปนี้ไม่ได้ ลองเปลี่ยนรูปแล้วบันทึกอีกครั้ง', 'bad'); }
  },
  poExport: () => exportImg('little-trip-polaroid.png'),
});

// ---------- Memories ----------
VIEWS.memories = (_, q) => {
  const polas = q.tab === 'polas', albs = q.tab === 'albums', pages = [...S.pages].sort((a, b) => b.date.localeCompare(a.date));
  const wall = () => S.polas.length ? `<div class="wall">${S.polas.map((p, i) => `<figure style="--r:${[-2, 1.5, -1, 2][i % 4]}deg"><img src="${esc(p.url)}" alt="${esc(p.cap || 'โพลารอยด์')}"><figcaption><span>${p.date ? fmt(p.date) : ''} ${esc(p.place)}</span>${iconBtn('download', 'ดาวน์โหลด', 'getPola', { id: p.id })}${iconBtn('trash', 'ลบโพลารอยด์', 'delPola', { id: p.id })}</figcaption></figure>`).join('')}</div>` : empty('d1', 'ยังไม่มีโพลารอยด์', 'เลือกรูปหนึ่งใบ ใส่กรอบ แล้วแปะสติกเกอร์', link('ทำใบแรก', '#/polaroid', { icon: 'camera' }));
  const books = () => pages.length ? `<div class="books">${pages.map(p => `<a class="bookc" href="#/diary/${p.id}"><canvas data-page="${p.id}" aria-hidden="true"></canvas><b>${esc(p.title || 'ยังไม่มีชื่อ')}</b><span>${fmt(p.date)} ${esc(p.place)}</span></a>`).join('')}</div>` : empty('f42', 'สมุดยังว่าง', 'แปะรูปจากทริป แล้วเขียนไว้สักสองบรรทัด', btn('เขียนหน้าแรก', 'newPage', { icon: 'book' }));
  return { title: 'Memories', html: `<header class="page-h split"><div><h1>ความทรงจำ</h1><p>ไดอารี่ โพลารอยด์ และอัลบั้มรูปของทุกทริป</p></div><div class="acts">${albs ? btn('สร้างอัลบั้ม', 'newAlbum', { icon: 'plus' }) : btn('เขียนหน้าใหม่', 'newPage', { icon: 'book' })}${link('ทำโพลารอยด์', '#/polaroid', { icon: 'camera', kind: 'soft' })}${S.trips.length ? link('เขียนกับเพื่อน', `#/trip/${(S.trips.find(x => phase(x) === 'now') || S.trips.find(x => phase(x) === 'past') || S.trips[0]).id}/moments`, { icon: 'users', kind: 'ghost' }) : ''}</div></header>
    <nav class="tabs" aria-label="ประเภทความทรงจำ"><a href="#/memories" ${polas || albs ? '' : 'aria-current="page"'}>${ic('book', 19)}ไดอารี่</a><a href="#/memories?tab=polas" ${polas ? 'aria-current="page"' : ''}>${ic('image', 19)}โพลารอยด์</a><a href="#/memories?tab=albums" ${albs ? 'aria-current="page"' : ''}>${ic('camera', 19)}อัลบั้ม</a></nav>${albs ? albumList() : polas ? wall() : books()}`,
    mount() { showPics($('#main')); $$('canvas[data-page]').forEach(c => { const pg = S.pages.find(x => x.id === c.dataset.page); new Stage(c, { size: () => [1080, 1350], back: g => pageBack(g, pg), objs: pg.objs, still: true }); }); } };
};
Object.assign(ACT, {
  newPage() { const t = S.trips.find(x => phase(x) === 'now') || S.trips.find(x => phase(x) === 'past'), p = { id: uid(), paper: 'grid', title: '', date: today(), place: t ? CITIES[t.city].th : '', note: '', objs: [] }; S.pages.push(p); save(); go(`#/diary/${p.id}`); },
  getPola(el) { const p = S.polas.find(x => x.id === el.dataset.id); Object.assign(document.createElement('a'), { href: p.url, download: 'little-trip-polaroid.jpg' }).click(); },
  delPola(el) { const i = S.polas.findIndex(x => x.id === el.dataset.id), [p] = S.polas.splice(i, 1); save(); render(true); toast('ลบโพลารอยด์แล้ว', 'ok', () => { S.polas.splice(i, 0, p); save(); render(true); }); },
});

// ---------- Diary ----------
const PAPERS = { plain: 'เรียบ', grid: 'ตาราง', dot: 'จุด', line: 'เส้นบรรทัด', check: 'กรอบลายตาราง' };
const TINTS = { white: ['ขาว', '#FFFFFF', '#DEDCE2'], cream: ['ครีม', '#FFFCF8', '#F3E2D8'], pink: ['ชมพู', '#FBE4E9', '#F1C3CE'], butter: ['เนย', '#FDF3CF', '#EBD898'], mint: ['มิ้นต์', '#E4F3E6', '#BCDCC2'], sky: ['ฟ้า', '#E1F0F8', '#B5D5E7'], lilac: ['ม่วง', '#EEE6F7', '#CFBFE4'], kraft: ['คราฟท์', '#E9D8BF', '#CFB997'] };
// หน้าเก่าที่ใช้กระดาษ "ชมพู" คือจุดบนพื้นชมพู
const paperOf = p => p.paper === 'pink' ? ['dot', 'pink'] : [p.paper, Object.hasOwn(TINTS, p.tint) ? p.tint : 'cream'];
function paper(g, kind, tint, w = 1080, h = 1350) {
  const [, bg, ln] = TINTS[tint]; g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = ln;
  if (kind === 'grid') for (let i = 45; i < h; i += 45) { g.fillRect(0, i, w, 3); g.fillRect(i, 0, 3, h); }
  if (kind === 'dot') for (let y = 45; y < h; y += 45) for (let x = 45; x < w; x += 45) g.fillRect(x - 3, y - 3, 7, 7);
  if (kind === 'line') for (let y = 230; y < h; y += 56) g.fillRect(60, y, w - 120, 3);
  if (kind === 'check') { for (let y = 0; y < h; y += 40) for (let x = 0; x < w; x += 40) { const n = (x / 40 % 2) + (y / 40 % 2); if (n) { g.globalAlpha = n / 2; g.fillRect(x, y, 40, 40); } } g.globalAlpha = 1; pxBox(g, 52, 52, w - 104, h - 104, bg); }
}
/** เทมเพลต: ชื่อ, กระดาษ, สี, ช่องรูป [x, y, กว้าง, เอียง], สติกเกอร์ [รหัส, x, y, กว้าง, เอียง] */
const TEMPLATES = {
  none: ['หน้าโล่ง', '', '', [], []],
  one: ['รูปใหญ่ใบเดียว', 'plain', 'white', [[540, 640, 640, -2]], [['g27', 830, 300, 190, 12]]],
  two: ['สองรูปเอียง ๆ', 'grid', 'white', [[310, 520, 440, -5], [765, 700, 440, 4]], [['g12', 800, 380, 120, 10], ['g12', 250, 860, 90, -12]]],
  four: ['สมุดภาพสี่ช่อง', 'plain', 'sky', [[330, 440, 340, 0], [750, 440, 340, 0], [330, 860, 340, 0], [750, 860, 340, 0]], [['j4', 900, 130, 220, 0]]],
  strip: ['สามรูปกับเรื่องยาว', 'line', 'butter', [[206, 430, 290, -3], [540, 450, 290, 2], [874, 430, 290, -2]], [['g27', 930, 130, 160, 10]]],
  letter: ['จดหมายถึงกัน', 'line', 'pink', [], [['g12', 930, 150, 130, 8], ['g27', 150, 330, 150, -10]]],
};
async function pageBack(g, p) {
  paper(g, ...paperOf(p));
  await fontsReady(p.title + p.note + p.place); g.textAlign = 'left';
  g.fillStyle = p.title ? INK : '#B39A8F'; g.font = `600 62px ${HAND}`; g.fillText(p.title || 'ชื่อหน้านี้', 84, 150, 780);
  g.fillStyle = '#8A3F54'; g.font = `400 34px ${HAND}`; g.fillText([fmt(p.date, { day: 'numeric', month: 'long', year: 'numeric' }), p.place].filter(Boolean).join(' ที่'), 84, 206, 780);
  g.fillStyle = INK; g.font = `400 38px ${HAND}`; const L = p.note ? wrapText(g, p.note, 760) : []; L.forEach((l, i) => g.fillText(l, 84, 1290 - (L.length - 1 - i) * 56));
}
let pageNow;
VIEWS.diary = id => {
  const p = S.pages.find(x => x.id === id); if (!p) return notFound(); pageNow = p;
  return { title: p.title || 'ไดอารี่', back: '#/memories', html: `<div class="studio"><div class="canvas-w"><canvas id="cv" tabindex="0" aria-label="หน้าไดอารี่ ลากรูปและสติกเกอร์เพื่อจัดตำแหน่ง"></canvas></div><div class="tools"><h1>แต่งหน้าไดอารี่</h1>
    <h3>กระดาษ</h3><div class="chips">${Object.entries(PAPERS).map(([k, l]) => chip(l, paperOf(p)[0] === k, 'dPaper', { k })).join('')}</div>
    <div class="chips" role="group" aria-label="สีกระดาษ">${Object.entries(TINTS).map(([k, [l, c]]) => `<button type="button" class="dye" style="--c:${c}" data-act="dTint" data-k="${k}" aria-pressed="${paperOf(p)[1] === k}" aria-label="${l}" title="${l}"></button>`).join('')}</div>
    <h3>เทมเพลต</h3><div class="filts temps">${Object.entries(TEMPLATES).map(([k, t]) => `<button type="button" data-act="dTemp" data-k="${k}" aria-pressed="${(p.temp || 'none') === k}"><canvas data-t="${k}" width="216" height="270"></canvas>${t[0]}</button>`).join('')}</div>
    <h3>เขียน</h3><div class="form"><label class="fld"><span>ชื่อหน้า</span><input id="d-title" maxlength="40" value="${esc(p.title)}" placeholder="เช่น วันที่ลมเย็น"></label><div class="two"><label class="fld"><span>วันที่</span><input type="date" id="d-date" value="${p.date}"></label><label class="fld"><span>สถานที่</span><input id="d-place" maxlength="40" value="${esc(p.place)}"></label></div><label class="fld"><span>เรื่องของวันนั้น</span><textarea id="d-note" rows="4" maxlength="400">${esc(p.note)}</textarea></label></div>
    <h3>แปะรูป</h3>${upload('d-up')}${S.polas.length ? `<div class="samples">${S.polas.slice(0, 8).map(x => `<button type="button" data-act="dPhoto" data-src="${esc(x.url)}" aria-label="แปะโพลารอยด์ ${esc(x.cap)}"><img src="${esc(x.url)}" alt=""></button>`).join('')}</div>` : ''}${samplePick('dPhoto')}<label class="fld" id="d-capw" hidden><span>ข้อความใต้รูปที่เลือก</span><input id="d-cap" maxlength="30"></label>
    <h3>สติกเกอร์</h3>${tray()}
    <div class="acts end">${btn('แชร์หรือบันทึกรูป', 'dExport', { icon: 'share' })}${btn('ลบหน้านี้', 'dDel', { icon: 'trash', kind: 'ghost', data: { id } })}</div><p class="hint">ทุกอย่างที่แก้ถูกบันทึกให้ทันที</p></div></div>`,
    mount() {
      $$('[data-t]').forEach(tempThumb);
      stage = new Stage($('#cv'), { size: () => [1080, 1350], back: g => pageBack(g, p), objs: p.objs, changed: save, picked(o) { $('#d-capw').hidden = o?.t !== 'photo'; if (o?.t === 'photo') $('#d-cap').value = o.cap || ''; } });
      for (const k of ['title', 'date', 'place', 'note']) $(`#d-${k}`).oninput = e => { if (k === 'date' && !e.target.value) return; p[k] = e.target.value; stage.draw(); save(); };
      $('#d-cap').oninput = e => { if (stage.sel) { stage.sel.cap = e.target.value; stage.flat(); save(); } };
      $('#d-up').onchange = async e => { try { addPhoto(await readPhoto(e.target.files[0], 800)); } catch (x) { toast(x.message, 'bad'); } e.target.value = ''; };
    } };
};
async function tempThumb(c) {
  const [, kind, tint, photos, st] = TEMPLATES[c.dataset.t], g = c.getContext('2d'); g.scale(.2, .2); paper(g, kind || 'plain', tint || 'cream');
  const at = (x, y, r, f) => { g.save(); g.translate(x, y); g.rotate(r * Math.PI / 180); f(); g.restore(); };
  for (const [x, y, w, r] of photos) at(x, y, r, () => paintPhoto(g, null, w, w * 1.14));
  for (const [id, x, y, w, r] of st) { const i = await loadImg(SPR[id]), h = w * i.height / i.width; at(x, y, r, () => g.drawImage(i, -w / 2, -h / 2, w, h)); }
}
const addPhoto = src => {
  const o = stage.sel?.t === 'photo' && !stage.sel.src ? stage.sel : stage.objs.find(x => x.t === 'photo' && !x.src); // ช่องว่างของเทมเพลตมาก่อน
  if (o) { o.src = src; save(); return stage.draw(); }
  return stage.add({ t: 'photo', src, x: 540 + (Math.random() - .5) * 260, y: 640 + (Math.random() - .5) * 200, w: 430, r: Math.round((Math.random() - .5) * 12), cap: '' });
};
const dPress = () => { const [k, c] = paperOf(pageNow); for (const [a, v] of [['dPaper', k], ['dTint', c], ['dTemp', pageNow.temp || 'none']]) $$(`[data-act=${a}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === v)); };
Object.assign(ACT, {
  // รูปที่แปะไว้แล้วย้ายเข้าช่อง สติกเกอร์ที่แปะเองอยู่ที่เดิม ของตกแต่งจากเทมเพลตก่อนหน้าถูกแทนที่
  dTemp(el) {
    const [, kind, tint, photos, st] = TEMPLATES[el.dataset.k], p = pageNow, was = JSON.stringify([p.paper, p.tint, p.temp, p.objs]);
    const mine = p.objs.filter(o => o.t === 'photo' ? o.src : !o.tp), pics = mine.filter(o => o.t === 'photo');
    photos.forEach(([x, y, w, r], i) => pics[i] ? Object.assign(pics[i], { x, y, w, r }) : mine.unshift({ t: 'photo', src: '', x, y, w, r, cap: '' }));
    st.forEach(([id, x, y, w, r]) => mine.push({ t: 'sticker', id, x, y, w, r, tp: 1 }));
    const put = l => { p.objs.splice(0, p.objs.length, ...l); if (pageNow === p && $('#d-capw')) { stage.pick(null); dPress(); stage.draw(); } save(); };
    if (kind) Object.assign(p, { paper: kind, tint });
    p.temp = el.dataset.k; put(mine);
    toast(`ใช้เทมเพลต${TEMPLATES[p.temp][0]}แล้ว`, 'ok', () => { const [paper, tint, temp, l] = JSON.parse(was); Object.assign(p, { paper, tint, temp }); put(l); });
  },
  dTint(el) { pageNow.paper = paperOf(pageNow)[0]; pageNow.tint = el.dataset.k; dPress(); stage.draw(); save(); },
  dPhoto: el => addPhoto(el.dataset.src),
  dPaper(el) { pageNow.tint = paperOf(pageNow)[1]; pageNow.paper = el.dataset.k; dPress(); stage.draw(); save(); },
  dExport: () => exportImg('little-trip-diary.png'),
  dDel(el) { const i = S.pages.findIndex(p => p.id === el.dataset.id), [p] = S.pages.splice(i, 1); save(); go('#/memories'); toast('ลบหน้าไดอารี่แล้ว', 'ok', () => { S.pages.splice(i, 0, p); save(); render(); }); },
});

// ---------- โปรไฟล์ + แต่งตัว ----------
const eachMe = fn => S.trips.forEach(t => t.members.forEach(m => m.role === 'owner' && fn(m)));
VIEWS.profile = () => {
  const favs = S.favs.map(i => PLACE[i]).filter(Boolean), n = travelStats();
  return { title: 'Profile', html: `<header class="page-h"><h1>โปรไฟล์</h1><p><span class="nb">ไปมาแล้ว ${n.cities.size} เมือง</span> <span class="nb">บันทึกไว้ ${favs.length} ที่</span> <span class="nb">เก็บ ${n.memories} ความทรงจำ</span></p></header>
    <section class="paper-card meet"><img class="bob" src="${Pixel.charUrl(S.user.char)}" alt="ตัวจิ๋วของคุณ"><div><h2>${esc(S.user.name)}</h2><p>ตัวจิ๋วตัวนี้จะไปโผล่ในทุกฉากของทริป</p><div class="acts">${link('เข้าห้องแต่งตัว', '#/dress', { icon: 'edit' })}${link('เล่นเกม', '#/play', { icon: 'heart', kind: 'soft' })}</div><form class="inline" data-submit="saveName"><input name="v" maxlength="24" required value="${esc(S.user.name)}" aria-label="ชื่อของคุณ">${btn('บันทึกชื่อ', '', { type: 'submit', kind: 'ghost' })}</form></div></section>
    ${section('ที่บันทึกไว้', favs.length ? `<div class="rail minis">${favs.map(placeMini).join('')}</div>` : empty('heart', 'ยังไม่ได้บันทึกที่ไหน', 'กดหัวใจบนการ์ดร้าน แล้วจะเจออีกครั้งตรงนี้', link('หาที่น่าไป', '#/explore')))}
    ${installCard()}
    ${keepCard()}
    <section class="paper-card"><h2>เกี่ยวกับแอปนี้</h2><p>ข้อมูลเก็บในเบราว์เซอร์เครื่องนี้เท่านั้น ร้าน คะแนน และราคาเป็นข้อมูลตัวอย่าง ส่วนที่เที่ยวเป็นสถานที่จริง</p><div class="acts">${link('ดู design system', '#/design', { kind: 'soft' })}${btn(S.user.still ? 'ให้ตัวละครขยับ' : 'หยุดการขยับ', 'moveSet', { kind: 'ghost' })}${btn('เริ่มใหม่ด้วยข้อมูลตัวอย่าง', 'reset', { icon: 'reset', kind: 'ghost' })}</div></section>` };
};
SUBMIT.saveName = f => { const v = formData(f).v.trim(), old = S.user.name; if (!v) return; eachMe(m => m.name = v); S.trips.forEach(t => t.days.forEach(d => itemsOf(d).forEach(x => { x.love = (x.love || []).map(n => n === old ? v : n); }))); S.trips.forEach(t => (t.moments || []).forEach(m => { if (m.by === old) m.by = v; m.love = m.love.map(n => n === old ? v : n); })); S.user.name = v; save(); render(true); toast('บันทึกชื่อแล้ว'); };
ACT.reset = () => sheet('เริ่มใหม่ทั้งหมดไหม', `<p>ทริป รายจ่าย ไดอารี่ โพลารอยด์ และอัลบั้มรูปที่คุณสร้างจะถูกลบถาวร แล้วกลับเป็นข้อมูลตัวอย่าง</p><div class="sheet-foot">${btn('เก็บไว้', 'closeSheet', { kind: 'ghost' })}${btn('ลบแล้วเริ่มใหม่', 'resetYes', { icon: 'trash' })}</div>`);
ACT.resetYes = async () => { await Pics.clear().catch(() => {}); localStorage.removeItem(KEY); location.hash = '#/home'; location.reload(); };

// ---------- Design system ----------
VIEWS.design = () => ({ title: 'Design system', back: '#/profile', html: `<header class="page-h"><h1>Design system</h1><p>Pixel 8-bit Korean Pastel</p></header>
  ${section('สี', `<div class="swatches">${[['Warm Cream', '#FFF8F0', 'พื้นหลัก'], ['Baby Pink', '#F4C8D2', 'ปุ่มหลัก'], ['Dusty Rose', '#D995A5', 'เงาและเส้นทาง'], ['Butter Yellow', '#F8E5A6', 'เน้นวันนี้'], ['Milky Lilac', '#DCD0F0', 'ป้ายและเงาการ์ด'], ['Soft Brown', '#8D756A', 'เส้นรอง'], ['Warm White', '#FFFCF8', 'การ์ด'], ['Cocoa Ink', '#5A443C', 'ตัวอักษรและขอบ']].map(([n, c, u]) => `<div><i style="background:${c}"></i><b>${n}</b><span>${c}</span><span>${u}</span></div>`).join('')}</div>`)}
  ${section('ตัวอักษร', '<div class="paper-card"><h2>Chakra Petch หัวเรื่องและเนื้อหา</h2><p class="count"><b>0123</b><span>Jersey 10 ตัวเลข</span></p><p class="hand">Mali ลายมือสำหรับโน้ตและแคปชัน</p></div>')}
  ${section('ปุ่มและตัวเลือก', `<div class="acts">${btn('ปุ่มหลัก', '')}${btn('ปุ่มรอง', '', { kind: 'soft' })}${btn('ปุ่มเงียบ', '', { kind: 'ghost' })}${chip('เลือกอยู่', true, '')}${chip('ยังไม่เลือก', false, '')}</div>`)}
  ${section('สถานะ ว่าง กำลังโหลด สำเร็จ ผิดพลาด', `<div class="grid"><div>${empty('suitcase', 'ยังไม่มีทริป', 'บอกเสมอว่าทำอะไรต่อได้', link('สร้างทริป', '#/plan'))}</div>${skeleton(1)}<div class="demo"><div class="toast ok">${ic('check', 20)}<span>บันทึกแล้ว</span></div><div class="toast bad">${ic('x', 20)}<span>ใช้ตำแหน่งไม่ได้ เปิดสิทธิ์แล้วลองอีกครั้ง</span></div></div></div>`)}
  ${section('ฉากของแต่ละวัน', `<div class="scenes">${Pixel.PICK().map(([k, s]) => `<figure><img class="scene" src="${Pixel.scene(k, [S.user.char, { sp: 'i2' }])}" alt="">${s.th}</figure>`).join('')}</div>`)}` });
