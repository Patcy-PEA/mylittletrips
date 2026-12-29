/* Polaroid Studio: กระดาษจริงแนวตั้ง แนวนอน และแถบโฟโต้บูธ ย้อมสีพื้นหรือลายลงบนเนื้อกระดาษ */
const PM = 40; // ที่ว่างรอบกระดาษ เผื่อเงา
/** ขนาดกระดาษ ช่องรูป และความกว้างตอนบันทึก */
const LAYOUTS = {
  v: { th: 'แนวตั้ง', w: 1000, h: 1571, cells: [[73, 140, 856, 1136]], out: 560, paper: 'paperV' },
  h: { th: 'แนวนอน', w: 1400, h: 1103, cells: [[70, 99, 1272, 800]], out: 780, paper: 'paperH' },
  booth: { th: 'บูธ 4 ช่อง', w: 620, h: 1900, cells: [0, 1, 2, 3].map(i => [36, 36 + i * 424, 548, 404]), out: 400 },
  booth3: { th: 'บูธ 3 ช่อง', w: 620, h: 1840, cells: [0, 1, 2].map(i => [36, 48 + i * 512, 548, 486]), out: 400 },
};
const SOLIDS = { '#FFFFFF': 'ขาว', '#FBF1DF': 'ครีม', '#F6C9D4': 'ชมพู', '#F7E3A1': 'เหลืองเนย', '#C9E2C4': 'เขียวมิ้นต์', '#BFDCF0': 'ฟ้า', '#D5C8EC': 'ม่วง', '#E98B8B': 'แดงคอรัล', '#33406F': 'กรมท่า', '#2B2628': 'ดำ' };

