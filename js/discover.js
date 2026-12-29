/* หน้า Home, Explore, Place, Food & Cafe, Photo Spots */
const VIEWS = {}, ACT = {};
const byPop = (a, b) => !!b.web - !!a.web || b.reviews * b.rating - a.reviews * a.rating;
const isTH = p => +(CITIES[p.city].country === 'TH');
const has = (...t) => p => p.types.some(x => t.includes(x));

VIEWS.home = () => {
  const t = nextTrip(), h = new Date().getHours(), hi = h < 11 ? 'อรุณสวัสดิ์' : h < 17 ? 'สวัสดีตอนบ่าย' : 'สวัสดีตอนเย็น';
  const first = t && [...t.bookings].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  const [n, txt] = t ? countdown(t) : [];
  const hero = t ? `<a class="banner" href="#/trip/${t.id}">${live(t.days[0] && phase(t) === 'now' ? t.days[diffDays(t.start, today())].scene : t.city === 'seoul' ? 'bench' : stampScene(t.city), chars(t), `ภาพพิกเซลของ${t.members.map(m => m.name).join('กับ')}ที่${CITIES[t.city].th}`)}
      <div class="banner-t"><h2>${esc(t.name)}</h2><p>${range(t)}</p></div></a>
      <div class="banner-b"><div class="count"><b>${n}</b><span>${txt}</span></div>${first ? `<div class="first"><small>อย่างแรก</small><span><b>${fmtDow(first.date)} ${esc(first.time)}</b> ${esc(first.title)}</span></div>` : ''}<a class="btn" href="#/trip/${t.id}"><span>เปิดแผนทริป</span></a></div>`
    : empty('suitcase', 'ยังไม่มีทริปถัดไป', 'เลือกเมืองกับวันที่ แล้วเราจะร่างแผนวันแรกให้', link('สร้างทริป', '#/plan', { icon: 'plus', kind: 'soft' }));
  return { title: 'Home', html: `
  ${installCard()}
  <section class="hero"><div class="hero-l"><p class="hi"><img class="pix" src="${Pixel.faceUrl(S.user.char)}" width="52" height="52" alt=""><span>${hi} ${esc(S.user.name)}<small id="now">${nowText()}</small></span></p>
    <h1>วันหยุดนี้ อยากตื่นที่เมืองไหน</h1></div>
    <div class="hero-r">${hero}</div></section>
  ${t ? walkway(t) : ''}
  ${eatHome()}
  ${dashboard()}
  ${section('โพลารอยด์ล่าสุด', S.polas.length ? `<div class="rail polas">${S.polas.slice(0, 6).map((p, i) => `<a class="pola" href="#/memories?tab=polas" style="--r:${[-3, 2, -1.5, 3, -2, 1.5][i]}deg">${polaImg(p, ' loading="lazy"')}<b>${esc(p.cap || (p.date ? fmt(p.date) : ''))}</b></a>`).join('')}${S.polas.length > 6 ? `<a class="pmore" href="#/memories?tab=polas">+${S.polas.length - 6}<span>ดูทั้งหมด</span></a>` : ''}</div>` : `<div class="paper-card near-c"><p>ยังไม่มีโพลารอยด์ ทำใบแรกแล้วจะมาโชว์ตรงนี้</p>${link('ทำโพลารอยด์', '#/polaroid', { icon: 'plus', kind: 'soft' })}</div>`, ['ดูทั้งหมด', '#/memories?tab=polas'])}
  ${section('ที่ที่ฉันติดหัวใจไว้', S.favs.some(id => PLACE[id]) ? `<div class="rail minis hearts">${S.favs.filter(id => PLACE[id]).reverse().map(id => placeMini(PLACE[id])).join('')}</div>` : `<div class="paper-card near-c"><p>กดหัวใจที่ร้านไหน ร้านนั้นจะมาอยู่ตรงนี้</p>${link('ไปหาร้าน', '#/explore', { icon: 'heart', kind: 'soft' })}</div>`)}
  ${section('ระหว่างรอทริป', playCards(), ['มุมเล่น', '#/play'])}
  ${dressBox()}` };
};

