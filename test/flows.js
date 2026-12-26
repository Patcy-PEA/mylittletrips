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

  await t('ค้นหาชื่อเมืองไปหน้าเมือง', async () => { set('.search input', 'โซล'); await submit('.search'); await wait(400); return $('#ex-title').textContent.includes('โซล'); });
  await t('ตัวกรองลดจำนวนผลลัพธ์', async () => { const n = results().length; ACT.setF({ dataset: { k: 'rating', v: '4.7' } }); await wait(400); return results().length < n && results().every(p => p.rating >= 4.7); });
  await t('กดดูเพิ่มแล้วรายการต่อท้าย', async () => { await nav('#/home'); await nav('#/explore'); await wait(400); const n = () => $$('#ex-out .grid > *').length, a = n(); await click('[data-act=moreEx]'); const b = n(); while ($('[data-act=moreEx]')) await click('[data-act=moreEx]'); return a === 12 && b === 24 && n() === results().length; });
  await t('ตัวละครขยับ และปิดได้', async () => { await nav('#/profile'); await nav('#/play'); const covers = $$('.gart').length === 4 && !!$('.parade .march') && !!$('.buddy'); await nav('#/home'); await wait(500); const on = !!$('.live .f1'); await nav('#/profile'); await click('[data-act=moveSet]'); await nav('#/home'); await wait(400); const off = !$('.live .f1') && document.documentElement.classList.contains('still') && getComputedStyle($('.gart .bob')).animationName === 'none'; await nav('#/profile'); await click('[data-act=moveSet]'); return covers && (on || matchMedia('(prefers-reduced-motion: reduce)').matches) && off && !document.documentElement.classList.contains('still'); });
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
    return need && c.own && c.land === 'จีน' && !/[<>"']/.test(c.th) && x.check.some(k => k.g === 'เอกสาร') && !$('#main b[onclick]');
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
  await t('กระดาษ สี และเทมเพลตไดอารี่', async () => {
    await nav('#/diary/cm-page'); await until(() => stage?.bg); const p = S.pages.find(x => x.id === 'cm-page'), before = JSON.stringify(p.objs), pics = p.objs.filter(o => o.t === 'photo').length, st = p.objs.filter(o => o.t === 'sticker').length;
    await click('[data-act=dPaper][data-k=grid]'); await click('[data-act=dTint][data-k=white]'); if (p.paper !== 'grid' || p.tint !== 'white') return false;
    for (const k of Object.keys(TEMPLATES)) { await click(`[data-act=dTemp][data-k=${k}]`); if (p.objs.filter(o => o.src).length !== pics || p.objs.filter(o => o.t === 'sticker' && !o.tp).length !== st) throw new Error(`${k} ทำของหาย`); }
    await click('[data-act=dTemp][data-k=four]'); const slots = () => p.objs.filter(o => o.t === 'photo' && !o.src).length, a = slots(); ACT.dPhoto({ dataset: { src: photoUrl(12, 900) } }); await wait(); if (a !== 4 - pics || slots() !== a - 1) return false;
    p.objs.splice(0, p.objs.length, ...JSON.parse(before)); await click('[data-act=dTemp][data-k=letter]'); await click([...$$('#toasts button')].at(-1)); return JSON.stringify(p.objs) === before && p.paper === 'plain';
  });
  await t('ฟิลเตอร์ทุกแบบวาดได้และไม่ซ้ำกัน', async () => {
    const im = await loadImg(photoUrl(101, 900)), seen = new Set();
    for (const k of Object.keys(FILTERS)) { const c = newCanvas(200, 200), g = c.getContext('2d'); shot(g, im, k, 0, 0, 200, 200, 1, 0, 0); const d = g.getImageData(0, 0, 200, 200).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (const j of [0, 1, 2]) s[j] += d[i + j]; seen.add(s.map(v => Math.round(v / 40000)).join()); }
    return seen.size === Object.keys(FILTERS).length;
  });
  await t('เพิ่มสถานที่ลงทริป', async () => { await nav('#/place/moon-butter'); await click('[data-act=addToTrip]'); const n = itemsOf(S.trips[0].days[0]).length; await submit('#sheet form'); return itemsOf(S.trips[0].days[0]).length === n + 1; });
  await t('คำแนะนำเพิ่มลงวันแล้วเลิกทำได้', async () => { await nav('#/trip/seoul-trip'); const c = () => S.trips.find(x => x.id === 'seoul-trip').days.flatMap(itemsOf).length, n = c(); await click('[data-act=sugAdd]'); const up = c() === n + 1; await click('#toasts button'); return up && c() === n; });
  await t('ย้ายกิจกรรมผ่านเมนู', async () => { await nav('#/trip/seoul-trip/day/2'); const d = S.trips.find(x => x.id === 'seoul-trip').days, id = itemsOf(d[1])[0].id; await click(`.stop[data-item="${id}"] [data-act=itemMenu]`); $('#sheet [name=d][value="2"]').checked = true; await submit('#sheet form'); return itemsOf(d[2]).some(x => x.id === id); });
  await t('จดรายจ่าย', async () => { await nav('#/trip/seoul-trip/budget'); set('[name=t]', 'ชานม'); set('[name=amt]', '1,250'); await submit('[data-submit=addSpend]'); return S.trips.find(x => x.id === 'seoul-trip').spend.at(-1).amt === 1250; });
  await t('ติ๊กเช็กลิสต์', async () => { await nav('#/trip/seoul-trip/check'); const c = $('[data-chk]:not(:checked)'), id = c.dataset.chk; await click(c); return S.trips.find(x => x.id === 'seoul-trip').check.find(x => x.id === id).d; });
  await t('เขียนโมเมนต์ในชื่อเพื่อน', async () => { await nav('#/trip/seoul-trip/moments'); await click('[data-act=moBy][data-v="จูน"]'); set('[name=text]', '<b>ขนมปัง</b> ร้อนมาก'); await submit('[data-submit=moAdd]'); const m = S.trips.find(x => x.id === 'seoul-trip').moments[0]; return m.by === 'จูน' && !$('.moment .hand b') && $('.moment .hand').textContent.includes('<b>'); });
  await t('รวมโมเมนต์จากลิงก์เพื่อน', async () => { const a = S.trips.find(x => x.id === 'seoul-trip'), copy = JSON.parse(JSON.stringify(a)); copy.moments.push({ id: 'zz99', by: 'ฝน', date: a.start, text: 'จากเครื่องฝน', mood: 'g12', love: [], at: 5 }); await nav(`#/join/${pack(copy)}`); await click('[data-act=moMerge]'); return a.moments.length === 2 && a.members.some(m => m.name === 'ฝน') && S.trips.filter(x => x.name === a.name).length === 1; });
  await t('โมเมนต์เป็นหน้าไดอารี่', async () => { const n = S.pages.length; await nav('#/trip/cm-trip/moments'); await click('[data-act=moDiary]'); await until(() => stage?.bg); const p = S.pages.at(-1); return S.pages.length === n + 1 && p.note.includes('พลอย:') && p.objs.some(o => o.t === 'photo'); });
  await t('ลิงก์แชร์ที่เสียแสดงข้อผิดพลาด', async () => { await nav('#/join/abc'); return !!$('#main .empty'); });
  await t('อ่านลิงก์ Google Maps แบบเต็ม', async () => { await nav('#/gmaps'); set('[name=u]', 'https://www.google.com/maps/place/Gyeongbokgung+Palace/@37.579617,126.974468,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d37.579617!4d126.977041'); await submit('[data-submit=gPaste]'); await until(() => $('#sheet [data-submit=gSave]')); $('#sheet [name=type][value=sight]').checked = true; await submit('#sheet form'); const p = PLACES.at(-1), ok = p.g && p.name === 'Gyeongbokgung Palace' && p.city === 'seoul' && Math.abs(p.lng - 126.977041) < 1e-6; await submit('#sheet form'); return ok && S.trips.some(x => x.days.flatMap(itemsOf).some(i => i.pid === p.id)); });
  await t('ลิงก์เว็บอื่นถูกปฏิเสธ', async () => { closeSheet(); await nav('#/home'); await nav('#/gmaps'); set('[name=u]', 'https://example.com/maps/place/x'); await submit('[data-submit=gPaste]'); return $('#g-err').textContent.length > 5; });
  await t('แต่งตัวแล้วเปลี่ยนในทริป', async () => { await nav('#/dress'); await click('[data-v=i10]'); await click('[data-t=hat]'); await click('[data-v=i58]'); return S.user.char.top === 'i10' && S.user.char.hat === 'i58' && S.trips[0].members[0].char.top === 'i10'; });
  await t('ฉากล็อกต้องใช้หัวใจ', async () => { G().hearts = 0; await click('.locked'); const no = !!$('#sheet[open]'); closeSheet(); G().hearts = 20; await click('.locked'); return no && G().hearts === 5 && G().open.length === 1; });
  await t('ถ่ายรูปในห้องแต่งตัว', async () => { const n = S.polas.length; await click('[data-act=rmShot]'); await until(() => S.polas.length > n); return S.polas[0].url.startsWith('data:image/jpeg'); });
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
  await t('เกมจับคู่จบแล้วได้หัวใจ',async () => { await nav('#/play/match'); const h = G().hearts; for (const id of [...new Set(MT.cards)]) for (const i of MT.cards.map((c, k) => c === id ? k : -1).filter(k => k >= 0)) $(`[data-i="${i}"].mc`).click(); await wait(); return G().hearts === h + 12 && G().best.match === 6; });
  await t('บันทึกโพลารอยด์ทุกเลย์เอาต์', async () => { await nav('#/polaroid'); await until(() => stage?.bg); for (const v of Object.keys(LAYOUTS)) { ACT.poSet({ dataset: { k: 'layout', v } }); await stage.draw(); } for (const v of Object.keys(FRAME_BOX)) { ACT.poSet({ dataset: { k: 'frame', v } }); await stage.draw(); } for (const v of Object.keys(FILTERS)) { ACT.poSet({ dataset: { k: 'filter', v } }); await stage.draw(); } const n = S.polas.length; await ACT.poSave(); await wait(); return S.polas.length === n + 1 && location.hash.includes('polas'); });
  await t('ประทับตราเมืองแล้วตัวเลขหน้าแรกเพิ่ม', async () => { await nav('#/home'); const n = travelStats().cities.size; await click('[data-act=stampAdd]'); await click('#sheet [data-act=stamp]'); await click('#sheet [data-act=stampSet]'); return travelStats().cities.size === n + 1; });
  await t('เปลี่ยนสีผมกับสีตา', async () => { await nav('#/dress'); await click('[data-t=hairc]'); await click('[data-v=c13]'); await click('[data-t=eyec]'); await click('[data-v=e3]'); const c = S.user.char; return c.hairc === 'c13' && c.eyec === 'e3'; });
  await t('ชุดไทย ชุด Fiber Data และฉากใหม่', async () => { await click('[data-t=thai]'); await click('[data-v=k9]'); const thai = Object.values(S.user.char).includes('k9'); await click('[data-t=top]'); await click('[data-v=s10]'); await click('[data-act=rmBg][data-k=airport]'); return thai && S.user.char.top === 's10' && !!$('[data-k=airport].on, [data-k=airport][aria-pressed=true]'); });
  const file = (n, type = 'image/png') => new Promise(ok => { const c = document.createElement('canvas'); c.width = 2400; c.height = 1800; const x = c.getContext('2d'); x.fillStyle = `hsl(${n * 70} 70% 80%)`; x.fillRect(0, 0, 2400, 1800); c.toBlob(b => ok(new File([b], `${n}.png`, { type })), type); });
  await t('สร้างอัลบั้มและเพิ่มรูปหลายใบ', async () => { await nav('#/memories?tab=albums'); await click('[data-act=newAlbum]'); set('#sheet [name=name]', '<i>คาเฟ่</i>'); await submit('#sheet form'); const d = new DataTransfer(); for (const n of [1, 2, 3]) d.items.add(await file(n)); d.items.add(new File(['x'], 'x.png', { type: 'image/png' })); const i = $('#main input[data-album]'); i.files = d.files; i.dispatchEvent(new Event('change', { bubbles: true })); const im = await until(() => { const a = $$('#main .pic img'); return a.length === 3 && a.every(x => x.naturalWidth) && a; }, 15000); return !!im && im.every(x => x.naturalWidth === 1600) && !$('#main h1 i') && $('#toasts').textContent.includes('อีก 1 รูปเปิดไม่ได้') && !JSON.stringify(S.albums).includes('data:'); });
  await t('คำบรรยาย ปก ลบรูปแล้วเลิกทำ', async () => { const a = S.albums[0]; await click('.pic[data-i="1"]'); set('.v-cap input', 'ริมหน้าต่าง'); await submit('.v-cap'); await click('[data-act=picCover]'); await click('[data-act=picNext]'); await click('[data-act=picDel]'); const gone = a.pics.length === 2; await click([...$$('#toasts button')].at(-1)); return gone && a.pics.length === 3 && a.pics[1].cap === 'ริมหน้าต่าง' && a.cover === a.pics[1].id; });
  await t('ลบอัลบั้มแล้วไฟล์รูปหายด้วย', async () => { const ids = S.albums[0].pics.map(p => p.id); await click('[data-act=editAlbum]'); await click('[data-act=delAlbum]'); await click('[data-act=delAlbumYes]'); await wait(300); const left = await Pics.keys(); return !S.albums.length && !ids.some(i => left.includes(i)); });
  await t('ทริปอยู่หลังบันทึกและโหลดใหม่',async () => { const n = S.trips.length; load(); return S.trips.length === n && !!S.trips.at(-1).days.length; });
  await t('ปุ่มติดตั้งบนการ์ดหน้า Home และ Profile กดได้เลย', async () => { let ok = 0; for (const p of ['home', 'profile']) { await nav('#/' + p); await click('.ins-card [data-act=install]'); if ($('#sheet').open && $('#sheet .howto li')) ok++; closeSheet(); let n = 0; const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => n++; dispatchEvent(e); await click('.ins-card [data-act=install]'); if (n === 1 && !$('#sheet').open) ok++; } return ok === 4; });
  await t('ปุ่มติดตั้ง: สั่งได้ก็ขึ้นหน้าต่าง สั่งไม่ได้ก็บอกวิธี', async () => { await nav('#/install'); await click('[data-act=install]'); const tip = $('#sheet').open && !!$('#sheet .howto'); closeSheet(); let n = 0; const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => n++; e.userChoice = Promise.resolve({ outcome: 'accepted' }); dispatchEvent(e); await click('[data-act=install]'); await click('[data-act=insFor][data-k=ios]'); return tip && n === 1 && e.defaultPrevented && !$('#sheet').open && $('.howto').textContent.includes('Safari'); });
  await t('แผนทริปเป็นรูป', async () => { await nav('#/trip/seoul-trip'); await click('[data-act=tripPic]'); const i = await until(() => $('#sheet .trip-pic img')); await i.decode(); const r = [i.naturalWidth, i.naturalHeight]; closeSheet(); return r[0] === 1080 && r[1] > 1500 ? r.join('x') : false; });
  await t('สำรองแล้วเปิดไฟล์กลับ รวมรูปในอัลบั้ม', async () => {
    S.albums = [{ id: 'bk', name: 'สำรอง', cover: null, pics: [{ id: 'bkpic', cap: '' }] }]; await Pics.put('bkpic', await file(5)); save();
    const f = await makeBackup(), n = S.trips.length; S.trips = S.trips.slice(0, 1); S.albums = []; save(); await Pics.del(['bkpic']);
    await nav('#/profile'); const d = new DataTransfer(); d.items.add(f); $('#restore').files = d.files; $('#restore').dispatchEvent(new Event('change', { bubbles: true })); await until(() => $('[data-act=restoreYes]')); await click('[data-act=restoreYes]'); await wait(500);
    const good = S.trips.length === n && (await Pics.keys()).includes('bkpic'); await Pics.del(['bkpic']); S.albums = []; save(); return good; });
  await t('ไฟล์สำรองปลอมไม่ผ่าน', () => { let bad = 0; for (const x of ['{}', 'x', '{"app":"little-trip","data":{"user":{},"trips":[]}}']) try { readBackup(x); } catch { bad++; } const j = { app: 'little-trip', at: 0, data: { ...S, user: { ...S.user, name: '<img onerror=1>"' } } }; return bad === 3 && !/[<"]/.test(readBackup(JSON.stringify(j)).data.user.name); });
  await t('ขนาดข้อมูลในเครื่อง', async () => `${(localStorage.getItem(KEY).length / 1e6).toFixed(2)} ล้านตัวอักษร`);

  if (keep) localStorage.setItem(KEY, keep); else localStorage.removeItem(KEY);
  load(); location.hash = '#/home'; return out;
};
