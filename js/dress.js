/* ห้องแต่งตัว: เสื้อผ้าทุกชิ้นใช้ได้ฟรี ฉากบางฉากปลดล็อกด้วยหัวใจจากเกม */
const COST = 15, FREE = [...Object.keys(Pixel.SCENES).filter(k => Pixel.SCENES[k].room), 'wat', 'bangkok', 'longtail', 'elephant', 'ruins', 'cafe', 'palace', 'sea', 'city', 'fuji', 'palm'];
const G = () => S.game ||= { hearts: 0, open: [], best: {} };
const isOpenScene = k => FREE.includes(k) || G().open.includes(k);
const purse = () => `<span class="purse" aria-label="หัวใจ ${G().hearts} ดวง"><img src="${SPR.g12}" alt=""><b>${G().hearts}</b></span>`;

/** ชิ้นที่ลายซ้ำหรือภาพไม่สวย ไม่ขึ้นให้เลือกแล้ว แต่คนที่ใส่อยู่ยังใส่ต่อได้ */
const WORN_OUT = new Set('s29 t28b l6b i21 l5a l5b l3 l32a l33a l33b l33c l6a s16 s18 s19 r16 r17 r36 r15 r37 r38 s24 i26 l36 l8 l22 l23 l13 i32 s30 s32 i36 i37 t41 t42 s39 t40 l51 l56 i29 s34 i35 t44 t48 t50 t51 t52 t54 s40 s41 s45 s46 s47 s51 s53 i42 i44 i48 t55 s57 s58 t57 t59 t61 s64 g7 t62 t72 s59 l12 s63 q108 q111 r33 r58 r32 q40 q41 i62 l39 l41 l42 l84 q42 q43 q44 q57 q74 q73 q75 l10 l48 l43 k50 l90 g3 g2 s67 q38 l19 s68 t64 l18 g8 q71 l92 i64 q87 q88 q89 q101 q102 t66 l61 i68 t68 s71 t69 a0 a1 a2 wd200 hr57 hr88 wd75 wd76 wd77 wd78 wd79 wd80 wd81 wd82 wd60 wd61 wd62 g4 l11 wd139 wd213 wd214 wd216 s69 q56 wd88 i66 wd89 wd90 t73 t76 s86 s87 r92 k55 k29 l30 l79 q105 i97 wd102 wd103 wd104 wd105 wd173 wd246 wd250 hr1 hr2 hr3 hr4 hr5 hr6 hr7 hr8 hr9 hr10 hr11 hr12 hr13 hr14 hr15 hr16 hr17 hr18 hr19 hr20 hr21 hr22 hr23 hr24 hr31 hr36 hr37'.split(' '));
const DTAB = { top: 'เสื้อ', hairs: 'ทรงผม', hairc: 'สีผม', eyec: 'สีตา', dress: 'เซ็ต/เดรส', thai: 'ชุดไทย', bot: 'ท่อนล่าง', shoe: 'รองเท้า', hat: 'หมวกกับโบว์', eye: 'แว่น', neck: 'คอ', hold: 'ของในมือ', pet: 'สัตว์เลี้ยง', petw: 'ชุดน้อง', peta: 'ของแต่งน้อง', sp: 'เพศ', look: 'ชุดสำเร็จ' };
const DGRP = [['เพศ', 'e25', ['sp']], ['ผมกับตา', 'i7', ['hairs', 'hairc', 'eyec']], ['เสื้อผ้า', 'i16', ['top', 'bot', 'dress', 'thai', 'shoe', 'look']], ['ของแต่ง', 'g27', ['hat', 'eye', 'neck', 'hold']], ['สัตว์เลี้ยง', 'm4', ['pet', 'petw', 'peta']]];
/** เปลี่ยนเป็นตัวที่ใส่เสื้อผ้าแยกชิ้นได้ */
/** ชุดสุ่มจากของทุกหมวด */
const randomLook = cfg => {
  const r = a => a[Math.random() * a.length | 0], c = { ...toDoll(Pixel.clean(cfg)) };
  for (const k in Pixel.CLOTH) if (k !== 'hairs') c[k] = r(Object.keys(Pixel.CLOTH[k]).filter(x => !WORN_OUT.has(x) && !(c.sp === 'i2' ? /^gd/ : /^gb/).test(x)));
  for (const k in Pixel.WEAR) if (!k.startsWith('pet')) c[k] = Math.random() > .45 ? r(Object.keys(Pixel.WEAR[k]).filter(x => !WORN_OUT.has(x))) : 'none';
  return Pixel.clean(c);
};
/** ชุดสำเร็จ: ตัวละครของเราใส่เสื้อผ้าจากตู้ครบเซ็ต หน้า ผม ตา และสัตว์เลี้ยงคงเดิม */
const SETS = [ // ช่องที่สาม: g = เฉพาะหญิง, b = เฉพาะชาย, ไม่ใส่ = ใช้ได้ทั้งคู่
  ['หวานชมพู', { top: 'wd106', bot: 'wd40', shoe: 'wd163', hat: 'wd144', hold: 'wd152' }, 'g'], ['กะลาสีกรม', { top: 'wd116', shoe: 'wd167', hat: 'wd138' }, 'g'],
  ['คาเฟ่ครีม', { top: 'wd108', bot: 'wd39', shoe: 'wd164', hat: 'wd137', hold: 'wd150' }, 'g'], ['ยีนส์วันเที่ยว', { top: 'wd111', bot: 'wd41', shoe: 'wd164', hat: 'wd53', hold: 'wd157' }, 'g'],
  ['ฮู้ดสบาย ๆ', { top: 'wd107', bot: 'wd34', shoe: 'wd164', hat: 'wd140' }], ['เดรสตาราง', { top: 'wd118', shoe: 'wd166', hat: 'wd145', hold: 'wd174' }, 'g'],
  ['เอี๊ยมยีนส์', { top: 'wd123', shoe: 'wd169', hat: 'wd53' }, 'g'], ['เท่สีดำ', { top: 'wd113', bot: 'wd42', shoe: 'wd167', hat: 'wd142', hold: 'wd159' }, 'g'],
  ['หนุ่มเชิ้ตขาว', { top: 'wd115', bot: 'wd36', shoe: 'wd165' }, 'b'], ['หน้าฝน', { top: 'wd110', bot: 'wd34', shoe: 'wd167' }],
  ['ลายดอกหน้าร้อน', { top: 'wd9', bot: 'wd31', shoe: 'wd43', hat: 'wd56', eye: 'wd83' }], ['ถ่ายรูปเที่ยว', { top: 'wd10', bot: 'wd34', shoe: 'wd45', hat: 'wd54', hold: 'wd171' }],
  ['แจ็กเก็ตยีนส์', { top: 'wd111', bot: 'wd35', shoe: 'wd164', hold: 'wd157' }, 'b'], ['ฮู้ดดำ', { top: 'wd113', bot: 'wd33', shoe: 'wd168' }, 'b'],
  ['ครีมอบอุ่น', { top: 'wd112', bot: 'wd36', shoe: 'wd169' }, 'b'], ['เบสบอล', { top: 'wd3', bot: 'wd34', shoe: 'wd45', hat: 'wd52' }, 'b'],
];
// กลุ่มทรงผม: พิเศษ = มัด/เปีย/จุก/ติดของ/ใส่หมวก, ยาว = ปล่อยยาว, ที่เหลือคือผมสั้น
const HGRP = { short: 'ผมสั้น', long: 'ผมยาว', extra: 'พิเศษ' };
const HLONG = new Set([28, 41, 60, 69, 70, 78, 79, 89, 90, 104]), HEXTRA = new Set([29, 32, 38, 39, 40, 42, 58, 59, 62, 63, 64, 67, 68, 71, 72, 73, 74, 75, 80, 81, 82, 83, 84, 85, 86, 87, 105]);
const hairGroup = id => HEXTRA.has(+id.slice(2)) ? 'extra' : HLONG.has(+id.slice(2)) ? 'long' : 'short';
const KEEP = ['hairs', 'hairc', 'eyec', 'pet', 'pet2', 'pet3', 'pet4', 'petw', 'peta'];
const withPets = (c, list) => ({ ...c, pet: list[0] || 'none', pet2: list[1] || 'none', pet3: list[2] || 'none', pet4: list[3] || 'none' });
/** ตัวละครในชุดเริ่มต้น เก็บเฉพาะหน้า ผม และสัตว์เลี้ยง */
const bare = c => { const d = toDoll(Pixel.clean(c)); return Pixel.clean(Object.fromEntries([['sp', d.sp], ...KEEP.map(k => [k, d[k]])])); };
const dressIn = (c, i) => Pixel.clean({ ...bare(c), ...SETS[i][1] });
const toDoll = c => Pixel.isDoll(c) ? c : { ...c, sp: Pixel.persona(c) === 'b' ? 'i2' : 'i7' };
function dresser(el, cfg, changed) {
  let c = Pixel.clean(cfg), tab = room.tab, hl = c.hairs === 'none' ? 'short' : hairGroup(c.hairs);
  el.innerHTML = '<div class="dress"><div class="dress-p"></div><div><div class="packs dress-g"></div><div class="chips dress-t"></div><div class="chips dress-h" role="group" aria-label="กลุ่มทรงผม"></div><div class="dress-o"></div><p class="hint dress-n"></p></div></div>';
  const isDress = () => Pixel.DRESS.includes(c.top) || Pixel.OUTFIT.includes(c.top), opts = () => {
    const other = toDoll(c).sp === 'i2' ? /^gd/ : /^gb/; // ชุดเต็มตัวใหม่โชว์ตามเพศ
    const fine = ([k]) => (!WORN_OUT.has(k) && !other.test(k)) || c[key()] === k, T = Object.entries(Pixel.CLOTH.top).filter(fine);
    if (tab === 'top') return T.filter(([k]) => !Pixel.DRESS.includes(k) && !Pixel.OUTFIT.includes(k));
    if (tab === 'thai') return T.filter(([k]) => Pixel.OUTFIT.includes(k));
    if (tab === 'dress') return T.filter(([k]) => Pixel.DRESS.includes(k));
    if (tab === 'sp') return Object.entries(SEX);
    if (tab === 'look') return SETS.map(([l, , g], i) => [String(i), l, g]).filter(([, , g]) => !g || g === (toDoll(c).sp === 'i2' ? 'b' : 'g'));
    const rank = ([k]) => k === 'none' ? 0 : /^(hr|wd|wg|g[abd])/.test(k) ? 1 : 2; // ของใหม่ขึ้นก่อน
    return Object.entries(Pixel.CLOTH[tab] || Pixel.WEAR[tab]).filter(fine).filter(([k]) => tab !== 'hairs' || k === 'none' || hairGroup(k) === hl).sort((x, y) => rank(x) - rank(y));
  };
  const key = () => ({ dress: 'top', thai: 'top', look: 'sp' })[tab] || tab;
  const draw = (all = true) => {
    $('.dress-p', el).innerHTML = `<img src="${Pixel.charUrl(c)}" alt="ตัวละครตอนนี้">${Pixel.petsOf(c).map((id, i) => `<img class="pet" src="${Pixel.petUrl(i ? { pet: id } : c)}" alt="${Pixel.WEAR.pet[id]}">`).join('')}`;
    if (all) {
      const mine = DGRP.find(g => g[2].includes(tab));
      $('.dress-g', el).innerHTML = DGRP.map(([l, p, ks]) => `<button type="button" class="chip" data-g="${ks[0]}" aria-pressed="${ks === mine[2]}"><img src="${/^i[27]$/.test(p) ? Pixel.faceUrl({ sp: p }) : SPR[p]}" alt="">${l}</button>`).join('');
      $('.dress-t', el).innerHTML = mine[2].map(k => `<button type="button" class="chip" data-t="${k}" aria-pressed="${k === tab}">${DTAB[k]}</button>`).join('');
      $('.dress-h', el).hidden = tab !== 'hairs';
      $('.dress-h', el).innerHTML = Object.entries(HGRP).map(([k, l]) => `<button type="button" class="chip" data-h="${k}" aria-pressed="${k === hl}">${l}</button>`).join('');
      $('.dress-o', el).innerHTML = opts().map(([k, l]) => `<button type="button" data-v="${k}" aria-label="${l}" title="${l}">${k === 'none' ? ic('x', 26) : tab === 'hairc' || tab === 'eyec' ? `<i class="dye" style="--c:${Pixel.TINT[k]}"></i>` : `<img src="${tab === 'sp' ? Pixel.charUrl({ sp: k }) : tab === 'look' ? Pixel.charUrl(dressIn(c, k)) : SPR[k]}" alt="">${tab === 'sp' || tab === 'look' ? `<span>${l}</span>` : ''}`}</button>`).join('');
      $('.dress-o', el).classList.toggle('sexes', tab === 'sp'); $('.dress-o', el).classList.toggle('looks', tab === 'look'); const n = mine[2].length; $('.dress-t', el).hidden = n < 2; $('.dress-t', el).style.setProperty('--n', n > 5 ? 3 : n);
    }
    const pals = Pixel.petsOf(c);
    $$('[data-v]', el).forEach(b => b.setAttribute('aria-pressed', tab === 'pet' ? (b.dataset.v === 'none' ? !pals.length : pals.includes(b.dataset.v)) : c[key()] === b.dataset.v));
    $('.dress-n', el).textContent = tab === 'pet' ? 'เลี้ยงได้สูงสุด 4 ตัว แตะตัวที่เลือกอยู่อีกครั้งเพื่อเอาออก ชุดน้องใส่ให้ตัวแรก' : tab === 'hat' && Pixel.hatted(c) ? 'ลุคนี้มีหมวกในตัวแล้ว เลือกเสื้อผ้าแยกชิ้นก่อน แล้วจะเปลี่ยนหมวกได้' : tab === 'bot' && isDress() ? 'ตอนนี้ใส่ชุดเต็มตัวอยู่ เลือกท่อนล่างแล้วจะเปลี่ยนเป็นเสื้อให้' : (tab === 'petw' || tab === 'peta') ? 'ใส่ได้กับเฟรนช์บูลด็อกขาวและแมวขาวน้อย เลือกชุดแล้วน้องจะมาเอง' : '';
  };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.g) { room.tab = tab = b.dataset.g; draw(); return $(`[data-g="${tab}"]`, el).focus({ preventScroll: true }); }
    if (b.dataset.t) { room.tab = tab = b.dataset.t; draw(); return $(`[data-t="${tab}"]`, el).focus({ preventScroll: true }); }
    if (b.dataset.h) { hl = b.dataset.h; draw(); return $(`[data-h="${hl}"]`, el).focus({ preventScroll: true }); }
    const v = b.dataset.v;
    if (tab === 'look') c = dressIn(c, +v);
    else if (tab === 'sp') c = { ...c, sp: v };
    else if ((tab === 'petw' || tab === 'peta') && v !== 'none') { // ชุดใส่กับน้องที่แต่งตัวได้ ย้ายขึ้นมาเป็นตัวแรก
      const pals = Pixel.petsOf(c), doll = pals.find(p => Pixel.PET_DOLL[p]);
      c = withPets({ ...c, [tab]: v }, doll ? [doll, ...pals.filter(p => p !== doll)] : [tab === 'petw' && +v.slice(1) >= 40 ? 'n35' : 'n2', ...pals.slice(1)]);
    } else if (tab === 'pet') {
      const had = Pixel.petsOf(c);
      if (v !== 'none' && !had.includes(v) && had.length >= 4) return toast('เลี้ยงได้สูงสุด 4 ตัว แตะตัวที่เลือกอยู่เพื่อเอาออกก่อน');
      c = withPets(c, v === 'none' ? [] : had.includes(v) ? had.filter(x => x !== v) : [...had, v]);
    }
    else { if (Pixel.CLOTH[key()] || tab === 'neck') c = toDoll(c); c = { ...c, [key()]: v }; if (tab === 'bot' && isDress()) c.top = 'i16'; }
    c = Pixel.clean(c); draw(false); changed(c);
  };
  draw();
}

