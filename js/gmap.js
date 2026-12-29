/* Google Maps: วางลิงก์ร้านเพื่อเพิ่มลงทริป, เปิดค้นต่อใน Google Maps, และคำแนะนำสำหรับทริป */
// ไม่ใช้ key ของ Google แล้ว ลบของเก่าที่ค้างในเครื่อง
localStorage.removeItem('little-trip-gkey'); localStorage.removeItem('little-trip-guse');
const GCAT = { cafe: ['คาเฟ่', 'top rated cafe', 'cafe'], restaurant: ['ร้านอาหาร', 'top rated restaurant', 'restaurant'], sight: ['ที่เที่ยว', 'top tourist attraction', 'tourist_attraction'], bakery: ['เบเกอรี่', 'top rated bakery', 'bakery'], local: ['ของกินท้องถิ่น', 'best local food', 'restaurant'] };
let GQ = { city: '', cat: 'cafe' };
const gSearchUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const gCity = c => c.own && c.land ? `${c.name} ${c.land}` : c.name;
const gPlaceUrl = p => p.gid ? `${gSearchUrl(p.name)}&query_place_id=${encodeURIComponent(p.gid)}` : gSearchUrl(`${p.name} ${gCity(CITIES[p.city])}`);

/** ตรวจทีละช่อง ใช้ทั้งกับข้อมูลที่บันทึกไว้และลิงก์จากเพื่อน */
function safeG(r) {
  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', num = Number.isFinite;
  if (!r || !/^g-[\w-]{3,80}$/.test(r.id) || !Object.hasOwn(CITIES, r.city) || !Object.hasOwn(TYPES, r.type) || !num(r.lat) || !num(r.lng) || Math.abs(r.lat) > 90 || Math.abs(r.lng) > 180) return null;
  return { id: r.id, gid: /^[\w-]{10,200}$/.test(r.gid) ? r.gid : '', name: str(r.name, 80) || 'สถานที่', city: r.city, type: r.type, addr: str(r.addr, 160), lat: r.lat, lng: r.lng, cost: finite(r.cost, 0, 0, 1e5) };
}
function registerG(r) {
  const g = safeG(r); if (!g) return null; if (PLACE[g.id]) return PLACE[g.id];
  const p = { ...g, g: true, types: [g.type], styles: [], rating: 0, reviews: 0, price: null, open: 0, close: 24, sig: [], photo: -1, blurb: 'เพิ่มจาก Google Maps', scene: g.type === 'sight' ? 'fuji' : 'cafe', addr: g.addr || CITIES[g.city].name };
  PLACES.push(p); return PLACE[p.id] = p;
}
const keepG = r => { const p = registerG(r); if (p) { S.gp ||= {}; S.gp[p.id] = safeG(r); save(); } return p; };
const nearCity = (lat, lng) => Object.entries(CITIES).filter(([, c]) => c.lat != null).map(([k, c]) => [k, km(c, { lat, lng })]).sort((a, b) => a[1] - b[1])[0];

// ---------- หน้า ----------
VIEWS.gmaps = (_, q) => {
  if (Object.hasOwn(CITIES, q.city)) GQ.city = q.city; if (Object.hasOwn(GCAT, q.cat)) GQ.cat = q.cat; GQ.city ||= nextTrip()?.city || 'bangkok';
  const c = CITIES[GQ.city], [l, en] = GCAT[GQ.cat];
  return { title: 'Google Maps', back: '#/explore', html: `<header class="page-h"><h1>หาร้านจาก Google Maps</h1><p>เลือกเมืองกับหมวด แล้วเพิ่มที่ชอบลงทริป</p></header>
    <div class="gm"><section><div class="chips scroll">${cityList().map(([k, x]) => chip(x.th, k === GQ.city, 'gSet', { k: 'city', v: k })).join('')}</div>
    <div class="chips scroll">${Object.entries(GCAT).map(([k, x]) => chip(x[0], k === GQ.cat, 'gSet', { k: 'cat', v: k }, pix(TYPES[k].pix, 20))).join('')}</div>
    <div class="paper-card"><h2>${l}คะแนนสูงใน${c.th}</h2><p>เปิดใน Google Maps เลือกร้านที่ชอบ กดแชร์ คัดลอกลิงก์ แล้วกลับมาวางที่นี่</p>${link(`ดู${l}บน Google Maps`, gSearchUrl(`${en} in ${gCity(c)}`), { icon: 'map' })}</div></section>
    <section><form class="paper-card form" data-submit="gPaste"><h2>วางลิงก์ร้าน</h2><label class="fld"><span>ลิงก์จาก Google Maps</span><textarea name="u" rows="3" required placeholder="https://maps.app.goo.gl/..."></textarea></label><p class="err" id="g-err" role="alert"></p>${btn('อ่านลิงก์', '', { type: 'submit', icon: 'link' })}</form></section></div>` };
};
ACT.gSet = el => { const { k, v } = el.dataset; GQ[k] = v; history.replaceState(history.state, '', '#/gmaps'); render(true); };

