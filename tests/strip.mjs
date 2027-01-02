// The strip at the side of an iPhone Duo (clock and camera): nothing of the app lies under it. And the home page keeps My Brews above the line at the bottom of an iPhone.
// Run: node tests/strip.mjs   (exit code 1 on any failed check). SHOTS=dir saves pictures.
import { appHtml } from '../tools/lib/app.mjs';
import { launch } from './lib/browser.mjs';
import { readFileSync, existsSync } from 'fs';
const html = appHtml(), b = await launch(); let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
const B = (id, o) => ({ id, ts: Date.now() - 864e5, method: 'v60', dose: 15, water: 250, temp: 96, coffee: 'Kii', roaster: 'Friedhats', grinder: 'Wilfa Svart', grind: '18', roast: 'light', rated: true, rk: 'v60', taste: { strength: 0, flavor: 1, finish: 0 }, ...o });
const seed = { gear: [], rs: {}, prof: { methods: ['v60', 'espresso'], grinders: ['Wilfa Svart'], done: 1, ts: 2 }, brews: [B('a')] };
const sizes = { 'Duo closed': [466, 678, 0, 0, 34, 84], 'Duo closed, strip left': [466, 678, 0, 84, 34, 0], 'Duo open landscape': [951, 669, 0, 0, 34, 84], 'Duo open portrait': [669, 951, 82, 0, 34, 0], iPhone: [393, 852, 59, 0, 34, 0], iPad: [820, 1180, 24, 0, 20, 0] };
const PAGES = ['home', 'suggestions', 'more', 'method-espresso', 'recipe-v60', 'recipe-espresso', 'easy-v60', 'log', 'my-brews', 'my-coffees', 'brew-a', 'coffees', 'school', 'profile', 'account', 'settings', 'championships', 'matcha-matcha', 'release-notes'];
await Promise.all(Object.entries(sizes).map(async ([n, [w, h, top, left, bottom, right]]) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => ok(false, n + ' page error: ' + e.message));
  await p.route('**/*', r => { const u = new URL(r.request().url()), f = u.pathname.slice(1); return u.host !== 'app.test' ? r.abort() : !f ? r.fulfill({ contentType: 'text/html', body: html }) : /^(auth\.|login|signup|fonts)/.test(f) && existsSync(f) ? r.fulfill({ path: f }) : r.abort() });
  await (await c.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets: { top, left, bottom, right } });
  // everything with text or to tap, as far as you can see it
  const clear = async m => { const bad = await p.evaluate(([l, r]) => [...document.querySelectorAll('body a,body button,body input,body select,body textarea,body h1,body h2,body p,body li,body label,body svg')].filter(e => { if (!e.checkVisibility({ visibilityProperty: true }) || e.closest('.strip,#splash,.stock')) return false; const q = e.getBoundingClientRect(); return q.width && q.height && q.left < innerWidth && (q.left < l - 1 || q.right > innerWidth - r + 1) }).map(e => e.tagName + '#' + e.id + '.' + (e.getAttribute('class') || '')).slice(0, 4), [left, right]); ok(!bad.length, `${n}: ${m} ${bad.length ? 'sticks out: ' + bad : 'is clear of the strip'}`); if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}-${m}.png`.replace(/[ ,]+/g, '_') }) };
  const go = async x => { await p.goto('about:blank'); await p.goto('http://app.test/#' + x); await p.waitForFunction(() => document.querySelector('#app > section,#app > div') && !document.querySelector('#splash')); await p.waitForTimeout(80) };
  await p.goto('http://app.test/#home'); await p.evaluate(o => localStorage.setItem('mygrind.v1', JSON.stringify(o)), seed);
  await go('home'); const y = await p.evaluate(() => [...document.querySelectorAll('.hb')].map(e => { const r = e.getBoundingClientRect(), t = e.querySelector('.bt').getBoundingClientRect(); return { room: Math.round(r.bottom - t.bottom), end: Math.round(r.bottom) } }));
  ok(Math.abs(y[2].room - bottom - y[0].room) <= 1, `${n}: My Brews has the same room below it as Log a brew, plus the line at the bottom (${y.map(x => x.room)})`); ok(y[2].end <= h + 1, `${n}: home fits without scrolling (${y[2].end} of ${h})`);
  if (!left && !right) { ok(await p.evaluate(() => document.querySelector('#app').getBoundingClientRect().width === innerWidth), n + ': no strip, the page is as wide as the screen'); await c.close(); return }
  for (const v of PAGES) { await go(v); await clear(v) }
  await go('recipe-v60'); await p.click('.stages button[data-p="brew"]'); await p.click('#gdgo'); await clear('guided brew'); await p.click('#gnx'); await p.click('#gstart'); await p.waitForTimeout(300); await clear('timer');
  await go('home'); await p.click('#mnb'); await p.waitForTimeout(400); await clear('menu');
  await go('home'); await p.evaluate(() => document.querySelector('#fbk').click()); await p.waitForSelector('.fbo'); await p.waitForTimeout(200); await clear('feedback');
  // the two other layers, with something in them from edge to edge
  for (const k of ['modal', 'modal fsh', 'bgf']) { await go('home'); await p.evaluate(k => { const d = document.createElement('div'); d.className = k; d.innerHTML = `<div class="${k === 'bgf' ? 'bgt' : 'mbox'}"><p>Text</p><button type="button" class="btn">Button</button></div>${k === 'bgf' ? '<button type="button" class="bgx">x</button>' : ''}`; document.body.append(d) }, k); await clear('layer ' + k) }
  await p.evaluate(() => toast('A message')); await clear('message');
  await p.goto('http://app.test/login.html'); await p.waitForTimeout(150); await clear('log in');
  await c.close();
}));
await b.close(); process.exit(fail ? 1 : 0);
