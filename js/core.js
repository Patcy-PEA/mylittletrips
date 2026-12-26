/* แกนกลาง: state, วันที่, สร้างแผน, component ที่ใช้ซ้ำ, แผนที่, sheet, toast */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const uid = () => Math.random().toString(36).slice(2, 9);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const baht = n => '฿' + Math.round(n || 0).toLocaleString('en-US');

// ---------- วันที่ (YYYY-MM-DD ตามเวลาเครื่อง) ----------
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
const today = () => iso(new Date());
const diffDays = (a, b) => Math.round((day(b) - day(a)) / 864e5);
const fmt = (s, o = { day: 'numeric', month: 'short' }) => day(s).toLocaleDateString('th-TH', o);
const fmtDow = s => fmt(s, { weekday: 'short', day: 'numeric', month: 'short' });
const range = t => { const a = day(t.start), b = day(t.end); return a.getMonth() === b.getMonth() ? `${a.getDate()}–${fmt(t.end)}` : `${fmt(t.start)} – ${fmt(t.end)}`; };
const clock = h => { const m = Math.round(h * 60 / 5) * 5; return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };

// ---------- State ----------
const KEY = 'little-trip-v1';
let S;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
  catch { toast('พื้นที่เก็บในเครื่องเต็ม ลบโพลารอยด์หรือหน้าไดอารี่เก่าก่อน แล้วบันทึกอีกครั้ง', 'bad'); return false; }
}
const SLOTS = { am: ['เช้า', 9], pm: ['บ่าย', 13], eve: ['เย็น', 18] };
const emptyDay = () => ({ title: '', scene: '', stay: '', move: '', am: [], pm: [], eve: [] });
const km = (a, b) => { const r = Math.PI / 180, x = (b.lng - a.lng) * r * Math.cos((a.lat + b.lat) / 2 * r), y = (b.lat - a.lat) * r; return Math.hypot(x, y) * 6371; };
const hop = (a, b) => {
  const d = km(a, b), transit = COUNTRIES[CITIES[b.city].country].transit;
  if (d < 1.3) return { mode: 'walk', min: Math.max(3, Math.round(d * 14)), cost: 0 };
  return { mode: 'train', min: Math.round(8 + d * (d > 20 ? 1.6 : 2.8)), cost: Math.round(transit + d * 2) };
};

