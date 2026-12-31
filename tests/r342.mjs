// 0.34.2: a second look at 0.34.0. No made-up times, a coffee brings its own settings, good cups count, two tabs, nothing you filled in gets lost.
import { launch, rate } from './lib/browser.mjs';
import fs from 'fs';
const b = await launch(), U = 'http://sweet.test/', HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), HOOK = 'HID=history.state?.id||0;if(!HID)hNew();';
if (!HTML.includes(HOOK)) throw new Error('hook not found');
let fail = 0; const errs = [], ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ' -> ' + JSON.stringify(x))); if (!c) fail++ };
const prof = { methods: ['v60', 'aeropress', 'espresso'], grinders: ['Comandante C40 MK4'], done: 1, ts: 2 }, D = 864e5, N = Date.now();
const br = (id, days, grind, flavor, o = {}) => ({ id, ts: N - days * D, method: 'v60', rk: 'v60', coffee: 'Kenya Kii', roaster: 'Friedhats', roast: 'light', dose: 15, water: 250, temp: 100, grinder: 'Comandante C40 MK4', grind: String(grind), rated: true, taste: { strength: 0, flavor, finish: 0 }, useNext: false, ...o });
const es = (id, days, grind, shot, flavor, o = {}) => br(id, days, grind, flavor, { method: 'espresso', rk: 'espresso', dose: 18, water: 36, target: 36, shot, temp: '', ...o });
const page = async c => { const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message)); await p.route('**/*', r => r.request().resourceType() !== 'document' ? r.abort() : r.fulfill({ contentType: 'text/html', body: HTML.replace(HOOK, 'window.T={S,advise};' + HOOK) })); return p };
const open = async (hash, brews) => { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await c.addInitScript(d => { if (!localStorage.getItem('mygrind.v1')) localStorage.setItem('mygrind.v1', JSON.stringify(d)) }, { brews, gear: [], rs: {}, prof }); const p = await page(c); await p.goto(U + hash); await wait(p, 500); return p };
const wait = (p, t = 350) => p.waitForTimeout(t), go = async (p, h) => { await p.evaluate(h => { location.hash = h }, h); await wait(p) };
const slide = rate;
const last = p => p.evaluate(() => T.S.brews[0]), act = p => p.evaluate(() => JSON.parse(localStorage.getItem('ss.act') || 'null'));
const brewed = async p => { await p.click('.stages [data-p=brew]'); await p.click('#gdgo'); await p.click('#gnx'); await p.click('#gstart'); for (let i = 0; i < 20 && !await p.$('.gdone'); i++) { await p.click('#gnx'); await wait(p, 60) } };

// 1. Tips
let p = await open('#home', []);
const adv = (now, hist) => p.evaluate(([now, hist]) => { T.S.brews = hist; return T.advise(now, now.taste) }, [now, hist]), why = a => a.out[0].why;
const str = (id, d, dose, s, o = {}) => br(id, d, 23, 0, { dose, taste: { strength: s, flavor: 0, finish: 0 }, ...o });
let a = await adv(br('n', 0, 23, 1), [br('a', 1, 23, 0), br('b', 2, 23, 0)]); ok(a.next.grind === '23' && a.same && !a.good && /just right 2 times/.test(why(a)), 'one off cup after good ones: brew it once more', a);
a = await adv(br('n', 0, 23, 1), [br('c', 1, 23, 1), br('a', 2, 23, 0), br('b', 3, 23, 0)]); ok(+a.next.grind > 23, 'off twice in a row: now it changes', a);
a = await adv(br('n', 0, 25, -1), [br('c', 1, 23, 1), br('a', 2, 23, 0), br('b', 3, 23, 0)]); ok(a.next.grind === '23' && /just right/.test(why(a)), 'and it finds the way back to the good one', a);
a = await adv(str('n', 0, 15, -1), [str('a', 1, 16, 1)]); ok(a.next.dose === 15.5 && /weak at 15 g and strong at 16 g/.test(why(a)), 'weak at 15 g, strong at 16 g: 15.5 g', a);
a = await adv(str('n', 0, 15, -1), [str('a', 1, 15.5, 1)]); ok(a.next.dose === 15 && a.next.water === 245, 'half a gram apart: a little water does the rest', a);
a = await adv(str('n', 0, 15, -1), [str('a', 1, 16.5, 0)]); ok(a.next.dose === 16.5 && /just right/.test(why(a)), 'goes back to the amount that was just right', a);
a = await adv(br('n', 0, 22, -1, { temp: 92 }), [br('a', 1, 20, -1, { temp: 92 }), br('c', 2, 18, -1, { temp: 92 }), br('d', 3, 17, 1, { temp: 92 })]); ok(a.next.grind === '18' && /go back to 18/.test(why(a)), 'sour at 20 and 18, bitter at 17: 18, not 22', a);
a = await adv(br('n', 0, 23, -1, { temp: 96 }), [br('a', 1, 23, -1, { temp: 92 }), br('b', 2, 22, 1, { temp: 92 })]); ok(+a.next.grind === 23, 'bitter in cooler water stays bitter in hotter water: not finer', a);
a = await adv(br('n', 0, 23, -1, { temp: 94 }), [br('x', 3, 22, 1, { temp: 94 }), br('a', 1, 23, 1, { temp: 96 })]); ok(a.next.temp === 95, 'sour at 94 °C, bitter at 96 °C: 95', a);
a = await adv(es('n', 0, 12, 27, 1), [es('a', 1, 12, 27, 0, { sweet: true }), es('b', 2, 12, 28, 0, { sweet: true })]); ok(a.same && a.next.water === 36 && a.next.grind === '12', 'espresso: one off shot after good ones, the same again', a);
a = await adv(es('n', 0, 12, 18, -1), [es('a', 1, 12, 27, 0, { sweet: true }), es('b', 2, 12, 28, 0, { sweet: true })]); ok(!a.same && +a.next.grind < 12, 'but not when it ran fast', a);
await p.context().close();