// ---------- ลายกรอบ (วาดเองทั้งหมด) ----------
const TAU = Math.PI * 2;
/** โรยลายสลับแถวแบบขยับนิดหน่อย ได้ภาพเดิมทุกครั้งที่วาด */
function sprinkle(g, w, h, step, draw, seed = 7) {
  let n = seed, k = 0; const r = () => (n = n * 16807 % 2147483647) / 2147483647;
  for (let y = step * .3, row = 0; y < h + step * .5; y += step * .86, row++) for (let x = row % 2 ? step * .55 : step * .08; x < w + step * .5; x += step) {
    g.save(); g.translate(x + (r() - .5) * step * .3, y + (r() - .5) * step * .3); g.rotate((r() - .5) * .9); draw(g, k++, r); g.restore();
  }
}
const oval = (g, x, y, a, b, rot = 0) => { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, TAU); g.fill(); };
const petals = (g, n, len, wide, color) => { g.fillStyle = color; for (let i = 0; i < n; i++) { g.save(); g.rotate(i * TAU / n); oval(g, 0, -len * .58, wide, len * .5); g.restore(); } };
function starPath(g, R, r = R * .5, n = 5) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r : R; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); }
function heartPath(g, s) { g.beginPath(); g.moveTo(0, s * .9); g.bezierCurveTo(-s * 1.5, -s * .1, -s * .75, -s * 1.15, 0, -s * .4); g.bezierCurveTo(s * .75, -s * 1.15, s * 1.5, -s * .1, 0, s * .9); g.closePath(); }
const stroke = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
const gingham = (bg, c, s = 46) => (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = c; g.globalAlpha = .5;
  for (let x = s / 2; x < w; x += s * 2) g.fillRect(x, 0, s, h);
  for (let y = s / 2; y < h; y += s * 2) g.fillRect(0, y, w, s);
  g.globalAlpha = 1;
};
const fillThen = (bg, step, draw, seed) => (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); sprinkle(g, w, h, step, draw, seed); };
function cherry(g, k) {
  const one = k % 3 === 1;
  g.beginPath(); g.moveTo(4, -52); g.quadraticCurveTo(-20, -20, -24, 14); if (!one) { g.moveTo(4, -52); g.quadraticCurveTo(24, -26, 26, 8); } stroke(g, '#47605E', 4);
  g.fillStyle = '#5FA79C'; oval(g, 22, -52, 22, 9, .25);
  for (const [x, y] of one ? [[-24, 30]] : [[-24, 30], [26, 24]]) { g.fillStyle = '#DD4459'; oval(g, x, y, 21, 20); g.fillStyle = '#EE7280'; oval(g, x + 4, y - 4, 13, 12); g.fillStyle = 'rgba(255,255,255,.75)'; oval(g, x - 7, y - 8, 5, 3.500, -.6); }
}
function inkFlower(g, k, r) { // ดอกสีน้ำ: กลีบใสซ้อนกันสามชั้น
  const s = .85 + r() * .4; g.scale(s, s);
  for (const [a, len, wide, c] of [[.45, 104, 50, '#A9C1EA'], [.5, 92, 42, '#7F9FDB'], [.35, 66, 25, '#5C7CC4']]) { g.globalAlpha = a; petals(g, 5, len, wide, c); g.rotate(.14); }
  g.globalAlpha = .5; for (let i = 0; i < 15; i++) { g.save(); g.rotate(i * TAU / 15); g.beginPath(); g.moveTo(0, -16); g.lineTo(0, -52 - (i % 3) * 11); stroke(g, '#5570B4', 2); g.restore(); }
  g.globalAlpha = 1; g.fillStyle = '#39427F'; oval(g, 0, 0, 14, 14); g.fillStyle = '#232A5C'; for (let i = 0; i < 9; i++) oval(g, Math.cos(i * .7) * 19, Math.sin(i * .7) * 19, 3.500, 3.500);
}
function daisy(g, k, r) { const s = .85 + r() * .35; g.scale(s, s); petals(g, 9, 76, 12, '#FFFFFF'); g.fillStyle = '#E4C36F'; oval(g, 0, 0, 16, 16); }
function lilac(g) { petals(g, 7, 68, 17, '#CDB1E8'); g.fillStyle = '#FBF0A8'; oval(g, 0, 0, 14, 14); }
function leopard(g, k, r) {
  const R = 25 + r() * 15; g.scale(1.2, .9); g.fillStyle = '#A67C58'; oval(g, 0, 0, R * .8, R * .7);
  for (let i = 0, a = r() * TAU; i < 3; i++, a += 2.1) { g.beginPath(); g.arc(0, 0, R, a, a + 1.2 + r() * .4); stroke(g, '#3B2A22', 13 + r() * 7); }
}
function ribbon(g) {
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-20, -42, -68, -34, -50, -4); g.bezierCurveTo(-40, 14, -14, 8, 0, 0); g.bezierCurveTo(20, -42, 68, -34, 50, -4); g.bezierCurveTo(40, 14, 14, 8, 0, 0);
  g.moveTo(0, 0); g.quadraticCurveTo(-12, 32, -36, 50); g.moveTo(0, 0); g.quadraticCurveTo(14, 30, 32, 54); stroke(g, '#A3263A', 6);
}
function kiss(g, k, r) { // รอยลิป: ริมฝีปากสองข้างมีร่องขาว
  const s = 1 + r() * .3; g.scale(s, s); g.fillStyle = k % 3 ? '#D4214E' : '#B5163F';
  g.beginPath(); g.moveTo(-70, 0); g.bezierCurveTo(-46, -30, -22, -46, 0, -28); g.bezierCurveTo(22, -46, 46, -30, 70, 0); g.bezierCurveTo(30, -10, -30, -10, -70, 0); g.fill();
  g.beginPath(); g.moveTo(-66, 5); g.bezierCurveTo(-28, 0, 28, 0, 66, 5); g.bezierCurveTo(38, 48, -38, 48, -66, 5); g.fill();
  g.globalAlpha = .55; for (let i = -5; i < 6; i++) { g.beginPath(); g.moveTo(i * 9, -30 + Math.abs(i) * 2); g.lineTo(i * 10, -12); g.moveTo(i * 9, 8); g.lineTo(i * 8, 32 - Math.abs(i) * 3); stroke(g, '#FFF4F1', 1.500 + r() * 2); } g.globalAlpha = 1;
}
function cow(g, k, r) { g.fillStyle = '#4A6BB0'; const s = .6 + r() * .9; g.scale(s, s); g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU, q = 34 + ((i % 8) * 37 % 23); i ? g.quadraticCurveTo(Math.cos(a - .39) * (q + 18), Math.sin(a - .39) * (q + 4), Math.cos(a) * q, Math.sin(a) * q * .8) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q * .8); } g.closePath(); g.fill(); }
function twinkle(g, k, r) {
  const s = 17 + r() * 24, c = ['#F2A65A', '#FFFFFF', '#E25C6A', '#F6CE5B'][k % 4];
  if (k % 5 === 2) { heartPath(g, 17); g.fillStyle = '#E25C6A'; return g.fill(); }
  if (k % 7 === 3) { g.fillStyle = '#E25C6A'; return oval(g, 0, 0, 12, 12); }
  g.beginPath(); g.moveTo(0, -s * 1.4); g.quadraticCurveTo(0, 0, s, 0); g.quadraticCurveTo(0, 0, 0, s * 1.4); g.quadraticCurveTo(0, 0, -s, 0); g.quadraticCurveTo(0, 0, 0, -s * 1.4); g.fillStyle = c; g.fill(); stroke(g, c === '#FFFFFF' ? '#E9B94E' : c, 4);
}
function night(g, k, r) { const R = 20 + r() * 24; starPath(g, R, R * .52); if (k % 3 === 1) stroke(g, '#F6C94F', 6); else { g.fillStyle = '#F6C94F'; g.fill(); stroke(g, '#F6C94F', 6); } }
function poDraw(g, k, r) { const R = 29 + r() * 7; starPath(g, R, R * .48); g.fillStyle = ['#78AEEB', '#F97B7B', '#C2D47A', '#FBC667'][(k * 3 + (k / 4 | 0)) % 4]; g.fill(); stroke(g, g.fillStyle, 3); }
function party(g, k) { // ดาวยิ้มวันเกิด
  if (k % 4 === 2) { petals(g, 5, 28, 9, '#E8432E'); g.fillStyle = '#FFF3BF'; return oval(g, 0, 0, 7, 7); }
  starPath(g, 46, 25); g.fillStyle = k % 2 ? '#2F7DD1' : '#DD3A2B'; g.fill(); stroke(g, '#2B2320', 5);
  g.fillStyle = '#2B2320'; oval(g, -9, -5, 3, 5); oval(g, 9, -5, 3, 5); g.beginPath(); g.arc(0, 1, 11, .3, Math.PI - .3); stroke(g, '#2B2320', 3.500);
}
function doodle(g, w, h) { // ผ้าต่อสีพาสเทลกับลายวาดมือ
  const C = ['#FBC9DC', '#BFE6DF', '#FDF0B8', '#DCD3F5', '#FBC3AE', '#CBE0F9'], s = 215;
  for (let y = 0, j = 0; y < h; y += s, j++) for (let x = -(j % 2) * 90, i = 0; x < w; x += s, i++) { g.fillStyle = C[(i + j * 2) % 6]; g.fillRect(x, y, s + 1, s + 1); }
  sprinkle(g, w, h, 118, (g, k, r) => {
    const c = ['#EE7FA4', '#6CB7B1', '#E9B53F', '#9B86D6', '#F0785F', '#6E9FE0'][k * 5 % 6], t = k % 8;
    if (t === 0) { heartPath(g, 23); g.fillStyle = c; g.fill(); }
    else if (t === 1) { starPath(g, 32, 16); g.fillStyle = '#FFFDF6'; g.fill(); stroke(g, c, 5); }
    else if (t === 2) { g.beginPath(); for (let a = 0; a < 13; a += .3) g.lineTo(Math.cos(a) * a * 2.200, Math.sin(a) * a * 2.200); stroke(g, '#FFFDF6', 8); g.beginPath(); for (let a = 0; a < 13; a += .3) g.lineTo(Math.cos(a) * a * 2.200, Math.sin(a) * a * 2.200); stroke(g, c, 3); }
    else if (t === 3) { g.fillStyle = '#92CF9E'; for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4); g.translate(0, -20); heartPath(g, 17); g.fill(); g.restore(); } }
    else if (t === 4) { g.scale(.85, .85); cherry(g, 0); }
    else if (t === 5) { g.beginPath(); g.moveTo(0, 32); g.bezierCurveTo(-42, 6, -28, -24, 0, -20); g.bezierCurveTo(28, -24, 42, 6, 0, 32); g.fillStyle = '#F2677F'; g.fill(); g.fillStyle = '#FFF3BF'; for (const [x, y] of [[-12, -4], [8, -6], [-2, 9], [13, 8]]) oval(g, x, y, 2.500, 4); g.fillStyle = '#7CC08A'; oval(g, -9, -22, 12, 5, .3); oval(g, 9, -22, 12, 5, -.3); }
    else if (t === 6) { petals(g, 5, 38, 13, '#FFFDF6'); g.fillStyle = c; oval(g, 0, 0, 9, 9); }
    else { g.beginPath(); g.moveTo(-28, 0); g.quadraticCurveTo(-14, -20, 0, 0); g.quadraticCurveTo(14, 20, 28, 0); stroke(g, c, 6); }
  }, 11);
}
function linen(g, w, h) { // ผ้าลินินลายเส้นแดง เดินเส้นด้ายรอบขอบ
  g.fillStyle = '#EFE3D5'; g.fillRect(0, 0, w, h);
  g.globalAlpha = .12; g.fillStyle = '#8D6A55'; for (let y = 0; y < h; y += 7) g.fillRect(0, y, w, 2); for (let x = 0; x < w; x += 7) g.fillRect(x, 0, 2, h);
  g.globalAlpha = .5; g.fillStyle = '#B9534F'; for (let x = 22; x < w; x += 74) { g.fillRect(x, 0, 4, h); g.fillRect(x + 12, 0, 2, h); } for (let y = 30; y < h; y += 74) { g.fillRect(0, y, w, 4); g.fillRect(0, y + 12, w, 2); }
  g.globalAlpha = 1; g.setLineDash([26, 18]); g.beginPath(); g.rect(20, 20, w - 40, h - 40); stroke(g, '#FFFBF3', 9); g.beginPath(); g.rect(20, 23, w - 40, h - 40); g.setLineDash([22, 22]); stroke(g, '#8E7B70', 3); g.setLineDash([]);
}
/** [ชื่อ, สีรองใต้ตัวหนังสือ, วิธีวาด] */
const PRINTS = {
  cherry: ['เชอร์รี', '#FAEFE6', fillThen('#FAEFE6', 165, cherry)], ink: ['ดอกไม้ฟ้า', '#FFFFFF', fillThen('#FFFFFF', 255, inkFlower, 5)], lilac: ['ดอกม่วง', '#FDEEEE', fillThen('#FDEEEE', 158, lilac)], daisy: ['เดซี่เขียว', '#A9C3AC', fillThen('#A9C3AC', 215, daisy, 9)],
  star: ['ดาวสีน้ำ', '#FFFFFF', fillThen('#FFFFFF', 175, poDraw)], doodle: ['วาดเล่น', '#FFF7EC', doodle], party: ['วันเกิด', '#FCEBA9', fillThen('#FCEBA9', 165, party)], twinkle: ['วิงก์ชมพู', '#FFC9D3', fillThen('#FFC9D3', 118, twinkle)],
  night: ['คืนดาว', '#3B438F', fillThen('#3B438F', 128, night)], cow: ['วัวฟ้า', '#A5D3F2', fillThen('#A5D3F2', 118, cow)], red: ['ตารางแดง', '#EFE9DD', gingham('#F3EDE1', '#B4141E')], blue: ['ตารางฟ้า', '#F6F8FA', gingham('#FAFAF8', '#7FA6DA')],
  orange: ['ตารางส้ม', '#FFFAF2', gingham('#FFFBF4', '#F0A05F')], purple: ['ตารางม่วง', '#FAF6FB', gingham('#FBF8FB', '#A877B8', 32)], leopard: ['เสือดาว', '#D9BCA4', fillThen('#D9BCA4', 104, leopard)], ribbon: ['โบว์แดง', '#C98A8F', fillThen('#C98A8F', 150, ribbon)],
  kiss: ['รอยจูบ', '#FBF3F0', fillThen('#FBF3F0', 190, kiss)], linen: ['ผ้าลินิน', '#EFE3D5', linen],
};
// ---------- ลายแนวโฟโต้บูธ ----------
const stripes = (bg, c, edge) => (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  for (let x = 30; x < w; x += 72) { g.fillStyle = c; g.fillRect(x, 0, 36, h); g.fillStyle = edge; g.fillRect(x + 50, 0, 6, h); }
};
function denim(base, lite) {
  return (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = lite; g.lineWidth = 2.500;
    let n = 5; const r = () => (n = n * 16807 % 2147483647) / 2147483647;
    g.globalAlpha = .28; g.beginPath(); for (let x = -h; x < w; x += 9) { g.moveTo(x, h); g.lineTo(x + h, 0); } g.stroke();
    g.globalAlpha = .35; g.fillStyle = lite; for (let i = w * h / 420; i > 0; i--) g.fillRect(r() * w, r() * h, 2 + r() * 7, 2);
    g.globalAlpha = 1;
  };
}
function lace(g, w, y, dir) {
  g.fillStyle = '#F4F1EC'; g.fillRect(0, y - (dir < 0 ? 16 : 0), w, 16);
  for (let x = 14; x < w; x += 30) { oval(g, x, y + dir * 17, 15, 14); g.fillStyle = '#8FA6C8'; oval(g, x, y + dir * 18, 4.500, 4.500); oval(g, x, y + dir * 2, 3, 3); g.fillStyle = '#F4F1EC'; }
}
/** ของแปะที่มุมช่องรูป สลับซ้ายขวา */
const pins = (list, R = 40) => (g, w, h, cells) => cells.forEach(([x, y, cw, ch], i) => list(i).forEach(([kind, fx, fy, c, s = 1]) => {
  g.save(); g.translate(Math.min(w - R, Math.max(R, x + cw * fx)), Math.min(h - R, Math.max(R, y + ch * fy))); g.rotate((i % 2 ? 1 : -1) * .22); g.scale(s, s);
  if (kind === 'star') { starPath(g, R, R * .5); stroke(g, '#FFFFFF', 11); g.fillStyle = c; g.fill(); }
  else if (kind === 'heart') { // ทรงยาวแบบต้นฉบับ: กว้างไม่เกิน 1.12 เท่าของสูง จัดกลางช่อง
    const W = Math.min(w, h * 1.12), l = cx - W / 2, P = (a, b) => [l + W * a, y + h * b], C = (...n) => g.bezierCurveTo(...P(n[0], n[1]), ...P(n[2], n[3]), ...P(n[4], n[5]));
    g.moveTo(...P(.5, 1));
    C(.36, .88, 0, .64, 0, .32); C(0, .12, .13, .005, .28, .005); C(.39, .005, .48, .07, .5, .17);
    C(.52, .07, .61, .005, .72, .005); C(.87, .005, 1, .12, 1, .32); C(1, .64, .64, .88, .5, 1);
  }
  else { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-20, -40, -66, -32, -54, 0); g.bezierCurveTo(-66, 30, -20, 28, 0, 0); g.bezierCurveTo(20, -40, 66, -32, 54, 0); g.bezierCurveTo(66, 30, 20, 28, 0, 0); g.moveTo(-4, 6); g.lineTo(-30, 46); g.lineTo(-8, 40); g.closePath(); g.moveTo(4, 6); g.lineTo(30, 46); g.lineTo(8, 40); g.closePath(); stroke(g, '#FFFFFF', 11); g.fillStyle = c; g.fill(); oval(g, 0, 0, 11, 13); }
  g.restore();
}));
/** ลายเส้นขีดเล่นรอบช่องรูป */
const scribble = (kinds, colors) => (g, w, h, cells) => cells.forEach(([x, y, cw, ch], i) => {
  const spots = [[.12, 0], [.62, 0], [1, .3], [0, .62], [.3, 1], [.82, 1]];
  spots.forEach(([fx, fy], j) => {
    const k = kinds[(i * 2 + j) % kinds.length], c = colors[(i + j) % colors.length];
    g.save(); g.translate(Math.min(w - 26, Math.max(26, x + cw * fx)), y + ch * fy); if (fx === 0 || fx === 1) g.rotate(Math.PI / 2); g.beginPath();
    if (k === 'zig') { for (let n = 0; n <= 8; n++) g.lineTo(-72 + n * 18, n % 2 ? -11 : 11); stroke(g, c, 9); }
    else if (k === 'curl') { for (let t = 0; t <= 22; t += .25) g.lineTo(-48 + t * 4.300 - Math.sin(t) * 13, (1 - Math.cos(t)) * 11 - 11); stroke(g, c, 6); }
    else if (k === 'star') { starPath(g, 30, 14); stroke(g, c, 7); }
    else if (k === 'heart') { heartPath(g, 22); stroke(g, c, 7); }
    else { for (const [px, py] of [[-26, 0], [0, -14], [26, 2]]) { g.moveTo(px + 9, py); g.arc(px, py, 9, 0, TAU); } stroke(g, c, 6); }
    g.restore();
  });
});
const starry = (bg, c, step = 92) => fillThen(bg, step, g => { starPath(g, 15, 7); g.fillStyle = c; g.fill(); }, 3);
const both = (a, b) => (g, w, h, cells) => { a(g, w, h, cells); b(g, w, h, cells); };
const laced = (g, w, h) => { lace(g, w, 0, 1); lace(g, w, h, -1); };
const grid = (bg, line) => (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = line; g.lineWidth = 3; g.beginPath(); for (let x = -h; x < w; x += 150) { g.moveTo(x, 0); g.lineTo(x + h, h); g.moveTo(x + h, 0); g.lineTo(x, h); } g.stroke(); };
/** ลายเพิ่ม: [ชื่อ, สีรอง, วาดพื้น, ทรงช่องตั้งต้น, ของแปะ] */
Object.assign(PRINTS, {
  stripeRed: ['ทางแดงหัวใจ', '#F1EAE0', stripes('#F1EAE0', '#85121B', '#2F3550'), 'heart'],
  stripePink: ['ทางชมพู', '#F3DCE5', stripes('#F3DCE5', '#8C7E99', '#5A5F7C'), 'heart', pins(i => [['bow', i % 2 ? .95 : .05, .04, '#E78FAE', .9]])],
  stripeGreen: ['ทางเขียว', '#F4D9DC', stripes('#F4D9DC', '#8A9560', '#B7BE96'), 'oval', pins(i => [['star', i % 2 ? .98 : .02, i % 2 ? .9 : .06, i % 2 ? '#F6C3D6' : '#8FA45C']])],
  stripeCocoa: ['ทางโกโก้', '#EDE4D8', stripes('#EDE4D8', '#3F2C22', '#8A7363'), 'oval'],
  denimStar: ['ยีนส์ดาว', '#1E2B4D', denim('#1E2B4D', '#6D84B4'), 'round', both(laced, pins(i => [['star', i % 2 ? .97 : .03, .02, '#F9DC7A']]))],
  denimBow: ['ยีนส์โบว์', '#46618F', denim('#46618F', '#B4C6E2'), 'rect', pins(i => [['bow', .06, .03, i % 2 ? '#8FB0E0' : '#C4593F', .9], ['star', .97, .96, '#A8252F'], ['star', .04, .95, '#F5C542', .8]])],
  denimLace: ['ยีนส์ลูกไม้', '#5E8CC0', denim('#5E8CC0', '#D3E4F6'), 'oval', both(laced, pins(i => [['star', i % 2 ? .93 : .07, .96, i % 2 ? '#F4C4CC' : '#F6DE8D']]))],
  partyBlue: ['ฟ้าขีดเขียน', '#0E6DB6', (g, w, h) => { g.fillStyle = '#0E6DB6'; g.fillRect(0, 0, w, h); }, 'rect', both(scribble(['zig', 'curl', 'zig'], ['#FFC22E', '#FFB01F']), pins(i => [['star', i % 2 ? .97 : .06, i % 2 ? .36 : .98, '#F7821B', .8]]))],
  crayon: ['เหลืองสีเทียน', '#FFC332', grid('#FFC332', '#B88A2A'), 'wavy', scribble(['dots', 'curl', 'star', 'heart', 'zig'], ['#F2603C', '#1E93A8', '#EC4E72', '#F77F17'])],
  plum: ['พลัมดาว', '#3B303F', starry('#3B303F', '#F3AFC0'), 'rect'],
  wine: ['ไวน์โบว์ชมพู', '#7A1020', (g, w, h) => { g.fillStyle = '#7A1020'; g.fillRect(0, 0, w, h); }, 'rect', pins(i => i ? [['star', i % 2 ? .99 : .01, .02, '#F9A8CF']] : [['bow', .1, .03, '#F59AC4', 1.3]])],
});
/** หมวดของลาย ใช้เป็นปุ่มกรอง */
const CATS = {
  'ดอกไม้': ['cherry', 'ink', 'lilac', 'daisy'],
  'น่ารัก': ['doodle', 'party', 'twinkle', 'cow', 'kiss', 'leopard', 'ribbon', 'crayon', 'partyBlue'],
  'ดาว': ['star', 'night', 'plum', 'wine'],
  'ตาราง/ทาง': ['red', 'blue', 'orange', 'purple', 'linen', 'stripeRed', 'stripePink', 'stripeGreen', 'stripeCocoa'],
  'ยีนส์': ['denimStar', 'denimBow', 'denimLace'],
};
let poCat = 'ดอกไม้';
const printBtns = () => CATS[poCat].map(k => `<button type="button" data-act="poSet" data-k="pat" data-v="${k}" aria-pressed="${PO.pat === k}"><canvas data-p="${k}"></canvas>${PRINTS[k][0]}</button>`).join('');
const thumbs = () => $$('#po-b [data-p]').forEach(async c => { const k = c.dataset.p, s = await sheetOf(PO.layout, k, .32, PRINTS[k][3]); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); });

