/* หน้า My Trips, Planner, Trip detail (แผนรายวัน แผนที่ งบ เช็กลิสต์ เพื่อน SOS) */
VIEWS.trips = () => {
  const by = p => S.trips.filter(t => phase(t) === p).sort((a, b) => a.start.localeCompare(b.start));
  const card = t => { const [n, txt] = countdown(t); return `<a class="tcard ${phase(t)}" href="#/trip/${t.id}"><img class="scene" src="${Pixel.scene(t.days[Math.min(1, t.days.length - 1)].scene, chars(t))}" alt=""><div><h3>${esc(t.name)}</h3><p>${CITIES[t.city].name} ${range(t)}</p><p class="tc">${n ? `<b>${n}</b>` : ''}${txt}</p>${faces(t)}</div></a>`; };
  const up = [...by('now'), ...by('next')], past = by('past');
  return { title: 'My Trips', html: `<header class="page-h split"><div><h1>ทริปของฉัน</h1><p>${up.length ? `มี ${up.length} ทริปรออยู่` : 'ยังไม่มีทริปที่รออยู่'}</p></div>${up.length ? link('สร้างทริป', '#/plan', { icon: 'plus' }) : ''}</header>
    ${up.length ? `<div class="tcards">${up.map(card).join('')}</div>` : empty('suitcase', 'กระเป๋ายังว่าง', 'เลือกเมืองกับวันที่ แล้วเราจะร่างแผนให้ทั้งทริป', link('สร้างทริปแรก', '#/plan', { icon: 'plus' }))}
    ${past.length ? section('ไปมาแล้ว', `<div class="tcards">${past.map(card).join('')}</div>`, ['เปิดความทรงจำ', '#/memories']) : ''}` };
};

