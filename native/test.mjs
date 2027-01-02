// Checks the copy of the web app in www/ together with bridge.js, in a normal browser with a pretend phone. Run: npm run copy, then npm test
// What only a real phone can show (the build itself, notifications, the share menu) is tried by .github/workflows/apps.yml and on a phone.
import fs from 'fs'; import http from 'http'; import path from 'path'; import { fileURLToPath } from 'url'; import { launch } from '../tests/lib/browser.mjs';
const www = path.join(path.dirname(fileURLToPath(import.meta.url)), 'www'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/json' };
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ }, missing = [], errs = [];
const srv = http.createServer((q, r) => { let f = path.join(www, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html';
  if (!f.startsWith(www + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { missing.push(q.url); r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
await new Promise(go => srv.listen(0, '127.0.0.1', go));
const U = `http://localhost:${srv.address().port}/`, b = await launch();
// the pretend phone: writes down what the app asks for
const PHONE = platform => `(function(){const K='test.prefs',on={};const log=window.CALLS=[];window.ON=on;window.GRANT=window.GRANT||'granted';
 const answers={Preferences:{get:o=>({value:JSON.parse(localStorage.getItem(K)||'{}')[o.key]??null}),set:o=>{const p=JSON.parse(localStorage.getItem(K)||'{}');p[o.key]=o.value;localStorage.setItem(K,JSON.stringify(p))}},
  LocalNotifications:{checkPermissions:()=>({display:window.GRANT}),requestPermissions:()=>({display:'granted'}),checkExactNotificationSetting:()=>({exact_alarm:'denied'})},Filesystem:{writeFile:o=>({uri:'file:///cache/'+o.path})}};
 window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'${platform}',registerPlugin:n=>new Proxy({},{get:(_,m)=>m==='addListener'?(e,f)=>{on[e]=f}:async o=>{log.push([n+'.'+m,o]);return answers[n]?.[m]?.(o)}})}})()`;
async function phone(platform = 'ios', site) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, userAgent: platform === 'ios' ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' : 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36' });
  const sent = []; await c.route('**/native/capacitor.js', r => r.fulfill({ contentType: 'text/javascript', body: PHONE(platform) }));
  await c.route(/^https:/, r => { const q = r.request(); sent.push({ url: q.url(), body: q.postData() });
    if (q.url().startsWith('https://cupgrade.app/data/') && site) return r.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json', body: site });
    if (/supabase/.test(q.url())) return r.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }, contentType: 'application/json', body: '{}' }); return r.abort() });
  await c.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); return { c, p, sent } }
const calls = (p, n) => p.evaluate(n => CALLS.filter(x => x[0] === n).map(x => x[1]), n);