// ---------- Explore ----------
let F = {};
const F0 = () => ({ q: '', city: '', type: '', price: '', rating: '', style: '', open: '', sort: 'near', view: 'list' });
let exPos = null; // ตำแหน่งของฉัน ใช้ตอนเรียงแบบใกล้ฉัน
const askPos = (ok, no) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => { exPos = { lat: p.coords.latitude, lng: p.coords.longitude }; ok(); }, no, { timeout: 10000, maximumAge: 300000 }) : no();
function results() {
  const q = F.q.trim().toLowerCase();
  return PLACES.filter(p => (!F.city || p.city === F.city) && (!F.type || p.types.includes(F.type)) && (!F.price || p.price <= +F.price) && (!F.rating || p.rating >= +F.rating) && (!F.style || p.styles.includes(F.style)) && (!F.open || !p.web && isOpen(p))
    && (!q || [p.name, p.addr, p.blurb, CITIES[p.city].name, CITIES[p.city].th, ...p.types.map(t => TYPES[t].th), ...p.sig.map(s => s[0])].join(' ').toLowerCase().includes(q)))
    .sort(F.sort === 'near' ? (a, b) => (exPos ? nearBand(km(exPos, a)) - nearBand(km(exPos, b)) : 0) || isTH(b) - isTH(a) || (exPos ? nearRank({ d: km(exPos, a), rating: a.rating }, { d: km(exPos, b), rating: b.rating }) : byPop(a, b)) : { rating: (a, b) => b.rating - a.rating, cheap: (a, b) => a.cost - b.cost }[F.sort] || byPop);
}
const filterBody = () => {
  const g = (title, key, opts) => `<fieldset><legend>${title}</legend><div class="chips">${Object.entries(opts).map(([v, l]) => chip(l, F[key] === v, 'setF', { k: key, v })).join('')}</div></fieldset>`;
  return g('เมือง', 'city', Object.fromEntries(READY.map(([k, c]) => [k, c.th]))) + g('ราคาไม่เกิน', 'price', { 1: '฿', 2: '฿฿', 3: '฿฿฿', 4: '฿฿฿฿' }) + g('คะแนนขั้นต่ำ', 'rating', { '4.5': '4.5 ขึ้นไป', '4.7': '4.7 ขึ้นไป' }) + g('สไตล์', 'style', STYLES) + g('เวลา', 'open', { 1: 'เปิดอยู่ตอนนี้' });
};
const exQuery = () => { const d = F0(), q = new URLSearchParams(Object.entries(F).filter(([k, v]) => v !== d[k])).toString(); return q ? `?${q}` : ''; };
const activeF = () => ['city', 'price', 'rating', 'style', 'open'].filter(k => F[k]).length;
VIEWS.explore = (_, q) => {
  F = { ...F0(), ...Object.fromEntries(Object.entries(q).filter(([k]) => k in F0())) };
  return { title: 'Explore', html: `<div class="explore"><aside class="filters" aria-label="ตัวกรอง"><div id="f-side">${filterBody()}</div>${btn('ล้างตัวกรอง', 'clearF', { kind: 'ghost' })}</aside>
    <div><h1 id="ex-title"></h1><form class="search" data-submit="search" role="search">${ic('search')}<input id="ex-q" name="q" type="search" value="${esc(F.q)}" placeholder="เมือง คาเฟ่ หรือเมนู" aria-label="ค้นหาเมือง คาเฟ่ หรือเมนู"><button class="btn" type="submit"><span>ค้นหา</span></button></form>
    <div class="cats" id="ex-types" role="group" aria-label="หมวดร้าน"></div><div id="near">${nearBox()}</div><div id="ex-fav">${exFav()}</div><a class="gbar" href="#/gmaps"><img src="${SPR.j74}" alt=""><span><b>หาร้านจริงจาก Google Maps</b>วางลิงก์ร้านที่ชอบ แล้วเพิ่มลงทริปได้เลย</span>${ic('right', 20)}</a>
    <nav class="guides" aria-label="คู่มือ"><a href="#/food">${pix('bowl', 32)}<span>Food & Cafe guide</span></a><a href="#/photo">${pix('camera', 32)}<span>Photo spot guide</span></a></nav>
    <div class="ex-bar"><p id="ex-n" aria-live="polite"></p><button class="btn ghost only-m" type="button" data-act="openFilters">${ic('filter', 19)}<span>ตัวกรอง<b id="f-n"></b></span></button>
      <label class="sel"><span class="vh">เรียงตาม</span><select id="ex-sort"><option value="near">ใกล้ฉัน</option><option value="pop">ยอดนิยม</option><option value="rating">คะแนนสูงสุด</option><option value="cheap">ราคาถูกก่อน</option></select></label>
      ${iconBtn('map', 'สลับแผนที่กับรายการ', 'toggleMap', {}, 'line')}</div>
    <div id="ex-out"></div></div></div>`, mount() {
    $('#ex-sort').value = F.sort;
    $('#ex-q').oninput = e => { F.q = e.target.value; paint(false); };
    $('#ex-sort').onchange = e => {
      F.sort = e.target.value; if (F.sort !== 'near' || exPos) return paint();
      askPos(() => paint(), () => { toast('หาตำแหน่งไม่ได้ เรียงตามความนิยมแทน'); paint(); });
    };
    paint(!hist.back);
    if (F.sort === 'near' && !exPos) askPos(() => paint(false), () => {});
  } };
};
/** แถวที่กดหัวใจไว้ บนหน้า Explore */
const exFav = () => { const l = S.favs.filter(id => PLACE[id]).reverse(); return l.length ? `<h2 class="fav-h">ที่ฉันติดหัวใจไว้</h2><div class="rail favline">${l.map(id => `<a href="#/place/${id}">${img(PLACE[id].photo, 160, '', '', PLACE[id].scene)}<b>${esc(PLACE[id].name)}</b></a>`).join('')}</div>` : ''; };
const STEP = 12;
let paintT, shown = STEP;
function paint(wait = true) {
  shown = STEP;
  const out = $('#ex-out'); if (!out) return;
  const list = results();
  history.replaceState(history.state, '', `#/explore${exQuery()}`); // จำตัวกรองไว้ในลิงก์ ย้อนกลับมาแล้วยังอยู่
  $('#ex-title').innerHTML = F.city ? `เที่ยว${esc(CITIES[F.city].th)}` : '<span class="nb">หาที่กิน</span> <span class="nb">ที่นั่ง</span> <span class="nb">ที่ถ่ายรูป</span>';
  $('#ex-types').innerHTML = ['cafe', 'bakery', 'brunch', 'restaurant', 'local', 'coffee', 'hidden', 'photo', 'sight', 'workshop'].map(k => `<button type="button" data-act="setF" data-k="type" data-v="${k}" aria-pressed="${F.type === k}"><span>${pix(TYPES[k].pix, 36)}</span>${TYPES[k].th}</button>`).join(''); // กดซ้ำ = ดูทั้งหมด
  $('#f-side').innerHTML = filterBody(); if ($('#f-sheet')) $('#f-sheet').innerHTML = filterBody();
  $('#f-n').textContent = activeF() ? ` ${activeF()}` : '';
  $('#ex-n').textContent = `เจอ ${list.length} ที่`;
  clearTimeout(paintT); clearMaps(); nearSync();
  const show = () => {
    if (!list.length) return out.innerHTML = empty('cloud', 'ไม่มีที่ไหนตรงทุกเงื่อนไข', F.q ? `ลองคำที่สั้นลง หรือเอาตัวกรองออก` : 'ลองเอาตัวกรองออกสักข้อ', btn('ล้างตัวกรอง', 'clearF'));
    if (F.view === 'map') { out.innerHTML = '<div class="mapwrap"><div class="map tall"></div><div id="ex-pick"></div></div>'; const pick = id => $('#ex-pick').innerHTML = placeCard(PLACE[id]); mountMap($('.map', out), list.map(p => pt(p)), { onPick: pick }); pick(list[0].id); return; }
    out.innerHTML = `<div class="grid">${list.slice(0, shown).map(placeCard).join('')}</div>${moreBtn(list.length)}`;
  };
  if (wait) { out.innerHTML = `<div class="grid">${skeleton(6)}</div>`; paintT = setTimeout(show, 280); } else show();
}
const moreBtn = n => n > shown ? `<div class="acts end mid" id="ex-more">${btn(`ดูอีก ${Math.min(STEP, n - shown)} ที่`, 'moreEx', { kind: 'ghost' })}</div>` : '';
Object.assign(ACT, {
  moreEx() {
    const list = results(), from = shown, g = $('#ex-out .grid'); shown += STEP;
    g.insertAdjacentHTML('beforeend', list.slice(from, shown).map(placeCard).join('')); $('#ex-more').outerHTML = moreBtn(list.length);
    $('a, button', g.children[from])?.focus({ preventScroll: true });
  },
  setF(el) { const { k, v } = el.dataset; F[k] = F[k] === v ? '' : v; paint(); },
  clearF() { F = { ...F0(), view: F.view }; $('#ex-q').value = ''; paint(); },
  toggleMap() { F.view = F.view === 'map' ? 'list' : 'map'; paint(false); },
  openFilters() { sheet('ตัวกรอง', `<div id="f-sheet">${filterBody()}</div><div class="sheet-foot">${btn('ล้าง', 'clearF', { kind: 'ghost' })}${btn('ดูผลลัพธ์', 'closeSheet')}</div>`); },
  closeSheet,
  fav(el) { const id = el.dataset.id, i = S.favs.indexOf(id); i < 0 ? S.favs.push(id) : S.favs.splice(i, 1); save(); if ($('#ex-fav')) $('#ex-fav').innerHTML = exFav(); if (i < 0) burst(el); $$(`.fav[data-id="${id}"]`).forEach(b => b.setAttribute('aria-pressed', i < 0)); toast(i < 0 ? `บันทึก ${PLACE[id].name} แล้ว` : `เอา ${PLACE[id].name} ออกแล้ว`); if (location.hash.includes('/places') || location.hash.startsWith('#/profile')) render(true); },
});

