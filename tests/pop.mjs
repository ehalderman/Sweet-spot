// Pop-ups for returning visitors (0.18.0): who sees which one, when, never too many, and what is counted.
// Run: node tests/pop.mjs   (exit code 1 on any failed check). SHOTS=dir saves pictures.
import { execFileSync } from 'child_process';
import { launch } from './lib/browser.mjs';
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const b = await launch(), F = 'http://sweet.test/', fs = require('fs'), HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), V = /APPV='([\d.]+)'/.exec(HTML)[1], DAY = 864e5;
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const shot = async (p, n) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }) };
const UA = { iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1', android: 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36', desk: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/143.0' };
const BREW = { id: 'a', ts: 1, method: 'v60', rk: 'v60', coffee: 'Kii', dose: 15, water: 250 }, SESS = { access_token: 'x', refresh_token: 'y', email: 't@t.nl', uid: 'u', expires_at: 4e9 };
// a visitor: visits so far (this one included), equipment, brews, finished recipes, earlier pop-ups. The Supabase calls are kept in p.ev and p.fb
async function visitor(o = {}) {
  const x = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, userAgent: UA[o.ua || 'desk'] }), p = await x.newPage(); p.ev = []; p.fb = []; p.adminCalls = 0; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', async r => { const q = r.request(), u = q.url(), H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
    if (u.startsWith(F)) return r.fulfill({ contentType: 'text/html', body: HTML }); if (!/supabase/.test(u)) return r.abort();
    if (q.method() === 'POST') { if (/\/events/.test(u)) { if (o.noNet && /pop_rate/.test(q.postData())) return r.abort(); p.ev.push(q.postDataJSON()) } if (/\/feedback/.test(u)) p.fb.push(q.postDataJSON());
      if (/is_admin/.test(u)) { p.adminCalls++; if (p.adminCalls <= (o.adminFails || 0)) return r.abort(); return r.fulfill({ headers: H, contentType: 'application/json', body: 'true' }) }
      if (/admin_stats_pops/.test(u)) return r.fulfill({ headers: H, contentType: 'application/json', body: JSON.stringify({ pops: { gear: { seen: 8, tap: 4, done: 2 }, share: { seen: 3, tap: 2, done: 5 }, try: { seen: 8, tap: 1, done: 1, close: 2 } }, rate: { n: 4, avg: 4.25 }, pwa: 3, phones: 9 }) });
      if (/admin_stats_share/.test(u)) return r.fulfill({ headers: H, contentType: 'application/json', body: '{"page":7,"tap":4,"sent":3,"copy":0,"link":2,"qr":5,"cafe":1}' });
      if (/admin_stats_people/.test(u)) return r.fulfill({ headers: H, contentType: 'application/json', body: '{"people":9,"countries":{"NL":6,"DE":3}}' });
      if (/admin_stats/.test(u)) return r.fulfill({ headers: H, contentType: 'application/json', body: '{"devices":9,"events":{}}' }) }
    return r.fulfill({ headers: H, contentType: 'application/json', body: '[]' }) });
  await p.addInitScript(({ o, V, BREW, SESS }) => { Object.defineProperty(navigator, 'webdriver', { value: false }); window.SHARED = []; Object.defineProperty(navigator, 'share', { value: async d => { SHARED.push(d) } }); if (localStorage.getItem('t')) return; localStorage.setItem('t', '1'); localStorage.setItem('ss.beta', '1'); localStorage.setItem('ss.rel', o.rel || V); localStorage.setItem('ss.visits', (o.v || 1) - 1);
    if (o.sess) localStorage.setItem('mygrind.sess', JSON.stringify(SESS)); if (o.nudge) localStorage.setItem('ss.nudge', '1'); if (o.pops) localStorage.setItem('ss.pops', JSON.stringify(o.pops));
    localStorage.setItem('mygrind.v1', JSON.stringify({ gear: [], rs: {}, prof: { methods: o.methods || ['v60'], grinders: o.grinders || ['Wilfa Svart'], done: 1, ts: 2 }, brews: Array.from({ length: o.brews || 0 }, (_, i) => ({ ...BREW, id: 'b' + i, ts: i + 1 })) })) }, { o, V, BREW, SESS });
  await p.goto(F + (o.q || '') + '#' + (o.at || 'home')); await p.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 15000 }); await p.waitForTimeout(300); return p }
const title = p => p.evaluate(() => document.querySelector('.modal .mbox p')?.textContent || '');
const names = (p, n) => p.ev.filter(e => e.name === n);
const see = async (o, want, m) => { const p = await visitor(o), t = await title(p); ok(want ? t.includes(want) : !t, `${m}${want ? '' : ': nothing'} (${t})`); await p.context().close() };