{ const { c, p, sent } = await phone('ios', '{"from":"website"}'); await p.goto(U); await p.waitForSelector('#welh', { timeout: 15000 });
  ok(await p.evaluate(() => !document.querySelector('.beta') && !/\bbeta\b/i.test(document.body.innerText)), 'the first screen says nothing about a beta, and the welcome comes straight away');
  ok(await p.evaluate(() => !('serviceWorker' in navigator) && navigator.standalone === true), 'no offline copy and no Add to home screen in the app');
  await p.evaluate(() => { localStorage.setItem('mygrind.v1', JSON.stringify({ gear: [], rs: {}, prof: { methods: ['v60'], grinders: ['Comandante C40'], done: 1, ts: 2 }, brews: [{ id: 'a1', ts: Date.now() - 1e6, method: 'v60', rk: 'v60', dose: 15, water: 250, temp: 96, grinder: 'Comandante C40', grind: '24', coffee: 'Kii', roaster: 'Friedhats', rated: true, taste: { flavor: 0, strength: 0 } }] })) });
  for (const h of ['home', 'suggestions', 'more', 'method-v60', 'recipe-v60', 'easy-v60', 'recipe-espresso', 'my-brews', 'brew-a1', 'log', 'profile', 'account', 'settings', 'country', 'privacy', 'release-notes', 'coffees', 'school', 'share', 'matcha', 'icedtea']) {
    await p.goto(U + '?' + h + '#' + h); await p.waitForTimeout(350); const t = await p.innerText('body');
    if (h !== 'release-notes' && /\bbeta\b|home screen/i.test(t) || /Loading Cupgrade|didn.t load/.test(t)) ok(false, h + ' has a text that should not be in the app') }
  ok(!missing.length, 'every file the app asks for is in the copy ' + [...new Set(missing)].join(' '));
  ok(await p.evaluate(() => fetch('data/stock.json').then(r => r.json()).then(j => j.from)) === 'website', 'the stock list comes from the website');
  ok(sent.some(s => /events$/.test(s.url) && JSON.parse(s.body).site === 'ios-app') && !sent.some(s => /events$/.test(s.url) && JSON.parse(s.body).site !== 'ios-app'), 'usage stats know it is the iPhone app');
  await p.evaluate(() => fetch('https://gjpvibbsuyjriwpzpejz.supabase.co/auth/v1/signup?redirect_to=' + encodeURIComponent(location.href), { method: 'POST', body: '{}' }));
  ok(sent.some(s => s.url.endsWith('/auth/v1/signup?redirect_to=https%3A%2F%2Fcupgrade.app%2F')), 'the link in a confirmation email goes to the website');
  await p.goto(U + '?s1#settings'); await p.waitForSelector('a[href="/recipes/"]'); await p.evaluate(() => { window.open = u => { window.OPENED = u } }); await p.click('a[href="/recipes/"]');
  ok(await p.evaluate(() => window.OPENED) === 'https://cupgrade.app/recipes/' && p.url().includes('#settings'), 'web pages open in the browser, the app stays where it was');
  // the iPhone app starts at capacitor://localhost, an address without a path: links must stay in the app (Erwin, 2 Jan 2027: everything opened Safari). The real thing is tried on the pretend iPhone in apps.yml
  ok(await p.evaluate(() => { const R = URL; window.OPENED = ''; window.URL = function (u, b) { const r = new R(u, b); return r.pathname === '/' ? { host: r.host, protocol: r.protocol, pathname: '', search: r.search, hash: r.hash } : r };
    const a = document.createElement('a'); a.href = '#home'; document.body.append(a); a.click(); window.URL = R; a.remove(); return window.OPENED }) === '', 'links stay in the app, also at an address without a path');
  await p.evaluate(() => navigator.share({ title: 'T', text: 'x', url: 'https://cupgrade.app/' })); await p.evaluate(() => navigator.share({ files: [new File(['{"a":1}'], 'backup.json')] }));
  const sh = await calls(p, 'Share.share'); ok(sh[0].url === 'https://cupgrade.app/' && sh[1].files[0] === 'file:///cache/backup.json', 'sharing a link and a backup file uses the phone');
  await p.evaluate(async () => { const a = await navigator.wakeLock.request('screen'), b = await navigator.wakeLock.request('screen'); await a.release(); await a.release(); window.MID = CALLS.filter(x => x[0] === 'KeepAwake.allowSleep').length; await b.release() });
  ok(await p.evaluate(() => MID) === 0 && (await calls(p, 'KeepAwake.allowSleep')).length === 1, 'the screen may sleep again after the last timer');
  // a V60 that started 20 seconds ago, and the person opens another app
  await p.evaluate(() => { localStorage.setItem('ss.act', JSON.stringify({ k: 'r', key: 'v60', at: Date.now() - 20000, T: 210, done: 0, dose: 15, water: 250, ts: Date.now() })); ON.pause() }); await p.waitForTimeout(200);
  const n = (await calls(p, 'LocalNotifications.schedule'))[0]?.notifications || []; console.log(n.map(x => '       ' + Math.round((new Date(x.schedule.at) - Date.now()) / 1000) + ' s: ' + x.title + ' | ' + x.body).join('\n'));
  ok(n.length > 1 && /ready/.test(n.at(-1).body) && !n.some(x => /[{}<>]/.test(x.body)) && n.every(x => x.title === 'Standard V60'), 'leaving during a brew plans a message per step and one at the end');
  const before = (await calls(p, 'LocalNotifications.cancel')).length; await p.evaluate(() => ON.resume()); ok((await calls(p, 'LocalNotifications.cancel')).length === before + 1, 'coming back cancels them');
  // the question, before the first brew
  await p.evaluate(() => localStorage.removeItem('ss.act')); await p.goto(U + '?q#recipe-v60'); await p.waitForTimeout(400); await p.evaluate(() => { GRANT = 'prompt'; track('guide_open', { rk: 'v60' }) }); await p.waitForSelector('.modal', { timeout: 4000 }).catch(() => {});
  ok(/message when the next step starts/.test(await p.innerText('body')) && !(await calls(p, 'LocalNotifications.requestPermissions')).length, 'asks in our own words first'); await p.click('.modal button:text-is("Yes")'); await p.waitForTimeout(200);
  ok((await calls(p, 'LocalNotifications.requestPermissions')).length === 1, 'then the phone asks'); await p.evaluate(() => track('guide_open', { rk: 'v60' })); await p.waitForTimeout(700); ok(!await p.$('.modal'), 'and never again');
  // the phone cleared the storage of the web page
  await p.evaluate(() => localStorage.removeItem('mygrind.v1')); await p.goto(U + '?again'); await p.waitForFunction(() => /"a1"/.test(localStorage.getItem('mygrind.v1') || ''), null, { timeout: 5000 }).catch(() => {});
  ok(await p.evaluate(() => /"a1"/.test(localStorage.getItem('mygrind.v1') || '')), 'brews come back when the phone cleared them'); await c.close() }