// ---------- เมืองที่ผู้ใช้พิมพ์เอง (S.cities) ----------
/** รหัสคำนวณจากชื่อ เมืองเดียวกันจากลิงก์เพื่อนจึงเป็นเมืองเดียวกัน; ตัดอักขระ HTML ทิ้งตั้งแต่ตรงนี้เพราะชื่อเมืองถูกพิมพ์ทั่วทั้งเว็บ */
function safeCity(r) {
  const str = v => typeof v === 'string' ? v.replace(/&/g, '+').replace(/['`]/g, '’').replace(/[<>"\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40) : '';
  const th = str(r?.th); if (!th) return null;
  const raw = str(r.land), code = Object.keys(LANDS).find(k => LANDS[k].includes(raw.toLowerCase())) || 'XX', land = code === 'XX' ? raw : COUNTRIES[code].th;
  const at = Number.isFinite(r.lat) && Number.isFinite(r.lng) && Math.abs(r.lat) <= 90 && Math.abs(r.lng) <= 180;
  let h = 5381; for (const x of `${th}|${land}`.toLowerCase()) h = (h * 33 ^ x.codePointAt(0)) % 9007199254740;
  return { id: 'own-' + Math.abs(h).toString(36), th, name: str(r.name) || th, land, country: code, ...(at ? { lat: r.lat, lng: r.lng } : {}) };
}
function registerCity(r) {
  const c = safeCity(r); if (!c) return null;
  if (!Object.hasOwn(CITIES, c.id)) CITIES[c.id] = { ...c, own: true, photo: -1, more: [], line: c.land, season: '', perDay: 0 };
  return c.id;
}
const keepCity = id => { if (CITIES[id].own) (S.cities ||= {})[id] = safeCity(CITIES[id]); };
const landOf = id => CITIES[id].land || COUNTRIES[CITIES[id].country].th;
/** เมืองที่โชว์ในรายการ: ที่มีร้านพร้อม กับเมืองที่พิมพ์เองและยังใช้อยู่ */
const cityList = () => Object.entries(CITIES).filter(([k, c]) => !c.own || S.trips.some(t => t.city === k) || S.been?.includes(k));

/** จัดแผนอัตโนมัติ: เลือกที่ที่ตรงสไตล์และงบ แล้วเรียงให้เดินทางใกล้กัน */
function generate(t) {
  const n = diffDays(t.start, t.end) + 1, pool = PLACES.filter(p => p.city === t.city), used = new Set();
  const perMeal = t.budget / Math.max(1, n * t.travelers) / 5;
  const score = (p, prev) => p.rating * 2 + p.styles.filter(s => t.prefs.includes(s)).length * 1.6 + (S?.favs.includes(p.id) ? 3 : 0) - (p.cost > perMeal ? Math.min(3, p.cost / perMeal - 1) : 0) - (prev ? Math.min(6, km(prev, p) * .35) : 0);
  const pick = (types, prev, h) => {
    const c = pool.filter(p => !used.has(p.id) && p.types.some(x => types.includes(x)) && h >= p.open && h < p.close).sort((a, b) => score(b, prev) - score(a, prev))[0];
    if (c) used.add(c.id); return c;
  };
  const NEED = [['am', ['brunch', 'bakery', 'coffee'], 9], ['am', ['sight', 'photo'], 10], ['pm', ['restaurant', 'local'], 13], ['pm', ['cafe', 'hidden', 'coffee', 'bakery'], 14], ['eve', ['restaurant', 'local', 'sight', 'photo'], 18]];
  const days = Array.from({ length: n }, emptyDay), prev = [];
  const abroad = CITIES[t.city].country !== 'TH';
  for (const [slot, types, h] of NEED) days.forEach((d, i) => {
    if (abroad && n > 2 && i === 0 && slot === 'am') return;
    const p = pick(types, prev[i], h);
    if (p) { d[slot].push({ id: uid(), pid: p.id, love: [] }); prev[i] = p; }
  });
  days.forEach((d, i) => { d.scene = autoScene(t, d, i, n); d.title = autoTitle(t, d, i, n); });
  return days;
}
const itemsOf = d => ['am', 'pm', 'eve'].flatMap(s => d[s]);
function autoScene(t, d, i, n) {
  if (i === 0 && n > 1) return CITIES[t.city].country === 'TH' ? 'train' : 'flight';
  if (i === n - 1 && n > 2) return 'home';
  const ps = itemsOf(d).map(x => PLACE[x.pid]).filter(Boolean);
  const main = ps.find(p => p.types.includes('sight') || p.types.includes('photo')) || ps[0];
  return main ? main.scene : ['cafe', 'market', 'city', 'field'][i % 4];
}
function autoTitle(t, d, i, n) {
  if (i === 0 && n > 1) return `ถึง${CITIES[t.city].th}แล้ว`;
  if (i === n - 1 && n > 2) return 'แวะอีกที่ แล้วกลับบ้าน';
  const main = itemsOf(d).map(x => PLACE[x.pid]).find(p => p && (p.types.includes('sight') || p.types.includes('photo'))) || PLACE[itemsOf(d)[0]?.pid];
  return main ? main.name : 'วันว่าง ๆ';
}
const makeChecklist = city => { const c = CHECKLIST.base.flatMap(([g, l]) => l.map(t => ({ id: uid(), g, t, d: false }))); if (CITIES[city].country !== 'TH') CHECKLIST.abroad.forEach(t => c.push({ id: uid(), g: 'เอกสาร', t, d: false })); return c; };
function makeTrip(o) {
  const t = { id: uid(), name: '', members: [], bookings: [], spend: [], ...o };
  t.members = o.members || [{ name: S.user.name, char: S.user.char, role: 'owner' }];
  t.check = makeChecklist(t.city); t.days = generate(t);
  return t;
}
/** วันหนึ่งวันแบบมีเวลา ค่าใช้จ่าย และการเดินทางระหว่างจุด */
function schedule(t, d) {
  let prev = null, h = 0; const out = [];
  for (const [slot, [, start]] of Object.entries(SLOTS)) {
    h = Math.max(h, start);
    for (const it of d[slot]) {
      const p = PLACE[it.pid], move = prev && p ? hop(prev, p) : null;
      if (move) h += move.min / 60;
      out.push({ it, p, slot, time: h, move, cost: (p ? p.cost : +it.cost || 0) * t.travelers });
      h += (p ? TYPES[p.types[0]].dur : 60) / 60; if (p) prev = p;
    }
  }
  return out;
}
function costs(t) {
  const c = { food: 0, sight: 0, move: 0 };
  t.days.forEach(d => schedule(t, d).forEach(e => { c[e.p && ['sight', 'photo'].includes(e.p.types[0]) ? 'sight' : 'food'] += e.cost; if (e.move) c.move += e.move.cost * t.travelers; }));
  return { ...c, total: c.food + c.sight + c.move };
}
const phase = t => { const n = today(); return t.end < n ? 'past' : t.start <= n ? 'now' : 'next'; };
const nextTrip = () => S.trips.filter(t => phase(t) !== 'past').sort((a, b) => a.start.localeCompare(b.start))[0];
const chars = t => t.members.map(m => m.char);

function seed() {
  const me = { sp: 'i7', pet: 'm14' };
  const june = { sp: 'i2', top: 't14', bot: 't36' };
  const ploy = { sp: 'i7', hairc: 'c4', hat: 'g6', top: 'i14', bot: 'i34', pet: 'a8' };
  S = { user: { name: 'มินท์', char: me }, favs: ['moon-butter', 'matcha-hanok', 'dalbit', 'usagi', 'bap-sang', 'khaosoi', 'song-wat', 'cheonggye'], trips: [], pages: [], polas: [] };
  const m = (name, char, role) => ({ name, char, role });
  const s = addDays(today(), 18);
  const seoul = makeTrip({ id: 'seoul-trip', name: 'โซล กับขนมปังไม่จำกัด', city: 'seoul', start: s, end: addDays(s, 4), travelers: 2, with: 'friends', budget: 38000, prefs: ['cozy', 'foodie', 'photo'], members: [m('มินท์', me, 'owner'), m('จูน', june, 'edit')] });
  seoul.days.forEach((d, i) => { d.stay = i < 4 ? 'Ikseon Stay (ตัวอย่าง) ใกล้สถานี Jongno 3-ga' : ''; });
  seoul.days[0].move = 'AREX จากอินชอนเข้าเมือง ราว 60 นาที แล้วต่อรถไฟใต้ดินสาย 3';
  seoul.days[4].move = 'ออกจากที่พักก่อนบ่ายสอง เผื่อเวลาเช็กอินสามชั่วโมง';
  seoul.bookings = [{ id: uid(), type: 'plane', title: 'บินกรุงเทพฯ ไปอินชอน', date: s, time: '08:20' }, { id: uid(), type: 'bed', title: 'เช็กอิน Ikseon Stay', date: s, time: '16:00' }, { id: uid(), type: 'ticket', title: 'เช่าฮันบก 2 ชุด', date: addDays(s, 1), time: '09:00' }];
  seoul.spend = [{ id: uid(), t: 'ตั๋วเครื่องบิน 2 ที่นั่ง', cat: 'move', amt: 15800 }, { id: uid(), t: 'มัดจำที่พัก', cat: 'stay', amt: 4200 }];
  seoul.check.slice(0, 4).forEach(c => c.d = true);
  const k = addDays(today(), 96), kyoto = makeTrip({ id: 'kyoto-trip', name: 'รอซากุระที่เกียวโต', city: 'kyoto', start: k, end: addDays(k, 3), travelers: 3, with: 'friends', budget: 60000, prefs: ['culture', 'photo'], members: [m('มินท์', me, 'owner'), m('จูน', june, 'edit'), m('พลอย', ploy, 'view')] });
  const c = addDays(today(), -52), cm = makeTrip({ id: 'cm-trip', name: 'เชียงใหม่ ไม่รีบ', city: 'chiangmai', start: c, end: addDays(c, 2), travelers: 2, with: 'friends', budget: 9000, prefs: ['cozy', 'nature'], members: [m('มินท์', me, 'owner'), m('พลอย', ploy, 'edit')] });
  cm.check.forEach(x => x.d = true);
  cm.spend = [{ id: uid(), t: 'รถไฟไปกลับ', cat: 'move', amt: 2400 }, { id: uid(), t: 'ที่พักสองคืน', cat: 'stay', amt: 2800 }, { id: uid(), t: 'ข้าวซอยสามมื้อ', cat: 'food', amt: 420 }];
  cm.moments = [
    { id: 'mo01', by: 'มินท์', date: addDays(c, 1), text: 'พลอยสั่งข้าวซอยชามที่สองทั้งที่บอกว่าอิ่มแล้ว แล้วก็กินหมดด้วย', mood: 'h11', love: ['พลอย'], at: 1, photo: photoUrl(109, 700) },
    { id: 'mo02', by: 'พลอย', date: addDays(c, 1), text: 'มินท์หลับบนรถแดงจนเลยป้าย เราเดินกลับกันสองกิโล แต่เจอร้านไอศกรีมกลางทาง', mood: 'j85', love: ['มินท์'], at: 2 },
    { id: 'mo03', by: 'มินท์', date: c, text: 'ฝนตกตอนถึงพอดี ยืนหลบใต้ชายคาวัดกันครึ่งชั่วโมง เงียบดีจัง', mood: 'j57', love: [], at: 0 }];
  S.trips = [seoul, kyoto, cm];
  S.pages = [{ id: 'cm-page', tripId: 'cm-trip', paper: 'grid', title: 'เชียงใหม่ วันที่ลมเย็น', date: c, place: 'เมืองเก่า เชียงใหม่', note: 'ตื่นมากินข้าวซอยก่อนคนแน่น แล้วเดินไปนั่งร้านขนมในซอยเล็ก ๆ พลอยบอกว่าอยากย้ายมาอยู่เลย', objs: [
    { t: 'photo', src: photoUrl(109, 800), x: 300, y: 560, w: 430, r: -5, cap: 'ครัวซองต์รอบสิบโมง' }, { t: 'photo', src: photoUrl(40, 800), x: 760, y: 650, w: 400, r: 5, cap: 'ดอยสุเทพ' },
    { t: 'sticker', id: 'g78', x: 300, y: 300, w: 220, r: -6 }, { t: 'sticker', id: 'g80', x: 770, y: 420, w: 200, r: 6 }, { t: 'sticker', id: 'h26', x: 150, y: 860, w: 180, r: -10 }, { t: 'sticker', id: 'c18', x: 920, y: 940, w: 170, r: 4 }, { t: 'sticker', id: 'b15', x: 930, y: 160, w: 190, r: 6 }] }];
  save();
}
const finite = (v, d, a, b) => Number.isFinite(+v) ? clamp(+v, a, b) : d;
/** รับทริปจากลิงก์แชร์: สร้างใหม่ทีละช่อง ไม่เชื่อข้อมูลดิบ */
function safeTrip(r) {
  const str = (v, n = 120) => typeof v === 'string' ? v.slice(0, n) : '', arr = v => Array.isArray(v) ? v : [], dt = v => /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(day(v)) ? v : null;
  if (r?.own) r.city = registerCity(r.own);
  if (!r || !Object.hasOwn(CITIES, r.city) || !dt(r.start) || !dt(r.end)) return null;
  const n = diffDays(r.start, r.end) + 1; if (n < 1 || n > 14) return null;
  arr(r.gp).slice(0, 60).forEach(registerG);
  const item = x => x && ({ id: uid(), love: [], note: str(x.note, 300), ...(Object.hasOwn(PLACE, x.pid) ? { pid: x.pid } : { title: str(x.title) || 'กิจกรรม', cost: finite(x.cost, 0, 0, 1e6) }) });
  return { id: uid(), oid: /^[\w-]{3,20}$/.test(r.oid) ? r.oid : uid(), moments: safeMo(r.moments, r), name: str(r.name, 60) || 'ทริปจากเพื่อน', city: r.city, start: r.start, end: r.end, travelers: finite(r.travelers, 2, 1, 20), with: Object.hasOwn(WITH, r.with) ? r.with : 'friends', budget: finite(r.budget, 0, 0, 1e8), prefs: arr(r.prefs).filter(p => Object.hasOwn(STYLES, p)),
    members: arr(r.members).slice(0, 12).map(m => ({ name: str(m?.name, 24) || 'เพื่อน', char: Pixel.clean(m?.char), role: 'edit' })), bookings: [], spend: [], check: makeChecklist(r.city),
    days: Array.from({ length: n }, (_, i) => { const d = arr(r.days)[i] || {}; return { title: str(d.title), scene: Object.hasOwn(Pixel.SCENES, d.scene) ? d.scene : 'cafe', stay: str(d.stay, 200), move: str(d.move, 300), am: arr(d.am).slice(0, 12).map(item).filter(Boolean), pm: arr(d.pm).slice(0, 12).map(item).filter(Boolean), eve: arr(d.eve).slice(0, 12).map(item).filter(Boolean) }; }) };
}
const pack = t => { const { name, city, start, end, travelers, budget, prefs, members, days } = t; const gp = [...new Set(days.flatMap(itemsOf).map(x => x.pid))].map(i => PLACE[i]).filter(p => p?.g).map(safeG), s = JSON.stringify({ oid: t.oid || t.id, name, city, start, end, travelers, with: t.with, budget, prefs, members, days, gp, own: CITIES[city].own ? safeCity(CITIES[city]) : undefined, moments: packMo(t) }); return btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unpack = s => { try { return safeTrip(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))))); } catch { return null; } };

