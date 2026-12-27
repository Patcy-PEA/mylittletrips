/* กดตามจังหวะ: 3 เลน 5 ด่าน เพลงแต่งเองทั้งหมด สังเคราะห์สดด้วย WebAudio (ไม่มีไฟล์เสียง เล่นออฟไลน์ได้) */
const PENTA = [0, 2, 4, 7, 9], MAJOR = [0, 2, 4, 5, 7, 9, 11];
// mel: ห้องละ 8 ช่อง (เขบ็ต) ตัวเลข = ลำดับเสียงในบันไดเสียง จุด = หยุด · chords: เสียงเบสของแต่ละห้อง (ครึ่งเสียง) ติดลบ = คอร์ดไมเนอร์
const SONGS = [
  { name: 'ตลาดนัดหรรษา', tag: 'ไทยป๊อป', bpm: 96, key: 72, scale: PENTA, gap: 2, fall: 2, tint: '#FBE7EB', chords: [0, 0, 5, 7],
    mel: ['0.2.3.2.', '4.3.2...', '2.3.5.3.', '4...3.2.', '5.5.4.3.', '2.3.4...', '3.2.0.2.', '0...0...'] },
  { name: 'สามช่าสาดใจ', tag: 'ไทยมันส์ๆ', bpm: 110, key: 74, scale: PENTA, gap: 2, fall: 1.8, tint: '#DCEFF5', chords: [0, 5, 7, 0],
    mel: ['5.53.4.5', '6.5.3...', '4.42.3.4', '5.4.2...', '3.35.6.7', '6.5.3.5.', '4.3.2.3.', '5...5.5.'] },
  { name: 'Road Trip Sunshine', tag: 'Eng pop', bpm: 116, key: 72, scale: MAJOR, gap: 1, fall: 1.75, tint: '#FFF0C9', chords: [0, 7, -9, 5],
    mel: ['4.42..4.', '4.45.4..', '5.54..2.', '3.32.1..', '4.42..4.', '6.67.6..', '5.54.32.', '3.2.1...'] },
  { name: 'Seoul Sparkle', tag: 'K-pop', bpm: 122, key: 69, scale: MAJOR, gap: 1, fall: 1.6, tint: '#E9E4F7', chords: [-9, 5, 0, 7],
    mel: ['5.5.7754', '3..34.5.', '2.2.4421', '1..12...', '5.5.7789', '8..75.3.', '4.4.6654', '4...44..'] },
  { name: 'Night Market Disco', tag: 'ด่านเดือด', bpm: 132, key: 71, scale: MAJOR, gap: 1, fall: 1.4, tint: '#F9D3CB', chords: [-9, -2, 5, 0], two: true,
    mel: ['77.754.5', '7.9.7.54', '88.865.6', '8.a.8.65', '99.987.5', '4.5.7.9.', 'a.9875.4', '7.7.77..'] },
];
const LANE_ART = ['h16', 'g12', 'g34'], LANE_COL = ['#F4C8D2', '#F8E5A6', '#C9C6E3'], LEAD_IN = 2.4, HIT_Y = 690;
let tapLv = 0, TAP = null;
const tapStars = () => G().tap ||= [], tapOpen = i => !i || tapStars()[i - 1] > 0;

