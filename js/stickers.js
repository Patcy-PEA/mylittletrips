/* สติกเกอร์เพิ่ม: พวกเรา (ท่าตามความสัมพันธ์), ฟ้าพาสเทลวาดเอง, และรูปที่แนบเองเก็บในเครื่อง */

// ---------- ฟ้าพาสเทล ----------
(() => {
  const BLUE = '#9CC4F0', DEEP = '#4F6FAE', PALE = '#DCEBFB', PINK = '#F6C3D6';
  const art = {
    cloud(g) { g.beginPath(); for (const [x, y, r] of [[-48, 12, 36], [-10, -16, 48], [38, -4, 40], [58, 22, 28], [0, 22, 40]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } stroke(g, DEEP, 12); g.fillStyle = '#FFFFFF'; g.fill(); g.fillStyle = PINK; oval(g, -30, 16, 11, 7); oval(g, 34, 16, 11, 7); g.fillStyle = DEEP; oval(g, -15, 4, 5, 7); oval(g, 19, 4, 5, 7); },
    bow(g) { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-30, -52, -90, -44, -80, 0); g.bezierCurveTo(-90, 40, -30, 44, 0, 0); g.bezierCurveTo(30, -52, 90, -44, 80, 0); g.bezierCurveTo(90, 40, 30, 44, 0, 0); g.moveTo(-6, 8); g.lineTo(-42, 70); g.lineTo(-12, 62); g.closePath(); g.moveTo(6, 8); g.lineTo(42, 70); g.lineTo(12, 62); g.closePath(); stroke(g, DEEP, 10); g.fillStyle = BLUE; g.fill(); g.beginPath(); g.ellipse(0, 0, 17, 20, 0, 0, TAU); stroke(g, DEEP, 7); g.fillStyle = PALE; g.fill(); },
    heart(g) { heartPath(g, 66); stroke(g, DEEP, 12); g.fillStyle = BLUE; g.fill(); g.fillStyle = '#FFFFFF'; oval(g, -34, -24, 13, 9, -.6); },
    star(g) { starPath(g, 76, 40); stroke(g, DEEP, 12); g.fillStyle = '#FFF2B8'; g.fill(); g.fillStyle = DEEP; oval(g, -14, 0, 5, 7); oval(g, 14, 0, 5, 7); g.beginPath(); g.arc(0, 8, 9, .3, Math.PI - .3); stroke(g, DEEP, 4); },
    drink(g) { g.beginPath(); g.moveTo(12, -82); g.lineTo(2, -20); stroke(g, DEEP, 9); g.beginPath(); g.moveTo(-42, -46); g.lineTo(42, -46); g.lineTo(30, 72); g.lineTo(-30, 72); g.closePath(); stroke(g, DEEP, 11); g.fillStyle = PALE; g.fill(); g.fillStyle = BLUE; g.fillRect(-34, -8, 68, 50); g.fillStyle = '#FFFFFF'; heartPath(g, 18); g.translate(0, 14); heartPath(g, 18); g.fill(); g.translate(0, -14); g.fillStyle = '#FFFFFF'; g.fillRect(-52, -58, 104, 16); g.strokeStyle = DEEP; g.lineWidth = 6; g.strokeRect(-52, -58, 104, 16); },
    cake(g) { g.beginPath(); g.rect(-62, -8, 124, 66); stroke(g, DEEP, 11); g.fillStyle = PALE; g.fill(); g.fillStyle = BLUE; g.fillRect(-62, 22, 124, 14); g.beginPath(); g.moveTo(-64, -8); for (let i = 0; i < 6; i++) g.arc(-53 + i * 21.200, -8, 11, Math.PI, 0, true); g.closePath(); g.fillStyle = '#FFFFFF'; g.fill(); g.beginPath(); g.moveTo(-64, -10); g.quadraticCurveTo(0, -56, 64, -10); stroke(g, DEEP, 8); g.fill(); g.fillStyle = '#EE7280'; oval(g, 0, -40, 17, 16); },
    camera(g) { g.beginPath(); g.roundRect(-72, -38, 144, 96, 18); stroke(g, DEEP, 11); g.fillStyle = BLUE; g.fill(); g.fillStyle = PALE; g.fillRect(-52, -58, 38, 20); g.beginPath(); g.arc(0, 12, 34, 0, TAU); stroke(g, DEEP, 9); g.fillStyle = '#FFFFFF'; g.fill(); g.fillStyle = DEEP; oval(g, 0, 12, 19, 19); g.fillStyle = '#FFFFFF'; oval(g, -7, 5, 6, 6); g.fillStyle = PINK; oval(g, 48, -16, 10, 10); },
    flower(g) { petals(g, 6, 82, 27, DEEP); petals(g, 6, 73, 20, PALE); g.fillStyle = '#FFF2B8'; oval(g, 0, 0, 21, 21); },
  };
  for (const [k, draw] of Object.entries(art)) {
    const c = newCanvas(200, 200), g = c.getContext('2d'); g.translate(100, 100); g.lineJoin = 'round';
    g.shadowColor = '#FFFFFF'; g.shadowBlur = 0; draw(g);
    // ขอบขาวรอบสติกเกอร์
    const o = newCanvas(214, 214), q = o.getContext('2d'); for (let a = 0; a < 16; a++) q.drawImage(c, 7 + Math.cos(a / 16 * TAU) * 6, 7 + Math.sin(a / 16 * TAU) * 6);
    q.globalCompositeOperation = 'source-in'; q.fillStyle = '#FFFFFF'; q.fillRect(0, 0, 214, 214); q.globalCompositeOperation = 'source-over'; q.drawImage(c, 7, 7);
    SPR['bl_' + k] = o.toDataURL();
  }
  PACK['ฟ้าพาสเทล'] = Object.keys(art).map(k => 'bl_' + k); PACK_PIX['ฟ้าพาสเทล'] = 'bl_cloud';
  PACK['ของฉัน'] = []; PACK_PIX['ของฉัน'] = 'bl_camera';
})();

