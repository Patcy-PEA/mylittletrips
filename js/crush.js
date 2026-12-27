/* เรียงของเที่ยว: สลับของที่ติดกันให้เรียงแถวเดียวกัน 3 ชิ้นขึ้นไป ครึ่งแรกเป็นกติกาล้วน ไม่แตะหน้าจอ */
const Crush = (() => {
  const C = 7, R = 8, N = C * R, RAIN = 9; // ช่อง = { k: ชนิด, s: '' | h กวาดแถวนอน | v กวาดแถวตั้ง | b ระเบิด 3x3 } สายรุ้งคือ k = RAIN
  const row = i => i / C | 0, col = i => i % C, near = (i, j) => Math.abs(row(i) - row(j)) + Math.abs(col(i) - col(j)) === 1, rnd = n => Math.random() * n | 0;
  /** แถวที่เรียงกัน 3 ชิ้นขึ้นไป ทั้งแนวนอนและแนวตั้ง */
  function runs(b) {
    const out = [], scan = (len, n, at, dir) => { for (let a = 0; a < n; a++) for (let s = 0, e; s < len; s = e) { const k = b[at(a, s)]?.k; for (e = s + 1; e < len && b[at(a, e)]?.k === k;) e++; if (e - s > 2 && k >= 0 && k !== RAIN) out.push({ dir, k, cells: Array.from({ length: e - s }, (_, x) => at(a, s + x)) }); } };
    scan(C, R, (r, c) => r * C + c, 'h'); scan(R, C, (c, r) => r * C + c, 'v'); return out;
  }
  const swapped = (b, i, j) => { const n = b.slice(); [n[i], n[j]] = [b[j], b[i]]; return n; };
  const magic = (a, b) => a.k === RAIN || b.k === RAIN || !!(a.s && b.s);
  const legal = (b, i, j) => near(i, j) && (magic(b[i], b[j]) || runs(swapped(b, i, j)).some(r => r.cells.includes(i) || r.cells.includes(j)));
  const moves = b => { const out = []; for (let i = 0; i < N; i++) for (const j of [col(i) < C - 1 ? i + 1 : -1, i + C < N ? i + C : -1]) if (j >= 0 && legal(b, i, j)) out.push([i, j]); return out; };
  /** ของพิเศษที่โดนเก็บจะทำงานต่อกันไปเรื่อยๆ */
  function blast(b, start) {
    const gone = new Set(), q = [...start];
    while (q.length) {
      const i = q.pop(); if (gone.has(i) || !b[i]) continue; gone.add(i); const { k, s } = b[i], r = row(i), c = col(i);
      for (let j = 0; j < N; j++) if (s === 'h' ? row(j) === r : s === 'v' ? col(j) === c : s === 'b' && Math.abs(row(j) - r) < 2 && Math.abs(col(j) - c) < 2) q.push(j);
      if (k === RAIN && !start.rain) { const left = b.map((x, j) => gone.has(j) || x.k === RAIN ? -1 : x.k).filter(x => x >= 0), t = left[rnd(left.length)]; b.forEach((x, j) => x.k === t && q.push(j)); }
    }
    return gone;
  }
  /** ของที่ต้องเก็บรอบนี้ กับของพิเศษที่เกิดใหม่: 4 ชิ้น = กวาดแถว, รูป L หรือ T = ระเบิด, 5 ชิ้น = สายรุ้ง */
  function clear(b, at = []) {
    const rs = runs(b), make = new Map(), used = new Set();
    for (const r of [...rs].sort((x, y) => y.cells.length - x.cells.length)) {
      if (r.cells.some(i => used.has(i))) continue;
      const cross = rs.find(o => o.dir !== r.dir && o.cells.some(i => r.cells.includes(i))), n = r.cells.length, mid = r.cells.find(i => at.includes(i)) ?? r.cells[n >> 1];
      if (n > 4) make.set(mid, { k: RAIN, s: '' }); else if (cross) make.set(cross.cells.find(i => r.cells.includes(i)), { k: r.k, s: 'b' }); else if (n === 4) make.set(mid, { k: r.k, s: r.dir }); else continue;
      [...r.cells, ...(cross?.cells || [])].forEach(i => used.add(i));
    }
    return { gone: blast(b, rs.flatMap(r => r.cells)), make };
  }
  /** สลับของพิเศษสองชิ้น หรือสายรุ้งกับอะไรก็ได้ */
  function fuse(b, i, j) {
    const a = b[i], z = b[j], go = Object.assign([i, j], { rain: true });
    if (a.k === RAIN && z.k === RAIN) return { gone: new Set(b.keys()), make: new Map() };
    if (a.k === RAIN || z.k === RAIN) { const o = a.k === RAIN ? z : a; b = b.map(x => x.k === o.k && o.s ? { ...x, s: o.s === 'b' ? 'b' : 'hv'[rnd(2)] } : x); b.forEach((x, n) => x.k === o.k && go.push(n)); }
    else if (a.s !== 'b' && z.s !== 'b') b = b.map((x, n) => n === i ? { ...x, s: 'h' } : n === j ? { ...x, s: 'v' } : x);
    else for (let n = 0; n < N; n++) if (Math.abs(row(n) - row(j)) < 2 && (a.s === 'b' && z.s === 'b' ? Math.abs(col(n) - col(j)) < 3 : true) || a.s !== z.s && Math.abs(col(n) - col(j)) < 2) go.push(n);
    return { gone: blast(b, go), make: new Map() };
  }
  /** ของร่วงลงมาแทนที่ว่าง คืนกระดานใหม่ กับแถวที่แต่ละชิ้นเริ่มตก */
  function fall(b, kinds) {
    const n = Array(N), from = new Map();
    for (let c = 0; c < C; c++) { let w = R - 1; for (let r = R - 1; r >= 0; r--) { const x = b[r * C + c]; if (x) { n[w * C + c] = x; w--; } } for (let up = 1; w >= 0; w--, up++) { const x = { k: rnd(kinds), s: '' }; n[w * C + c] = x; from.set(x, -up); } }
    return { b: n, from };
  }
  function fresh(kinds) { for (;;) { const b = Array.from({ length: N }, () => ({ k: rnd(kinds), s: '' })); if (!runs(b).length && moves(b).length) return b; } }
  /** ด่านที่ n: เก็บของตามรายการให้ครบก่อนตาหมด ยากขึ้นจนถึงด่าน 20 */
  function level(n) {
    const d = Math.min(n, 20), kinds = n < 7 ? 5 : 6, want = {}, t = n < 3 ? 1 : n < 9 ? 2 : 3;
    for (let i = 0; i < t; i++) want[(n + i * 2) % kinds] = (t === 3 ? 12 : 14) + (d * .3 | 0);
    return { kinds, want, moves: Math.max(15, 20 - (Math.max(0, n - 8) / 4 | 0)) };
  }
  return { C, R, N, RAIN, row, col, near, runs, swapped, magic, legal, moves, clear, fuse, fall, fresh, level };
})();

