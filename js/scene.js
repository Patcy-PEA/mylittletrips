/* ห้องแต่งฉาก: ทำรูปฉากของแต่ละวันหรือปกทริปเอง ใช้ผืนวาดเดียวกับไดอารี่ ลาก หมุน ย่อขยายได้ */
let SN;
const SN_W = 1120, SN_H = 630, SN_BG = 'พื้นหลัง';
/** ไม่มี day = ปกทริป; คืนที่เก็บรูปกับชื่อช่อง */
const sceneAt = (t, day) => day === '' ? [t, 'cover'] : [t.days[day], 'photo'];
/** ตัวจิ๋วของคนในทริป ยืนเรียงกลางฉาก (ฉากบนรถกับเครื่องบินมีที่นั่งให้แล้ว) */
const sceneCrew = t => chars(t).slice(0, 4).map((c, i, l) => ({ t: 'sticker', id: 'me:' + JSON.stringify(Pixel.clean(c)), x: SN_W / 2 + (i - (l.length - 1) / 2) * 230, y: 430, w: 320, r: 0, crew: true }));
const seated = k => !!Pixel.SCENES[k]?.seats;
async function sceneBack(g) {
  const { made, t } = SN, file = made.photo && await Pics.url(made.photo).catch(() => null);
  const im = await loadImg(file || Pixel.scene(made.bg, seated(made.bg) ? chars(t) : [])).catch(() => null);
  g.imageSmoothingEnabled = !!file; if (im) cover(g, im, 0, 0, SN_W, SN_H);
}
const sceneBgs = () => `${bgCats('snCat')}<div class="bgs">${bgList().map(([k, s]) => `<button type="button" data-act="snBg" data-k="${k}" aria-pressed="${!SN.made.photo && SN.made.bg === k}"><img src="${Pixel.scene(k, s.seats ? chars(SN.t) : [])}" alt=""><span>${s.th}</span></button>`).join('')}</div>`;
VIEWS.scene = (id, q) => {
  const t = trip(id), day = q.day === undefined ? '' : +q.day; if (!t || (day !== '' && !t.days[day])) return notFound();
  const [o, k] = sceneAt(t, day), bg = Pixel.best(t.days[day || 0].scene), back = `#/trip/${id}${day === '' ? '' : `/day/${day + 1}`}`;
  const made = o.made ? structuredClone(o.made) : o[k] ? { bg, photo: o[k], objs: [] } : { bg, objs: seated(bg) ? [] : sceneCrew(t) };
  SN = { t, day, back, made, was: JSON.stringify(made) };
  return { title: 'แต่งฉาก', back, html: `<div class="studio room"><div class="room-l"><div class="stagebox"><canvas id="cv" tabindex="0" aria-label="ฉากที่กำลังแต่ง ลากเพื่อย้าย จับมุมล่างขวาเพื่อหมุนหรือย่อขยาย กากบาทเพื่อลบ"></canvas></div>
    <div class="acts"><label class="btn soft">${ic('image', 19)}<span>แนบรูปของฉัน</span><input class="vh" type="file" accept="image/*" id="sn-up"></label>${o[k] ? btn('กลับเป็นฉากเดิม', 'snReset', { icon: 'reset', kind: 'ghost' }) : ''}</div></div>
    <div class="tools"><h1>${day === '' ? 'แต่งปกทริป' : `แต่งฉากวันที่ ${day + 1}`}</h1><p class="hint">แตะของด้านล่างเพื่อใส่ แล้วลากไปวางตรงไหนก็ได้</p>
    <div class="packs" id="sn-t">${packTabs([SN_BG, ...Object.keys(PACK).filter(x => x !== 'กระดาษ')], 'snTab')}</div><div id="sn-b">${sceneBgs()}</div></div></div>${editBar('snSave', 'snCancel')}`,
  mount() {
    stage = new Stage($('#cv'), { size: () => [SN_W, SN_H], back: sceneBack, objs: made.objs });
    $('#sn-up').onchange = async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      try { const u = await readPhoto(f, 1400), pid = 'f' + uid(); await Pics.put(pid, await (await fetch(u)).blob()); made.photo = pid; stage?.draw(); $$('[data-act=snBg]').forEach(b => b.setAttribute('aria-pressed', false)); }
      catch (x) { toast(x.message || 'แนบรูปไม่ได้ ลองอีกครั้ง', 'bad'); }
    };
  } };
};
Object.assign(ACT, {
  snCat(el) { bgCat = +el.dataset.n; $('#sn-b').innerHTML = sceneBgs(); $(`[data-act=snCat][data-n="${bgCat}"]`).focus({ preventScroll: true }); },
  snTab(el) { $$('#sn-t .chip').forEach(c => c.setAttribute('aria-pressed', c === el)); const k = el.dataset.k; $('#sn-b').innerHTML = k === SN_BG ? sceneBgs() : `<div class="tray">${trayBody(k)}</div>`; },
  snBg(el) {
    const m = SN.made, k = el.dataset.k, was = !m.photo && seated(m.bg); m.bg = k; delete m.photo;
    if (seated(k)) stage.objs = m.objs = m.objs.filter(x => !x.crew); else if (was && !m.objs.some(x => x.crew)) m.objs.push(...sceneCrew(SN.t));
    $$('[data-act=snBg]').forEach(b => b.setAttribute('aria-pressed', b === el)); stage.sel = null; stage.draw();
  },
  async snSave() {
    const { t, day, made, back } = SN, [o, k] = sceneAt(t, day), id = 'f' + uid();
    try { const c = await stage.snap(); await Pics.put(id, await new Promise(r => c.toBlob(r, 'image/jpeg', .92))); } catch { return toast('เก็บฉากไม่ได้ ลองอีกครั้ง', 'bad'); }
    o[k] = id; o.made = structuredClone(made); save(); go(back); toast('เปลี่ยนฉากแล้ว');
  },
  snCancel() { askDrop(JSON.stringify(SN.made) !== SN.was, 'snDrop'); },
  snDrop() { closeSheet(); go(SN.back); },
  snReset() {
    const [o, k] = sceneAt(SN.t, SN.day), old = [o[k], o.made]; delete o[k]; delete o.made; save(); go(SN.back);
    toast('กลับเป็นฉากเดิมแล้ว', 'ok', () => { o[k] = old[0]; if (old[1]) o.made = old[1]; save(); render(true); });
  },
});
