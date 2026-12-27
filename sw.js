/* ทำให้เปิดได้ตอนไม่มีเน็ต
   รายการไฟล์อ่านจาก index.html เอง แก้เลข ?v= ที่นั่นที่เดียวพอ หน้าใหม่จะถูกเก็บก็ต่อเมื่อไฟล์ของมันครบแล้ว ออฟไลน์จึงไม่มีวันได้เวอร์ชันครึ่งๆ กลางๆ */
const SHELL = 'little-trip-shell', PHOTOS = 'little-trip-photos', MAX_PHOTOS = 150;
const HOME = new URL('./', self.registration.scope).href;
const LIB = ['https://unpkg.com/', 'https://fonts.googleapis.com/', 'https://fonts.gstatic.com/'];
const get = u => fetch(u, { mode: 'cors', credentials: 'omit' }).then(r => { if (!r.ok) throw new Error(`${r.status} ${u}`); return r; });

async function sync(res) {
  const html = await res.clone().text(); if (!html.includes('js/app.js')) throw new Error('not the app'); // เช่นหน้าล็อกอินของ Wi-Fi
  const c = await caches.open(SHELL), keep = new Set([HOME]);
  const tags = html.match(/<(?:script|link)\b[^>]*>/g).filter(t => !t.includes('preconnect')), urls = tags.map(t => t.match(/(?:src|href)="([^"]+)"/)?.[1]).filter(Boolean).map(u => new URL(u, HOME).href);
  const hold = async u => { keep.add(u); const old = await c.match(u, { ignoreVary: true }); if (old) return old; const r = await get(u); await c.put(u, r.clone()); return r; };
  await Promise.all(urls.map(async u => {
    if (u.startsWith(HOME)) return hold(u); // ไฟล์ของแอปต้องครบ
    if (!LIB.some(l => u.startsWith(l))) return;
    try { // ฟอนต์กับแผนที่ขาดได้ รอบหน้าลองใหม่
      const r = await hold(u); if (!u.startsWith(LIB[1])) return;
      const fonts = [...(await r.clone().text()).matchAll(/\/\* (thai|latin) \*\/[^}]*?url\(([^)]+)\)/g)].map(m => m[2]);
      await Promise.all(fonts.map(hold));
    } catch { /* ใช้ฟอนต์ของเครื่องแทน */ }
  }));
  await c.put(HOME, res);
  for (const k of await c.keys()) if (!keep.has(k.url) && !k.url.startsWith(LIB[2])) await c.delete(k);
}
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(fetch(HOME, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return sync(r); })); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

/** หน้าเว็บ: ขอของใหม่ก่อน ถ้าช้าเกิน 4 วินาทีหรือไม่มีเน็ตใช้ที่เก็บไว้ */
async function page(e) {
  const saved = await caches.match(HOME, { cacheName: SHELL }), fresh = fetch(HOME, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r; });
  e.waitUntil(fresh.then(r => sync(r.clone())).catch(() => {}));
  if (!saved) return fresh;
  return Promise.race([fresh.then(r => r.clone()), new Promise(r => setTimeout(r, 4000, saved))]).catch(() => saved);
}
// ไม่มีเน็ตแล้วขอไฟล์เดิมด้วยเลข ?v= อื่น (เช่นไอคอนติดตั้ง) ใช้ตัวที่เก็บไว้แทน
const lib = async req => await caches.match(req.url, { cacheName: SHELL, ignoreVary: true }) || fetch(req).catch(async () => await caches.match(req.url, { cacheName: SHELL, ignoreVary: true, ignoreSearch: true }) || Response.error());
async function photo(req, e) {
  const c = await caches.open(PHOTOS), old = await c.match(req.url, { ignoreVary: true }); if (old) return old;
  const r = await get(req.url), copy = r.clone();
  e.waitUntil((async () => { await c.put(req.url, copy); const ks = await c.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - MAX_PHOTOS))) await c.delete(k); })().catch(() => {}));
  return r;
}
self.addEventListener('fetch', e => {
  const { request: q } = e, u = q.url; if (q.method !== 'GET') return;
  const bare = u.split(/[?#]/)[0];
  if (q.mode === 'navigate') { if (bare === HOME || bare === HOME + 'index.html') e.respondWith(page(e)); }
  else if (u.startsWith('https://images.unsplash.com/')) e.respondWith(photo(q, e));
  else if (u.startsWith(HOME) || LIB.some(l => u.startsWith(l))) e.respondWith(lib(q));
});
