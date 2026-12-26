// ดูท่าเดินขยายใหญ่: วางคู่ในทริป ขบวนท้ายหน้า และคู่แบบอื่นทับหน้าจอ เรียก walkView() ในหน้าแอป
window.walkView = async (w = 300) => {
  document.querySelector('#zz')?.remove();
  const d = document.createElement('div'); d.id = 'zz'; d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#FFF8F0;overflow:auto';
  const srcs = [...document.querySelectorAll('.walkway .walkers img, .march .walkers img')].map(i => i.src), solo = (sp, more) => ({ sp, pet: 'none', ...more });
  for (const list of [[solo('i2'), solo('i7')], [solo('i2', { top: 'i10' }), solo('i7')], [solo('i7'), solo('i7')], [solo('i2'), solo('i2')]]) srcs.push(Pixel.walkUrl(list, 0));
  for (const s of srcs) { const i = new Image(); i.src = s; i.style.cssText = `height:${w * .7}px;display:block`; d.append(i); }
  document.body.append(d); await new Promise(r => setTimeout(r, 400)); return srcs.length;
};
