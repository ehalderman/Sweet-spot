// 0.34.0: tips that look at all your brews of a coffee, a brew that survives a reload, Just log it, taste in the list by date.
import { launch } from './lib/browser.mjs';
import fs from 'fs';
const b = await launch(), U = 'http://sweet.test/';/* not file://, where the test browser sometimes forgets storage on a reload */
const HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), HOOK = 'HID=history.state?.id||0;if(!HID)hNew();';
if (!HTML.includes(HOOK)) throw new Error('hook not found');/* gives the tests advise() and the saved brews */
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
const prof = { methods: ['v60', 'espresso'], grinders: ['Comandante C40 MK4'], done: 1, ts: 2 }, D = 864e5, N = Date.now();
const br = (id, days, grind, flavor, o = {}) => ({ id, ts: N - days * D, method: 'v60', rk: 'v60', coffee: 'Kenya Kii', roaster: 'Friedhats', roast: 'light', dose: 15, water: 250, temp: 100, grinder: 'Comandante C40 MK4', grind: String(grind), rated: true, taste: { strength: 0, flavor, finish: 0 }, useNext: false, ...o });
const open = async (hash, brews, ctx) => { const c = ctx || await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.setDefaultTimeout(10000); p.on('pageerror', e => errs.push(e.message)); await p.route('**/*', r => r.request().resourceType() !== 'document' ? r.abort() : r.fulfill({ contentType: 'text/html', body: HTML.replace(HOOK, 'window.T={S,advise};' + HOOK) })); if (!ctx) await p.addInitScript(d => { if (!localStorage.getItem('mygrind.v1')) localStorage.setItem('mygrind.v1', JSON.stringify(d)) }, { brews, gear: [], rs: {}, prof }); await p.goto(U + hash); await p.waitForTimeout(400); return p };

// 1. Tips
const p = await open('#home', []);
const adv = (now, hist) => p.evaluate(([now, hist]) => { T.S.brews = hist; return T.advise(now, now.taste) }, [now, hist]);
let a = await adv(br('n', 0, 24, -1), []); const step = 24 - +a.next.grind;
ok(step > 0 && !a.out[0].lr, 'no earlier brews: the usual step finer');
a = await adv(br('n', 0, 26, -1), [br('x', 1, 20, 1)]); ok(a.next.grind === '23' && /sour at 26 clicks and bitter at 20 clicks/.test(a.out[0].why), 'sour at 26, bitter at 20: try 23');
a = await adv(br('n', 0, 20, 1), [br('x', 1, 26, -1)]); ok(a.next.grind === '23' && /bitter at 20 clicks and sour at 26 clicks/.test(a.out[0].why), 'the other way around gives 23 too');
a = await adv(br('n', 0, 26, -1), [br('y', 1, 23, 0), br('x', 2, 20, 1)]); ok(a.next.grind === '23' && /just right/.test(a.out[0].why), 'goes back to the setting that was just right');
a = await adv(br('n', 0, 23, -1), [br('x', 1, 22, 1)]); ok(a.next.grind === '23' && a.next.water > 250 && a.out[0].k === 'More water' && !a.out.some(o => o.k === 'Grind'), 'nothing left in between: keeps the grind, changes the water');
a = await adv(br('n', 0, 23, -1, { temp: 95 }), [br('x', 1, 22, 1, { temp: 95 })]); ok(a.next.grind === '23' && a.next.temp > 95 && a.next.water === 250, 'nothing left in between, water not hot enough yet: hotter, and only that');
a = await adv(br('n', 0, 26, -1), [br('x', 1, 24, -1)]); ok(+a.next.grind < 24 && /still sour/.test(a.out[0].why), 'already tried 24 and still sour: goes past it');
for (const [o, m] of [[{ coffee: 'Other' }, 'another coffee'], [{ grinder: 'Wilfa Svart' }, 'another grinder'], [{ ts: N - 90 * D }, 'a brew of three months ago'], [{ water: 200 }, 'another ratio'], [{ rated: false }, 'an unrated brew']]) { a = await adv(br('n', 0, 26, -1), [br('x', 1, 20, 1, o)]); ok(!a.out[0].lr, m + ' does not count') }
const es = (id, days, grind, shot, flavor, o = {}) => br(id, days, grind, flavor, { method: 'espresso', rk: 'espresso', dose: 18, water: 36, target: 36, shot, temp: '', ...o });
a = await adv(es('n', 0, 14, 18, -1), [es('x', 1, 10, 40, 1)]); ok(a.next.grind === '12' && a.next.water === 36 && /ran fast at 14 clicks and slow at 10/.test(a.out[0].why), 'espresso: fast at 14, slow at 10, try 12');
a = await adv(es('n', 0, 11, 18, -1), [es('x', 1, 10, 40, 1)]); ok(a.next.grind === '11' && a.next.dose === 18.5, 'espresso: no setting in between, half a gram more coffee');
a = await adv(es('n', 0, 11, 27, -1), [es('x', 1, 11, 28, 1, { water: 40, target: 40 })]); ok(a.next.water === 38 && a.next.grind === '11', 'espresso: sour at 36 g and bitter at 40 g, stop at 38');
await p.close();

