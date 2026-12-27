// ทดสอบออฟไลน์ใน Chrome จริง: node test/offline.mjs [url]  เปิดตอนมีเน็ต 1 รอบ แล้วเปิดใหม่โดยตัดเน็ตทั้งเครื่องของ Chrome
import { spawn } from 'node:child_process'; import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const live = process.argv[2], dir = mkdtempSync(join(tmpdir(), 'lt-off-')), PORT = 5297, BASE = live || `http://localhost:${PORT}/?sw`, wait = ms => new Promise(r => setTimeout(r, ms));
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'; let srv = live ? null : spawn('node', [new URL('../serve.mjs', import.meta.url).pathname, PORT]);
async function open(extra, dbg) {
  const p = spawn(CHROME, ['--headless=new', `--user-data-dir=${dir}`, `--remote-debugging-port=${dbg}`, '--no-first-run', '--window-size=390,844', ...extra, 'about:blank'], { stdio: 'ignore' });
  let t; for (let i = 0; i < 50 && !t; i++) { await wait(200); t = await fetch(`http://127.0.0.1:${dbg}/json`).then(r => r.json()).then(l => l.find(x => x.type === 'page')).catch(() => null); }
  const ws = new WebSocket(t.webSocketDebuggerUrl), waiters = new Map(), errs = []; let id = 0; await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) waiters.get(d.id)(d); else if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description?.slice(0, 200)); };
  const send = (method, params = {}) => new Promise(r => { waiters.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  const run = async x => { const r = await send('Runtime.evaluate', { expression: `(async()=>{${x}})()`, awaitPromise: true, returnByValue: true }); return r.result.exceptionDetails ? 'ERR ' + r.result.exceptionDetails.exception?.description : r.result.result.value; };
  return { send, run, errs, close: async () => { await send('Browser.close').catch(() => {}); await new Promise(r => p.exitCode !== null ? r() : p.on('exit', r)); } };
}
try {
  await wait(500); const a = await open([], 9331), t0 = Date.now(); await a.send('Page.navigate', { url: BASE }); await wait(2500);
  console.log('มีเน็ต:', await a.run(`await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(r,40000))]);await new Promise(r=>setTimeout(r,300));if (!window.demo) await new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'test/demo.js'; e.onload = ok; e.onerror = no; document.head.append(e); });demo();S.trips[0].name='แก้ก่อนตัดเน็ต';save();const c=await caches.open('little-trip-shell');return JSON.stringify({sw:!!navigator.serviceWorker.controller,files:(await c.keys()).length,toast:document.querySelector('#toasts').innerText})`), `${Date.now() - t0} ms`);
  await a.run(`location.reload()`); await wait(4000); await a.close();
  srv?.kill(); srv = null;
  const b = await open(['--host-resolver-rules=MAP * ~NOTFOUND'], 9332), t1 = Date.now(); await b.send('Page.navigate', { url: BASE });
  console.log('ตัดเน็ต:', await b.run(`for(let i=0;i<100&&!(typeof S!=='undefined'&&S);i++)await new Promise(r=>setTimeout(r,100));await document.fonts.ready;return JSON.stringify({net:await fetch('https://example.com').then(()=>'ยังมีเน็ต',()=>'ไม่มีเน็ต'),title:document.title,trip:S.trips[0].name,leaflet:typeof L,font:document.fonts.check('16px "Chakra Petch"','ก')&&[...document.fonts].some(f=>f.status==='loaded'&&f.family.includes('Chakra')),icons:[...document.querySelectorAll('#main img:not(.ph)')].filter(i=>i.complete&&!i.naturalWidth).length})`), `${Date.now() - t1} ms`);
  console.log('ทุกหน้า:', await b.run(`const w=ms=>new Promise(r=>setTimeout(r,ms)),bad=[];const rs=['eats','explore','explore?view=map','place/moon-butter','food','photo','gmaps','trips','plan','trip/seoul-trip','trip/seoul-trip/day/1','trip/seoul-trip/moments','trip/seoul-trip/places','trip/seoul-trip/budget','trip/seoul-trip/check','polaroid','memories','play','dress','profile','install','home'];for(const r of rs){location.hash='#/'+r;await w(450);const t=document.querySelector('#main').innerText;if(t.length<40||/เปิดหน้านี้ไม่ได้|ไม่เจอหน้านี้/.test(t))bad.push(r)}S.trips[0].name='แก้ตอนไม่มีเน็ต';save();return JSON.stringify({checked:rs.length,bad,pic:(await tripPic(S.trips[0])).size>1e5,backup:(await makeBackup()).size>5000})`), 'errors:', JSON.stringify(b.errs));
  await b.send('Page.reload'); await wait(2500); console.log('รีโหลดตอนตัดเน็ต:', await b.run(`return S.trips[0].name+' | '+document.title`));
  const shot = await b.send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(tmpdir(), 'lt-offline.png'), Buffer.from(shot.result.data, 'base64')); console.log(join(tmpdir(), 'lt-offline.png')); await b.close();
} finally { srv?.kill(); await wait(500); rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); }