// ---------- ทรงช่องรูปของแถบโฟโต้บูธ ----------
const WINS = { rect: 'เหลี่ยม', round: 'มน', oval: 'วงรี', heart: 'หัวใจ', wavy: 'หยัก' };
function winPath(g, kind, [x, y, w, h]) {
  g.beginPath(); const cx = x + w / 2, cy = y + h / 2;
  if (kind === 'round') g.roundRect(x, y, w, h, 64);
  else if (kind === 'oval') g.ellipse(cx, cy, w / 2, h / 2, 0, 0, TAU);
  else if (kind === 'heart') { g.moveTo(cx, y + h); g.bezierCurveTo(x - w * .2, y + h * .5, x + w * .04, y - h * .18, cx, y + h * .2); g.bezierCurveTo(x + w * .96, y - h * .18, x + w * 1.2, y + h * .5, cx, y + h); }
  else if (kind === 'wavy') {
    const bump = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) { const mx = ax + (bx - ax) * (i + .5) / n, my = ay + (by - ay) * (i + .5) / n, out = 17; g.quadraticCurveTo(mx + (by - ay ? Math.sign(by - ay) * out : 0), my - (bx - ax ? Math.sign(bx - ax) * out : 0), ax + (bx - ax) * (i + 1) / n, ay + (by - ay) * (i + 1) / n); } };
    const l = x + 9, t = y + 9, r = x + w - 9, b = y + h - 9; g.moveTo(l, t); bump(l, t, r, t, 9); bump(r, t, r, b, 7); bump(r, b, l, b, 9); bump(l, b, l, t, 7);
  }
  else g.rect(x, y, w, h);
  g.closePath();
}
const baseOf = pat => PRINTS[pat]?.[1] || pat;
const dark = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 118; };