// ---------- หน้าจอ ----------
const KINDS = [['g12', 'หัวใจ', '#F9DAE1'], ['g34', 'ดาว', '#F8E5A6'], ['j3', 'เครื่องบิน', '#CADDF0'], ['h0', 'ชานมไข่มุก', '#EBD8CD'], ['g66', 'โคลเวอร์', '#CFE3C2'], ['g47', 'กล้อง', '#DCD0F0']];
const POWER = { h: ' กวาดแถวนอน', v: ' กวาดแถวตั้ง', b: ' ระเบิดรอบตัว' }, crushName = x => x.k === Crush.RAIN ? 'สายรุ้ง' : KINDS[x.k][1] + (POWER[x.s] || '');
let CR, crushT;
const crushView = () => ({ title: 'เรียงของเที่ยว', back: '#/play', html: `<div class="game"><header class="split"><h1>เรียงของเที่ยว</h1><span class="gtools">${sndBtn()}${purse()}</span></header>
  <div class="hud"><span>ด่าน <b id="k-n"></b></span><ul id="k-w" aria-label="ของที่ต้องเก็บ"></ul><span>เหลือ <b id="k-m"></b> ตา</span></div>
  <div class="gamebox crushbox"><div id="k-b" class="crush" role="group" aria-label="กระดาน ใช้ลูกศรเลื่อน กด Enter เลือก แล้วกดลูกศรเพื่อสลับ"></div><div class="gover" id="k-o" hidden></div></div>
  <p class="hint">ปัดหรือแตะสองชิ้นที่ติดกันเพื่อสลับ เรียง 4 ชิ้นได้ตัวกวาดแถว รูป L หรือ T ได้ตัวระเบิด เรียง 5 ชิ้นได้สายรุ้ง</p><p id="k-say" class="sr" role="status"></p></div>`, mount: crushNew });
