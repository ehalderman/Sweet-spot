// Release 0.14.0: home, Log a brew start and tips, saved brew icons, smart equipment search, championships, release notes, back swipe.
// Run: node tests/r14.mjs   (exit code 1 on any failed check). SHOTS=dir saves pictures.
import { launch } from './lib/browser.mjs';
import { readFileSync } from 'fs';
const b = await launch();
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/^const ORDER=/m, 'window.T={gearMatch:(a,b)=>gearMatch(a,b),simCoffees:y=>simCoffees(wacOf(y)),WAC,RELNOTES:()=>RELNOTES,APPV:()=>APPV};\nconst ORDER=');
const errs = []; let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const page = async opt => { const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, ...opt })).newPage(); p.on('pageerror', e => errs.push(e.message)); await p.route('**/*', r => r.request().url().startsWith('http://app.test/') ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort()); return p };
let p = await page(); const U = 'http://app.test/#';
const wait = ms => p.waitForTimeout(ms || 200), go = async h => { await p.goto(U + h); await wait() }, txt = s => p.textContent(s || 'main'), hash = () => p.evaluate(() => location.hash);
const prof = () => p.evaluate(() => JSON.parse(localStorage.getItem('mygrind.v1')).prof), brews = () => p.evaluate(() => JSON.parse(localStorage.getItem('mygrind.v1')).brews);
const shot = async n => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }) }, wide = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
const D = 864e5, now = Date.now(), B = (id, d, o) => ({ id, ts: now - d * D, method: 'v60', dose: 15, water: 250, temp: 96, coffee: 'Kii', roaster: 'Friedhats', grinder: 'Wilfa Svart', grind: '18', roast: 'light', rated: false, taste: {}, ...o });
const seed = o => p.evaluate(o => localStorage.setItem('mygrind.v1', JSON.stringify(o)), { gear: [], rs: {}, prof: { methods: ['v60'], grinders: ['Wilfa Svart'], done: 1, ts: 2 }, brews: [B('a', 1), B('b', 2), B('c', 3, { method: 'aeropress', roaster: 'MOTO Coffee' }), B('d', 4, { coffee: 'Other' }), B('e', 5, { coffee: 'Fourth' }), B('z', 6, { easy: 1, rated: true, rk: 'v60', taste: { strength: 0, flavor: 0 }, next: { dose: 15, water: 250 } })], ...o });
await go('home'); await seed(); await p.reload(); await wait();

// home
ok(await p.$$eval('.hb small', a => a.map(x => x.textContent).join('|')) === 'Note down what you have just brewed|Guides on how to brew|All your saved brews', 'home subtexts'); await shot('home');
await p.setViewportSize({ width: 320, height: 568 }); ok(!(await wide()) && await p.evaluate(() => { const r = document.querySelector('#hb-my small').getBoundingClientRect(); return r.bottom <= innerHeight }), 'home fits a small phone'); await shot('home-small'); await p.setViewportSize({ width: 390, height: 844 });

// Log a brew
await go('log'); const order = await p.$$eval('.lgstart button[id]', a => a.map(x => x.id).join()); ok(order === 'lg-new,lg-again,lg-again1,lg-again2', 'new brew on top, then 3 different brews: ' + order);
ok((await p.$$eval('.lgstart .an', a => a.map(x => x.textContent).join('|'))) === 'Kii|Kii|Other', 'same coffee and method not twice'); await shot('log');
await p.click('#lg-again1'); await wait(); ok((await hash()) === '#recipe-aeropress', 'Brew again opens that brew');
await go('log'); await p.click('#lg-new'); await p.click('.stages [data-p=brew]'); await wait();
const pos = () => p.evaluate(() => ['w-dose', 'rhint', 'w-time', 'w-temp', 'tmh'].map(i => Math.round(document.getElementById(i).getBoundingClientRect().top)).join());
const p0 = await pos(), src = await txt('#psrc'); await p.evaluate(() => { const e = document.querySelector('#w-dose'); [e, ...e.querySelectorAll('*')].find(x => x.scrollHeight > x.clientHeight + 50).scrollTop += 90 }); await wait(500); await shot('log-brew');
ok(/^Filled in from your last/.test(src) && !(await wide()), 'source line: ' + src); ok((await pos()) === p0 && /^Changed for this brew/.test(await txt('#psrc')), 'nothing moves when a wheel changes: ' + await txt('#psrc'));
ok(await p.evaluate(() => { const a = document.getElementById('n-temp').getBoundingClientRect(), t = document.getElementById('tmh').getBoundingClientRect(); return Math.abs(a.top - t.top) < 12 && t.left >= a.right && t.left - a.right < 30 }), 'temperature tip sits right beside the wheel: ' + await txt('#tmh'));
await go('home'); await go('log'); await p.click('#lg-new'); await p.selectOption('#f-m', 'espresso'); await p.click('.stages [data-p=brew]'); await wait(); await shot('log-espresso'); ok(await p.isHidden('#tmh') && await p.isVisible('#w-time') && await p.isHidden('#w-temp'), 'espresso: shot time only, no temperature tip');
await go('home'); await go('log'); await p.click('#lg-new'); await p.selectOption('#f-m', '__add'); await p.fill('#lgmi', 'aero pres'); await p.click('#lgmok'); await wait(); ok(await p.inputValue('#f-m') === 'aeropress', 'Log a brew: typo picks AeroPress');