// who sees which one
const SEE = [
  [{ v: 1, grinders: [] }, '', 'first visit'],
  [{ v: 2, grinders: [] }, 'Which grinder', 'visit 2 without a grinder'],
  [{ v: 2, methods: [] }, 'What do you brew with', 'visit 2 without a method'],
  [{ v: 2 }, '', 'visit 2 on a computer with equipment'],
  [{ v: 2, ua: 'iphone' }, 'one tap away', 'visit 2 on an iPhone'],
  [{ v: 2, ua: 'iphone', brews: 1 }, '', 'iPhone with saved brews and no account: no home screen tip, brews would stay behind'],
  [{ v: 2, ua: 'iphone', brews: 1, sess: 1 }, 'one tap away', 'iPhone with an account'],
  [{ v: 3, brews: 1 }, 'Keep your brews safe', 'visit 3 with a saved brew'],
  [{ v: 3 }, '', 'visit 3 without a saved brew'],
  [{ v: 3, brews: 1, nudge: 1 }, '', 'the old sign-in pop-up counts as seen'],
  [{ v: 3, brews: 1, sess: 1 }, '', 'signed in'],
  [{ v: 2, pops: { fin: { v60: 2 } } }, 'Liked that brew', '2 finished recipes, nothing saved'],
  [{ v: 2, brews: 1, pops: { fin: { v60: 2 } } }, '', '2 finished recipes, one saved'],
  [{ v: 5 }, 'How do you like', 'visit 5, never saved'],
  [{ v: 9, pops: { last: Date.now() - 2 * DAY } }, '', '2 days after the last one'],
  [{ v: 9, pops: { last: Date.now() - 4 * DAY } }, 'How do you like', '4 days after the last one'],
  [{ v: 9, pops: { last: 1, seen: { rate: 1 } } }, '', 'each one only once'],
];
await Promise.all([0, 1, 2, 3].map(async () => { while (SEE.length) await see(...SEE.shift()) }));/* four at a time */
{ const p = await visitor({ v: 6, grinders: [], rel: '0.13.0' }); ok(/New since/.test(await title(p)), 'release notes go first'); await p.click('#newsok'); await p.evaluate(() => { location.hash = 'suggestions' }); await p.waitForTimeout(150); await p.evaluate(() => { location.hash = 'home' }); await p.waitForTimeout(300); ok(!(await title(p)), 'and nothing more in that visit'); await p.context().close() }
{ const p = await visitor({ v: 6, at: 'recipe-v60' }); ok(!(await title(p)), 'not on a recipe'); await p.context().close() }

