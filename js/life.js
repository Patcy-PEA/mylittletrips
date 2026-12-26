/* ความเคลื่อนไหว: ฉากที่ตัวละครขยับ กลีบดอกไม้ ตัวจิ๋วประจำหน้า และขบวนเดินท้ายหน้า
   ทุกตัวขยับทั้งตัวพร้อมกันเสมอ หน้าจึงไม่เลื่อนออกจากคอ ปิดได้ที่โปรไฟล์ และปิดเองเมื่อเครื่องตั้งลดการเคลื่อนไหว */
const still = () => !!S.user.still || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** บรรยากาศของฉาก: กลีบซากุระ ใบไม้ หิมะ ดาว หรือหัวใจ */
const AIR = {
  petal: 'palace torii field temple wat elephant ruins fuji pagoda gate europe bench citypark windmill sakurabridge sunflowers hydrangea waterfall greenhouse school street cafefront seaside beach longtail viewpoint',
  leaf: 'autumn woodcabin camp lakedeck', snow: 'snowtown', star: 'dusk rooftop nightcity bluedusk citydinner bangkok umbrella sunset',
};
const airOf = id => Object.keys(AIR).find(k => AIR[k].split(' ').includes(Pixel.best(id))) || 'love';
const air = id => {
  const k = airOf(id), n = { love: 3, star: 9 }[k] || 8;
  return `<span class="air ${k}">${Array.from({ length: n }, (_, i) => {
    const x = k === 'love' ? 38 + i * 11 : (i * 37 + 9) % 97, d = k === 'star' ? 2 + i % 3 : 7 + (i * 5) % 6;
    return `<i style="left:${x}%;${k === 'star' ? `top:${4 + (i * 13) % 34}%;` : ''}animation-duration:${d}s;animation-delay:-${(i * 2.3 % d).toFixed(1)}s">${k === 'love' ? `<img src="${SPR.g12}" alt="">` : ''}</i>`;
  }).join('')}</span>`;
};
/** ฉากที่ตัวละครขยับ: ภาพนิ่งขึ้นก่อน แล้ว wake() ค่อยเติมอีกสองจังหวะ หน้าจึงเปิดเร็วเท่าเดิม */
const live = (id, cs, alt = '') => `<span class="live" data-live="${esc(JSON.stringify([id, cs]))}"><img class="scene" src="${Pixel.scene(id, cs)}" alt="${esc(alt)}"></span>`;
function wake(root = document) {
  if (still()) return;
  $$('.live[data-live]', root).forEach(b => {
    const [id, cs] = JSON.parse(b.dataset.live); b.removeAttribute('data-live');
    b.insertAdjacentHTML('beforeend', [1, 2].map(n => `<img class="scene f${n}" src="${Pixel.scene(id, cs, n)}" alt="">`).join('') + air(id));
  });
}
/** เปลี่ยนภาพในฉากเดิม (ห้องแต่งตัว) */
let reliveT;
function relive(b, id, cs) {
  $$('.f1, .f2, .air', b).forEach(x => x.remove()); $('.scene', b).src = Pixel.scene(id, cs);
  b.dataset.live = JSON.stringify([id, cs]); clearTimeout(reliveT); reliveT = setTimeout(wake, 250);
}

// ---------- ตัวจิ๋วประจำหน้า ----------
const BUDDY = { explore: ['j74', 0], food: ['h11', 1], photo: ['b24', 2], trips: ['g46', 0], memories: ['b1', 1], play: ['g34', 0], gmaps: ['j74', 1], design: ['b6', 0] };
function buddy(name, arg) {
  const b = !arg && BUDDY[name], h = b && $('#main h1'); if (!h) return;
  const crew = crewAll(), c = { ...(crew[b[1]] || crew[0]).char, hold: 'none' };
  h.insertAdjacentHTML('beforebegin', `<span class="buddy" aria-hidden="true"><i class="prop"><img src="${Pixel.propUrl(b[0], 40)}" alt=""></i><img class="bob" src="${Pixel.charUrl(c)}" alt=""></span>`);
}

// ---------- ขบวนท้ายหน้า ----------
// ของชนิดเดียวกันสูงเท่ากัน: ต้นไม้ 92 เสากับป้าย 72 ดอกไม้ 34 ของบนฟ้า 44
const TREE = ['b13', 92], SIGN = ['b19', 72], LAMP = ['b18', 72], TULIP = ['b15', 34], FLOWER = ['b39', 34], BALLOON = ['b28', 44];
const PARADE = ['home', 'explore', 'food', 'photo', 'trips', 'memories', 'play', 'profile', 'gmaps'];
function parade(name, arg) {
  if (arg || !PARADE.includes(name)) return;
  const cs = crewAll().slice(0, 3).map(m => m.char), at = ([k, h], x, cls = '') => `<img class="${cls}" src="${Pixel.propUrl(k, h, 'h')}" style="left:${x}%;--h:${h}" alt="">`;
  $('#main').insertAdjacentHTML('beforeend', `<div class="parade" aria-hidden="true"><span class="fly"><img src="${Pixel.propUrl('j4', 60)}" style="--h:36" alt=""></span>${at(BALLOON, 74, 'float')}
    ${at(TREE, 14)}${at(TULIP, 30)}${at(SIGN, 41)}${at(FLOWER, 51)}${at(LAMP, 61)}${at(TULIP, 70)}${at(TREE, 86)}
    <span class="march"><span class="walkers">${[0, 1].map(n => `<img src="${Pixel.walkUrl(cs, n)}" alt="">`).join('')}</span></span></div>`);
}
function enliven(name, arg) { document.documentElement.classList.toggle('still', !!S.user.still); buddy(name, arg); parade(name, arg); setTimeout(wake, 60); }

/** หัวใจเด้งออกจากปุ่มตอนกดบันทึก */
function burst(el) {
  if (still()) return; const r = el.getBoundingClientRect();
  for (let i = 0; i < 6; i++) {
    const h = new Image(), a = Math.PI * (1.1 + i * .16), d = 34 + i % 2 * 16; h.src = SPR.g12; h.className = 'spark'; h.alt = ''; h.style.cssText = `left:${r.left + r.width / 2 - 8}px;top:${r.top + r.height / 2 - 8}px`;
    document.body.append(h);
    h.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px)`, opacity: 1, offset: .7 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d - 8}px)`, opacity: 0 }], { duration: 620, easing: 'steps(7)' }).onfinish = () => h.remove();
  }
}
ACT.moveSet = () => { S.user.still = !S.user.still; save(); render(true); toast(S.user.still ? 'ปิดการขยับแล้ว' : 'เปิดการขยับแล้ว'); };