// saved brew
await go('brew-a'); await shot('brew'); ok(await p.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(); const e = r('#bedit'), d = r('#del'), x = r('#bdone'), a = r('#again'); return x.right <= e.left && e.right <= d.left && d.right <= innerWidth && e.top === x.top && a.top > r('h1').bottom - 1 && a.bottom <= r('.dl').top }), 'the way back and the icons in order at the top, Brew again above the amounts');
ok(await p.$$eval('.svi>*', a => a.every(x => x.getAttribute('aria-label') && x.offsetWidth >= 44)), 'icons have names and are big enough');
await p.click('#bedit'); await wait(); ok((await hash()) === '#edit-a', 'pencil edits'); await go('brew-a'); await p.click('#bdone'); await wait(); ok((await hash()) === '#my-brews', 'the link on top goes back to My Brews');
await go('brew-z'); await p.click('#bedit'); await p.click('#ezx [data-k=weak]'); await p.fill('#eznt', 'Hello'); await shot('brew-ez'); await p.click('#eznok'); await wait(); let z = (await brews()).find(x => x.id === 'z'); ok(z.notes === 'Hello' && z.taste.strength === -1 && z.next.dose > 15 && z.useNext, 'beginner brew: note and answer saved together');
await p.click('#del'); await p.click('.modal [data-a="1"]'); await wait(); ok(!(await brews()).some(x => x.id === 'z'), 'bin deletes after the question');

// matching
const T = [['aeropres', 'AeroPress', 1], ['v 60', 'V60', 1], ['mocca master', 'Moccamaster', 1], ['frenchpress', 'French press', 1], ['cafetiere', 'French press', 1], ['cafetière', 'French press', 1], ['esspresso', 'Espresso machine', 1], ['expresso', 'Espresso machine', 1], ['aeropress go', 'AeroPress', 1], ['hario v60', 'V60', 1], ['chemx', 'Chemex', 1], ['vietnamese phin', 'Vietnamese phin', 1], ['cold brew', 'Cold brew', 1], ['sage barista express', 'Sage Barista Express', 1], ['breville barista express', 'Sage Barista Express', 1], ['delonghi dedica', 'De’Longhi Dedica EC685 / EC885', 1], ['gaggia classic', 'Gaggia Classic Evo Pro', 1], ['wilfa svart', 'Wilfa Svart', 1], ['wilfa swart', 'Wilfa Svart', 1], ['comandante', 'Comandante C40 MK4', 1], ['niche zero', 'Niche Zero', 1], ['moccamaster km5', 'Moccamaster KM5', 1], ['aero', 'AeroPress', 0], ['mocca', 'Moccamaster', 0], ['siphon', 'Siphon', 1], ['nespresso', null], ['hario switch', 'Hario Switch', 1], ['clever dripper', 'Clever Dripper', 1], ['filter', null], ['origami', 'Origami', 1], ['turkish pot', 'Cezve', 1], ['cold drip', null], ['karlsbad', null], ['ibrik', 'Cezve', 1], ['cupping bowl', null], ['percolator', 'Moka pot', 1]];
const R = await p.evaluate(T => T.map(([t]) => { const m = window.T.gearMatch(t, 'method'); return m && [m.label, m.sure ? 1 : 0, m.s] }), T);
T.forEach(([t, l, s], i) => ok(l ? R[i] && R[i][0] === l && R[i][1] === s : !R[i], `"${t}" → ${R[i] ? R[i].join(' ') : 'new'}`));
// equipment page
await go('profile'); ok((await p.$$eval('#pm button[data-m]', a => a.map(x => x.dataset.m).join())) === (await prof()).methods.join(), 'only your own methods'); await shot('equip');
await p.click('#pmadd'); await wait(); await shot('equip-open'); await p.fill('#pmi', 'aeropres'); await wait(); await shot('equip-type'); await p.keyboard.press('Enter'); await wait(); ok((await prof()).methods.includes('aeropress') && !(await p.isVisible('#pmi')) && await p.isVisible('#pmadd') && !((await prof()).extra || []).length, 'typo adds AeroPress, + Add is back');
const add = async t => { if (await p.isVisible('#pmadd')) await p.click('#pmadd'); await p.fill('#pmi', t); await p.keyboard.press('Enter'); await wait(300) };
await add('sage barista express'); let P = await prof(); ok(P.methods.includes('espresso') && P.mach === 'Sage Barista Express' && P.grinders.some(g => /built-in/.test(g)), 'machine typed as method goes to the machine field'); ok(/set as your espresso machine/.test(await txt('#toast')), 'toast says where it went');
await add('comandante c40'); P = await prof(); ok(P.grinders.includes('Comandante C40 MK4'), 'grinder typed as method goes to My grinders'); await p.click('#toast button'); await wait(); ok(!(await prof()).grinders.includes('Comandante C40 MK4'), 'and can be undone');
await add('Balance brewer'); await add('balance brewerr'); P = await prof(); ok((P.extra || []).join() === 'Balance brewer', 'unknown method added once: ' + P.extra);
if (await p.isVisible('#pgadd')) await p.click('#pgadd'); await p.fill('#pgs', 'frenchpress'); await p.keyboard.press('Enter'); await wait(300); P = await prof(); ok(P.methods.includes('frenchpress') && !P.grinders.includes('frenchpress'), 'method typed as grinder goes to My methods');
await p.click('#mach .seg .add'); await p.fill('#mchi', 'wilfa uniform'); await p.keyboard.press('Enter'); await wait(300); P = await prof(); ok(P.grinders.includes('Wilfa Uniform') && P.mach === 'Sage Barista Express', 'grinder typed as machine goes to My grinders'); await shot('equip-end'); ok(!(await wide()), 'equipment fits the width');
await p.click('#pm [data-m=aeropress]'); await wait(); ok(!(await prof()).methods.includes('aeropress'), 'tap a method to remove it');
await seed({ brews: [], prof: { methods: [], grinders: [], done: 1, ts: 3 } }); await p.reload(); await wait(); ok(!(await p.$('#pm [data-m]')) && await p.isVisible('#pmi') && await p.isHidden('#pmadd'), 'starts empty with only the search field'); await shot('equip-empty');
await p.fill('#pmi', 'mocca'); await p.keyboard.press('Enter'); await wait(); ok(/Did you mean Moccamaster/.test(await txt('.modal')), 'asks when unsure'); await p.click('.modal [data-a="0"]'); await wait(300); ok((await prof()).extra.join() === 'mocca', 'No adds what you typed');

