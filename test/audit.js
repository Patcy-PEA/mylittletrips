/* ตรวจดีไซน์ทุกหน้า: contrast, ขนาดปุ่ม, ขนาดตัวอักษร, ป้ายชื่อปุ่ม, หัวข้อ โหลดหลัง sweep.js แล้วเรียก await audit() */
{
  const rgb = c => { const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null; const v = m[1].split(/[ ,/]+/).map(Number); return { c: v.slice(0, 3), a: v[3] ?? 1 }; };
  const lum = c => c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  /** สีพื้นจริงใต้ตัวหนังสือ คืน null ถ้าอยู่บนรูปหรือ canvas */
  const back = el => { for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e), b = rgb(s.backgroundColor); if (b && b.a > .95) return b.c; if (s.backgroundImage !== 'none' && !/repeating|linear/.test(s.backgroundImage)) return null; } return [255, 248, 240]; };
  const name = e => (e.getAttribute('aria-label') || e.innerText || e.title || [...e.querySelectorAll('img')].map(i => i.alt).join('') || [...(e.labels || [])].map(l => l.innerText).join('') || '').trim();
  const tag = e => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : '') + (e.dataset?.act ? `[${e.dataset.act}]` : '');
  window.auditNow = (root = document) => {
    const out = { contrast: {}, target: {}, small: {}, unnamed: {}, sizes: {}, kinds: {} }, add = (k, t, v) => (out[k][t] ??= v);
    for (const e of root.querySelectorAll('#top *, #main, #main *, #bottom *, #sheet[open] *')) {
      const b = e.getBoundingClientRect(), s = getComputedStyle(e); if (!b.width || !b.height || s.visibility === 'hidden' || e.closest('.vh,.leaflet-container,svg')) continue;
      const txt = [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim());
      if (txt) {
        const px = parseFloat(s.fontSize), f = rgb(s.color), bg = back(e), key = `${px}/${s.fontWeight}/${s.fontFamily.split(',')[0].replace(/"/g, '')}`; out.sizes[key] = (out.sizes[key] || 0) + 1;
        if (px < 13) add('small', tag(e), px);
        if (f && bg && !e.closest('[disabled],[aria-disabled=true]')) { const r = ratio(f.c, bg), big = px >= 24 || (px >= 18.6 && +s.fontWeight >= 700); if (r < (big ? 3 : 4.5)) add('contrast', tag(e), +r.toFixed(2)); }
      }
      if (e.matches('button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button]')) {
        const box = e.matches('input[type=checkbox],input[type=radio],input[type=file]') && e.closest('label') ? e.closest('label').getBoundingClientRect() : b;
        if (box.height < 43.5 || box.width < 43.5) add('target', tag(e), `${Math.round(box.width)}x${Math.round(box.height)}`);
        if (!name(e) && !e.placeholder) add('unnamed', tag(e), 1);
        if (e.matches('.btn')) { const k = `${e.className} h${Math.round(b.height)} f${s.fontSize}`; out.kinds[k] = (out.kinds[k] || 0) + 1; }
      }
    }
    const h = [...document.querySelectorAll('#main h1,#main h2,#main h3,#main h4')].map(x => +x.tagName[1]), jump = h.some((v, i) => i && v - h[i - 1] > 1);
    return Object.assign(out, { h1: h.filter(v => v === 1).length, jump });
  };
  window.audit = async () => {
    const all = { contrast: {}, target: {}, small: {}, unnamed: {}, kinds: {}, sizes: {}, h1: [], jump: [] };
    for (const r of ROUTES) {
      location.hash = '#/' + r; await new Promise(z => setTimeout(z, 420)); const a = auditNow();
      for (const k of ['contrast', 'target', 'small', 'unnamed']) for (const [t, v] of Object.entries(a[k])) all[k][t] ??= `${v} @${r}`;
      for (const k of ['kinds', 'sizes']) for (const [t, v] of Object.entries(a[k])) all[k][t] = (all[k][t] || 0) + v;
      if (a.h1 !== 1) all.h1.push(`${r}:${a.h1}`); if (a.jump) all.jump.push(r);
    }
    return all;
  };
}