// ---------- รูปของฉัน ----------
const myStickers = () => S.stickers ||= [];
const mineBody = () => `<label class="st-add">${ic('plus', 22)}<span>แนบรูป</span><input class="vh" type="file" id="my-st" accept="image/*"></label>`
  + myStickers().map(s => `<span class="st-mine"><button type="button" data-act="stick" data-id="my:${s.id}" aria-label="สติกเกอร์ของฉัน"><img src="${s.src}" alt=""></button><button type="button" class="st-x" data-act="myDel" data-id="${s.id}" aria-label="ลบสติกเกอร์นี้">${ic('x', 14)}</button></span>`).join('');
/** ย่อเป็น PNG/WebP เพื่อคงพื้นโปร่งใสไว้ */
async function shrinkSticker(file) {
  const im = await createImageBitmap(file), k = Math.min(1, 320 / Math.max(im.width, im.height)), c = newCanvas(Math.max(1, Math.round(im.width * k)), Math.max(1, Math.round(im.height * k)));
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/webp', .9);
}
document.addEventListener('change', async e => {
  if (e.target.id !== 'my-st' || !e.target.files[0]) return;
  const box = e.target.closest('.tray'), f = e.target.files[0]; e.target.value = '';
  try { myStickers().unshift({ id: uid(), src: await shrinkSticker(f) }); } catch { return toast('เปิดรูปนี้ไม่ได้ ลองรูปอื่น', 'bad'); }
  if (!save()) return void S.stickers.shift();
  box.innerHTML = mineBody(); toast('เพิ่มสติกเกอร์แล้ว แตะเพื่อวาง');
});
ACT.myDel = el => {
  const was = [...myStickers()], box = el.closest('.tray'); S.stickers = was.filter(s => s.id !== el.dataset.id); save(); box.innerHTML = mineBody();
  toast('ลบสติกเกอร์แล้ว', 'ok', () => { S.stickers = was; save(); if (box.isConnected) box.innerHTML = mineBody(); });
};

