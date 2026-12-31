// Matcha: recipe, whisk timer, taste tips, saved brew, and that it stays out of the coffee flows. Run: node tests/mt.mjs (exit code 1 on fail)
import { readFileSync } from 'node:fs';
import { launch } from './lib/browser.mjs';
const b = await launch();
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
await p.clock.install();
const errs = []; p.on('pageerror', e => errs.push(e.message));
const U = new URL('../index.html', import.meta.url).href + '#';
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const w = async ms => { await new Promise(r => setTimeout(r, 60)); await p.clock.runFor(ms || 300) }, txt = s => p.textContent(s || 'main');
const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('mygrind.v1')).brews);
const shot = async n => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }) };
const over = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
await p.goto(U + 'home');
await p.evaluate(() => localStorage.setItem('mygrind.v1', JSON.stringify({ brews: [{ id: 'c1', ts: 1, method: 'v60', coffee: 'Kenya Kii', roaster: 'Friedhats', dose: 15, water: 250, temp: 96 }], gear: [], rs: {}, prof: { methods: ['v60'], grinders: ['Wilfa Svart'], done: 1, ts: 2 } })));
await p.reload(); await w();

await p.goto(U + 'suggestions'); await w();
ok((await p.$$eval('.item.dev', a => a.at(-2).getAttribute('href'))) === '#matcha', 'matcha is last in the recipes list, before More'); await shot('list');
await p.goto(U + 'matcha'); await w(); ok((await p.$$('.item.opt')).length === 3, 'three matcha recipes');

// make one cup through to the result: all steps on one screen, whisk timer on top
async function make(rk) {
  await p.click('#mt-go'); await w(50); ok((await p.$$('#mt-ln li')).length === (rk === 'iced' ? 7 : 5), rk + ': all steps on one screen'); await shot('steps-' + rk); ok(!(await over()), rk + ': steps fit the width');
  const top = () => p.$eval('#mt-ln', e => e.getBoundingClientRect().top), t0 = await top(), on = () => p.$$eval('#mt-ln li', l => l.findIndex(x => x.className === 'on') + 1);
  await p.click('#mt-st'); await w(1000); await shot('whisk-' + rk); ok(await on() === 4 && (await top()) === t0, rk + ': timer runs on the first whisk step, list stays put'); await w(30500); ok(await on() === 5, rk + ': second whisk step starts at 30 s');
  await w(30000); ok(await p.$('#mt-st') && await on() === (rk === 'iced' ? 6 : 0), rk + ': timer ends, next step is marked'); await p.click('#mt-nx'); await w(50) }
await p.goto(U + 'matcha-matcha'); await w();
ok(!/tin/i.test(await txt()), 'no question about the tin at the start'); await shot('setup'); ok(!(await over()), 'setup fits the width');
await p.click('#mt-in'); await p.fill('#mt-in', 'hug'); await w(); await shot('picker'); await p.click('.cbx button:has-text("Ceremonial A")'); await w();
ok(/2 g/.test(await txt()) && /60 ml, 75–80 °C/.test(await txt()), 'classic is 2 g, 60 ml, 75–80 °C');
ok(/Make max 2/.test(await txt()) && (await p.$$eval('.stages button', a => a.map(x => x.textContent.trim()).join())).replace(/[\d\s]/g, '') === 'Setup,Brew,Result', 'max 2 cups text and three tabs');
ok(/What Hug the Tea suggests/.test(await txt('#mt-br')) && /1 g · 50 ml/.test(await txt('#mt-br')), 'brand recipe below ours'); await shot('setup2');
await p.click('#mt-use'); await w(50); ok((await p.$$eval('.ezv', a => a[0].textContent)) === '1 g' && /50 ml, 75–80/.test(await txt()) && !(await p.$('#mt-br')) && /recipe from Hug the Tea/.test(await txt()), 'Use takes the brand recipe and hides its box'); await shot('brand'); await p.click('#mt-or'); await w(50); ok(await p.$('#mt-br'), 'brand box is back with our recipe'); ok(/^60 ml/.test(await p.$$eval('.ezv', a => a[1].textContent)), 'back to our recipe');
await make('matcha'); ok(await p.$('#mt-q'), 'reaches the result'); ok(await p.$eval('#mt-sv', e => e.disabled), 'save waits for an answer');
await p.click('[data-k=earthy]'); ok(/When did you open the tin/.test(await txt()) && await p.$eval('#mt-sv', e => e.disabled), 'earthy asks about the tin');
await p.click('[data-t=old]'); ok(/fresh tin/.test(await txt()) && !(await p.$('.mtbuy')), 'old tin: suggests a fresh tin, no other types');
await p.click('[data-t=new]'); const e1 = await p.textContent('.mtbuy'); ok(/Mori Matcha Kasumi/.test(e1) && !/Hug the Tea/.test(e1), 'fresh tin: suggests other types, not the one used'); await shot('earthy');
await p.click('[data-k=grassy]'); ok((await p.$$('.mtbuy a')).length === 5 && !/open the tin/.test(await txt()), 'grassy: five sweeter types');
await p.click('[data-k=bitter]'); ok(/75 °C/.test(await p.textContent('.eztip')), 'bitter: cooler water'); await p.click('#mt-sv'); await w();
let s = (await saved())[0]; ok(s.method === 'matcha' && s.mat === 'Hug the Tea Ceremonial A (drinking grade)' && s.next.t === 75, 'saved with the next temperature'); ok(/Saved in My Brews/.test(await txt()), 'shows the saved brew'); await shot('saved');