// 2. My Brews
const q = await open('#my-brews', [br('n', 0, 26, -1, { useNext: true, next: { dose: 15, water: 250, temp: 100, grind: '23' }, advice: [{ k: 'Grind', x: 'x', why: 'It was sour at 26.', lr: 1 }] }), br('y', 2, 20, 0)]);
await q.click('[data-by=date]'); ok((await q.$$eval('.tst', e => e.map(x => x.textContent))).join() === 'A bit sour,Just right', 'by date: how each brew tasted');
await q.goto(U + '#mine-n'); await q.waitForTimeout(300); ok(/It was sour at 26/.test(await q.textContent('.today')) && await q.$('.mtab .jr'), 'coffee page says why, and Just right is green');

// 3. Just log it: one tap to the taste, one to save
await q.goto(U + '#log'); await q.waitForTimeout(300); await q.click('[data-log="0"]'); await q.waitForTimeout(500);if (errs.length) console.log(errs);
ok(await q.isVisible('#sl-flavor') && /Kenya Kii · V60[\s\S]*15 g \/ 250 g · 100 °C · grind 23/.test(await q.textContent('#lgsum')), 'Just log it opens the taste, with the amounts above it');
await q.click('#lgch'); await q.waitForTimeout(200); ok(await q.isVisible('#w-dose'), 'Change goes to the amounts'); await q.click('.stages [data-p=result]');
await q.click('#sv'); await q.waitForTimeout(400); const sv = await q.evaluate(() => T.S.brews[0]);
ok(sv.grind === '23' && sv.coffee === 'Kenya Kii' && sv.dose === 15 && sv.rk === 'v60' && sv.rated, 'saved with those amounts');

