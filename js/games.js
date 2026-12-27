/* มุมเล่น: รับของอร่อย และจับคู่ของเที่ยว (เรียงของเที่ยวอยู่ใน crush.js) */
const best = k => k === 'tap' ? (tapStars().filter(Boolean).length ? `ผ่านแล้ว ${tapStars().filter(Boolean).length} ด่าน` : 'ยังไม่เคยเล่น') : k === 'crush' ? (G().lv > 1 ? `ผ่านแล้ว ${G().lv - 1} ด่าน` : 'ยังไม่เคยเล่น') : G().best[k] ? `สถิติ ${G().best[k]} ${k === 'catch' ? 'คะแนน' : 'ตา'}` : 'ยังไม่เคยเล่น';
/** รูปปกของแต่ละเกม จัดของให้เห็นว่าเกมเล่นอะไร [รูป, ซ้าย%, บน%, กว้าง%, คลาส] */
/** ตัวฉันในห้องที่เลือกไว้ พร้อมชุดที่กำลังลอง (การ์ดห้องแต่งตัวและโปรไฟล์ใช้ร่วมกัน) */
function myRoom() {
  const me = { key: 'me', me: true, char: S.user.char, bg: S.user.bg };
  return Pixel.scene(bgOf(me), [trying(me) || S.user.char]);
}
function gameArt(kind) {
  const art = (id, x, y, w, cls = '') => `<img class="${cls}" src="${Pixel.propUrl(id, 90)}" style="left:${x}%;top:${y}%;width:${w}%" alt="">`;
  // ตัวละครวาดรวมในฉาก จะได้ยืนบนพื้นและมีเงาเหมือนรูปอื่นในแอป
  const scene = id => ` style="background-image:url(${Pixel.scene(id, [S.user.char])})"`;
  let body = '', bg = '';
  if (kind === 'dress') { bg = ` style="background-image:url(${myRoom()})"`; body = art('t55', 6, 8, 16, 'bob b1') + art('g5', 77, 6, 16, 'bob b2') + art('t66', 5, 56, 16, 'bob b2') + art('g27', 79, 60, 17, 'bob b1'); }
  if (kind === 'tap') body = `<span class="cv-lanes">${LANE_ART.map((id, i) => `<i style="--t:${LANE_COL[i]}"><img class="bob b${i % 2 + 1}" src="${SPR[id]}" alt=""></i>`).join('')}</span>`;
  if (kind === 'crush') {
    const rows = [[2, 0, 1, 3, 4, 2], [0, 1, 1, 1, 5, 3], [3, 4, 2, 5, 0, 1]];
    body = `<span class="cv-grid">${rows.map((r, y) => r.map((k, x) => `<i class="${y === 1 && x > 0 && x < 4 ? 'hit' : ''}" style="--t:${KINDS[k][2]}"><img src="${SPR[KINDS[k][0]]}" alt=""></i>`).join('')).join('')}</span>`;
  }
  if (kind === 'catch') { bg = scene('citypark'); body = art('h16', 12, 12, 14, 'fall') + art('h11', 68, 8, 14, 'fall d1') + art('h26', 78, 46, 14, 'fall d2') + art('h0', 14, 50, 10, 'fall d1') + art('g34', 40, 3, 11, 'fall d2') + art('j58', 54, 4, 17); }
  if (kind === 'match') body = `<span class="cv-cards">${['j3', 0, 'j1', 0, 'j3', 0, 'h0', 0].map(k => k ? `<i class="up${k === 'j3' ? ' hit bob' : ''}"><img src="${SPR[k]}" alt=""></i>` : `<i><img class="bk" src="${SPR.g12}" alt=""></i>`).join('')}</span>`;
  return `<span class="gart cv-${kind}" aria-hidden="true"${bg}>${body}</span>`;
}
const playCards = () => `<div class="ideas four">${[
  ['tap', '#/play/tap', 'กดตามจังหวะ', `5 ด่าน 5 เพลง แตะของกินตามบีต ${best('tap')}`],
  ['crush', '#/play/crush', 'เรียงของเที่ยว', `สลับให้เรียง 3 ชิ้น เก็บให้ครบก่อนตาหมด ${best('crush')}`],
  ['catch', '#/play/catch', 'รับของอร่อย', `วิ่งรับขนม หลบเมฆฝน ${best('catch')}`],
  ['match', '#/play/match', 'จับคู่ของเที่ยว', `เปิดการ์ดหาคู่ที่เหมือนกัน ${best('match')}`],
].map(([k, h, t, d]) => `<a class="idea" href="${h}">${gameArt(k)}<b>${t}</b><span>${d}</span></a>`).join('')}</div>`;
/** ห้องแต่งตัวแยกเป็นกล่องใหญ่ ต่อจากเกม */
const dressBox = () => `<a class="idea dressbox" href="#/dress">${gameArt('dress')}<b>ห้องแต่งตัว</b><span>เสื้อผ้า ทรงผม หมวก กระเป๋า สัตว์เลี้ยง แต่งเสร็จถ่ายรูปเก็บในอัลบั้ม</span></a>`;
VIEWS.play = kind => kind === 'tap' ? tapView() : kind === 'catch' ? catchView() : kind === 'match' ? matchView() : kind === 'crush' ? crushView() : kind ? notFound()
  : { title: 'มุมเล่น', back: '#/profile', html: `<header class="page-h split"><div><h1>มุมเล่นระหว่างรอทริป</h1><p>เก็บหัวใจจากเกมไปปลดล็อกฉากในห้องแต่งตัว</p></div><span class="gtools">${sndBtn()}${purse()}</span></header>${playCards()}${dressBox()}` };