// 2. Just log it: no made-up time, and the tip is marked
p = await open('#log', [es('e', 1, 14, 18, -1, { useNext: true, next: { dose: 18, water: 36, grind: '12', temp: null } }), br('v', 2, 23, 0, { btime: 200 })]);
await p.click('[data-log="0"]'); await wait(p); let t = await p.textContent('#lgsum');
ok(/18 g in, 36 g out · grind 12 \(our tip, was 14\)/.test(t) && !/18 s/.test(t), 'espresso: the line says what is our tip, no time', t);
await slide(p, 'flavor', -1); await p.click('#sv'); await wait(p); let s = await last(p); ok(s.shot === '' && s.grind === '12' && !/ran fast/.test(JSON.stringify(s.advice)), 'saved without a shot time', s);
await go(p, 'log'); await p.click('[data-log="0"]'); await wait(p); await p.click('#lgtm'); ok(await p.isVisible('#w-time') && await p.isVisible('#tset'), '“add the shot time” opens the wheel');
await p.focus('#w-time .wl'); /* first let the wheel come to rest on its value: on a slow computer that happens after the key and undoes it */ await p.waitForFunction(() => { const l = document.querySelector('#w-time .wl'), on = l.querySelector('.wi.on'); return on && Math.abs(l.scrollTop - on.dataset.k * on.offsetHeight) < 2 && l.scrollTop > 0 }); await wait(p, 200); await p.keyboard.press('ArrowDown'); await p.waitForFunction(() => document.querySelector('#tset').hidden, null, { timeout: 5000 }).catch(() => {}); await wait(p, 500); ok(await p.isHidden('#tset'), 'and the line under it goes away'); await p.click('.stages [data-p=result]'); await p.click('#sv'); await wait(p); s = await last(p); ok(s.shot > 5, 'a time you set is saved', s);
await go(p, 'log'); await p.click('.lgc:has-text("V60") [data-log]'); await wait(p); await p.click('#sv'); await wait(p); ok(!(await last(p)).btime, 'V60: last time’s brew time isn’t copied', (await last(p)).btime);
await go(p, 'recipe-espresso'); await p.click('.stages [data-p=shot]'); await p.click('#ownt'); await wait(p); await slide(p, 'flavor', 0); await p.click('#tolog'); await wait(p); ok((await last(p)).shot === '', 'espresso recipe: no time if you didn’t set one', (await last(p)).shot);
await p.evaluate(() => { location.hash = 'dial-' + T.S.brews[0].id }); await wait(p); ok(await p.isVisible('.dchart') && !/NaN/.test(await p.innerHTML('.dchart')), 'the chart leaves out shots without a time');
await p.context().close();

// 3. A coffee brings its own settings
const two = [br('k', 1, 22, 0), br('z', 2, 28, 1, { coffee: 'Brazil Santos', roast: 'dark', dose: 16, water: 260, temp: 88, useNext: true, next: { dose: 16, water: 260, temp: 88, grind: '30' } })];
p = await open('#log', two); await p.click('#lg-new'); await wait(p); await p.click('#f-coffee'); await wait(p);
ok((await p.$$eval('.cbx:not([hidden]) button b', e => e.slice(0, 2).map(x => x.textContent))).join() === 'Kenya Kii,Brazil Santos', 'tapping the filled field shows your own coffees first');
await p.keyboard.type('Braz'); await wait(p); ok(await p.inputValue('#f-coffee') === 'Braz', 'typing replaces the old name', await p.inputValue('#f-coffee')); await p.click('.cbx:not([hidden]) button:has-text("Brazil Santos")'); await wait(p, 600);
let v = await p.evaluate(() => [document.querySelector('#gv').textContent, document.querySelector('#f-dose').value, document.querySelector('#f-temp').value, document.querySelector('#f-ro').value, document.querySelector('#psrc').textContent, document.querySelector('#ghint').textContent]);
ok(v[0] === '30' && v[1] === '16' && v[2] === '88' && v[3] === 'dark' && /this coffee/.test(v[4]), 'log: grind, coffee, temperature and roast of that coffee', v);
await go(p, 'home'); await go(p, 'recipe-v60'); await p.click('#in-cf'); await wait(p); await p.keyboard.type('Braz'); await wait(p); await p.click('.cbx:not([hidden]) button:has-text("Brazil Santos")'); await wait(p, 600);
v = await p.evaluate(() => [document.querySelector('#in-d').value, document.querySelector('#in-ro').value, document.querySelector('#gt b').textContent, document.querySelector('#fa').textContent, document.querySelector('#fb').textContent]);
ok(v[0] === '16' && v[1] === 'dark' && v[2] === '30' && /88/.test(v[3]) && /Brazil/.test(v[4]), 'recipe: the same', v);
await p.click('#in-cf'); await p.keyboard.press('Escape'); await p.click('h1'); await wait(p); ok(await p.inputValue('#in-cf') === 'Brazil Santos', 'leaving the field keeps the coffee');