// ---------- กระดาษ ----------
const papers = new Map();
/** กระดาษเจาะช่องหนึ่งแผ่น: ลายก่อน แล้วคูณด้วยเนื้อกระดาษจริง */
async function sheetOf(layout, pat, scale = 1, win = 'rect') {
  const L0 = LAYOUTS[layout], shape = L0.paper ? 'rect' : win, key = layout + pat + scale + shape; if (papers.has(key)) return papers.get(key);
  const L = LAYOUTS[layout], c = newCanvas(L.w * scale, L.h * scale), g = c.getContext('2d'), form = L.paper && await loadImg(SPR[L.paper]);
  g.scale(scale, scale); g.imageSmoothingQuality = 'high';
  if (PRINTS[pat]) PRINTS[pat][2](g, L.w, L.h); else { g.fillStyle = pat; g.fillRect(0, 0, L.w, L.h); }
  g.globalCompositeOperation = 'multiply';
  if (form) { g.drawImage(form, 0, 0, L.w, L.h); g.globalCompositeOperation = 'destination-in'; g.drawImage(form, 0, 0, L.w, L.h); }
  else { const s = g.createLinearGradient(0, 0, L.w, 0); [[0, '#E9E6E4'], [.04, '#FFFFFF'], [.95, '#FFFFFF'], [1, '#EAE7E5']].forEach(a => s.addColorStop(...a)); g.fillStyle = s; g.fillRect(0, 0, L.w, L.h); g.globalCompositeOperation = 'source-over';
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; L.cells.forEach(r => { winPath(g, shape, r); g.fill(); }); g.restore();
    if (shape !== 'rect') L.cells.forEach(r => { winPath(g, shape, r); if (shape === 'heart') { stroke(g, '#74777E', 30); stroke(g, '#C9CCD2', 23); stroke(g, '#F6F7F9', 11); stroke(g, '#A9ADB5', 4); } else { stroke(g, '#FFFDF8', 10); } });
    PRINTS[pat]?.[4]?.(g, L.w, L.h, L.cells);
  }
  if (form) { g.globalCompositeOperation = 'source-over'; PRINTS[pat]?.[4]?.(g, L.w, L.h, L.cells); }
  if (papers.size > 24) papers.clear();
  papers.set(key, c); return c;
}

