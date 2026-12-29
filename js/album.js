/* อัลบั้มรูป: รายชื่ออัลบั้มอยู่ใน S.albums ส่วนไฟล์รูปอยู่ใน IndexedDB เพราะ localStorage จุได้แค่ราว 5 MB */
const albums = () => S.albums ||= [];
const album = id => albums().find(a => a.id === id);
const Pics = (() => {
  let db; const urls = new Map();
  const open = () => db ||= new Promise((ok, no) => { const r = indexedDB.open('little-trip-pics', 1); r.onupgradeneeded = () => r.result.createObjectStore('pics'); r.onsuccess = () => ok(r.result); r.onerror = () => { db = null; no(r.error); }; });
  const run = async (mode, f) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction('pics', mode), q = f(t.objectStore('pics')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); }); };
  const drop = id => { const u = urls.get(id); if (u) URL.revokeObjectURL(u); urls.delete(id); };
  return {
    put: (id, blob) => run('readwrite', s => s.put(blob, id)),
    del: ids => { ids.forEach(drop); return run('readwrite', s => { ids.forEach(i => s.delete(i)); }); },
    keys: () => run('readonly', s => s.getAllKeys()),
    clear: () => run('readwrite', s => s.clear()),
    async url(id) { if (!urls.has(id)) { const b = await run('readonly', s => s.get(id)); if (!b) return null; if (!urls.has(id)) urls.set(id, URL.createObjectURL(b)); } return urls.get(id); },
  };
})();
/** ใส่รูปจริงให้ทุก <img data-pic> ที่อยู่บนหน้า */
const showPics = root => $$('img[data-pic]', root).forEach(async i => { const u = await Pics.url(i.dataset.pic).catch(() => null); if (u) i.src = u; else { i.closest('.pic')?.classList.add('gone'); i.alt = 'ไม่พบไฟล์รูปนี้ในเครื่อง'; } });
const coverOf = a => a.pics.find(p => p.id === a.cover) || a.pics[0];
const addPics = (id, label = 'เพิ่มรูป', cls = '') => `<label class="btn ${cls}">${ic('plus', 19)}<span>${label}</span><input class="vh" type="file" accept="image/*" multiple data-album="${id}"></label>`;

const albumList = () => albums().length
  ? `<div class="books">${albums().map(a => { const c = coverOf(a); return `<a class="bookc" href="#/album/${a.id}">${c ? `<img class="alb-c" data-pic="${c.id}" alt="">` : `<span class="alb-c none">${ic('image', 34)}</span>`}<b>${esc(a.name)}</b><span>${a.pics.length} รูป</span></a>`; }).join('')}</div>`
  : empty('g47', 'ยังไม่มีอัลบั้ม', 'ตั้งชื่ออัลบั้ม แล้วเลือกรูปจากเครื่องได้ทีละหลายใบ', btn('สร้างอัลบั้มแรก', 'newAlbum', { icon: 'plus' }));

VIEWS.album = id => {
  const a = album(id); if (!a) return notFound();
  const t = S.trips.find(x => x.id === a.trip);
  return { title: a.name, back: '#/memories?tab=albums', html: `<header class="page-h split"><div><h1>${esc(a.name)}</h1><p>${a.pics.length} รูป${t ? ` จากทริป <a class="more" href="#/trip/${t.id}">${esc(t.name)}</a>` : ''}</p></div><div class="acts">${addPics(a.id)}${btn('แก้ไขอัลบั้ม', 'editAlbum', { icon: 'edit', kind: 'ghost', data: { id: a.id } })}</div></header>
    ${a.pics.length ? `<div class="pics">${a.pics.map((p, i) => `<button type="button" class="pic" data-act="pic" data-a="${a.id}" data-i="${i}" aria-label="เปิดรูปที่ ${i + 1}${p.cap ? ` ${esc(p.cap)}` : ''}"><img data-pic="${p.id}" alt="">${p.cap ? `<span class="hand">${esc(p.cap)}</span>` : ''}</button>`).join('')}</div>` : empty('g47', 'อัลบั้มนี้ยังว่าง', 'เลือกรูปได้หลายใบพร้อมกัน รูปเก็บอยู่ในเครื่องนี้เท่านั้น', addPics(a.id, 'เลือกรูป'))}`,
    mount() { showPics($('#main')); } };
};

