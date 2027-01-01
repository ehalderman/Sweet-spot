// The app is index.html plus the files in app/: version numbers are right, an update never mixes old and new files, and a file that doesn't arrive is told. Run: node tests/files.mjs
import { spawnSync } from 'child_process';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { launch } from './lib/browser.mjs';
import { appFiles } from '../tools/lib/app.mjs';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };

const v = spawnSync(process.execPath, [path.join(root, 'tools/versions.mjs'), '--check'], { encoding: 'utf8' });
ok(v.status === 0, 'every file in app/ is loaded, with the right version number ' + v.stderr.trim());
const list = appFiles().map(([f]) => f);
ok(list.at(-1) === 'app/start.js' && list.filter(f => f.endsWith('.css')).at(-1) === 'app/styles/text-sizes.css', 'start.js and text-sizes.css come last');
ok(list.every(f => fs.readFileSync(path.join(root, f), 'utf8').slice(0, 120).includes('© 2026 Erwin Halderman')), 'every file starts with the copyright line');

const links = spawnSync('git', ['ls-files', '-s'], { cwd: root, encoding: 'utf8' }).stdout.split('\n').filter(l => l.startsWith('120000')).map(l => l.split('\t')[1]);
ok(!links.length, 'no links to other folders in the repo: GitHub can’t publish the website with them ' + links.join(', '));

// a small server that can pretend a new version was published: home.js and index.html change together
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2' };
let next = false, broken = '', wait = 0, got = [];
const srv = http.createServer(async (q, r) => {
  const u = q.url.split('?')[0], name = u === '/' ? 'index.html' : u.slice(1), f = path.join(root, name);
  got.push(q.url);
  if (broken && q.url.includes(broken)) { r.writeHead(503); return r.end() }
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end() }
  let d = fs.readFileSync(f);
  if (next && name === 'index.html') d = String(d).replace(/app\/home\.js\?v=\w+/, 'app/home.js?v=new').replace('<title>', '<title>New ');
  if (next && name === 'app/home.js') d = d + '\nwindow.NEWHOME=1;';
  if (wait && name === 'index.html') await new Promise(go => setTimeout(go, wait));
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  r.end(d);
});
await new Promise(go => srv.listen(0, '127.0.0.1', go));
const U = `http://localhost:${srv.address().port}/`, b = await launch();
const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(), errs = [];
p.on('pageerror', e => errs.push(e.message));
const state = () => p.evaluate(() => [/^New /.test(document.title), !!window.NEWHOME, !!document.querySelector('.hb')].join());
const saved = () => p.evaluate(async () => { const c = await caches.open((await caches.keys())[0]), h = await (await c.match('./index.html')).text(), k = (await c.keys()).map(k => k.url).filter(u => /\/app\//.test(u)); return { fresh: /<title>New /.test(h), home: k.filter(u => /home\.js/.test(u)).length, n: k.length } });
await p.goto(U + '#home'); await p.waitForSelector('.hb');
await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(500);
ok((await saved()).n === list.length, 'every file is saved for offline after one visit');
await p.reload(); await p.waitForTimeout(300); got = [];
await p.reload(); await p.waitForTimeout(500);
ok(!got.some(u => /\/app\//.test(u)), 'the next visit downloads only the page, not the files again');
next = true; broken = 'home.js?v=new'; wait = 2600; // a new version on a slow connection, and one of its files doesn't arrive
await p.reload(); await p.waitForTimeout(1500);
ok(await state() === 'false,false,true' && !(await saved()).fresh, 'a new version that arrives half is not saved, the old one still works');
broken = '';
await p.reload(); await p.waitForTimeout(1500);
ok(await state() === 'false,false,true' && (await saved()).fresh, 'slow connection: the old version shows, the new one is saved in full');
ok(await p.evaluate(() => FRESH), 'and the app knows, to load it on the way to another page (r421)');
await new Promise(go => { srv.close(go); srv.closeAllConnections() });
await p.reload(); await p.waitForSelector('.hb', { timeout: 15000 }).catch(() => {});
ok(await state() === 'true,true,true', 'without internet the new version opens, with the new file');
ok(!errs.length, 'no page errors ' + errs.join(' | '));

const q = await b.newPage();
await q.route('**/app/recipe.js*', r => r.abort()); await q.goto(new URL('../index.html', import.meta.url).href); await q.waitForTimeout(500);
ok(/didn’t load completely/.test(await q.innerText('#app')) && await q.isVisible('#app button'), 'a file that doesn’t arrive is told, with Try again');
await b.close(); process.exit(fail ? 1 : 0);
