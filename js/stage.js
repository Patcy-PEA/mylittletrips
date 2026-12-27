/* เครื่องมือภาพที่ Polaroid และ Diary ใช้ร่วมกัน: โหลดรูป ฟิลเตอร์ และผืนวาดที่ลากได้ */
const loaded = new Map();
function loadImg(src) {
  if (!loaded.has(src)) loaded.set(src, new Promise((ok, no) => {
    const i = new Image(); if (/^https/.test(src)) i.crossOrigin = 'anonymous';
    i.onload = () => ok(i); i.onerror = () => { loaded.delete(src); no(new Error('โหลดรูปไม่ได้')); }; i.src = src;
  }));
  return loaded.get(src);
}
const newCanvas = (width, height) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) });
async function readPhoto(file, max = 1000) {
  if (!file?.type.startsWith('image/')) throw new Error('เลือกไฟล์รูปภาพ เช่น JPG หรือ PNG');
  const url = URL.createObjectURL(file);
  try {
    const i = await loadImg(url), k = Math.min(1, max / Math.max(i.width, i.height)), c = newCanvas(i.width * k, i.height * k);
    c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .82);
  } catch { throw new Error('เปิดรูปนี้ไม่ได้ ลองไฟล์ JPG หรือ PNG'); } finally { URL.revokeObjectURL(url); loaded.delete(url); }
}
const HAND = 'Mali', PIXEL = '"Jersey 10"', INK = '#5A443C';
const fontsReady = text => Promise.all([`600 40px ${HAND}`, `400 40px ${HAND}`, `600 40px ${PIXEL}`].map(f => document.fonts.load(f, text || 'กA1'))).catch(() => {});