async function takePics(a, files) {
  const list = [...files]; let ok = 0, bad = 0; if (!list.length) return;
  navigator.storage?.persist?.().catch(() => {}); // ขอไม่ให้เบราว์เซอร์ลบรูปเองเมื่อพื้นที่ใกล้เต็ม
  for (const f of list) {
    toast(`กำลังเพิ่มรูป ${ok + bad + 1} จาก ${list.length}`);
    try { const id = uid(), blob = await (await fetch(await readPhoto(f, 1600))).blob(); await Pics.put(id, blob); a.pics.push({ id, cap: '', at: Date.now() }); ok++; } catch (e) { console.warn(e); bad++; }
  }
  if (ok && !save()) return;
  if (route().name === 'album') render(true);
  bad ? toast(ok ? `เพิ่ม ${ok} รูป อีก ${bad} รูปเปิดไม่ได้ ลองไฟล์ JPG หรือ PNG` : 'เพิ่มรูปไม่ได้ ลองไฟล์ JPG หรือ PNG หรือเช็กพื้นที่ว่างในเครื่อง', 'bad') : toast(`เพิ่ม ${ok} รูปแล้ว`);
}
document.addEventListener('change', e => { const a = e.target.dataset?.album && album(e.target.dataset.album); if (a) takePics(a, e.target.files); });