/** จบเกม: เพิ่มหัวใจ จำสถิติ แล้วคืนข้อความสรุป */
function reward(k, n, score, better) {
  const g = G(), old = g.best[k], rec = !old || better(score, old); g.hearts += n; if (rec) g.best[k] = score; save();
  return `<p class="win"><img src="${SPR.g12}" alt="">ได้หัวใจ ${n} ดวง</p><p>${rec ? 'สถิติใหม่ของคุณ' : `สถิติเดิม ${old}`}</p>`;
}

// ---------- เสียง: สร้างสดด้วย WebAudio ไม่ต้องมีไฟล์ ใช้ออฟไลน์ได้ ----------
const TUNES = { tap: [660], pop: [784, 1047], bad: [247, 196], win: [523, 659, 784, 1047], lose: [392, 330, 262] };
let audio;
function sfx(name, up = 0) {
  const A = window.AudioContext || window.webkitAudioContext; if (S.user.mute || !A) return;
  audio ||= new A(); if (audio.state === 'suspended') audio.resume();
  TUNES[name].forEach((hz, i) => {
    const o = audio.createOscillator(), v = audio.createGain(), at = audio.currentTime + i * .08;
    o.type = 'triangle'; o.frequency.value = hz * 1.06 ** up; v.gain.setValueAtTime(.12, at); v.gain.exponentialRampToValueAtTime(.001, at + .14);
    o.connect(v).connect(audio.destination); o.start(at); o.stop(at + .15);
  });
}
const sndBtn = () => iconBtn(S.user.mute ? 'mute' : 'volume', S.user.mute ? 'เปิดเสียง' : 'ปิดเสียง', 'mute', {}, 'line snd');
ACT.mute = el => { S.user.mute = !S.user.mute; save(); el.outerHTML = sndBtn(); $('.snd').focus(); sfx('pop'); };

// ---------- รับของอร่อย ----------
const FOODS = ['h0', 'h4', 'h11', 'h16', 'h26', 'h21', 'h23', 'h25', 'h36', 'h12', 'h14', 'h31', 'g32'];
// [ชื่อ, ความเร็ว, ตัวคูณหัวใจ] ระดับง่ายใช้สถิติเดิม
const CATCH_LV = [['ง่าย', 1, 1], ['กลาง', 1.25, 1.5], ['ยาก', 1.5, 2]], catchKey = i => i ? `catch${i + 1}` : 'catch';
let catchLv = 0;
const lvChips = () => `<div class="chips lv" role="group" aria-label="ระดับความยาก">${CATCH_LV.map(([l], i) => chip(l, i === catchLv, 'catchLv', { n: i })).join('')}</div>`;
ACT.catchLv = el => { catchLv = +el.dataset.n; $$('[data-act=catchLv]').forEach(b => b.setAttribute('aria-pressed', b === el)); };
const catchView = () => ({ title: 'รับของอร่อย', back: '#/play', html: `<div class="game"><header class="split"><h1>รับของอร่อย</h1><span class="gtools">${sndBtn()}${purse()}</span></header>
  <div class="hud"><span>คะแนน <b id="g-s">0</b></span><span id="g-l" role="img"></span><span>เหลือ <b id="g-t">40</b> วิ</span></div>
  <div class="gamebox"><canvas id="g-c" width="720" height="820" tabindex="0" aria-label="พื้นที่เล่นเกม ใช้ลูกศรซ้ายขวาเพื่อเดิน"></canvas><div class="gover" id="g-o"></div></div>
  <p class="hint">ลากนิ้วหรือเมาส์ซ้ายขวา หรือกดลูกศรบนคีย์บอร์ด</p></div>`, mount() { $('#g-o').innerHTML = `<div class="paper-card"><h2>รับขนมให้ทัน</h2><ul class="rules"><li><img src="${SPR.h16}" alt="">ของกิน 1 คะแนน</li><li><img src="${SPR.g34}" alt="">ดาว 5 คะแนน</li><li><img src="${SPR.j58}" alt="">เมฆฝน เสียชีวิต 1 ดวง</li></ul>${lvChips()}${btn('เริ่มเล่น', 'catchGo')}</div>`; } });
