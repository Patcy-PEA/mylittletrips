/* ห้องแต่งตัว: เสื้อผ้าทุกชิ้นใช้ได้ฟรี ฉากบางฉากปลดล็อกด้วยหัวใจจากเกม */
const COST = 15, FREE = [...Object.keys(Pixel.SCENES).filter(k => Pixel.SCENES[k].room), 'wat', 'bangkok', 'longtail', 'elephant', 'ruins', 'cafe', 'palace', 'sea', 'city', 'fuji', 'palm'];
const G = () => S.game ||= { hearts: 0, open: [], best: {} };
const isOpenScene = k => FREE.includes(k) || G().open.includes(k);
const purse = () => `<span class="purse" aria-label="หัวใจ ${G().hearts} ดวง"><img src="${SPR.g12}" alt=""><b>${G().hearts}</b></span>`;

const DTAB = { top: 'เสื้อ', hairc: 'สีผม', eyec: 'สีตา', dress: 'เดรส', thai: 'ชุดไทย', bot: 'ท่อนล่าง', shoe: 'รองเท้า', hat: 'หัว', eye: 'แว่น', neck: 'คอ', hold: 'ของในมือ', pet: 'สัตว์เลี้ยง', petw: 'ชุดน้อง', peta: 'ของแต่งน้อง', sp: 'ตัวละคร', look: 'ลุคสำเร็จ' };
/** เปลี่ยนเป็นตัวที่ใส่เสื้อผ้าแยกชิ้นได้ */
/** ชุดสุ่มจากของทุกหมวด */
const randomLook = cfg => {
  const r = a => a[Math.random() * a.length | 0], c = { ...toDoll(Pixel.clean(cfg)) };
  for (const k in Pixel.CLOTH) c[k] = r(Object.keys(Pixel.CLOTH[k]));
  for (const k in Pixel.WEAR) if (!k.startsWith('pet')) c[k] = Math.random() > .45 ? r(Object.keys(Pixel.WEAR[k])) : 'none';
  return Pixel.clean(c);
};
const toDoll = c => Pixel.isDoll(c) ? c : { ...c, sp: Pixel.persona(c) === 'b' ? 'i2' : 'i7' };
function dresser(el, cfg, changed) {
  let c = Pixel.clean(cfg), tab = 'top';
  el.innerHTML = '<div class="dress"><div class="dress-p"></div><div><div class="chips scroll dress-t"></div><div class="dress-o"></div><p class="hint dress-n"></p></div></div>';
  const isDress = () => Pixel.DRESS.includes(c.top) || Pixel.OUTFIT.includes(c.top), opts = () => {
    const T = Object.entries(Pixel.CLOTH.top);
    if (tab === 'top') return T.filter(([k]) => !Pixel.DRESS.includes(k) && !Pixel.OUTFIT.includes(k));
    if (tab === 'thai') return T.filter(([k]) => Pixel.OUTFIT.includes(k));
    if (tab === 'dress') return T.filter(([k]) => Pixel.DRESS.includes(k));
    if (tab === 'sp') return Object.entries(Pixel.DOLL);
    if (tab === 'look') return [...Pixel.THAI.g, ...Pixel.THAI.b, ...Pixel.LOOKS.g, ...Pixel.LOOKS.b, ...Pixel.LOOKS.n].map((k, i) => [k, `ลุคที่ ${i + 1}`]);
    return Object.entries(Pixel.CLOTH[tab] || Pixel.WEAR[tab]);
  };
  const key = () => ({ dress: 'top', thai: 'top', look: 'sp' })[tab] || tab;
  const draw = (all = true) => {
    $('.dress-p', el).innerHTML = `<img src="${Pixel.charUrl(c)}" alt="ตัวละครตอนนี้">${c.pet !== 'none' ? `<img class="pet" src="${Pixel.petUrl(c)}" alt="${Pixel.WEAR.pet[c.pet]}">` : ''}`;
    if (all) {
      $('.dress-t', el).innerHTML = Object.entries(DTAB).map(([k, l]) => `<button type="button" class="chip" data-t="${k}" aria-pressed="${k === tab}">${l}</button>`).join('');
      $('.dress-o', el).innerHTML = opts().map(([k, l]) => `<button type="button" data-v="${k}" aria-label="${l}" title="${l}">${k === 'none' ? ic('x', 26) : tab === 'hairc' || tab === 'eyec' ? `<i class="dye" style="--c:${Pixel.TINT[k]}"></i>` : `<img src="${tab === 'sp' ? Pixel.charUrl({ sp: k }) : SPR[k]}" alt="">`}</button>`).join('');
    }
    $$('[data-v]', el).forEach(b => b.setAttribute('aria-pressed', c[key()] === b.dataset.v));
    $('.dress-n', el).textContent = tab === 'hat' && Pixel.hatted(c) ? 'ลุคนี้มีหมวกในตัวแล้ว เลือกเสื้อผ้าแยกชิ้นก่อน แล้วจะเปลี่ยนหมวกได้' : tab === 'bot' && isDress() ? 'ตอนนี้ใส่ชุดเต็มตัวอยู่ เลือกท่อนล่างแล้วจะเปลี่ยนเป็นเสื้อให้' : (tab === 'petw' || tab === 'peta') ? 'ใส่ได้กับเฟรนช์บูลด็อกขาวและแมวขาวน้อย เลือกชุดแล้วน้องจะมาเอง' : '';
  };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.t) { const x = $('.dress-t', el).scrollLeft; tab = b.dataset.t; draw(); $('.dress-t', el).scrollLeft = x; return $(`[data-t="${tab}"]`, el).focus({ preventScroll: true }); }
    const v = b.dataset.v;
    if (tab === 'look' || tab === 'sp') c = { ...c, sp: v };
    else if ((tab === 'petw' || tab === 'peta') && v !== 'none') c = { ...c, [tab]: v, pet: Pixel.PET_DOLL[c.pet] ? c.pet : tab === 'petw' && +v.slice(1) >= 40 ? 'n35' : 'n2' };
    else { if (Pixel.CLOTH[key()] || tab === 'neck') c = toDoll(c); c = { ...c, [key()]: v }; if (tab === 'bot' && isDress()) c.top = 'i16'; }
    c = Pixel.clean(c); draw(false); changed(c);
  };
  draw();
}