// ---------- วางลิงก์ ----------
/** อ่านชื่อกับพิกัดจากลิงก์ Google Maps */
function parseG(u) {
  let x; try { x = new URL(u); } catch { return null; }
  if (!/(^|\.)google\.[a-z.]+$/.test(x.hostname)) return null;
  const s = decodeURIComponent(x.pathname + x.search), pin = /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/.exec(s), at = /@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(s), q = x.searchParams.get('q') || x.searchParams.get('query') || x.searchParams.get('destination') || '', qll = /^(-?\d+\.\d+),\s*(-?\d+\.\d+)$/.exec(q);
  const full = (/\/maps\/place\/([^/@?]+)/.exec(x.pathname)?.[1] || (qll ? '' : q)).replace(/\+/g, ' '); let name = full; try { name = decodeURIComponent(full); } catch { /* ใช้ตามเดิม */ }
  const ll = pin || at || qll; if (!name && !ll) return null;
  const [first, ...rest] = name.split(',');
  return { name: first.trim(), addr: rest.join(',').trim(), q: name, lat: ll ? +ll[1] : null, lng: ll ? +ll[2] : null };
}
SUBMIT.gPaste = async f => {
  const err = $('#g-err'), b = $('.btn', f), raw = /https?:\/\/\S+/.exec(formData(f).u)?.[0]; err.textContent = '';
  if (!raw) return void (err.textContent = 'ยังไม่เจอลิงก์ในข้อความนี้ คัดลอกจากปุ่มแชร์ใน Google Maps');
  b.disabled = true;
  try {
    let u = raw;
    if (/^https:\/\/(maps\.app\.goo\.gl|goo\.gl)\//.test(u)) { const r = await fetch(`api/expand?u=${encodeURIComponent(u)}`); if (!r.ok) throw new Error('เปิดลิงก์สั้นนี้ไม่ได้ เปิดลิงก์ในเบราว์เซอร์ แล้วคัดลอกที่อยู่เต็มมาวางแทน'); u = (await r.json()).url; }
    const p = parseG(u); if (!p) throw new Error('ลิงก์นี้ไม่ใช่หน้าสถานที่ เปิดหน้าร้านก่อนแล้วกดแชร์');
    let rough = false;
    if (p.lat == null) { const hit = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(p.q)}`).then(r => r.json()).catch(() => []); if (hit[0]) { p.lat = +hit[0].lat; p.lng = +hit[0].lon; } else if (CITIES[GQ.city].lat == null) throw new Error('หาพิกัดจากลิงก์นี้ไม่เจอ เปิดลิงก์ในเบราว์เซอร์ แล้วคัดลอกที่อยู่เต็มมาวางแทน'); else { rough = true; p.lat = CITIES[GQ.city].lat; p.lng = CITIES[GQ.city].lng; } }
    const [city, far] = [nearCity(p.lat, p.lng)].map(n => n[1] > 120 && CITIES[GQ.city].lat == null ? [GQ.city, 0] : n)[0]; // เมืองที่พิมพ์เองไม่มีพิกัด รับได้เมื่อไม่ใกล้เมืองอื่น
    if (far > 120) throw new Error(`ที่นี่อยู่ไกลจากเมืองที่มีในแอปตอนนี้ (${cityList().map(([, c]) => c.th).join(' ')}) สร้างทริปแล้วพิมพ์ชื่อเมืองนั้นก่อน`);
    gDraft = { ...p, city };
    sheet('เพิ่มที่นี่', `<form class="form" data-submit="gSave"><label class="fld"><span>ชื่อ</span><input name="name" required maxlength="80" value="${esc(p.name)}"></label>${rough ? `<p class="hint">หาพิกัดจากลิงก์นี้ไม่เจอ หมุดจะอยู่กลางเมือง${CITIES[city].th}</p>` : `<p class="hint">อยู่ใน${CITIES[city].th}</p>`}<fieldset><legend>เป็นที่แบบไหน</legend><div class="chips">${Object.entries(GCAT).map(([k, x]) => `<label class="chip"><input class="vh" type="radio" name="type" value="${k}" ${k === GQ.cat ? 'checked' : ''}>${x[0]}</label>`).join('')}</div></fieldset><label class="fld"><span>ค่าใช้จ่ายต่อคน (บาท)</span><input name="cost" inputmode="numeric" placeholder="0"></label><div class="sheet-foot">${btn('ต่อไป เลือกวัน', '', { type: 'submit' })}</div></form>`);
  } catch (e) { err.textContent = e.message === 'Failed to fetch' ? 'อ่านลิงก์ไม่ได้ เช็กอินเทอร์เน็ตแล้วลองอีกครั้ง' : e.message; } finally { b.disabled = false; }
};
let gDraft;
SUBMIT.gSave = f => { const { name, type, cost } = formData(f), p = keepG({ id: 'g-' + uid(), name: name.trim(), type, city: gDraft.city, addr: gDraft.addr, lat: gDraft.lat, lng: gDraft.lng, cost: finite(cost, 0, 0, 1e5) }); if (p) { adding = [p.id]; addSheet(); } };

// ---------- ร้านใกล้ฉัน (หน้า Explore) ----------
let near = null; // { at, list, google } เก็บไว้ในรอบการใช้งาน ไม่ค้นซ้ำเอง
const nearAway = d => d < 1 ? `${Math.round(d * 100) * 10} ม.` : `${d.toFixed(1)} กม.`;
function nearBox() {
  if (!near) return `<div class="paper-card near-c"><p>หา${TYPES[nearType()]?.th || 'คาเฟ่'}รอบตัวคุณ ในระยะ 5–10 กม.</p>${btn('ใช้ตำแหน่งของฉัน', 'nearFind', { icon: 'pin', kind: 'soft' })}</div>`;
  if (near.busy) return `<div class="paper-card near-c" role="status"><p>กำลังหาคาเฟ่ใกล้คุณ</p></div>`;
  if (near.err) return `<div class="paper-card near-c" role="status"><p>${esc(near.err)}</p>${btn('ลองอีกครั้ง', 'nearFind', { kind: 'soft' })}</div>`;
  const { at, q, list } = near, maps = `https://www.google.com/maps/search/${encodeURIComponent(q || NEAR_Q[near.type] || 'cafe')}/@${at.lat},${at.lng},14z`;
  const rows = list.map(p => `<li><span><b>${esc(p.name)}</b>${p.approx ? 'ราว ' : ''}${nearAway(p.d)}${p.rating ? ` · ${p.rating.toFixed(1)} ดาว` : ''}<small>${esc(p.addr)}</small></span><span class="acts">${link('แผนที่', p.url, { kind: 'ghost' })}</span></li>`).join('');
  return `${q ? `<p class="hint">ผลค้นหา “${esc(q)}” ใกล้คุณ เรียงจากใกล้ก่อน แล้วตามคะแนน</p>` : ''}${list.length ? `<ul class="paper-card near-l">${rows}</ul>` : `<div class="paper-card near-c"><p>ยังไม่มีร้านในแอปที่อยู่ในระยะ 10 กม.</p></div>`}
    <div class="acts">${link(q ? 'ค้นต่อใน Google Maps' : `ดู${TYPES[near.type]?.th || 'คาเฟ่'}รอบตัวใน Google Maps`, maps, { icon: 'pin', kind: 'ghost' })}${btn('หาใหม่', 'nearFind', { kind: 'ghost' })}</div>`;
}
/** ใกล้ก่อน (แบ่งเป็นช่วงระยะ) แล้วในช่วงเดียวกันเอาคะแนนสูงก่อน */
const nearBand = d => [1, 3, 5, 10].filter(x => d > x).length;
const nearRank = (a, b) => nearBand(a.d) - nearBand(b.d) || (b.rating || 0) - (a.rating || 0) || a.d - b.d;
const NEAR_Q = { cafe: 'cafe', restaurant: 'restaurant', brunch: 'brunch', bakery: 'bakery', local: 'local food', coffee: 'specialty coffee', hidden: 'hidden gem cafe', photo: 'photo spot', sight: 'tourist attraction', workshop: 'craft workshop studio' };
const nearMemo = new Map(), nearType = () => $('#ex-out') ? F.type : '';
/** กดเปลี่ยนประเภทบน Explore แล้วผลใกล้ฉันเปลี่ยนตาม */
const nearSync = () => { if ($('#ex-out') && near?.at && !near.busy && near.type !== F.type) nearFind(); else nearPaint(); };
const nearPaint = () => { const o = $('#near'); if (o) o.innerHTML = nearBox(); };
function nearSearch(at, q, type) {
  return { list: PLACES.filter(q ? p => [p.name, p.addr, p.blurb, ...p.types.map(t => TYPES[t].th), ...p.sig.map(s => s[0])].join(' ').toLowerCase().includes(q.toLowerCase()) : type ? has(type) : has('cafe', 'bakery', 'coffee')).filter(p => p.lat != null).map(p => ({ name: p.name, rating: p.rating, addr: p.addr, url: gPlaceUrl(p), d: km(at, p), approx: p.approx })) };
}
ACT.nearFind = () => nearFind(near?.q);
function nearFind(q) {
  const type = q ? '' : nearType();
  const fail = err => { near = { err, q, type }; nearPaint(); };
  if (!navigator.geolocation) return fail('เครื่องนี้บอกตำแหน่งไม่ได้');
  near = { busy: true, q, type }; nearPaint();
  navigator.geolocation.getCurrentPosition(pos => {
    const at = { lat: +pos.coords.latitude.toFixed(5), lng: +pos.coords.longitude.toFixed(5) };
    try {
      const k = `${type}|${q || ''}|${at.lat.toFixed(3)},${at.lng.toFixed(3)}`;
      if (!nearMemo.has(k)) nearMemo.set(k, nearSearch(at, q, type));
      const r = nearMemo.get(k);
      near = { at, q, type, list: r.list.filter(p => p.d <= 10).sort(nearRank).slice(0, 8) };
      if ($('#ex-out') && F.type !== type && !q) return nearFind();
    } catch { near = { q, type, err: 'ค้นไม่สำเร็จ เช็กอินเทอร์เน็ตแล้วลองอีกครั้ง' }; }
    nearPaint();
  }, e => fail(e.code === 1 ? 'ยังไม่ได้อนุญาตตำแหน่ง เปิดสิทธิ์ตำแหน่งให้เว็บนี้ก่อน' : 'หาตำแหน่งไม่เจอ ลองอีกครั้ง'), { timeout: 10000, maximumAge: 300000 });
}

// ---------- คำแนะนำสำหรับทริป ----------
const SK = { all: ['ทั้งหมด', () => true], eat: ['ร้านอาหาร', has('restaurant', 'local', 'brunch')], cafe: ['คาเฟ่', has('cafe', 'bakery', 'coffee')], sight: ['ที่เที่ยว', has('sight', 'photo', 'hidden')] };
let sk = 'all', skip = new Set();
/** เลือกที่ที่ยังไม่อยู่ในแผน พร้อมเหตุผลและวันที่เหมาะ (only = จำกัดเฉพาะวันเดียว) */
function suggest(t, only, n = 6) {
  const inn = new Set(t.days.flatMap(itemsOf).map(x => x.pid)), days = t.days.map((d, i) => [i, itemsOf(d).map(x => PLACE[x.pid]).filter(Boolean)]).filter(([i]) => only == null || i === only);
  return PLACES.filter(p => p.city === t.city && !inn.has(p.id) && !skip.has(p.id) && SK[sk][1](p)).map(p => {
    const near = days.flatMap(([i, ps]) => ps.map(q => ({ i, q, d: km(p, q) }))).sort((a, b) => a.d - b.d)[0], st = p.styles.filter(s => t.prefs.includes(s)), fav = S.favs.includes(p.id);
    const di = near && near.d < 6 ? near.i : days.slice().sort((a, b) => a[1].length - b[1].length)[0][0], d = t.days[di];
    const slot = p.open >= 16 ? 'eve' : p.close > 18 && !d.eve.length ? 'eve' : ['brunch', 'bakery', 'coffee'].includes(p.types[0]) && p.open < 11 && !d.am.length ? 'am' : 'pm';
    const why = [fav && 'บันทึกไว้แล้ว', near && near.d < 3 && `${hop(near.q, p).mode === 'walk' ? 'เดิน' : 'นั่งรถ'} ${hop(near.q, p).min} นาทีจาก ${near.q.name}`, st[0] && `ตรงสไตล์ ${STYLES[st[0]]}`].filter(Boolean).slice(0, 2);
    return { p, di, slot, why: why.join(', ') || (p.rating ? `คะแนน ${p.rating.toFixed(1)} ใน${CITIES[t.city].th}` : 'จาก Google Maps'), s: p.rating + st.length + (fav ? 2.5 : 0) + (near ? Math.max(0, 2 - near.d * .4) : 0) };
  }).sort((a, b) => b.s - a.s).slice(0, n);
}
let sugPage = { key: '', n: 3 };
const suggestBox = (t, only) => {
  const key = `${t.id}|${only ?? ''}|${sk}`;
  if (sugPage.key !== key) sugPage = { key, n: 3 };
  const all = suggest(t, only, sugPage.n + 1), l = all.slice(0, sugPage.n);
  return `<div class="chips">${Object.entries(SK).map(([k, x]) => chip(x[0], k === sk, 'sk', { k })).join('')}</div>${l.length ? `<ul class="idea-l sug">${l.map(x => `<li>${img(x.p.photo, 160, '', '', x.p.scene)}<span><b><a href="#/place/${x.p.id}">${esc(x.p.name)}</a></b>${esc(x.why)}<small>ลงวันที่ ${x.di + 1} ช่วง${SLOTS[x.slot][0]}</small></span>${iconBtn('x', `ไม่เอา ${x.p.name}`, 'sugNo', { id: x.p.id })}${iconBtn('plus', `เพิ่ม ${x.p.name} ลงวันที่ ${x.di + 1}`, 'sugAdd', { t: t.id, id: x.p.id, d: x.di, s: x.slot }, 'line')}</li>`).join('')}</ul>` : `<p class="quiet">${CITIES[t.city].own ? `ยังไม่มีร้านแนะนำของ${CITIES[t.city].th} หาจาก Google Maps แล้วเพิ่มเข้ามาได้` : 'ที่ที่เรารู้จักในหมวดนี้อยู่ในแผนครบแล้ว'}</p>`}${all.length > l.length ? btn('ดูเพิ่มอีก', 'sugMore', { kind: 'ghost' }) : ''}<a class="more" href="#/gmaps?city=${t.city}">หาเพิ่มจาก Google Maps</a>`;
};
Object.assign(ACT, {
  sk(el) { sk = el.dataset.k; render(true); },
  sugMore() { sugPage.n += 3; render(true); },
  sugNo(el) { skip.add(el.dataset.id); render(true); toast('จะไม่แนะนำที่นี่อีกในรอบนี้', 'ok', () => { skip.delete(el.dataset.id); render(true); }); },
  sugAdd(el) { const { t, id, d, s } = el.dataset, l = trip(t).days[d][s], it = { id: uid(), pid: id, love: [] }; l.push(it); save(); render(true); toast(`เพิ่ม ${PLACE[id].name} ลงวันที่ ${+d + 1} แล้ว`, 'ok', () => { const i = l.indexOf(it); if (i >= 0) l.splice(i, 1); save(); render(true); }); },
});