// next cup starts from the change; bitter again walks through 70 °C, less matcha, shorter whisk
await p.goto(U + 'matcha-matcha'); await w(); ok(/75 °C/.test(await txt()) && /Based on your last cup/.test(await txt()), 'next cup starts adjusted');
await p.click('#mt-or'); await w(50); ok(/75–80 °C/.test(await txt()), 'back to the original recipe');
const chain = await p.evaluate(() => { let v = { g: 2, t: 80, wh: 30 }; const o = []; for (let i = 0; i < 5; i++) { v = matNext('matcha', v, 'bitter'); o.push([v.g, v.t, v.wh].join('/')) } return o.join(' ') });
ok(chain === '2/75/30 2/70/30 1.5/70/30 1.5/70/20 1.5/70/20', 'bitter tips in order: ' + chain);

// brands added in 0.25.1
await p.goto(U + 'matcha-matcha'); await w(); await p.click('#mt-in'); await p.fill('#mt-in', 'michi'); await w();
ok((await p.$$eval('.cbx button', a => a.filter(x => /MICHI (Haru|Hiro|Jaku|Kai|Kaze|Mizu|Tomo|Yasu)/.test(x.textContent)).length)) === 8, 'search finds the eight MICHI matchas'); ok(!(await over()), 'MICHI list fits the width');
await p.click('.cbx button:has-text("MICHI Haru")'); await w(); ok(/What MICHI suggests/.test(await txt('#mt-br')) && /2 g · 65 ml · 80 °C/.test(await txt('#mt-br')), 'MICHI recipe below ours');
// the lists are private to the page's script, so read them from the source
const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), list = n => Function('return ' + src.split(`const ${n}=`)[1].split('];')[0] + ']')(), types = list('MATTYPES'), recs = list('MATREC');
const added = ['Chun', 'Matcha Next Door', 'MICHI', 'MOMO', 'Namacha', 'SHIN', 'Unmatched'].map(b => types.filter(x => x.b === b).length).join();
ok(added === '2,3,8,1,2,2,1', 'seven brands, 19 matchas: ' + added);
ok(new Set(types.map(x => (x.b + ' ' + x.n).toLowerCase())).size === types.length && recs.every(r => types.some(x => x.b === r.b && (!r.n || r.n.test(x.n)))), 'no double names, every brand recipe has its matcha');

// own matcha, two cups, iced
await p.goto(U + 'matcha-matchaiced'); await w(); await p.click('#mt-in'); await p.fill('#mt-in', 'Oma <b>Tea'); await w(); await p.click('.cbx .add'); await w(); await p.click('#mt-pl'); ok(/4.5 g/.test(await txt()) && /150 ml/.test(await txt()), 'one and a half cups'); await p.click('#mt-pl');
ok(!(await p.$('#mt-br')), 'no brand box for an own matcha'); ok(/6 g/.test(await txt()) && /200 ml/.test(await txt()), 'two cups double the amounts'); await make('iced'); await p.click('[data-k=good]'); await p.click('#mt-sv'); await w();
ok((await saved())[0].mat === 'Oma <b>Tea' && !(await p.$('main h1 b')), 'own matcha saved and escaped');
await p.click('#bedit'); await p.click('#mtq2 [data-k=thin]'); await p.click('#mtaok'); await w(); s = (await saved())[0]; ok(s.mq === 'thin' && s.next.g === 3.5, 'answer can be changed');

// My Brews and the coffee flows
await p.goto(U + 'my-brews'); await w(); await p.click('.mby [data-by=date]'); await p.click('#mfind'); ok((await p.$$('#bl .item')).length === 3, 'matcha shows in My Brews'); await p.fill('#sq', 'hug the'); await w(); ok((await p.$$('#bl .item')).length === 1, 'search finds the matcha'); await shot('mybrews');
await p.goto(U + 'log'); await w(); ok(/Kenya Kii/.test(await txt()) && !/matcha/i.test(await txt()), 'Log a brew stays coffee only');
await p.goto(U + 'profile'); await w(); ok(!/matcha/i.test(await p.textContent('#pm')), 'My equipment has no matcha');
await p.goto(U + 'coffees'); await w(); ok(!/hug the tea|oma <b>/i.test(await txt()), 'Find coffee has no matcha');
await p.goto(U + 'edit-' + s.id); await w(); ok(await p.$('#bedit'), 'edit address opens the matcha page');
await p.click('#again'); await w(); ok(/Iced matcha latte/.test(await txt()) && /7 g/.test(await txt()), 'Make again keeps cups and applies the change');
await p.goto(U + 'matcha-matcha'); await w(); await p.click('#mt-go'); await p.click('#mt-st'); await p.goto(U + 'home'); await w(70000); ok((await p.evaluate(() => location.hash)) === '#home', 'leaving stops the timer');
ok(!errs.length, 'no page errors ' + errs.join(' | '));
await b.close(); process.exit(fail ? 1 : 0);
