/* หน้า Memories, Diary, Profile, Design system */
// ---------- Memories ----------
let bookN = 6;
/** หน้าใหม่อยู่บน แยกหัวเดือน วาดเฉพาะที่โชว์ */
function bookList() {
  const all = [...S.pages].sort((a, b) => b.date.localeCompare(a.date)), month = p => fmt(p.date, { month: 'long', year: 'numeric' }), groups = new Map();
  all.slice(0, bookN).forEach(p => groups.set(month(p), [...(groups.get(month(p)) || []), p]));
  return [...groups].map(([m, l]) => `<h2 class="month">${m} <small>${all.filter(p => month(p) === m).length} หน้า</small></h2><div class="books">${l.map(p => `<a class="bookc" href="#/diary/${p.id}"><canvas data-page="${p.id}" aria-hidden="true"></canvas><b>${esc(p.title || 'ยังไม่มีชื่อ')}</b><span>${fmt(p.date)} ${esc(p.place)}</span></a>`).join('')}</div>`).join('')
    + (all.length > bookN ? `<div class="acts mid">${btn(`ดูเพิ่มอีก ${all.length - bookN} หน้า`, 'moreBooks', { kind: 'ghost' })}</div>` : '');
}
VIEWS.memories = (_, q) => {
  const albs = q.tab === 'albums', polas = !albs && q.tab !== 'diary', pages = [...S.pages].sort((a, b) => b.date.localeCompare(a.date));
  const wall = () => {
    if (!S.polas.length) return empty('d1', 'ยังไม่มีโพลารอยด์', 'เลือกรูปหนึ่งใบ ใส่กรอบ แล้วแปะสติกเกอร์', link('ทำใบแรก', '#/polaroid', { icon: 'camera' }));
    const by = {};
    for (const p of [...S.polas].sort((a, b) => (b.date || '').localeCompare(a.date || ''))) (by[p.date ? fmt(p.date, { month: 'long', year: 'numeric' }) : 'ไม่ได้ใส่วันที่'] ||= []).push(p);
    return Object.entries(by).map(([m, l]) => `<section class="pmonth"><h2>${m} <small>${l.length} ใบ</small></h2><div class="pwall">${l.map(p => `<button type="button" class="pthumb" data-act="openPola" data-id="${p.id}" aria-label="เปิดโพลารอยด์ ${esc(p.cap || (p.date ? fmt(p.date) : ''))}">${polaImg(p, ' loading="lazy"')}</button>`).join('')}</div></section>`).join('');
  };
  const books = () => pages.length ? bookList() : empty('f42', 'สมุดยังว่าง', 'แปะรูปจากทริป แล้วเขียนไว้สักสองบรรทัด', btn('เขียนหน้าแรก', 'newPage', { icon: 'book' }));
  const acts = albs ? (S.albums?.length ? btn('สร้างอัลบั้ม', 'newAlbum', { icon: 'plus' }) : '')
    : polas ? (S.polas.length ? link('ทำโพลารอยด์', '#/polaroid', { icon: 'camera' }) : '')
      : (pages.length ? btn('เขียนหน้าใหม่', 'newPage', { icon: 'book' }) : '') + (S.trips.length ? link('เขียนกับเพื่อน', `#/trip/${(S.trips.find(x => phase(x) === 'now') || S.trips[0]).id}/moments`, { icon: 'users', kind: 'ghost' }) : '');
  return { title: 'Memories', html: `<header class="page-h split"><div><h1>ความทรงจำ</h1><p>ไดอารี่ โพลารอยด์ และอัลบั้มรูปของทุกทริป</p></div></header>
    <nav class="tabs memo" aria-label="ประเภทความทรงจำ"><a href="#/memories" ${polas ? 'aria-current="page"' : ''}>${ic('image', 19)}โพลารอยด์</a><a href="#/memories?tab=diary" ${polas || albs ? '' : 'aria-current="page"'}>${ic('book', 19)}ไดอารี่</a><a href="#/memories?tab=albums" ${albs ? 'aria-current="page"' : ''}>${ic('camera', 19)}อัลบั้ม</a></nav>${acts ? `<div class="acts tap memo-acts">${acts}</div>` : ''}${albs ? albumList() : polas ? wall() : books()}`,
    mount() { showPics($('#main')); $$('canvas[data-page]').forEach(c => { const pg = S.pages.find(x => x.id === c.dataset.page); new Stage(c, { size: () => [1080, 1350], back: g => pageBack(g, pg), objs: pg.objs, still: true }); }); } };
};
/** โพลารอยด์ที่เก็บไว้ -> ไฟล์ PNG แล้วส่งต่อให้บันทึกหรือแชร์ */
async function polaOut(el, send) {
  const p = S.polas.find(x => x.id === el.dataset.id), href = p.url || await Pics.url(p.id); if (!href) return toast('ไม่พบรูปใบนี้', 'bad');
  const im = await loadImg(href), c = newCanvas(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0);
  await send(await pngFile(tight(c), 'little-trip-polaroid.png'));
}
Object.assign(ACT, {
  newPage() { const t = S.trips.find(x => phase(x) === 'now') || S.trips.find(x => phase(x) === 'past'), p = { id: uid(), paper: 'line', tint: 'white', title: '', date: today(), place: t ? CITIES[t.city].th : '', note: '', objs: [] }; S.pages.push(p); dWas = { id: p.id, json: JSON.stringify(p), fresh: true }; save(); go(`#/diary/${p.id}`); },
  openPola(el) {
    const p = S.polas.find(x => x.id === el.dataset.id), when = [p.date && fmt(p.date), esc(p.place)].filter(Boolean).join(' ');
    showPics(sheet('โพลารอยด์', `<div class="pview">${polaImg(p)}${when ? `<p>${when}</p>` : ''}${p.ed ? btn('แก้ไข', 'editPola', { icon: 'edit', data: { id: p.id } }) : '<p class="hint">ใบนี้บันทึกไว้ก่อนมีปุ่มแก้ไข เลยแก้ต่อไม่ได้</p>'}<div class="acts">${btn('บันทึกลงเครื่อง', 'getPola', { icon: 'download', kind: 'soft', data: { id: p.id } })}${btn('แชร์', 'sharePola', { icon: 'share', kind: 'soft', data: { id: p.id } })}${btn('ลบ', 'delPola', { icon: 'trash', kind: 'ghost', data: { id: p.id } })}</div></div>`));
  },
  async editPola(el) {
    const id = el.dataset.id, u = await Pics.url(`st-${id}`);
    if (!u) return toast('ไม่พบข้อมูลสำหรับแก้ใบนี้', 'bad');
    const state = await (await fetch(u)).json();
    if (!PO?.id) poDraft = PO;
    PO = { ...state, id }; poWas = JSON.stringify(PO); closeSheet(); go(`#/polaroid?edit=${id}`);
  },
  getPola: el => polaOut(el, downloadFile),
  sharePola: el => polaOut(el, shareFile),
  delPola(el) { closeSheet(); const i = S.polas.findIndex(x => x.id === el.dataset.id), [p] = S.polas.splice(i, 1); save(); render(true); toast('ลบโพลารอยด์แล้ว', 'ok', () => { S.polas.splice(i, 0, p); save(); render(true); }); },
});