const albumForm = a => sheet(a ? 'แก้ไขอัลบั้ม' : 'อัลบั้มใหม่', `<form class="form" data-submit="saveAlbum" data-id="${a?.id || ''}"><label class="fld"><span>ชื่ออัลบั้ม</span><input name="name" required maxlength="60" value="${esc(a?.name || '')}" placeholder="เช่น คาเฟ่ที่โซล"></label>
  <label class="fld"><span>ผูกกับทริป</span><select name="trip"><option value="">ไม่ผูก</option>${S.trips.map(t => `<option value="${t.id}" ${t.id === a?.trip ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>
  <div class="sheet-foot">${a ? btn('ลบอัลบั้ม', 'delAlbum', { icon: 'trash', kind: 'ghost', data: { id: a.id } }) : ''}${btn(a ? 'บันทึก' : 'สร้างอัลบั้ม', '', { type: 'submit' })}</div></form>`);
SUBMIT.saveAlbum = f => {
  const { name, trip } = formData(f); if (!name.trim()) return; let a = album(f.dataset.id); const fresh = !a;
  if (fresh) albums().unshift(a = { id: uid(), pics: [] }); Object.assign(a, { name: name.trim(), trip }); save(); closeSheet();
  fresh ? go(`#/album/${a.id}`) : render(true); toast(fresh ? 'สร้างอัลบั้มแล้ว' : 'บันทึกแล้ว');
};

/** ดูรูปเต็มจอ พร้อมคำบรรยาย ปก ดาวน์โหลด และลบ */
function openPic(a, i) {
  const d = dlg(); d.className = 'viewer photo';
  const draw = () => {
    const p = a.pics[i], n = a.pics.length;
    d.innerHTML = `<img data-pic="${p.id}" alt="${esc(p.cap || `รูปที่ ${i + 1}`)}"><div class="v-top"><span>${i + 1} / ${n}</span>${iconBtn('star', coverOf(a) === p ? 'รูปนี้เป็นปกอยู่' : 'ตั้งเป็นปก', 'picCover', {}, coverOf(a) === p ? 'on' : '')}${iconBtn('download', 'ดาวน์โหลด', 'picGet')}${iconBtn('trash', 'ลบรูป', 'picDel')}${iconBtn('x', 'ปิด', 'closeSheet')}</div>${n > 1 ? iconBtn('left', 'รูปก่อนหน้า', 'picPrev', {}, 'v-prev') + iconBtn('right', 'รูปถัดไป', 'picNext', {}, 'v-next') : ''}
      <form class="v-cap" data-submit="picCap"><input name="cap" maxlength="120" value="${esc(p.cap)}" placeholder="เขียนคำบรรยาย" aria-label="คำบรรยายรูป">${btn('บันทึก', '', { type: 'submit' })}</form>`;
    showPics(d);
  };
  const step = n => { i = (i + n + a.pics.length) % a.pics.length; draw(); };
  Object.assign(ACT, {
    picPrev: () => step(-1), picNext: () => step(1),
    picCover() { a.cover = a.pics[i].id; save(); draw(); toast('ตั้งเป็นปกแล้ว'); },
    async picGet() { const u = await Pics.url(a.pics[i].id); if (u) Object.assign(document.createElement('a'), { href: u, download: `little-trip-${i + 1}.jpg` }).click(); },
    // ไฟล์จริงถูกล้างตอนเปิดแอปครั้งถัดไป จึงกดเลิกทำได้
    picDel() { const at = i, [p] = a.pics.splice(at, 1); save(); closeSheet(); render(true); toast('ลบรูปแล้ว', 'ok', () => { a.pics.splice(at, 0, p); save(); render(true); }); },
  });
  SUBMIT.picCap = f => { a.pics[i].cap = formData(f).cap.trim(); save(); toast('บันทึกคำบรรยายแล้ว'); };
  d.onkeydown = e => { if (e.target.matches('input')) return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); };
  d.addEventListener('close', () => { d.onkeydown = null; if (route().name === 'album') render(true); }, { once: true });
  draw(); if (!d.open) d.showModal();
}
Object.assign(ACT, {
  newAlbum: () => albumForm(), editAlbum: el => albumForm(album(el.dataset.id)), pic: el => openPic(album(el.dataset.a), +el.dataset.i),
  delAlbum(el) { const a = album(el.dataset.id); sheet('ลบอัลบั้มนี้ไหม', `<p>${esc(a.name)} กับรูปข้างใน ${a.pics.length} รูปจะถูกลบถาวร รูปต้นฉบับในเครื่องคุณยังอยู่</p><div class="sheet-foot">${btn('เก็บไว้', 'closeSheet', { kind: 'ghost' })}${btn('ลบอัลบั้ม', 'delAlbumYes', { icon: 'trash', data: { id: a.id } })}</div>`); },
  delAlbumYes(el) { const a = album(el.dataset.id); S.albums = albums().filter(x => x !== a); save(); Pics.del(a.pics.map(p => p.id)).catch(() => {}); closeSheet(); go('#/memories?tab=albums'); toast('ลบอัลบั้มแล้ว'); },
});
/** ล้างไฟล์ที่ไม่มีอัลบั้มไหนใช้แล้ว ทำเฉพาะตอนข้อมูลอัลบั้มโหลดมาครบ */
const fileIds = () => [...S.polas.flatMap(p => [!p.url && p.id, p.ed && `st-${p.id}`]).filter(Boolean), ...(S.foods || []).map(f => f.id), ...Object.values(S.covers || {}), ...albums().flatMap(a => a.pics.map(p => p.id)), ...S.trips.flatMap(t => [t.cover, t.made?.photo, ...t.days.flatMap(d => [d.photo, d.made?.photo]), ...[...t.bookings, ...t.days.flatMap(itemsOf)].flatMap(x => (x.files || []).map(f => f.id))].filter(Boolean))];
// โพลารอยด์: รูปอยู่ใน Pics (ใบเก่ายังมี url ในตัว) ข้อมูลไว้แก้ต่อเก็บที่ st-<id>
const polaImg = (p, extra = '') => `<img ${p.url ? `src="${esc(p.url)}"` : `data-pic="${p.id}"`} alt="${esc(p.cap || 'โพลารอยด์')}"${extra}>`;
async function savePola(c, meta, state, old) {
  const p = { id: uid(), ...meta, ...(state && { ed: true }) };
  await Pics.put(p.id, await new Promise(r => c.toBlob(r, 'image/webp', .9)));
  if (state) await Pics.put(`st-${p.id}`, new Blob([JSON.stringify(state)], { type: 'application/json' }));
  const i = old ? S.polas.findIndex(x => x.id === old) : -1, was = S.polas[i];
  if (i < 0) S.polas.unshift(p); else S.polas[i] = p;
  if (save()) return true;
  if (i < 0) S.polas.shift(); else S.polas[i] = was;
  return false;
}
async function tidyPics() { const used = new Set(fileIds()); if (!used.size) return; const old = (await Pics.keys()).filter(k => !used.has(k)); if (old.length) await Pics.del(old); }
