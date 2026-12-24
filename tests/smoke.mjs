// Smoke test for the main flows (replaces the old d, g, r, t, s, mg and pu scripts, 20 Dec 2026).
// Run: node tests/smoke.mjs   (exit code 1 on any failed check)
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const b = await chromium.launch({ args: ['--font-render-hinting=none'] });
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
const U = new URL('../index.html', import.meta.url).href + '#';
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const seed = d => p.evaluate(d => { localStorage.clear(); localStorage.setItem('mygrind.v1', JSON.stringify(d)) }, d);
const prof = { methods: ['v60', 'aeropress', 'espresso'], grinders: ['Wilfa Svart'], done: 1, ts: 2 };

await p.goto(U + 'home'); await seed({ brews: [], gear: [], rs: {}, prof }); await p.reload(); await p.waitForTimeout(300);

// 1. Recipes list uses the current words
await p.goto(U + 'suggestions'); await p.waitForTimeout(250);
ok(/Recipe suggestions/.test(await p.textContent("main")) && !/Suggested recipes|Brew suggestions/.test(await p.textContent("body")), "Recipes page title is \"Recipe suggestions\"");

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
ok(/^Save to My Brews/.test(await p.textContent('#tolog')) && !(await p.$('#savehint')), 'Save button says "Save to My Brews", no subtext');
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
ok((await p.$$eval('.home .hb', a => a.map(x => x.getAttribute('href')))).join() === '#log,#suggestions,#my-brews' && !/What are/.test(await p.textContent('main')), 'home: Log a brew, Recipe suggestions, My Brews');
await p.goto(U + 'recipe-aeropress'); await p.waitForTimeout(300);
ok(/Standard AeroPress/.test(await p.textContent('#rtitle')), 'recipe title is "Standard AeroPress"');
ok(await p.evaluate(() => { const l = document.querySelector('header.top .logo'), v = l.querySelector('svg').getBoundingClientRect(); return l.innerText.trim() === 'Cupgrade' && v.width > 20 && v.height > 15 }), 'cup logo shows next to Cupgrade on inner pages');
await p.click('#gt'); await p.waitForTimeout(300);
ok(await p.evaluate(() => getComputedStyle(document.querySelector('.pm.dot')).borderRadius) === '0px', 'grinder start range is a band, not circles');
await p.goto(U + 'log'); await p.waitForTimeout(300);
ok(!!(await p.$('#lg-again')) && !!(await p.$('#lg-new')), 'Log a brew starts with Brew again or Set up a new brew');
await p.click('#lg-new'); await p.waitForTimeout(300);
ok((await p.$$eval('.stages button', a => a.map(x => x.dataset.p))).join() === 'setup,brew,result', 'Log a brew tabs: Setup, Brew, Result');

