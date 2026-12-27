/* ตัวจิ๋ว: ตัวละครจากสไปรต์ (sprites.js) แต่งตัวได้ + ฉากหลังพิกเซลวาดด้วย canvas */
const Pixel = (() => {
  const LINE = '#40303A';
  const cache = new Map(), IM = {};
  const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const R = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const RR = (g, c, x, y, w, h, r = 2) => {
    for (let i = 0; i < h; i++) {
      const d = Math.max(r - i, r - (h - 1 - i), 0), inset = d > 0 ? Math.max(0, Math.round(r - Math.sqrt(Math.max(0, r * r - (d - .5) ** 2)))) : 0;
      R(g, c, x + inset, y + i, w - inset * 2, 1);
    }
  };
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function outline(cv, color = LINE) {
    const g = cv.getContext('2d'), { width: w, height: h } = cv, a = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) R(g, color, x, y);
    return cv;
  }

  // ---------- ตัวละคร ----------
  // ชุดที่เลือกได้ b = หนุ่มแว่น, g = สาวผมยาว, n = คนอื่น
  const LOOKS = { b: ['e0', 'e2', 'e14', 'e12', 'f2', 'f9'], g: ['e1', 'e3', 'e13', 'e10', 'f1', 'f15'], n: ['a0', 'c1', 'a2', 'a1'] };
  const THAI = { b: ['k0', 'k2', 'k4', 'k6'], g: ['k1', 'k3', 'k5', 'k7'] }; // ลุคไทย ใช้ในฉากไทยอัตโนมัติ
  const DOLL = { i7: 'สาวผมยาว', i2: 'หนุ่มแว่น' }; // ตัวที่ใส่เสื้อผ้าแยกชิ้นได้
  const ALL = [...LOOKS.g, ...LOOKS.b, ...LOOKS.n, ...THAI.g, ...THAI.b, ...Object.keys(DOLL)];
  const CLOTH = {
    hairs: { none: 'ทรงเดิม', hr1: 'ซอยฟู', hr2: 'แสกกลาง', hr3: 'สั้นตั้ง', hr4: 'สกินเฮด', hr5: 'ลอนแสกกลาง', hr6: 'วูล์ฟคัต', hr7: 'อันเดอร์คัต', hr8: 'ชี้ฟู', hr9: 'ทรงเห็ด', hr10: 'ปัดข้าง', hr11: 'บ๊อบติดโบว์', hr12: 'ลอนติดดอกไม้', hr13: 'บ๊อบหน้าม้า', hr14: 'เลเยอร์ประบ่า', hr15: 'หางม้า', hr16: 'ดังโงะคู่', hr17: 'บ๊อบติดกิ๊บ', hr18: 'ลอนผูกโบว์', hr19: 'ยาวตรง', hr20: 'เปียคู่', hr21: 'มวยสูง', hr22: 'ยาวสไลด์', hr23: 'คาดผม', hr24: 'แกละบลอนด์' },
    hairc: { none: 'สีเดิม', c1: 'น้ำตาลดำ', c2: 'น้ำตาลเข้ม', c3: 'น้ำตาล', c4: 'คาราเมล', c5: 'น้ำผึ้ง', c6: 'บลอนด์ครีม', c7: 'เทาหม่น', c8: 'ชมพูพีช', c9: 'กุหลาบ', c10: 'ชมพู', c11: 'ม่วง', c12: 'ลาเวนเดอร์', c13: 'ฟ้าอ่อน', c14: 'น้ำเงิน', c15: 'เขียวหม่น', c16: 'ดำสนิท', c17: 'แดงไวน์', c18: 'ส้มทอง', c19: 'มิ้นต์' },
    eyec: { none: 'สีเดิม', e1: 'ฟ้า', e2: 'น้ำเงิน', e3: 'เขียว', e4: 'เทา', e5: 'ม่วง', e6: 'ชมพู', e7: 'น้ำผึ้ง', e8: 'น้ำตาลอ่อน', e9: 'แดง', e10: 'มิ้นต์', e11: 'เหลืองทอง' },
    top: { t13: 'เสื้อยืดขาวสายรุ้ง', t14: 'โปโลกรม', t15: 'ฮาวายน้ำเงิน', t16: 'เสื้อยืดเบจ', t24: 'ลายทางกรม', t25: 'เสื้อยืด Good Vibes', t26: 'เสื้อยืดม่วงสายรุ้ง', t27: 'เสื้อยืดหมี', t28a: 'เชิ้ตเขียวขี้ม้า', t28b: 'เชิ้ตขาวซัมเมอร์', t19: 'เบลาส์เปิดไหล่', t20: 'เสื้อตารางม่วง', t21: 'เสื้อยืดโบว์ม่วง', t22: 'กะลาสีกรมแขนสั้น', t23: 'คาร์ดิแกนครีม', t29: 'เดรสฟ้าโบว์', t30: 'เดรสดอกเหลือง', t31: 'เดรสดำเข็มขัด', t32: 'เดรสม่วงระบาย', t33: 'เดรสขาวโบว์ม่วง', s10: 'แจ็กเก็ต Fiber Data', s11: 'ฮู้ดม่วง', s12: 'แจ็กเก็ตดำทอง', s13: 'ฮู้ดเทา', s14: 'เบสบอลม่วง', s28: 'ลายทางม่วง', s20: 'เสื้อยืด Fiber Data', s29: 'เสื้อยืดขาวโลโก้', s21: 'โปโลดำโลโก้', s22: 'เชิ้ตตารางเทา', s15: 'กะลาสีม่วง', s16: 'กะลาสีครีมโบว์ม่วง', s17: 'คาร์ดิแกนม่วง', s18: 'เบลาส์โบว์ม่วง', s19: 'โค้ตน้ำตาลอ่อน', s23: 'เดรสตารางม่วง', s24: 'เดรสขาวเข็มขัดม่วง', s25: 'เดรสดำปกลูกไม้', s26: 'เอี๊ยมสก็อตม่วง', s27: 'เดรสโค้ตครีม', r16: 'กะลาสีขาวโบว์ม่วง', r17: 'กั๊กฮู้ดน้ำเงิน', r36: 'กะลาสีขาสั้น', r15: 'ยีนส์ฟ้าขาสั้น', r37: 'กะลาสีกระโปรงขาว', r38: 'เดรสพลีทฟ้า', l2: 'ฮาวายดอกขาว', l3: 'โปโลขาว', l4: 'ฮู้ดดำ', l5a: 'แจ็กเก็ตเขียว', l5b: 'เบสบอลน้ำเงิน', l6a: 'เสื้อกั๊กนักเรียน', l6b: 'ลายทางฟ้า', l7: 'เสื้อหมีดำ', l32a: 'เบลาส์โบว์น้ำเงิน', l32b: 'คาร์ดิแกนชมพูสด', l33a: 'กะลาสีน้ำเงิน', l33b: 'เชิ้ตลายตารางชมพู', l33c: 'เบลาส์ระบายครีม', i9: 'ฮู้ดฟ้า', i10: 'ฮู้ดขาว', i11: 'ฮู้ดเขียว', i12: 'ฮู้ดซิปดำ', i13: 'แจ็กเก็ตเบสบอล', i19: 'เชิ้ตขาว', i20: 'เสื้อลายทาง', i21: 'เสื้อยืดดำ', i22: 'สเวตเตอร์หมี', i23: 'เชิ้ตลายสก็อต', i14: 'คาร์ดิแกนชมพู', i15: 'เบลาส์ครีม', i16: 'สเวตเตอร์หัวใจ', i17: 'เสื้อกะลาสี', i18: 'โค้ตน้ำตาล', i24: 'เดรสชมพู', i25: 'เดรสกะลาสี', i26: 'เดรสดำ', i27: 'ชุดเอี๊ยมลายสก็อต', i28: 'เดรสครีม', l34: 'เดรสฟ้า', l35: 'เดรสดอกชมพู', l37: 'เดรสระบาย', l38: 'เดรสตารางแดง', l36: 'ชุดไทยสไบม่วง', l8: 'ชุดไทยผ้าฟ้า', l9: 'เสื้อขาวสายสะพาย', k9: 'สไบชมพู', k11: 'สไบทอง', k14: 'เสื้อชมพูโจงม่วง', k17: 'เสื้อครีมโจงเขียว', k15: 'เสื้อขาวโจงแดง', k8: 'เสื้อฟ้าผ้าคาดเอว', k10: 'เสื้อขาวโจงน้ำเงิน', k16: 'เสื้อม่อฮ่อม', k12: 'เสื้อฮาวาย', k13: 'เสื้อขาวกระโปรงฟ้า' },
    bot: { t34: 'ยีนส์ขาสั้นฟ้า', t35: 'คาร์โก้สั้นดำ', t36: 'คาร์โก้สั้นกากี', t37: 'ขาสั้นขาวเชือกม่วง', t38: 'ขาสั้นม่วงเรียบ', t39: 'กระโปรงยีนส์เข็มขัด', t40: 'จีบขาวสั้น', t41: 'จีบดำสั้น', t42: 'ตารางม่วงสั้น', t43: 'ขาวโบว์ม่วง', s30: 'คาร์โก้ดำกระเป๋าข้าง', s31: 'กางเกงเทา', s32: 'คาร์โก้กากี', s33: 'ขาสั้นดำ', s34: 'ขาสั้นม่วง', s35: 'จีบขาวขอบม่วง', s36: 'จีบดำยาว', s37: 'จีบครีมยาว', s38: 'สก็อตม่วง', s39: 'ระบายโบว์ม่วง', l22: 'ขาสั้นครีม', l23: 'ขาสั้นดำ', l24: 'ยีนส์พับขา', l13: 'คาร์โก้ดำ', l14: 'กางเกงครีม', l15: 'โจงกระเบนน้ำเงิน', l16: 'กางเกงลายไทยดำ', l17: 'กางเกงลายไทยขาว', l49: 'กระโปรงน้ำเงิน', l50: 'กระโปรงสก็อต', l51: 'จีบขาว', l52: 'จีบดำโบว์', l53: 'จีบชมพู', l54: 'ผ้าซิ่นแดง', l55: 'กระโปรงม่วง', l56: 'กระโปรงครีม', l57: 'กระโปรงยีนส์ฟ้า', l58: 'กระโปรงยาวครีม', i29: 'ยีนส์', i30: 'กางเกงดำ', i31: 'คาร์โก้', i32: 'ขาสั้น', i33: 'เอี๊ยมยีนส์', i34: 'พลีตขาว', i35: 'กระโปรงยีนส์', i36: 'พลีตครีม', i37: 'พลีตดำ', i38: 'กระโปรงลายตาราง' },
    shoe: { t44: 'ผ้าใบเทา', t45: 'ผ้าใบกรม', t46: 'ผ้าใบม่วงอ่อน', t47: 'รองเท้าแตะดำ', t48: 'รองเท้ารัดส้น', t50: 'หนังดำสายเดี่ยว', t51: 'รองเท้าขาวโบว์ม่วง', t52: 'รองเท้าน้ำตาล', t53: 'ผ้าใบขาวแถบม่วง', t54: 'ผ้าใบครีม', s40: 'ผ้าใบขาวม่วง', s41: 'ผ้าใบดำขาว', s43: 'ผ้าใบม่วง', s45: 'ผ้าใบดำเชือกขาว', s46: 'ผ้าใบขาวทอง', s47: 'หนังดำ', s49: 'รองเท้าโบว์ม่วง', s51: 'หนังดำสายครีม', s53: 'หนังดำสายคาด', s55: 'รองเท้าครีม', i39: 'ผ้าใบดำ', i40: 'ผ้าใบฟ้า', i41: 'ผ้าใบน้ำตาล', i42: 'ผ้าใบดำหุ้มข้อ', i43: 'ผ้าใบขาว', i44: 'รองเท้าดำสายคาด', i46: 'รองเท้าชมพู', i48: 'รองเท้าขาว', i50: 'รองเท้านักเรียน', i52: 'ผ้าใบชมพูขาว' },
  };
  const TINT = { e1: '#6FB7F2', e2: '#4F78E0', e3: '#5DB57A', e4: '#A3ADC0', e5: '#A57BE0', e6: '#EE7BA6', e7: '#E2A23F', c1: '#4a4552', c2: '#675256', c3: '#926763', c4: '#d4a68f', c5: '#e3b69a', c6: '#f9e5d3', c7: '#cbb9b6', c8: '#e4bdaf', c9: '#d39693', c10: '#e8b1b1', c11: '#a87ba1', c12: '#af8dc1', c13: '#b6c9ed', c14: '#8b91cf', c15: '#7ea298', c16: '#2e2a33', c17: '#a0485c', c18: '#e39a5c', c19: '#a8d9c4', e8: '#B57A4E', e9: '#E0605A', e10: '#48C4AE', e11: '#EBCB3C' };
  const BASIC = { i7: { hairs: 'none', hairc: 'none', eyec: 'none', top: 'i16', bot: 'i34', shoe: 'i46' }, i2: { hairs: 'none', hairc: 'none', eyec: 'none', top: 'i9', bot: 'i30', shoe: 'i39' } };
  const DRESS = ['t29', 't30', 't31', 't32', 't33', 's23', 's24', 's25', 's26', 's27', 'r36', 'r15', 'r37', 'r38', 'l34', 'l35', 'l37', 'l38', 'i24', 'i25', 'i26', 'i27', 'i28'], OUTFIT = ['l36', 'l8', 'k9', 'k11', 'k14', 'k17', 'k15', 'k8', 'k10', 'k16', 'k12', 'k13'], LONG = ['l54', 'l55', 'l58'], SKIRT = ['t39', 't40', 't41', 't42', 't43', 's35', 's36', 's37', 's38', 's39', 'l49', 'l50', 'l51', 'l52', 'l53', 'l56', 'l57', 'i34', 'i35', 'i36', 'i37', 'i38'];
  const HATTED = ['k5', 'e12', 'e13', 'e1', 'c1', 'a2', 'a3', 'a0', 'f39', 'f45', 'f41', 'f47'];
  const WEAR = {
    hat: { none: 'ไม่ใส่', t55: 'แก๊ปดำสายรุ้ง', t56: 'แก๊ปขาวสายรุ้ง', t57: 'แก๊ปม่วงสายรุ้ง', t58: 'บักเก็ตหมี', t59: 'หมวกสานโบว์ม่วง', t60: 'ไวเซอร์ม่วง', t61: 'หูแมวกรม', t62: 'โบว์ม่วงผืนใหญ่', t72: 'ยางรัดผมม่วง', s57: 'แก๊ปดำโลโก้', s58: 'แก๊ปขาวโลโก้', s59: 'บักเก็ตครีมโลโก้', s60: 'แก๊ปม่วง Fiber Data', s63: 'บีนนี่ดำป้ายม่วง', s61: 'เบเร่ต์ม่วง', s62: 'หมวกครีมโบว์ม่วง', s64: 'หูแมวดำ', s66: 'โบว์ม่วงใหญ่', q108: 'แก๊ปดำตัวพี', q109: 'เบเร่ต์เทา', q110: 'บักเก็ตฟ้า', q111: 'หมวกสานโบว์ฟ้า', r33: 'โบว์ฟ้าหางยาว', r58: 'โบว์ฟ้าระบาย', r32: 'กิ๊บดาวเหลือง', q40: 'โบว์ชมพูใหญ่', q41: 'โบว์ฟ้าใหญ่', q42: 'กิ๊บดอกไม้', q43: 'กิ๊บดาว', q44: 'กิ๊บหัวใจ', q57: 'กิ๊บติดชมพู', q59: 'กิ๊บดอกชมพู', q74: 'หูกระต่าย', q73: 'ที่คาดหูแมว', q75: 'ที่คาดน้ำตาล', l10: 'แก๊ปยีนส์', l11: 'บักเก็ตน้ำเงิน', l12: 'บีนนี่กรม', l39: 'โบว์ชมพูเข้ม', l41: 'โบว์น้ำเงินเล็ก', l42: 'โบว์ฟ้า', l84: 'โบว์น้ำเงินใหญ่', l45: 'ที่คาดผมแดง', l46: 'ที่คาดผมลูกไม้', l74: 'มงกุฎดอกไม้', l85: 'ที่คาดดอกไม้', l48: 'เทียร่า', l43: 'ดอกซากุระ', l90: 'ดอกชบาชมพู', k31: 'ดอกลีลาวดี', k49: 'ดอกไม้ชมพู', k50: 'ดอกไม้ขาว', i53: 'แก๊ปดำ', i54: 'แก๊ปน้ำเงิน', i55: 'บักเก็ตยิ้ม', i56: 'แก๊ปครีม', i57: 'บีนนี่ดำ', i58: 'เบเรต์ชมพู', i59: 'หมวกสานโบว์', i60: 'หมวกแมว', i61: 'ที่คาดหูแมว', i62: 'โบว์ใหญ่', i75: 'ยางรัดผม', g0: 'แก๊ปชมพู', g1: 'แก๊ปฟ้า', g2: 'หมวกสาน', g3: 'เบเรต์', g4: 'หมวกหมี', g5: 'หูกระต่าย', g7: 'หูแมว', g35: 'มงกุฎ', g27: 'โบว์ชมพู', g28: 'โบว์ฟ้า', g29: 'โบว์ลายตาราง' },
    eye: { none: 'ไม่ใส่', t64: 'กันแดดทะเล', s67: 'แว่นกรอบหนา', s68: 'แว่นกลมใส', s69: 'กันแดดดำเงา', q38: 'แว่นเหลี่ยม', q39: 'แว่นกลม', q55: 'แว่นหัวใจใส', q56: 'แว่นกลมสีฟ้า', q71: 'กันแดดกลมดำ', l18: 'กันแดดดำ', l19: 'แว่นกรอบเงิน', l92: 'กันแดดหัวใจ', i63: 'แว่นกรอบดำ', i64: 'แว่นหัวใจชมพู', i65: 'แว่นกันแดด', g8: 'แว่นดำ', g11: 'แว่นหัวใจ' },
    neck: { none: 'ไม่ใส่', s75: 'ผ้าพันคอตารางม่วง', s76: 'โบว์คอม่วง', s77: 'เนกไทม่วง', s79: 'บัตรพนักงาน', q85: 'ผ้าพันคอฟ้านุ่ม', q86: 'เนกไทแดง', q87: 'ปกกะลาสีฟ้า', q88: 'โชกเกอร์ดำ', q89: 'หูกระต่ายสก็อต', q101: 'หูกระต่ายดำ', q102: 'โบว์คอฟ้าอ่อน', l77: 'ผ้าพันคอชมพูยาว', l78: 'ผ้าพันคอฟ้ายาว', l65: 'สร้อยดอกไม้', l67: 'สร้อยมุก', l68: 'สร้อยหัวใจ', i71: 'ผ้าพันคอชมพู', i72: 'ผ้าพันคอฟ้า', i66: 'หูฟัง', i73: 'โบว์คอชมพู', i74: 'โบว์คอฟ้า' },
    hold: { none: 'มือว่าง', t66: 'ถุงหมีครีม', t67: 'กระเป๋าโบว์ม่วง', t68: 'เป้ดำสายรุ้ง', t69: 'ถุงผ้าสายรุ้ง', t70: 'กระเป๋าช้อปม่วง', t71: 'ถุงหัวใจม่วง', t73: 'ลูกบอลชายหาด', t92: 'ห่วงยางเป็ด', t74: 'โกโก้เย็น', t75: 'โซดาหัวใจ', t93: 'ชานมซัมเมอร์', t94: 'ไอติมแท่ง', t76: 'ร่มกันแดด', t78: 'กล้องกรม', t86: 'ถุงเซล', t87: 'กระเป๋าเดินทางม่วง', s70: 'เป้ดำโลโก้', s71: 'เป้เล็กดำโลโก้', s72: 'ถุงผ้า Fiber Data', s73: 'กระเป๋าม่วง', s74: 'กระเป๋าสะพายม่วงอ่อน', s86: 'แล็ปท็อปม่วง', s87: 'มือถือ', s90: 'กาแฟโลโก้', s91: 'กระบอกน้ำม่วง', r26: 'ลูกโป่ง', r27: 'คทาดาว', r75: 'กล้องฟ้า', r76: 'โซดาฟ้า', r79: 'ดอกไม้ชมพู', r92: 'จดหมาย', q77: 'เป้ชมพู', q78: 'เป้ครีม', q79: 'เป้ดำหัวใจ', q80: 'เป้ลายตาราง', q81: 'กระเป๋าหัวใจใหญ่', q82: 'ถุงผ้าหมีครีม', q98: 'ถุงหมีชมพู', q96: 'กระเป๋าเดินทาง', q97: 'กล้องสะพาย', q103: 'กล้องแดง', q90: 'ชานมไข่มุก', q91: 'ช็อกโกแลตเย็น', q92: 'ไอศกรีมสตรอว์เบอร์รี', q93: 'ซอฟต์เสิร์ฟ', q104: 'ช่อทิวลิป', q105: 'ร่มชมพู', q119: 'ตุ๊กตาหมี', q120: 'ถุงช้อปหัวใจ', q121: 'กล่องของขวัญ', l60: 'กระเป๋าโบว์', l61: 'ถุงผ้าหมีน้อย', l62: 'กระเป๋ากลมสาน', l64: 'กระเป๋าหัวใจ', l26: 'เป้ยีนส์', l30: 'กระเป๋าคาดอก', l27: 'กล้องดำ', l79: 'ร่มกระดาษขาว', l81: 'พัดชมพู', l88: 'พัดดอกไม้', k30: 'พวงมาลัย', k32: 'ดอกบัว', k29: 'ร่มกระดาษ', k37: 'มะพร้าวอ่อน', k42: 'ชาไทย', k41: 'ลูกชิ้นปิ้ง', k55: 'ธงไทย', i87: 'กาแฟเย็น', i67: 'เป้ดำ', i68: 'ถุงผ้าหมี', i69: 'เป้โบว์', i70: 'กระเป๋าชมพู', i82: 'ถุงหัวใจ', i84: 'ถุงทิวลิป', i91: 'กระเป๋าเดินทางลายตาราง', i81: 'กล้องฟิล์ม', i86: 'มือถือชมพู', i97: 'ร่มชมพู', i79: 'ตุ๊กตากระต่าย', i80: 'ตุ๊กตาหมี', h0: 'ชานมไข่มุก', h4: 'มัทฉะ', h3: 'นมชมพู', h11: 'เค้ก', h16: 'โดนัท', h26: 'ครัวซองต์', h21: 'ไอศกรีม', h23: 'ดังโงะ', h25: 'สายไหม', h48: 'อมยิ้ม', h36: 'ข้าวปั้น', h42: 'ป๊อปคอร์น', b43: 'ช่อดอกไม้', g62: 'ทานตะวัน', g46: 'กระเป๋าเดินทาง', g41: 'กระเป๋าสะพาย', g47: 'กล้อง' },
    pet: { none: 'ไม่มี', pd27: 'บูลด็อกขาว หันซ้าย', pd31: 'บูลด็อกขาว หันขวา', pd28: 'บูลด็อกลายเสือ หันซ้าย', pd32: 'บูลด็อกลายเสือ หันขวา', pd29: 'บูลด็อกเทาดำ หันซ้าย', pd33: 'บูลด็อกเทาดำ หันขวา', pd30: 'บูลด็อกครีม หันซ้าย', pd34: 'บูลด็อกครีม หันขวา', pd1: 'ชิสุหูน้ำตาล', pd2: 'ปอมส้ม', pd3: 'ชิสุนั่ง หันซ้าย', pd23: 'ชิสุนั่ง หันขวา', pd4: 'ชิสุหมอบ', pd5: 'ชิสุผ้าพันคอแดง', pd6: 'ปอมยืน หันซ้าย', pd24: 'ปอมยืน หันขวา', pd7: 'ปอมเล่นบอล', pd8: 'ปอมปลอกคอฟ้า', pd9: 'เฟรนช์ขาวนั่ง หันซ้าย', pd25: 'เฟรนช์ขาวนั่ง หันขวา', pd10: 'เฟรนช์ขาวขี้เล่น', pd11: 'เฟรนช์ขาวโบว์แดง', pd12: 'เฟรนช์ลายเสือนั่ง หันซ้าย', pd26: 'เฟรนช์ลายเสือนั่ง หันขวา', pd13: 'เฟรนช์ลายเสือหลับ', pd14: 'เฟรนช์ลายเสือคาบกระดูก', pd15: 'เฟรนช์เทาดำนั่ง', pd16: 'เฟรนช์ดำผ้าพันคอเหลือง', pd17: 'เฟรนช์ดำหลับ', pd18: 'เฟรนช์ดำขี้เล่น', pd19: 'เฟรนช์น้ำตาลนั่ง', pd20: 'เฟรนช์น้ำตาลแลบลิ้น', pd21: 'เฟรนช์น้ำตาลหมอบ', pd22: 'เฟรนช์น้ำตาลยืน', n2: 'เฟรนช์บูลด็อกขาว (แต่งตัวได้)', n35: 'แมวขาวน้อย (แต่งตัวได้)', s85: 'ชิบะผ้าพันคอม่วง', t82: 'คอร์กี้ผ้าพันคอม่วง', m2: 'คอร์กี้', m3: 'ปอมขาว', m4: 'ชิบะผ้าพันคอ', m5: 'ชิบะดำ', m6: 'บิชอง', m7: 'พุดเดิ้ลน้ำตาล', m8: 'ชิสุ', m9: 'แจ็ครัสเซล', m14: 'เฟรนช์บูลด็อกครีม', m15: 'เฟรนช์บูลด็อกดำ', m16: 'โกลเด้น', m17: 'ดัลเมเชียน', m24: 'ดัชชุน', m18a: 'บีเกิล', m18b: 'มอลทีส', m19: 'ฮัสกี้', m10: 'แมวส้มลาย', m11: 'แมวเทาขาว', m12: 'แมววิเชียรมาศ', m13: 'แมวขาว', m20: 'แมวดำ', m21: 'แมวขนยาว', m22: 'แมวสามสี', m25: 'แมวหลับ', m31: 'กระต่ายขาว', m39: 'แฮมสเตอร์', m40: 'หนูแกสบี้', m32: 'เม่นแคระ', m41: 'เต่า', m42: 'เฟอร์เรต', m43: 'ชินชิลลา', m33: 'หงส์หยกเขียว', m34: 'หงส์หยกฟ้า', m28: 'ค็อกคาเทล', m29: 'มาคอว์', m35: 'เลิฟเบิร์ด', m36: 'ลูกเจี๊ยบ', m38: 'นกกระจอก', k52: 'แมวปลอกคอแดง', k53: 'น้องหมาขาวน้ำตาล', c10: 'แมวขาว', c11: 'ชิบะ', c21: 'แมวส้ม', a8: 'กระต่าย', c15: 'เป็ด', c16: 'เพนกวิน', c18: 'พุดเดิ้ล' },
    petw: { none: 'ไม่ใส่', n9: 'ฮู้ดฟ้า', n10: 'ฮู้ดชมพู', n11: 'เสื้อหมี', n12: 'กะลาสีกรม', n13: 'เอี๊ยมยีนส์', n15: 'ลายทางฟ้า', n16: 'ฮู้ดเป็ด', n17: 'ชุดมังกร', n18: 'กระโปรงสก็อต', n19: 'ทักซิโด้', n25: 'กะลาสีขาว', n26: 'เดรสชมพู', n28: 'โค้ตน้ำตาล', n29: 'เดรสตารางเขียว', n40: 'เดรสระบาย', n41: 'กะลาสีแมว', n43: 'เดรสตารางชมพู', n50: 'สเวตเตอร์ปลา', n51: 'สเวตเตอร์อุ้งเท้า', n52: 'ผ้าคลุมเจ้าชาย', n42: 'ฮู้ดหูแมว', n53: 'ฮู้ดชมพูคลุมหัว', n54: 'ฮู้ดกบ' },
    peta: { none: 'ไม่ใส่', n58: 'ผ้าฟ้าอุ้งเท้า', n59: 'ผ้าชมพูหัวใจ', n60: 'ผ้าเหลือง', n61: 'โบว์ฟ้า', n62: 'โบว์ชมพู', n63: 'โบว์แดง', n64: 'ปลอกคอฟ้า', n65: 'ปลอกคอชมพู', n66: 'ปลอกคอน้ำตาล', n67: 'หมวกเป็ด', n68: 'หูกระต่าย' },
  };
  // ชุดชุดใหม่จาก outfit.js
  for (const [k, v] of Object.entries(NEW_WEAR)) Object.assign(CLOTH[k] || WEAR[k], v);
  DRESS.push(...Object.keys(KIND).filter(k => KIND[k] === 'dress' || /^(g[bd]|md)/.test(k)));
  // สัตว์เลี้ยงที่แต่งตัวได้: neck = เส้นคอ, w = กว้างของชุด, h = สูงของชุด, face = จุดกลางหน้า
  const PET_DOLL = { n2: { H: 152, neck: 90, cx: 50, w: 98, h: 54, face: [50, 62] }, n35: { H: 123, neck: 74, cx: 50, w: 88, h: 42, face: [48, 44] } }, HOOD = ['n42', 'n53', 'n54'];
  WEAR.pet2 = WEAR.pet3 = WEAR.pet4 = WEAR.pet; // เลี้ยงได้ 4 ตัว ชุดกับของแต่งเป็นของตัวแรก
  const petsOf = c => [c.pet, c.pet2, c.pet3, c.pet4].filter(x => x && x !== 'none');
  const palsOf = cs => cs.flatMap(c => petsOf(c).map((id, j) => j ? { pet: id, petw: 'none', peta: 'none' } : c)).slice(0, 4);
  // ตัวตั้งต้นรุ่นแรกมาจากคนละแผ่น หัวกับตัวไม่เท่ากัน จึงแทนด้วยตัวต้นแบบที่แต่งตัวได้
  const LEGACY = { e5: { sp: 'i7' }, e4: { sp: 'i2', top: 't14', bot: 't36' }, a3: { sp: 'i7', hairc: 'c4', hat: 'g6', top: 'i14', bot: 'i34' } };
  function clean(c) {
    c = c && typeof c === 'object' ? c : {}; const old = LEGACY[c.sp]; if (old) c = { ...c, ...old };
    const o = { sp: ALL.includes(c.sp) ? c.sp : 'i7' };
    for (const k in WEAR) o[k] = Object.hasOwn(WEAR[k], c[k]) ? c[k] : 'none';
    const pals = [...new Set(petsOf(o))]; ['pet', 'pet2', 'pet3', 'pet4'].forEach((k, i) => { o[k] = pals[i] || 'none'; }); // ไม่ซ้ำและเรียงชิดกัน
    if (!PET_DOLL[o.pet]) o.petw = o.peta = 'none';
    if (DOLL[o.sp]) for (const k in CLOTH) o[k] = Object.hasOwn(CLOTH[k], c[k]) ? c[k] : BASIC[o.sp][k];
    return o;
  }
  const persona = c => c.sp === 'i7' ? 'g' : c.sp === 'i2' ? 'b' : Object.keys(LOOKS).find(k => LOOKS[k].includes(c.sp) || THAI[k]?.includes(c.sp));
  const headBox = id => { const k = 'h' + id; if (!cache.has(k)) { const im = IM[id], c = make(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); const n = Math.round(im.height * .34), d = g.getImageData(0, 0, im.width, n).data; let a = im.width, b = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) { const x = (i >> 2) % im.width; a = Math.min(a, x); b = Math.max(b, x); } cache.set(k, [a, b - a]); } return cache.get(k); };
  const PX = 50, PT = 64, BAND_END = PT + 82, BAND_X = 6, EYE_UP = 6; // ที่ว่างด้านข้างและด้านบนสำหรับหมวก
  /** ย้อมสีผมบนผมเดิม ไล่เฉดตามความสว่างเดิม ไม่แตะใบหน้า แว่น หรือผิว */
  const IRIS = { i7: [[68, 93, 79, 101], [119, 95, 128, 101]], i2: [[60, 95, 72, 104], [108, 95, 120, 104]] };
  IRIS.bald7 = IRIS.i7; IRIS.bald2 = IRIS.i2; // หัวเปล่าใช้ตาเดิม
  const rgbOf = c => [1, 3, 5].map(i => parseInt(TINT[c].slice(i, i + 2), 16));
  /** ระบายสีใหม่โดยคงแสงเงาเดิม: list = ตำแหน่งพิกเซลใน d, t = สีเป้าหมาย, lo = ความเข้มของเงา */
  function paint(d, list, t, lo) {
    const L = i => d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, mid = list.map(L).sort((a, b) => a - b)[list.length >> 1];
    for (const i of list) { const f = Math.min(1.35, lo + (1 - lo) * (L(i) - 30) / (mid - 30)); for (let k = 0; k < 3; k++) d[i + k] = f <= 1 ? t[k] * f : t[k] + (255 - t[k]) * (f - 1); }
  }
  /** ทรงผมจากแผ่นใหม่: ย้อมเฉพาะเส้นผม เส้นขอบ โบว์ และดอกไม้คงสีเดิม */
  function hairOf(id, col) {
    if (col === 'none' || KIND[id] === 'capped') return IM[id]; // ทรงที่สวมหมวกอยู่ ไม่ย้อม ไม่งั้นหมวกเปลี่ยนสีตาม
    const key = 'h:' + id + col; if (cache.has(key)) return cache.get(key);
    const im = IM[id], cv = make(im.width, im.height), g = cv.getContext('2d'); g.drawImage(im, 0, 0);
    const px = g.getImageData(0, 0, cv.width, cv.height), d = px.data, hit = [], light = id === 'hr24';
    for (let i = 0; i < d.length; i += 4) { const l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; if (d[i + 3] > 127 && l > 34 && l < (light ? 250 : 165) && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < (+id.slice(2) > 75 ? 100 : 60)) hit.push(i); }
    if (hit.length) paint(d, hit, rgbOf(col), .35);
    g.putImageData(px, 0, 0); cache.set(key, cv); return cv;
  }
  // [ขยายกี่เท่า, กลางตา x, ระดับตา y, เลื่อนลง]
  const WIG_FIT = { girl: [1.13, PX + 100, 157, 4], boy: [1, PX + 88, 159, 5] }, EDGE = 2;
  function framed(id, col) {
    const key = 'f:' + id + col; if (cache.has(key)) return cache.get(key);
    const im = hairOf(id, col), cv = make(im.width + EDGE * 2, im.height + EDGE * 2), g = cv.getContext('2d');
    for (let dx = -EDGE; dx <= EDGE; dx++) for (let dy = -EDGE; dy <= EDGE; dy++) if (dx * dx + dy * dy <= EDGE * EDGE + 1) g.drawImage(im, EDGE + dx, EDGE + dy);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1b1114'; g.fillRect(0, 0, cv.width, cv.height);
    g.globalCompositeOperation = 'source-over'; g.drawImage(im, EDGE, EDGE);
    cache.set(key, cv); return cv;
  } // กรอบม่านตาของรูปต้นแบบ
  function dyed(sp, col, eye) {
    const im = IM[sp]; if (col === 'none' && eye === 'none') return im;
    const key = 'd' + sp + col + eye; if (cache.has(key)) return cache.get(key);
    const cv = make(im.width, im.height), g = cv.getContext('2d'); g.drawImage(im, 0, 0);
    const n = 147, px = g.getImageData(0, 0, im.width, n), d = px.data, shade = [], fx = sp === 'i7' ? 98 : 90, body = sp === 'i7' ? 91 : 79, L = i => d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, hit = [];
    if (eye !== 'none') { const e = []; for (const [x0, y0, x1, y1] of IRIS[sp]) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = (y * im.width + x) * 4, l = L(i); if (l > 30 && l < 125 && d[i] - d[i + 2] > 5) e.push(i); } paint(d, e, rgbOf(eye), .55); }
    if (col !== 'none') for (let i = 0; i < d.length; i += 4) {
      const x = (i >> 2) % im.width, y = (i >> 2) / im.width | 0, l = L(i);
      if (!d[i + 3] || l < 34 || l > 182 || d[i] - d[i + 2] > 75 || (y > 74 && ((x - fx) / 47) ** 2 + ((y - 90) / 38) ** 2 < 1) || (sp === 'i2' && y > 126 && Math.abs(x - body) < 36) || (sp === 'i2' && y > 92 && x < 48)) continue;
      (sp === 'i7' && y > 112 && l < 90 && Math.abs(x - body) < 52 ? shade : hit).push(i); // เงาผมใต้คอ ย้อมให้อ่อนกว่า ไม่งั้นสีผมอ่อนจะเห็นเป็นแถบเข้มข้างคอเสื้อ
    }
    if (shade.length) paint(d, shade, rgbOf(col).map(v => v * .86), .8);
    if (hit.length) paint(d, hit, rgbOf(col), .35);
    g.putImageData(px, 0, 0); cache.set(key, cv); return cv;
  }
  // ชุดที่ภาพไม่มีแขน: ย่อให้พอดีลำตัว แล้ววางแขนของตัวละครทับ (sleeve = สีแขนเสื้อ, สไบเป็นแขนเปล่า)
  const NOARM = { l9: { w: 66, h: 80, sleeve: [244, 240, 230] }, k9: { w: 98, h: 115 }, k11: { w: 102, h: 115 } };
  const ARMS = {
    i7: [[[75, 141], [73, 160], [70, 178], [68, 196], [36, 196], [36, 174], [53, 150], [65, 141]], [[115, 141], [118, 160], [121, 178], [124, 196], [152, 196], [152, 174], [136, 150], [124, 141]]],
    i2: [[[62, 141], [60, 158], [53, 172], [49, 197], [20, 197], [20, 178], [38, 154], [52, 141]], [[102, 141], [106, 160], [111, 176], [115, 197], [138, 197], [138, 176], [124, 154], [113, 141]]],
  };
  function arms(g, im, sp, sleeve) {
    const a = make(im.width, im.height), q = a.getContext('2d');
    q.beginPath(); ARMS[sp].forEach(pts => { pts.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); }); q.clip(); q.drawImage(im, 0, 0);
    if (sleeve) { // ย้อมผิวแขนเป็นแขนเสื้อถึงข้อมือ เส้นขอบกับมือคงเดิม
      const px = q.getImageData(0, 0, a.width, 180), d = px.data;
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 127 && d[i] > 170) { const k = d[i + 1] > 180 ? 1 : .88; for (let c = 0; c < 3; c++) d[i + c] = sleeve[c] * k; }
      q.putImageData(px, 0, 0);
    }
    g.drawImage(a, PX, PT);
  }
  /** ตัวเปล่า + รองเท้า + ท่อนล่าง + ท่อนบน แล้ววาดหัวกับผมทับคอเสื้อ */
  function doll(g, c) {
    const girl = c.sp === 'i7', styled = c.hairs !== 'none', hood = KIND[c.hat] === 'hood', im = styled || hood ? dyed(girl ? 'bald7' : 'bald2', 'none', c.eyec) : dyed(c.sp, c.hairc, c.eyec), cx = girl ? 91 : 79, dy = girl ? 1 : 0, lean = girl ? 3 : 5; // เสื้อเอนตามคอ เพราะต้นแบบหันหน้าเฉียง
    const lay = (id, w, h, y) => g.drawImage(IM[id], PX + cx - w / 2, PT + y + dy, w, h);
    g.drawImage(im, PX, PT);
    const full = OUTFIT.includes(c.top), feet = full && !['k9', 'k10', 'k11', 'k13'].includes(c.top);
    const shoes = () => KIND[c.shoe] ? lay(c.shoe, 80, 40, 205) : lay(c.shoe, 90, 34, 209);
    if (!feet) shoes();
    const dress = full || DRESS.includes(c.top), out = c.top === 'i18';
    const NB = { skirt: [98, 58, 169], long: [74, 62, 170], short: [80, 50, 171] }[KIND[c.bot]];
    if (!dress) NB ? lay(c.bot, ...NB) : SKIRT.includes(c.bot) ? lay(c.bot, 98, 52, 172) : LONG.includes(c.bot) ? lay(c.bot, c.bot === 'l54' ? 76 : 90, 58, 170) : ['i32', 'l22', 'l23', 's33', 't34', 't35', 't36', 't37', 't38'].includes(c.bot) ? lay(c.bot, 86, 48, 172) : lay(c.bot, 88, 58, 168);
    const [tw, th] = dress || KIND[c.top] === 'dress' ? [1, 1] : [.97, .93]; // เสื้อ (ไม่ใช่เดรส) สั้นและเล็กลงนิด ยึดที่คอ
    const wearTop = (w, h, y) => g.drawImage(IM[c.top], PX + cx + lean - w * tw / 2, PT + y + dy, w * tw, h * th);
    const bare = NOARM[c.top];
    if (KIND[c.top] === 'fit') { const p = IM[c.top]; g.drawImage(p, PX + (girl ? 93 : 82) - Math.round(p.width / 2), PT + GEMFIT[c.top][1] + dy); }
    else if (bare) { wearTop(bare.w, bare.h, 123); arms(g, im, c.sp, bare.sleeve); if (full) shoes(); }
    else if (KIND[c.top]) KIND[c.top] === 'dress' ? wearTop(104, 100, 123) : wearTop(112, 77, 123);
    else if (full) { const p = IM[c.top], w = c.top === 'k13' ? 108 : 120; lay(c.top, w, feet ? 112 : w * p.height / p.width * .84, 124); if (feet) shoes(); }
    else wearTop(dress ? 116 : 120, dress ? 100 : out ? 94 : 'lr'.includes(c.top[0]) ? 84 : 80, 123);
    // ผิวคอโผล่ในคอเสื้อ เชื่อมคางกับตัว
    if (girl || styled) { const nx = girl ? 94 : 85, w = 11; g.save(); g.beginPath(); g.ellipse(PX + nx, PT + 125, w, 9, 0, 0, 7); g.clip(); g.fillStyle = '#E3A08F'; g.fillRect(PX + nx - w, PT + 118, w * 2, 20); g.fillStyle = '#FBD3C0'; g.fillRect(PX + nx - w, PT + 131, w * 2, 6); g.restore(); }
    if (KIND[c.neck] === 'fit') { const p = IM[c.neck]; g.drawImage(p, PX + (girl ? 93 : 82) - Math.round(p.width / 2), PT + GEMFIT[c.neck][1] + dy); }
    else if (KIND[c.neck] === 'pillow') { const p = IM[c.neck]; lay(c.neck, 80, 80 * p.height / p.width, 113); }
    else if (c.neck[0] === 'l') { const s = c.neck === 'l77' || c.neck === 'l78', w = s ? 66 : 54, p = IM[c.neck]; lay(c.neck, w, s ? 74 : w * p.height / p.width, s ? 122 : 126); }
    else if ('qs'.includes(c.neck[0])) { const w = { s75: 66, s77: 34, s79: 24, q85: 74, q86: 30, q87: 62, q88: 56 }[c.neck] || 44, p = IM[c.neck]; lay(c.neck, w, w * p.height / p.width, c.neck === 'q85' || c.neck === 's75' ? 122 : 129); }
    else if (c.neck !== 'none' && c.neck !== 'i66') lay(c.neck, c.neck === 'i71' ? 66 : c.neck === 'i72' ? 68 : 38, c.neck === 'i71' ? 62 : c.neck === 'i72' ? 46 : 28, c.neck[1] === '7' && c.neck < 'i73' ? 124 : 132);
    if (c.neck === 'i66') lay('i66', 92, 66, 96);
    const head = (x, y, w, h) => g.drawImage(im, x, y, w, h, PX + x, PT + y, w, h);
    if (girl || styled) head(0, 0, im.width, girl ? 126 : 130);
    else { // ผู้ชาย: ใช้รูปจากเจ้าของแอป ชุดเริ่มต้นวาดทั้งรูป ชุดอื่นวางเฉพาะหัวไม่ให้มีผิวไหล่เกินมา
      if (c.top === 'i9' && c.bot === 'i30' && c.shoe === 'i39' && c.neck === 'none' && !hood) g.drawImage(IM.boyfull, PX, PT);
      const h = make(im.width, im.height), q = h.getContext('2d'); q.drawImage(IM.boyhead, 0, 0); q.globalCompositeOperation = 'source-in'; q.drawImage(im, 0, 0); g.drawImage(h, PX, PT);
    }
    const hairOn = () => {
      if (!styled) return;
      const n = +c.hairs.slice(2), [ax, ay] = HAIR_AT[n - 1], x = PX + (girl ? 98 : 87) - ax, y = PT + (girl ? -6 : -4) - ay;
      if (n < 76) return g.drawImage(hairOf(c.hairs, c.hairc), x, y); // ผมอยู่หน้าเสื้อ
      // วิกชุดใหม่: ขยายจากระดับตาให้เท่าโครงผมของหัวต้นแบบ พร้อมเส้นขอบหนาเหมือนกัน
      const [k, cx, cy, dy] = girl ? WIG_FIT.girl : WIG_FIT.boy, im = framed(c.hairs, c.hairc);
      g.imageSmoothingEnabled = false;
      g.drawImage(im, Math.round(cx + (x - cx) * k - EDGE * k), Math.round(cy + (y - cy) * k + dy - EDGE * k), Math.round(im.width * k), Math.round(im.height * k));
    };
    if (!hood) return hairOn();
    g.save(); g.beginPath(); g.ellipse(PX + (girl ? 98 : 87), PT + 99, 47, 36, 0, 0, 7); g.clip(); // ใส่ฮู้ด: ผมโผล่เฉพาะในช่องหน้า
    styled ? hairOn() : g.drawImage(dyed(c.sp, c.hairc, c.eyec), PX, PT); g.restore();
  }
  /** สัตว์เลี้ยงพร้อมชุดกับของแต่ง */
  function pet(c) {
    const id = c.pet, d = PET_DOLL[id], im = IM[id]; if (!d || (c.petw === 'none' && c.peta === 'none')) return im;
    const key = 'p' + id + c.petw + c.peta; if (cache.has(key)) return cache.get(key);
    // วางบนตารางเดียวกับตัวน้อง 1 ช่อง = 4 พิกเซล ชุดจึงมีเม็ดเท่ากัน
    const W0 = im.width / 4, H0 = im.height / 4, f = H0 / d.H, P = 7, cv = make(W0 + P * 2, H0 + P), g = cv.getContext('2d'), hood = HOOD.includes(c.petw), n = Math.round; g.imageSmoothingEnabled = false;
    const at = (s, w, h, x, y) => { const p = blocks(IM[s], n(w * f), n(h * f)); g.drawImage(p, n(P + x * f - p.width / 2), n(P + y * f)); }, body = (x = 0, y = 0) => g.drawImage(im, P + x, P + y, W0, H0);
    const face = (x, y, a, b, box) => { g.save(); g.beginPath(); if (box) g.rect(P, P, W0, box); for (let r = -Math.ceil(b); r <= b; r++) { const w = n(a * Math.sqrt(Math.max(0, 1 - (r / b) ** 2))); g.rect(n(P + x) - w, n(P + y) + r, w * 2, 1); } g.clip(); };
    body();
    if (hood) {
      const p = IM[c.petw], w = 116, h = w * p.height / p.width, y = d.face[1] - h * .42; at(c.petw, w, h, d.cx, y);
      face(d.cx * f, (d.face[1] + 3) * f, w * .31 * f, h * .19 * f); body(n((d.cx - d.face[0]) * f)); g.restore();
    } else if (c.petw !== 'none') { const tall = ['n16', 'n17'].includes(c.petw) ? 8 : 0; at(c.petw, d.w, d.h + tall, d.cx, d.neck - 6 - tall); face(d.cx * f, (d.neck - 18) * f, d.w * .43 * f, 17 * f, n((d.neck - 16) * f)); body(); g.restore(); }
    const a = c.peta;
    if (a !== 'none' && !hood) { const p = IM[a], k = +a.slice(1), head = k >= 67, w = head ? 72 : k >= 64 ? 60 : k >= 61 ? 46 : 58, h = w * p.height / p.width; at(a, w, h, d.cx, head ? (id === 'n2' ? 12 : 4) - h * .5 + (k === 67 ? 6 : 0) : d.neck - 6); }
    const out = make(cv.width * 4, cv.height * 4), q = out.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(cv, 0, 0, out.width, out.height);
    cache.set(key, out); return out;
  }
  /** ย่อรูปลงตาราง w x h โดยเลือกสีเด่นของแต่ละช่อง เส้นขอบจึงไม่จางเข้าไปในสีพื้น */
  function blocks(im, w, h) {
    const K = 4, a = make(w * K, h * K), q = a.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, w * K, h * K);
    const d = q.getImageData(0, 0, w * K, h * K).data, o = make(w, h), g = o.getContext('2d'), px = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dark = [], lite = []; for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { const p = ((y * K + j) * w * K + x * K + i) * 4; if (d[p + 3] > 127) (d[p] * .3 + d[p + 1] * .59 + d[p + 2] * .11 < 75 ? dark : lite).push(p); }
      if (dark.length + lite.length < K * K / 2) continue; const use = dark.length >= lite.length * .85 ? dark : lite, t = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) px.data[t + c] = use.reduce((s, p) => s + d[p + c], 0) / use.length; px.data[t + 3] = 255;
    }
    g.putImageData(px, 0, 0); return o;
  }
  /** ของตกแต่งให้เข้าชุดกับตัวละคร: ตัดขอบว่าง ลงตารางพิกเซลเดียวกัน แล้วใช้เส้นขอบสีและความหนาเดียวกันทุกชิ้น
      box = ช่องพิกเซลตามด้านที่ยาวกว่า (fit 'h' = ยึดความสูง) */
  const propUrl = (k, box, fit) => toUrl('pr' + k + box + fit, () => {
    const im = IM[k], a = make(im.width, im.height), q = a.getContext('2d'); q.drawImage(im, 0, 0);
    const d = q.getImageData(0, 0, a.width, a.height).data; let x0 = a.width, y0 = a.height, x1 = 0, y1 = 0;
    for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) if (d[(y * a.width + x) * 4 + 3] > 127) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1, cut = make(cw, ch); cut.getContext('2d').drawImage(a, -x0, -y0);
    const s = (box - 2) / (fit === 'h' ? ch : Math.max(cw, ch)), w = Math.max(1, Math.round(cw * s)), h = Math.max(1, Math.round(ch * s)), b = blocks(cut, w, h);
    const W2 = w + 2, H2 = h + 2, o = make(W2, H2), g = o.getContext('2d'); g.drawImage(b, 1, 1);
    const px = g.getImageData(0, 0, W2, H2), on = Uint8Array.from({ length: W2 * H2 }, (_, i) => px.data[i * 4 + 3] > 127 ? 1 : 0), at = (x, y) => x >= 0 && y >= 0 && x < W2 && y < H2 && on[y * W2 + x];
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
      const near = at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1), me = at(x, y);
      if (me ? near < 4 : near) px.data.set([58, 40, 44, 255], (y * W2 + x) * 4);
    }
    g.putImageData(px, 0, 0); const out = make(W2 * 4, H2 * 4), z = out.getContext('2d'); z.imageSmoothingEnabled = false; z.drawImage(o, 0, 0, out.width, out.height); return out;
  });
  const petUrl = cfg => { const c = clean(cfg); return toUrl('pu' + c.pet + c.petw + c.peta, () => { const p = pet(c), cv = make(p.width, p.height); cv.getContext('2d').drawImage(p, 0, 0); return cv; }); };
  /** รวมตัวละคร + หมวก แว่น ของในมือ เป็นผืนเดียว */
  function char(cfg, pose) {
    const c = clean(cfg), id = pose || c.sp, key = 'c' + JSON.stringify(c) + id;
    if (cache.has(key)) return cache.get(key);
    const im = IM[id], cv = make(im.width + PX * 2, im.height + PT), g = cv.getContext('2d'), [hx, hw] = headBox(id), cx = PX + hx + hw / 2;
    const put = (s, w, x, y, r = 0) => { const p = IM[s], h = w * p.height / p.width; g.save(); g.translate(x, y); g.rotate(r); g.drawImage(p, -w / 2, -h / 2, w, h); g.restore(); };
    DOLL[id] ? doll(g, c) : g.drawImage(im, PX, PT);
    const fitOn = (k, dx = 0) => { const p = IM[k]; g.drawImage(p, PX + dx + (id === 'i7' ? 97 : 87) + GEMFIT[k][0] - Math.round(p.width / 2), PT + GEMFIT[k][1]); };
    if (KIND[c.eye] === 'fit') { const p = IM[c.eye], w = p.width * .9, h = p.height * .9, x = PX + (id === 'i7' ? 97 : 87) + GEMFIT[c.eye][0]; g.drawImage(p, x - w / 2, PT + GEMFIT[c.eye][1] + p.height * .05 - EYE_UP, w, h); }
    else if (DOLL[id] && KIND[c.eye] === 'frame') g.drawImage(IM[c.eye], PX + (id === 'i7' ? 50 : 41), PT + (id === 'i7' ? 83 : 82) - EYE_UP); // กรอบเดิมของผู้ชาย วางตรงตาพอดีทีละพิกเซล
    else if (c.eye !== 'none') put(c.eye, hw * .64, cx + hw * .06, PT + hw * .62 - EYE_UP);
    const kind = KIND[c.hat];
    if (kind === 'fit') fitOn(c.hat, ['ga10', 'ga11'].includes(c.hat) ? BAND_X : 0);
    else if (kind === 'hood') { if (DOLL[id]) { const [x, y, rx] = HOLE[c.hat], p = IM[c.hat], s = 46 / rx; g.drawImage(p, PX + (id === 'i7' ? 98 : 87) - x * s, PT + 99 - y * s, p.width * s, p.height * s); } }
    else if (kind === 'ears') { const w = hw * .62; put(c.hat, w, cx + BAND_X, BAND_END - w * IM[c.hat].height / IM[c.hat].width / 2); } // หูที่มาเป็นวงคาด
    else if (kind === 'cap') put(c.hat, hw * .74, cx + hw * .02 + BAND_X, PT + 72 - hw * .74 * IM[c.hat].height / IM[c.hat].width / 2, .06);
    else if (kind === 'clip') put(c.hat, hw * .22, cx + hw * .3, PT + hw * .2, .2);
    else if (c.hat !== 'none' && !HATTED.includes(id)) {
      const bow = ['g27', 'g28', 'g29', 'i62', 'i75', 'k31', 'k49', 'k50', 'l39', 'l41', 'l42', 'l84', 'l43', 'l90', 's66', 't62', 't72', 'r33', 'r58', 'r32', 'q40', 'q41', 'q42', 'q43', 'q44', 'q57', 'q59'].includes(c.hat) || kind === 'bow', band = kind === 'band' || ['g5', 'g7', 'g35', 'i61', 'l45', 'l46', 'l74', 'l85', 'l48', 'q73', 'q74', 'q75', 's64', 't61'].includes(c.hat);
      bow ? put(c.hat, hw * (['t72', 'r32', 'q42', 'q43', 'q44'].includes(c.hat) ? .24 : .46), cx + hw * .3, PT + hw * .16, .2) : (() => {
        const tiny = ['g35', 'l48', 'mh12'].includes(c.hat), w = hw * (tiny ? .56 : band ? .92 : .9), h = w * IM[c.hat].height / IM[c.hat].width;
        let y = band && !tiny ? BAND_END - h / 2 : PT + hw * (tiny ? .09 : c.hat === 'g4' ? .2 : .14); // ที่คาดผม: ปลายสองข้างลงมาถึงแนวหน้าผากกับหู
        if (!band && DOLL[id]) y = Math.min(y, PT + 70 - h / 2); // ขอบหมวกต้องอยู่เหนือตาเสมอ
        put(c.hat, w, cx + (band ? BAND_X : hw * .02 + BAND_X), y, band || c.hat === 'g4' ? 0 : .08);
      })();
    }
    if (c.hold !== 'none') {
      const p = IM[c.hold], w = Math.min(52, 62 * p.width / p.height), h = w * p.height / p.width;
      if (!DOLL[id]) put(c.hold, w, PX + im.width * .84, PT + im.height * .8, .1);
      else { // ของอยู่ในมือ: หูกระเป๋า (หรือกลางของ) ตรงมือ แล้ววาดมือเดิมทับ
        const [mx, my] = id === 'i7' ? [134, 183] : [122, 184], bag = /กระเป๋า|ถุง|เป้/.test(WEAR.hold[c.hold]) && !/เดินทาง|คาดอก/.test(WEAR.hold[c.hold]);
        const under = make(cv.width, cv.height); under.getContext('2d').drawImage(cv, 0, 0);
        put(c.hold, w, PX + mx + 5, PT + my + (bag ? h * .38 : -h * .12));
        if (bag) { g.save(); g.beginPath(); g.ellipse(PX + mx, PT + my, 7, 7, 0, 0, 7); g.clip(); g.drawImage(under, 0, 0); g.restore(); }
      }
    }
    cache.set(key, cv); return cv;
  }
  const toUrl = (key, fn) => { if (cache.size > 400) cache.clear(); if (!cache.has(key)) cache.set(key, fn().toDataURL()); return cache.get(key); };
  const POSE_OF = { wave: { b: 'e2', g: 'e3' }, peek: { b: 'f55', g: 'f60' }, sleep: { b: 'f52', g: 'f54' }, think: { b: 'f10', g: 'f17' }, love: { b: 'f51', g: 'f62' }, cheer: { b: 'e14', g: 'e15' } };
  const poseFor = (c, pose) => POSE_OF[pose]?.[persona(clean(c))];
  const charUrl = (cfg, pose) => { const c = clean(cfg), p = poseFor(c, pose); return toUrl('u' + JSON.stringify(c) + p, () => char(p ? { ...c, hold: 'none' } : c, p)); };
  /** ปลายแขนซ้ายขวาตรงระดับมือ นับจากกลางตัว */
  const handsOf = (im, mid, k) => {
    const y0 = Math.round(im.height - 74 / k), { data: d, width: w } = im.getContext('2d').getImageData(0, y0, im.width, Math.round(24 / k)); let a = w, b = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 127) { const x = (i >> 2) % w; if (x < a) a = x; if (x > b) b = x; }
    return [mid - a * k, b * k - mid];
  };
  // รูปน้องที่หันหน้าไปทางซ้าย กลับด้านตอนเดินไปทางขวา
  const FACES_LEFT = ['pd27', 'pd28', 'pd29', 'pd30', 'pd1', 'pd2', 'pd3', 'pd4', 'pd6', 'pd8', 'pd9', 'pd10', 'pd11', 'pd12', 'pd14', 'pd15', 'pd17', 'pd18', 'pd19', 'pd22', 'm2', 'm9', 'm14', 'm15', 'm16', 'm17', 'm18a', 'm19', 'm24', 'm32', 'm40', 'm41', 'm42', 'm43', 'k53'];
  /** กระโดดไปทางขวาด้วยกัน เฟรม 0 ทุกคนลอยพร้อมกัน เฟรม 1 ทุกคนแตะพื้นแล้วสัตว์เลี้ยงลอย (รองเท้าเป็นรูปหน้าตรง ท่าเดินจึงดูไม่ไปไหน) */
  const walkUrl = (list, step) => { const cs = list.slice(0, 4).map(c => ({ ...clean(c), hold: 'none' })), pals = palsOf(cs); return toUrl('w' + step + JSON.stringify(cs), () => {
    const L = pals.length ? 220 + (pals.length - 1) * 112 : 122, FLOOR = 350, HOP = 26; let cx = L, last = null;
    const men = cs.map((c, i) => { const im = char(c), k = IM[c.sp].height > 250 ? 241 / IM[c.sp].height : 1, w = im.width * k, h = im.height * k, mid = c.sp === 'i7' ? PX + 91 : c.sp === 'i2' ? PX + 79 : w / 2, hand = handsOf(im, mid, k), girl = c.sp === 'i7';
      if (last) cx += Math.round(last.hand[1] + hand[0]) + (girl && last.girl ? 6 : -4); // ชิดกันจนปลายแขนเสื้อแตะมือกันเอง ใช้รูปเดิมทั้งตัว ไม่ยืดไม่วาดเพิ่ม
      last = { hand, girl }; return { im, w, h, mid, cx, girl }; });
    const cv = make(cx + 110, FLOOR + 4), g = cv.getContext('2d'), shade = (x, w) => RR(g, 'rgba(64,48,58,.18)', Math.round(x - w / 2), FLOOR - 8, w, 10, 4);
    const dust = (x, y, r) => { g.fillStyle = '#D9C3B4'; g.fillRect(x + 4, y, r - 8, r); g.fillRect(x, y + 4, r, r - 8); };
    pals.forEach((pal, i) => { const p = pet(pal), h = p.height * .72, w = p.width * .72; if (step) shade(64 + i * 112, 90); g.save(); g.translate(64 + i * 112, 0); if (FACES_LEFT.includes(pal.pet)) g.scale(-1, 1); g.drawImage(p, -w / 2, FLOOR - h - (step ? HOP * .7 : 0), w, h); g.restore(); });
    if (!pals.length && step) { dust(8, FLOOR - 22, 16); dust(28, FLOOR - 12, 12); }
    if (!step) men.forEach(m => shade(m.cx, 96));
    men.sort((a, b) => b.girl - a.girl).forEach(m => g.drawImage(m.im, m.cx - m.mid, FLOOR - m.h - (step ? 0 : HOP), m.w, m.h)); // ผมยาวอยู่ชั้นหลัง จะได้ไม่บังแว่น
    return cv; }); };
  const faceUrl = cfg => toUrl('f' + JSON.stringify(clean(cfg)), () => { const c = clean(cfg), [hx, hw] = headBox(c.sp), s = hw * 1.12, o = make(112, 112), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(char(c), PX + hx + hw / 2 - s / 2, PT - s * .14, s, s, 0, 0, 112, 112); return o; });

  // ---------- ฉาก (160 x 90) ----------
  const W = 160, H = 90;
  function sky(g, cols, h = H) {
    const n = cols.length, bh = h / n;
    cols.forEach((c, i) => {
      const y = Math.round(i * bh); R(g, c, 0, y, W, Math.ceil(bh) + 1);
      if (i) for (let x = 0; x < W; x++) { if (x % 2) R(g, cols[i], x, y - 1); if (x % 4 === 0) R(g, cols[i], x, y - 2); }
    });
  }
  const cloud = (g, x, y, s = 1, c = '#FFFCF8') => { RR(g, c, x, y + 3 * s, 22 * s, 5 * s, 2); RR(g, c, x + 4 * s, y, 8 * s, 8 * s, 3 * s); RR(g, c, x + 10 * s, y + s, 8 * s, 7 * s, 3 * s); R(g, 'rgba(217,149,165,.22)', x + 2, y + 7 * s, 22 * s - 4, 1); };
  const hill = (g, c, base, amp, freq, ph) => { for (let x = 0; x < W; x++) { const y = Math.round(base - amp * (.5 + .5 * Math.sin(x * freq + ph)) - 2 * Math.sin(x * freq * 2.7)); R(g, c, x, y, 1, H - y); } };
  const blossom = (g, x, y, s = 1) => { R(g, '#8D6A5A', x - 1, y, 3, 26); R(g, '#8D6A5A', x + 2, y + 4, 5, 2); const r = rng(x * 31 + y * 7 + 5); for (const [dx, dy, d] of [[-14, -6, 14], [-4, -13, 16], [6, -5, 14], [-8, 1, 12]]) RR(g, '#F4C8D2', x + dx * s, y + dy * s, d, d - 2, 6); for (let i = 0; i < 26; i++) R(g, r() > .5 ? '#FFFCF8' : '#E3A2B1', Math.round(x - 12 + r() * 28), Math.round(y - 11 + r() * 20), 2, 1); };
  const stars = (g, n, seed = 9, h = 40) => { const r = rng(seed); for (let i = 0; i < n; i++) R(g, r() > .7 ? '#F8E5A6' : '#FFFCF8', r() * W | 0, r() * h | 0); };
  const lantern = (g, x, y, c = '#E58B9B') => { R(g, LINE, x + 3, y - 3, 1, 3); RR(g, c, x, y, 7, 8, 2); R(g, '#F8E5A6', x + 2, y + 2, 3, 4); R(g, LINE, x + 2, y + 8, 3, 1); };
  const roof = (g, x, y, w, c = '#7C6A75') => { R(g, c, x, y, w, 3); R(g, c, x - 3, y + 3, w + 6, 2); R(g, c, x - 6, y + 5, w + 12, 2); R(g, c, x - 8, y + 4, 3, 2); R(g, c, x + w + 5, y + 4, 3, 2); R(g, '#FFFCF8', x + 2, y + 1, w - 4, 1); };
  const windows = (g, x, y, w, h, on) => { const r = rng(x * 13 + w); for (let i = 2; i < h - 2; i += 4) for (let j = 2; j < w - 2; j += 4) if (r() > .35) R(g, on, x + j, y + i, 2, 2); };

  const SCENES = {
    flight: { th: 'ขึ้นเครื่อง', seats: [[48, 35], [74, 35]], draw(g) {
      sky(g, ['#BCD3E8', '#D0DDEB', '#EBD9E2', '#F8D9DC', '#FCE9D8']); cloud(g, 8, 10); cloud(g, 118, 16); cloud(g, 60, 72, 2); cloud(g, -10, 68, 2); cloud(g, 118, 74, 2);
      const p = make(130, 60), q = p.getContext('2d');
      RR(q, '#FFFCF8', 8, 20, 112, 26, 12); R(q, '#FFFCF8', 8, 26, 20, 12); for (let i = 0; i < 18; i++) R(q, '#F4C8D2', 8 + (i >> 1), 4 + i, 14 - (i >> 2), 1);
      R(q, '#F4C8D2', 12, 38, 104, 3); R(q, '#D995A5', 12, 41, 100, 1); RR(q, '#9DB6CC', 104, 25, 10, 6, 2);
      for (let i = 0; i < 12; i++) R(q, '#EAD9D8', 44 - i, 42 + i, 26, 1);
      outline(p); g.drawImage(p, 14, 14);
      for (const x of [48, 74]) { RR(g, LINE, x - 1, 34, 24, 20, 5); RR(g, '#CFE0EE', x, 35, 22, 18, 5); }
    } },
    palace: { th: 'วังและฮันอก', draw(g) {
      sky(g, ['#C9D6EC', '#DCDCEB', '#F2DCE3', '#FBE6DA'], 60); cloud(g, 12, 8); cloud(g, 124, 14); hill(g, '#C6CFDD', 54, 18, .045, 1); hill(g, '#B7CBBE', 60, 8, .08, 3);
      R(g, '#EFE0CF', 0, 60, W, 30); for (let y = 64; y < 90; y += 6) R(g, '#E3CFBC', 0, y, W, 1);
      R(g, '#F3E5D6', 18, 48, 124, 14); for (let x = 20; x < 142; x += 8) R(g, '#DCC8B4', x, 52, 1, 9); roof(g, 16, 43, 128);
      R(g, '#C97F7F', 54, 34, 52, 28); R(g, '#8FB5A6', 54, 34, 52, 4); R(g, '#5E4A48', 72, 44, 16, 18); R(g, '#C97F7F', 58, 40, 3, 22); R(g, '#C97F7F', 99, 40, 3, 22); roof(g, 50, 24, 60); R(g, '#C97F7F', 62, 16, 36, 9); R(g, '#8FB5A6', 62, 16, 36, 2); roof(g, 60, 8, 40);
      blossom(g, 14, 42); blossom(g, 148, 44);
    } },
    city: { th: 'ไฟเมืองตอนเย็น', draw(g) {
      sky(g, ['#A9A6D3', '#C6AFD6', '#E5B8CF', '#F6C9C6', '#FBDDBE'], 64); stars(g, 16, 4, 20); hill(g, '#B79CBE', 60, 16, .035, 2);
      R(g, '#8F7AA8', 78, 12, 3, 40); RR(g, '#F4C8D2', 73, 18, 13, 6, 2); R(g, '#FFFCF8', 79, 6, 1, 8); R(g, '#8F7AA8', 74, 24, 11, 2);
      [[0, 40, 18, '#9A86B2'], [16, 30, 14, '#A892BD'], [32, 44, 20, '#8F7AA8'], [54, 38, 16, '#A892BD'], [92, 42, 18, '#9A86B2'], [108, 28, 14, '#A892BD'], [124, 38, 20, '#8F7AA8'], [144, 32, 16, '#9A86B2']].forEach(([x, y, w, c]) => { R(g, c, x, y, w, 40); windows(g, x, y, w, 30, '#F8E5A6'); });
      R(g, '#D9B7C6', 0, 70, W, 20); R(g, '#F1D7DC', 0, 70, W, 2); for (let x = 4; x < W; x += 16) R(g, '#FFFCF8', x, 80, 8, 1);
    } },
    cafe: { th: 'คาเฟ่', draw(g) {
      R(g, '#FBEFE2', 0, 0, W, 66); for (let x = 0; x < W; x += 10) R(g, '#F8E3DF', x, 0, 5, 66); R(g, '#D9B99C', 0, 66, W, 24); for (let y = 70; y < 90; y += 5) R(g, '#CCA988', 0, y, W, 1);
      RR(g, LINE, 10, 9, 54, 42, 3); RR(g, '#CFE0EE', 12, 11, 50, 38, 2); cloud(g, 18, 18); hill2(g); R(g, LINE, 36, 11, 1, 38); R(g, LINE, 12, 30, 50, 1);
      for (let i = 0; i < 8; i++) RR(g, i % 2 ? '#FFFCF8' : '#F4C8D2', 7 + i * 7.5 | 0, 5, 8, 9, 2);
      R(g, '#B98F74', 98, 24, 54, 2); R(g, '#B98F74', 98, 40, 54, 2); [[102, '#F4C8D2'], [112, '#F8E5A6'], [122, '#FFFCF8'], [134, '#B9D4C3']].forEach(([x, c]) => { RR(g, c, x, 17, 7, 7, 2); RR(g, c, x + 6, 34, 6, 6, 1); });
      R(g, '#8D756A', 80, 0, 1, 12); RR(g, '#F8E5A6', 75, 12, 11, 7, 3); R(g, 'rgba(248,229,166,.3)', 70, 19, 21, 30);
      RR(g, '#EBC7B0', 96, 54, 60, 5, 2); R(g, '#B98F74', 98, 59, 56, 26); RR(g, '#FFFCF8', 104, 46, 10, 8, 2); R(g, '#C79B7C', 106, 47, 6, 1); RR(g, '#E9BE86', 122, 48, 14, 6, 3); R(g, '#C9955B', 126, 48, 1, 5); R(g, '#C9955B', 131, 48, 1, 5); RR(g, '#F4C8D2', 142, 46, 8, 8, 2); RR(g, '#D995A5', 144, 43, 4, 4, 2);
      function hill2(q) { for (let x = 12; x < 62; x++) R(q, '#B9D4C3', x, 42 - Math.round(3 * Math.sin(x * .15)), 1, 7 + Math.round(3 * Math.sin(x * .15))); }
    }, at: [44, 66] },
    sea: { th: 'ทะเล', draw(g) {
      sky(g, ['#BFDCEB', '#D4E6EC', '#F6E6DF', '#FBDDD6'], 44); RR(g, '#F8E5A6', 116, 8, 14, 14, 7); cloud(g, 14, 10); cloud(g, 70, 18);
      hill(g, '#AFC9BE', 44, 14, .05, 4.4); R(g, '#A8D5D5', 0, 42, W, 24); R(g, '#BFE3DF', 0, 48, W, 18); const r = rng(77); for (let i = 0; i < 34; i++) R(g, '#FFFCF8', r() * W | 0, 44 + r() * 18 | 0, 5, 1);
      for (let x = 0; x < W; x++) { const y = 64 + Math.round(2 * Math.sin(x * .12)); R(g, '#FFFCF8', x, y, 1, 2); R(g, '#F7E4C8', x, y + 2, 1, 30); } for (let i = 0; i < 24; i++) R(g, '#E9CFAB', r() * W | 0, 70 + r() * 18 | 0, 2, 1);
      R(g, '#8D756A', 25, 44, 2, 34); for (let i = 0; i < 12; i++) R(g, (i >> 1) % 2 ? '#FFFCF8' : '#E8A0AF', 26 - i * 1.5 | 0, 38 + i, 2 + i * 3, 1); RR(g, '#F4C8D2', 10, 78, 32, 5, 2);
    } },
    field: { th: 'ทุ่งดอกไม้', draw(g) {
      sky(g, ['#C2DAEC', '#D8E5EC', '#F4E7E4', '#FBEBD5'], 48); cloud(g, 20, 8); cloud(g, 112, 12); hill(g, '#BFCFC4', 48, 20, .03, .6); hill(g, '#A9C6AE', 54, 8, .07, 2); R(g, '#C5D6A0', 0, 54, W, 36);
      const r = rng(21); for (let i = 0; i < 420; i++) { const y = 54 + r() * 34 | 0; R(g, r() > .25 ? '#F6DB7C' : '#FFF3C4', r() * W | 0, y, y > 70 ? 3 : 2, y > 70 ? 2 : 1); } for (let y = 58; y < 90; y++) { const w = (y - 54) * 1.2 | 0; R(g, '#EBD8B8', 80 - w / 2 | 0, y, w, 1); }
    } },
    temple: { th: 'วัดเมืองเหนือ', draw(g) {
      sky(g, ['#CFCDE6', '#E7D0E0', '#F9D8CF', '#FCE8C9'], 60); cloud(g, 10, 14); cloud(g, 120, 8); hill(g, '#B9C4C4', 58, 18, .04, 3); hill(g, '#A5BFA9', 64, 7, .09, 1); R(g, '#EFDFC8', 0, 62, W, 28); for (let y = 66; y < 90; y += 6) R(g, '#E2CDB0', 0, y, W, 1);
      for (let i = 0; i < 38; i++) { const w = 3 + Math.round((i / 38) ** 1.6 * 34); R(g, i % 5 ? '#EFCB74' : '#D9AE55', 80 - (w >> 1), 12 + i, w, 1); } R(g, '#D9AE55', 79, 4, 2, 9); R(g, '#EFCB74', 56, 50, 48, 6); R(g, '#D9AE55', 52, 56, 56, 7); R(g, '#FFFCF8', 54, 58, 52, 1);
      [28, 118].forEach(x => { for (let i = 0; i < 12; i++) R(g, '#C97F6B', x + 7 - i, 34 + i, 2 + i * 2, 1); R(g, '#D9AE55', x + 7, 31, 1, 4); R(g, '#F7E9D8', x, 46, 16, 16); R(g, '#8D5F55', x + 5, 51, 6, 11); });
      blossom(g, 10, 46); blossom(g, 152, 44);
    } },
    torii: { th: 'โทริอิและซากุระ', draw(g) {
      sky(g, ['#C4D0EA', '#DAD5EA', '#F3D9E2', '#FBE3DC'], 60); for (let i = 0; i < 34; i++) { const w = 8 + i * 3; R(g, i < 9 ? '#FFFCF8' : '#B8BFDB', 80 - (w >> 1), 18 + i, w, 1); } for (let x = 66; x < 96; x += 4) R(g, '#FFFCF8', x, 27, 2, 3); hill(g, '#B3CBBB', 62, 9, .07, 2); R(g, '#E9DCCB', 0, 62, W, 28); for (let y = 66; y < 90; y += 6) R(g, '#DBCAB5', 0, y, W, 1);
      R(g, '#DE8078', 26, 34, 5, 34); R(g, '#DE8078', 58, 34, 5, 34); R(g, '#C96A66', 22, 36, 45, 4); R(g, '#DE8078', 18, 26, 53, 4); R(g, '#5E4A48', 16, 23, 57, 3); R(g, '#5E4A48', 25, 65, 7, 4); R(g, '#5E4A48', 57, 65, 7, 4);
      [[122, 50, 24], [124, 38, 20], [126, 26, 16]].forEach(([x, y, w]) => { R(g, '#DE8078', x + 2, y + 5, w - 4, 8); roof(g, x, y, w, '#6E6078'); }); R(g, '#D9AE55', 133, 15, 2, 12);
      blossom(g, 10, 44); blossom(g, 104, 48); const r = rng(3); for (let i = 0; i < 26; i++) R(g, '#F4C8D2', r() * W | 0, 20 + r() * 66 | 0, 2, 1);
    } },
    night: { th: 'มื้อค่ำใต้โคมไฟ', draw(g) {
      sky(g, ['#6F6A9C', '#8579A9', '#A98BB5', '#CDA0B8'], 64); stars(g, 40, 12, 34); RR(g, '#FFF3C4', 130, 6, 12, 12, 6); RR(g, '#6F6A9C', 126, 4, 11, 11, 5);
      [[0, '#8C6A72'], [58, '#7E6078'], [112, '#8C6A72']].forEach(([x, c], i) => { R(g, c, x, 34, 50, 36); roof(g, x + 2, 28, 46, '#55476A'); R(g, '#F8DFA0', x + 6, 44, 14, 12); R(g, '#F8DFA0', x + 28, 44, 14, 26); R(g, c, x + 12, 44, 1, 12); for (let k = 0; k < 6; k++) R(g, k % 2 ? '#FFFCF8' : ['#D995A5', '#B9D4C3', '#F4C8D2'][i], x + 25 + k * 3, 42, 3, 5); });
      for (let x = 0; x < W; x++) R(g, LINE, x, 20 + Math.round(4 * Math.sin(x / W * Math.PI * 4) ** 2)); for (let x = 8; x < W; x += 20) lantern(g, x, 24 + (x % 3));
      R(g, '#9C82A0', 0, 70, W, 20); for (let x = 0; x < W; x += 12) R(g, '#B598B2', x, 74 + (x % 5), 7, 1); R(g, 'rgba(248,223,160,.25)', 26, 70, 18, 14); R(g, 'rgba(248,223,160,.25)', 84, 70, 18, 14);
    } },
    market: { th: 'ตลาดและของกิน', draw(g) {
      sky(g, ['#CBDDEB', '#E3E0E8', '#F8E2DB'], 50); cloud(g, 66, 6); R(g, '#EAD8C6', 0, 60, W, 30); for (let y = 64; y < 90; y += 6) R(g, '#DCC6B0', 0, y, W, 1);
      [[4, '#E8A0AF'], [58, '#F1D488'], [112, '#A9CDB8']].forEach(([x, c], n) => { R(g, '#8D756A', x + 2, 30, 2, 38); R(g, '#8D756A', x + 40, 30, 2, 38); R(g, '#FBEFE2', x + 4, 32, 36, 20); for (let i = 0; i < 6; i++) RR(g, i % 2 ? '#FFFCF8' : c, x - 1 + i * 8, 22, 8, 12, 2); R(g, '#C79B7C', x, 52, 44, 4); R(g, '#B98F74', x + 1, 56, 42, 12); for (let i = 0; i < 5; i++) RR(g, [['#E58B7A', '#F1C06A'], ['#8FBF9A', '#F4C8D2'], ['#E9BE86', '#D995A5']][n][i % 2], x + 3 + i * 8, 46, 7, 6, 3); R(g, 'rgba(255,255,255,.7)', x + 12, 38, 1, 5); R(g, 'rgba(255,255,255,.7)', x + 15, 36, 1, 6); });
    } },
    train: { th: 'นั่งรถไฟ', seats: [[18, 45], [46, 45], [74, 45]], draw(g) {
      sky(g, ['#C4D8EA', '#DCE1EC', '#F6DEDF', '#FCEAD8'], 56); cloud(g, 14, 6); cloud(g, 110, 10); hill(g, '#C3C9DD', 54, 22, .05, 2); hill(g, '#B4CDBB', 62, 8, .09, 0); R(g, '#D8C7B0', 0, 76, W, 14); for (let x = 0; x < W; x += 8) R(g, '#A88C78', x, 80, 5, 3); R(g, '#8D756A', 0, 78, W, 1);
      const p = make(160, 46), q = p.getContext('2d'); RR(q, '#FFFCF8', -20, 4, 160, 34, 6); for (let i = 0; i < 24; i++) R(q, '#FFFCF8', 130, 12 + i, 8 + i * .8 | 0, 1); R(q, '#F4C8D2', 0, 29, 154, 3); R(q, '#D995A5', 0, 32, 156, 1); RR(q, '#9DB6CC', 118, 10, 18, 9, 3); outline(p); g.drawImage(p, 0, 37);
      for (const x of [18, 46, 74]) { RR(g, LINE, x - 1, 44, 24, 20, 4); RR(g, '#CFE0EE', x, 45, 22, 18, 4); } R(g, LINE, 104, 44, 1, 26);
    } },
    home: { th: 'กลับบ้าน', draw(g) {
      sky(g, ['#D6C8E3', '#EBCBDB', '#F9D3CB', '#FCE6C6'], 62); RR(g, '#FFF3C4', 30, 26, 18, 18, 9); cloud(g, 64, 10); hill(g, '#BFC9B8', 62, 10, .06, 1); R(g, '#C8D5AE', 0, 62, W, 28); for (let y = 68; y < 90; y++) R(g, '#EFDFC8', 96 - (y - 68) * 2, y, 26 + (y - 68), 1);
      R(g, '#FBEFE2', 88, 36, 50, 32); for (let i = 0; i < 18; i++) R(g, '#D98F9C', 112 - i * 1.8 | 0, 18 + i, 3 + i * 3.4 | 0, 1); R(g, '#8D5F55', 102, 50, 11, 18); R(g, '#F8E5A6', 111, 58, 1, 2); RR(g, LINE, 119, 45, 13, 12, 1); R(g, '#F8E5A6', 120, 46, 11, 10); R(g, LINE, 125, 46, 1, 10); R(g, '#B98F74', 128, 14, 6, 12); blossom(g, 150, 46);
    }, at: [14, 38] },
  };

  for (const [k, pic, th] of [['fuji', 'j38', 'ภูเขากับซากุระ'], ['pagoda', 'j39', 'เจดีย์ห้าชั้น'], ['gate', 'j40', 'โทริอิกลางน้ำ'], ['tower', 'j41', 'หอคอยในเมือง'], ['palm', 'j42', 'หาดต้นปาล์ม'], ['europe', 'j43', 'เมืองเก่ายุโรป'], ['bridge', 'j44', 'สะพานกลางคืน'], ['cabin', 'j45', 'กระท่อมหิมะ'], ['sunflower', 'j48', 'ทุ่งทานตะวัน'], ['tulip', 'j49', 'สวนทิวลิป'], ['lavender', 'j50', 'ทุ่งลาเวนเดอร์'], ['maple', 'j52', 'ใบไม้แดง'], ['pine', 'j53', 'ป่าสนหิมะ'], ['desert', 'j54', 'ทะเลทราย']]) SCENES[k] = { th, pic };

  // คาเฟ่ ห้าง บ้าน และวิวเมือง
  for (const [k, th] of [['sushibar', 'ร้านซูชิ'], ['pastelcafe', 'คาเฟ่พาสเทล'], ['bakery', 'ร้านเบเกอรี่'], ['coffeebar', 'บาร์กาแฟ'], ['flowerarch', 'ซุ้มดอกไม้'], ['marathon', 'เส้นชัยมาราธอน'], ['mountain', 'ชมวิวภูเขา'], ['zoo', 'สวนสัตว์'], ['concert', 'คอนเสิร์ต'], ['mala', 'หม้อไฟหม่าล่า'], ['shabu', 'ชาบู'], ['yakiniku', 'ปิ้งย่าง'], ['riverpark', 'สวนริมแม่น้ำ'], ['palmbeach', 'ชายหาดต้นมะพร้าว'], ['nightterrace', 'ระเบียงวิวกลางคืน'], ['funfair', 'สวนสนุก'], ['cafefront', 'หน้าร้านคาเฟ่'], ['cafebar', 'เคาน์เตอร์กาแฟ'], ['tea', 'ร้านชาสีชมพู'], ['reading', 'มุมอ่านหนังสือ'], ['sunset', 'ระเบียงริมน้ำ'], ['dusk', 'ดาดฟ้าวิวเมือง'], ['rooftop', 'ระเบียงคืนดาว'], ['bench', 'ม้านั่งใต้ซากุระ'], ['mall', 'ห้างใหญ่'], ['arcade', 'ทางเดินช้อปปิ้ง'], ['living', 'ห้องนั่งเล่น'], ['bedroom', 'ห้องนอน'], ['loft', 'ห้องวิวเมือง'], ['myroom', 'ห้องนอนสีม่วง'], ['megamall', 'ห้างบันไดเลื่อน'], ['seaside', 'ร่มริมหาด'], ['purplecafe', 'คาเฟ่ไม้อุ่น'], ['citypark', 'สวนกลางเมือง'], ['school', 'โรงเรียน'], ['street', 'ถนนในเมือง'], ['nightcity', 'เมืองยามค่ำ'], ['airport', 'สนามบิน'], ['snowtown', 'เมืองหิมะ'], ['bluecafe', 'คาเฟ่สีฟ้า'], ['bluedusk', 'หอคอยยามเย็น'], ['camp', 'แคมป์ริมทะเลสาบ'], ['woodcabin', 'บ้านไม้ในป่า'], ['beach', 'หาดฟ้าใส'], ['windmill', 'ทุ่งกังหันลม'], ['sakurabridge', 'สะพานแดงซากุระ'], ['sunflowers', 'รั้วทานตะวัน'], ['viewpoint', 'จุดชมทะเลหมอก'], ['autumn', 'สวนใบไม้ร่วง'], ['citydinner', 'ดินเนอร์ดาดฟ้า'], ['lakedeck', 'ระเบียงริมทะเลสาบ'], ['greenhouse', 'เรือนกระจกดอกไม้'], ['umbrella', 'โต๊ะร่มยามเย็น'], ['waterfall', 'น้ำตก'], ['hydrangea', 'สวนไฮเดรนเยีย']]) SCENES[k] = { th, pic: 'o_' + k, room: true };

  // ฉากรุ่นแรกที่โล่งหรือภาพแตก ใช้ฉากใหม่ที่เข้ากันแทน ทริปเก่าที่บันทึกชื่อเดิมไว้ยังเปิดได้
  const BETTER = { cafe: 'cafefront', city: 'dusk', sea: 'seaside', field: 'windmill', torii: 'sakurabridge', night: 'citydinner', market: 'street', home: 'living', tower: 'bluedusk', palm: 'beach', bridge: 'nightcity', cabin: 'snowtown', pine: 'snowtown', sunflower: 'sunflowers', tulip: 'windmill', lavender: 'hydrangea', maple: 'autumn', desert: 'viewpoint' };
  const best = k => BETTER[k] || k, PICK = () => Object.entries(SCENES).filter(([k]) => !BETTER[k]);

  // ฉากไทย: ใช้พื้นหลังเดิมแล้ววางสถานที่จากแผ่นไทยแลนด์
  for (const [k, base, th] of [['wat', 'field', 'วัดริมทาง'], ['bangkok', 'city', 'กรุงเทพฯ'], ['longtail', 'sea', 'เรือหางยาว'], ['elephant', 'field', 'ช้างกับร่มกระดาษ'], ['ruins', 'field', 'เมืองเก่า']]) SCENES[k] = { th, thai: true, ...({ bangkok: { pic: 'o_dusk' }, longtail: { pic: 'o_beach' } }[k] || { draw: g => SCENES[base].draw(g) }) };
  for (const k in BETTER) SCENES[k].th = SCENES[BETTER[k]].th;

  // ของตกแต่งตามฉาก [สไปรต์, x กลาง, y พื้น, สูง] บนผืน 960 x 540
  const STAGE = {
    flight: { }, train: { },
    palace: { props: [['b13', 90, 440, 250], ['b13', 880, 440, 250]] },
    city: { props: [['b18', 180, 470, 250], ['b23', 800, 470, 110]] },
    cafe: { props: [['h11', 690, 326, 76], ['h26', 780, 326, 56], ['h0', 870, 326, 88], ['b38', 60, 470, 150]] },
    sea: { props: [['b37', 810, 420, 150], ['b32', 520, 330, 130]] },
    field: { props: [['b27', 800, 400, 210], ['b15', 90, 520, 110], ['b15', 880, 520, 110]] },
    temple: { props: [['b13', 70, 430, 210], ['b14', 890, 430, 220]] },
    torii: { props: [['b13', 80, 450, 260], ['b13', 890, 450, 230]] },
    night: { props: [['b18', 130, 480, 260], ['h33', 830, 470, 84]] },
    market: { props: [['b41', 110, 500, 100], ['b42', 860, 500, 110]] },
    wat: { props: [['k18', 480, 420, 330], ['k19', 110, 440, 210], ['k32', 850, 510, 90]] },
    bangkok: { props: [['k58', 700, 420, 190], ['k23', 190, 500, 190], ['k39', 820, 500, 170]] },
    longtail: { props: [['k61', 760, 400, 150], ['k60', 90, 500, 260], ['k37', 860, 505, 80]] },
    elephant: { props: [['k22', 180, 490, 230], ['k29', 830, 490, 210], ['k49', 700, 512, 70]] },
    ruins: { props: [['k25', 200, 396, 250], ['k60', 890, 480, 240], ['k50', 90, 512, 80]] },
    home: { props: [['g46', 480, 510, 130], ['b20', 830, 500, 130]] },
  };
  /** ฉากหลัง 160x90 ขยาย 6 เท่า แล้ววางตัวละครความละเอียดเต็ม */
  function scene(id, chars = [], beat = 0) { // จังหวะ 1 ทุกคนยกตัวพร้อมกัน จังหวะ 2 สัตว์เลี้ยงยกตัว
    id = Object.hasOwn(SCENES, id) ? best(id) : 'living';
    const s = SCENES[id], st = STAGE[id] || {}, cs = chars.slice(0, 4).map(clean), n = cs.length;
    const up = k => beat === k ? 9 : 0;
    return toUrl('s' + beat + id + JSON.stringify(cs), () => {
      const bg = make(W, H), cv = make(960, 540), g = cv.getContext('2d');
      g.imageSmoothingEnabled = false; if (s.pic) { const p = IM[s.pic], h = p.width * 9 / 16; g.drawImage(p, 0, p.height - h, p.width, h, 0, 0, 960, 540); } else { s.draw(bg.getContext('2d')); g.drawImage(bg, 0, 0, 960, 540); } g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      const put = (im, x, y, h) => { const w = h * im.width / im.height; g.drawImage(im, x - w / 2, y - h, w, h); };
      if (s.seats) { s.seats.forEach(([x, y], i) => { if (!cs[i]) return; const c = cs[i], [hx, hw] = headBox(c.sp), k = 104 / hw; g.save(); g.beginPath(); g.rect(x * 6 + 4, y * 6 + 4, 124, 100); g.clip(); g.drawImage(char({ ...c, hold: 'none' }), x * 6 + 66 - (PX + hx + hw / 2) * k, y * 6 + 14 - PT * k - up(1) / 2, (IM[c.sp].width + PX * 2) * k, (IM[c.sp].height + PT) * k); g.restore(); }); return cv; }
      (st.props || []).forEach(([k, x, y, h]) => put(IM[k], x, y, h));
      const pets = palsOf(cs), gap = n > 3 ? 150 : n > 2 ? 172 : 190, mid = s.at ? s.at[0] * 6 + 90 : 480, x0 = mid - gap * (n - 1) / 2;
      const shadow = (x, w) => RR(g, 'rgba(64,48,58,.18)', Math.round(x - w / 2), 508, w, 16, 7);
      cs.forEach((c, i) => { // ทุกคนสูงเท่ากัน ไม่ว่าจะมาจากแผ่นไหน
        const im = IM[c.sp], z = (HATTED.includes(c.sp) ? 278 : 262) / im.height;
        shadow(x0 + i * gap, 120); g.drawImage(char(c), x0 + i * gap - (im.width / 2 + PX) * z, 520 - up(1) - (im.height + PT) * z, (im.width + PX * 2) * z, (im.height + PT) * z);
      });
      pets.forEach((p, i) => { const edge = x0 + (n - 1) * gap + 145, x = Math.max(60, Math.min(900, [edge, x0 - 150, edge + 120, x0 - 270][i])); shadow(x, 90); const im = pet(p); put(im, x, 520 - up(2), im.height * .72); });
      return cv;
    });
  }
  const PIN = { cup: 'c31', bread: 'h26', bowl: 'h35', egg: 'h29', pot: 'h33', bean: 'a_', star: 'g66', camera: 'g47', gate: 'a28', heart: 'g12', ribbon: 'g27' };
  PIN.bean = 'h5';
  const icon = id => propUrl(PIN[id] || 'g34', 36); // ไอคอนทุกตัวกรอบเท่ากัน เส้นขอบเท่ากัน
  /** หัวเปล่าผู้ชายมีปากซ้อนเป็นรอยเปื้อนใต้ปากจริง (แถว 120-122) ถมด้วยสีผิวให้เหมือนหัวต้นแบบ i2 */
  function unsmudge() {
    const im = IM.bald2, cv = make(im.width, im.height), g = cv.getContext('2d');
    g.drawImage(im, 0, 0); g.fillStyle = '#FFEADB'; g.fillRect(81, 120, 19, 3); IM.bald2 = cv;
  }
  /** ชุดเต็มตัวและเสื้อที่ตัดมาจากแผ่น: อวบและเตี้ยลงนิด แล้วลดเป็นพิกเซลบล็อก 2x2 ขอบคมสีเข้ม
      รูปในตู้วางบนกรอบจัตุรัส ของชิ้นเล็กอย่างเกาะอกจะไม่ถูกขยายจนเส้นดูหนา */
  function chunky() {
    for (const k in GEMFIT) {
      if (!(k in CLOTH.top)) continue;
      const set = /^(gd|md)/.test(k), im = IM[k], w = Math.round(im.width * (set ? 1.19 : 1.15) / 2), h = Math.round(im.height * (set ? 1 : .93) / 2), // เดรส/ชุดเซ็ตคงขนาดเดิม เสื้อสั้นลงนิด
         small = make(w + 2, h + 2), g = small.getContext('2d');
      g.imageSmoothingQuality = 'high'; g.drawImage(im, 1, 1, w, h);
      const px = g.getImageData(0, 0, w + 2, h + 2), d = px.data, W = w + 2;
      const on = Uint8Array.from({ length: W * (h + 2) }, (_, n) => d[n * 4 + 3] > 110 ? 1 : 0);
      for (let n = 0; n < on.length; n++) {
        d[n * 4 + 3] = on[n] ? 255 : 0;
        if (on[n] && !(on[n - 1] && on[n + 1] && on[n - W] && on[n + W])) d.set([52, 34, 42], n * 4); // เส้นขอบหนึ่งพิกเซลบล็อก
      }
      g.putImageData(px, 0, 0);
      const cv = make(W * 2, (h + 2) * 2), c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(small, 0, 0, cv.width, cv.height);
      const side = Math.max(106, cv.width, cv.height), box = make(side, side);
      box.getContext('2d').drawImage(cv, (side - cv.width) >> 1, (side - cv.height) >> 1);
      IM[k] = cv; SPR[k] = box.toDataURL();
    }
  }
  const ready = () => Promise.all(Object.entries(SPR).map(([k, u]) => { const i = IM[k] = new Image(); return new Promise((ok, no) => { i.onload = ok; i.onerror = () => no(new Error(k)); i.src = u; }); })).then(unsmudge).then(chunky); // ไม่ใช้ decode(): ถอดรหัสทุกรูปตอนเปิดทำให้หน้าแรกค้าง
  return { best, PICK, walkUrl, LOOKS, THAI, WEAR, CLOTH, TINT, DOLL, DRESS, OUTFIT, PET_DOLL, petUrl, petsOf, propUrl, hatted: c => HATTED.includes(c.sp), isDoll: c => !!DOLL[c?.sp], persona, SCENES, IM, clean, char, charUrl, faceUrl, scene, icon, ready };
})();