let room = { who: 'me', all: false, pick: null, tab: 'top' }; // pick = คนที่เลือกให้อยู่ในรูป
const REL = { love: 'แฟน', friend: 'เพื่อน', family: 'ครอบครัว', other: 'อื่น ๆ' };
/** ทุกคนที่แต่งตัวได้: ตัวเรา คนที่บันทึกไว้ แล้วตามด้วยคนในทริปที่ยังไม่ได้บันทึก (ชื่อซ้ำนับเป็นคนเดียว) */
const crewAll = () => {
  const saved = S.crew || [], names = new Set([...saved.map(m => m.name), ...(S.gone || [])]);
  return [{ key: 'me', name: S.user.name, char: S.user.char, bg: S.user.bg, me: true }, ...saved.map(m => ({ ...m, key: m.id })),
    ...new Map(S.trips.flatMap(t => t.members).filter(m => m.role !== 'owner' && !names.has(m.name)).map(m => [m.name, { name: m.name, char: m.char, key: 'n:' + m.name }])).values()];
};
const roomMe = () => { const c = crewAll(); return c.find(m => m.key === room.who) || c[0]; };
/** ชุดที่กำลังลองอยู่แต่ยังไม่กดบันทึก เก็บไว้ในเครื่อง ออกไปแล้วกลับมาทำต่อได้ */
const trying = m => S.draft?.[m.key], lookOf = m => trying(m) || m.char;
/** ฉากเป็นของใครของมัน ลองเปลี่ยนได้ก่อน แล้วค่อยบันทึกพร้อมชุด */
const bgOf = m => S.bgTry?.[m.key] || (Pixel.SCENES[m.bg] ? m.bg : 'cafefront'), unsaved = m => !!(trying(m) || S.bgTry?.[m.key]);
/** ให้คนที่มาจากทริปมีรายการของตัวเองในรายชื่อที่บันทึกไว้ */
function crewRec(m) {
  S.crew ||= []; const old = S.crew.find(x => x.id === m.key); if (old) return old;
  const r = { id: uid(), name: m.name, rel: 'friend', char: Pixel.clean(m.char) }; S.crew.push(r);
  for (const d of [S.draft, S.bgTry]) if (d?.[m.key]) { d[r.id] = d[m.key]; delete d[m.key]; }
  if (room.who === m.key) room.who = r.id;
  return r;
}
const newMate = (name, rel, char) => { const r = { id: uid(), name, rel, char: Pixel.clean(char) }; (S.crew ||= []).push(r); S.gone = (S.gone || []).filter(n => n !== name); return r; };
/** เปลี่ยนชื่อทุกที่ที่เคยใช้: คนในทริป คนเขียนโมเมนต์ และหัวใจ */
function renameAll(old, v, mine) {
  const sw = n => n === old ? v : n;
  S.trips.forEach(t => {
    t.members.forEach(m => { if (mine ? m.role === 'owner' : m.role !== 'owner' && m.name === old) m.name = v; });
    t.days.forEach(d => itemsOf(d).forEach(x => { x.love = (x.love || []).map(sw); }));
    (t.moments || []).forEach(m => { m.by = sw(m.by); m.love = m.love.map(sw); });
  });
}
function saveLook(m) {
  const c = trying(m), bg = S.bgTry?.[m.key]; if (!c && !bg) return;
  const r = m.me ? S.user : crewRec(m), k = m.me ? 'me' : r.id;
  if (bg) { r.bg = bg; delete S.bgTry[k]; }
  if (c) {
    r.char = c; delete S.draft[k];
    S.trips.forEach(t => t.members.forEach(x => { if (m.me ? x.role === 'owner' : x.role !== 'owner' && x.name === m.name) x.char = c; }));
  }
  save(); chrome();
}
const relOf = m => m.me ? 'ตัวหลักของฉัน' : m.rel ? REL[m.rel] : 'จากทริป';
VIEWS.dress = (_, q) => {
  if (q.who) { S.gone = (S.gone || []).filter(n => n !== q.who); room.who = crewAll().find(m => m.name === q.who && !m.me)?.key || 'me'; history.replaceState(history.state, '', `#/dress${trip(q.t) ? `?t=${q.t}` : ''}`); /* ใช้ครั้งเดียว เปลี่ยนชื่อแล้วจะได้ไม่หาชื่อเก่า */ }
  room.who = roomMe().key;
  return { title: 'ห้องแต่งตัว', back: trip(q.t) ? `#/trip/${q.t}/people` : '#/play', html: `<div class="split"><h1>ห้องแต่งตัว</h1>${purse()}</div>
    <div class="chips whos" id="rm-w"></div>
    <div class="studio room"><div class="room-l"><div class="who-n" id="rm-n"></div><div class="stagebox"><span class="live" id="rm-l"><img class="scene" id="rm-s" alt="ตัวละครในชุดที่เลือก"></span></div>
    <div class="acts">${btn('สุ่มชุด', 'rmRandom', { icon: 'reset', kind: 'soft' })}${btn('ล้าง', 'rmClear', { icon: 'x', kind: 'ghost' })}${btn('ถ่ายรูป', 'rmShot', { icon: 'camera', kind: 'ghost' })}${crewAll().length > 1 ? `<label class="chip"><input class="vh" type="checkbox" id="rm-all" ${room.all ? 'checked' : ''}>${ic('users', 18)}เลือกคน</label>` : ''}</div></div>
    <div class="chips mates" id="rm-p" role="group" aria-label="ใครอยู่ในรูป"></div>
    <div class="tools"><div id="rm-d"></div><h3>ฉาก</h3>${bgCats('rmCat')}<div class="bgs" id="rm-b"></div></div></div>
    <div class="savebar" id="rm-v" aria-live="polite"></div>`,
    mount() { roomDress(); roomBgs(); const all = $('#rm-all'); if (all) all.onchange = e => { room.all = e.target.checked; roomBar(); roomDraw(); }; } };
};
/** คนในรูป: คนที่กำลังแต่งอยู่เสมอ ตามด้วยคนที่เลือกไว้ รวมไม่เกิน 4 */
const roomIn = () => { const c = crewAll(), me = roomMe(); return room.all ? [me, ...c.filter(m => m.key !== me.key && (!room.pick || room.pick.includes(m.key)))].slice(0, 4) : [me]; };
const roomCast = () => roomIn().map(lookOf);
const roomDraw = () => { relive($('#rm-l'), bgOf(roomMe()), roomCast()); };
/** แถวรายชื่อ ชื่อคนที่กำลังแต่ง และแถบบันทึก */
function roomBar() {
  const me = roomMe(), dirty = unsaved(me);
  $('#rm-w').innerHTML = crewAll().map(m => chip(`<span>${esc(m.name)}<small>${unsaved(m) ? 'ยังไม่บันทึก' : m.me ? 'ตัวหลัก' : relOf(m)}</small></span>`, m.key === me.key, 'rmWho', { k: m.key }, `<img src="${Pixel.faceUrl(lookOf(m))}" alt="">`)).join('') + `<button type="button" class="chip add" data-act="rmAdd">${ic('plus', 18)}เพิ่มคน</button>`;
  $('#rm-n').innerHTML = `<h2>${esc(me.name)}</h2><small>${relOf(me)}</small>${dirty ? '' : `<small class="ok">${ic('check', 15)}บันทึกแล้ว</small>`}${iconBtn('edit', `แก้ชื่อของ ${me.name}`, 'rmEdit')}`;
  $('#rm-v').innerHTML = dirty ? `<p>ของ${esc(me.name)}ยังไม่ได้บันทึก</p>${btn('ยกเลิก', 'rmUndo', { kind: 'ghost' })}${btn('บันทึก', 'rmSave', { icon: 'check' })}` : '';
  $('#rm-v').classList.toggle('dirty', dirty);
  const on = roomIn().map(m => m.key);
  $('#rm-p').innerHTML = room.all ? crewAll().map(m => chip(esc(m.name), on.includes(m.key), 'rmPick', { k: m.key }, on.includes(m.key) ? ic('check', 15) : '')).join('') : '';
}
/** ลองชุด: ยังไม่เปลี่ยนตัวจริงจนกว่าจะกดบันทึก */
function wear(c) {
  const m = roomMe(); S.draft ||= {};
  if (JSON.stringify(c) === JSON.stringify(Pixel.clean(m.char))) delete S.draft[m.key]; else S.draft[m.key] = c;
  save(); roomBar(); roomDraw();
}
const roomDress = () => { dresser($('#rm-d'), lookOf(roomMe()), wear); roomBar(); roomDraw(); };
const SEX = { i7: 'หญิง', i2: 'ชาย' };
const mateSheet = m => sheet(m ? `แก้ข้อมูลของ ${esc(m.name)}` : 'เพิ่มคน', `<form class="form" data-submit="rmMate" data-k="${esc(m?.key || '')}"><label class="fld"><span>ชื่อ</span><input name="name" required maxlength="24" value="${esc(m?.name || '')}" placeholder="เช่น จูน"></label>
  ${m?.me ? '' : `<fieldset><legend>เป็นอะไรกับเรา</legend><div class="radios four">${Object.entries(REL).map(([k, l]) => `<label><input type="radio" name="rel" value="${k}" ${(m?.rel || 'friend') === k ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>`}
  ${m ? '' : `<fieldset><legend>เพศ</legend><div class="radios two sexes">${Object.entries(SEX).map(([k, l], i) => `<label><input type="radio" name="sp" value="${k}" ${i ? '' : 'checked'}><span><img src="${Pixel.charUrl({ sp: k })}" alt="">${l}</span></label>`).join('')}</div></fieldset>`}
  <div class="sheet-foot">${m && !m.me ? btn('ลบคนนี้', 'rmDel', { icon: 'trash', kind: 'ghost', data: { k: m.key } }) : ''}${btn(m ? 'บันทึก' : 'เพิ่มแล้วแต่งตัว', '', { type: 'submit', icon: m ? 'check' : 'plus' })}</div></form>`);
SUBMIT.rmMate = f => {
  const d = formData(f), v = d.name.trim(), m = crewAll().find(x => x.key === f.dataset.k); if (!v) return;
  if (crewAll().some(x => x.name === v && x.key !== m?.key)) return toast(`มีคนชื่อ ${v} แล้ว ลองใช้ชื่ออื่น`, 'bad');
  const rel = Object.hasOwn(REL, d.rel) ? d.rel : 'friend';
  if (!m) { room.who = newMate(v, rel, { sp: d.sp === 'i2' ? 'i2' : 'i7' }).id; room.tab = 'top'; }
  else { if (v !== m.name) renameAll(m.name, v, m.me); if (m.me) S.user.name = v; else Object.assign(crewRec(m), { name: v, rel }); }
  save(); closeSheet(); if (m) render(true); else go('#/dress'); toast(m ? 'บันทึกแล้ว' : `เพิ่ม ${v} แล้ว เลือกชุดได้เลย`);
};
/** ออกจากห้องทั้งที่ยังไม่บันทึก เตือนและให้บันทึกได้ทันที */
addEventListener('hashchange', e => {
  if (!S || !/#\/dress/.test(e.oldURL) || /#\/dress/.test(e.newURL)) return;
  const l = crewAll().filter(unsaved); if (l.length) toast(`ของ ${l.map(m => m.name).join(', ')} ยังไม่ได้บันทึก`, 'ok', () => { l.forEach(saveLook); render(true); toast('บันทึกแล้ว'); }, 'บันทึก');
});
/** ฉากแยกตามประเภท ใช้ร่วมกับหน้าแต่งฉากของทริป */
const BG_CATS = [
  ['คาเฟ่', 'pastelcafe coffeebar bakery cafefront cafebar tea reading bluecafe purplecafe'],
  ['ร้านอาหาร', 'sushibar mala shabu yakiniku nightterrace citydinner umbrella'],
  ['เที่ยวเล่น', 'funfair zoo concert marathon flight train'],
  ['ธรรมชาติ', 'palmbeach riverpark mountain flowerarch bench seaside beach camp woodcabin windmill sunflowers viewpoint autumn lakedeck greenhouse waterfall hydrangea citypark sakurabridge'],
  ['เมือง', 'sunset dusk rooftop street nightcity bluedusk snowtown mall arcade megamall school airport'],
  ['แลนด์มาร์ก', 'palace temple fuji pagoda gate europe wat bangkok longtail elephant ruins'],
  ['ในบ้าน', 'living bedroom loft myroom'],
].map(([l, ks]) => [l, ks.split(' ')]);
let bgCat = 0; // 0 = ทั้งหมด
const bgList = () => Pixel.PICK().filter(([k]) => !bgCat || BG_CATS[bgCat - 1][1].includes(k));
const bgCats = act => `<div class="chips bgcats" role="group" aria-label="ประเภทฉาก">${['ทั้งหมด', ...BG_CATS.map(c => c[0])].map((l, i) => chip(l, i === bgCat, act, { n: i })).join('')}</div>`;
const roomBgs = () => { $('#rm-b').innerHTML = bgList().filter(([, s]) => !s.seats).sort(([a], [b]) => isOpenScene(b) - isOpenScene(a)).map(([k, s]) => { const o = isOpenScene(k); return `<button type="button" data-act="rmBg" data-k="${k}" aria-pressed="${bgOf(roomMe()) === k}" class="${o ? '' : 'locked'}"><img src="${Pixel.scene(k)}" alt=""><span>${s.th}</span>${o ? '' : `<em><img src="${SPR.g12}" alt="ใช้หัวใจ">${COST}</em>`}</button>`; }).join(''); };
Object.assign(ACT, {
  rmWho(el) { room.who = el.dataset.k; roomDress(); roomBgs(); $('#rm-w [aria-pressed=true]').focus({ preventScroll: true }); },
  rmCat(el) { bgCat = +el.dataset.n; $$('[data-act=rmCat]').forEach(b => b.setAttribute('aria-pressed', b === el)); roomBgs(); $('#rm-b').scrollTop = 0; },
  rmRandom() { wear(randomLook(lookOf(roomMe()))); roomDress(); },
  rmClear() { wear(bare(lookOf(roomMe()))); roomDress(); toast('ล้างชุดกับของแต่งแล้ว กดยกเลิกได้ถ้าไม่เอา'); },
  rmAdd() { mateSheet(); },
  rmPick(el) {
    const k = el.dataset.k, on = roomIn().map(m => m.key);
    if (k === roomMe().key) return toast('คนที่กำลังแต่งอยู่ในรูปเสมอ แตะชื่อด้านบนเพื่อสลับคน');
    if (!on.includes(k) && on.length >= 4) return toast('ในรูปใส่ได้ 4 คน เอาคนอื่นออกก่อน');
    room.pick = on.includes(k) ? on.filter(x => x !== k) : [...on, k]; roomBar(); roomDraw(); $(`#rm-p [data-k="${k}"]`).focus({ preventScroll: true });
  },
  rmEdit() { mateSheet(roomMe()); },
  rmSave() { const m = roomMe(); saveLook(m); roomBar(); toast(m.me ? 'บันทึกเป็นตัวหลักของฉันแล้ว' : `บันทึกตัวของ ${m.name} แล้ว`); },
  rmUndo() { const k = roomMe().key; delete S.draft?.[k]; delete S.bgTry?.[k]; save(); roomDress(); roomBgs(); },
  rmDel(el) {
    const m = crewAll().find(x => x.key === el.dataset.k), was = JSON.stringify([S.crew || [], S.gone || [], S.draft || {}, S.bgTry || {}]);
    S.crew = (S.crew || []).filter(x => x.id !== m.key); S.gone = [...(S.gone || []), m.name]; delete S.draft?.[m.key]; delete S.bgTry?.[m.key]; room.who = 'me'; save(); closeSheet(); render(true);
    toast(`ลบ ${m.name} ออกจากรายชื่อแล้ว`, 'ok', () => { [S.crew, S.gone, S.draft, S.bgTry] = JSON.parse(was); room.who = m.key; save(); render(true); });
  },
  rmBg(el) {
    const k = el.dataset.k, g = G();
    if (!isOpenScene(k)) {
      if (g.hearts < COST) return void sheet('ฉากนี้ยังล็อกอยู่', `<p>ใช้หัวใจ ${COST} ดวง ตอนนี้มี ${g.hearts} ดวง เล่นเกมเก็บเพิ่มได้</p><div class="sheet-foot">${btn('ไว้ก่อน', 'closeSheet', { kind: 'ghost' })}${link('ไปเล่นเกม', '#/play/catch')}</div>`);
      g.hearts -= COST; g.open.push(k); save(); $('#main .purse').outerHTML = purse(); toast(`ปลดล็อกฉาก${Pixel.SCENES[k].th}แล้ว`);
    }
    const m = roomMe(); S.bgTry ||= {};
    if (k === bgOf({ ...m, key: '' })) delete S.bgTry[m.key]; else S.bgTry[m.key] = k;
    save(); roomBar(); roomBgs(); roomDraw(); $(`#rm-b [data-k="${k}"]`)?.focus({ preventScroll: true });
  },
  rmShot() { // ถามชื่อก่อน จะใส่หรือเว้นว่างก็ได้
    sheet('เก็บรูปลุคนี้', `<form class="form pview" data-submit="rmSave"><img src="${$('#rm-s').src}" alt="ตัวอย่างรูป"><label class="fld"><span>ชื่อรูป (ไม่ใส่ก็ได้)</span><input name="cap" maxlength="60" placeholder="เช่น ลุคไปคาเฟ่"></label>${btn('เก็บเข้าอัลบั้ม', '', { type: 'submit', icon: 'check' })}<div class="acts">${btn('บันทึกลงเครื่อง', 'lookSave', { icon: 'download', kind: 'soft' })}${btn('แชร์', 'lookShare', { icon: 'share', kind: 'soft' })}</div></form>`);
  },
});

