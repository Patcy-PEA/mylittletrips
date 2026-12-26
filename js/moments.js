/* สมุดโมเมนต์: ทุกคนในทริปเขียนได้ รวมเป็นหน้าไดอารี่ และรวมของเพื่อนผ่านลิงก์ */
const MOOD = { g12: 'รักเลย', j55: 'สดใส', h11: 'อิ่ม', j64: 'ประทับใจ', j57: 'เปียกฝน', c21: 'ง่วง', j83: 'ตกใจ', j85: 'สนุก' };
const ASK = ['อะไรทำให้หัวเราะดังที่สุดวันนี้', 'คำไหนที่เพื่อนพูดแล้วอยากจำไว้', 'มื้อไหนที่อยากกลับไปกินอีก', 'ตอนไหนที่อยากหยุดเวลาไว้'];
const mo = t => t.moments ||= [];
/** ตรวจโมเมนต์จากลิงก์ทีละช่อง รูปไม่ส่งผ่านลิงก์ */
const safeMo = (a, t) => (Array.isArray(a) ? a : []).slice(0, 200).map(m => m && /^\w{4,12}$/.test(m.id) && typeof m.text === 'string' && typeof m.by === 'string' && m.date >= t.start && m.date <= t.end ? { id: m.id, by: m.by.slice(0, 24), date: m.date, text: m.text.slice(0, 500), mood: Object.hasOwn(MOOD, m.mood) ? m.mood : 'g12', love: (Array.isArray(m.love) ? m.love : []).filter(n => typeof n === 'string').slice(0, 12).map(n => n.slice(0, 24)), at: finite(m.at, 0, 0, 1e14) } : null).filter(Boolean);
const packMo = t => mo(t).map(({ photo, ...m }) => m);
/** รวมของใหม่เข้าเล่มเดิม คืนจำนวนที่เพิ่ม */
function mergeMo(t, list) {
  let n = 0; for (const m of list) { const old = mo(t).find(x => x.id === m.id); if (old) old.love = [...new Set([...old.love, ...m.love])]; else { t.moments.push(m); n++; if (!t.members.some(x => x.name === m.by)) t.members.push({ name: m.by, role: 'edit', char: { sp: 'i7' } }); } }
  return n;
}
let MO = { by: '', mood: 'g12', photo: '', text: '' };
const mateOf = (t, n) => t.members.find(m => m.name === n);
function tripMoments(t) {
  const list = [...mo(t)].sort((a, b) => b.date.localeCompare(a.date) || b.at - a.at), dates = [...new Set(list.map(m => m.date))], n = today(), d0 = n < t.start ? t.start : n > t.end ? t.end : n;
  if (!mateOf(t, MO.by)) MO.by = (mateOf(t, S.user.name) || t.members[0]).name;
  const card = m => { const c = mateOf(t, m.by), on = m.love.includes(MO.by); return `<article class="moment"><img class="mo-f" src="${Pixel.faceUrl(c?.char)}" alt=""><div><header><b>${esc(m.by)}</b><img src="${SPR[m.mood]}" alt="${MOOD[m.mood]}">${iconBtn('trash', `ลบโมเมนต์ของ ${m.by}`, 'moDel', { t: t.id, id: m.id })}</header><p class="hand">${esc(m.text)}</p>${m.photo ? `<img class="mo-p" src="${esc(m.photo)}" alt="รูปจาก ${esc(m.by)}">` : ''}<button type="button" class="love" aria-pressed="${on}" aria-label="ถูกใจโมเมนต์ของ ${esc(m.by)}" data-act="moLove" data-t="${t.id}" data-id="${m.id}">${ic('heart', 18)}${m.love.length ? esc(m.love.join(', ')) : 'ถูกใจ'}</button></div></article>`; };
  return { html: binder(`<h2>เขียนโมเมนต์</h2><form class="form" data-submit="moAdd" data-t="${t.id}"><fieldset><legend>ใครเขียน</legend><div class="chips whos">${t.members.map(m => chip(esc(m.name), m.name === MO.by, 'moBy', { v: m.name }, `<img src="${Pixel.faceUrl(m.char)}" alt="">`)).join('')}</div></fieldset>
      <label class="fld"><span>วันไหน</span><select name="date">${t.days.map((d, i) => { const x = addDays(t.start, i); return `<option value="${x}" ${x === d0 ? 'selected' : ''}>วันที่ ${i + 1}, ${fmtDow(x)}</option>`; }).join('')}</select></label>
      <label class="fld"><span>เกิดอะไรขึ้น</span><textarea class="hand" name="text" rows="4" maxlength="500" required placeholder="${ASK[list.length % ASK.length]}">${esc(MO.text)}</textarea></label>
      <fieldset><legend>ความรู้สึก</legend><div class="moods">${Object.entries(MOOD).map(([k, l]) => `<button type="button" data-act="moMood" data-v="${k}" aria-pressed="${k === MO.mood}"><img src="${SPR[k]}" alt="">${l}</button>`).join('')}</div></fieldset>
      <div class="acts"><label class="btn ghost">${ic('image', 19)}<span>${MO.photo ? 'เปลี่ยนรูป' : 'แนบรูป'}</span><input class="vh" type="file" accept="image/*" id="mo-up"></label>${MO.photo ? `<img class="mo-t" src="${esc(MO.photo)}" alt="รูปที่แนบ">` : ''}${btn('เก็บโมเมนต์', '', { type: 'submit', icon: 'heart' })}</div></form>
      <h2>ชวนเพื่อนเขียน</h2><p class="quiet">ส่งลิงก์ให้เพื่อนเขียนในเครื่องของเขา เพื่อนส่งลิงก์กลับมา เปิดแล้วกดรวม โมเมนต์จะมาอยู่เล่มเดียวกัน รูปไม่ไปกับลิงก์</p><div class="acts">${btn('ส่งลิงก์สมุด', 'shareTrip', { icon: 'link', kind: 'soft', data: { id: t.id } })}</div>`,
    `<h2>สมุดของเรา</h2>${dates.length ? dates.map(d => `<section class="mo-d"><header class="split"><h3>วันที่ ${diffDays(t.start, d) + 1}, ${fmtDow(d)}</h3>${btn('ทำเป็นหน้าไดอารี่', 'moDiary', { icon: 'book', kind: 'soft sm', data: { t: t.id, d } })}</header>${list.filter(m => m.date === d).map(card).join('')}</section>`).join('') : empty('g58', 'ยังไม่มีใครเขียน', 'เริ่มจากเรื่องเล็ก ๆ หนึ่งเรื่อง เดี๋ยวคนอื่นจะต่อให้')}`),
    mount() {
      $('[name=text]').oninput = e => { MO.text = e.target.value; };
      $('#mo-up').onchange = async e => { try { MO.photo = await readPhoto(e.target.files[0], 700); render(true); } catch (x) { toast(x.message, 'bad'); } };
    } };
}
const press = (el, act) => $$(`[data-act=${act}]`).forEach(b => b.setAttribute('aria-pressed', b === el));
Object.assign(ACT, {
  moBy(el) { MO.by = el.dataset.v; press(el, 'moBy'); },
  moMood(el) { MO.mood = el.dataset.v; press(el, 'moMood'); },
  moLove(el) { const m = mo(trip(el.dataset.t)).find(x => x.id === el.dataset.id), i = m.love.indexOf(MO.by); i < 0 ? m.love.push(MO.by) : m.love.splice(i, 1); save(); render(true); },
  moDel(el) { const l = mo(trip(el.dataset.t)), i = l.findIndex(x => x.id === el.dataset.id), [m] = l.splice(i, 1); save(); render(true); toast(`ลบโมเมนต์ของ ${m.by} แล้ว`, 'ok', () => { l.splice(i, 0, m); save(); render(true); }); },
  /** รวมข้อความ รูป และตัวจิ๋วของทุกคนในวันนั้นเป็นหนึ่งหน้า แล้วเปิดให้แต่งต่อ */
  moDiary(el) {
    const t = trip(el.dataset.t), d = el.dataset.d, l = mo(t).filter(m => m.date === d).sort((a, b) => a.at - b.at), ph = l.filter(m => m.photo).slice(0, 2), by = [...new Set(l.map(m => m.by))].slice(0, 3), i = diffDays(t.start, d);
    const objs = ph.map((m, k) => ({ t: 'photo', src: m.photo, x: ph.length > 1 ? 300 + k * 460 : 400, y: 500 + k * 40, w: 380, r: k ? 5 : -4, cap: `จาก${m.by}` }));
    by.forEach((n, k) => objs.push({ t: 'sticker', id: 'me:' + JSON.stringify(Pixel.clean(mateOf(t, n)?.char)), x: ph.length ? 930 - k * 130 : 340 + k * 210, y: ph.length ? 830 : 520, w: ph.length ? 190 : 300, r: 0 }));
    objs.push({ t: 'sticker', id: l[0].mood, x: 950, y: 140, w: 130, r: 8 });
    const p = { id: uid(), tripId: t.id, paper: 'grid', title: (t.days[i]?.title || t.name).slice(0, 40), date: d, place: CITIES[t.city].th, note: l.map(m => `${m.by}: ${m.text}`).join('\n').slice(0, 400), objs };
    S.pages.push(p); if (!save()) return void S.pages.pop(); go(`#/diary/${p.id}`); toast('รวมเป็นหน้าไดอารี่แล้ว แต่งต่อได้เลย');
  },
  moMerge() { const t = S.trips.find(x => (x.oid || x.id) === joining.oid), n = mergeMo(t, joining.moments); save(); go(`#/trip/${t.id}/moments`); toast(n ? `รวมโมเมนต์ใหม่ ${n} อันแล้ว` : 'โมเมนต์ในลิงก์นี้มีครบอยู่แล้ว'); },
});
SUBMIT.moAdd = f => {
  const t = trip(f.dataset.t), { date, text } = formData(f); if (!text.trim()) return;
  mo(t).push({ id: uid(), by: MO.by, date, text: text.trim(), mood: MO.mood, love: [], at: Date.now(), ...(MO.photo && { photo: MO.photo }) });
  if (!save()) return void t.moments.pop();
  MO.text = MO.photo = ''; render(true); toast('เก็บโมเมนต์แล้ว');
};