/** น้องตัวตั้งต้นเดิมเป็นแมวขาว เปลี่ยนเป็นเฟรนช์บูลด็อกครีมให้ครั้งเดียว หลังจากนั้นเลือกแมวกลับได้ */
function newPet() { if (S.pup) return; S.pup = 1; [S.user, ...S.trips.flatMap(t => t.members || [])].forEach(m => { if (m.char?.pet === 'c10') m.char.pet = 'm14'; }); save(); }
function load() { try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = null; } if (!S?.user || !Array.isArray(S.trips)) seed(); newPet(); Object.values(S.cities || {}).forEach(registerCity); Object.values(S.gp || {}).forEach(registerG); }

// ---------- Components ----------
const img = (n, w, alt = '', cls = '', scene = 'cafe') => `<img class="ph ${cls}" src="${n < 0 ? Pixel.scene(scene) : photoUrl(n, w)}" alt="${esc(alt)}" loading="lazy" data-scene="${scene}">`;
const pix = (id, size = 28) => `<img class="pix" src="${Pixel.icon(id)}" width="${size}" height="${size}" alt="">`;
const btn = (label, act, { icon, kind = '', data = {}, type = 'button' } = {}) => `<button type="${type}" class="btn ${kind}"${act ? ` data-act="${act}"` : ''}${Object.entries(data).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${icon ? ic(icon, 19) : ''}<span>${label}</span></button>`;
const link = (label, href, { icon, kind = '' } = {}) => `<a class="btn ${kind}" href="${esc(href)}"${/^https/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${icon ? ic(icon, 19) : ''}<span>${label}</span></a>`;
const iconBtn = (icon, label, act, data = {}, cls = '') => `<button type="button" class="ibtn ${cls}" aria-label="${esc(label)}" title="${esc(label)}" data-act="${act}"${Object.entries(data).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${ic(icon, 20)}</button>`;
const favBtn = id => { const on = S.favs.includes(id); return `<button type="button" class="ibtn fav" aria-pressed="${on}" aria-label="${on ? 'เอาออกจากที่บันทึก' : 'บันทึก'} ${esc(PLACE[id].name)}" data-act="fav" data-id="${id}">${ic('heart', 21)}</button>`; };
const rating = p => !p.rating ? '<span class="kind">Google Maps</span>' : `<span class="rate">${starIc}<b>${p.rating.toFixed(1)}</b> <small>(${p.reviews.toLocaleString('en-US')})</small></span>`;
const price = n => n == null ? '' : n ? `<span class="price" aria-label="ระดับราคา ${n} จาก 4">${'฿'.repeat(n)}<i>${'฿'.repeat(4 - n)}</i></span>` : '<span class="price">เข้าฟรี</span>';
const hourText = p => p.g ? 'ดูเวลาใน Google Maps' : p.close - p.open >= 24 ? 'เปิดตลอดวัน' : `${clock(p.open)}–${clock(p.close)}`;
function isOpen(p) { const n = new Date(), h = (n.getUTCHours() + n.getUTCMinutes() / 60 + COUNTRIES[CITIES[p.city].country].tz) % 24; return (h >= p.open && h < p.close) || h + 24 < p.close; }
const openTag = p => p.g ? '' : `<span class="open ${isOpen(p) ? 'yes' : ''}">${isOpen(p) ? 'เปิดอยู่' : 'ปิดแล้ว'}</span>`;
const placeCard = p => `<article class="place">
  <a class="place-img" href="#/place/${p.id}" tabindex="-1" aria-hidden="true">${img(p.photo, 640, '', '', p.scene)}</a>${favBtn(p.id)}
  <div class="place-body"><h3><a href="#/place/${p.id}">${esc(p.name)}</a></h3>
  <p class="row">${rating(p)}${price(p.price)}<span class="kind">${TYPES[p.types[0]].th}</span></p>
  <p class="meta">${ic('pin', 16)}<span>${esc(p.addr)}</span></p><p class="meta">${ic('clock', 16)}<span>${hourText(p)} ${openTag(p)}</span></p>
  ${p.sig.length ? `<p class="sig"><b>ต้องสั่ง</b> ${p.sig.map(s => esc(s[0])).join(', ')}</p>` : `<p class="sig">${esc(p.blurb)}</p>`}
  ${btn('เพิ่มลงทริป', 'addToTrip', { icon: 'plus', kind: 'wide', data: { id: p.id } })}</div></article>`;
