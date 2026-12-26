// วาดไอคอนแอปจากตัวละครชุดเดิม: drawIcon(ขนาด, ระยะเผื่อขอบ) คืน canvas ใช้ตอนอยากทำไอคอนใหม่
window.drawIcon = (size = 512, pad = 0) => {
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  // ท้องฟ้าไล่ม่วงอ่อนไปชมพู เป็นขั้นแบบ 8-bit มีเม็ดสลับตรงรอยต่อ
  const sky = ['#C6B4E6', '#D2C3EC', '#DCD0F0', '#EBD3E8', '#F4C8D2', '#F9D9DF']; const h = Math.ceil(N / sky.length);
  sky.forEach((col, i) => { R(col, 0, i * h, N, h); if (i) for (let x = 0; x < N; x += 4) R(col, x, i * h - 2, 2, 2); });
  const cloud = (x, y) => { R('#FFFCF8', x + 4, y, 10, 4); R('#FFFCF8', x, y + 4, 22, 6); R('#EBD3E8', x + 2, y + 10, 18, 2); };
  cloud(8, 26); cloud(100, 20); for (const [x, y] of [[20, 12], [88, 10], [92, 24], [34, 40]]) R('#FFF6DA', x, y, 2, 2);
  const o = document.createElement('canvas'); o.width = o.height = size; const q = o.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, size, size);
  // หัวสองคนชิดกัน กับหัวใจตรงกลาง วาดจากรูปเต็มความละเอียด
  const s = size / N, z = 1 - pad, put = (im, cx, base, w) => { const k = w / im.width, W = w * s * z, H = im.height * k * s * z; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(im, (64 + (cx - 64) * z) * s - W / 2, (64 + (base - 64) * z) * s - H, W, H); };
  const body = sp => Pixel.char({ sp, pet: 'none', hold: 'none', ...(sp === 'i2' ? { top: 'i10' } : {}) });
  put(body('i7'), 39, 152, 122); put(body('i2'), 90, 152, 116);
  put(Pixel.IM.g12, 64, 35, 25); return o;
};