// ---------- Planner ----------
let P;
VIEWS.plan = (id, q) => {
  const ed = id && trip(id); if (id && !ed) return notFound();
  const st = addDays(today(), 30), n = clamp(+q.days || 4, 1, 14);
  P = ed ? { name: ed.name, city: ed.city, start: ed.start, end: ed.end, travelers: ed.travelers, with: ed.with, budget: ed.budget, prefs: [...ed.prefs] }
    : { name: '', city: Object.hasOwn(CITIES, q.city) ? q.city : '', start: st, end: addDays(st, n - 1), travelers: clamp(+q.travelers || 2, 1, 20), with: Object.hasOwn(WITH, q.with) ? q.with : 'friends', budget: +q.budget || 0, prefs: (q.prefs || 'cozy,foodie').split(',').filter(x => Object.hasOwn(STYLES, x)) };
  P.town = CITIES[P.city]?.th || ''; P.land = P.city ? landOf(P.city) : ''; P.auto = !P.budget; if (P.auto) P.budget = autoBudget();
  return { title: ed ? 'แก้ไขทริป' : 'สร้างทริป', back: ed ? `#/trip/${id}` : '#/trips', html: `<div class="planner"><form class="form" data-submit="${ed ? 'editTrip' : 'createTrip'}" data-id="${id || ''}" novalidate>
    <h1>${ed ? 'แก้ไขทริป' : 'ไปไหนกันดี'}</h1>
    ${ed ? `<p class="lead">เปลี่ยนเมือง วัน หรืองบได้ ที่ที่ใส่ไว้ในแผนแล้วจะยังอยู่</p>` : ''}
    <label class="fld"><span>ชื่อทริป</span><input name="name" maxlength="60" value="${esc(P.name)}" placeholder="เช่น โซลกับขนมปังไม่จำกัด"></label>
    ${combo('town', 'ไปเมืองไหน', P.town, 'พิมพ์ หรือกดเลือกจากรายชื่อ') + `<div id="land-box" hidden>${combo('land', 'ประเทศ', P.land, 'เช่น เวียดนาม')}<p class="hint">เมืองนี้ยังไม่มีร้านแนะนำ จะได้แผนวันว่างไว้เติมเอง หรือหาร้านจาก Google Maps</p></div>`}
    <div class="two"><label class="fld"><span>วันไป</span><input type="date" name="start" value="${P.start}" required></label><label class="fld"><span>วันกลับ</span><input type="date" name="end" value="${P.end}" required></label></div><p class="err" id="e-date" role="alert"></p>
    <fieldset><legend>ไปกับใคร</legend><div class="radios four">${Object.entries(WITH).map(([k, l]) => `<label><input type="radio" name="with" value="${k}" ${P.with === k ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>
    <div class="two"><label class="fld"><span>จำนวนคน</span><div class="step">${iconBtn('minus', 'ลดจำนวนคน', 'pax', { n: -1 }, 'line')}<input name="travelers" inputmode="numeric" value="${P.travelers}" aria-label="จำนวนคน">${iconBtn('plus', 'เพิ่มจำนวนคน', 'pax', { n: 1 }, 'line')}</div></label>
    <label class="fld"><span>งบรวมทั้งทริป (บาท)</span><input name="budget" inputmode="numeric" value="${P.budget}"></label></div><p class="err" id="e-num" role="alert"></p>

    <div class="form-end">${btn(ed ? 'บันทึกการแก้ไข' : 'ร่างแผนให้เลย', '', { type: 'submit' })}${ed ? btn('ลบทริปนี้', 'delTrip', { icon: 'trash', kind: 'ghost', data: { id } }) : ''}</div></form>
    <aside class="pass" aria-live="polite" id="pass"></aside></div>`, mount() { const f = $('.planner form'); f.oninput = e => { if (e.target.name === 'budget') P.auto = false; readP(f); if (P.auto && !ed) f.budget.value = P.budget = autoBudget(); pass(); }; $$('.combo', f).forEach(mountCombo); pass(); } };
};

const PROVINCES = 'กระบี่ กรุงเทพมหานคร กาญจนบุรี กาฬสินธุ์ กำแพงเพชร ขอนแก่น จันทบุรี ฉะเชิงเทรา ชลบุรี ชัยนาท ชัยภูมิ ชุมพร เชียงราย เชียงใหม่ ตรัง ตราด ตาก นครนายก นครปฐม นครพนม นครราชสีมา นครศรีธรรมราช นครสวรรค์ นนทบุรี นราธิวาส น่าน บึงกาฬ บุรีรัมย์ ปทุมธานี ประจวบคีรีขันธ์ ปราจีนบุรี ปัตตานี พระนครศรีอยุธยา พังงา พัทลุง พิจิตร พิษณุโลก เพชรบุรี เพชรบูรณ์ แพร่ พะเยา ภูเก็ต มหาสารคาม มุกดาหาร แม่ฮ่องสอน ยะลา ยโสธร ร้อยเอ็ด ระนอง ระยอง ราชบุรี ลพบุรี ลำปาง ลำพูน เลย ศรีสะเกษ สกลนคร สงขลา สตูล สมุทรปราการ สมุทรสงคราม สมุทรสาคร สระแก้ว สระบุรี สิงห์บุรี สุโขทัย สุพรรณบุรี สุราษฎร์ธานี สุรินทร์ หนองคาย หนองบัวลำภู อ่างทอง อุดรธานี อุทัยธานี อุตรดิตถ์ อุบลราชธานี อำนาจเจริญ'.split(' ');

// ช่องพิมพ์ที่กดเลือกจากรายชื่อได้
const COMBO = {
  town: () => { // ไทยขึ้นก่อน: เมืองยอดนิยม แล้วจังหวัดที่เหลือ ตามด้วยต่างประเทศ
    const l = [...cityList().map(([k, c]) => [c.th, landOf(k), c.name]), ...MORE_CITIES.filter(m => !cityList().some(([, c]) => c.th === m[0])).map(([th, en, land]) => [th, land, en])], th = l.filter(o => o[1] === 'ไทย');
    return [...th, ...PROVINCES.filter(p => p !== 'กรุงเทพมหานคร' && !th.some(o => o[0] === p)).map(p => [p, 'ไทย', '']), ...l.filter(o => o[1] !== 'ไทย')]; },
  land: () => [...new Set([...Object.values(COUNTRIES).map(c => c.th), ...MORE_CITIES.map(m => m[2])])].filter(Boolean).map(l => [l, '', '']),
};
const combo = (name, label, v, ph) => `<div class="fld combo" data-combo="${name}"><label for="c-${name}">${label}</label><div class="combo-in"><input id="c-${name}" name="${name}" value="${esc(v)}" maxlength="40" placeholder="${ph}" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="l-${name}" aria-autocomplete="list" aria-describedby="e-${name}">${ic('down', 20)}<ul id="l-${name}" role="listbox" aria-label="${label}" hidden></ul></div><p class="err" id="e-${name}" role="alert"></p></div>`;
function mountCombo(el) {
  const inp = $('input', el), ul = $('ul', el), all = COMBO[el.dataset.combo](); let at = -1;
  const close = () => { ul.hidden = true; at = -1; inp.setAttribute('aria-expanded', false); inp.removeAttribute('aria-activedescendant'); };
  const open = q => {
    q = q.trim().toLowerCase(); const l = all.filter(o => !q || o.join(' ').toLowerCase().includes(q)); at = -1;
    ul.innerHTML = l.map(([a, b], i) => `<li role="option" id="${ul.id}-${i}" data-v="${esc(a)}" aria-selected="${a === inp.value}"><b>${esc(a)}</b>${b && b !== a ? `<small>${esc(b)}</small>` : ''}</li>`).join('');
    ul.hidden = !l.length; ul.scrollTop = 0; inp.setAttribute('aria-expanded', !!l.length); inp.removeAttribute('aria-activedescendant');
  };
  const pick = li => { inp.value = li.dataset.v; inp.dispatchEvent(new Event('input', { bubbles: true })); close(); };
  inp.addEventListener('input', () => { $('.err', el).textContent = ''; open(inp.value); });
  inp.onclick = () => ul.hidden ? open('') : close(); // กดที่ช่อง = ดูรายชื่อทั้งหมด
  inp.onblur = close;
  ul.onpointerdown = e => e.preventDefault(); // ไม่ให้ช่องเสีย focus ก่อนเลือก
  ul.onclick = e => { const li = e.target.closest('li'); if (li) pick(li); };
  inp.onkeydown = e => {
    const li = $$('li', ul);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (ul.hidden) return open('');
      li[at]?.classList.remove('on'); at = (at + (e.key === 'ArrowDown' ? 1 : at < 0 ? 0 : -1) + li.length) % li.length;
      li[at].classList.add('on'); li[at].scrollIntoView({ block: 'nearest' }); inp.setAttribute('aria-activedescendant', li[at].id);
    } else if (e.key === 'Enter' && !ul.hidden && at >= 0) { e.preventDefault(); pick(li[at]); }
    else if (e.key === 'Escape' && !ul.hidden) { e.preventDefault(); close(); }
  };
}
/** ชื่อที่พิมพ์ → รหัสเมืองที่มีอยู่ หรือข้อมูลเมืองใหม่ */
function findTown(town, land) {
  const q = town.trim().toLowerCase(), same = (...n) => n.some(x => x.toLowerCase() === q); if (!q) return {};
  const id = cityList().find(([, c]) => same(c.th, c.name))?.[0]; if (id) return { id };
  const m = MORE_CITIES.find(m => same(m[0], m[1])); if (m) return { fresh: { th: m[0], name: m[1], land: m[2], lat: m[3], lng: m[4] } };
  const pv = town.trim().replace(/^(จังหวัด|จ\.)\s*/, '');
  if (PROVINCES.includes(pv)) return { fresh: { th: pv, land: 'ไทย' } };
  return { fresh: { th: town, land }, ask: true };
}
const autoBudget = () => (CITIES[P.city]?.perDay || 3000) * Math.max(1, P.start && P.end ? diffDays(P.start, P.end) + 1 : 1) * clamp(P.travelers || 1, 1, 20);
function readP(f) { const d = new FormData(f); Object.assign(P, { name: d.get('name'), start: d.get('start'), end: d.get('end'), with: d.get('with'), travelers: +d.get('travelers'), budget: +String(d.get('budget')).replace(/[^\d.]/g, '') });
  if (!d.has('town')) return;
  P.town = d.get('town'); P.land = d.get('land'); P.find = findTown(P.town, P.land); P.city = P.find.id || ''; $('#land-box').hidden = !P.find.ask; }
function pass() {
  const c = CITIES[P.city] || { photo: -1, th: '', name: 'เลือกเมืองก่อน', ...safeCity(P.find?.fresh) }, ok = P.start && P.end && P.end >= P.start, n = ok ? diffDays(P.start, P.end) + 1 : 0;
  $('#pass').innerHTML = `<div class="pass-t">${img(c.photo, 700, '', '', 'viewpoint')}<b>${c.name}</b></div><div class="pass-b"><h2>${esc(P.name || (c.th ? `ทริป${c.th}` : 'ทริปใหม่'))}</h2><dl><div><dt>ไป</dt><dd>${P.start ? fmt(P.start) : '–'}</dd></div><div><dt>กลับ</dt><dd>${P.end ? fmt(P.end) : '–'}</dd></div><div><dt>กี่วัน</dt><dd>${n || '–'}</dd></div></dl><p>งบต่อคนต่อวัน <b>${n && P.travelers ? baht(P.budget / n / P.travelers) : '–'}</b></p>${c.perDay ? `<p class="hint">คนส่วนใหญ่ใช้ราว ${baht(c.perDay)} ที่${c.th} ช่วงน่าไป ${c.season}</p>` : ''}</div>`;
}
function checkP(isNew) {
  if (isNew) {
    const fresh = safeCity(P.find.fresh), a = P.city || fresh ? '' : 'พิมพ์หรือเลือกเมืองที่จะไปก่อน', b = !a && P.find.ask && !fresh.land ? 'ใส่ประเทศด้วย เช็กลิสต์กับเบอร์ฉุกเฉินจะได้ตรง' : '';
    $('#e-town').textContent = a; $('#e-land').textContent = b; if (a || b) { $(a ? '#c-town' : '#c-land').focus(); return false; }
  }
  const n = P.start && P.end ? diffDays(P.start, P.end) + 1 : 0;
  const e1 = !n ? 'เลือกวันไปและวันกลับ' : n < 1 ? 'วันกลับต้องไม่ก่อนวันไป' : n > 14 ? 'วางแผนได้ครั้งละไม่เกิน 14 วัน ลองแบ่งเป็นสองทริป' : '';
  const e2 = !(P.travelers >= 1 && P.travelers <= 20) ? 'จำนวนคนต้องอยู่ระหว่าง 1 ถึง 20' : !(P.budget > 0) ? 'ใส่งบเป็นตัวเลขมากกว่า 0' : '';
  $('#e-date').textContent = e1; $('#e-num').textContent = e2;
  if (e1) $('[name=start]').focus(); else if (e2) $('[name=travelers]').focus();
  return !e1 && !e2;
}
ACT.pax = el => { const i = $('[name=travelers]'); i.value = clamp((+i.value || 1) + +el.dataset.n, 1, 20); i.dispatchEvent(new Event('input', { bubbles: true })); };
SUBMIT.createTrip = f => {
  readP(f); if (!checkP(true)) return;
  const { town, land, find, auto, ...base } = P; base.city ||= registerCity(find.fresh); keepCity(base.city);
  const own = CITIES[base.city].own, t = makeTrip({ ...base, name: P.name.trim() || `ทริป${CITIES[base.city].th}` }), d = dlg(); d.className = 'making';
  d.innerHTML = `<div class="making-in" role="status">${live('train', chars(t))}<h2>กำลังร่างแผน${CITIES[t.city].th}</h2><p id="mk">${own ? 'เตรียมหน้าว่างไว้ให้ทุกวัน' : 'เลือกร้านที่ตรงกับที่ชอบ'}</p><div class="bar"><i></i></div></div>`;
  d.oncancel = e => e.preventDefault(); d.showModal(); setTimeout(wake, 60);
  setTimeout(() => { const m = $('#mk'); if (m) m.textContent = own ? 'จัดเช็กลิสต์ก่อนไป' : 'เรียงให้เดินทางใกล้กัน'; }, 700);
  setTimeout(() => { S.trips.push(t); const ok = save(); d.oncancel = null; d.close(); go(`#/trip/${t.id}`); if (ok) toast(own ? `ได้ ${t.days.length} วันแล้ว กดแต่ละวันเพื่อเพิ่มที่ที่อยากไป` : `ร่างแผน ${t.days.length} วันเสร็จแล้ว ลากเพื่อสลับได้เลย`); }, 1500);
};
SUBMIT.editTrip = f => {
  readP(f); if (!checkP(true)) return;
  const t = trip(f.dataset.id), was = CITIES[t.city].th, n = diffDays(P.start, P.end) + 1;
  while (t.days.length < n) t.days.push({ ...emptyDay(), scene: 'cafe', title: 'วันว่าง ๆ' });
  const cut = t.days.splice(n); let moved = 0; cut.forEach(d => itemsOf(d).forEach(i => { t.days[n - 1].eve.push(i); moved++; }));
  const { city, town, land, find, auto, ...rest } = P; Object.assign(t, rest, { name: P.name.trim() || t.name });
  if (town.trim() !== was) moveTrip(t, city || registerCity(find.fresh), was);
  save(); go(`#/trip/${t.id}`); toast(moved ? `บันทึกแล้ว ย้าย ${moved} ที่จากวันที่ตัดออกไปไว้วันสุดท้าย` : 'บันทึกการแก้ไขแล้ว');
};
/** เปลี่ยนเมืองของทริป: ของที่ใส่ไว้เองอยู่ครบ แผนที่ยังว่างทั้งทริปถึงจะร่างใหม่ */
function moveTrip(t, city, was) {
  if (city === t.city) return;
  keepCity(city); t.city = city;
  const th = CITIES[city].th; if (t.name === `ทริป${was}`) t.name = `ทริป${th}`;
  const blank = t.days.every(d => !itemsOf(d).length), draft = blank && generate(t);
  t.days.forEach((d, i) => { if (blank) for (const k of [...Object.keys(SLOTS), 'title', 'scene']) d[k] = draft[i][k]; else d.title = d.title?.replace(was, th); });
}
ACT.delTrip = el => { const t = trip(el.dataset.id); sheet('ลบทริปนี้ไหม', `<p>${esc(t.name)} พร้อมแผนและรายจ่ายจะหายไป ส่วนโพลารอยด์กับไดอารี่ยังอยู่</p><div class="sheet-foot">${btn('เก็บไว้', 'closeSheet', { kind: 'ghost' })}${btn('ลบทริป', 'delTripYes', { icon: 'trash', data: { id: t.id } })}</div>`); };
ACT.delTripYes = el => { const i = S.trips.findIndex(t => t.id === el.dataset.id), [t] = S.trips.splice(i, 1); save(); closeSheet(); go('#/trips'); toast(`ลบ ${t.name} แล้ว`, 'ok', () => { S.trips.splice(i, 0, t); save(); render(); }); };

// ---------- Trip detail ----------
const TABS = [['', 'แผนรายวัน', 'calendar'], ['moments', 'โมเมนต์', 'book'], ['places', 'ที่บันทึก', 'map'], ['budget', 'งบ', 'wallet'], ['check', 'เช็กลิสต์', 'check'], ['people', 'เพื่อน', 'users'], ['sos', 'SOS', 'phone']];
VIEWS.trip = (id, q, tab = '', n) => {
  const t = trip(id); if (!t) return notFound();
  const c = CITIES[t.city], [cn, ct] = countdown(t), body = { '': tripDays, day: tripDay, moments: tripMoments, places: tripPlaces, budget: tripBudget, check: tripCheck, people: tripPeople, sos: tripSos }[tab];
  if (!body) return notFound();
  const v = body(t, n); if (!v) return notFound();
  const cur = tab === 'day' ? '' : tab;
  return { title: t.name, back: tab === 'day' ? `#/trip/${id}` : '#/trips', html: `<header class="trip-h">${t.cover ? `<img class="ph in" data-pic="${esc(t.cover)}" alt="รูปปกทริป">` : img(c.photo, 1400, '', '', 'city')}<div class="trip-ht"><h1>${esc(t.name)}</h1><p>${c.name} ${range(t)}</p>${faces(t)}</div><div class="trip-c">${cn ? `<b>${cn}</b>` : ''}<span>${ct}</span></div><div class="trip-a"><a class="ibtn solid" href="#/scene/${id}" aria-label="แต่งปกทริป" title="แต่งปกทริป">${ic('image', 20)}</a>${iconBtn('share', 'แชร์ทริป', 'shareTrip', { id }, 'solid')}<a class="ibtn solid" href="#/plan/${id}" aria-label="แก้ไขทริป" title="แก้ไขทริป">${ic('edit', 20)}</a></div></header>
    <nav class="tabs" aria-label="ส่วนของทริป">${TABS.map(([k, l, i]) => `<a href="#/trip/${id}${k ? '/' + k : ''}" ${k === cur ? 'aria-current="page"' : ''}>${ic(i, 19)}${l}</a>`).join('')}</nav>${v.html}`, mount: v.mount };
};
const PLAN_KINDS = { sight: ['ที่เที่ยว', 'pin'], eat: ['กิน', 'heart'], hotel: ['โรงแรม', 'bed'], move: ['เดินทาง', 'train'] };
const FILE_OK = /^(image\/(png|jpeg|webp|gif)|application\/pdf)$/, FILE_MAX = 10e6, FILE_ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,application/pdf';
const slotOf = time => +time.slice(0, 2) < 12 ? 'am' : +time.slice(0, 2) < 17 ? 'pm' : 'eve';
const locUrl = loc => /^https:\/\//i.test(loc) ? loc : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc)}`;
const fileField = `<label class="fld"><span>แนบไฟล์ (รูปหรือ PDF ไม่เกิน 10 MB)</span><input type="file" name="files" accept="${FILE_ACCEPT}" multiple></label>`;
const fileBtn = f => `<button type="button" class="file" data-act="openFile" data-id="${esc(f.id)}" data-name="${esc(f.name)}">${ic('image', 15)}<span>${esc(f.name)}</span></button>`;
async function keepFiles(input) {
  const out = []; let bad = 0;
  for (const f of input?.files || []) {
    if (!FILE_OK.test(f.type) || f.size > FILE_MAX) { bad++; continue; }
    const id = 'f' + uid(); try { await Pics.put(id, f); out.push({ id, name: f.name.slice(0, 80), type: f.type }); } catch { bad++; }
  }
  if (bad) toast(`แนบไม่ได้ ${bad} ไฟล์ รับรูปหรือ PDF ไม่เกิน 10 MB`, 'bad');
  return out;
}
/** ของที่ตั้งเวลาไว้ ขยับไปอยู่ตามลำดับเวลาในช่วงนั้น */
function placeByTime(t, d, slot, x) {
  if (!x.time) return;
  const l = d[slot]; l.splice(l.indexOf(x), 1);
  const at = schedule(t, d).filter(e => e.slot === slot).findIndex(e => e.time > hourOf(x.time));
  l.splice(at < 0 ? l.length : at, 0, x);
}
const bico = k => ({ plane: 'j3', train: 'j8', bed: 'bed0', ticket: 'b73' })[k] ? `<img class="bico" src="${SPR[{ plane: 'j3', train: 'j8', bed: 'bed0', ticket: 'b73' }[k]]}" alt="">` : ic(k, 26);
const binder = (l, r, cls = '') => `<div class="binder ${cls}"><div class="page">${l}</div><div class="rings" aria-hidden="true">${'<i></i>'.repeat(6)}</div><div class="page">${r}</div></div>`;

function tripDays(t) {
  const now = today(), first = [...t.bookings].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)), cs = costs(t);
  const cards = t.days.map((d, i) => { const dt = addDays(t.start, i), st = dt < now ? 'done' : dt === now ? 'today' : ''; return `<a class="dcard ${st}" href="#/trip/${t.id}/day/${i + 1}"><img class="scene" ${d.photo ? `data-pic="${esc(d.photo)}"` : `src="${Pixel.scene(d.scene, chars(t))}"`} alt="ฉาก${Pixel.SCENES[d.scene]?.th || ''}"><div><small>${st === 'today' ? '<mark>วันนี้</mark>' : ''}วันที่ ${i + 1}, ${fmtDow(dt)}</small><h3>${esc(d.title || 'ยังไม่ตั้งชื่อวัน')}</h3><p>${itemsOf(d).length ? `${itemsOf(d).length} ที่` : 'ยังว่างอยู่'}</p></div></a>`; }).join('');
  return { html: walkway(t) + `<div class="get-plan">${btn('ดาวน์โหลดแผน', 'tripPic', { icon: 'image', kind: 'soft', data: { id: t.id } })}</div>` + binder(`<h2>แต่ละวัน</h2><div class="dcards">${cards}</div>`, `<h2>ตั๋วและการจอง</h2>${first.length ? `<ul class="book">${first.map(b => `<li>${bico(b.type)}<span><b>${esc(b.title)}</b>${fmtDow(b.date)} ${esc(b.time)}${/^https:\/\//i.test(b.link) ? `<a class="file" href="${esc(b.link)}" target="_blank" rel="noopener">เปิดลิงก์การจอง</a>` : ''}${(b.files || []).map(fileBtn).join('')}</span>${iconBtn('edit', `แก้ไข ${b.title}`, 'addBook', { t: t.id, id: b.id })}${iconBtn('trash', `ลบ ${b.title}`, 'delBook', { t: t.id, id: b.id })}</li>`).join('')}</ul>` : '<p class="quiet">ใส่เที่ยวบิน ที่พัก หรือตั๋ว จะได้เห็นว่าอะไรมาก่อน</p>'}${btn('เพิ่มการจอง', 'addBook', { icon: 'plus', kind: 'soft', data: { t: t.id } })}
    ${todoBox(t)}
    <h2>ทั้งทริปบนแผนที่</h2><div class="map"></div><p class="est">ค่าใช้จ่ายตามแผน <b>${baht(cs.total)}</b> ต่อคน ${baht(cs.total / t.travelers)}</p>`) + (phase(t) === 'past' ? '' : section('แนะนำสำหรับทริปนี้', `<div class="paper-card">${suggestBox(t)}</div>`)),
    mount() { const ps = [...new Set(t.days.flatMap(itemsOf).map(i => i.pid).filter(Boolean))].map(i => PLACE[i]); mountMap($('.map'), ps.map(p => pt(p)), { onPick: i => go(`#/place/${i}`) }); } };
}
const todoBox = t => `<h2>เตรียมของ</h2>${t.check.length ? `<ul class="todo">${t.check.map(c => `<li><span>${esc(c.t)}</span>${iconBtn('x', `ลบ ${c.t}`, 'delCheck', { t: t.id, id: c.id })}</li>`).join('')}</ul>` : '<p class="quiet">ยังไม่มีรายการ พิมพ์ของที่จะเอาไปได้เลย</p>'}<form class="inline" data-submit="addCheck" data-t="${t.id}"><input name="v" required maxlength="80" placeholder="พิมพ์ของที่จะเอาไป" aria-label="ของที่ต้องเตรียม">${btn('เพิ่ม', '', { icon: 'plus', type: 'submit' })}</form>${t.check.length ? btn('ลบทั้งหมด', 'clearCheck', { kind: 'ghost', data: { t: t.id } }) : ''}`;
ACT.clearCheck = el => { const t = trip(el.dataset.t), old = t.check; t.check = []; commit(); toast('ลบรายการเตรียมของแล้ว', 'ok', () => { t.check = old; save(); render(true); }); };
ACT.addBook = el => { const t = trip(el.dataset.t), b = t.bookings.find(x => x.id === el.dataset.id); sheet(b ? 'แก้ไขการจอง' : 'เพิ่มการจอง', `<form class="form" data-submit="saveBook" data-t="${t.id}" data-id="${b?.id || ''}"><fieldset><legend>ประเภท</legend><div class="radios four">${[['plane', 'บิน'], ['train', 'รถไฟ'], ['bed', 'ที่พัก'], ['ticket', 'ตั๋ว']].map(([k, l], i) => `<label><input type="radio" name="type" value="${k}" ${(b ? b.type === k : !i) ? 'checked' : ''}><span>${ic(k, 20)}${l}</span></label>`).join('')}</div></fieldset><label class="fld"><span>รายละเอียด</span><input name="title" value="${esc(b?.title || '')}" required maxlength="80" placeholder="เช่น บินกรุงเทพฯ ไปอินชอน"></label><div class="two"><label class="fld"><span>วันที่</span><input type="date" name="date" value="${esc(b?.date || t.start)}" required></label><label class="fld"><span>เวลา</span><input type="time" name="time" value="${esc(b?.time || '09:00')}" required></label></div><label class="fld"><span>ลิงก์การจอง (Agoda, Booking ฯลฯ ไม่ใส่ก็ได้)</span><input name="link" inputmode="url" autocomplete="off" value="${esc(b?.link || '')}" placeholder="วางลิงก์ https://"></label>${fileField}<div class="sheet-foot">${btn('เพิ่มการจอง', '', { type: 'submit' })}</div></form>`); };
SUBMIT.saveBook = async f => {
  const { type, title, date, time, link: pasted = '' } = formData(f), link = String(pasted).match(/https:\/\/[^\s<>"']+/i)?.[0] || ''; // แอปจองมักแชร์มาเป็นข้อความ+ลิงก์ เก็บเฉพาะลิงก์
  if (String(pasted).trim() && !link) return toast('ลิงก์ต้องขึ้นต้นด้วย https://', 'bad');
  const files = await keepFiles(f.elements.files), l = trip(f.dataset.t).bookings, old = l.find(b => b.id === f.dataset.id);
  const b = old || { id: uid() }; Object.assign(b, { type, title, date, time, link }); if (files.length) b.files = [...(b.files || []), ...files]; if (!old) l.push(b);
  save(); closeSheet(); render(true); toast(old ? 'บันทึกแล้ว' : 'เพิ่มการจองแล้ว');
};
ACT.delBook = el => { const t = trip(el.dataset.t), i = t.bookings.findIndex(b => b.id === el.dataset.id), [b] = t.bookings.splice(i, 1); save(); render(true); toast(`ลบ ${b.title} แล้ว`, 'ok', () => { t.bookings.splice(i, 0, b); save(); render(true); }); };

function tripDay(t, n) {
  const i = n - 1, d = t.days[i]; if (!d) return null;
  const sc = schedule(t, d), pts = sc.filter(e => e.p), sum = sc.reduce((s, e) => s + e.cost + (e.move ? e.move.cost * t.travelers : 0), 0), mv = sc.reduce((s, e) => s + (e.move?.min || 0), 0);
  let k = 0;
  const row = e => { const num = e.p ? ++k : 0, x = e.it, love = x.love || [], kind = PLAN_KINDS[x.kind];
    const extra = `${x.loc ? `<a class="loc" href="${esc(locUrl(x.loc))}" target="_blank" rel="noopener">${ic('pin', 15)}<span>${/^https:/i.test(x.loc) ? 'เปิดแผนที่' : esc(x.loc)}</span></a>` : ''}${(x.files || []).map(f => `<button type="button" class="file" data-act="openFile" data-id="${esc(f.id)}" data-name="${esc(f.name)}">${ic('image', 15)}<span>${esc(f.name)}</span></button>`).join('')}`; return `${e.move ? `<li class="leg" aria-label="เดินทาง ${e.move.min} นาที">${e.move.mode === 'walk' ? ic('walk', 17) : `<img src="${SPR.j9}" alt="">`}${e.move.mode === 'walk' ? 'เดิน' : 'รถ / รถไฟ'} ${e.move.min} นาที${e.move.cost ? `, คนละ ${baht(e.move.cost)}` : ''}</li>` : ''}<li class="stop" data-item="${x.id}"><button type="button" class="grip" aria-label="ลากเพื่อย้าย ${esc(e.p?.name || x.title)} หรือกดเพื่อเลือกที่ใหม่" data-grip="${x.id}">${ic('grip', 20)}</button>
      ${e.p ? `<a href="#/place/${e.p.id}" class="stop-img" tabindex="-1" aria-hidden="true">${img(e.p.photo, 200, '', '', e.p.scene)}<b>${num}</b></a>` : `<span class="stop-img note">${ic(kind?.[1] || 'edit', 22)}</span>`}
      <div><small><b class="when">${clock(e.time)}</b> ${e.p ? TYPES[e.p.types[0]].th : kind?.[0] || ''}</small><h4>${e.p ? `<a href="#/place/${e.p.id}">${esc(e.p.name)}</a>` : esc(x.title)}</h4><p>${e.cost ? baht(e.cost) : 'ฟรี'}${x.note ? ` <q>${esc(x.note)}</q>` : ''}</p>${extra}</div>
      <button type="button" class="love" aria-pressed="${love.includes(S.user.name)}" aria-label="โหวตให้ ${esc(e.p?.name || x.title)}" data-act="love" data-id="${x.id}">${ic('heart', 18)}${love.length || ''}</button>${iconBtn('edit', 'แก้ไข', 'itemMenu', { id: x.id })}</li>`; };
  const slots = Object.entries(SLOTS).map(([s, [l]]) => `<section class="slot"><header><h3>${l}</h3><button type="button" class="add" data-act="addStop" data-slot="${s}">${ic('plus', 17)}เพิ่ม</button></header><ul data-drop="${i}:${s}">${sc.filter(e => e.slot === s).map(row).join('') || `<li class="hole">ยังว่าง ลากมาวางหรือกดเพิ่ม</li>`}</ul></section>`).join('');
  return { html: `<nav class="dstrip" aria-label="เลือกวัน">${t.days.map((x, j) => `<a href="#/trip/${t.id}/day/${j + 1}" data-day="${j}" ${j === i ? 'aria-current="page"' : ''}><b>${j + 1}</b>${fmt(addDays(t.start, j))}</a>`).join('')}</nav>` + binder(`
      <header class="day-h"><div class="day-pic">${d.photo ? `<img class="scene" data-pic="${esc(d.photo)}" alt="รูปของวันนี้">` : live(d.scene, chars(t), `ฉาก${Pixel.SCENES[d.scene]?.th || ''}`)}<a class="ibtn solid" href="#/scene/${t.id}?day=${i}" aria-label="แต่งฉากของวันนี้" title="แต่งฉากของวันนี้">${ic('edit', 20)}</a></div><div><small>วันที่ ${n}, ${fmtDow(addDays(t.start, i))}</small><h2>${esc(d.title || 'ยังไม่ตั้งชื่อวัน')}</h2><p>${sc.length} ที่ เดินทางรวม ${mv} นาที ราว ${baht(sum)}</p>${btn('แก้ชื่อและที่พัก', 'editDay', { icon: 'edit', kind: 'soft sm' })}</div></header>${slots}`,
      `<h2>เส้นทางวันนี้</h2><div class="map"></div><dl class="facts small">${d.stay || d.stayLoc ? `<div><dt>${ic('bed', 18)}ที่พัก</dt><dd><a class="loc" href="${esc(locUrl(d.stayLoc || d.stay))}" target="_blank" rel="noopener">${esc(d.stay || 'เปิดแผนที่')}</a></dd></div>` : ''}${d.move ? `<div><dt>${ic('train', 18)}เดินทาง</dt><dd>${esc(d.move)}</dd></div>` : ''}</dl>
      <h2>แนะนำสำหรับวันนี้</h2>${suggestBox(t, i)}`, 'day'),
    mount() { cur = { t, i }; mountMap($('.map'), pts.map((e, j) => pt(e.p, j + 1)), { route: true, onPick: id => { const s = $$('.stop').find(x => $(`a[href="#/place/${id}"]`, x)); s?.scrollIntoView({ block: 'center', behavior: 'smooth' }); s?.classList.add('flash'); setTimeout(() => s?.classList.remove('flash'), 1200); } }); } };
}
let cur;
const find = id => { for (const s in SLOTS) { const n = cur.t.days[cur.i][s].findIndex(x => x.id === id); if (n >= 0) return [s, n]; } };
const commit = msg => { save(); render(true); if (msg) toast(msg); };
function moveItem(id, di, slot, at) {
  const [s, n] = find(id), from = cur.t.days[cur.i][s], to = cur.t.days[di][slot]; if (from === to && at > n) at--;
  const [x] = from.splice(n, 1); to.splice(at ?? to.length, 0, x);
}
Object.assign(ACT, {
  love(el) { const [s, n] = find(el.dataset.id), x = cur.t.days[cur.i][s][n]; x.love ??= []; const k = x.love.indexOf(S.user.name); k < 0 ? x.love.push(S.user.name) : x.love.splice(k, 1); commit(); },
  itemMenu(el) {
    const id = el.dataset.id, [s, n] = find(id), x = cur.t.days[cur.i][s][n], p = PLACE[x.pid];
    sheet(esc(p?.name || x.title), `<form class="form" data-submit="moveStop" data-id="${id}"><fieldset><legend>ย้ายไปวันที่</legend><div class="chips">${cur.t.days.map((_, i) => `<label class="chip"><input class="vh" type="radio" name="d" value="${i}" ${i === cur.i ? 'checked' : ''}>${i + 1}</label>`).join('')}</div></fieldset><fieldset><legend>ช่วง</legend><div class="radios three">${Object.entries(SLOTS).map(([k, [l]]) => `<label><input type="radio" name="slot" value="${k}" ${k === s ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>
      ${p ? '' : `<label class="fld"><span>ชื่อ</span><input name="title" required maxlength="80" value="${esc(x.title || '')}"></label>`}<div class="two"><label class="fld"><span>เวลา</span><input type="time" name="time" value="${x.time || ''}"></label><label class="fld"><span>ที่ไหน (ชื่อหรือลิงก์)</span><input name="loc" maxlength="300" value="${esc(x.loc || '')}"></label></div>${(x.files || []).length ? `<ul class="flist">${x.files.map(f => `<li><span>${esc(f.name)}</span>${iconBtn('trash', `ลบ ${f.name}`, 'delFile', { id, f: f.id })}</li>`).join('')}</ul>` : ''}${fileField}
      <label class="fld"><span>โน้ต</span><input name="note" maxlength="200" value="${esc(x.note || '')}" placeholder="เช่น จองโต๊ะไว้ 13:00"></label><div class="sheet-foot">${btn('เอาออก', 'delStop', { icon: 'trash', kind: 'ghost', data: { id } })}${p ? link('นำทาง', gmaps(p), { icon: 'nav', kind: 'ghost' }) : ''}${btn('บันทึก', '', { type: 'submit' })}</div></form>`);
  },
  delStop(el) { const [s, n] = find(el.dataset.id), l = cur.t.days[cur.i][s], [x] = l.splice(n, 1); closeSheet(); save(); render(true); toast('เอาออกจากแผนแล้ว', 'ok', () => { l.splice(n, 0, x); commit(); }); },
  addStop(el) {
    const slot = el.dataset.slot, inn = new Set(cur.t.days.flatMap(itemsOf).map(x => x.pid)), h = SLOTS[slot][1];
    const list = PLACES.filter(p => p.city === cur.t.city && !inn.has(p.id)).sort((a, b) => (S.favs.includes(b.id) - S.favs.includes(a.id)) || ((h >= b.open && h < b.close) - (h >= a.open && h < a.close)) || b.rating - a.rating);
    const form = `<form class="form own" data-submit="addOwn" data-slot="${slot}"><fieldset><legend>ประเภท</legend><div class="radios four">${Object.entries(PLAN_KINDS).map(([k, [l, icon]], n) => `<label><input type="radio" name="kind" value="${k}" ${n ? '' : 'checked'}><span>${ic(icon, 18)}${l}</span></label>`).join('')}</div></fieldset><label class="fld"><span>เวลา</span><input type="time" name="time"></label><label class="fld"><span>กิจกรรม</span><input name="title" required maxlength="80" placeholder="เช่น เช็กอินโรงแรม"></label><label class="fld"><span>ที่ไหน (ชื่อหรือลิงก์ Google Maps)</span><input name="loc" maxlength="300"></label><div class="two"><label class="fld"><span>ค่าใช้จ่ายต่อคน</span><input name="cost" inputmode="numeric" placeholder="0"></label><label class="fld"><span>โน้ต</span><input name="note" maxlength="200"></label></div>${fileField}<div class="acts">${btn('เพิ่มกิจกรรม', '', { type: 'submit', kind: 'soft' })}${link('หาจาก Google Maps', `#/gmaps?city=${cur.t.city}`, { icon: 'map', kind: 'ghost' })}</div></form>`;
    const picks = list.length ? `<h3 class="or">หรือเลือกจากร้านในแอป</h3><ul class="idea-l pick">${list.map(p => `<li>${img(p.photo, 160)}<span><b>${esc(p.name)}</b>${TYPES[p.types[0]].th}, ${hourText(p, addDays(cur.t.start, cur.i))}${S.favs.includes(p.id) ? ', บันทึกไว้' : ''}</span>${iconBtn('plus', `เพิ่ม ${p.name}`, 'addPid', { id: p.id, slot }, 'line')}</li>`).join('')}</ul>` : '';
    sheet(`เพิ่มช่วง${SLOTS[slot][0]}`, form + picks);
  },
  addPid(el) { cur.t.days[cur.i][el.dataset.slot].push({ id: uid(), pid: el.dataset.id, love: [] }); closeSheet(); commit(`เพิ่ม ${PLACE[el.dataset.id].name} แล้ว`); },
  editDay() { const d = cur.t.days[cur.i]; sheet(`วันที่ ${cur.i + 1}`, `<form class="form" data-submit="saveDay"><label class="fld"><span>ชื่อวัน</span><input name="title" maxlength="80" value="${esc(d.title)}"></label><label class="fld"><span>ที่พักคืนนี้</span><input name="stay" maxlength="200" value="${esc(d.stay)}" placeholder="ชื่อที่พักหรือที่อยู่"></label><label class="fld"><span>ลิงก์ Google Maps ที่พัก</span><input name="stayLoc" maxlength="500" inputmode="url" value="${esc(d.stayLoc || '')}" placeholder="วางลิงก์ตรงนี้"></label><label class="fld"><span>ไปยังไง</span><textarea name="move" rows="3" maxlength="300" placeholder="เช่น นั่ง AREX แล้วต่อสาย 3">${esc(d.move)}</textarea></label><div class="sheet-foot">${btn('บันทึก', '', { type: 'submit' })}</div></form>`); },
});
SUBMIT.moveStop = async f => {
  const { d, slot: picked, note, time, loc, title } = formData(f), id = f.dataset.id, files = await keepFiles(f.elements.files), [s, n] = find(id), x = cur.t.days[cur.i][s][n];
  const slot = time && time !== (x.time || '') ? slotOf(time) : picked;
  Object.assign(x, { note: note.trim(), time, loc: loc.trim() }); if (title?.trim()) x.title = title.trim(); if (files.length) x.files = [...(x.files || []), ...files];
  const mv = +d !== cur.i || slot !== s; if (mv) moveItem(id, +d, slot); placeByTime(cur.t, cur.t.days[+d], slot, x); closeSheet(); commit(mv ? `ย้ายไปวันที่ ${+d + 1} ช่วง${SLOTS[slot][0]}แล้ว` : 'บันทึกแล้ว');
};
ACT.delFile = el => { const [s, n] = find(el.dataset.id), x = cur.t.days[cur.i][s][n]; x.files = x.files.filter(f => f.id !== el.dataset.f); el.closest('li').remove(); save(); render(true); };
ACT.openFile = async el => {
  const u = await Pics.url(el.dataset.id).catch(() => null); if (!u) return toast('ไม่พบไฟล์นี้ในเครื่อง', 'bad');
  const name = el.dataset.name, pdf = /\.pdf$/i.test(name);
  sheet(esc(name), `<div class="form">${pdf ? '' : `<img class="framed fprev" src="${u}" alt="${esc(name)}">`}<div class="acts"><a class="btn" href="${u}" download="${esc(name)}">${ic('download', 19)}<span>ดาวน์โหลด</span></a>${pdf ? `<a class="btn ghost" href="${u}" target="_blank" rel="noopener"><span>เปิดดู</span></a>` : ''}</div></div>`);
};
SUBMIT.addOwn = async f => {
  const { title, cost, kind, time, loc, note } = formData(f); if (!title.trim()) return;
  const files = await keepFiles(f.elements.files), d = cur.t.days[cur.i], slot = time ? slotOf(time) : f.dataset.slot;
  const x = { id: uid(), title: title.trim(), cost: finite(cost, 0, 0, 1e6), love: [], kind, time, loc: loc.trim(), note: note.trim(), files };
  d[slot].push(x); placeByTime(cur.t, d, slot, x); closeSheet(); commit('เพิ่มกิจกรรมแล้ว');
};
SUBMIT.saveDay = f => { Object.assign(cur.t.days[cur.i], formData(f)); closeSheet(); commit('บันทึกแล้ว'); };

/** ลากวางด้วย pointer events: ใช้ได้ทั้งเมาส์และนิ้ว ข้ามช่วงและข้ามวันได้ */
document.addEventListener('pointerdown', e => {
  const g = e.target.closest('[data-grip]'); if (!g || e.button) return;
  e.preventDefault();
  const el = g.closest('.stop'), id = g.dataset.grip, r = el.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
  let ghost, mark, drop, raf, last = e;
  const start = () => { ghost = el.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = r.width + 'px'; document.body.append(ghost); el.classList.add('lifting'); mark = document.createElement('li'); mark.className = 'mark'; document.body.classList.add('dragging'); };
  const move = ev => {
    if (ev.pointerId !== e.pointerId) return; last = ev;
    if (!ghost) { if (Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 5) return; start(); scroll(); }
    ghost.style.transform = `translate(${ev.clientX - dx}px,${ev.clientY - dy}px) rotate(1.5deg)`;
    const o = document.elementFromPoint(ev.clientX, ev.clientY), dayEl = o?.closest('[data-day]'), list = o?.closest('[data-drop]') || o?.closest('.slot')?.querySelector('[data-drop]');
    $$('.dstrip .over').forEach(x => x.classList.remove('over')); drop = null;
    if (dayEl) { dayEl.classList.add('over'); mark.remove(); drop = { di: +dayEl.dataset.day, slot: find(id)[0] }; }
    else if (list) { const [di, slot] = list.dataset.drop.split(':'), its = $$('.stop', list), at = its.findIndex(x => { const b = x.getBoundingClientRect(); return ev.clientY < b.top + b.height / 2; }); at < 0 ? list.append(mark) : its[at].before(mark); drop = { di: +di, slot, at: at < 0 ? its.length : at }; }
  };
  const scroll = () => { const m = 90, y = last.clientY, v = y < m ? y - m : y > innerHeight - m ? y - innerHeight + m : 0; if (v) scrollBy(0, v / 6); raf = requestAnimationFrame(scroll); };
  const end = ev => {
    if (ev.pointerId !== e.pointerId) return;
    removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); cancelAnimationFrame(raf);
    if (!ghost) { if (ev.type === 'pointerup') ACT.itemMenu({ dataset: { id } }); return; }
    ghost.remove(); mark.remove(); el.classList.remove('lifting'); document.body.classList.remove('dragging'); $$('.dstrip .over').forEach(x => x.classList.remove('over'));
    if (drop && ev.type === 'pointerup') { const other = drop.di !== cur.i; if (other || drop.at != null) { moveItem(id, drop.di, drop.slot, drop.at); commit(other ? `ย้ายไปวันที่ ${drop.di + 1} แล้ว` : ''); } }
  };
  addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
});
document.addEventListener('keydown', e => { const g = e.target.closest?.('[data-grip]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ACT.itemMenu({ dataset: { id: g.dataset.grip } }); } });

// ---------- แผนที่ที่บันทึก ----------
let SP = { k: 'all', sel: null, me: null };
function tripPlaces(t) {
  const K = { all: ['ทั้งหมด', () => true], eat: ['ของกิน', has('restaurant', 'local', 'brunch')], cafe: ['คาเฟ่', has('cafe', 'bakery', 'coffee')], sight: ['ที่เที่ยว', has('sight', 'photo', 'hidden')], fav: ['ที่บันทึก', p => S.favs.includes(p.id)] };
  let list = PLACES.filter(p => p.city === t.city).filter(K[SP.k][1]); if (SP.me) list = list.sort((a, b) => km(SP.me, a) - km(SP.me, b));
  const inn = new Set(t.days.flatMap(itemsOf).map(x => x.pid));
  return { html: `<div class="saved"><div class="saved-m"><div class="map tall"></div></div><div><div class="chips scroll">${Object.entries(K).map(([k, [l]]) => chip(l, SP.k === k, 'spk', { k }, k === 'fav' ? ic('heart', 17) : '')).join('')}</div><div class="ex-bar"><p>${list.length} ที่ใน${CITIES[t.city].th}</p>${btn('ใช้ตำแหน่งของฉัน', 'locate', { icon: 'locate', kind: 'ghost sm' })}</div>
    ${list.length ? `<ul class="slist">${list.map(p => `<li class="scard" data-p="${p.id}"><button type="button" class="s-ic" data-act="showPin" data-id="${p.id}" aria-label="ดู ${esc(p.name)} บนแผนที่">${pix(TYPES[p.types[0]].pix, 44)}</button><div><h3><a href="#/place/${p.id}">${esc(p.name)}</a></h3><p class="row">${rating(p)}${price(p.price)}<span class="kind">${TYPES[p.types[0]].th}</span></p>${SP.me ? `<p class="sub">ห่างจากคุณ ${km(SP.me, p) < 1 ? Math.round(km(SP.me, p) * 1000) + ' ม.' : km(SP.me, p).toFixed(km(SP.me, p) < 100 ? 1 : 0) + ' กม.'}</p>` : ''}<div class="acts">${link('นำทาง', gmaps(p), { icon: 'nav', kind: 'ghost sm' })}${inn.has(p.id) ? '<span class="inplan">อยู่ในแผนแล้ว</span>' : btn('ลงแผน', 'addToTrip', { icon: 'plus', kind: 'soft sm', data: { id: p.id } })}</div></div>${favBtn(p.id)}</li>`).join('')}</ul>` : empty('heart', 'ยังไม่ได้บันทึกที่ไหนในเมืองนี้', 'กดหัวใจที่ร้านไหน ร้านนั้นจะขึ้นหมุดตรงนี้', CITIES[t.city].own ? link('หาจาก Google Maps', `#/gmaps?city=${t.city}`) : link('หาที่น่าไป', `#/explore?city=${t.city}`))}</div></div>`,
    mount() { SP.api = mountMap($('.map'), list.map(p => pt(p)), { onPick: id => pickSaved(id) }); if (SP.me) SP.api?.me(SP.me.lat, SP.me.lng); } };
}
const pickSaved = (id, sc = true) => { $$('.scard').forEach(c => c.classList.toggle('on', c.dataset.p === id)); if (sc) $(`.scard[data-p="${id}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
ACT.spk = el => { SP.k = el.dataset.k; render(true); };
ACT.showPin = el => { pickSaved(el.dataset.id, false); SP.api?.select(el.dataset.id); };
ACT.locate = () => { if (!navigator.geolocation) return toast('เบราว์เซอร์นี้ใช้ตำแหน่งไม่ได้', 'bad'); navigator.geolocation.getCurrentPosition(p => { SP.me = { lat: p.coords.latitude, lng: p.coords.longitude }; render(true); toast('เรียงจากใกล้คุณที่สุดแล้ว'); }, () => toast('ใช้ตำแหน่งไม่ได้ เปิดสิทธิ์ตำแหน่งในเบราว์เซอร์แล้วลองอีกครั้ง', 'bad'), { timeout: 8000 }); };

// ---------- งบ ----------
function tripBudget(t) {
  const c = costs(t), spent = t.spend.reduce((s, x) => s + x.amt, 0), left = t.budget - spent, by = Object.keys(COST_CATS).map(k => [k, t.spend.filter(x => x.cat === k).reduce((s, x) => s + x.amt, 0)]).filter(x => x[1]);
  return { html: binder(`<h2>จ่ายไปแล้ว</h2><p class="big">${baht(spent)}<small>จากงบ ${baht(t.budget)}</small></p><div class="stack" role="img" aria-label="ใช้ไป ${Math.round(spent / t.budget * 100)} เปอร์เซ็นต์ของงบ">${by.map(([k, v]) => `<i class="c-${k}" style="width:${v / Math.max(t.budget, spent) * 100}%"></i>`).join('')}</div>
      <ul class="legend">${by.map(([k, v]) => `<li><i class="c-${k}"></i>${COST_CATS[k]}<b>${baht(v)}</b></li>`).join('')}</ul><p class="${left < 0 ? 'err' : 'okk'}">${left < 0 ? `เกินงบ ${baht(-left)}` : `เหลือ ${baht(left)} คนละ ${baht(left / t.travelers)}`}</p>
      <h2>ถ้าทำตามแผน</h2><dl class="facts small"><div><dt>ของกิน</dt><dd>${baht(c.food)}</dd></div><div><dt>ค่าเข้าชม</dt><dd>${baht(c.sight)}</dd></div><div><dt>เดินทางในเมือง</dt><dd>${baht(c.move)}</dd></div></dl>${c.total > left ? `<p class="err">แผนนี้ต้องใช้อีก ${baht(c.total)} มากกว่าเงินที่เหลือ ลองตัดมื้อใหญ่ออกสักมื้อ</p>` : ''}`,
    `<h2>จดรายจ่าย</h2><form class="form" data-submit="addSpend" data-t="${t.id}"><label class="fld"><span>จ่ายค่าอะไร</span><input name="t" required maxlength="80" placeholder="เช่น ต็อกบกกีกับไข่ม้วน"></label><div class="two"><label class="fld"><span>กี่บาท</span><input name="amt" required inputmode="decimal" pattern="[0-9.,]+"></label><label class="fld"><span>หมวด</span><select name="cat">${Object.entries(COST_CATS).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label></div>${btn('จดไว้', '', { type: 'submit' })}</form>
      ${t.spend.length ? `<ul class="receipt">${[...t.spend].reverse().map(x => `<li><i class="c-${x.cat}"></i><span>${esc(x.t)}</span><b>${baht(x.amt)}</b>${iconBtn('trash', `ลบ ${x.t}`, 'delSpend', { t: t.id, id: x.id })}</li>`).join('')}</ul>` : '<p class="quiet">ยังไม่มีรายจ่าย จดอันแรกได้เลย</p>'}`) };
}
SUBMIT.addSpend = f => { const { t, amt, cat } = formData(f), n = +amt.replace(/,/g, ''); if (!(n > 0)) return toast('ใส่จำนวนเงินมากกว่า 0', 'bad'); trip(f.dataset.t).spend.push({ id: uid(), t: t.trim(), amt: n, cat }); commit('จดรายจ่ายแล้ว'); };
ACT.delSpend = el => { const s = trip(el.dataset.t).spend, i = s.findIndex(x => x.id === el.dataset.id), [x] = s.splice(i, 1); save(); render(true); toast(`ลบ ${x.t} แล้ว`, 'ok', () => { s.splice(i, 0, x); commit(); }); };

// ---------- เช็กลิสต์ ----------
function tripCheck(t) {
  const n = t.check.filter(c => c.d).length, g = [...new Set(t.check.map(c => c.g))];
  return { html: `<div class="paper-card"><header class="chk-h">${sticker(t.check.length && n === t.check.length ? 'star' : 'suitcase')}<div><h2>${!t.check.length ? 'ยังไม่มีรายการ เพิ่มของได้เลย' : n === t.check.length ? 'พร้อมออกเดินทาง' : `เหลืออีก ${t.check.length - n} อย่าง`}</h2><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${t.check.length}" aria-valuenow="${n}" aria-label="เตรียมของแล้ว"><i style="width:${n / Math.max(1, t.check.length) * 100}%"></i></div></div></header><div class="chk">${g.map(k => `<fieldset><legend>${esc(k)}</legend>${t.check.filter(c => c.g === k).map(c => `<div><label><input type="checkbox" data-chk="${c.id}" data-t="${t.id}" ${c.d ? 'checked' : ''}><span>${esc(c.t)}</span></label>${iconBtn('x', `ลบ ${c.t}`, 'delCheck', { t: t.id, id: c.id })}</div>`).join('')}</fieldset>`).join('')}</div>
    <form class="inline" data-submit="addCheck" data-t="${t.id}"><input name="v" required maxlength="80" placeholder="เพิ่มของที่ต้องเตรียม" aria-label="ของที่ต้องเตรียม">${btn('เพิ่ม', '', { icon: 'plus', type: 'submit' })}</form></div>` };
}
document.addEventListener('change', e => { const id = e.target.dataset?.chk; if (!id) return; trip(e.target.dataset.t).check.find(c => c.id === id).d = e.target.checked; save(); render(true); $(`[data-chk="${id}"]`)?.focus(); });
SUBMIT.addCheck = f => { const v = formData(f).v.trim(); if (!v) return; trip(f.dataset.t).check.push({ id: uid(), g: 'เพิ่มเอง', t: v, d: false }); commit(); $('.inline input')?.focus(); };
ACT.delCheck = el => { const t = trip(el.dataset.t); t.check = t.check.filter(c => c.id !== el.dataset.id); commit(); };

// ---------- เพื่อนร่วมทริป ----------
const ROLE = { owner: 'เจ้าของทริป', edit: 'แก้แผนได้', view: 'ดูอย่างเดียว' };
/** คนที่บันทึกไว้ในห้องแต่งตัวแต่ยังไม่อยู่ในทริปนี้ */
const matesLeft = t => crewAll().filter(m => !m.me && !t.members.some(x => x.name === m.name));
const addMember = (t, m) => { t.members.push({ name: m.name, role: 'edit', char: m.char }); t.travelers = Math.max(t.travelers, t.members.length); commit(`เพิ่ม ${m.name} แล้ว`); };
ACT.mateIn = el => { const m = crewAll().find(x => x.key === el.dataset.k); if (m) addMember(trip(el.dataset.t), m); };
function tripPeople(t) {
  return { html: `<div class="people"><div class="crew">${t.members.map((m, i) => `<figure><img class="pix" src="${Pixel.charUrl(m.char)}" alt=""><figcaption><b>${esc(m.name)}</b><small>${ROLE[m.role]}</small></figcaption>${m.role === 'owner' ? `<a class="btn ghost sm" href="#/dress?t=${t.id}"><span>แต่งตัว</span></a>` : `<div class="acts">${link('แต่งตัว', `#/dress?who=${encodeURIComponent(m.name)}&t=${t.id}`, { kind: 'ghost sm' })}${iconBtn('trash', `เอา ${m.name} ออก`, 'delMate', { t: t.id, i })}</div>`}</figure>`).join('')}</div>
    <div class="paper-card"><h2>ชวนเพื่อน</h2>${matesLeft(t).length ? `<p>แตะคนที่บันทึกไว้เพื่อเพิ่มเข้าทริป</p><div class="chips whos">${matesLeft(t).map(m => chip(esc(m.name), false, 'mateIn', { t: t.id, k: m.key }, `<img src="${Pixel.faceUrl(m.char)}" alt="">`)).join('')}</div>` : ''}<form class="inline" data-submit="addMate" data-t="${t.id}"><input name="v" required maxlength="24" placeholder="ชื่อเพื่อน" aria-label="ชื่อเพื่อน">${btn('เพิ่มเพื่อน', '', { icon: 'plus', type: 'submit' })}</form><p>ส่งลิงก์ให้เพื่อนเปิดแล้วเพิ่มสำเนาแผนนี้เข้าแอปของตัวเองได้ แผนที่แก้ทีหลังต้องส่งลิงก์ใหม่</p>${btn('แชร์ทริป', 'shareTrip', { icon: 'link', kind: 'soft', data: { id: t.id } })}</div></div>` };
}
SUBMIT.addMate = f => { const v = formData(f).v.trim(), t = trip(f.dataset.t); if (!v) return; if (t.members.some(m => m.name === v)) return toast(`${v} อยู่ในทริปนี้แล้ว`, 'bad'); addMember(t, crewAll().find(m => !m.me && m.name === v) || newMate(v, 'friend', randomLook({ sp: Math.random() < .5 ? 'i2' : 'i7' }))); };
ACT.delMate = el => { const m = trip(el.dataset.t).members, i = +el.dataset.i, [x] = m.splice(i, 1); save(); render(true); toast(`เอา ${x.name} ออกแล้ว`, 'ok', () => { m.splice(i, 0, x); commit(); }); };
ACT.shareTrip = async el => { const t = trip(el.dataset.id), url = `${location.href.split('#')[0]}#/join/${pack(t)}`; if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: t.name, url }); } catch { /* ผู้ใช้ปิดเอง */ } return; } try { await navigator.clipboard.writeText(url); toast('คัดลอกลิงก์ทริปแล้ว'); } catch { sheet('ลิงก์ทริป', `<p>คัดลอกลิงก์นี้ส่งให้เพื่อน</p><textarea class="copybox" readonly rows="5" onfocus="this.select()">${esc(url)}</textarea>`); } };
VIEWS.join = data => { const t = data && unpack(data); if (!t) return { title: 'ลิงก์ทริป', html: empty('cloud', 'เปิดลิงก์ทริปนี้ไม่ได้', 'ลิงก์อาจถูกตัดไม่ครบ ขอให้เพื่อนส่งมาใหม่อีกครั้ง', link('กลับหน้าแรก', '#/home')) }; joining = t;
  return { title: t.name, html: `<div class="paper-card join">${live(t.days[0].scene, chars(t))}<h1>${esc(t.name)}</h1><p>${CITIES[t.city].name} ${range(t)}${t.members.length ? ` กับ${esc(t.members.map(m => m.name).join(', '))}` : ''}</p><ul class="plain">${t.days.map((d, i) => `<li>วันที่ ${i + 1} ${esc(d.title)}, ${itemsOf(d).length} ที่</li>`).join('')}</ul>${t.moments.length ? `<h2>โมเมนต์ในลิงก์นี้</h2><ul class="plain">${t.moments.slice(-4).map(m => `<li class="hand">${esc(m.by)}: ${esc(m.text)}</li>`).join('')}</ul>` : ''}<div class="acts">${S.trips.some(x => (x.oid || x.id) === t.oid) ? btn(`รวม ${t.moments.length} โมเมนต์เข้าเล่มเดิม`, 'moMerge', { icon: 'heart' }) + btn('เพิ่มเป็นทริปใหม่', 'joinTrip', { icon: 'plus', kind: 'ghost' }) : btn('เพิ่มเข้าทริปของฉัน', 'joinTrip', { icon: 'plus' })}</div></div>` }; };
let joining;
ACT.joinTrip = () => { joining.days.flatMap(itemsOf).forEach(x => PLACE[x.pid]?.g && keepG(PLACE[x.pid])); keepCity(joining.city); S.trips.push(joining); save(); go(`#/trip/${joining.id}`); toast('เพิ่มทริปแล้ว'); };

// ---------- SOS ----------
function tripSos(t) {
  const c = COUNTRIES[CITIES[t.city].country], n = clamp(diffDays(t.start, today()), 0, t.days.length - 1), stay = t.days[n].stay || t.days.find(d => d.stay)?.stay, tel = x => x.replace(/[^\d+]/g, '');
  return { html: `<div class="sos"><section><div class="paper-card"><h2>โทรในประเทศ${landOf(t.city)}</h2><div class="calls">${c.sos.map(([no, l]) => `<a href="tel:${tel(no)}">${ic('phone', 24)}<b>${no}</b><span>${l}</span></a>`).join('')}</div></div>
    ${c.embassy ? `<div class="paper-card"><h2>${c.embassy.name}</h2><ul class="book">${c.embassy.phones.map(([v, s, l]) => `<li>${ic('phone', 22)}<span><b><a href="tel:${v}">${s}</a></b>${l}</span></li>`).join('')}<li>${ic('pin', 22)}<span><b>${c.embassy.addr}</b><a href="${c.embassy.src}" target="_blank" rel="noopener">${CITIES[t.city].country === 'XX' ? 'หาเบอร์สถานทูตที่เว็บกรมการกงสุล' : 'เช็กเบอร์ล่าสุดที่เว็บสถานทูต'}</a></span></li></ul></div>` : ''}</section>
    <section><div class="paper-card">${stay ? `<h2>ที่พักของเรา</h2><p class="stay">${ic('bed', 22)}${esc(stay)}</p>` : `<h2>ที่พักของเรา</h2><p class="quiet">ยังไม่ได้ใส่ เพิ่มได้ในหน้าแต่ละวัน จะได้ยื่นให้คนขับดู</p>`}</div>${c.phrases.length ? `<div class="paper-card"><h2>ยื่นหน้าจอให้ดู หรือกดฟัง</h2><ul class="phr">${c.phrases.map(p => `<li><div><small>${p[0]}</small><b lang="${c.lang}">${p[1]}</b><span>${p[2]}</span></div>${iconBtn('volume', `ฟังเสียง ${p[0]}`, 'say', { v: p[1], l: c.lang }, 'line')}</li>`).join('')}</ul></div>` : ''}</section></div>` };
}
ACT.say = el => { if (!window.speechSynthesis) return toast('เครื่องนี้อ่านออกเสียงไม่ได้', 'bad'); const u = new SpeechSynthesisUtterance(el.dataset.v); u.lang = el.dataset.l; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); };