const placeMini = p => `<article class="mini"><a href="#/place/${p.id}" class="mini-img" tabindex="-1" aria-hidden="true">${img(p.photo, 420, '', '', p.scene)}</a>${favBtn(p.id)}<h3><a href="#/place/${p.id}">${esc(p.name)}</a></h3><p class="row">${rating(p)}${price(p.price)}</p><p class="sub">${CITIES[p.city].name}, ${esc(p.addr.split(',')[0])}</p></article>`;
const polaroid = (src, cap, href, r = 0, scene) => `<a class="pola" href="${href}" style="--r:${r}deg"><span class="tape"></span>${typeof src === 'number' ? img(src, 480, '', '', scene) : `<img src="${esc(src)}" alt="">`}<b>${esc(cap)}</b></a>`;
const section = (title, body, more, cls = '') => `<section class="sec ${cls}"><header class="sec-h"><h2>${title}</h2>${more ? `<a class="more" href="${more[1]}">${more[0]}</a>` : ''}</header>${body}</section>`;
const empty = (stk, title, text, action = '') => `<div class="empty">${sticker(stk)}<h3>${title}</h3><p>${text}</p>${action}</div>`;
const skeleton = n => Array.from({ length: n }, () => '<div class="place skel" aria-hidden="true"><div class="place-img"></div><div class="place-body"><i></i><i></i><i></i></div></div>').join('');
const faces = t => `<span class="faces" aria-label="${t.members.length} คนในทริป">${t.members.slice(0, 5).map(m => `<img class="pix" src="${Pixel.faceUrl(m.char)}" alt="${esc(m.name)}" title="${esc(m.name)}">`).join('')}</span>`;
const chip = (label, on, act, data = {}, pre = '') => `<button type="button" class="chip" aria-pressed="${!!on}" data-act="${act}"${Object.entries(data).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${pre}${label}</button>`;
const countdown = t => { const p = phase(t); return p === 'past' ? ['', 'ทริปนี้จบแล้ว'] : p === 'now' ? [diffDays(t.start, today()) + 1, `จาก ${t.days.length} วัน กำลังเที่ยวอยู่`] : [diffDays(today(), t.start), 'วันจะได้ไปแล้ว']; };
/** แถบทางเดิน: ตัวจิ๋วเดินเข้าใกล้วันเดินทาง */
function walkway(t) {
  const p = phase(t), left = diffDays(today(), t.start), pct = p === 'past' ? 100 : p === 'now' ? (diffDays(t.start, today()) + 1) / t.days.length * 100 : clamp(100 - left / 60 * 100, 2, 98);
  return `<div class="walkway" style="--p:${pct}" role="img" aria-label="${p === 'next' ? `อีก ${left} วันออกเดินทาง` : p === 'now' ? 'กำลังเดินทาง' : 'จบทริปแล้ว'}"><div class="walkers">${[0, 1].map(n => `<img src="${Pixel.walkUrl(chars(t), n)}" alt="">`).join('')}</div><div class="track"></div><p><span>${p === 'now' ? 'วันแรก' : 'วันนี้'}</span><b>${p === 'next' ? `อีก ${left} วัน` : p === 'now' ? `วันที่ ${diffDays(t.start, today()) + 1}` : 'ถึงบ้านแล้ว'}</b><span>${p === 'next' ? `ไป${CITIES[t.city].th}` : 'กลับบ้าน'}</span></p></div>`;
}