// 9. Tweaks of 21 Dec, batch 2 (0.12.0)
ok(/^Log a brew$/.test((await p.textContent('h1')).trim()) && await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('h1')).fontSize)) >= 30, 'Log a brew title is big like other pages');
ok((await p.$$eval('#fm [data-p=setup] .rg', a => a.map(x => x.textContent.trim().match(/^(Method|Coffee|Roast|Grinder)/)?.[1]))).join() === 'Method,Coffee,Roast,Grinder', 'Log a brew setup order: method, coffee, roast, grinder');
ok(await p.$eval('#f-m', s => s.tagName === 'SELECT' && [...s.options].some(o => o.value === '__add') && ![...s.options].some(o => o.value === 'other')), 'method is a dropdown with "+ Add", no "Other"');
ok(!(await p.$('[data-p=setup] .lgw')) && !!(await p.$('[data-p=brew] .lgw')) && !!(await p.$('[data-p=setup] #gauge')), 'wheels on the Brew tab, grind setting stays in Setup');
const pickM = async k => { await p.click('.stages [data-p=setup]'); await p.selectOption('#f-m', k); await p.click('.stages [data-p=brew]'); await p.waitForTimeout(200) };
await pickM('espresso');
ok((await p.$$eval('.lgw .lb', a => a.filter(x => x.offsetParent).map(x => x.textContent))).join() === 'Dose in,Yield out,Ratio,Shot time', 'espresso wheels: dose in, yield out, shot time');
await pickM('v60');
ok((await p.$$eval('.lgw .lb', a => a.filter(x => x.offsetParent).map(x => x.textContent))).join() === 'Coffee,Water,Ratio,Brew time,Temp', 'filter wheels: coffee, water, brew time, temp');
await pickM('aeropress');
ok((await p.$$eval('.lgw .lb', a => a.filter(x => x.offsetParent).map(x => x.textContent))).join() === 'Coffee,Water,Ratio,Temp', 'AeroPress has no brew time wheel');
await pickM('moccamaster'); await p.waitForTimeout(200); await p.click('.stages [data-p=result]'); await p.click('#sv'); await p.waitForTimeout(400);
ok(await p.evaluate(() => JSON.parse(localStorage.getItem('mygrind.v1')).prof.methods.includes('moccamaster')), 'logging a brew adds its method to My methods');
await p.goto(U + 'home'); await p.waitForTimeout(200);
ok(await p.$$eval('.home .hb .tp', a => a.every(x => !x.textContent.trim())) && /Log a/.test(await p.textContent('#hb-log')), 'nothing above the home titles, first is Log a brew');
await p.goto(U + 'my-brews'); await p.waitForTimeout(250);
ok(await p.evaluate(() => getComputedStyle(document.querySelector('.sbar .search')).borderRightWidth) === '2px', 'search bar keeps its right line');
await p.goto(U + 'coffees'); await p.waitForTimeout(300); await p.click('#fq-f'); await p.waitForTimeout(200);
ok(await p.evaluate(() => { const f = document.querySelector('.fsb'); return getComputedStyle(f).overflowY === 'auto' && f.getBoundingClientRect().bottom <= innerHeight }), 'filter sheet scrolls inside the screen');
await p.click('#fs-go'); await p.evaluate(() => document.querySelector('#app').scrollTop = 3000); await p.waitForTimeout(200);
ok(await p.evaluate(() => document.querySelector('#fq').getBoundingClientRect().top > 0), 'Find coffee search bar stays on top while scrolling');
await p.goto(U + 'roaster-Screaming%20Beans'); await p.waitForTimeout(300);
ok((await p.$$eval('h2.rsec', a => a.map(x => x.firstChild.textContent.trim()))).join() === 'Cafes,Coffees' && !(await p.$('.rlk')) && !!(await p.$('.rby a[data-lk=ig]')), 'roaster page: links after the city, sections Cafes and Coffees');
await p.goto(U + 'profile'); await p.waitForTimeout(250);
await p.click('#mchi'); await p.fill('#mchi', 'barista pro'); await p.waitForTimeout(150);
ok(/Sage Barista Pro \(built-in grinder\)/.test(await p.textContent('#mach .cbx')), 'machine search shows "(built-in grinder)"');
await p.click('#mach .cbx [data-k="0"]'); await p.waitForTimeout(300);
ok(await p.evaluate(() => { const pr = JSON.parse(localStorage.getItem('mygrind.v1')).prof; return pr.mach === 'Sage Barista Pro' && pr.grinders.includes('Sage Barista Pro (built-in)') && pr.grinders.includes('Wilfa Svart') }), 'picking a machine with a grinder adds its grinder, keeps the others');
await p.fill('#mchi', 'flair 58'); await p.waitForTimeout(150); await p.click('#mach .cbx [data-k="0"]'); await p.waitForTimeout(300);
ok(await p.evaluate(() => { const pr = JSON.parse(localStorage.getItem('mygrind.v1')).prof; return pr.mach === 'Flair 58' && !pr.grinders.some(g => / \(built-in\)$/.test(g)) }), 'a machine without a grinder removes the built-in one');

// 10. Tweaks of 21-22 Dec, batch 3 (0.13.0)
await p.goto(U + 'coffees'); await p.waitForTimeout(300);
ok(await p.$$eval('#fcl a.fci', a => a.length) <= 40 && !!(await p.$('#fcmore')), 'Find coffee draws 40 rows first');
await p.evaluate(() => document.querySelector('#app').scrollTop = 4000); await p.waitForTimeout(400);
ok(await p.$$eval('#fcl a.fci', a => a.length) > 40, 'more rows load while scrolling');
const y0 = await p.evaluate(() => document.querySelector('#app').scrollTop);
await p.evaluate(() => document.querySelectorAll('#fcl a.fci')[45].click()); await p.waitForTimeout(300);
ok(/Espresso machine,V60,AeroPress,Moccamaster/.test((await p.$$eval('#cb-m button', a => a.map(x => x.textContent))).join()), 'Brew this coffee offers espresso machine, V60, AeroPress, Moccamaster');
await p.goBack(); await p.waitForTimeout(400);
ok(Math.abs(await p.evaluate(() => document.querySelector('#app').scrollTop) - y0) < 60, 'back from a coffee returns to the same spot in the list');
await p.fill('#fq', 'ethiopia'); await p.waitForTimeout(300);
ok(await p.$$eval('#fcl a.fci', a => a.length) > 0 && await p.$$eval('#fcl a.fci', a => a.length) <= 40, 'search results also load 40 at a time');

ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
await b.close(); process.exit(fail ? 1 : 0);