// ---------- ฟอนต์ข้อความ ----------
const FACES = { pen: ['ปากกา', 'Sriracha', 1], vogue: ['นิตยสาร', 'Chonburi', .84], retro: ['ป้ายเรโทร', 'Pattaya', 1.08], script: ['คัดลายมือ', 'Charmonman', .98, 700],
  anuphan: ['Anuphan', 'Anuphan', 1], prompt: ['Prompt', 'Prompt', .96], roboto: ['Roboto', 'Roboto', 1], opensans: ['Open Sans', 'Open Sans', .96], playwrite: ['Playwrite Indonesia', 'Playwrite ID', .82] };
// ฟอนต์ที่ไม่มีอักษรไทย ให้ไทยตกมาที่ Anuphan
const faceCss = f => `"${f}", Anuphan`;
const faceFont = (id, px) => { const [, f, k, w = 400] = FACES[id]; return `${w} ${Math.round(px * k)}px ${faceCss(f)}`; };
/** ตัวเลือกฟอนต์ [รหัส, เนื้อในแถว] */
const faceRows = first => [...first, ...Object.entries(FACES).map(([k, [l, f]]) => [k, l, f])].map(([k, l, f]) => [k, `<b style='font-family:${faceCss(f)}'>Hello วันนี้</b><small>${l}</small>`]);