// 4. A brew you didn't rate, and then you start another
await brewed(p); await go(p, 'recipe-aeropress'); await p.click('.stages [data-p=brew]'); await p.click('#gdgo'); await p.click('#gnx'); await p.click('#gstart'); await wait(p); s = await last(p);
ok(s.method === 'v60' && s.coffee === 'Brazil Santos' && s.rated === false && s.dose === 16 && /My Brews, not rated yet/.test(await p.textContent('#toast')) && (await act(p)).key === 'aeropress', 'the first one is in My Brews, not rated', s);
await go(p, 'brew-' + s.id); ok(/Not rated/i.test(await p.textContent('#app')), 'and opens as not rated'); await p.context().close();

// 5. What you fill in survives a reload
p = await open('#log', two); await p.click('[data-log="0"]'); await wait(p); await p.focus('#sl-flavor button'); await slide(p, 'flavor', 2); await p.click('#addn'); await p.fill('#f-notes', 'new filter'); await p.reload(); await wait(p, 700);
ok(await p.isVisible('#sl-flavor') && await p.getAttribute('#sl-flavor [aria-pressed=true]', 'data-v') === '2' && await p.inputValue('#f-notes') === 'new filter' && await p.isVisible('#adv .nextbox'), 'Log a brew: taste, note and tip are back');
await go(p, 'home'); ok(/isn’t saved yet/.test(await p.textContent('#act')), 'another page: a line that leads back'); await go(p, 'log'); ok(await p.isVisible('#act') && await p.isVisible('#lg-new'), 'also on the start of Log a brew');
await p.click('#actgo'); await wait(p); ok(await p.isVisible('#sl-flavor') && await p.isHidden('#act'), 'Finish it opens it'); await p.click('#sv'); await wait(p); s = await last(p); ok(s.taste.flavor === 2 && s.notes === 'new filter' && !await act(p), 'saved once, and the line is gone', s);
await go(p, 'log'); await p.click('#lg-new'); await wait(p); await go(p, 'home'); ok(await p.isHidden('#act'), 'only looking leaves no line');
await go(p, 'recipe-espresso'); await p.click('.stages [data-p=shot]'); await p.click('#go'); await wait(p, 1200); await p.click('#go'); await wait(p, 900); await slide(p, 'flavor', 1); await p.reload(); await wait(p, 700);
ok(await p.isVisible('#sl-flavor') && await p.getAttribute('#sl-flavor [aria-pressed=true]', 'data-v') === '1', 'espresso: the shot and its taste are back'); await p.click('#tolog'); await wait(p); s = await last(p); ok(s.method === 'espresso' && s.timed && s.shot >= 1 && !await act(p), 'and it saves with its time', s);
await p.context().close();

// 6. Two tabs
p = await open('#my-brews', two); const q = await page(p.context()); await q.goto(U + '#my-brews'); await wait(q, 500);
for (const x of [p, q]) { await go(x, 'log'); await x.click('[data-log="0"]'); await wait(x); await x.click('#sv'); await wait(x) }
const ids = x => x.evaluate(() => T.S.brews.length); ok(await ids(p) === 4 && await ids(q) === 4 && await p.evaluate(() => JSON.parse(localStorage.getItem('mygrind.v1')).brews.length) === 4, 'both brews are there, in both tabs', [await ids(p), await ids(q)]);
await go(p, 'brew-z'); await p.click('#del'); await wait(p); await p.click('.modal [data-a="1"]'); await wait(p);
ok(await ids(p) === 3 && await ids(q) === 3, 'a deleted brew goes in both', [await ids(p), await ids(q)]); await p.click('#tb'); await wait(p); ok(await ids(p) === 4 && await ids(q) === 4, 'and Undo brings it back in both', [await ids(p), await ids(q)]);
ok(!errs.length, 'no page errors', errs); await b.close(); process.exit(fail ? 1 : 0);
