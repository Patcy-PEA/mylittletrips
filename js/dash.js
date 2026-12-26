/* แดชบอร์ดหน้าแรก: ไปมาแล้วเท่าไหร่ นับจากทริปในเครื่องกับเมืองที่กดว่าเคยไป (S.been) */
const HOME_BASE = { lat: 13.745, lng: 100.51 }; // กรุงเทพฯ
const RANKS = [[0, 'กำลังจัดกระเป๋า'], [1, 'นักเที่ยวฝึกหัด'], [3, 'นักเที่ยวตัวจิ๋ว'], [5, 'นักสะสมเมือง'], [7, 'นักเดินทางตัวจริง']];
const STAMP_SCENE = { seoul: 'palace', jeju: 'field', kyoto: 'torii', tokyo: 'tower', chiangmai: 'elephant', bangkok: 'bangkok', krabi: 'longtail' };
const stampScene = c => STAMP_SCENE[c] || { TH: 'beach', JP: 'sakurabridge', KR: 'dusk' }[CITIES[c].country] || 'viewpoint';
const been = () => (Array.isArray(S.been) ? S.been : []).filter(c => Object.hasOwn(CITIES, c));

function travelStats() {
  const done = S.trips.filter(t => phase(t) !== 'next'), gone = t => phase(t) === 'past' ? t.days : t.days.slice(0, diffDays(t.start, today()) + 1);
  const tripCities = new Set(done.map(t => t.city)), cities = new Set([...tripCities, ...been()]);
  const away = [...done.map(t => t.city), ...been().filter(c => !tripCities.has(c))];
  const stops = done.flatMap(t => gone(t).flatMap(itemsOf)), kinds = {};
  stops.forEach(x => { const k = PLACE[x.pid]?.types[0]; if (k) kinds[k] = (kinds[k] || 0) + 1; });
  return {
    trips: done.length, cities, countries: new Set([...cities].map(landOf)).size,
    days: done.reduce((n, t) => n + gone(t).length, 0), places: new Set(stops.map(x => x.pid || x.title)).size,
    km: Math.round(away.filter(c => CITIES[c].lat != null).reduce((s, c) => s + km(HOME_BASE, CITIES[c]) * 2, 0) / 10) * 10,
    memories: S.pages.length + S.polas.length + (S.albums || []).reduce((n, a) => n + a.pics.length, 0) + S.trips.reduce((n, t) => n + (t.moments || []).length, 0),
    spent: done.reduce((n, t) => n + t.spend.reduce((a, x) => a + x.amt, 0), 0), top: Object.entries(kinds).sort((a, b) => b[1] - a[1])[0],
  };
}
/** สถานะของเมืองหนึ่ง: ไปมาแล้ว กำลังจะไป หรือยังไม่เคย */
function cityState(c) {
  const ts = S.trips.filter(t => t.city === c), past = ts.filter(t => phase(t) !== 'next').sort((a, b) => b.start.localeCompare(a.start)), next = ts.filter(t => phase(t) === 'next').sort((a, b) => a.start.localeCompare(b.start))[0];
  return past.length ? { k: 'yes', note: phase(past[0]) === 'now' ? 'อยู่ที่นี่' : past.length > 1 ? `ไปมา ${past.length} ครั้ง` : fmt(past[0].start), past, next } : been().includes(c) ? { k: 'yes', note: 'เคยไปแล้ว', past, next } : next ? { k: 'soon', note: `อีก ${diffDays(today(), next.start)} วัน`, past, next } : { k: 'no', note: 'ยังไม่เคย', past };
}
function dashboard() {
  const s = travelStats(), n = s.cities.size, ri = RANKS.findLastIndex(([m]) => n >= m), nx = RANKS[ri + 1], num = v => v.toLocaleString('en-US');
  const tiles = [['g46', s.trips, 'ทริปที่ไปมา'], ['j74', n, 'เมือง'], ['j3', s.countries, 'ประเทศ'], ['j55', s.days, 'วันที่ได้เที่ยว'], ['h26', s.places, 'ที่ที่แวะ'], ['j8', num(s.km), 'กม. จากกรุงเทพฯ'], ['g47', s.memories, 'ความทรงจำที่เก็บ'], ['b73', num(s.spent), 'บาทที่จดไว้']];
  return section('ไปมาแล้วเท่าไหร่', `<div class="dash paper-card">
    <div class="rank"><img class="pix" src="${Pixel.charUrl(S.user.char)}" alt=""><div><h3>${RANKS[ri][1]}</h3><div class="bar" role="progressbar" aria-label="ความคืบหน้าไประดับถัดไป" aria-valuemin="0" aria-valuemax="${nx ? nx[0] : n}" aria-valuenow="${n}"><i style="width:${nx ? n / nx[0] * 100 : 100}%"></i></div>
      <p>${nx ? `อีก ${nx[0] - n} เมืองจะได้เป็น${nx[1]}` : 'ถึงระดับสูงสุดแล้ว ไปต่อได้เรื่อย ๆ'}</p>${s.top ? `<p>แวะ${TYPES[s.top[0]].th}บ่อยที่สุด</p>` : ''}</div></div>
    <ul class="tiles">${tiles.map(([i, v, l]) => `<li><img src="${SPR[i]}" alt=""><b>${v}</b><span>${l}</span></li>`).join('')}</ul>
    <h3>สมุดตราประทับ</h3>
    <div class="stamps">${cityList().filter(([c]) => cityState(c).k === 'yes').map(([c, x]) => { const st = cityState(c); return `<button type="button" class="stamp ${st.k}" data-act="stamp" data-c="${c}"><img class="scene" src="${Pixel.scene(stampScene(c), [])}" alt=""><b>${x.th}</b><span>${st.note}</span></button>`; }).join('')}</div>
    ${n ? '' : '<p>จบทริปแรกแล้ว ตราประทับจะขึ้นตรงนี้</p>'}${btn('เพิ่มเมืองที่เคยไป', 'stampAdd', { icon: 'plus', kind: 'ghost' })}</div>`, ['ดูทริปทั้งหมด', '#/trips']);
}
ACT.stampAdd = () => sheet('เคยไปเมืองไหน', `<div class="chips">${cityList().filter(([c]) => cityState(c).k !== 'yes').map(([c, x]) => chip(x.th, false, 'stamp', { c })).join('')}</div>`);
ACT.stamp = el => {
  const c = el.dataset.c, x = CITIES[c], st = cityState(c), on = been().includes(c);
  sheet(x.th, `<div class="form"><img class="scene framed" src="${Pixel.scene(stampScene(c), [S.user.char])}" alt="">
    ${st.past.length ? `<p>ไปมาแล้ว ${st.past.length} ทริป</p><div class="acts">${st.past.map(t => link(esc(t.name), `#/trip/${t.id}`, { icon: 'suitcase', kind: 'ghost' })).join('')}</div>` : `<p>${on ? 'ประทับตราไว้ว่าเคยไปแล้ว' : st.next ? `มีแผนไป ${range(st.next)}` : x.line}</p>`}
    <div class="acts">${st.past.length ? '' : btn(on ? 'เอาตราออก' : 'เคยไปแล้ว ประทับตรา', 'stampSet', { icon: on ? 'x' : 'check', kind: on ? 'ghost' : '', data: { c } })}${st.next ? link('เปิดแผนทริป', `#/trip/${st.next.id}`, { icon: 'suitcase', kind: 'soft' }) : link('สร้างทริป', `#/plan?city=${c}`, { icon: 'plus', kind: 'soft' })}</div></div>`);
};
ACT.stampSet = el => { const c = el.dataset.c, on = been().includes(c); S.been = on ? been().filter(x => x !== c) : [...been(), c]; closeSheet(); commit(on ? `เอาตรา${CITIES[c].th}ออกแล้ว` : `ประทับตรา${CITIES[c].th}แล้ว`); };