// what happens and what is counted
{ const p = await visitor({ v: 2, grinders: [] }); await shot(p, 'gear'); await p.click('.modal [data-a="1"]'); await p.waitForTimeout(200); ok(await p.evaluate(() => location.hash === '#profile'), 'Add it opens My equipment');
  await p.fill('#pgs', 'niche zero'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); ok(names(p, 'pop_seen')[0]?.props.p === 'gear' && names(p, 'pop_tap').length === 1 && names(p, 'gear_added').length === 1, 'seen, tapped and really added are counted'); await p.context().close() }
{ const p = await visitor({ v: 3, brews: 1 }); await p.click('.modal [data-a="1"]'); await p.waitForTimeout(200); ok(/\/signup\.html$/.test(p.url()), 'Create account opens its page'); await p.context().close() }
{ const p = await visitor({ v: 3, brews: 1 }); await p.click('.modal [data-a="0"]'); await p.waitForTimeout(100); ok(!names(p, 'pop_tap').length && !(await title(p)), 'Not now is not a yes'); await p.context().close() }
{ const p = await visitor({ v: 2, ua: 'iphone', w: 375, h: 667 }); await shot(p, 'home'); await p.click('#popy'); await p.context().close() }
{ const I = v => UA.iphone.replace('Version/26.0', v); Object.assign(UA, { ios27: I('Version/27.3'), ios18: I('Version/18.6'), chrome: I('CriOS/143.0'), ipad: I('Version/27.3').replace('iPhone; CPU iPhone OS', 'iPad; CPU OS') });
  await Promise.all([['ios27', 'three lines', true], ['iphone', 'three dots', true], ['ios18', 'square with an arrow', false], ['chrome', 'square with an arrow', false], ['ipad', 'square with an arrow', false]].map(async ([ua, icon, alt]) => { const p = await visitor({ v: 2, ua, w: 375, h: 667 }); await shot(p, 'home-' + ua);
    const r = await p.evaluate(() => { const l = document.querySelector('.pop li'), b = document.querySelector('.pop .mbox').getBoundingClientRect(); return { icon: l.querySelector('svg').getAttribute('aria-label'), alt: /already\?/.test(l.textContent), fits: b.top >= 0 && b.bottom <= innerHeight } }); ok(r.icon === icon && r.alt === alt && r.fits, `${ua}: first step is ${icon} ${JSON.stringify(r)}`); await p.context().close() })) }
{ const p = await visitor({ v: 2, ua: 'android' }); ok(/⋮/.test(await p.textContent('.pop ol')), 'Android steps'); await p.click('#popy'); await p.context().close() }
{ const p = await visitor({ v: 5, w: 375, h: 667 }); ok(await p.isDisabled('#popy'), 'rating: Send waits for a number'); await p.click('[data-r="5"]'); await p.mouse.click(5, 5); ok(!!(await title(p)), 'a tap outside keeps a filled-in rating'); await p.fill('#popt', 'More decaf'); await shot(p, 'rate');
  await p.click('#popy'); await p.waitForTimeout(400); ok(names(p, 'pop_rate')[0]?.props.r === 5 && p.fb[0]?.note === 'More decaf' && p.fb[0].context.rating === 5, 'rating and note are sent');
  ok(/Know someone/.test(await title(p)), 'a 5 is followed by Share'); await shot(p, 'share'); await p.click('.modal [data-a="1"]'); await p.waitForTimeout(150); ok(await p.evaluate(() => SHARED[0]?.url === 'https://cupgrade.app/?s=share') && names(p, 'pop_tap').some(e => e.props.p === 'share'), 'the shared link is tagged'); await p.context().close() }
{ const p = await visitor({ v: 5 }); await p.click('[data-r="2"]'); await p.click('#popy'); await p.waitForTimeout(400); ok(!(await title(p)) && !p.fb.length && names(p, 'pop_rate').length === 1, 'a 2 without a note: no Share, no empty feedback'); await p.context().close() }
{ const p = await visitor({ v: 5, noNet: true }); await p.click('[data-r="4"]'); await p.click('#popy'); await p.waitForTimeout(400); ok(/connection/i.test(await p.textContent('#popm')) && !(await p.isDisabled('#popy')), 'offline: says so and keeps the rating'); await p.context().close() }
{ const p = await visitor({ q: '?s=share' }); ok(names(p, 'share_open').length === 1 && !(await p.evaluate(() => location.search)), 'opening a shared link is counted once'); await p.context().close() }

// Share Cupgrade (0.25.0)
{ const p = await visitor({}); await p.click('#mnb'); ok(await p.$$eval('#menu a', a => a.at(-1).textContent.trim()) === 'Share Cupgrade', 'Share Cupgrade is the last item of the menu'); await p.click('#menu a[href="#share"]'); await p.waitForTimeout(300); await shot(p, 'share-page');
  ok(await p.isVisible('.shpg svg') && await p.$$eval('.shpg svg path', a => a[1].getAttribute('d')) === JSON.parse(execFileSync(process.execPath, [new URL('../tools/share-qr.mjs', import.meta.url).pathname], { encoding: 'utf8' }))[1], 'the QR code is the one from tools/share-qr.mjs');
  await p.click('#shgo'); await p.waitForTimeout(200); ok(await p.evaluate(() => SHARED[0]?.url === 'https://cupgrade.app/?s=share') && ['share_page', 'share_tap', 'share_sent'].every(n => names(p, n).length === 1), 'opening the page, the tap and the share are counted');
  await p.context().close() }
for (const [q, from] of [['?s=qr', 'Share Cupgrade (QR code)'], ['?s=share', 'a shared link'], ['?s=cafe', 'a café (QR code)']]) { const p = await visitor({ q }); ok(names(p, 'app_open')[0]?.props.from === from && !(await p.evaluate(() => location.search)), q + ' counts as ' + from); await p.context().close() }
{ const p = await visitor({ sess: 1, at: 'stats' }); await p.waitForTimeout(500); const t = (await p.textContent('#stb')).replace(/\s+/g, ' '); ok(/Tapped Share ?4/.test(t) && /QR code on Share Cupgrade ?5/.test(t) && /QR code in a café ?1/.test(t), 'Usage stats: Sharing'); await p.context().close() }