// ---------- เพิ่มลงทริป ----------
let adding = [];
ACT.addToTrip = el => { adding = [el.dataset.id]; addSheet(); };
function addSheet(tid) {
  const city = PLACE[adding[0]].city, list = S.trips.filter(t => phase(t) !== 'past'), t = list.find(x => x.id === tid) || list.find(x => x.city === city);
  const name = adding.length > 1 ? `${adding.length} ที่` : PLACE[adding[0]].name;
  if (!t) return sheet('เพิ่มลงทริป', empty('suitcase', `ยังไม่มีทริป${CITIES[city].th}`, `สร้างทริปก่อน แล้ว ${esc(name)} จะอยู่ในรายการที่บันทึกรอไว้`, btn(`สร้างทริป${CITIES[city].th}`, 'newTripFor', { icon: 'plus', data: { city } })));
  sheet(`เพิ่ม ${esc(name)}`, `<form data-submit="addPlace" class="form"><fieldset><legend>ทริป</legend><div class="radios">${list.filter(x => x.city === city).map(x => `<label><input type="radio" name="tid" value="${x.id}" ${x === t ? 'checked' : ''}><span>${esc(x.name)}<small>${range(x)}</small></span></label>`).join('')}</div></fieldset>
    <fieldset><legend>วันไหน</legend><div class="radios two">${t.days.map((d, i) => `<label><input type="radio" name="d" value="${i}" ${i ? '' : 'checked'}><span>วันที่ ${i + 1}<small>${fmtDow(addDays(t.start, i))}</small></span></label>`).join('')}</div></fieldset>
    <fieldset><legend>ช่วง</legend><div class="radios three">${Object.entries(SLOTS).map(([k, [l]], i) => `<label><input type="radio" name="slot" value="${k}" ${i === 1 ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>
    <div class="sheet-foot">${btn('เพิ่มลงทริป', '', { icon: 'plus', type: 'submit' })}</div></form>`);
  $$('[name=tid]', dlg()).forEach(r => r.onchange = () => addSheet(r.value));
}
ACT.newTripFor = el => { adding.forEach(i => S.favs.includes(i) || S.favs.push(i)); save(); closeSheet(); go(`#/plan?city=${el.dataset.city}`); };
const SUBMIT = {
  noop() {},
  search(f) { const q = formData(f).q.trim(), c = READY.find(([, c]) => q && (c.name.toLowerCase() === q.toLowerCase() || c.th === q)); if (c) go(`#/explore?city=${c[0]}`); else go(q ? `#/explore?q=${encodeURIComponent(q)}` : '#/explore'); },
  addPlace(f) { const { tid, d, slot } = formData(f), t = trip(tid); adding.forEach(pid => t.days[d][slot].push({ id: uid(), pid, love: [] })); save(); closeSheet(); toast(`เพิ่มลงวันที่ ${+d + 1} แล้ว`); if (location.hash.includes('/trip/')) render(true); },
};
const trip = id => S.trips.find(t => t.id === id);

// ---------- Place ----------
const weekList = p => p.week ? `<details class="week"><summary>ดูทั้งสัปดาห์</summary><ul class="plain">${['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัส', 'ศุกร์', 'เสาร์'].map((n, i) => `<li><span>${n}</span>${p.week[i] || 'ดูใน Google Maps'}</li>`).join('')}</ul><small>จาก Google Maps ณ 29 ธ.ค. 2026</small></details>` : '';
VIEWS.place = id => {
  const p = PLACE[id]; if (!p) return notFound();
  const c = CITIES[p.city], near = PLACES.filter(x => x.city === p.city && x.id !== id).sort((a, b) => km(p, a) - km(p, b)).slice(0, 4), spot = PHOTO_SPOTS.find(s => s.id === id);
  return { title: p.name, back: `#/explore?city=${p.city}`, html: `<article class="detail"><div class="gal">${p.stock !== undefined ? `<div class="gal-g">${img(p.photo, 0, p.name, '', p.scene)}</div>` : p.photo < 0 ? `<div class="gal-g">${img(-1, 0, '', '', p.scene)}</div>` : `<button type="button" data-act="viewer" data-list="${p.photo},${near.find(x => typeof x.photo === 'number' && x.photo >= 0)?.photo ?? p.photo}" data-i="0" aria-label="ดูรูปเต็มจอ">${img(p.photo, 1200, p.name, '', p.scene)}</button>`}${favBtn(id)}<div class="cv-acts"><label class="btn ghost">${ic('image', 19)}<span>${p.stock === undefined ? 'ใส่รูปปกเอง' : 'เปลี่ยนรูปปก'}</span><input class="vh" type="file" accept="image/*" id="cv-up"></label>${p.stock === undefined ? '' : btn('เอารูปออก', 'coverOff', { kind: 'ghost', data: { id } })}</div></div>
    <div class="detail-b"><p class="row kinds">${p.types.map(t => `<a href="#/explore?type=${t}&city=${p.city}">${pix(TYPES[t].pix, 22)}${TYPES[t].th}</a>`).join('')}</p><h1>${esc(p.name)}</h1><p class="row">${rating(p)}${price(p.price)}</p><p class="lead">${esc(p.blurb)}</p>
    <div class="acts">${btn('เพิ่มลงทริป', 'addToTrip', { icon: 'plus', data: { id } })}${link('นำทาง', gmaps(p), { icon: 'nav', kind: 'ghost' })}${p.g || p.web || p.types.includes('sight') ? link(p.web ? 'ดูรูปจริงและรีวิวใน Google Maps' : 'รีวิวใน Google Maps', gPlaceUrl(p), { icon: 'map', kind: 'ghost' }) : ''}</div>
    <dl class="facts"><div><dt>${ic('pin', 18)}ที่อยู่</dt><dd>${esc(p.addr)}${p.area ? '' : `, ${c.name}`}</dd></div><div><dt>${ic('clock', 18)}เวลา</dt><dd>${hourText(p)} ${openTag(p)}${weekList(p)}</dd></div><div><dt>${ic('wallet', 18)}ต่อคน</dt><dd>${p.spend ? spendText(p.spend) : p.cost ? `ราว ${baht(p.cost)}` : p.g || p.web ? 'ดูราคาใน Google Maps' : 'ไม่มีค่าใช้จ่าย'}</dd></div></dl>
    ${p.sig.length ? `<h2>เมนูเด่น</h2><ul class="menu">${p.sig.map(s => `<li><span>${esc(s[0])}</span><i></i><b>${baht(s[1])}</b></li>`).join('')}</ul>` : ''}
    ${spot ? `<a class="tipcard" href="#/photo/${id}">${sticker('camera')}<span><b>มีคู่มือถ่ายรูปที่นี่</b>แสงสวย ${spot.light[0]}:00–${spot.light[1]}:00 พร้อม ${spot.poses.length} ท่าโพส</span></a>` : ''}</div>
    ${p.approx ? '' : '<div class="detail-m"><div class="map"></div></div>'}</article>${section('เดินต่อใกล้ ๆ', `<div class="rail minis">${near.map(placeMini).join('')}</div>`)}`,
    mount() { $('#cv-up').onchange = e => setCover(id, e.target.files[0]); if (!p.approx) mountMap($('.map'), [pt(p), ...near.map(x => pt(x))], { onPick: i => i !== id && go(`#/place/${i}`) })?.select(id); } };
};

// ---------- Food & Cafe ----------
VIEWS.food = (cid) => {
  const col = COLLECTIONS.find(c => c.id === cid);
  if (col) return { title: col.title, back: '#/food', html: `<header class="cover">${img(col.photo, 1400)}<div><h1>${col.title}</h1><p>${col.text}</p></div></header><div class="grid">${col.ids.map(i => placeCard(PLACE[i])).join('')}</div>` };
  const dishes = ['petit-jardin', 'matcha-hanok', 'bap-sang', 'ramen-kawa', 'stonewall', 'song-wat', 'khaosoi', 'sora-sushi', 'pancake-to', 'padthai'].map(i => PLACE[i]);
  return { title: 'Food & Cafe', back: '#/explore', html: `<header class="page-h"><h1>Food & Cafe guide</h1><p>เริ่มจากความอยาก แล้วค่อยเลือกเมือง</p></header>
    <div class="cols">${COLLECTIONS.map(c => `<a class="col" href="#/food/${c.id}">${img(c.photo, 900)}<div><h2>${c.title}</h2><p>${c.text}</p><span>${c.ids.length} ร้าน</span></div></a>`).join('')}</div>
    ${section('จานที่ต้องสั่ง', `<div class="rail dishes">${dishes.map(p => `<a class="dish" href="#/place/${p.id}">${img(p.photo, 360, '', '', p.scene)}<b>${esc(p.sig[0][0])}</b><span>${esc(p.name)}</span><em>${baht(p.sig[0][1])}</em></a>`).join('')}</div>`)}
    ${['cafe', 'bakery', 'brunch', 'local'].map(k => section(TYPES[k].th, `<div class="grid three">${PLACES.filter(p => p.types.includes(k)).sort((a, b) => b.rating - a.rating).slice(0, 3).map(placeCard).join('')}</div>`, ['ดูทั้งหมด', `#/explore?type=${k}`])).join('')}` };
};

// ---------- Photo spots ----------
VIEWS.photo = (id, q) => {
  if (id) return photoDetail(id);
  const k = Object.hasOwn(POSE_KINDS, q.kind) ? q.kind : '', spots = PHOTO_SPOTS.filter(s => !k || s.kinds.includes(k));
  return { title: 'Photo spots', back: '#/explore', html: `<header class="page-h"><h1>Photo spot guide</h1><p>ไปตอนไหน ยืนตรงไหน ใส่ชุดอะไร</p></header>
    <div class="chips scroll">${[['', 'ทุกแบบ'], ...Object.entries(POSE_KINDS)].map(([v, l]) => `<a class="chip" ${v === k ? 'aria-current="true"' : ''} href="#/photo${v ? `?kind=${v}` : ''}">${l}</a>`).join('')}</div>
    <div class="spots">${spots.map(s => { const p = PLACE[s.id]; return `<a class="spot" href="#/photo/${s.id}">${img(p.photo, 700, '', '', p.scene)}<span class="light">${ic('sun', 18)}${s.light[0]}:00–${s.light[1]}:00</span><h3>${esc(p.name)}</h3><p>${CITIES[p.city].name} เหมาะกับ${s.kinds.map(x => POSE_KINDS[x]).join(', ')}</p></a>`; }).join('')}</div>
    ${section('ท่าโพส', `<div class="poses">${Object.entries(POSES).filter(([, p]) => !k || p.kind === k).map(([i, p]) => poseCard(i, p)).join('')}</div>`)}
    ${section('วางกล้องแบบไหนได้ภาพแบบไหน', `<div class="angles">${Object.entries(ANGLES).map(([a, [t, d]]) => `<figure>${angleArt(a)}<figcaption><b>${t}</b>${d}</figcaption></figure>`).join('')}</div>`)}` };
};
const poseCard = (i, p) => `<figure class="posec">${poseArt(i)}<figcaption><small>${POSE_KINDS[p.kind]}</small><b>${p.th}</b>${p.tip}</figcaption></figure>`;
function photoDetail(id) {
  const s = PHOTO_SPOTS.find(x => x.id === id), p = PLACE[id]; if (!s) return notFound();
  return { title: p.name, back: '#/photo', html: `<article class="shoot"><div class="shoot-l"><button type="button" class="bigshot" data-act="viewer" data-list="${s.refs.join()}" data-i="0" data-pose="${s.poses[0]}">${img(p.photo, 1200, p.name, '', p.scene)}<span class="btn">${ic('camera', 19)}<span>เปิดเต็มจอพร้อมเส้นท่าโพส</span></span></button>
      <div class="refs">${s.refs.map((n, i) => `<button type="button" data-act="viewer" data-list="${s.refs.join()}" data-i="${i}" data-pose="${s.poses[i % s.poses.length]}" aria-label="ภาพตัวอย่างที่ ${i + 1}">${img(n, 300, '', '', p.scene)}</button>`).join('')}</div></div>
    <div class="shoot-r"><h1>${esc(p.name)}</h1><p class="lead">${s.tip}</p><div class="acts">${btn('เพิ่มลงทริป', 'addToTrip', { icon: 'plus', data: { id } })}${favBtn(id)}</div>
      <h2>แสงดีที่สุด ${s.light[0]}:00–${s.light[1]}:00</h2><div class="sunbar" role="img" aria-label="ช่วงแสงดี ${s.light[0]} ถึง ${s.light[1]} นาฬิกา" style="--a:${(s.light[0] - 5) / 15 * 100}%;--w:${(s.light[1] - s.light[0]) / 15 * 100}%"><i></i><b>${ic('sun', 20)}</b><p><span>05:00</span><span>10:00</span><span>15:00</span><span>20:00</span></p></div>
      <h2>${ANGLES[s.angle][0]}</h2><div class="anglebox">${angleArt(s.angle)}<p>${ANGLES[s.angle][1]}</p></div>
      <h2>${s.outfit.name}</h2><div class="fit"><span>${s.outfit.colors.map(c => `<i style="background:${c}"></i>`).join('')}</span><ul>${s.outfit.items.map(x => `<li>${x}</li>`).join('')}</ul></div></div></article>
    ${section('ท่าที่เข้ากับที่นี่', `<div class="poses">${s.poses.map(i => poseCard(i, POSES[i])).join('')}</div>`)}` };
}
/** ดูรูปเต็มจอ เลื่อนซ้ายขวา และเปิดเส้นท่าโพสทับภาพ */
async function setCover(id, file) {
  if (!file) return;
  try {
    const data = await readPhoto(file, 1200), key = 'f' + uid(), old = S.covers?.[id];
    await Pics.put(key, await (await fetch(data)).blob());
    (S.covers ||= {})[id] = key;
    if (!save()) { if (old) S.covers[id] = old; else delete S.covers[id]; return; }
    if (old) await Pics.del([old]);
    await coverPlaces(); render(true); toast('ใส่รูปปกแล้ว');
  } catch (x) { toast(x.message || 'ใส่รูปไม่สำเร็จ', 'bad'); }
}
ACT.coverOff = async el => {
  const id = el.dataset.id, old = S.covers?.[id]; if (!old) return;
  delete S.covers[id]; save(); await coverPlaces(); await Pics.del([old]); render(true); toast('เอารูปออกแล้ว');
};
ACT.viewer = el => {
  const list = el.dataset.list.split(',').map(Number); let i = +el.dataset.i, on = !!el.dataset.pose; const pose = el.dataset.pose;
  const d = dlg(); d.className = 'viewer';
  const draw = () => { d.innerHTML = `<img src="${photoUrl(list[i], 1600)}" alt="ภาพที่ ${i + 1} จาก ${list.length}">${pose && on ? `<div class="ghost-pose">${poseArt(pose)}<p>${POSES[pose].tip}</p></div>` : ''}<div class="v-top"><span>${i + 1} / ${list.length}</span>${pose ? `<button type="button" class="btn ghost" id="v-pose" aria-pressed="${on}"><span>${on ? 'ซ่อน' : 'แสดง'}เส้นท่าโพส</span></button>` : ''}${iconBtn('x', 'ปิด', 'closeSheet')}</div>${list.length > 1 ? `${iconBtn('left', 'รูปก่อนหน้า', 'vPrev', {}, 'v-prev')}${iconBtn('right', 'รูปถัดไป', 'vNext', {}, 'v-next')}` : ''}`; if ($('#v-pose')) $('#v-pose').onclick = () => { on = !on; draw(); }; };
  const step = n => { i = (i + n + list.length) % list.length; draw(); };
  ACT.vPrev = () => step(-1); ACT.vNext = () => step(1);
  d.onkeydown = e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); };
  let x0; d.onpointerdown = e => x0 = e.clientX; d.onpointerup = e => { if (x0 != null && !e.target.closest('button') && Math.abs(e.clientX - x0) > 50) step(e.clientX > x0 ? -1 : 1); x0 = null; };
  d.addEventListener('close', () => { d.onkeydown = d.onpointerdown = d.onpointerup = null; }, { once: true });
  draw(); if (!d.open) d.showModal();
};
const notFound = () => ({ title: 'ไม่เจอหน้านี้', html: empty('cloud', 'ไม่เจอหน้านี้', 'ลิงก์อาจเก่าไป หรือรายการนี้ถูกลบแล้ว', link('กลับหน้าแรก', '#/home')) });

// วันเวลาใต้คำทักทาย อัปเดตเองระหว่างเปิดหน้าค้างไว้
function nowText() { const d = new Date(); return `${d.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} เวลา ${d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.`; }
setInterval(() => { const el = document.getElementById('now'); if (el) el.textContent = nowText(); }, 15000);