// 4. A running brew survives a reload, and leaving the page
const ctx = q.context(); await q.goto(U + '#recipe-v60'); await q.waitForTimeout(400); ok(await q.isHidden('#act'), 'no line while nothing is going on');
await q.click('.stages [data-p=brew]'); await q.click('#gdgo'); await q.click('#gnx'); await q.click('#gstart'); await q.waitForTimeout(300);
await q.evaluate(() => { const o = JSON.parse(localStorage.getItem('ss.act')); o.at -= 60000; localStorage.setItem('ss.act', JSON.stringify(o)) });
await q.reload(); await q.waitForTimeout(700); ok(/^1:0\d$/.test(await q.textContent('#clk')), 'reload: the clock goes on');
await q.evaluate(() => location.hash = 'home'); await q.waitForTimeout(400); ok(/Standard V60 is still brewing 1:0\d/.test(await q.textContent('#act')), 'another page: a line with the clock');
await q.click('#actgo'); await q.waitForTimeout(500); ok(/^1:0\d$/.test(await q.textContent('#clk')) && await q.isHidden('#act'), 'Go back opens the timer');
for (let i = 0; i < 20 && !await q.$('#gtt'); i++) { await q.click('#gnx'); await q.waitForTimeout(60) }
await q.evaluate(() => location.hash = 'suggestions'); await q.waitForTimeout(300); ok(/How was your Standard V60/.test(await q.textContent('#act')), 'brewed but not rated: asks how it was');
await q.evaluate(() => location.hash = 'recipe-v60'); await q.waitForTimeout(400); ok(await q.isVisible('#p-setup'), 'opening the recipe yourself starts at Setup');
await q.goBack(); await q.waitForTimeout(300); await q.click('#actgo'); await q.waitForTimeout(400);
await q.evaluate(() => { const e = document.querySelector('#sl-flavor'); e.value = 1; e.dispatchEvent(new Event('input')) }); await q.reload(); await q.waitForTimeout(600);
ok(await q.isVisible('#sl-flavor') && await q.inputValue('#sl-flavor') === '1' && await q.isVisible('#adv .nextbox'), 'reload on the taste: the answer and the tip are still there');
await q.click('#tolog'); await q.waitForTimeout(400); const s2 = await q.evaluate(() => [T.S.brews[0].btime, T.S.brews[0].taste.flavor, localStorage.getItem('ss.act')]);
ok(s2[0] >= 60 && s2[0] < 90 && s2[1] === 1 && s2[2] === null, 'saved with the brew time, and the line is gone');

// 5. Beginner's guide: goes on at the step you would be at
await q.goto(U + '#easy-v60'); await q.waitForTimeout(300); await q.click('#ez-go'); for (let i = 0; i < 4 && !await q.$('#ez-st'); i++) await q.click('#ez-nx'); await q.click('#ez-st'); await q.waitForTimeout(200);
const n0 = await q.textContent('.gtop'); const left = await q.evaluate(() => { const o = JSON.parse(localStorage.getItem('ss.act')); const l = (o.endAt - Date.now()) / 1000; o.endAt -= (l + 5) * 1000; localStorage.setItem('ss.act', JSON.stringify(o)); return l });
await q.reload(); await q.waitForTimeout(500); ok(left > 0 && await q.textContent('.gtop') !== n0, 'beginner’s guide: after a reload it is at the next step');
await q.evaluate(() => { const o = JSON.parse(localStorage.getItem('ss.act')); o.endAt -= 3600e3; localStorage.setItem('ss.act', JSON.stringify(o)) }); await q.reload(); await q.waitForTimeout(500);
ok(await q.isVisible('.ezf'), 'and at “How was it?” when the time is over'); await q.click('[data-k=weak]'); await q.reload(); await q.waitForTimeout(400); ok(await q.isEnabled('#ez-sv'), 'the answer stays');
await q.evaluate(() => location.hash = 'home'); await q.waitForTimeout(300); await q.click('#actx'); ok(await q.isHidden('#act') && await q.evaluate(() => !localStorage.getItem('ss.act')), '× forgets it');
await q.click('#tb'); ok(await q.isVisible('#act'), 'Undo brings it back');
await q.evaluate(() => { const o = JSON.parse(localStorage.getItem('ss.act')); o.ts -= 4 * 36e5; localStorage.setItem('ss.act', JSON.stringify(o)) }); await q.reload(); await q.waitForTimeout(400); ok(await q.isHidden('#act'), 'after three hours it goes away by itself');

// 6. Screen readers
await q.goto(U + '#recipe-v60'); await q.waitForTimeout(400);
ok((await q.$$eval('#p-setup .wl', e => e.map(x => x.getAttribute('aria-label') + ' ' + x.getAttribute('aria-valuetext')))).join() === 'Coffee 15 g,Water 250 g', 'wheels say what they are');
ok(await q.getAttribute('#in-cf', 'aria-expanded') === 'false' && !!await q.$('#' + await q.getAttribute('#in-cf', 'aria-controls')), 'search fields say if their list is open');
ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : '')); await b.close(); process.exit(fail ? 1 : 0);