ACT.catchGo = () => {
  const [, speed, bonus] = CATCH_LV[catchLv], key = catchKey(catchLv), cv = $('#g-c'), g = cv.getContext('2d'), W = 720, H = 820, floor = 780, bg = new Image(), hero = new Image(); bg.src = Pixel.scene('citypark'); hero.src = Pixel.charUrl(S.user.char);
  let x = W / 2, to = x, dir = 1, items = [], pops = [], score = 0, life = 3, left = 40, spawn = 0, hurt = 0, last = 0, walk = 0; const keys = {};
  const hud = () => { $('#g-s').textContent = score; $('#g-t').textContent = Math.max(0, Math.ceil(left)); const l = $('#g-l'); if (l.dataset.n !== String(life)) { l.dataset.n = life; l.setAttribute('aria-label', `เหลือชีวิต ${life}`); l.innerHTML = [0, 1, 2].map(i => `<img src="${SPR[i < life ? 'g12' : 'g13']}" alt="">`).join(''); } };
  const aim = e => { const r = cv.getBoundingClientRect(); to = clamp((e.clientX - r.left) / r.width * W, 60, W - 60); };
  $('#g-o').hidden = true; cv.focus({ preventScroll: true });
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); aim(e); }; cv.onpointermove = aim;
  cv.onkeydown = cv.onkeyup = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { keys[e.key] = e.type === 'keydown'; e.preventDefault(); } }; cv.onblur = () => { keys.ArrowLeft = keys.ArrowRight = false; };
  const draw = (id, px, py, s) => { const im = Pixel.IM[id], k = s / Math.max(im.width, im.height); g.drawImage(im, px - im.width * k / 2, py - im.height * k / 2, im.width * k, im.height * k); };
  const step = now => {
    if (!cv.isConnected) return;
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; left -= dt; spawn -= dt; hurt -= dt;
    const hard = 1 - left / 40;
    if (keys.ArrowLeft || keys.ArrowRight) to = clamp(x + (keys.ArrowRight ? 90 : -90), 60, W - 60);
    const d = clamp(to - x, -900 * dt, 900 * dt); x += d; if (Math.abs(d) > .6) { dir = Math.sign(d); walk += dt; } else walk = 0;
    if (spawn <= 0) { const r = Math.random(), bad = r < .2 + hard * .14 + (speed - 1) * .2, star = !bad && r > .94; items.push({ id: bad ? 'j58' : star ? 'g34' : FOODS[Math.random() * FOODS.length | 0], bad, pts: star ? 5 : 1, x: 60 + Math.random() * (W - 120), y: -50, v: (250 + hard * 260 + Math.random() * 90) * speed, a: Math.random() * 6 }); spawn = (.72 - hard * .36) / speed; }
    items = items.filter(i => {
      i.y += i.v * dt; i.a += dt * 3;
      if (i.y > floor - 215 && i.y < floor - 40 && Math.abs(i.x - x) < (i.bad ? 62 : 88)) {
        sfx(i.bad ? 'bad' : 'pop'); if (!i.bad) { score += i.pts; pops.push({ x: i.x, y: i.y, t: .7, s: `+${i.pts}` }); }
        else if (hurt <= 0) { life--; hurt = 1; pops.push({ x: i.x, y: i.y, t: .7, s: 'เปียก!' }); }
        return false;
      }
      return i.y < floor;
    });
    if (bg.complete) g.drawImage(bg, 210, 0, 474, 540, 0, 0, W, H);
    g.fillStyle = 'rgba(255,248,240,.42)'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(64,48,58,.2)'; g.fillRect(x - 60, floor - 8, 120, 16);
    const h = 270, w = h * hero.width / (hero.height || 1);
    if (hero.complete && !(hurt > 0 && (hurt * 10 | 0) % 2)) { g.save(); g.translate(x, floor - (walk && (walk * 9 | 0) % 2 ? 12 : 0)); if (walk) g.rotate(dir * .06); g.drawImage(hero, -w / 2, -h, w, h); g.restore(); }
    items.forEach(i => draw(i.id, i.x + Math.sin(i.a) * 7, i.y, i.bad ? 100 : 78));
    g.font = `600 40px ${HAND}`; g.textAlign = 'center'; g.lineWidth = 9; g.lineJoin = 'round';
    pops = pops.filter(p => { p.t -= dt; p.y -= 70 * dt; g.strokeStyle = '#FFFCF8'; g.fillStyle = '#A5566B'; g.strokeText(p.s, p.x, p.y); g.fillText(p.s, p.x, p.y); return p.t > 0; });
    hud(); if (left > 0 && life > 0) return requestAnimationFrame(step);
    cv.onpointermove = cv.onpointerdown = null; sfx(life ? 'win' : 'lose');
    $('#g-o').innerHTML = `<div class="paper-card"><img class="endchar" src="${Pixel.charUrl(S.user.char)}" alt=""><h2>${life ? 'อิ่มแล้ว' : 'เปียกหมดแล้ว'} ได้ ${score} คะแนน</h2>${score ? reward(key, Math.ceil(score / 4 * bonus), score, (a, b) => a > b) : '<p>รอบหน้าลองยืนกลางจอ จะไปทันทั้งสองฝั่ง</p>'}${lvChips()}<div class="acts">${btn('เล่นอีกรอบ', 'catchGo')}${link('ไปแต่งตัว', '#/dress', { kind: 'soft' })}</div></div>`;
    $('#g-o').hidden = false; $('.game .purse').outerHTML = purse(); $('#g-o .btn').focus({ preventScroll: true });
  };
  hud(); requestAnimationFrame(step);
};