// championships
await seed(); await p.reload(); await go('championships'); ok(/2027.*Not announced yet/.test(await p.textContent('.list>:first-child')) && !(await p.$('a[href="#champion-2027"]')), '2027 on top, not tappable'); await shot('champs');
const S = await p.evaluate(() => window.T.WAC.filter(w => w.sim).map(w => [w.y, window.T.simCoffees(w.y).map(x => [x.r, x.name, x.why, x.roast])]));
for (const [y, l] of S) { if (process.env.V) console.log(y, l.map(x => x.join(' / ')).join('\n     ')); ok(l.length && new Set(l.map(x => x[0])).size === l.length && l.length <= 5, y + ': ' + l.length + ' similar coffees, different roasters') }
await go('champion-2026'); ok(await p.getAttribute('#wacig', 'href') === 'https://www.instagram.com/derlinroa/', 'winner on Instagram'); await shot('champ'); await p.click('#wacsim'); await wait(); await shot('similar');
ok((await p.$$eval('.simp a .s:not(.why)', a => a.slice(0, 2).map(x => x.textContent).join())) === 'Friedhats,MOTO Coffee', 'roasters you brewed come first'); await p.click('.simp a'); await wait(); ok(/^#coffee-/.test(await hash()) && !(await p.$('.simp')) && !/can’t find/.test(await txt()), 'opens our coffee page'); await p.goBack(); await wait(); ok((await hash()) === '#champion-2026', 'back to the winner');

// release notes
await go('release-notes'); ok((await txt('.rnp h2')).includes(await p.evaluate(() => window.T.APPV())), 'page starts with this release'); await shot('notes'); await go('settings'); ok(await p.isVisible('.list a[href="#release-notes"]'), 'in Settings'); await go('home');
await p.goto('http://app.test/?news#home'); await wait(300); const li = await p.$$('#news li'); ok(li.length >= 2 && li.length <= 4, 'pop-up with 2 to 4 changes'); await shot('news'); await p.click('#newsall'); await wait(); ok((await hash()) === '#release-notes' && !(await p.$('#news')), 'See full list of changes opens the page');
// real conditions, without the test-browser flag
p = await page(); await p.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false })); await go('home'); await wait(400); ok(!(await p.$('#news')), 'first visit: no pop-up');
await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ss.beta', '1'); localStorage.setItem('ss.pops', '{"last":9e15}'); localStorage.setItem('ss.visits', '5') }); await seed(); await p.reload(); await wait(400); ok(await p.$('#news'), 'coming back after an update: pop-up'); await p.click('#newsok'); await p.reload(); await wait(400); ok(!(await p.$('#news')), 'only once');

// back swipe: ours is off on iPhone, on elsewhere
for (const [n, ua, want] of [['iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148', '#log'], ['Android', 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile', '#coffees']]) {
  p = await page({ userAgent: ua, hasTouch: true, isMobile: true }); await p.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true })); await go('coffees'); await go('log');
  await p.evaluate(() => { const f = (t, x) => { const T = new Touch({ identifier: 1, target: document.body, clientX: x, clientY: 300 }); dispatchEvent(new TouchEvent(t, { touches: t === 'touchend' ? [] : [T], changedTouches: [T] })) }; f('touchstart', 5); f('touchend', 200) }); await wait(300); ok((await hash()) === want, n + ': swipe ends on ' + await hash()) }
ok(!errs.length, 'no page errors ' + errs.join(' | '));
await b.close(); process.exit(fail ? 1 : 0);