{ const { c, p, sent } = await phone('android'); await p.goto(U); await p.waitForSelector('#welh', { timeout: 15000 });
  ok(await p.evaluate(() => fetch('data/stock.json').then(r => r.json()).then(j => !!j)), 'without a connection the stock list in the app is used');
  ok(sent.some(s => /events$/.test(s.url) && JSON.parse(s.body).site === 'android-app'), 'usage stats know it is the Android app');
  await p.evaluate(() => { localStorage.setItem('mygrind.v1', JSON.stringify({ gear: [], rs: {}, prof: { methods: ['v60'], grinders: ['Comandante C40'], done: 1, ts: 2 }, brews: [] })) }); await p.goto(U + '?x#home'); await p.waitForTimeout(300);
  await p.evaluate(() => { location.hash = 'suggestions' }); await p.waitForTimeout(300); await p.evaluate(() => ON.backButton()); await p.waitForTimeout(400); ok(/#home$/.test(p.url()), 'the back button goes back a page');
  await p.evaluate(() => openMenu()); await p.waitForTimeout(300); await p.evaluate(() => ON.backButton()); await p.waitForTimeout(400); ok(await p.evaluate(() => { const m = document.querySelector('#menu'); return !m || m.hidden }) && !(await calls(p, 'App.minimizeApp')).length, 'the back button closes the menu first');
  await p.evaluate(() => ON.backButton()); ok((await calls(p, 'App.minimizeApp')).length === 1, 'on home it leaves the app');
  await p.evaluate(() => { localStorage.setItem('ss.act', JSON.stringify({ k: 'e', key: 'v60', i: 1, endAt: Date.now() + 40000, done: 0, ts: Date.now() })); ON.pause() }); await p.waitForTimeout(200);
  const n = (await calls(p, 'LocalNotifications.schedule'))[0]?.notifications || []; ok(n.length === 1 && n[0].isExactNotification === false, 'a beginner’s guide plans one message, without asking for alarm rights'); await c.close() }
ok(!errs.length, 'no page errors ' + [...new Set(errs)].join(' | ')); await b.close(); srv.close(); srv.closeAllConnections(); process.exit(fail ? 1 : 0);