/** โน้ตทั้งเพลง: เล่นทำนอง 3 รอบ โน้ตที่ต้องกดเว้นระยะตามความยากของด่าน */
function tapChart(song) {
  const e = 30 / song.bpm, bars = [...song.mel, ...song.mel, ...song.mel.slice(4)], play = [], notes = [];
  const hz = (semi, oct = 0) => 440 * 2 ** ((song.key + semi - 69) / 12 + oct);
  let lane = 1, prev = 0, last = -9, same = 0;
  bars.forEach((bar, b) => {
    const at = LEAD_IN + b * 8 * e, c = song.chords[b % 4], root = Math.abs(c), third = c < 0 ? 3 : 4;
    for (let i = 0; i < 8; i++) {
      const t = at + i * e, ch = bar[i];
      if (i % 2 === 0) play.push({ t, k: 'kick' }); else play.push({ t, k: 'hat' });
      if (i === 2 || i === 6) play.push({ t, k: 'snare' });
      if (i % 2 === 0) play.push({ t, k: 'bass', hz: hz(root + (i === 6 ? 7 : 0), -2), len: e * 1.6 });
      if (i === 3 || i === 7) [0, third, 7].forEach(n => play.push({ t, k: 'pluck', hz: hz(root + n, -1), len: e }));
      if (ch === '.') continue;
      const d = parseInt(ch, 36), semi = 12 * Math.floor(d / song.scale.length) + song.scale[d % song.scale.length];
      play.push({ t, k: 'lead', hz: hz(semi), len: e * (bar[i + 1] === '.' ? 1.8 : .9) });
      if (b * 8 + i - last < song.gap) continue;
      lane = clamp(lane + Math.sign(d - prev), 0, 2); same = notes.length && notes.at(-1).lane === lane ? same + 1 : 0;
      if (same > 1) { lane = (lane + 1 + (i % 2)) % 3; same = 0; }
      prev = d; last = b * 8 + i; notes.push({ t, lane });
      if (song.two && i === 0 && b % 2) notes.push({ t, lane: (lane + 2) % 3 });
    }
  });
  return { play: play.sort((a, b) => a.t - b.t), notes, end: LEAD_IN + bars.length * 8 * e + 1 };
}
function tapSound(ev, wait) {
  const A = window.AudioContext || window.webkitAudioContext; if (S.user.mute || !A) return;
  audio ||= new A(); if (audio.state === 'suspended') audio.resume();
  const at = audio.currentTime + Math.max(0, wait), v = audio.createGain(), o = audio.createOscillator();
  const [type, vol, len] = { kick: ['sine', .22, .12], snare: ['square', .025, .06], hat: ['square', .008, .03], bass: ['triangle', .13, ev.len], pluck: ['triangle', .035, ev.len], lead: ['square', .05, ev.len] }[ev.k];
  o.type = type; o.frequency.setValueAtTime(ev.hz || { kick: 140, snare: 210, hat: 5200 }[ev.k], at); if (ev.k === 'kick') o.frequency.exponentialRampToValueAtTime(48, at + len);
  v.gain.setValueAtTime(vol, at); v.gain.exponentialRampToValueAtTime(.001, at + len);
  o.connect(v).connect(audio.destination); o.start(at); o.stop(at + len + .02);
}

const tapStages = () => `<div class="stages" role="group" aria-label="เลือกด่าน">${SONGS.map((s, i) => `<button type="button" class="stg" data-act="tapLv" data-n="${i}" aria-pressed="${i === tapLv}"${tapOpen(i) ? '' : ' aria-disabled="true"'}><b>${i + 1}. ${s.name}</b><small>${tapOpen(i) ? `${s.tag} <span aria-label="${tapStars()[i] || 0} ดาว">${[0, 1, 2].map(n => n < (tapStars()[i] || 0) ? '★' : '☆').join('')}</span>` : 'ผ่านด่านก่อนหน้าเพื่อเปิด'}</small></button>`).join('')}</div>`;
const tapStart = () => `<div class="paper-card"><h2>${SONGS[tapLv].name}</h2><p>กดให้ตรงตอนของตกถึงปุ่ม ได้ 55% ขึ้นไปผ่านด่าน</p><div class="acts">${btn('เริ่มเล่น', 'tapGo')}</div></div>`;
const tapView = () => ({ title: 'กดตามจังหวะ', back: '#/play', html: `<div class="game"><header class="split"><h1>กดตามจังหวะ</h1><span class="gtools">${sndBtn()}${purse()}</span></header>
  <div class="hud"><span>คะแนน <b id="t-s">0</b></span><span>คอมโบ <b id="t-c">0</b></span><span>เพลง <b id="t-p">0%</b></span></div>
  <div class="gamebox"><canvas id="t-c-v" width="720" height="820" tabindex="0" aria-label="พื้นที่เล่นเกม กดปุ่ม A S D หรือลูกศรซ้าย ลง ขวา"></canvas><div class="gover" id="t-o"></div></div>
  <p class="hint">แตะช่องที่ของตกลงมา หรือกด A S D / ลูกศรซ้าย ลง ขวา เปิดเสียงเครื่องด้วยนะ</p>${tapStages()}</div>`,
  mount() { TAP = null; $('#t-o').innerHTML = tapStart(); tapDraw(); } });

