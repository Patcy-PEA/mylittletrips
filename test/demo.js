/* ข้อมูลตัวอย่างสำหรับทดสอบเท่านั้น แอปจริงเริ่มแบบว่าง */
window.demo = function () {
  const me = { sp: 'i7', pet: 'm14' };
  const june = { sp: 'i2', top: 't14', bot: 't36' };
  const ploy = { sp: 'i7', hairc: 'c4', hat: 'g6', top: 'i14', bot: 'i34', pet: 'a8' };
  S = { user: { name: 'มินท์', char: me }, favs: ['moon-butter', 'matcha-hanok', 'dalbit', 'usagi', 'bap-sang', 'khaosoi', 'song-wat', 'cheonggye'], trips: [], pages: [], polas: [], clean: 1 };
  const m = (name, char, role) => ({ name, char, role });
  const s = addDays(today(), 18);
  const seoul = makeTrip({ id: 'seoul-trip', name: 'โซล กับขนมปังไม่จำกัด', city: 'seoul', start: s, end: addDays(s, 4), travelers: 2, with: 'friends', budget: 38000, prefs: ['cozy', 'foodie', 'photo'], members: [m('มินท์', me, 'owner'), m('จูน', june, 'edit')] });
  seoul.days.forEach((d, i) => { d.stay = i < 4 ? 'Ikseon Stay (ตัวอย่าง) ใกล้สถานี Jongno 3-ga' : ''; });
  seoul.days[0].move = 'AREX จากอินชอนเข้าเมือง ราว 60 นาที แล้วต่อรถไฟใต้ดินสาย 3';
  seoul.days[4].move = 'ออกจากที่พักก่อนบ่ายสอง เผื่อเวลาเช็กอินสามชั่วโมง';
  seoul.bookings = [{ id: uid(), type: 'plane', title: 'บินกรุงเทพฯ ไปอินชอน', date: s, time: '08:20' }, { id: uid(), type: 'bed', title: 'เช็กอิน Ikseon Stay', date: s, time: '16:00' }, { id: uid(), type: 'ticket', title: 'เช่าฮันบก 2 ชุด', date: addDays(s, 1), time: '09:00' }];
  seoul.spend = [{ id: uid(), t: 'ตั๋วเครื่องบิน 2 ที่นั่ง', cat: 'move', amt: 15800 }, { id: uid(), t: 'มัดจำที่พัก', cat: 'stay', amt: 4200 }];
  const list = () => ['พาสปอร์ต', 'ประกันเดินทาง', 'ตั๋วและใบจอง', 'สายชาร์จ', 'ยาประจำตัว', 'ครีมกันแดด'].map(t => ({ id: uid(), g: 'เพิ่มเอง', t, d: false }));
  seoul.check = list(); seoul.check.slice(0, 4).forEach(c => c.d = true);
  const k = addDays(today(), 96), kyoto = makeTrip({ id: 'kyoto-trip', name: 'รอซากุระที่เกียวโต', city: 'kyoto', start: k, end: addDays(k, 3), travelers: 3, with: 'friends', budget: 60000, prefs: ['culture', 'photo'], members: [m('มินท์', me, 'owner'), m('จูน', june, 'edit'), m('พลอย', ploy, 'view')] });
  const c = addDays(today(), -52), cm = makeTrip({ id: 'cm-trip', name: 'เชียงใหม่ ไม่รีบ', city: 'chiangmai', start: c, end: addDays(c, 2), travelers: 2, with: 'friends', budget: 9000, prefs: ['cozy', 'nature'], members: [m('มินท์', me, 'owner'), m('พลอย', ploy, 'edit')] });
  cm.check = list(); cm.check.forEach(x => x.d = true);
  cm.spend = [{ id: uid(), t: 'รถไฟไปกลับ', cat: 'move', amt: 2400 }, { id: uid(), t: 'ที่พักสองคืน', cat: 'stay', amt: 2800 }, { id: uid(), t: 'ข้าวซอยสามมื้อ', cat: 'food', amt: 420 }];
  cm.moments = [
    { id: 'mo01', by: 'มินท์', date: addDays(c, 1), text: 'พลอยสั่งข้าวซอยชามที่สองทั้งที่บอกว่าอิ่มแล้ว แล้วก็กินหมดด้วย', mood: 'h11', love: ['พลอย'], at: 1, photo: photoUrl(109, 700) },
    { id: 'mo02', by: 'พลอย', date: addDays(c, 1), text: 'มินท์หลับบนรถแดงจนเลยป้าย เราเดินกลับกันสองกิโล แต่เจอร้านไอศกรีมกลางทาง', mood: 'j85', love: ['มินท์'], at: 2 },
    { id: 'mo03', by: 'มินท์', date: c, text: 'ฝนตกตอนถึงพอดี ยืนหลบใต้ชายคาวัดกันครึ่งชั่วโมง เงียบดีจัง', mood: 'j57', love: [], at: 0 }];
  S.trips = [seoul, kyoto, cm];
  S.pages = [{ id: 'cm-page', tripId: 'cm-trip', paper: 'grid', title: 'เชียงใหม่ วันที่ลมเย็น', date: c, place: 'เมืองเก่า เชียงใหม่', note: 'ตื่นมากินข้าวซอยก่อนคนแน่น แล้วเดินไปนั่งร้านขนมในซอยเล็ก ๆ พลอยบอกว่าอยากย้ายมาอยู่เลย', objs: [
    { t: 'photo', src: photoUrl(109, 800), x: 300, y: 560, w: 430, r: -5, cap: 'ครัวซองต์รอบสิบโมง' }, { t: 'photo', src: photoUrl(40, 800), x: 760, y: 650, w: 400, r: 5, cap: 'ดอยสุเทพ' },
    { t: 'sticker', id: 'g78', x: 300, y: 300, w: 220, r: -6 }, { t: 'sticker', id: 'g80', x: 770, y: 420, w: 200, r: 6 }, { t: 'sticker', id: 'h26', x: 150, y: 860, w: 180, r: -10 }, { t: 'sticker', id: 'c18', x: 920, y: 940, w: 170, r: 4 }, { t: 'sticker', id: 'b15', x: 930, y: 160, w: 190, r: 6 }] }];
  save();
};