// ---------- จับคู่ ----------
let MT;
const MATCH = { j3: 'เครื่องบิน', j5: 'เฮลิคอปเตอร์', j1: 'บอลลูน', j8: 'รถไฟความเร็วสูง', j11: 'รถบัสชมพู', j14: 'แท็กซี่', j15: 'จักรยาน', j16: 'สกูตเตอร์', j17: 'เรือสำราญ', j19: 'เรือใบ', j24: 'รถบ้าน', j27: 'กระเป๋าเดินทาง', j32: 'แผนที่', j33: 'เข็มทิศ', j64: 'รุ้ง', j46: 'ซากุระ', h0: 'ชานมไข่มุก', h26: 'ครัวซองต์', c10: 'แมวขาว', c11: 'ชิบะ' };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const matchView = () => ({ title: 'จับคู่ของเที่ยว', back: '#/play', html: `<div class="game"><header class="split"><h1>จับคู่ของเที่ยว</h1><span class="gtools">${sndBtn()}${purse()}</span></header><div class="split"><div class="chips">${[6, 8, 10, 12].map(n => chip(`${n} คู่`, n === 6, 'matchSize', { n })).join('')}</div><p>เปิดไป <b id="m-n">0</b> ตา</p></div><div id="m-b" class="match"></div><div id="m-e" aria-live="polite"></div></div>`, mount: () => matchNew(6) });
function matchNew(n) {
  const ids = shuffle(Object.keys(MATCH)).slice(0, n); MT = { n, cards: shuffle([...ids, ...ids]), up: [], done: 0, moves: 0 };
  $('#m-b').innerHTML = MT.cards.map((id, i) => `<button type="button" class="mc" data-act="flip" data-i="${i}" aria-label="การ์ดใบที่ ${i + 1} ยังคว่ำอยู่"><img class="bk" src="${SPR.g12}" alt=""><img class="ft" src="${SPR[id]}" alt=""></button>`).join(''); $('#m-n').textContent = 0; $('#m-e').innerHTML = '';
}
const turn = (el, on) => { const i = +el.dataset.i; el.classList.toggle('up', on); el.setAttribute('aria-label', on ? MATCH[MT.cards[i]] : `การ์ดใบที่ ${i + 1} ยังคว่ำอยู่`); };
Object.assign(ACT, {
  matchSize(el) { $$('[data-act=matchSize]').forEach(b => b.setAttribute('aria-pressed', b === el)); matchNew(+el.dataset.n); },
  matchAgain() { matchNew(MT.n); },
  flip(el) {
    const m = MT; if (el.classList.contains('up') || m.up.length > 1) return;
    turn(el, true); sfx('tap'); m.up.push(el); if (m.up.length < 2) return;
    $('#m-n').textContent = ++m.moves; const [a, b] = m.up;
    if (m.cards[a.dataset.i] !== m.cards[b.dataset.i]) return void setTimeout(() => { if (m !== MT || !a.isConnected) return; turn(a, false); turn(b, false); m.up = []; }, 850);
    a.classList.add('ok'); b.classList.add('ok'); m.up = []; if (++m.done < m.n) return void sfx('pop');
    sfx('win');
    $('#m-e').innerHTML = `<div class="paper-card"><img class="endchar" src="${Pixel.charUrl(S.user.char)}" alt=""><h2>ครบทุกคู่ใน ${m.moves} ตา</h2>${reward(m.n === 6 ? 'match' : `match${m.n}`, Math.max(4, m.n * 3 - m.moves), m.moves, (x, y) => x < y)}<div class="acts">${btn('เล่นอีกรอบ', 'matchAgain')}${link('ไปแต่งตัว', '#/dress', { kind: 'soft' })}</div></div>`;
    $('.game .purse').outerHTML = purse(); $('#m-e').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  },
});