/** วาดเวที 1 เฟรม (ยังไม่เริ่มเล่นก็วาดเลนเปล่า) */
function tapDraw(R, now = 0) {
  const cv = $('#t-c-v'); if (!cv) return; const g = cv.getContext('2d'), song = SONGS[tapLv];
  g.fillStyle = song.tint; g.fillRect(0, 0, 720, 820);
  for (let i = 0; i < 3; i++) {
    const x = i * 240, lit = R && now - R.lit[i] < .12;
    g.fillStyle = 'rgba(255,252,248,.55)'; g.fillRect(x + 14, 0, 212, 820);
    g.fillStyle = '#5A443C'; g.fillRect(x + 30, HIT_Y - 62, 180, 124); g.fillStyle = lit ? '#FFFCF8' : LANE_COL[i]; g.fillRect(x + 38, HIT_Y - 54, 164, 108);
    g.globalAlpha = .35; tapIcon(g, LANE_ART[i], x + 120, HIT_Y, 76); g.globalAlpha = 1;
  }
  if (!R) return;
  for (const n of R.notes) { const y = HIT_Y - (n.t - now) / song.fall * (HIT_Y + 80); if (!n.done && y > -60 && y < 900) tapIcon(g, LANE_ART[n.lane], n.lane * 240 + 120, y, 104); }
  const beat = Math.max(0, now - LEAD_IN) * song.bpm / 60;
  if (R.hero.complete && R.hero.width) { const h = 150, w = h * R.hero.width / R.hero.height; g.drawImage(R.hero, 18, 8 + (beat % 1 < .5 ? 10 : 0), w, h); }
  g.textAlign = 'center'; g.lineWidth = 12; g.lineJoin = 'round'; g.strokeStyle = '#FFFCF8'; g.fillStyle = '#A5566B';
  const say = (s, y, size) => { g.font = `600 ${size}px ${HAND}`; g.strokeText(s, 360, y); g.fillText(s, 360, y); };
  if (now < LEAD_IN) say(now < LEAD_IN - .8 ? 'พร้อม' : 'ไป!', 360, 96);
  else if (now - R.said.t < .45) say(R.said.s, 540, 72);
}
function tapIcon(g, id, x, y, s) { const im = Pixel.IM[id], k = s / Math.max(im.width, im.height); g.imageSmoothingEnabled = false; g.drawImage(im, x - im.width * k / 2, y - im.height * k / 2, im.width * k, im.height * k); }
const tapClock = () => (performance.now() - TAP.start) / 1000;
function tapHit(lane) {
  const R = TAP; if (!R || R.over) return; const now = tapClock(); R.lit[lane] = now;
  const n = R.notes.find(n => !n.done && n.lane === lane && Math.abs(n.t - now) < .18); if (!n) return;
  const perfect = Math.abs(n.t - now) < .08; n.done = true; R.score += perfect ? 2 : 1; R.combo++; R.said = { s: perfect ? 'เป๊ะ!' : 'ดี', t: now };
}
ACT.tapLv = el => {
  const n = +el.dataset.n; if (!tapOpen(n)) return void toast(`ผ่านด่าน ${n} ก่อนนะ`);
  tapLv = n; TAP = null; $$('[data-act=tapLv]').forEach(b => b.setAttribute('aria-pressed', b === el));
  $('#t-o').innerHTML = tapStart(); $('#t-o').hidden = false; $('#t-s').textContent = $('#t-c').textContent = 0; $('#t-p').textContent = '0%'; tapDraw(); $('.gamebox').scrollIntoView({ block: 'nearest' });
};
ACT.tapGo = () => {
  const cv = $('#t-c-v'), song = SONGS[tapLv], lv = tapLv, R = TAP = { ...tapChart(song), start: performance.now(), next: 0, score: 0, combo: 0, lit: [-9, -9, -9], said: { s: '', t: -9 }, hero: new Image() };
  R.hero.src = Pixel.charUrl(S.user.char);
  $('#t-o').hidden = true; cv.focus({ preventScroll: true }); $('.gamebox').scrollIntoView({ block: 'nearest' });
  cv.onpointerdown = e => { e.preventDefault(); const r = cv.getBoundingClientRect(); tapHit(clamp(Math.floor((e.clientX - r.left) / r.width * 3), 0, 2)); };
  cv.onkeydown = e => { const k = { a: 0, s: 1, d: 2, ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2 }[e.key.length > 1 ? e.key : e.key.toLowerCase()]; if (k === undefined) return; e.preventDefault(); if (!e.repeat) tapHit(k); };
  R.last = 0;
  const step = () => {
    if (TAP !== R || !cv.isConnected) return;
    const now = tapClock();
    if (now - R.last > 1) { R.over = true; $('#t-o').innerHTML = `<div class="paper-card"><h2>หยุดไว้ก่อน</h2><p>ออกจากหน้าจอระหว่างเพลง เริ่มใหม่ได้เลย</p><div class="acts">${btn('เริ่มใหม่', 'tapGo')}</div></div>`; return void ($('#t-o').hidden = false); }
    R.last = now;
    while (R.next < R.play.length && R.play[R.next].t < now + .2) { const ev = R.play[R.next++]; tapSound(ev, ev.t - now); }
    for (const n of R.notes) if (!n.done && now - n.t > .18) { n.done = true; R.combo = 0; R.said = { s: 'พลาด', t: now }; }
    tapDraw(R, now);
    $('#t-s').textContent = R.score; $('#t-c').textContent = R.combo; $('#t-p').textContent = `${Math.min(100, Math.floor(now / R.end * 100))}%`;
    if (now < R.end) return requestAnimationFrame(step);
    R.over = true;
    const pct = Math.round(R.score / (R.notes.length * 2) * 100), star = pct >= 90 ? 3 : pct >= 75 ? 2 : pct >= 55 ? 1 : 0, next = star && lv + 1 < SONGS.length;
    if (star > (tapStars()[lv] || 0)) tapStars()[lv] = star;
    sfx(star ? 'win' : 'lose');
    $('#t-o').innerHTML = `<div class="paper-card"><img class="endchar" src="${Pixel.charUrl(S.user.char)}" alt=""><h2>${star ? `${'★'.repeat(star)} ผ่านด่าน` : 'เกือบแล้ว'} ${pct}%</h2>${star ? reward(`tap${lv}`, star * 3 + lv, pct, (a, b) => a > b) : '<p>ต้องได้ 55% ขึ้นไป ลองอีกรอบนะ</p>'}<div class="acts">${next ? btn('ด่านต่อไป', 'tapNext') : ''}${btn('เล่นอีกรอบ', 'tapGo', {}, next ? 'line' : '')}</div></div>`;
    $('#t-o').hidden = false; $('.stages').outerHTML = tapStages(); $('.game .purse').outerHTML = purse(); $('#t-o .btn').focus({ preventScroll: true });
  };
  requestAnimationFrame(step);
};
ACT.tapNext = () => $(`[data-act=tapLv][data-n="${tapLv + 1}"]`).click();
