import { createRequire } from 'module'; const require = createRequire(import.meta.url);
// Renders the original product illustrations (no real brands). Setup: cd tools/art && npm i three@0.170.0 playwright ; node render.mjs hero:1920:1080 bier:800:1000 ...  → out/*.png (then convert to WebP into assets/img)
const { chromium } = require('playwright');
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.dirname(new URL(import.meta.url).pathname);
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(d); }); }).listen(8123);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const jobs = process.argv.slice(2);
for (const j of jobs) {
  const [scene, w, h] = j.split(':');
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('console', m => m.type()==='error' && console.log(scene, m.text()));
  p.on('pageerror', e => console.log(scene, 'ERR', e.message));
  const t = Date.now();
  await p.goto(`http://localhost:8123/art.html?scene=${scene}&w=${w}&h=${h}`);
  await p.waitForFunction(() => window.__done, null, { timeout: 180000 });
  await p.screenshot({ path: `${root}/out/${scene}.png` });
  console.log(scene, Date.now() - t, 'ms');
  await p.close();
}
await b.close(); srv.close();