let room = { who: 0, bg: 'cafefront', all: false };
/** ทุกคนในทุกทริป คนชื่อซ้ำกันนับเป็นคนเดียว ตัวเราอยู่แรก */
const crewAll = () => [{ name: S.user.name, char: S.user.char, me: true }, ...new Map(S.trips.flatMap(t => t.members).filter(m => m.role !== 'owner').map(m => [m.name, m])).values()];
VIEWS.dress = (_, q) => {
  const crew = crewAll(); if (q.who) room.who = Math.max(0, crew.findIndex(m => m.name === q.who)); room.who = Math.min(room.who, crew.length - 1);
  return { title: 'ห้องแต่งตัว', back: '#/play', html: `<div class="studio room"><div class="room-l"><div class="stagebox"><span class="live" id="rm-l"><img class="scene" id="rm-s" alt="ตัวละครในชุดที่เลือก"></span></div>
    <div class="acts">${btn('ถ่ายรูปเก็บ', 'rmShot', { icon: 'camera' })}${btn('สุ่มชุด', 'rmRandom', { icon: 'reset', kind: 'soft' })}<label class="chip"><input class="vh" type="checkbox" id="rm-all" ${room.all ? 'checked' : ''}>${ic('users', 18)}ถ่ายกับเพื่อน</label></div></div>
    <div class="tools"><div class="split"><h1>ห้องแต่งตัว</h1>${purse()}</div>
    <div class="chips scroll whos">${crew.map((m, i) => chip(esc(m.name), i === room.who, 'rmWho', { i }, `<img src="${Pixel.faceUrl(m.char)}" alt="">`)).join('')}</div>
    <div id="rm-d"></div><h3>ฉาก</h3><div class="bgs" id="rm-b"></div><p class="hint">ชุดที่เลือกจะไปโผล่ในทุกทริปของคนนี้</p></div></div>`,
    mount() { roomDress(); roomBgs(); $('#rm-all').onchange = e => { room.all = e.target.checked; roomDraw(); }; } };
};
const roomCast = () => { const c = crewAll(), me = c[room.who]; return room.all ? [me, ...c.filter(m => m !== me)].slice(0, 4).map(m => m.char) : [me.char]; };
const roomDraw = () => { relive($('#rm-l'), room.bg, roomCast()); };
function wear(c) {
  const m = crewAll()[room.who]; if (m.me) S.user.char = c;
  S.trips.forEach(t => t.members.forEach(x => { if (m.me ? x.role === 'owner' : x.role !== 'owner' && x.name === m.name) x.char = c; }));
  save(); chrome(); const f = $$('.whos img')[room.who]; if (f) f.src = Pixel.faceUrl(c); roomDraw();
}
const roomDress = () => { dresser($('#rm-d'), crewAll()[room.who].char, wear); roomDraw(); };
const roomBgs = () => { $('#rm-b').innerHTML = Pixel.PICK().filter(([, s]) => !s.seats).sort(([a], [b]) => isOpenScene(b) - isOpenScene(a)).map(([k, s]) => { const o = isOpenScene(k); return `<button type="button" data-act="rmBg" data-k="${k}" aria-pressed="${room.bg === k}" class="${o ? '' : 'locked'}"><img src="${Pixel.scene(k)}" alt=""><span>${s.th}</span>${o ? '' : `<em><img src="${SPR.g12}" alt="ใช้หัวใจ">${COST}</em>`}</button>`; }).join(''); };
Object.assign(ACT, {
  rmWho(el) { room.who = +el.dataset.i; $$('.whos .chip').forEach(c => c.setAttribute('aria-pressed', c === el)); roomDress(); },
  rmRandom() { wear(randomLook(crewAll()[room.who].char)); roomDress(); },
  rmBg(el) {
    const k = el.dataset.k, g = G();
    if (!isOpenScene(k)) {
      if (g.hearts < COST) return void sheet('ฉากนี้ยังล็อกอยู่', `<p>ใช้หัวใจ ${COST} ดวง ตอนนี้มี ${g.hearts} ดวง เล่นเกมเก็บเพิ่มได้</p><div class="sheet-foot">${btn('ไว้ก่อน', 'closeSheet', { kind: 'ghost' })}${link('ไปเล่นเกม', '#/play/catch')}</div>`);
      g.hearts -= COST; g.open.push(k); save(); $('.room .purse').outerHTML = purse(); toast(`ปลดล็อกฉาก${Pixel.SCENES[k].th}แล้ว`);
    }
    room.bg = k; roomBgs(); roomDraw(); $(`#rm-b [data-k="${k}"]`)?.focus({ preventScroll: true });
  },
  async rmShot() {
    const im = await loadImg($('#rm-s').src), c = newCanvas(640, 520), g = c.getContext('2d'), cap = room.all ? 'ลุคของแก๊งเรา' : `ลุควันนี้ของ${crewAll()[room.who].name}`;
    await fontsReady(cap); g.fillStyle = '#F4C8D2'; g.fillRect(0, 0, 640, 520); pxBox(g, 32, 32, 576, 382, '#FFFCF8'); cover(g, im, 32, 32, 576, 382);
    g.fillStyle = INK; g.textAlign = 'center'; g.font = `600 34px ${HAND}`; g.fillText(cap, 320, 476, 560);
    S.polas.unshift({ id: uid(), url: c.toDataURL('image/jpeg', .88), cap, date: today(), place: '' });
    if (!save()) return void S.polas.shift();
    toast('ถ่ายแล้ว เก็บไว้ในโพลารอยด์');
  },
});