// b สว่าง, c คอนทราสต์, s ความสด, rgb สี, f เฟด, n เกรน, p จำนวนพิกเซลด้านสั้น, pal จานสี
// ฟิล์มโพลารอยด์: lo/hi สีของเงากับไฮไลต์, g แสงฟุ้ง, v ขอบมืด, leak แสงรั่ว (คำนวณเองเพื่อให้ Safari ใช้ได้)
const FILTERS = {
  flash: { th: 'ฟิล์มแฟลช', b: -8, c: 1.24, s: .84, lo: [22, 12, 9], hi: [250, 249, 238], n: 11, g: .16, v: .42 },
  none: { th: 'ต้นฉบับ' },
  pola: { th: 'โพลารอยด์', b: 20, c: 1.1, s: .92, lo: [38, 32, 42], hi: [255, 250, 230], n: 16, g: .28, v: .24 },
  polaold: { th: 'โพลาเก่า', b: 20, c: 1, s: .68, lo: [72, 54, 48], hi: [255, 241, 204], n: 22, g: .32, v: .28 },
  polasea: { th: 'โพลาฟ้า', b: 20, c: 1.06, s: .82, lo: [28, 50, 70], hi: [248, 253, 242], n: 16, g: .28, v: .22 },
  polasun: { th: 'โพลาแสงรั่ว', b: 18, c: 1.06, s: .95, lo: [48, 32, 38], hi: [255, 248, 224], n: 16, g: .3, v: .2, leak: true },
  bit: { th: 'Pixel', b: 6, c: 1.12, s: 1.25, rgb: [6, 0, 5], p: 88 },
  bitpastel: { th: 'Pixel พาสเทล', b: 16, c: 1.12, s: 1.2, rgb: [6, 0, 4], p: 88, pal: ['3E2A2C', '5A443C', '8D756A', 'B08D78', 'D9B99B', 'F1DCC0', 'FFF8F0', 'FFFFFF', 'F4C8D2', 'E8A2B4', 'C9738A', '8E4A5E', 'F8E5A6', 'EFC46B', 'D08A45', '9A5A34', 'CFE3BE', '94BC8E', '5C8468', '6E7F45', 'A9B56A', 'C5E0F0', '8DB8DA', '56799F', 'D6CBEA', 'A08CC4', '4A4460'] },
  peach: { th: 'พีชนม', b: 10, c: .92, s: .9, rgb: [12, 2, 4], f: 16, n: 6 },
  seoul: { th: 'โซลฟิล์ม', b: 4, c: .95, s: .82, rgb: [-4, 4, 10], f: 14, n: 12 },
  cream: { th: 'ครีมอุ่น', b: 8, c: .94, s: .85, rgb: [12, 7, -8], f: 12, n: 8 },
  mint: { th: 'มิ้นต์', b: 8, c: .92, s: .8, rgb: [-6, 9, 5], f: 16, n: 6 },
  mono: { th: 'ขาวดำ', b: 4, c: 1.04, s: 0, rgb: [5, 1, -3], f: 10, n: 14 },
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const nearest = (pal, r, g, b) => { let best, bd = 1e9; for (const c of pal) { const d = (c[0] - r) ** 2 * .3 + (c[1] - g) ** 2 * .59 + (c[2] - b) ** 2 * .3; if (d < bd) { bd = d; best = c; } } return best; };
const fcache = new Map();
function filtered(im, id, max = 940) {
  const key = im.src.length + im.src.slice(-90) + id + max;
  if (fcache.has(key)) return fcache.get(key);
  const F = { b: 0, c: 1, s: 1, rgb: [0, 0, 0], f: 0, n: 0, ...FILTERS[id] }, k = Math.min(1, F.p ? Math.min(F.p, max / 3.4) / Math.min(im.width, im.height) : max / Math.max(im.width, im.height)), c = newCanvas(im.width * k, im.height * k), g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
  if (F.g) { // เลนส์พลาสติก: ฟุ้งด้วยภาพย่อที่ขยายกลับ
    const s = newCanvas(c.width / 14, c.height / 14); s.getContext('2d').drawImage(c, 0, 0, s.width, s.height);
    g.globalAlpha = F.g; g.drawImage(s, 0, 0, c.width, c.height); g.globalAlpha = 1;
  }
  if (id !== 'none') {
    const px = g.getImageData(0, 0, c.width, c.height), d = px.data, pal = F.pal?.map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))); let n = 0;
    for (let i = 0; i < d.length; i += 4) {
      const l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, q = i / 4, dith = F.p ? (BAYER[(q % c.width) % 4 + ((q / c.width | 0) % 4) * 4] / 16 - .47) * (pal ? 14 : 12) : 0;
      n = n * .45 + (Math.random() - .5) * F.n; // เกรนจับเป็นเม็ด ไม่ใช่จุดเดี่ยว
      for (let j = 0; j < 3; j++) {
        let v = ((l + (d[i + j] - l) * F.s) - 128) * F.c + 128 + F.b + F.rgb[j] + n + dith;
        v = clamp(v, 0, 255); v = F.lo ? F.lo[j] + (F.hi[j] - F.lo[j]) * v / 255 : v * (1 - F.f / 255) + F.f;
        d[i + j] = F.p && !pal ? Math.round(v / 28.33) * 28.33 : v;
      }
      if (pal) { const m = nearest(pal, d[i], d[i + 1], d[i + 2]); d[i] = m[0]; d[i + 1] = m[1]; d[i + 2] = m[2]; }
    }
    g.putImageData(px, 0, 0);
  }
  if (fcache.size > 40) fcache.clear();
  fcache.set(key, c); return c;
}
/** วางรูปพร้อมฟิลเตอร์ลงช่อง: ขอบมืดกับแสงรั่ววาดตามช่อง จึงอยู่ครบไม่ว่าจะซูมหรือเลื่อนรูป */
function shot(g, im, id, x, y, w, h, z, ox, oy, max) {
  const F = FILTERS[id]; g.imageSmoothingEnabled = !F.p; cover(g, filtered(im, id, max), x, y, w, h, z, ox, oy); g.imageSmoothingEnabled = true;
  const glow = (cx, cy, r0, r, stops) => { const a = g.createRadialGradient(cx, cy, r0, cx, cy, r); stops.forEach(([p, c]) => a.addColorStop(p, c)); g.fillStyle = a; g.fillRect(x, y, w, h); };
  if (F.leak) { g.save(); g.globalCompositeOperation = 'screen'; glow(x + w, y + h * .3, 0, w * .62, [[0, 'rgba(255,150,80,.85)'], [.35, 'rgba(255,110,90,.5)'], [1, 'rgba(255,90,110,0)']]); glow(x, y + h, 0, w * .4, [[0, 'rgba(255,190,110,.5)'], [1, 'rgba(255,160,110,0)']]); g.restore(); }
  if (F.v) glow(x + w / 2, y + h / 2, Math.min(w, h) * .36, Math.hypot(w, h) * .54, [[0, 'rgba(38,24,28,0)'], [1, `rgba(38,24,28,${F.v})`]]);
}
function cover(g, im, x, y, w, h, zoom = 1, ox = 0, oy = 0) {
  const k = Math.max(w / im.width, h / im.height) * zoom, iw = im.width * k, ih = im.height * k;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.drawImage(im, x + (w - iw) / 2 + clamp(ox, -(iw - w) / 2, (iw - w) / 2), y + (h - ih) / 2 + clamp(oy, -(ih - h) / 2, (ih - h) / 2), iw, ih); g.restore();
}
const pxBox = (g, x, y, w, h, fill, b = 6) => { g.fillStyle = INK; g.fillRect(x - b, y, w + b * 2, h); g.fillRect(x, y - b, w, h + b * 2); g.fillStyle = fill; g.fillRect(x, y, w, h); };
function paintPhoto(g, im, w, h, cap) {
  const p = w * .05; pxBox(g, -w / 2, -h / 2, w, h, '#FFFCF8', 5);
  g.fillStyle = '#F4C8D2'; g.fillRect(-w / 2 + p, -h / 2 + p, w - p * 2, h * .8);
  if (im) cover(g, im, -w / 2 + p, -h / 2 + p, w - p * 2, h * .8);
  if (cap) { g.fillStyle = INK; g.font = `600 ${w * .068}px ${HAND}`; g.textAlign = 'center'; g.fillText(cap, 0, h / 2 - h * .05, w - p * 2); }
}
function wrapText(g, text, width) {
  const seg = window.Intl?.Segmenter ? [...new Intl.Segmenter('th', { granularity: 'word' }).segment(text)].map(s => s.segment) : [...text], out = [''];
  for (const s of seg) {
    if (/^\r?\n$/.test(s)) { out.push(''); continue; }
    const last = out[out.length - 1];
    if (last && g.measureText(last + s).width > width) out.push(s.trimStart()); else out[out.length - 1] += s;
  }
  return out;
}