let PO, poTab = 'photo', poDraft = null, poWas = ''; // PO.id = กำลังแก้ใบที่บันทึกแล้ว, poDraft = ใบใหม่ที่ทำค้างไว้
const newPola = () => ({ layout: 'v', pat: '#FFFFFF', win: 'rect', filter: 'flash', ph: [101, 54, 12, 28].map(n => ({ src: photoUrl(n, 900), z: 1, x: 0, y: 0 })), act: 0, cap: '', face: 'pen', ink: '', date: today(), place: '', stamp: 'none', objs: [] });
const poShape = () => { const L = LAYOUTS[PO.layout]; return { w: L.w + PM * 2, h: L.h + PM * 2, cells: L.cells.map(([x, y, w, h]) => [x + PM, y + PM, w, h]) }; };
let poBare = false; // ตอนส่งออก/บันทึก: ไม่มีเงา ไม่มีพื้นหลัง
/** รูปโพลารอยด์ล้วน ๆ ตัดที่ว่างใสรอบ ๆ ออก (สติกเกอร์ที่ล้นขอบยังอยู่ครบ) */
async function poCut(w) {
  poBare = true;
  try {
    const c = await stage.snap(w), { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height);
    let l = c.width, t = c.height, r = 0, b = 0;
    for (let y = 0, i = 3; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) if (data[i] > 8) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = y; }
    const out = newCanvas(r - l + 1, b - t + 1); out.getContext('2d').drawImage(c, -l, -t); return out;
  } finally { poBare = false; await stage.draw(); }
}
const poOut = async send => { try { await send(await pngFile(tight(await poCut()), 'little-trip-polaroid.png')); } catch { toast('ส่งออกรูปไม่ได้ ลองเปลี่ยนรูปแล้วลองอีกครั้ง', 'bad'); } };
/** ต่างจากใบใหม่หรือใบที่บันทึกไว้ไหม (การเลือกช่องเฉย ๆ ไม่นับ) */
const poDirty = () => { const s = o => JSON.stringify({ ...o, act: 0 }); return s(PO) !== s(PO.id ? JSON.parse(poWas) : newPola()); };
async function poBack(g, w, h) {
  document.querySelector('.studio + .savebar')?.classList.toggle('dirty', poDirty());
  const { cells } = poShape(), L = LAYOUTS[PO.layout], sheetC = await sheetOf(PO.layout, PO.pat, 1, PO.win), lip = L.paper ? 7 : 0;
  // เงานุ่มใต้แผ่น วาดจากรูปทรงของกระดาษจริง
  if (!poBare) { g.save(); g.shadowColor = 'rgba(60,44,40,.34)'; g.shadowBlur = 26; g.shadowOffsetY = 12; g.drawImage(sheetC, PM, PM); g.restore(); }
  for (const [i, [x, y, cw, ch]] of cells.entries()) {
    const p = PO.ph[i], r = [x - lip, y - lip, cw + lip * 2, ch + lip * 2]; g.fillStyle = '#1B1514'; g.fillRect(...r);
    try { shot(g, await loadImg(p.src), PO.filter, ...r, p.z, p.x, p.y); }
    catch { g.fillStyle = '#FFF8F0'; g.font = `600 34px ${HAND}`; g.textAlign = 'center'; g.fillText('โหลดรูปนี้ไม่ได้', x + cw / 2, y + ch / 2); }
    g.imageSmoothingEnabled = true;
    if (!L.paper && PO.win === 'rect') { g.strokeStyle = 'rgba(40,28,26,.35)'; g.lineWidth = 2; g.strokeRect(x, y, cw, ch); }
  }
  g.drawImage(sheetC, PM, PM);
  const ds = PO.date ? PO.date.slice(2).replace(/-/g, '.') : '', sub = [PO.place, PO.stamp === 'line' && ds].filter(Boolean).join('  '), [lx, ly, lw, lh] = cells[cells.length - 1], base = ly + lh, room = PM + L.h - base;
  if (PO.cap || sub) {
    await document.fonts.load(faceFont(PO.face, 40), PO.cap + sub).catch(() => {});
    const bg = baseOf(PO.pat), size = Math.min(w * .078, room * .36), put = (t, px, y) => { g.font = faceFont(PO.face, px); if (PRINTS[PO.pat]) { g.lineJoin = 'round'; g.lineWidth = px * .42; g.strokeStyle = PO.ink && dark(PO.ink) === dark(bg) ? (dark(bg) ? '#FFF8F0' : '#3A2C28') : bg; g.strokeText(t, w / 2, y, L.w * .84); } g.fillText(t, w / 2, y, L.w * .84); };
    g.textAlign = 'center'; g.fillStyle = PO.ink || (dark(bg) ? '#FFF8F0' : '#3A2C28');
    if (PO.cap) put(PO.cap, size, base + room * (sub ? .52 : .64)); if (sub) put(sub, size * .56, base + room * (PO.cap ? .8 : .62));
  }
  if (PO.stamp === 'film' && ds) { await fontsReady(ds); g.textAlign = 'right'; g.font = `600 ${Math.min(lw, lh) * .085}px ${PIXEL}`; g.fillStyle = '#FFB26B'; g.shadowColor = '#B5502A'; g.shadowBlur = 10; g.fillText(ds, lx + lw - 26, ly + lh - 28); g.shadowBlur = 0; }
}
VIEWS.polaroid = (_, q) => {
  if (PO?.id && q?.edit !== PO.id) { PO = poDraft; poDraft = null; }
  PO ||= newPola(); poTab = 'photo';
  const T = { photo: ['รูป', 'image'], frame: ['กรอบ', 'frame'], filter: ['ฟิลเตอร์', 'sun'], sticker: ['สติกเกอร์', 'sticker'], text: ['ข้อความ', 'type'] };
  return { title: 'Polaroid Studio', back: PO.id ? '#/memories?tab=polas' : '#/memories', html: `<div class="studio"><div class="tools"><h1>${PO.id ? 'แก้โพลารอยด์' : 'Polaroid Studio'}</h1><div class="po-l" role="group" aria-label="รูปแบบ">${Object.entries(LAYOUTS).map(([k, l]) => `<button type="button" class="chip" data-act="poLay" data-v="${k}" aria-pressed="${PO.layout === k}"><i class="frm mini-${k}">${'<b></b>'.repeat(l.cells.length)}</i>${l.th}</button>`).join('')}</div></div>
    <div class="canvas-w bare"><canvas id="cv" tabindex="0" aria-label="โพลารอยด์ ลากรูปหรือสติกเกอร์เพื่อจัดตำแหน่ง"></canvas></div><div class="tools">
    <label class="fld"><span>ซูมรูป</span><input type="range" id="po-z" min="1" max="3" step=".05" value="1"></label>
    <div class="tabs small" id="po-t">${Object.entries(T).map(([k, [l, i]], n) => `<button type="button" data-act="poTab" data-k="${k}" aria-pressed="${!n}">${ic(i, 19)}${l}</button>`).join('')}</div><div id="po-b"></div>
    <div class="acts end">${btn('บันทึกลงเครื่อง', 'poExport', { icon: 'download', kind: 'soft' })}${btn('แชร์', 'poShare', { icon: 'share', kind: 'soft' })}</div></div></div>${editBar('poSave', 'poCancel')}`,
    mount() {
      if (q?.edit && PO.id !== q.edit) return void setTimeout(() => go('#/memories?tab=polas'));
      let from; const start = (x, y) => { const i = poShape().cells.findIndex(([a, b, w, h]) => x > a && x < a + w && y > b && y < b + h); if (i < 0) return false; PO.act = i; from = { ...PO.ph[i] }; $('#po-z').value = from.z; if (poTab === 'photo') poPanel(); return true; };
      stage = new Stage($('#cv'), { size: () => { const s = poShape(); return [s.w, s.h]; }, back: poBack, objs: PO.objs, drag: { start, move(dx, dy) { Object.assign(PO.ph[PO.act], { x: from.x + dx, y: from.y + dy }); stage.draw(); } } });
      // แถบซูมกว้างเท่าแผ่นกระดาษ (แคนวาสมีขอบ PM รอบแผ่น)
      new ResizeObserver(() => { const z = $('#po-z'); if (z) z.parentNode.style.width = `${$('#cv').offsetWidth * LAYOUTS[PO.layout].w / poShape().w}px`; }).observe($('#cv')); // ออกจากหน้าแล้ว observer ยังยิงได้อีกครั้ง
      $('#po-z').oninput = e => { PO.ph[PO.act].z = +e.target.value; stage.draw(); };
      poPanel();
    } };
};
const POP = {
  photo(p, n) { return `${n > 1 ? `<div class="chips four">${Array.from({ length: n }, (_, i) => chip(`ช่อง ${i + 1}`, i === PO.act, 'poCell', { i })).join('')}</div>` : ''}${upload('po-up')}<p class="hint">ลากรูปในกรอบเพื่อเลื่อน</p><h3>หรือลองรูปตัวอย่าง</h3>${samplePick('poSample')}`; },
  frame() { const own = !PRINTS[PO.pat] && !SOLIDS[PO.pat]; return `<h3>สีพื้น</h3><div class="solids">${Object.entries(SOLIDS).map(([c, l]) => `<button type="button" data-act="poSet" data-k="pat" data-v="${c}" aria-pressed="${PO.pat === c}" aria-label="สี${l}" title="${l}" style="--c:${c}"></button>`).join('')}</div><label class="own-c"><input type="color" id="po-c" value="${own ? PO.pat : '#F6C9D4'}"><span>เลือกสีเอง</span></label>${LAYOUTS[PO.layout].paper ? '' : `<h3>ทรงช่องรูป</h3><div class="chips cats">${Object.entries(WINS).map(([k, l]) => chip(l, PO.win === k, 'poSet', { k: 'win', v: k })).join('')}</div>`}<h3>ลาย</h3><div class="chips cats">${Object.keys(CATS).map(c => chip(c, poCat === c, 'poCat', { c })).join('')}</div><div class="prints">${printBtns()}</div>`; },
  filter() { return `<div class="filts">${Object.entries(FILTERS).map(([k, f]) => `<button type="button" data-act="poSet" data-k="filter" data-v="${k}" aria-pressed="${PO.filter === k}"><canvas data-f="${k}" width="120" height="120"></canvas>${f.th}</button>`).join('')}</div>`; },
  sticker: () => tray(),
  text() { return `<div class="form"><label class="fld"><span>เขียนใต้รูป</span><input id="po-cap" maxlength="40" value="${esc(PO.cap)}" placeholder="เช่น วันนี้อร่อยมาก"></label><fieldset><legend>ฟอนต์</legend>${drop('ฟอนต์', faceRows([]), PO.face, 'poSet', v => `data-k="face" data-v="${v}"`)}</fieldset><fieldset><legend>สีข้อความ</legend>${drop('สีข้อความ', [['', 'อัตโนมัติ', 'conic-gradient(#3A2C28 50%, #FFF8F0 0)'], ['#FFF8F0', 'ขาว'], ...Object.entries(PENS).filter(([c]) => c).map(([c, l]) => [c, l])].map(([c, l, sw]) => [c, `<i style='--c:${sw || c}'></i><small>${l}</small>`]), PO.ink, 'poSet', v => `data-k="ink" data-v="${v}"`)}</fieldset><div class="two"><label class="fld"><span>วันที่</span><input type="date" id="po-date" value="${PO.date}"></label><label class="fld"><span>สถานที่</span><input id="po-place" maxlength="30" value="${esc(PO.place)}"></label></div><fieldset><legend>ตราวันที่</legend><div class="chips">${[['none', 'ไม่ใส่'], ['film', 'บนฟิล์ม'], ['line', 'ใต้ข้อความ']].map(([v, l]) => chip(l, PO.stamp === v, 'poSet', { k: 'stamp', v })).join('')}</div></fieldset></div>`; },
};
function poPanel() {
  const n = poShape().cells.length; PO.act = Math.min(PO.act, n - 1); const p = PO.ph[PO.act];
  $('#po-z').value = PO.ph[PO.act].z;
  $('#po-b').innerHTML = POP[poTab](p, n);
  if (poTab === 'photo') {
    $$('[data-up=po-up]').forEach(i => i.onchange = async e => { try { Object.assign(PO.ph[PO.act], { src: await readPhoto(e.target.files[0], 1400), z: 1, x: 0, y: 0 }); if (PO.act < n - 1) PO.act++; poPanel(); stage.draw(); } catch (x) { toast(x.message, 'bad'); } e.target.value = ''; });
    
  }
  if (poTab === 'frame') {
    $('#po-c').oninput = e => { PO.pat = e.target.value; $$('#po-b [data-k=pat]').forEach(b => b.setAttribute('aria-pressed', false)); stage.draw(); };
    thumbs();
  }
  if (poTab === 'filter') loadImg(p.src).then(im => $$('[data-f]').forEach(c => shot(c.getContext('2d'), im, c.dataset.f, 0, 0, 120, 120, 1, 0, 0, 160))).catch(() => {});
  if (poTab === 'text') for (const k of ['cap', 'date', 'place']) $(`#po-${k}`).oninput = e => { PO[k] = e.target.value; stage.draw(); };
}
Object.assign(ACT, {
  poTab(el) { poTab = el.dataset.k; $$('#po-t button').forEach(b => b.setAttribute('aria-pressed', b === el)); poPanel(); },
  poCell(el) { PO.act = +el.dataset.i; poPanel(); },
  poSample(el) { Object.assign(PO.ph[PO.act], { src: el.dataset.src, z: 1, x: 0, y: 0 }); stage.draw(); },
  poLay(el) { // สติกเกอร์อยู่ตำแหน่งเดิมเทียบกับแผ่น
    const a = poShape(); PO.layout = el.dataset.v; PO.act = 0; const b = poShape(); PO.objs.forEach(o => { o.x *= b.w / a.w; o.y *= b.h / a.h; });
    $$('[data-act=poLay]').forEach(x => x.setAttribute('aria-pressed', x === el)); poPanel(); return stage.draw();
  },
  poCat(el) { poCat = el.dataset.c; $$('#po-b [data-act=poCat]').forEach(b => b.setAttribute('aria-pressed', b === el)); $('#po-b .prints').innerHTML = printBtns(); thumbs(); },
  poSet(el) {
    const { k, v } = el.dataset; PO[k] = v; if (k === 'pat' && !LAYOUTS[PO.layout].paper) PO.win = PRINTS[v]?.[3] || (PRINTS[v] ? 'rect' : PO.win);
    for (const key of new Set([k, 'pat', 'win'])) $$(`#po-b [data-act=poSet][data-k=${key}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === PO[key]));
    return stage.draw();
  },
  async poSave() {
    try {
      const { id: old, ...state } = PO;
      const c = await poCut(LAYOUTS[PO.layout].out);
      if (!await savePola(c, { cap: state.cap, date: state.date, place: state.place }, state, old)) return;
      PO = old ? poDraft : null; poDraft = null; go('#/memories?tab=polas'); toast(old ? 'แก้โพลารอยด์แล้ว' : 'บันทึกลงความทรงจำแล้ว');
    } catch { toast('บันทึกรูปนี้ไม่ได้ ลองเปลี่ยนรูปแล้วบันทึกอีกครั้ง', 'bad'); }
  },
  poCancel() { askDrop(poDirty(), 'poDrop'); },
  poDrop() { PO = PO?.id ? poDraft : null; poDraft = null; closeSheet(); go('#/memories?tab=polas'); },
  poExport: () => poOut(downloadFile),
  poShare: () => poOut(shareFile),
});