// ---------- Toast + Sheet ----------
function toast(msg, kind = 'ok', undo) {
  $('#toasts').innerHTML = `<div class="toast ${kind}">${ic(kind === 'bad' ? 'x' : 'check', 20)}<span>${esc(msg)}</span>${undo ? '<button type="button">เลิกทำ</button>' : ''}</div>`;
  clearTimeout(toast.t); toast.t = setTimeout(() => $('#toasts').innerHTML = '', undo ? 7000 : 4200);
  if (undo) $('#toasts button').onclick = () => { undo(); $('#toasts').innerHTML = ''; };
}
const dlg = () => $('#sheet');
function sheet(title, body, cls = '') {
  const d = dlg(); d.className = cls;
  d.innerHTML = `<div class="sheet-in"><header><h2>${title}</h2>${iconBtn('x', 'ปิด', 'closeSheet')}</header><div class="sheet-body">${body}</div></div>`;
  if (!d.open) d.showModal();
  return d;
}
const closeSheet = () => dlg().open && dlg().close();
const formData = f => Object.fromEntries(new FormData(f));

// ---------- แผนที่ ----------
let maps = [];
const clearMaps = () => { maps.forEach(m => m.remove()); maps = []; };
const pinHtml = (o, on) => `<div class="mpin ${on ? 'on' : ''} ${o.num ? 'num' : ''}">${o.num ? `<b>${o.num}</b>` : `<img class="pix" src="${Pixel.icon(o.icon)}" width="24" height="24" alt="">`}</div>`;
function mountMap(el, pts, { route, onPick, zoom = 13 } = {}) {
  if (!el) return null;
  if (!pts.length) { el.innerHTML = '<p class="map-note">ยังไม่มีสถานที่บนแผนที่ เพิ่มที่แรกแล้วหมุดจะขึ้นตรงนี้</p>'; return null; }
  if (!window.L) return sketchMap(el, pts, route);
  const m = L.map(el, { scrollWheelZoom: false, zoomControl: true }); maps.push(m);
  let bad = 0;
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, className: 'soft-tiles', attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' })
    .on('tileerror', () => { if (++bad === 6) { maps = maps.filter(x => x !== m); m.remove(); el.className = 'map'; sketchMap(el, pts, route); } }).addTo(m);
  const ll = pts.map(p => [p.lat, p.lng]);
  if (route && ll.length > 1) L.polyline(ll, { color: '#D995A5', weight: 4, dashArray: '2 10', lineCap: 'round' }).addTo(m);
  const icon = (p, on) => L.divIcon({ className: '', html: pinHtml(p, on), iconSize: [42, 50], iconAnchor: [21, 48] });
  const marks = Object.fromEntries(pts.map(p => [p.id, L.marker([p.lat, p.lng], { icon: icon(p), title: p.label, alt: p.label }).addTo(m).on('click', () => { api.select(p.id, false); onPick?.(p.id); })]));
  pts.length > 1 ? m.fitBounds(ll, { padding: [44, 44], maxZoom: 15 }) : m.setView(ll[0], zoom + 1);
  const api = { map: m, select(id, pan = true) { pts.forEach(p => marks[p.id].setIcon(icon(p, p.id === id)).setZIndexOffset(p.id === id ? 999 : 0)); if (pan) m.panTo(marks[id].getLatLng()); },
    me(lat, lng) { L.circleMarker([lat, lng], { radius: 9, color: '#FFFCF8', weight: 3, fillColor: '#D995A5', fillOpacity: 1 }).addTo(m).bindTooltip('คุณอยู่ตรงนี้'); m.setView([lat, lng], 14); } };
  return api;
}
/** แผนที่สำรองตอนออฟไลน์: วาดตำแหน่งสัมพัทธ์บนกระดาษจุด */
function sketchMap(el, pts, route) {
  const la = pts.map(p => p.lat), ln = pts.map(p => p.lng), a = Math.min(...la), b = Math.max(...la), c = Math.min(...ln), d = Math.max(...ln);
  const xy = pts.map(p => [d > c ? 14 + (p.lng - c) / (d - c) * 72 : 50, b > a ? 82 - (p.lat - a) / (b - a) * 58 : 55]);
  el.innerHTML = `<div class="sketch">${route ? `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${xy.map(p => p.join()).join(' ')}"/></svg>` : ''}${pts.map((p, i) => `<span style="left:${xy[i][0]}%;top:${xy[i][1]}%" title="${esc(p.label)}">${pinHtml(p)}</span>`).join('')}<p>แผนที่จริงโหลดไม่ได้ นี่คือตำแหน่งคร่าว ๆ</p></div>`;
  return null;
}
const pt = (p, num) => ({ id: p.id, lat: p.lat, lng: p.lng, label: p.name, icon: TYPES[p.types[0]].pix, num });
const gmaps = p => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