const stickerSrc = id => {
  if (id?.startsWith('us:')) return usSrc(id);
  if (id?.startsWith('my:')) return myStickers().find(s => s.id === id.slice(3))?.src || '';
  if (id?.startsWith('me:')) { try { return Pixel.charUrl(JSON.parse(id.slice(3).replace(/”/g, '"'))); } catch { return ''; } }
  return Object.hasOwn(SPR, id) ? SPR[id] : '';
};
/** ผืนวาด: ลาก หมุน ย่อขยาย ลบ ได้ทั้งเมาส์ นิ้ว และคีย์บอร์ด */
class Stage {
  constructor(cv, { size, back, objs, changed = () => {}, picked = () => {}, drag, still }) {
    Object.assign(this, { cv, size, back, objs, changed, picked, drag, sel: null, imgs: new Map(), tick: 0 });
    if (!still) { cv.onpointerdown = e => this.down(e); cv.onkeydown = e => this.key(e); }
    this.draw();
  }
  src(o) { return o.t === 'photo' ? o.src : stickerSrc(o.id); }
  img(o) { return this.imgs.get(this.src(o)); }
  dim(o) { if (o.t === 'photo' && !o.bare) return [o.w, o.w * 1.14]; const i = this.img(o); return [o.w, i ? o.w * i.height / i.width : o.w]; }
  async need() { await Promise.all(this.objs.map(async o => { const s = this.src(o); if (s && !this.imgs.get(s)) this.imgs.set(s, await loadImg(s).catch(() => null)); })); }
  async draw() {
    const n = ++this.tick; await this.need();
    const [w, h] = this.size(), off = newCanvas(w, h); await this.back(off.getContext('2d'), w, h);
    if (n === this.tick) { this.bg = off; this.flat(); }
  }
  flat(clean) {
    const { cv, bg } = this; if (!bg) return;
    if (cv.width !== bg.width || cv.height !== bg.height) { cv.width = bg.width; cv.height = bg.height; }
    const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(bg, 0, 0);
    for (const o of this.objs) {
      const [w, h] = this.dim(o), i = this.img(o);
      g.save(); g.translate(o.x, o.y); g.rotate(o.r * Math.PI / 180);
      if (o.t === 'photo' && !o.bare) paintPhoto(g, i, w, h, o.cap); else if (i) { g.imageSmoothingQuality = 'high'; g.drawImage(i, -w / 2, -h / 2, w, h); }
      if (!clean && o === this.sel) this.handles(g, w, h);
      g.restore();
    }
  }
  handles(g, w, h) {
    g.strokeStyle = '#B9667C'; g.lineWidth = 4; g.setLineDash([14, 10]); g.strokeRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16); g.setLineDash([]);
    const x = w / 2 + 8; pxBox(g, x - 22, -h / 2 - 30, 44, 44, '#FFFCF8', 5); pxBox(g, x - 22, h / 2 - 14, 44, 44, '#F4C8D2', 5);
    g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); const a = -h / 2 - 8, b = h / 2 + 8;
    g.moveTo(x - 10, a - 10); g.lineTo(x + 10, a + 10); g.moveTo(x + 10, a - 10); g.lineTo(x - 10, a + 10);
    g.moveTo(x - 10, b - 10); g.lineTo(x + 10, b + 10); g.moveTo(x + 10, b - 3); g.lineTo(x + 10, b + 10); g.lineTo(x - 3, b + 10); g.stroke();
  }
  at(e) { const r = this.cv.getBoundingClientRect(); return [(e.clientX - r.left) * this.cv.width / r.width, (e.clientY - r.top) * this.cv.height / r.height]; }
  local(o, x, y) { const a = -o.r * Math.PI / 180, dx = x - o.x, dy = y - o.y; return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; }
  pick(o) { this.sel = o; this.flat(); this.picked(o); }
  down(e) {
    const [x, y] = this.at(e), s = this.sel, grab = 34 * this.cv.width / this.cv.getBoundingClientRect().width; let mode = 'move', o;
    if (s) {
      const [lx, ly] = this.local(s, x, y), [w, h] = this.dim(s), near = b => Math.hypot(lx - w / 2 - 8, ly - b) < Math.max(40, Math.min(grab, 70));
      if (near(-h / 2 - 8)) return this.remove();
      if (near(h / 2 + 8)) { mode = 'size'; o = s; }
    }
    o ||= [...this.objs].reverse().find(q => { const [lx, ly] = this.local(q, x, y), [w, h] = this.dim(q); return Math.abs(lx) < w / 2 && Math.abs(ly) < h / 2; });
    if (!o) { if (s) this.pick(null); if (!this.drag?.start(x, y)) return; mode = 'back'; }
    e.preventDefault(); const cv = this.cv; cv.setPointerCapture(e.pointerId); cv.focus({ preventScroll: true });
    if (o && o !== s) { this.objs.push(this.objs.splice(this.objs.indexOf(o), 1)[0]); this.pick(o); }
    const from = { ...o }, d0 = o && Math.max(1, Math.hypot(x - o.x, y - o.y)), a0 = o && Math.atan2(y - o.y, x - o.x);
    cv.onpointermove = ev => {
      const [mx, my] = this.at(ev);
      if (mode === 'back') return this.drag.move(mx - x, my - y);
      if (mode === 'move') { o.x = clamp(from.x + mx - x, 0, cv.width); o.y = clamp(from.y + my - y, 0, cv.height); }
      else { o.w = clamp(from.w * Math.hypot(mx - o.x, my - o.y) / d0, 50, 1000); o.r = from.r + (Math.atan2(my - o.y, mx - o.x) - a0) * 180 / Math.PI; const q = Math.round(o.r / 90) * 90; if (Math.abs(o.r - q) < 3) o.r = q; }
      this.flat();
    };
    cv.onpointerup = cv.onpointercancel = () => { cv.onpointermove = cv.onpointerup = cv.onpointercancel = null; this.changed(); };
  }
  key(e) {
    const o = this.sel; if (!o) return; const m = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
    if (m) { o.x += m[0]; o.y += m[1]; }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); return this.remove(); }
    else if (e.key === '+' || e.key === '=') o.w = Math.min(1000, o.w * 1.08); else if (e.key === '-') o.w = Math.max(50, o.w / 1.08);
    else if (e.key === '[') o.r -= 5; else if (e.key === ']') o.r += 5; else return;
    e.preventDefault(); this.flat(); this.changed();
  }
  async add(o) { this.objs.push(o); await this.need(); this.pick(o); this.changed(); }
  remove() { const i = this.objs.indexOf(this.sel); if (i >= 0) this.objs.splice(i, 1); this.pick(null); this.changed(); }
  async snap(w) { await this.draw(); this.flat(true); const k = (w || this.cv.width) / this.cv.width, c = newCanvas(this.cv.width * k, this.cv.height * k); c.getContext('2d').drawImage(this.cv, 0, 0, c.width, c.height); this.flat(); return c; }
}
let stage;
async function exportImg(name, make = () => stage.snap()) {
  try {
    const c = await make(), b = await new Promise(r => c.toBlob(r, 'image/png')), f = new File([b], name, { type: 'image/png' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch { /* ผู้ใช้ปิดเอง */ } return; }
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('ดาวน์โหลดรูปแล้ว');
  } catch { toast('ส่งออกรูปไม่ได้ ลองเปลี่ยนรูปแล้วส่งออกอีกครั้ง', 'bad'); }
}
const mates = () => [...new Map(crewAll().map(m => [JSON.stringify(Pixel.clean(m.char)), m])).entries()].slice(0, 8);
const trayBody = k => k === 'ของฉัน' ? mineBody() : (k === 'ตัวจิ๋ว' ? usBody() + `<p class="st-h">ท่าเดี่ยว</p>` + mates().map(([c, m]) => `<button type="button" data-act="stick" data-id="${esc('me:' + c)}" aria-label="ตัวจิ๋วของ ${esc(m.name)}"><img src="${Pixel.charUrl(m.char)}" alt=""></button>`).join('') : '')
  + PACK[k].map((s, i) => `<button type="button" data-act="stick" data-id="${s}" aria-label="สติกเกอร์${k} ${i + 1}"><img src="${SPR[s]}" alt=""></button>`).join('');
const tray = () => { const ks = Object.keys(PACK); return `<div class="packs" id="tray-t">${packTabs(ks, 'trayTab')}</div><div class="tray" id="tray">${trayBody(ks[0])}</div><p class="hint">ลากปุ่มมุมขวาล่างเพื่อหมุนและย่อขยาย หรือใช้ลูกศร + - [ ] บนคีย์บอร์ด</p>`; };
ACT.trayTab = el => { $$('#tray-t .chip').forEach(c => c.setAttribute('aria-pressed', c === el)); $('#tray').innerHTML = trayBody(el.dataset.k); };
ACT.stick = el => { const id = el.dataset.id, j = () => (Math.random() - .5) * 140, wide = /^(me|us):/.test(id) || PACK['กระดาษ'].includes(id); stage.add({ t: 'sticker', id, x: stage.cv.width / 2 + j(), y: stage.cv.height / 2 + j(), w: wide ? 290 : 190, r: 0 }); };
const SAMPLES = [101, 12, 54, 28, 51, 42, 104, 16, 72, 40, 0, 77];
/** แถบล่างของหน้าแต่ง: บันทึกหรือยกเลิก ติดจออยู่เสมอ */
const editBar = (yes, no) => `<div class="savebar dirty edit">${btn('ยกเลิก', no, { kind: 'ghost' })}${btn('บันทึก', yes, { icon: 'check' })}</div>`;
/** มีของแก้ไว้แล้วกดยกเลิก ถามก่อนทิ้ง */
const askDrop = (changed, act) => changed ? sheet('ทิ้งที่แก้ไว้ไหม', `<p>สิ่งที่แต่งรอบนี้จะหายไป</p><div class="sheet-foot">${btn('แต่งต่อ', 'closeSheet', { kind: 'ghost' })}${btn('ทิ้ง', act)}</div>`) : ACT[act]();
/** รายการเลื่อนลงที่แต่ละแถวโชว์หน้าตาจริง (select ของเครื่องแสดงฟอนต์กับสีไม่ได้) */
const drop = (label, rows, cur, act, data) => `<details class="drop"><summary aria-label="เลือก${label}">${(rows.find(r => r[0] === cur) || rows[0])[1]}</summary><div class="drop-list" role="group" aria-label="${label}">${rows.map(([v, html]) => `<button type="button" data-act="${act}" ${data(v)} aria-pressed="${v === cur}">${html}</button>`).join('')}</div></details>`;
// เลือกแล้วย้ายค่าขึ้นหัวรายการแล้วพับ; แตะข้างนอกหรือกด Esc ก็พับ
document.addEventListener('click', e => {
  const b = e.target.closest?.('.drop-list button'), d = e.target.closest?.('.drop');
  if (b) { d.querySelector('summary').innerHTML = b.innerHTML; $$('button', d).forEach(x => x.setAttribute('aria-pressed', x === b)); d.open = false; }
  $$('.drop[open]').forEach(x => { if (x !== d) x.open = false; });
});
document.addEventListener('keydown', e => { const d = e.key === 'Escape' && e.target.closest?.('.drop[open]'); if (d) { d.open = false; d.querySelector('summary').focus(); } });
const samplePick = act => `<div class="samples">${SAMPLES.map((n, i) => `<button type="button" data-act="${act}" data-src="${photoUrl(n, 900)}" aria-label="รูปตัวอย่าง ${i + 1}">${img(n, 160)}</button>`).join('')}</div>`;
/* ถ่ายรูป = เปิดกล้องของเครื่อง (บนคอมจะเป็นหน้าเลือกไฟล์) อัปโหลด = เลือกรูปที่มีอยู่ ทั้งสองช่องใช้ตัวรับเดียวกันผ่าน data-up */
const upload = id => `<div class="shots"><label class="btn">${ic('camera', 19)}<span>ถ่ายรูป</span><input class="vh" type="file" accept="image/*" capture="environment" data-up="${id}" id="${id}-cam"></label><label class="btn">${ic('image', 19)}<span>อัปโหลดรูป</span><input class="vh" type="file" accept="image/*" data-up="${id}" id="${id}"></label></div>`;
