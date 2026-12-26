// เซิร์ฟเวอร์ไฟล์นิ่งสำหรับเปิดดูในเครื่อง: node serve.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const port = Number(process.argv[2]) || 5199;
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };

// ลิงก์สั้นของ Google Maps ต้องตามให้ถึงลิงก์เต็มก่อนอ่านชื่อร้านได้ ตามเฉพาะโดเมน Google เท่านั้น
const isGoogle = h => /^(maps\.app\.goo\.gl|goo\.gl|(www|maps|consent)\.google\.(com|co\.[a-z]{2}))$/.test(h);
async function expand(u) {
  for (let i = 0; i < 6; i++) {
    const x = new URL(u); if (x.protocol !== 'https:' || !isGoogle(x.hostname)) throw new Error('host');
    if (x.hostname.startsWith('consent.')) { u = x.searchParams.get('continue'); continue; }
    if (x.pathname.startsWith('/maps')) return u;
    const r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(8000) }), to = r.headers.get('location'); if (!to) return u;
    u = new URL(to, u).href;
  }
  throw new Error('loop');
}

createServer(async (req, res) => {
  try {
    const q = new URL(req.url, 'http://x');
    if (q.pathname === '/api/expand') { const url = await expand(q.searchParams.get('u')); res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ url })); }
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = normalize(join(root, path.endsWith('/') ? path + 'index.html' : path));
    if (!file.startsWith(root + sep)) throw new Error('outside root');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': (types[extname(file)] || 'application/octet-stream') + '; charset=utf-8', 'cache-control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`little trip: http://localhost:${port}`));