/** รูปจากห้องแต่งตัวเก็บรวมในอัลบั้ม "แต่งตัว" ที่สร้างให้เอง */
/** รูปลุคในกรอบชมพู มีชื่อรูปถ้าพิมพ์ไว้ */
async function lookCard(cap) {
  const im = await loadImg($('#rm-s').src), c = newCanvas(640, cap ? 520 : 446), g = c.getContext('2d');
  g.fillStyle = '#F4C8D2'; g.fillRect(0, 0, c.width, c.height); pxBox(g, 32, 32, 576, 382, '#FFFCF8'); cover(g, im, 32, 32, 576, 382);
  if (cap) { await fontsReady(cap); g.fillStyle = INK; g.textAlign = 'center'; g.font = `600 34px ${HAND}`; g.fillText(cap, 320, 476, 560); }
  return c;
}
const lookOut = async (el, send) => { try { const cap = formData(el.closest('form')).cap.trim(); await send(await pngFile(await lookCard(cap), 'little-trip-look.png')); } catch { toast('ทำรูปไม่ได้ ลองอีกครั้ง', 'bad'); } };
ACT.lookSave = el => lookOut(el, downloadFile);
ACT.lookShare = el => lookOut(el, shareFile);
SUBMIT.rmSave = async f => {
  const b = $('.btn', f); if (b.disabled) return; b.disabled = true;
  try {
    const cap = formData(f).cap.trim(), c = await lookCard(cap);
    const id = uid(); await Pics.put(id, await new Promise(r => c.toBlob(r, 'image/jpeg', .9)));
    let a = album('looks'); const made = !a; if (made) albums().push(a = { id: 'looks', name: 'แต่งตัว', trip: '', pics: [] });
    a.pics.push({ id, cap, at: Date.now() });
    if (!save()) { a.pics.pop(); if (made) albums().pop(); return; }
    closeSheet(); toast('เก็บเข้าอัลบั้ม "' + a.name + '" แล้ว');
  } catch { toast('เก็บรูปไม่ได้ ลองอีกครั้ง', 'bad'); } finally { b.disabled = false; }
};