// something new to try
{ const p = await visitor({ brews: 5, at: 'suggestions' }); ok(/Iced V60/.test(await p.textContent('#trynew')) && /5 brews with your V60/.test(await p.textContent('#trynew')), '5 V60 brews: try the iced one'); await shot(p, 'try'); await p.click('#trynew'); await p.waitForTimeout(200); ok(await p.evaluate(() => location.hash === '#recipe-v60iced') && names(p, 'try_seen').length === 1 && names(p, 'try_tap').length === 1, 'opens it and counts the tap');
  await p.goBack(); await p.waitForTimeout(300); ok(await p.evaluate(() => location.hash === '#suggestions') && !(await p.$('#trynew')), 'opened once, then it is gone'); await p.context().close() }
{ const p = await visitor({ brews: 5, methods: ['v60', 'aeropress'], at: 'suggestions' }); const x = await p.$eval('#trynew', e => { const r = e.getBoundingClientRect(), c = e.querySelector('button').getBoundingClientRect(), at = (x, y) => document.elementFromPoint(x, y).closest('a,button').tagName; return [c.width >= 44 && c.height >= 44, at(r.left + 4, r.top + 4), at(r.left + r.width / 2, r.bottom - 4), at(c.left + 22, c.top + 22)].join() }); ok(x === 'true,A,A,BUTTON', 'the whole line opens it, only the cross closes: ' + x);
  await p.click('#trynew button'); for (let i = 0; i < 40 && !names(p, 'try_close').length; i++) await p.waitForTimeout(50); /* the count arrives a moment after the tap */ ok(!(await p.$('#trynew')) && await p.evaluate(() => location.hash === '#suggestions') && names(p, 'try_close').length === 1 && !names(p, 'try_tap').length, 'the cross closes it and is counted');
  const later = async (days, more) => { await p.evaluate(({ days, more }) => { const s = JSON.parse(localStorage.getItem('ss.pops')), d = JSON.parse(localStorage.getItem('mygrind.v1')); s.tryAt = Date.now() - days * 864e5; localStorage.setItem('ss.pops', JSON.stringify(s)); d.brews = d.brews.slice(0, 5).concat(Array.from({ length: more }, (_, i) => ({ ...d.brews[0], id: 'm' + i, ts: 100 + i, method: 'aeropress', rk: 'aeropress' }))); localStorage.setItem('mygrind.v1', JSON.stringify(d)) }, { days, more }); await p.reload(); await p.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 15000 }); await p.waitForTimeout(300); return p.evaluate(() => document.querySelector('#trynew')?.textContent || '') };
  ok(!(await later(27, 6)), 'nothing within 4 weeks'); ok(!(await later(29, 4)), 'nothing before 5 more brews'); const n = await later(29, 6); ok(/Something new/.test(n) && !/Iced V60/.test(n), 'then another one, never the closed one: ' + n); await p.context().close() }
{ const p = await visitor({ at: 'suggestions', pops: { fin: { espresso: 6 } } }); ok(/espresso machine/.test(await p.textContent('#trynew')), 'also for people who never save'); await p.context().close() }
{ const p = await visitor({ at: 'suggestions', brews: 4 }); ok(!(await p.$('#trynew')), 'not after 4'); await p.context().close() }
{ const p = await visitor({ at: 'suggestions', brews: 5, pops: { fin: { v60iced: 1 } } }); ok(!(await p.$('#trynew')), 'not when they made it already'); await p.context().close() }

// Usage stats: only in the menu, and the owner check is tried again
{ const p = await visitor({ sess: 1, adminFails: 2, at: 'account', brews: 1 }); await p.waitForTimeout(300); ok(!/Usage stats/.test(await p.textContent('#app')) && !p.adminCalls, 'not in My account'); await p.click('#mnb'); await p.waitForTimeout(400); ok(!(await p.$('#menu a[href="#stats"]')), 'first check fails');
  await p.waitForSelector('#menu a[href="#stats"]', { timeout: 6000 }).catch(() => {}); ok((await p.$$('#menu a[href="#stats"]')).length === 1, 'it comes back by itself'); await p.click('#menu a[href="#stats"]'); await p.waitForSelector('.ufold[data-k=pops]'); const t = (await p.textContent('.ufold[data-k=pops] .pops')) + (await p.textContent('#stb')); ok(/Add equipment84 50%2 25%/.test(t) && /4\.3 of 5/.test(t) && /3 of 9 phones/.test(t) && /2 of 8 phones closed it \(25%\)/.test(t), 'the Pop-ups table'); ok(/Netherlands6\s*Germany3/.test(t), 'phones per country'); if (process.env.SHOTS) await (await p.$('.pops')).screenshot({ path: process.env.SHOTS + '/stats.png' }); await p.context().close() }

ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0);
