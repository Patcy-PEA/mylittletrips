/* ทดสอบการใช้งานหลัก เรียก await flows() ในหน้าเว็บ (ใช้ข้อมูลตัวอย่างใหม่ ข้อมูลเดิมในเครื่องจะถูกคืนหลังจบ) */
window.flows = async () => {
  const keep = localStorage.getItem(KEY), out = [], wait = (ms = 350) => new Promise(r => setTimeout(r, ms));
  const nav = async h => { location.hash = h; await wait(); };
  const until = async (f, ms = 6000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = f(); if (v) return v; await wait(60); } return null; };
  const click = async s => { const e = typeof s === 'string' ? $(s) : s; if (!e) throw new Error(`ไม่พบ ${s}`); e.click(); await wait(); return e; };
  const set = (s, v) => { const e = $(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
  const submit = async s => { $(s).requestSubmit(); await wait(); };
  const t = async (name, f) => { try { const r = await f(); out.push(`${r === false ? 'FAIL' : 'ok'} ${name}${typeof r === 'string' ? ': ' + r : ''}`); } catch (e) { out.push(`FAIL ${name}: ${e.message}`); } };
  if (!window.demo) await new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'test/demo.js'; e.onload = ok; e.onerror = no; document.head.append(e); });
  demo(); await nav('#/home'); render();

  await t('ค้นหาชื่อเมืองไปหน้าเมือง', async () => { await nav('#/explore'); set('.search input', 'โซล'); await submit('.search'); await wait(400); return $('#ex-title').textContent.includes('โซล'); });
  await t('ตัวกรองลดจำนวนผลลัพธ์', async () => { const n = results().length; ACT.setF({ dataset: { k: 'rating', v: '4.7' } }); await wait(400); return results().length < n && results().every(p => p.rating >= 4.7); });
  await t('กดดูเพิ่มแล้วรายการต่อท้าย', async () => { await nav('#/home'); await nav('#/explore'); await wait(400); const n = () => $$('#ex-out .grid > *').length, a = n(); await click('[data-act=moreEx]'); const b = n(); while ($('[data-act=moreEx]')) await click('[data-act=moreEx]'); return a === 12 && b === 24 && n() === results().length; });
  await t('ตัวละครขยับ และปิดได้', async () => { await nav('#/profile'); await nav('#/play'); const covers = $$('.gart').length === 5&& !!$('.parade .march') && !!$('.buddy'); await nav('#/home'); await wait(500); const on = !!$('.live .f1'); await nav('#/profile'); await click('[data-act=moveSet]'); await nav('#/home'); await wait(400); const off = !$('.live .f1') && document.documentElement.classList.contains('still') && getComputedStyle($('.gart .bob')).animationName === 'none'; await nav('#/profile'); await click('[data-act=moveSet]'); return covers && (on || matchMedia('(prefers-reduced-motion: reduce)').matches) && off && !document.documentElement.classList.contains('still'); });
  await nav('#/explore');
  await t('ค้นไม่เจอแสดงหน้าว่าง', async () => { set('#ex-q', 'zzzz'); await wait(); return !!$('#ex-out .empty'); });
  await t('สร้างทริปใหม่', async () => { await nav('#/plan?city=krabi&days=3&budget=20000'); const n = S.trips.length; await submit('form[data-submit]'); await until(() => S.trips.length > n && /#\/trip\//.test(location.hash)); const x = S.trips.at(-1); return x.city === 'krabi' && x.days.length === 3 && x.days.every(d => itemsOf(d).length) ; });
  await t('ยังไม่ใส่เมืองแล้วบอกให้ใส่', async () => { await nav('#/plan'); const n = S.trips.length; await submit('form[data-submit]'); return S.trips.length === n && !!$('#e-town').textContent && document.activeElement.id === 'c-town'; });
  await t('เลือกเมืองจากรายชื่อด้วยคีย์บอร์ดและคลิก', async () => {
    const i = $('#c-town'), k = key => i.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    await click(i); const all = $$('#l-town li').length; set('#c-town', 'osa'); k('ArrowDown'); k('Enter'); const a = i.value === 'โอซาก้า' && $('#l-town').hidden;
    set('#c-town', 'โซ'); await click('#l-town li'); return all > 30 && a && i.value === 'โซล' && P.city === 'seoul' && $('#land-box').hidden;
  });
  const made = async () => { const n = S.trips.length; await submit('form[data-submit]'); await until(() => S.trips.length > n && /#\/trip\//.test(location.hash)); await wait(); return S.trips.at(-1); };
  await t('พิมพ์เมืองเอง ต้องมีประเทศ และชื่อที่มี HTML ไม่พัง', async () => {
    await nav('#/trips'); await nav('#/plan'); set('#c-town', '<b onclick="x">Xi\'an</b>'); await submit('form[data-submit]'); const need = !!$('#e-land').textContent;
    set('#c-land', 'จีน'); const x = await made(), c = CITIES[x.city];
    return need && c.own && c.land === 'จีน' && !/[<>"']/.test(c.th) && !x.check.length && !$('#main b[onclick]');
  });
  await t('ทริปเมืองที่พิมพ์เองเปิดได้ทุกหน้า', async () => {
    const x = S.trips.at(-1); for (const p of ['', '/day/1', '/moments', '/places', '/budget', '/check', '/people', '/sos']) { await nav(`#/trip/${x.id}${p}`); if (/เปิดหน้านี้ไม่ได้/.test(document.title)) throw new Error(p); }
    if (!$('#main').textContent.includes('จีน')) return false;
    await nav(`#/gmaps?city=${x.city}`); if ($('.chip[aria-pressed=true]').textContent !== CITIES[x.city].th) return false;
    await nav('#/home'); return !!$('.stamps');
  });
  await t('แชร์ลิงก์ทริปเมืองที่พิมพ์เอง แล้วโหลดใหม่ยังอยู่', async () => {
    const x = S.trips.at(-1), id = x.city; await nav(`#/trip/${x.id}/day/1`); await click('[data-act=addStop]'); set('#sheet [name=title]', 'กำแพงเมือง'); await submit('#sheet [data-submit=addOwn]');
    const url = pack(x), forget = () => Reflect.deleteProperty(CITIES, id); S.trips.pop(); S.cities = {}; forget();
    await nav(`#/join/${url}`); await click('[data-act=joinTrip]'); const y = S.trips.at(-1); forget(); load();
    return y.city === id && CITIES[id].land === 'จีน' && itemsOf(y.days[0])[0].title === 'กำแพงเมือง';
  });
  await t('เมืองที่รู้จักผูกประเทศให้เอง', async () => { await nav('#/plan'); set('#c-town', 'Osaka'); const x = await made(); await nav(`#/trip/${x.id}/sos`); return CITIES[x.city].country === 'JP' && $('#main').textContent.includes('110'); });
  await t('หน้าต่างไดอารี่: ลาย สี และแปะโพลารอยด์', async () => {
    await nav('#/diary/cm-page'); await until(() => stage?.bg); const p = S.pages.find(x => x.id === 'cm-page'), n = p.objs.length;
    for (const k of Object.keys(PAPERS)) { await click(`[data-act=dPaper][data-k=${k}]`); if (p.paper !== k) return false; }
    await click('[data-act=dTint][data-k=pink]'); ACT.dPola({ dataset: { src: photoUrl(12, 900) } }); await wait(600); const o = p.objs.at(-1), ok = p.tint === 'pink' && p.objs.length === n + 1 && o.bare === 1; p.objs.splice(n); save(); return ok && !$('[data-act=dTemp]');
  });
  await t('ไดอารี่เลือกฟอนต์และสีตัวอักษร', async () => { await nav('#/diary/cm-page'); await until(() => stage?.bg); const p = S.pages.find(x => x.id === 'cm-page'); await click('.drop summary'); await click('[data-act=dFace][data-k=retro]'); if ($('.drop').open || !$('.drop summary').textContent.includes('เรโทร')) return false; await click('[data-act=dFace][data-k=playwrite]'); if (!pageFont(p, 40, 400).includes('Playwrite ID')) return false; await click('[data-act=dFace][data-k=retro]'); await click('[data-act=dInk][data-k="#2F5A9E"]'); const ok = p.face === 'retro' && p.ink === '#2F5A9E' && pageFont(p, 40, 400).includes('Pattaya'); await click('[data-act=dFace][data-k=""]'); await click('[data-act=dInk][data-k=""]'); return ok && !p.face && !p.ink; });
  await t('ไดอารี่เยอะ ๆ แยกเดือนและดูเพิ่ม', async () => { const keep = [...S.pages]; for (let i = 0; i < 10; i++) S.pages.push({ id: 'many' + i, paper: 'line', title: 'หน้า ' + i, date: addDays(today(), -i * 9), place: '', note: '', objs: [] }); await nav('#/memories?tab=diary'); const first = $$('.bookc').length === 6 && $$('.month').length > 1; await click('[data-act=moreBooks]'); const more = $$('.bookc').length > 6; S.pages.splice(0, S.pages.length, ...keep); bookN = 6; save(); return first && more; });
  await t('ฟิลเตอร์ทุกแบบวาดได้และไม่ซ้ำกัน', async () => {
    const im = await loadImg(photoUrl(101, 900)), seen = new Set();
    for (const k of Object.keys(FILTERS)) { const c = newCanvas(200, 200), g = c.getContext('2d'); shot(g, im, k, 0, 0, 200, 200, 1, 0, 0); const d = g.getImageData(0, 0, 200, 200).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (const j of [0, 1, 2]) s[j] += d[i + j]; seen.add(s.map(v => Math.round(v / 40000)).join()); }
    return seen.size === Object.keys(FILTERS).length;
  });
  await t('เพิ่มสถานที่ลงทริป', async () => { await nav('#/place/moon-butter'); await click('[data-act=addToTrip]'); const n = itemsOf(S.trips[0].days[0]).length; await submit('#sheet form'); return itemsOf(S.trips[0].days[0]).length === n + 1; });
  await t('คำแนะนำเพิ่มลงวันแล้วเลิกทำได้', async () => { await nav('#/trip/seoul-trip'); const rows = () => document.querySelectorAll('ul.sug li').length; if (rows() > 3) throw Error('เกิน 3'); const m = document.querySelector('[data-act=sugMore]'); if (m) { m.click(); if (rows() <= 3) throw Error('ดูเพิ่มไม่ทำงาน'); } const c = () => S.trips.find(x => x.id === 'seoul-trip').days.flatMap(itemsOf).length, n = c(); await click('[data-act=sugAdd]'); const up = c() === n + 1; await click('#toasts button'); return up && c() === n; });
  await t('ย้ายกิจกรรมผ่านเมนู', async () => { await nav('#/trip/seoul-trip/day/2'); const d = S.trips.find(x => x.id === 'seoul-trip').days, id = itemsOf(d[1])[0].id; await click(`.stop[data-item="${id}"] [data-act=itemMenu]`); $('#sheet [name=d][value="2"]').checked = true; await submit('#sheet form'); return itemsOf(d[2]).some(x => x.id === id); });
  await t('จดรายจ่าย', async () => { await nav('#/trip/seoul-trip/budget'); set('[name=t]', 'ชานม'); set('[name=amt]', '1,250'); await submit('[data-submit=addSpend]'); return S.trips.find(x => x.id === 'seoul-trip').spend.at(-1).amt === 1250; });
  await t('ติ๊กเช็กลิสต์', async () => { await nav('#/trip/seoul-trip/check'); const c = $('[data-chk]:not(:checked)'), id = c.dataset.chk; await click(c); return S.trips.find(x => x.id === 'seoul-trip').check.find(x => x.id === id).d; });
  await t('เขียนโมเมนต์ในชื่อเพื่อน', async () => { await nav('#/trip/seoul-trip/moments'); await click('[data-act=moBy][data-v="จูน"]'); set('[name=text]', '<b>ขนมปัง</b> ร้อนมาก'); await submit('[data-submit=moAdd]'); const m = S.trips.find(x => x.id === 'seoul-trip').moments[0]; return m.by === 'จูน' && !$('.moment .hand b') && $('.moment .hand').textContent.includes('<b>'); });
  await t('รวมโมเมนต์จากลิงก์เพื่อน', async () => { const a = S.trips.find(x => x.id === 'seoul-trip'), copy = JSON.parse(JSON.stringify(a)); copy.moments.push({ id: 'zz99', by: 'ฝน', date: a.start, text: 'จากเครื่องฝน', mood: 'g12', love: [], at: 5 }); await nav(`#/join/${pack(copy)}`); await click('[data-act=moMerge]'); return a.moments.length === 2 && a.members.some(m => m.name === 'ฝน') && S.trips.filter(x => x.name === a.name).length === 1; });
  await t('โมเมนต์เป็นหน้าไดอารี่', async () => { const n = S.pages.length; await nav('#/trip/cm-trip/moments'); await click('[data-act=moDiary]'); await until(() => stage?.bg); const p = S.pages.at(-1); return S.pages.length === n + 1 && p.note.includes('พลอย:') && p.objs.some(o => o.t === 'photo'); });
  await t('ลิงก์แชร์ที่เสียแสดงข้อผิดพลาด', async () => { await nav('#/join/abc'); return !!$('#main .empty'); });
  await t('อ่านลิงก์ Google Maps แบบเต็ม', async () => { await nav('#/gmaps'); set('[name=u]', 'https://www.google.com/maps/place/Gyeongbokgung+Palace/@37.579617,126.974468,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d37.579617!4d126.977041'); await submit('[data-submit=gPaste]'); await until(() => $('#sheet [data-submit=gSave]')); $('#sheet [name=type][value=sight]').checked = true; await submit('#sheet form'); const p = PLACES.at(-1), ok = p.g && p.name === 'Gyeongbokgung Palace' && p.city === 'seoul' && Math.abs(p.lng - 126.977041) < 1e-6; await submit('#sheet form'); return ok && S.trips.some(x => x.days.flatMap(itemsOf).some(i => i.pid === p.id)); });
  await t('ลิงก์เว็บอื่นถูกปฏิเสธ', async () => { closeSheet(); await nav('#/home'); await nav('#/gmaps'); set('[name=u]', 'https://example.com/maps/place/x'); await submit('[data-submit=gPaste]'); return $('#g-err').textContent.length > 5; });
  await t('แต่งตัวแล้วเปลี่ยนในทริป', async () => { await nav('#/dress'); await click('[data-v=i10]'); await click('[data-g=hat]'); await click('[data-v=i58]'); if (S.user.char.hat === 'i58') return false; await click('[data-act=rmSave]'); return S.user.char.top === 'i10' && S.user.char.hat === 'i58' && S.trips[0].members[0].char.top === 'i10'; });
  await t('ฉากล็อกต้องใช้หัวใจ', async () => { G().hearts = 0; await click('.locked'); const no = !!$('#sheet[open]'); closeSheet(); G().hearts = 20; await click('.locked'); return no && G().hearts === 5 && G().open.length === 1; });
  await t('เลือกคนที่จะถ่ายด้วย', async () => {
    if (!document.querySelector('#rm-all')) { await click('[data-act=rmAdd]'); document.querySelector('.sheet-in [name=name]').value = 'ทดสอบ'; await click('.sheet-in [type=submit]'); await until(() => document.querySelector('#rm-all')); }
    await click('#rm-all'); await until(() => document.querySelector('#rm-p .chip'));
    const n = () => document.querySelectorAll('#rm-p [aria-pressed=true]').length, was = n(), other = () => [...document.querySelectorAll('#rm-p .chip')].find(b => b.dataset.k !== roomMe().key);
    other().click(); await until(() => n() === was - 1); other().click(); await until(() => n() === was);
    await click('#rm-all'); return !document.querySelector('#rm-p .chip');
  });
  await t('ถ่ายรูปในห้องแต่งตัว', async () => { const n = S.polas.length, m = album('looks')?.pics.length || 0; await click('[data-act=rmShot]'); const empty = $('#sheet [name=cap]').value === ''; await submit('#sheet [data-submit=rmSave]'); await until(() => (album('looks')?.pics.length || 0) > m); const p = album('looks').pics.at(-1); return empty && p.cap === '' && S.polas.length === n && !!(await Pics.url(p.id)); });
  await t('เรียงของเที่ยว: 4 ชิ้น 5 ชิ้น และรูป L ได้ของพิเศษ', async () => {
    const C = Crush, mk = cells => { const b = Array.from({ length: C.N }, (_, i) => ({ k: 20 + i, s: '' })); cells.forEach(i => { b[i] = { k: 0, s: '' }; }); return b; }, made = b => [...C.clear(b).make.values()].map(x => x.k === C.RAIN ? 'r' : x.s).join();
    const row = mk([0, 1, 2]); row[1].s = 'v'; const rain = mk([]); rain[3] = { k: C.RAIN, s: '' }; rain[4] = { k: 1, s: '' }; rain[40] = { k: 1, s: '' }; const g = C.fuse(rain, 3, 4).gone;
    return made(mk([0, 1, 2])) === '' && made(mk([0, 1, 2, 3])) === 'h' && made(mk([0, 7, 14, 21])) === 'v' && made(mk([0, 1, 2, 3, 4])) === 'r' && made(mk([0, 1, 2, 7, 14])) === 'b' && C.clear(row).gone.size === 10 && g.size === 3 && g.has(40) && !C.near(6, 7);
  });
  await t('เรียงของเที่ยว: สลับผิดเด้งกลับ เก็บครบแล้วผ่านด่าน ตาหมดแล้วลองใหม่', async () => {
    G().lv = 1; await nav('#/play/crush'); const at = i => $(`.pc[data-i="${i}"]`), idle = () => until(() => !CR.busy || !$('#k-o').hidden, 15000); if ($$('.pc').length !== 56) return false;
    const all = [...Array(55).keys()].filter(i => Crush.near(i, i + 1)), bad = all.find(i => !Crush.legal(CR.b, i, i + 1)), was = CR.b.map(x => x.k).join(); at(bad).click(); at(bad + 1).click(); await idle(); if (CR.moves !== 20 || CR.b.map(x => x.k).join() !== was) return false;
    let [i, j] = Crush.moves(CR.b)[0]; at(i).click(); at(j).click(); await idle(); if (CR.moves !== 19 || $$('.pc').length !== 56 || Crush.runs(CR.b).length) return false;
    const h = G().hearts; CR.left = { 1: 0 }; [i, j] = Crush.moves(CR.b)[0]; at(i).click(); at(j).click(); await until(() => !$('#k-o').hidden, 15000); if (G().hearts !== h + 15 || G().lv !== 2) return false;
    await click('[data-act=crushGo]'); if ($('#k-n').textContent !== '2') return false; CR.moves = 1; CR.left = { 1: 99 }; [i, j] = Crush.moves(CR.b)[0]; at(i).click(); at(j).click(); await until(() => !$('#k-o').hidden, 15000);
    const lost = $('#k-o').textContent.includes('ตาหมดแล้ว') && G().lv === 2; await click('[data-act=crushGo]'); return lost && CR.n === 2 && CR.moves === 20;
  });
  await t('น้องตัวตั้งต้นเดิมเปลี่ยนจากแมวเป็นเฟรนช์บูลด็อกครั้งเดียว', () => { const was = S.user.char.pet; S.pup = 0; S.user.char.pet = 'c10'; newPet(); const a = S.user.char.pet; S.user.char.pet = 'c10'; newPet(); const b = S.user.char.pet; S.user.char.pet = was; return a === 'm14' && b === 'c10'; });
  await t('เกมมีระดับความยาก', async () => {
    await nav('#/play/match'); await click('[data-act=matchSize][data-n="12"]'); const m = MT.cards.length === 24 && $$('.mc').length === 24; await click('[data-act=matchSize][data-n="6"]');
    await nav('#/play/catch'); const c = $$('[data-act=catchLv]').length === 3; await click('[data-act=catchLv][data-n="2"]'); const hard = catchLv === 2; await click('[data-act=catchLv][data-n="0"]');
    return m && c && hard && Crush.level(1).moves === 20 && Crush.level(12).moves === 19 && Crush.level(99).moves === 15;
  });
  await t('เกมจังหวะ: กดโดนได้คะแนน จบเพลงมีสรุป', async () => { await nav('#/play/tap'); await click('[data-act=tapGo]'); const n = TAP.notes[0]; TAP.start = performance.now() - n.t * 1000; tapHit(n.lane); const hit = TAP.score === 2; TAP.notes.forEach(x => x.done = true); TAP.score = TAP.notes.length * 2; TAP.start = performance.now() - TAP.end * 1000 - 100; TAP.last = TAP.end; await new Promise(r => setTimeout(r, 400)); return hit && !$('#t-o').hidden && $('#t-o').textContent.includes('ผ่านด่าน') && tapStars()[0] === 3 && tapOpen(1) && !tapOpen(2); });
  await t('แยกประเภทฉาก ทุกฉากมีหมวด', async () => { await nav('#/dress'); const all = $$('#rm-b button').length; await click('[data-act=rmCat][data-n="2"]'); const food = !!$('#rm-b [data-k=shabu]') && !$('#rm-b [data-k=zoo]') && $$('#rm-b button').length < all; await click('[data-act=rmCat][data-n="0"]'); const known = BG_CATS.flatMap(c => c[1]); return food && Pixel.PICK().every(([k]) => known.includes(k)); });
  await t('เกมจับคู่จบแล้วได้หัวใจ',async () => { await nav('#/play/match'); const h = G().hearts; for (const id of [...new Set(MT.cards)]) for (const i of MT.cards.map((c, k) => c === id ? k : -1).filter(k => k >= 0)) $(`[data-i="${i}"].mc`).click(); await wait(); return G().hearts === h + 12 && G().best.match === 6; });
  await t('หน้าแต่งกดบันทึกหรือยกเลิกได้', async () => {
    await nav('#/diary/cm-page'); await until(() => stage?.bg); const title = () => S.pages.find(x => x.id === 'cm-page').title, was = title();
    set('#d-title', 'แก้เล่น'); await click('[data-act=dCancel]'); await click('#sheet [data-act=dDrop]'); const back = title() === was && location.hash === '#/memories?tab=diary';
    const n = S.pages.length; await click('[data-act=newPage]'); await until(() => $('[data-act=dCancel]')); await click('[data-act=dCancel]'); const gone = S.pages.length === n;
    PO = null; await nav('#/polaroid'); await until(() => stage?.bg); await click('[data-act=poCancel]'); const po = location.hash.startsWith('#/memories') && PO === null;
    return back && gone && po;
  });
  await t('สติกเกอร์พวกเราและรูปของฉัน', async () => { await nav('#/polaroid'); await until(() => stage?.bg); await click('[data-k=sticker]'); const us = $('#tray [data-id^="us:"]'), n = stage.objs.length; await click(us); const drawn = stickerSrc(us.dataset.id).startsWith('data:image') && stage.objs.length === n + 1; await click('#tray-t [data-k="ของฉัน"]'); const c = newCanvas(40, 40); c.getContext('2d').fillRect(5, 5, 20, 20); const dt = new DataTransfer(); dt.items.add(new File([await new Promise(r => c.toBlob(r, 'image/png'))], 'a.png', { type: 'image/png' })); $('#my-st').files = dt.files; $('#my-st').dispatchEvent(new Event('change', { bubbles: true })); await until(() => $('#tray [data-id^="my:"]')); await click('#tray [data-id^="my:"]'); const mine = stage.objs.length === n + 2; await click('#tray [data-act=myDel]'); PO = null; await nav('#/home'); return drawn && mine && !S.stickers.length && !PACK['ตัวจิ๋ว'].includes('f30') && !PACK['ตัวจิ๋ว'].includes('f41'); });
  await t('บันทึกโพลารอยด์ทุกแบบ ทุกลาย ทุกฟอนต์', async () => {
    await nav('#/polaroid'); await until(() => stage?.bg); const clean = !stage.objs.length && PO.cap === '' && PO.pat === '#FFFFFF', seen = new Set();
    for (const v of Object.keys(LAYOUTS)) { await ACT.poLay($(`[data-act=poLay][data-v=${v}]`)); const c = $('#cv'), L = LAYOUTS[v]; if (c.width !== L.w + 80 || c.getContext('2d').getImageData(3, 3, 1, 1).data[3]) return false; }
    await click('[data-k=frame]'); for (const v of Object.keys(PRINTS)) { ACT.poSet({ dataset: { k: 'pat', v } }); await stage.draw(); const d = $('#cv').getContext('2d').getImageData(60, 1770, 500, 120).data; let s = 0; for (let i = 0; i < d.length; i += 4) s = (s * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) % 1e9; seen.add(s); }
    await ACT.poLay($('[data-act=poLay][data-v=v]')); await click('[data-k=text]'); set('#po-cap', 'ฮัลโหล'); await click('#po-b [data-k=ink][data-v="#2F5A9E"]'); if (PO.ink !== '#2F5A9E') return false; for (const v of Object.keys(FACES)) { ACT.poSet({ dataset: { k: 'face', v } }); await stage.draw(); if (!document.fonts.check(faceFont(v, 40), 'ก')) return false; }
    await click('[data-k=filter]'); await click('#po-b [data-k=filter]:nth-child(2)'); if ($$('#po-b [data-k=filter][aria-pressed=true]').map(b => b.dataset.v).join() !== PO.filter) return false; const n = S.polas.length; await ACT.poSave(); await wait(); return clean && seen.size === Object.keys(PRINTS).length && S.polas.length === n + 1 && location.hash.includes('polas'); });
  await t('แก้โพลารอยด์ที่บันทึกแล้ว ไม่เพิ่มใบซ้ำ', async () => {
    const n = S.polas.length, was = S.polas[0]; if (!was.ed || was.url) return false;
    await nav('#/memories?tab=polas'); await click(`.pthumb[data-id="${was.id}"]`); await click('#sheet [data-act=editPola]'); await until(() => stage?.bg && PO?.id === was.id);
    const same = PO.cap === 'ฮัลโหล' && PO.ink === '#2F5A9E'; await click('[data-k=text]'); set('#po-cap', 'แก้แล้ว'); await ACT.poSave(); await wait();
    const p = S.polas[0], count = S.polas.length === n; await tidyPics(); const keys = await Pics.keys();
    await click(`.pthumb[data-id="${p.id}"]`); await click('#sheet [data-act=delPola]'); const gone = S.polas.length === n - 1;
    return same && count && p.cap === 'แก้แล้ว' && gone && keys.includes(p.id) && keys.includes(`st-${p.id}`) && !keys.includes(was.id) && PO === null;
  });
  await t('โพลารอยด์เยอะ หน้าแรกโชว์ 6 ใบ แยกเดือนในความทรงจำ', async () => {
    const keepP = S.polas; S.polas = Array.from({ length: 14 }, (_, i) => ({ id: `x${i}`, url: photoUrl(12, 200), cap: '', date: i < 9 ? '2026-12-01' : '2026-11-01', place: '' }));
    await nav('#/home'); render(); const home = $$('.rail.polas .pola').length === 6 && $('.pmore').textContent.startsWith('+8');
    await nav('#/memories?tab=polas'); const wall = $$('.pmonth').length === 2 && $$('.pthumb').length === 14; S.polas = keepP; return home && wall;
  });
  await t('แก้ทริปแล้วเปลี่ยนเมืองได้ การ์ดเปลี่ยนตาม', async () => {
    const x = S.trips.find(y => y.days.some(d => itemsOf(d).length)), n = x.days.flatMap(itemsOf).length, was = CITIES[x.city].th, to = was === 'โตเกียว' ? 'โซล' : 'โตเกียว';
    await nav(`#/plan/${x.id}`); set('#c-town', to); const card = $('#pass .pass-t b').textContent === CITIES[findTown(to, '').id].name; await submit('form[data-submit]'); await wait();
    return card && CITIES[x.city].th === to && x.days.flatMap(itemsOf).length === n;
  });
  await t('เพิ่มคนจากหน้าโปรไฟล์', async () => { await nav('#/profile'); await click('[data-act=rmAdd]'); set('#sheet [name=name]', 'แก้ม'); await submit('#sheet form'); await wait(300); const ok = location.hash === '#/dress' && roomMe().name === 'แก้ม'; await click('[data-act=rmWho][data-k=me]'); await nav('#/profile'); return ok && $('.mates').textContent.includes('แก้ม'); });
  await t('ตราประทับมาจากทริปที่จบแล้วเท่านั้น', async () => { await nav('#/home'); render(); const got = $$('.stamp').map(e => e.dataset.c).sort().join(), want = [...new Set(S.trips.filter(x => phase(x) === 'past').map(x => x.city))].sort().join(); return want.length > 0 && got === want && !$('[data-act=stampAdd]'); });
  await t('ฉากแยกรายคน บันทึกและยกเลิกได้', async () => { await nav('#/dress'); await click('[data-act=rmWho][data-k=me]'); const pressed = () => $('#rm-b [aria-pressed=true]').dataset.k, mine = pressed(), other = $$('#rm-w [data-act=rmWho]').map(e => e.dataset.k).find(k => k !== 'me'); await click(`[data-act=rmWho][data-k="${other}"]`); const before = pressed(), next = $$('#rm-b button:not(.locked)').map(b => b.dataset.k).find(k => k !== before && k !== mine); await click(`[data-act=rmBg][data-k=${next}]`); const bar = !!$('.savebar.dirty'); await click('[data-act=rmUndo]'); const undone = pressed() === before && !$('.savebar.dirty'); await click(`[data-act=rmBg][data-k=${next}]`); await click('[data-act=rmSave]'); const kept = pressed() === next; await click('[data-act=rmWho][data-k=me]'); return bar && undone && kept && pressed() === mine; });
  await t('ทรงผมใหม่กับชุดชุดใหม่', async () => {
    const before = Pixel.charUrl({ sp: 'i7' }), c = Pixel.clean({ sp: 'i7', hairs: 'hr19', hairc: 'c19', top: 'wd25', hat: 'wd75', neck: 'wd89' });
    if (!(c.hairs === 'hr19' && c.top === 'wd25' && c.hat === 'wd75' && c.neck === 'wd89')) throw new Error('ค่าใหม่ถูกตัดทิ้ง');
    if (Pixel.charUrl(c) === before) throw new Error('รูปไม่เปลี่ยน');
    return Object.values(NEW_WEAR).every(v => Object.keys(v).every(id => id === 'none' || SPR[id]));
  });
  await t('ชุดสำเร็จใส่บนตัวเรา แล้วกดล้าง', async () => {
    await nav('#/dress'); await click('[data-g=top]'); await click('[data-t=look]'); await click('.dress-o [data-v="1"]');
    const worn = S.draft?.me, on = worn?.top === 'wd116' && worn.sp === 'i7';
    await click('[data-act=rmClear]'); const c = S.draft?.me || S.user.char, off = c.top === 'i16' && c.hat === 'none';
    await click('[data-t=top]'); if (S.draft?.me) await click('[data-act=rmUndo]');
    return on && off;
  });
  await t('กลุ่มทรงผมกับชุดจาก Gemini', async () => {
    await nav('#/dress'); await click('[data-g=hairs]'); await click('[data-t=hairs]'); await click('[data-h=long]');
    const long = !!$('.dress-o [data-v=hr78]') && !$('.dress-o [data-v=hr76]'); await click('[data-h=extra]'); const extra = !!$('.dress-o [data-v=hr85]');
    await click('[data-g=top]'); await click('[data-t=dress]'); const mine = !!$('.dress-o [data-v=gd1]') && !$('.dress-o [data-v=gb1]');
    await click('[data-t=top]'); if (S.draft?.me) await click('[data-act=rmUndo]');
    return long && extra && mine;
  });
  await t('เปลี่ยนสีผมกับสีตา', async () => { await nav('#/dress'); await click('[data-g=hairs]'); await click('[data-t=hairc]'); await click('[data-v=c13]'); await click('[data-t=eyec]'); await click('[data-v=e3]'); await click('[data-act=rmSave]'); const c = S.user.char; return c.hairc === 'c13' && c.eyec === 'e3'; });
  await t('เพิ่มแฟน แต่งตัว บันทึก แก้ชื่อ ใส่ทริป ลบแล้วเลิกทำ', async () => {
    await nav('#/dress'); const mine = JSON.stringify(S.user.char); await click('[data-act=rmAdd]'); set('#sheet [name=name]', 'ต้น'); $('#sheet [name=rel][value=love]').checked = true; $('#sheet [name=sp][value=i2]').checked = true; await submit('#sheet form');
    const r = () => S.crew.find(m => m.rel === 'love'), added = r()?.name === 'ต้น' && r().char.sp === 'i2'; await click('[data-v=i12]'); const held = r().char.top !== 'i12' && !!$('.savebar.dirty');
    await nav('#/home'); const warned = $('#toasts').textContent.includes('ยังไม่ได้บันทึก'); await nav('#/dress'); await click('[data-act=rmSave]'); const saved = r().char.top === 'i12' && JSON.stringify(S.user.char) === mine && !$('.savebar.dirty');
    await nav('#/trip/kyoto-trip/people'); await click(`[data-act=mateIn][data-k="${r().id}"]`); const k = S.trips.find(x => x.id === 'kyoto-trip'), inTrip = k.members.at(-1).name === 'ต้น' && k.members.at(-1).char.top === 'i12';
    await nav(`#/dress?who=${encodeURIComponent('ต้น')}&t=kyoto-trip`); await click('[data-act=rmEdit]'); set('#sheet [name=name]', 'จูน'); await submit('#sheet form'); const dup = r().name === 'ต้น'; set('#sheet [name=name]', 'ต้นกล้า'); await submit('#sheet form'); const named = r().name === 'ต้นกล้า' && k.members.at(-1).name === 'ต้นกล้า';
    await click('[data-g=sp]'); await click('[data-v=i7]'); await click('[data-act=rmUndo]'); const undone = !Object.keys(S.draft).length;
    await click('[data-act=rmEdit]'); await click('[data-act=rmDel]'); const gone = !r() && !$('#rm-w').textContent.includes('ต้นกล้า'); await click('#toasts button'); const back = !!r(); await click('[data-act=rmWho][data-k=me]');
    const ok = { added, held, warned, saved, inTrip, dup, named, undone, gone, back }; if (Object.values(ok).every(Boolean)) return true; throw new Error(JSON.stringify(ok)); });
  await t('ชุดไทย ชุด Fiber Data และฉากใหม่', async () => { await click('[data-g=top]'); await click('[data-t=thai]'); await click('[data-v=k9]'); await click('[data-act=rmSave]'); const thai = Object.values(S.user.char).includes('k9'); await click('[data-t=top]'); await click('[data-v=s10]'); await click('[data-act=rmSave]'); await click('[data-act=rmBg][data-k=airport]'); return thai && S.user.char.top === 's10' && !!$('[data-k=airport].on, [data-k=airport][aria-pressed=true]'); });
  const file = (n, type = 'image/png') => new Promise(ok => { const c = document.createElement('canvas'); c.width = 2400; c.height = 1800; const x = c.getContext('2d'); x.fillStyle = `hsl(${n * 70} 70% 80%)`; x.fillRect(0, 0, 2400, 1800); c.toBlob(b => ok(new File([b], `${n}.png`, { type })), type); });
  await t('สร้างอัลบั้มและเพิ่มรูปหลายใบ', async () => { await nav('#/memories?tab=albums'); await click('[data-act=newAlbum]'); set('#sheet [name=name]', '<i>คาเฟ่</i>'); await submit('#sheet form'); const d = new DataTransfer(); for (const n of [1, 2, 3]) d.items.add(await file(n)); d.items.add(new File(['x'], 'x.png', { type: 'image/png' })); const i = $('#main input[data-album]'); i.files = d.files; i.dispatchEvent(new Event('change', { bubbles: true })); const im = await until(() => { const a = $$('#main .pic img'); return a.length === 3 && a.every(x => x.naturalWidth) && a; }, 15000); return !!im && im.every(x => x.naturalWidth === 1600) && !$('#main h1 i') && $('#toasts').textContent.includes('อีก 1 รูปเปิดไม่ได้') && !JSON.stringify(S.albums).includes('data:'); });
  await t('คำบรรยาย ปก ลบรูปแล้วเลิกทำ', async () => { const a = S.albums[0]; await click('.pic[data-i="1"]'); set('.v-cap input', 'ริมหน้าต่าง'); await submit('.v-cap'); await click('[data-act=picCover]'); await click('[data-act=picNext]'); await click('[data-act=picDel]'); const gone = a.pics.length === 2; await click([...$$('#toasts button')].at(-1)); return gone && a.pics.length === 3 && a.pics[1].cap === 'ริมหน้าต่าง' && a.cover === a.pics[1].id; });
  await t('ลบอัลบั้มแล้วไฟล์รูปหายด้วย', async () => { const gone = route().args?.[0] || location.hash.split('/')[2], ids = album(gone).pics.map(p => p.id); await click('[data-act=editAlbum]'); await click('[data-act=delAlbum]'); await click('[data-act=delAlbumYes]'); await wait(300); const left = await Pics.keys(); return !album(gone) && !ids.some(i => left.includes(i)); });
  await t('ทริปอยู่หลังบันทึกและโหลดใหม่',async () => { const n = S.trips.length; load(); return S.trips.length === n && !!S.trips.at(-1).days.length; });
  await t('แต่งฉากเอง ใส่ของ บันทึก แล้วกลับเป็นฉากเดิม', async () => {
    const d = S.trips.find(x => x.id === 'seoul-trip').days[0]; await nav('#/scene/seoul-trip?day=0'); await click('[data-act=snBg][data-k=sunset]'); const n = stage.objs.length;
    await click('[data-act=snTab][data-k="ของกิน"]'); await click('#sn-b [data-act=stick]'); await until(() => stage.objs.length === n + 1);
    await click('[data-act=snSave]'); const im = await until(() => $('.day-pic img[data-pic]')); await until(() => im.naturalWidth === 1120); const kept = d.made.bg === 'sunset' && d.made.objs.length === n + 1;
    await nav('#/scene/seoul-trip?day=0'); const again = stage.objs.length === n + 1; await click('[data-act=snReset]'); await until(() => $('.day-pic .live')); return kept && again && !d.photo && !d.made; });
  await t('ปุ่มติดตั้งบนการ์ดหน้า Home กดได้เลย', async () => { let ok = 0; for (const p of ['home']) { await nav('#/' + p); await click('.ins-card [data-act=install]'); if ($('#sheet').open && $('#sheet .howto li')) ok++; closeSheet(); let n = 0; const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => n++; dispatchEvent(e); await click('.ins-card [data-act=install]'); if (n === 1 && !$('#sheet').open) ok++; } return ok === 2; });
  await t('ปุ่มติดตั้ง: สั่งได้ก็ขึ้นหน้าต่าง สั่งไม่ได้ก็บอกวิธี', async () => { await nav('#/install'); await click('[data-act=install]'); const tip = $('#sheet').open && !!$('#sheet .howto'); closeSheet(); let n = 0; const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => n++; e.userChoice = Promise.resolve({ outcome: 'accepted' }); dispatchEvent(e); await click('[data-act=install]'); await click('[data-act=insFor][data-k=ios]'); return tip && n === 1 && e.defaultPrevented && !$('#sheet').open && $('.howto').textContent.includes('Safari'); });
  await t('แผนทริปเป็นรูป', async () => { await nav('#/trip/seoul-trip'); await click('[data-act=tripPic]'); const i = await until(() => $('#sheet .trip-pic img')); await i.decode(); const r = [i.naturalWidth, i.naturalHeight], first = i.src; await click('[data-act=picKind][data-k=full]'); await until(() => i.src !== first); await i.decode(); const full = i.naturalWidth === 1080 && $('[data-k=full]').getAttribute('aria-pressed') === 'true'; closeSheet(); await nav('#/trip/seoul-trip'); const n = () => S.trips.find(x => x.id === 'seoul-trip').check.length, n0 = n(); $('.todo ~ .inline input').value = 'ร่มคันเล็ก'; $('.todo ~ .inline').requestSubmit(); await until(() => n() === n0 + 1); await click('.todo li:last-child [data-act=delCheck]'); await until(() => n() === n0); await click('[data-act=clearCheck]'); await until(() => n() === 0); await click('#toasts button'); await until(() => n() === n0); return full && r[0] === 1080 && r[1] > 1500 ? r.join('x') : false; });
  await t('สำรองแล้วเปิดไฟล์กลับ รวมรูปในอัลบั้ม', async () => {
    S.albums = [{ id: 'bk', name: 'สำรอง', cover: null, pics: [{ id: 'bkpic', cap: '' }] }]; await Pics.put('bkpic', await file(5)); save();
    const f = await makeBackup(), n = S.trips.length; S.trips = S.trips.slice(0, 1); S.albums = []; save(); await Pics.del(['bkpic']);
    await nav('#/profile'); const d = new DataTransfer(); d.items.add(f); $('#restore').files = d.files; $('#restore').dispatchEvent(new Event('change', { bubbles: true })); await until(() => $('[data-act=restoreYes]')); await click('[data-act=restoreYes]'); await wait(500);
    const good = S.trips.length === n && (await Pics.keys()).includes('bkpic'); await Pics.del(['bkpic']); S.albums = []; save(); return good; });
  await t('ไฟล์สำรองปลอมไม่ผ่าน', () => { let bad = 0; for (const x of ['{}', 'x', '{"app":"little-trip","data":{"user":{},"trips":[]}}']) try { readBackup(x); } catch { bad++; } const j = { app: 'little-trip', at: 0, data: { ...S, user: { ...S.user, name: '<img onerror=1>"' } } }; return bad === 3 && !/[<"]/.test(readBackup(JSON.stringify(j)).data.user.name); });
  await t('ย้อนกลับไปหน้าที่มาจริง ตัวกรองยังอยู่', async () => {
    await nav('#/explore'); await until(() => $('#ex-out .place')); ACT.setF({ dataset: { k: 'type', v: 'bakery' } }); await wait(400); const n = results().length;
    await click('.guides a'); const food = route().name === 'food'; await click('#top .back'); await until(() => route().name === 'explore'); await wait(400); const kept = F.type === 'bakery' && results().length === n;
    await nav('#/home'); await nav('#/place/moon-butter'); await wait(200); const h = $('.minis .mini').getBoundingClientRect().height > 200; await click('#top .back'); await until(() => route().name === 'home'); const home = route().name === 'home';
    const bad = { food, kept, h, home }, no = Object.keys(bad).filter(k => !bad[k]); if (no.length) throw new Error(no.join()); return true;
  });
  await t('Food Diary ถ่าย ตัดกรอบ บันทึก แก้ ลบ เลิกทำ', async () => {
    S.foods = []; await nav('#/home'); render();
    const c = newCanvas(400, 300), g = c.getContext('2d'); g.fillStyle = '#c33'; g.fillRect(0, 0, 400, 300); g.fillStyle = '#3c3'; g.fillRect(150, 100, 100, 100);
    const shoot = async s => { const d = new DataTransfer(); d.items.add(new File([await new Promise(r => c.toBlob(r))], 'a.png', { type: 'image/png' })); const i = $(s); i.files = d.files; i.dispatchEvent(new Event('change', { bubbles: true })); return until(() => $('#sheet .eat-cut canvas')); };
    const cv = await shoot('.eat-card [data-eat]'), r = cv.getBoundingClientRect(), ev = (n, x, y) => cv.dispatchEvent(new PointerEvent(n, { clientX: r.left + r.width * x, clientY: r.top + r.height * y, pointerId: 1, bubbles: true }));
    cv.setPointerCapture = null; const stroke = (p0, ...ps) => { ev('pointerdown', ...p0); ps.forEach(p => ev('pointermove', ...p)); ev('pointerup', ...p0); };
    const b0 = cutBox(cut.pts), W = cv.width, H = cv.height, grip = {};
    stroke([b0[0] / W, .5], [.3, .5]); grip.l = Math.abs(cutBox(cut.pts)[0] - W * .3) < 2 && Math.abs(cutBox(cut.pts)[2] - b0[2]) < 2;
    stroke([cutBox(cut.pts)[2] / W, .5], [.7, .5]); grip.r = Math.abs(cutBox(cut.pts)[2] - W * .7) < 2;
    stroke([.5, b0[1] / H], [.5, .3]); grip.t = Math.abs(cutBox(cut.pts)[1] - H * .3) < 2;
    stroke([.5, cutBox(cut.pts)[3] / H], [.5, .7]); grip.b = Math.abs(cutBox(cut.pts)[3] - H * .7) < 2;
    stroke([.5, .5], [.6, .5]); grip.move = Math.abs(cutBox(cut.pts)[0] - W * .4) < 2;
    stroke([.05, .05], [.95, .05], [.95, .95], [.05, .95]); grip.lasso = cut.pts.length === 4;
    stroke([.05, .5], [.4, .5]); stroke([.95, .5], [.6, .5]); stroke([.5, .05], [.5, .36]); stroke([.5, .95], [.5, .64]);
    const loose = Object.keys(grip).filter(k => !grip[k]); if (loose.length) throw new Error('กรอบ ' + loose.join());
    const loop = cut.pts.length; const s = cutFood(cut.im, cut.pts), px = s.getContext('2d').getImageData(216, 216, 1, 1).data, corner = s.getContext('2d').getImageData(1, 1, 1, 1).data[3];
    set('#sheet [name=name]', '<b>ชา</b>'); $('#sheet [value=drink]').checked = true; await submit('#sheet form'); await until(() => S.foods.length);
    const f = S.foods[0], home = !!$('.eat-week .now img') && !$('.eat-card b:not(.eat-n)') && getComputedStyle($('.eat-week .now > span')).backgroundColor === 'rgba(0, 0, 0, 0)' && $('.eat-week .now .eat-n').textContent === String(+today().slice(8)), kept = fileIds().includes(f.id) && !!await Pics.url(f.id);
    await nav('#/eats'); await until(() => $('.eat-row img')?.naturalWidth > 0); const listed = $('.eat-row img').naturalWidth > 0 && $('.eat-row b').textContent === '<b>ชา</b>' && !!$('.eat-days [aria-pressed=true] img');
    await click('.eat-row'); $('#sheet [value=sweet]').checked = true; set('#sheet [name=date]', addDays(today(), -1)); set('#sheet [name=time]', '07:15'); set('#sheet [name=place]', '<i>ร้านป้า'); set('#sheet [name=link]', 'https://maps.app.goo.gl/abc'); set('#sheet [name=note]', 'อร่อย'); await submit('#sheet form'); const y = foodsOn(addDays(today(), -1))[0], extra = y.time === '07:15' && y.note === 'อร่อย' && $('.eat-map').href === 'https://maps.app.goo.gl/abc' && $('.eat-row').textContent.includes('<i>ร้านป้า') && !$('.eat-row i') && getComputedStyle($('.eat-days [data-d="' + addDays(today(), -1) + '"]')).backgroundColor === 'rgba(0, 0, 0, 0)'; const moved = foodsOn(addDays(today(), -1))[0]?.kind === 'sweet' && !foodsOn(today()).length;
    await click('.eat-row'); await click('[data-act=eatDel]'); const gone = !S.foods.length; await click('#toasts button'); const back = S.foods.length === 1;
    await click('[data-act=eatMonth]'); S.foods = []; const bad = { loop: loop === 4, green: px[1] > 150 && px[0] < 100, clear: corner === 0, home, kept, listed, moved, extra, gone, back };
    const no = Object.keys(bad).filter(k => !bad[k]); if (no.length) throw new Error(no.join()); return true;
  });
  await t('ขนาดข้อมูลในเครื่อง', async () => `${(localStorage.getItem(KEY).length / 1e6).toFixed(2)} ล้านตัวอักษร`);

  if (keep) localStorage.setItem(KEY, keep); else localStorage.removeItem(KEY);
  load(); location.hash = '#/home'; return out;
};
