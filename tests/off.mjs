// Offline mode (opens without internet after one visit), the welcome title and the "Dialled in" wording. Run: node tests/off.mjs
import { appHtml } from '../tools/lib/app.mjs';
import { launch } from './lib/browser.mjs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const fs = require('fs'), http = require('http'), path = require('path'), { fileURLToPath } = require('url');
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), HTML = appHtml();
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };

const re = new RegExp(HTML.match(/'serviceWorker' in navigator&&\/(.+?)\/\.test\(location\.hostname\)/)[1]), live = fs.readFileSync(path.join(root, 'CNAME'), 'utf8').trim();
ok(re.test(live) && re.test('www.' + live), 'offline mode is on at the live address: ' + live);
ok(!re.test('claude.ai') && !re.test('notcupgrade.app'), 'and off at other addresses');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2' };
const got = []; const srv = http.createServer((q, r) => { got.push(q.url); let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html';
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
await new Promise(go => srv.listen(0, '127.0.0.1', go));
const U = `http://localhost:${srv.address().port}/`, b = await launch(), c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
await p.goto(U + '#welcome'); await p.waitForSelector('#welh');
ok(await p.innerText('#welh') === 'Ready for a Cupgrade?', 'welcome title');
const shot = (i, flavor, sweet) => ({ id: 's' + i, ts: Date.now() - (9 - i) * 6e4, method: 'espresso', rk: 'espresso', coffee: 'Kii', roaster: 'Friedhats', grinder: 'Niche Zero', grind: '1' + i, dose: 18, water: 36, shot: 27, rated: true, taste: { flavor, strength: 0 }, sweet });
await p.evaluate(s => localStorage.setItem('mygrind.v1', JSON.stringify(s)), { gear: [], rs: {}, prof: { methods: ['espresso'], grinders: ['Niche Zero'], done: 1, ts: 2 }, brews: [shot(2, 0, true), shot(1, -1, false)] });
await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(500);
ok(await p.evaluate(async () => { const c = await caches.open((await caches.keys())[0]); return !!await c.match('./index.html') }) && !got.some(u => /index\.html/.test(u)), 'the app is saved for offline without downloading it a second time');
await new Promise(go => { srv.close(go); srv.closeAllConnections() });
await p.goto(U + '?off#dial-s2'); await p.waitForSelector('.found', { timeout: 15000 }).catch(() => {});
const t = await p.innerText('body').catch(() => '');
ok(/Dialling in|Dialled in/.test(t), 'opens with the server gone');
ok(/Dialled in!/.test(t) && /Dialled in after 2 shots!/.test(t), 'shots page says Dialled in after 2 shots');
ok(await p.evaluate(() => [...document.querySelectorAll('.dchart text')].some(x => x.textContent === 'just right')), 'target box says just right');
await p.goto(U + '?off#brew-s2'); await p.waitForTimeout(600); ok(/Dialled in!/.test(await p.innerText('body')), 'saved brew says Dialled in');
await p.goto(U + '?off#recipe-espresso'); await p.waitForTimeout(600); ok(/Dialled in: Kii/.test(await p.innerText('body')), 'recipe page links to the finished coffee');
ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0);