function crushNew() {
  const n = G().lv || 1, L = Crush.level(n), box = $('#k-b'); clearTimeout(crushT); box.innerHTML = ''; $('#k-o').hidden = true;
  CR = { n, L, b: Crush.fresh(L.kinds), left: { ...L.want }, moves: L.moves, sel: -1, foc: 0, busy: false, els: new Map(), box };
  $('#k-n').textContent = n; crushHud(); crushPaint(); crushTip();
  let from = null, slid = false; CR.slid = () => slid;
  box.onpointerdown = e => { const t = e.target.closest('.pc'); slid = false; from = t && { i: +t.dataset.i, x: e.clientX, y: e.clientY }; };
  box.onpointermove = e => {
    if (!from) return; const dx = e.clientX - from.x, dy = e.clientY - from.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
    const i = from.i; from = null; slid = true; crushStep(i, Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0, Math.abs(dx) > Math.abs(dy) ? 0 : Math.sign(dy));
  };
  box.onpointerup = box.onpointercancel = box.onpointerleave = () => { from = null; };
  box.onkeydown = e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); if (CR.busy) return;
    const i = CR.sel >= 0 ? CR.sel : CR.foc; if (CR.sel >= 0) return void crushStep(i, ...d);
    const c = Crush.col(i) + d[0], r = Crush.row(i) + d[1]; if (c >= 0 && c < Crush.C && r >= 0 && r < Crush.R) crushFocus(r * Crush.C + c);
  };
}
const crushEl = i => CR.els.get(CR.b[i]);
function crushFocus(i) { CR.foc = i; CR.els.forEach(e => { e.tabIndex = -1; }); const e = crushEl(i); e.tabIndex = 0; e.focus({ preventScroll: true }); }
function crushHud() {
  $('#k-m').textContent = CR.moves;
  $('#k-w').innerHTML = Object.entries(CR.left).map(([k, n]) => `<li class="${n > 0 ? '' : 'ok'}"><img src="${SPR[KINDS[k][0]]}" alt="${KINDS[k][1]}">${n > 0 ? `<b>${n}</b>` : ic('check', 20)}</li>`).join('');
}
/** วางของตามกระดาน ชิ้นใหม่เริ่มจากเหนือจอแล้วตกลงมา */
function crushPaint(from = new Map()) {
  const { b, els, box } = CR, live = new Set(b), put = (e, r) => e.style.setProperty('--r', r), had = box.contains(document.activeElement);
  els.forEach((e, x) => { if (!live.has(x)) { e.remove(); els.delete(x); } });
  const late = [];
  b.forEach((x, i) => {
    let e = els.get(x); const r = Crush.row(i), c = Crush.col(i);
    if (!e) {
      e = document.createElement('button'); e.type = 'button'; e.className = `pc${x.s ? ` p-${x.s}` : ''}${x.k === Crush.RAIN ? ' p-r' : ''}${from.has(x) ? '' : ' born'}`; e.dataset.act = 'crushTap'; e.tabIndex = -1;
      e.innerHTML = `<i style="--t:${x.k === Crush.RAIN ? 'var(--white)' : KINDS[x.k][2]}"><img src="${SPR[x.k === Crush.RAIN ? 'j64' : KINDS[x.k][0]]}" alt="" draggable="false"></i>`;
      els.set(x, e); e.style.setProperty('--c', c); if (from.has(x)) { put(e, from.get(x)); late.push([e, r]); } else put(e, r); box.append(e);
    } else { put(e, r); e.style.setProperty('--c', c); }
    e.dataset.i = i; e.setAttribute('aria-label', `${crushName(x)} แถว ${r + 1} ช่อง ${c + 1}`);
  });
  if (late.length) { box.offsetWidth; late.forEach(([e, r]) => put(e, r)); }
  crushEl(CR.foc).tabIndex = 0; if (had) crushFocus(CR.foc);
}
function crushSel(i) { CR.sel = i; CR.els.forEach((e, x) => { const on = i >= 0 && x === CR.b[i]; e.classList.toggle('on', on); e.setAttribute('aria-pressed', on); }); }
function crushTip() {
  clearTimeout(crushT); const g = CR; g.els.forEach(e => e.classList.remove('tip'));
  crushT = setTimeout(() => { if (g !== CR || g.busy || !g.box.isConnected) return; const m = Crush.moves(g.b); (m[Math.random() * m.length | 0] || []).forEach(i => crushEl(i).classList.add('tip')); }, 7000);
}
function crushStep(i, dx, dy) { const c = Crush.col(i) + dx, r = Crush.row(i) + dy; if (c < 0 || c >= Crush.C || r < 0 || r >= Crush.R) return; return crushSwap(i, r * Crush.C + c); }
async function crushSwap(i, j) {
  const g = CR, rest = ms => new Promise(r => setTimeout(r, S.user.still ? 80 : ms)), gone = () => g !== CR || !g.box.isConnected; if (g.busy || g.moves < 1) return;
  g.busy = true; crushSel(-1); crushTip(); const ok = Crush.legal(g.b, i, j), magic = Crush.magic(g.b[i], g.b[j]); g.foc = j;
  sfx('tap'); g.b = Crush.swapped(g.b, i, j); crushPaint(); await rest(190); if (gone()) return;
  if (!ok) { sfx('bad'); g.b = Crush.swapped(g.b, i, j); g.foc = i; crushPaint(); $('#k-say').textContent = 'สลับแล้วยังไม่เรียงกัน 3 ชิ้น'; await rest(190); g.busy = false; return; }
  g.moves--; crushHud(); let f = magic ? Crush.fuse(g.b, i, j) : Crush.clear(g.b, [i, j]), chain = 0, sum = 0;
  while (f.gone.size) {
    chain++; sum += f.gone.size; sfx('pop', Math.min(chain - 1, 8) * 2);
    f.gone.forEach(n => {
      const x = g.b[n], e = crushEl(n); if (x.k in g.left) g.left[x.k] = Math.max(0, g.left[x.k] - 1); e.classList.add('pop');
      if (x.s === 'h' || x.s === 'v') g.box.insertAdjacentHTML('beforeend', `<span class="beam ${x.s}" style="--r:${Crush.row(n)};--c:${Crush.col(n)}"></span>`);
    });
    if (chain > 1) g.box.insertAdjacentHTML('beforeend', `<b class="ccombo">ต่อกัน ${chain} รอบ</b>`);
    crushHud(); await rest(230); if (gone()) return;
    const d = Crush.fall(g.b.map((x, n) => f.make.get(n) || (f.gone.has(n) ? null : x)), g.L.kinds); g.b = d.b; crushPaint(d.from);
    await rest(330); if (gone()) return; $$('.beam, .ccombo', g.box).forEach(e => e.remove()); f = Crush.clear(g.b);
  }
  const need = Object.entries(g.left).filter(([, n]) => n > 0); $('#k-say').textContent = `เก็บได้ ${sum} ชิ้น เหลือ ${g.moves} ตา`;
  if (!need.length || !g.moves) return crushEnd(need);
  if (!Crush.moves(g.b).length) { toast('ไม่มีชิ้นให้สลับแล้ว เปลี่ยนกระดานให้ใหม่'); g.b = Crush.fresh(g.L.kinds); crushPaint(new Map(g.b.map((x, n) => [x, Crush.row(n) - Crush.R]))); await rest(330); if (gone()) return; }
  g.busy = false; crushTip();
}
function crushEnd(need) {
  clearTimeout(crushT); const win = !need.length, n = 5 + Math.min(10, CR.moves);
  sfx(win ? 'win' : 'lose');
  if (win) { G().hearts += n; G().lv = CR.n + 1; save(); $('.game .purse').outerHTML = purse(); }
  $('#k-o').innerHTML = `<div class="paper-card"><img class="endchar" src="${Pixel.charUrl(S.user.char)}" alt="">${win ? `<h2>ผ่านด่าน ${CR.n} แล้ว</h2><p class="win"><img src="${SPR.g12}" alt="">ได้หัวใจ ${n} ดวง</p><p>${CR.moves ? `เหลืออีก ${CR.moves} ตา เลยได้หัวใจเพิ่ม` : 'ครบพอดีในตาสุดท้าย'}</p>` : `<h2>ตาหมดแล้ว</h2><p>ขาดอีก ${need.map(([k, x]) => `${KINDS[k][1]} ${x}`).join(' ')}</p>`}<div class="acts">${btn(win ? 'ด่านต่อไป' : 'ลองอีกครั้ง', 'crushGo')}${link('ไปแต่งตัว', '#/dress', { kind: 'soft' })}</div></div>`;
  $('#k-o').hidden = false; $('#k-o .btn').focus({ preventScroll: true });
}
ACT.crushGo = () => { crushNew(); crushFocus(0); };
ACT.crushTap = el => { const g = CR, i = +el.dataset.i; if (g.busy || g.slid()) return; g.foc = i; crushTip(); if (g.sel >= 0 && Crush.near(g.sel, i)) return crushSwap(g.sel, i); crushSel(g.sel === i ? -1 : i); };
