// Smoke test for the main flows (replaces the old d, g, r, t, s, mg and pu scripts, 20 Dec 2026).
// Run: node tests/smoke.mjs   (exit code 1 on any failed check)
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
const U = new URL('../index.html', import.meta.url).href + '#';
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const seed = d => p.evaluate(d => { localStorage.clear(); localStorage.setItem('mygrind.v1', JSON.stringify(d)) }, d);
const prof = { methods: ['v60', 'aeropress', 'espresso'], grinders: ['Wilfa Svart'], done: 1, ts: 2 };

await p.goto(U + 'home'); await seed({ brews: [], gear: [], rs: {}, prof }); await p.reload(); await p.waitForTimeout(300);

// 1. Recipes list uses the current words
await p.goto(U + 'suggestions'); await p.waitForTimeout(250);
ok(/Suggested recipes/.test(await p.textContent('main')) && !/Brew suggestions/.test(await p.textContent('body')), 'Recipes page title is "Suggested recipes"');

// 2. Every grinder has a readable start range (was g.mjs)
await p.goto(U + 'log'); await p.waitForTimeout(250);
await p.click('.stages [data-p=setup]'); await p.waitForTimeout(150);
const bad = await p.evaluate(() => { const o = [], sel = document.querySelector('#f-grinder'); for (const opt of sel.options) { if (!opt.value || opt.value === '__add') continue; sel.value = opt.value; sel.dispatchEvent(new Event('change')); const h = document.querySelector('#gauge')?.textContent || ''; if (/to\s*\.|: to|undefined|NaN/.test(h)) o.push(opt.value) } return o });
ok(!bad.length, 'grinder ranges readable' + (bad.length ? ': ' + bad.join(', ') : ''));

// 3. Grind dial moves with Finer (was d.mjs)
await p.selectOption('#f-grinder', 'Wilfa Svart'); await p.waitForTimeout(200);
const g0 = await p.textContent('#gauge'); await p.click('.gread button[aria-label=Finer]').catch(() => {}); await p.waitForTimeout(400);
ok(g0 !== await p.textContent('#gauge'), 'grind dial responds to Finer');

// 4. Filter Result tab: one Save button, no checkbox, no "Add a note first" (review items 4)
await p.goto(U + 'recipe-v60'); await p.waitForTimeout(300); await p.click('.stages [data-p=result]'); await p.waitForTimeout(150);
ok(!(await p.$('#usenext')) && !(await p.$('#todraft')), 'Result tab has no checkbox and no note link');
await p.evaluate(() => { const e = document.querySelector('#sl-flavor'); e.value = -1; e.dispatchEvent(new Event('input')) }); await p.waitForTimeout(150);
ok(/next time starts with these changes/i.test(await p.textContent('#savehint')), 'save hint explains the changes');
await p.click('#tolog'); await p.waitForTimeout(500);
const sv = await p.evaluate(() => JSON.parse(localStorage.getItem('mygrind.v1')).brews[0]);
ok(sv && sv.rated && sv.useNext && sv.next, 'Save brew stores the suggested changes');

// 5. Brew details show the saved next values and no checkbox (items 3, 5)
await p.goto(U + 'home'); await seed({ brews: [{ id: 'b1', ts: Date.now(), method: 'v60', dose: 15, water: 250, temp: 96, grinder: 'Wilfa Svart', grind: '20', rated: true, taste: { strength: -1, flavor: 0, finish: 0 }, next: { dose: 15.5, water: 250, grind: '20' }, useNext: true }], gear: [], rs: {}, prof }); await p.reload(); await p.goto(U + 'brew-b1'); await p.waitForTimeout(300);
const det = await p.textContent('main');
ok(/15\.5 g/.test(det) && !(await p.$('#usenext')), 'brew details show saved next value (15.5 g), no checkbox');

// 6. Espresso guide address goes to the recipe instead of crashing (item 6)
for (const k of ['espresso', 'ristretto', 'lungo']) { await p.goto(U + 'easy-' + k); await p.waitForTimeout(250); ok((await p.evaluate(() => location.hash)) === '#recipe-' + k, '#easy-' + k + ' opens the recipe') }

// 7. Version number in Profile (item 10)
await p.goto(U + 'profile'); await p.waitForTimeout(250);
ok(/beta \d+\.\d+\.\d+/.test(await p.textContent('#appv')), 'Profile shows the version');

// 8. Tweaks of 21 Dec (0.11.0)
await p.goto(U + 'home'); await seed({ brews: [{ id: 'b2', ts: Date.now(), method: 'aeropress', coffee: 'Kenya Kii', roaster: 'Friedhats', dose: 13, water: 235, temp: 96, grinder: 'Wilfa Svart', grind: '20' }], gear: [], rs: {}, prof }); await p.reload(); await p.waitForTimeout(300);
ok((await p.$$eval('.home .hb', a => a.map(x => x.getAttribute('href')))).join() === '#log,#suggestions,#my-brews' && !/What are/.test(await p.textContent('main')), 'home: Add a brew, Recipe suggestions, My Brews');
await p.goto(U + 'recipe-aeropress'); await p.waitForTimeout(300);
ok(/Standard AeroPress/.test(await p.textContent('#rtitle')), 'recipe title is "Standard AeroPress"');
ok(await p.evaluate(() => getComputedStyle(document.querySelector('header.top .logo'), '::after').width) !== '0px', 'bean logo shows next to Sweet Spot on inner pages');
await p.click('#gt'); await p.waitForTimeout(300);
ok(await p.evaluate(() => getComputedStyle(document.querySelector('.pm.dot')).borderRadius) === '0px', 'grinder start range is a band, not circles');
await p.goto(U + 'log'); await p.waitForTimeout(300);
ok(!!(await p.$('#lg-again')) && !!(await p.$('#lg-new')), 'Add a brew starts with Brew again or Set up a new brew');
await p.click('#lg-new'); await p.waitForTimeout(300);
ok((await p.$$eval('.stages button', a => a.map(x => x.dataset.p))).join() === 'coffee,setup,result', 'Add a brew tabs: Coffee, Setup, Result');

ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
await b.close(); process.exit(fail ? 1 : 0);
