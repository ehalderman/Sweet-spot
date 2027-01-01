// 0.42.1: one question about what is missing, right after a brew; the welcome stays closed; a new version loads by itself.
// Run: node tests/r421.mjs   (exit code 1 on any failed check).
import { appHtml } from '../tools/lib/app.mjs';
import { launch } from './lib/browser.mjs';
import fs from 'fs'; import http from 'http'; import path from 'path'; import { fileURLToPath } from 'url';
const b = await launch(), HTML = appHtml('window.T={route};'), U = 'http://sweet.test/', errs = [];
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
async function open(prof, q = '', brews = []) { const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith(U) && r.request().resourceType() === 'document' ? r.fulfill({ contentType: 'text/html', body: HTML }) : r.abort());
  if (prof) { await p.goto(U + '#privacy'); await p.evaluate(s => localStorage.setItem('mygrind.v1', JSON.stringify(s)), { gear: [], rs: {}, prof: { methods: [], grinders: [], done: 1, ts: 2, ...prof }, brews }) } await p.goto(U + q); if (prof) await p.reload(); await p.waitForTimeout(400); return p }
const go = async (p, h) => { await p.evaluate(h => { location.hash = h }, h); await p.waitForTimeout(300) }, prof = p => p.evaluate(() => JSON.parse(localStorage.getItem('mygrind.v1')).prof), asks = async p => await p.$('#welh') ? p.innerText('#welh') : '';
const brew = async (p, k) => { await go(p, 'recipe-' + k); await p.click('.stages [data-p=result]'); await p.waitForTimeout(150); await p.click('#tolog'); await p.waitForTimeout(300); await go(p, 'home') };

{ const p = await open({ methods: ['v60', 'espresso'] }); ok(!await asks(p), 'opening the app or logging in asks nothing');
  await brew(p, 'espresso'); ok(await asks(p) === 'Which espresso machine do you have?' && !await p.$('#pgs') && !await p.$('#pm'), 'after an espresso: only the machine');
  await p.fill('#mchi', 'gaggia classic'); await p.waitForTimeout(200); await p.click('.cbx button[data-k="0"]'); await p.waitForTimeout(400); ok(!await p.$('#welp') && /Gaggia/.test((await prof(p)).mach), 'picking it saves and closes');
  await go(p, 'my-brews'); await go(p, 'home'); ok(!await asks(p), 'one question per brew');
  await brew(p, 'v60'); ok(await asks(p) === 'Which grinder do you use for your V60?' && !await p.$('#mach'), 'after a V60: only the grinder'); await p.click('#wskip'); await p.waitForTimeout(200);
  await brew(p, 'v60'); ok(!await asks(p), 'Not now: not asked again'); await p.close() }
{ const p = await open({ grinders: ['Wilfa Svart'] }); await brew(p, 'v60'); ok(!await asks(p) && !(await p.$('.modal')), 'nothing missing: nothing asked'); await p.close() }
{ const p = await open({}); await brew(p, 'frenchpress'); await p.fill('#pgs', 'my old grinder'); await p.click('.cbx [data-add]'); await p.waitForTimeout(400); const g = (await prof(p)); ok(!await p.$('#welp') && g.grinders[0] === 'my old grinder' && g.methods.includes('frenchpress'), 'a typed name is saved too, and the method they brewed with ' + JSON.stringify(g.grinders)); await p.close() }
{ const p = await open({}, '', [{ id: 'a', ts: 1e12, method: 'v60', rk: 'v60', dose: 15, water: 250, taste: {} }]); await go(p, 'edit-a'); await p.click('.stages [data-p=result]'); await p.click('#sv'); await p.waitForTimeout(300); await go(p, 'home'); ok(!await asks(p), 'changing an old brew asks nothing'); await p.close() }
{ const p = await open({}, '?pop=filter'); ok(/filter machine/.test(await asks(p)), 'preview link'); await p.click('#wskip'); await p.waitForTimeout(300); ok(!await p.$('#welp') && !(await prof(p)).methods.length, 'preview closes and changes nothing'); await p.close() }

{ const p = await open(null, '#welcome'); await p.click('#wlook'); await p.evaluate(() => T.route()); await p.waitForTimeout(300); ok(!await p.$('#welp'), 'the welcome stays closed, also with #welcome'); await p.reload(); await p.waitForTimeout(300); ok(!await p.$('#welp'), 'and after a reload'); await p.close() }

// A new version loads by itself on the way to another page. A server of our own: `slow` = the page takes 3 s, `next` = a newer version is online
{ const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' }; let slow = false, next = false;
  const srv = http.createServer(async (q, r) => { const u = q.url.split('?')[0], f = path.join(root, u === '/' ? 'index.html' : decodeURIComponent(u)), ext = path.extname(f); if (!fs.existsSync(f)) { r.writeHead(404); return r.end() } let d = fs.readFileSync(f);
    if (/index\.html$/.test(f)) { if (slow) await new Promise(go => setTimeout(go, 2600)); if (next) d = String(d).replace(/release-notes\.js\?v=\w+/, 'release-notes.js?v=next') } if (/release-notes/.test(u) && /v=next/.test(q.url)) d = String(d).replace(/APPV = '[\d.]+'/, "APPV = '9.9.9'");
    r.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(d) });
  await new Promise(go => srv.listen(0, '127.0.0.1', go)); const L = `http://localhost:${srv.address().port}/`, c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await c.route(x => !x.href.startsWith(L), r => r.abort());
  const v = () => p.evaluate(() => APPV), fresh = () => p.evaluate(() => FRESH), hop = async h => { await p.evaluate(h => { location.hash = h }, h); await p.waitForTimeout(900) };
  await p.goto(L); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(800); const old = await v(); slow = true;
  await p.goto(L); await p.waitForTimeout(1500); ok(!await fresh(), 'slow connection, nothing new: no update');
  next = true; await p.goto(L); await p.waitForTimeout(1500); ok(await v() === old && await fresh() && !await p.isVisible('#toast'), 'slow connection, new version: the old one shows first, without a message');
  await hop('recipe-v60'); ok(await v() === old, 'not on the way to a recipe'); await p.evaluate(() => { window.OLD = 1; brewed = { m: 'v60' } }); await hop('suggestions'); ok(await v() === old, 'not right after a brew'); await p.evaluate(() => { brewed = null });
  const t = Date.now(); await p.evaluate(() => { location.hash = 'log' }); await p.waitForFunction(() => !window.OLD && typeof APPV === 'string' && document.querySelector('#app h1'), null, { timeout: 5000 }); const ms = Date.now() - t;
  ok(await v() === '9.9.9' && await p.evaluate(() => location.hash) === '#log' && /Log a brew/.test(await p.innerText('#app')) && ms < 1500, `Log a brew opens in the new version, from the phone itself (${ms} ms)`);
  await p.goBack(); await p.waitForTimeout(400); ok(await p.evaluate(() => location.hash) === '#suggestions', 'back still works'); await p.evaluate(() => { window.OLD = 1 }); await hop('my-brews'); ok(await p.evaluate(() => window.OLD === 1), 'and it happens only once');
  await c.close(); srv.close(); srv.closeAllConnections() }
ok(!errs.length, 'no errors ' + errs.join('; ')); await b.close(); process.exit(fail ? 1 : 0);