// ---------- Diary ----------
const PAPERS = { plain: 'เรียบ', grid: 'ตาราง', dot: 'จุด', line: 'เส้นบรรทัด', };
const TINTS = { white: ['ขาว', '#FFFFFF', '#DEDCE2'], cream: ['ครีม', '#FFFCF8', '#F3E2D8'], pink: ['ชมพู', '#FBE4E9', '#F1C3CE'], butter: ['เนย', '#FDF3CF', '#EBD898'], mint: ['มิ้นต์', '#E4F3E6', '#BCDCC2'], sky: ['ฟ้า', '#E1F0F8', '#B5D5E7'], lilac: ['ม่วง', '#EEE6F7', '#CFBFE4'], kraft: ['คราฟท์', '#E9D8BF', '#CFB997'] };
// หน้าเก่าที่ใช้กระดาษ "ชมพู" คือจุดบนพื้นชมพู
const paperOf = p => p.paper === 'pink' ? ['dot', 'pink'] : [Object.hasOwn(PAPERS, p.paper) ? p.paper : 'grid', Object.hasOwn(TINTS, p.tint) ? p.tint : 'white'];
/** ลายเส้นในช่องเขียน */
function paper(g, kind, tint) {
  const [, bg, ln] = TINTS[tint], [x, y, w, h] = [32, 208, 944, 1028];
  g.fillStyle = bg; g.fillRect(x, y, w, h); g.fillStyle = ln;
  if (kind === 'grid') { for (let i = y + 45; i < y + h; i += 45) g.fillRect(x, i, w, 3); for (let i = x + 45; i < x + w; i += 45) g.fillRect(i, y, 3, h); }
  if (kind === 'dot') for (let b = y + 45; b < y + h; b += 45) for (let a = x + 45; a < x + w; a += 45) g.fillRect(a - 3, b - 3, 7, 7);
  if (kind === 'line') for (let b = 388; b < y + h; b += 56) g.fillRect(x + 28, b, w - 56, 3);
}
/** กรอบหน้าต่างพิกเซลสีชมพู: ปุ่มย่อ ขยาย ปิด แถบเมนู และแถบเลื่อน */
function windowFrame(g) {
  const ink = '#1F1416', rect = (x, y, w, h, fill, line = 6) => { g.fillStyle = ink; g.fillRect(x, y, w, h); g.fillStyle = fill; g.fillRect(x + line, y + line, w - line * 2, h - line * 2); };
  rect(0, 0, 1080, 1350, '#FBBDD1', 5);
  [820, 900, 980].forEach((x, i) => {
    rect(x, 28, 70, 70, '#FFFBF0', 7); g.fillStyle = ink;
    if (i === 0) g.fillRect(x + 18, 59, 34, 11);
    if (i === 1) { g.fillRect(x + 17, 45, 36, 36); g.fillStyle = '#FFFBF0'; g.fillRect(x + 24, 55, 22, 19); }
    if (i === 2) for (const [a, b] of [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [4, 0], [3, 1], [1, 3], [0, 4]]) g.fillRect(x + 17 + a * 7, 46 + b * 7, 9, 8);
  });
  rect(22, 118, 1036, 1210, '#FFDCE7', 10); rect(28, 124, 1024, 84, '#FDEBD5', 4);
  rect(28, 204, 952, 1036, '#FFFFFF', 4); rect(976, 204, 76, 1036, '#FFDCE7', 4); rect(28, 1236, 952, 86, '#FFDCE7', 4); rect(976, 1236, 76, 86, '#FBC9D9', 4);
  g.strokeStyle = ink; g.lineWidth = 10; g.lineCap = 'square'; g.lineJoin = 'miter';
  for (const pts of [[[998, 250], [1014, 234], [1030, 250]], [[998, 1194], [1014, 1210], [1030, 1194]], [[74, 1263], [58, 1279], [74, 1295]], [[934, 1263], [950, 1279], [934, 1295]]]) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); }
}
const MENU = 'File      Edit      Format      View      Help';
/** สีตัวอักษรของหน้าไดอารี่ เลือกได้เฉพาะสีที่อ่านออกบนพื้นอ่อน */
const PENS = { '': 'น้ำตาล', '#1F1416': 'ดำ', '#B23A5E': 'ชมพูเข้ม', '#B4232C': 'แดง', '#B45A12': 'ส้ม', '#3F6E4C': 'เขียว', '#2F5A9E': 'น้ำเงิน', '#6B4A9E': 'ม่วง' };
const pageFont = (p, px, w) => Object.hasOwn(FACES, p.face) ? faceFont(p.face, px) : `${w} ${px}px ${HAND}`;
async function pageBack(g, p) {
  const text = p.title + p.note + p.place + 'ชื่อหน้านี้', ink = Object.hasOwn(PENS, p.ink) && p.ink;
  await fontsReady(text + MENU); await document.fonts.load(pageFont(p, 40, 400), text).catch(() => {});
  windowFrame(g); paper(g, ...paperOf(p));
  g.textAlign = 'left'; g.fillStyle = '#1F1416'; g.font = `600 58px ${PIXEL}`; g.fillText(MENU, 56, 184, 920);
  g.fillStyle = p.title ? ink || INK : '#B39A8F'; g.font = pageFont(p, 58, 600); g.fillText(p.title || 'ชื่อหน้านี้', 72, 290, 860);
  g.fillStyle = ink || '#8A3F54'; g.font = pageFont(p, 32, 400); g.fillText([fmt(p.date, { day: 'numeric', month: 'long', year: 'numeric' }), p.place].filter(Boolean).join(' ที่'), 72, 344, 860);
  g.fillStyle = ink || INK; g.font = pageFont(p, 38, 400); const L = p.note ? wrapText(g, p.note, 840) : []; L.forEach((l, i) => g.fillText(l, 72, 1200 - (L.length - 1 - i) * 56));
}
let pageNow, dWas; // หน้าที่เปิดอยู่ กับสภาพก่อนเริ่มแก้รอบนี้
VIEWS.diary = id => {
  const p = S.pages.find(x => x.id === id); if (!p) return notFound(); pageNow = p;
  if (dWas?.id !== id) dWas = { id, json: JSON.stringify(p) };
  return { title: p.title || 'ไดอารี่', back: '#/memories?tab=diary', html: `<div class="studio"><div class="canvas-w bare"><canvas id="cv" tabindex="0" aria-label="หน้าไดอารี่ ลากรูปและสติกเกอร์เพื่อจัดตำแหน่ง"></canvas></div><div class="tools"><h1>แต่งหน้าไดอารี่</h1>
    <h3>กระดาษ</h3><div class="chips">${Object.entries(PAPERS).map(([k, l]) => chip(l, paperOf(p)[0] === k, 'dPaper', { k })).join('')}</div>
    <div class="chips" role="group" aria-label="สีกระดาษ">${Object.entries(TINTS).map(([k, [l, c]]) => `<button type="button" class="dye" style="--c:${c}" data-act="dTint" data-k="${k}" aria-pressed="${paperOf(p)[1] === k}" aria-label="${l}" title="${l}"></button>`).join('')}</div>
    <h3>เขียน</h3><h4>ฟอนต์</h4>${drop('ฟอนต์', faceRows([['', 'ลายมือกลม', 'Mali']]), p.face || '', 'dFace', v => `data-k="${v}"`)}
    <h4>สีตัวอักษร</h4>${drop('สีตัวอักษร', Object.entries(PENS).map(([c, l]) => [c, `<i style="--c:${c || '#5A443C'}"></i><small>${l}</small>`]), p.ink || '', 'dInk', v => `data-k="${v}"`)}
    <div class="form"><label class="fld"><span>ชื่อหน้า</span><input id="d-title" maxlength="40" value="${esc(p.title)}" placeholder="เช่น วันที่ลมเย็น"></label><div class="two"><label class="fld"><span>วันที่</span><input type="date" id="d-date" value="${p.date}"></label><label class="fld"><span>สถานที่</span><input id="d-place" maxlength="40" value="${esc(p.place)}"></label></div><label class="fld"><span>เรื่องของวันนั้น</span><textarea id="d-note" rows="4" maxlength="400">${esc(p.note)}</textarea></label></div>
    <h3>แปะรูป</h3>${upload('d-up')}${S.polas.length ? `<h4>จากโพลารอยด์ของฉัน</h4><div class="samples polas-pick">${S.polas.map(x => `<button type="button" data-act="dPola" data-id="${x.id}" aria-label="แปะโพลารอยด์ ${esc(x.cap)}">${polaImg(x, ' loading="lazy"')}</button>`).join('')}</div>` : `<p class="hint">ทำโพลารอยด์ไว้แล้ว จะหยิบมาแปะตรงนี้ได้</p>`}<label class="fld" id="d-capw" hidden><span>ข้อความใต้รูปที่เลือก</span><input id="d-cap" maxlength="30"></label>
    <h3>สติกเกอร์</h3>${tray()}
    <div class="acts end">${btn('แชร์หรือบันทึกรูป', 'dExport', { icon: 'share' })}${btn('ลบหน้านี้', 'dDel', { icon: 'trash', kind: 'ghost', data: { id } })}</div></div></div>${editBar('dSave', 'dCancel')}`,
    mount() {
      stage = new Stage($('#cv'), { size: () => [1080, 1350], back: g => pageBack(g, p), objs: p.objs, changed: save, picked(o) { $('#d-capw').hidden = o?.t !== 'photo'; if (o?.t === 'photo') $('#d-cap').value = o.cap || ''; } });
      for (const k of ['title', 'date', 'place', 'note']) $(`#d-${k}`).oninput = e => { if (k === 'date' && !e.target.value) return; p[k] = e.target.value; stage.draw(); save(); };
      $('#d-cap').oninput = e => { if (stage.sel) { stage.sel.cap = e.target.value; stage.flat(); save(); } };
      $$('[data-up=d-up]').forEach(i => i.onchange = async e => { try { addPhoto(await readPhoto(e.target.files[0], 800)); } catch (x) { toast(x.message, 'bad'); } e.target.value = ''; });
    } };
};
const addPhoto = (src, more) => stage.add({ t: 'photo', src, x: 500 + (Math.random() - .5) * 240, y: 700 + (Math.random() - .5) * 200, w: 430, r: Math.round((Math.random() - .5) * 12), cap: '', ...more });
const dPress = () => { const [k, c] = paperOf(pageNow); for (const [a, v] of [['dPaper', k], ['dTint', c]]) $$(`[data-act=${a}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === v)); };
Object.assign(ACT, {
  dTint(el) { pageNow.paper = paperOf(pageNow)[0]; pageNow.tint = el.dataset.k; dPress(); stage.draw(); save(); },
  dPhoto: el => addPhoto(el.dataset.src),
  async dPola(el) { // โพลารอยด์มีกรอบอยู่แล้ว แปะทั้งใบ
    const p = S.polas.find(x => x.id === el.dataset.id);
    addPhoto(el.dataset.src || p.url || await toData(await (await fetch(await Pics.url(p.id))).blob()), { bare: 1 });
  },
  moreBooks() { bookN += 9; render(true); },
  dPaper(el) { pageNow.tint = paperOf(pageNow)[1]; pageNow.paper = el.dataset.k; dPress(); stage.draw(); save(); },
  dExport: () => exportImg('little-trip-diary.png'),
  dFace(el) { pageNow.face = el.dataset.k; save(); return stage.draw(); },
  dInk(el) { pageNow.ink = el.dataset.k; save(); return stage.draw(); },
  dSave() { dWas = null; save(); go('#/memories?tab=diary'); toast('บันทึกหน้าไดอารี่แล้ว'); },
  dCancel() { askDrop(JSON.stringify(pageNow) !== dWas.json, 'dDrop'); },
  dDrop() {
    const i = S.pages.findIndex(p => p.id === dWas.id);
    if (dWas.fresh) S.pages.splice(i, 1); else S.pages[i] = JSON.parse(dWas.json); // หน้าที่เพิ่งสร้าง ยกเลิกแล้วไม่ต้องเก็บหน้าเปล่า
    dWas = null; save(); closeSheet(); go('#/memories?tab=diary');
  },
  dDel(el) { const i = S.pages.findIndex(p => p.id === el.dataset.id), [p] = S.pages.splice(i, 1); save(); go('#/memories?tab=diary'); toast('ลบหน้าไดอารี่แล้ว', 'ok', () => { S.pages.splice(i, 0, p); save(); render(); }); },
});

addEventListener('hashchange', () => { if (!location.hash.startsWith('#/diary/')) dWas = null; });

// ---------- โปรไฟล์ + แต่งตัว ----------
VIEWS.profile = () => {
  const favs = S.favs.map(i => PLACE[i]).filter(Boolean), n = travelStats();
  return { title: 'Profile', html: `<header class="page-h"><h1>โปรไฟล์</h1><p><span class="nb">ไปมาแล้ว ${n.cities.size} เมือง</span> <span class="nb">บันทึกไว้ ${favs.length} ที่</span> <span class="nb">เก็บ ${n.memories} ความทรงจำ</span></p></header>
    <section class="paper-card meet"><img class="myroom" src="${myRoom()}" alt="ตัวจิ๋วของคุณในห้องแต่งตัว"><div><h2>${esc(S.user.name)}</h2><p>ตัวจิ๋วตัวนี้จะไปโผล่ในทุกฉากของทริป</p><div class="acts">${link('เข้าห้องแต่งตัว', '#/dress', { icon: 'edit' })}${link('เล่นเกม', '#/play', { icon: 'heart', kind: 'soft' })}</div><form class="inline" data-submit="saveName"><input name="v" maxlength="24" required value="${esc(S.user.name)}" aria-label="ชื่อของคุณ">${btn('บันทึกชื่อ', '', { type: 'submit', kind: 'ghost' })}</form></div></section>
    <section class="paper-card"><h2>คนที่ไปเที่ยวด้วยกัน</h2><p>เพิ่มแฟน เพื่อน หรือครอบครัวไว้ แล้วเลือกเข้าทริปได้เลย</p><div class="chips whos mates">${crewAll().filter(m => !m.me).map(m => `<a class="chip" href="#/dress?who=${encodeURIComponent(m.name)}"><img src="${Pixel.faceUrl(m.char)}" alt=""><span>${esc(m.name)}<small>${relOf(m)}</small></span></a>`).join('')}<button type="button" class="chip add" data-act="rmAdd">${ic('plus', 18)}เพิ่มคน</button></div></section>
    ${section('ที่บันทึกไว้', favs.length ? `<div class="rail minis">${favs.map(placeMini).join('')}</div>` : empty('heart', 'ยังไม่ได้บันทึกที่ไหน', 'กดหัวใจบนการ์ดร้าน แล้วจะเจออีกครั้งตรงนี้', link('หาที่น่าไป', '#/explore')))}
    ${keepCard()}
    <section class="paper-card"><h2>เกี่ยวกับแอปนี้</h2><p>ข้อมูลเก็บในเบราว์เซอร์เครื่องนี้เท่านั้น ร้าน คะแนน และราคาเป็นข้อมูลตัวอย่าง ส่วนที่เที่ยวเป็นสถานที่จริง</p><div class="acts">${link('ดู design system', '#/design', { kind: 'soft' })}${btn(S.user.still ? 'ให้ตัวละครขยับ' : 'หยุดการขยับ', 'moveSet', { kind: 'ghost' })}${btn('ล้างข้อมูลทั้งหมด', 'reset', { icon: 'reset', kind: 'ghost' })}</div></section>` };
};
SUBMIT.saveName = f => { const v = formData(f).v.trim(); if (!v) return; if (crewAll().some(m => !m.me && m.name === v)) return toast(`มีคนชื่อ ${v} แล้ว ลองใช้ชื่ออื่น`, 'bad'); renameAll(S.user.name, v, true); S.user.name = v; save(); render(true); toast('บันทึกชื่อแล้ว'); };
ACT.reset = () => sheet('ล้างข้อมูลทั้งหมดไหม', `<p>ทริป รายจ่าย ไดอารี่ Food Diary โพลารอยด์ และอัลบั้มในเครื่องนี้จะถูกลบถาวร กู้คืนได้เฉพาะจากไฟล์สำรองที่เคยเก็บไว้</p><div class="sheet-foot">${btn('เก็บไว้', 'closeSheet', { kind: 'ghost' })}${btn('ล้างทั้งหมด', 'resetYes', { icon: 'trash' })}</div>`);
ACT.resetYes = async () => { await Pics.clear().catch(() => {}); localStorage.removeItem(KEY); location.hash = '#/home'; location.reload(); };

// ---------- Design system ----------
VIEWS.design = () => ({ title: 'Design system', back: '#/profile', html: `<header class="page-h"><h1>Design system</h1><p>Pixel 8-bit Korean Pastel</p></header>
  ${section('สี', `<div class="swatches">${[['Warm Cream', '#FFF8F0', 'พื้นหลัก'], ['Baby Pink', '#F4C8D2', 'ปุ่มหลัก'], ['Dusty Rose', '#D995A5', 'เงาและเส้นทาง'], ['Butter Yellow', '#F8E5A6', 'เน้นวันนี้'], ['Milky Lilac', '#DCD0F0', 'ป้ายและเงาการ์ด'], ['Soft Brown', '#8D756A', 'เส้นรอง'], ['Warm White', '#FFFCF8', 'การ์ด'], ['Cocoa Ink', '#5A443C', 'ตัวอักษรและขอบ']].map(([n, c, u]) => `<div><i style="background:${c}"></i><b>${n}</b><span>${c}</span><span>${u}</span></div>`).join('')}</div>`)}
  ${section('ตัวอักษร', '<div class="paper-card"><h2>Chakra Petch หัวเรื่องและเนื้อหา</h2><p class="count"><b>0123</b><span>Jersey 10 ตัวเลข</span></p><p class="hand">Mali ลายมือสำหรับโน้ตและแคปชัน</p></div>')}
  ${section('ปุ่มและตัวเลือก', `<div class="acts">${btn('ปุ่มหลัก', '')}${btn('ปุ่มรอง', '', { kind: 'soft' })}${btn('ปุ่มเงียบ', '', { kind: 'ghost' })}${chip('เลือกอยู่', true, '')}${chip('ยังไม่เลือก', false, '')}</div>`)}
  ${section('สถานะ ว่าง กำลังโหลด สำเร็จ ผิดพลาด', `<div class="grid"><div>${empty('suitcase', 'ยังไม่มีทริป', 'บอกเสมอว่าทำอะไรต่อได้', link('สร้างทริป', '#/plan', { kind: 'soft' }))}</div>${skeleton(1)}<div class="demo"><div class="toast ok">${ic('check', 20)}<span>บันทึกแล้ว</span></div><div class="toast bad">${ic('x', 20)}<span>ใช้ตำแหน่งไม่ได้ เปิดสิทธิ์แล้วลองอีกครั้ง</span></div></div></div>`)}
  ${section('ฉากของแต่ละวัน', `<div class="scenes">${Pixel.PICK().map(([k, s]) => `<figure><img class="scene" src="${Pixel.scene(k, [S.user.char, { sp: 'i2' }])}" alt="">${s.th}</figure>`).join('')}</div>`)}` });