// ---------- พวกเรา ----------
/** ท่าต่อความสัมพันธ์: [ชื่อท่า, ตัวซ้าย [x, y, เอียง], ตัวขวา, ของประดับ [สปรไรต์, x, y, กว้าง]] ; y นับลงจากบน */
const DUO = {
  love: [
    ['อิงกัน', [-48, 0, .1], [48, 0, -.1], [['g12', 0, -126, 62]]],
    ['ถือหัวใจด้วยกัน', [-74, 0, 0], [74, 0, 0], [['bl_heart', 0, 52, 78]]],
    ['ขี่หลัง', [26, -54, .06], [-12, 8, -.05], [['g12', -82, -104, 38], ['g12', 92, -132, 28]]],
    ['ซบไหล่', [-40, 6, .26], [44, 0, -.02], [['g12', -86, -110, 34], ['g12', -112, -70, 22]]],
  ],
  friend: [
    ['ยืนคู่', [-66, 0, 0], [66, 0, 0], [['bl_star', 0, -112, 46]]],
    ['กระโดด', [-72, -22, -.17], [72, -22, .17], [['bl_star', -124, -96, 34], ['bl_star', 124, -110, 42], ['bl_flower', 0, -126, 34]]],
    ['เอียงหัวชนกัน', [-52, 0, .16], [52, 0, -.16], [['bl_flower', 0, -124, 46]]],
  ],
  family: [
    ['ครอบครัว', [-58, 0, .04], [58, 0, -.04], [['g12', 0, -122, 46]]],
    ['โอบกัน', [-38, -8, .08], [38, 8, -.08], [['bl_cloud', 0, -128, 76]]],
  ],
  other: [['ถ่ายรูปคู่', [-66, 0, 0], [66, 0, 0], [['bl_camera', 0, 58, 62]]]],
};
function usArt(rel, p, chars) {
  const c = newCanvas(420, 340), g = c.getContext('2d'), who = chars.map(x => Pixel.char(x)); g.imageSmoothingQuality = 'high';
  const body = (im, x, y, r) => { const h = 250, w = h * im.width / im.height; g.save(); g.translate(210 + x, 205 + y + h * .35); g.rotate(r); g.drawImage(im, -w / 2, -h * .85, w, h); g.restore(); };
  const deco = list => list.forEach(([s, x, y, w]) => { const im = Pixel.IM[s]; if (im) g.drawImage(im, 210 + x - w / 2, 190 + y - w * im.height / im.width / 2, w, w * im.height / im.width); });
  if (rel === 'all') { // ทุกคนเรียงแถว คนกลางอยู่หน้า
    const n = who.length, gap = Math.min(92, 300 / Math.max(1, n - 1));
    who.map((im, i) => [im, (i - (n - 1) / 2) * gap, i % 2 ? -18 : 6, i % 2]).sort((a, b) => b[3] - a[3]).forEach(([im, x, y]) => body(im, x, y, 0));
    deco([['g12', 0, -128, 42]]);
  } else {
    const [, a, b, d] = DUO[rel][p] || DUO.other[0];
    // ท่าขี่หลัง คนหลังต้องวาดก่อน
    body(who[0], ...a); body(who[1], ...b); deco(d);
  }
  return c.toDataURL();
}
const usCache = new Map();
/** id = us:{"r":ความสัมพันธ์,"p":ท่า,"c":[ตัวละคร...]} */
function usSrc(id) {
  if (usCache.has(id)) return usCache.get(id);
  let u = '';
  try { const o = JSON.parse(id.slice(3).replace(/”/g, '"')); u = usArt(o.r, o.p, o.c); } catch { return ''; }
  if (usCache.size > 60) usCache.clear();
  usCache.set(id, u); return u;
}
const REL_TH = { love: 'กับแฟน', friend: 'กับเพื่อน', family: 'กับครอบครัว', other: 'ด้วยกัน' };
/** แถวท่าของฉันกับแต่ละคนที่เพิ่มไว้ */
function usBody() {
  const [me, ...rest] = crewAll(); if (!rest.length) return `<p class="st-h">เพิ่มแฟนหรือเพื่อนในห้องแต่งตัว แล้วจะมีท่าคู่ตรงนี้</p>`;
  const one = (r, p, c, label) => { const id = 'us:' + JSON.stringify({ r, p, c: c.map(Pixel.clean) }); return `<button type="button" data-act="stick" data-id="${esc(id)}" aria-label="${esc(label)}"><img src="${usSrc(id)}" alt=""></button>`; };
  const pairs = rest.slice(0, 5).sort((a, b) => (b.rel === 'love') - (a.rel === 'love')).map(m => {
    const r = DUO[m.rel] ? m.rel : 'friend';
    return `<p class="st-h">${REL_TH[r]} ${esc(m.name)}</p>` + DUO[r].map(([th], p) => one(r, p, [me.char, m.char], `${th} ${m.name}`)).join('');
  }).join('');
  return pairs + (rest.length > 1 ? `<p class="st-h">ทุกคน</p>${one('all', 0, [me, ...rest].slice(0, 5).map(m => m.char), 'ทุกคนด้วยกัน')}` : '');
}
