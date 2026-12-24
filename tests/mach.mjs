// 0.21.0: espresso advice per machine: facts per machine, bean-to-cup flow, temperature tips, saving the shot on the machine.
// Run: node tests/mach.mjs   (exit code 1 on any failed check)
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire('/opt/node22/lib/node_modules/'); const { chromium } = require('playwright');
const HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), HOOK = "track('app_open',{...(CO?", b = await chromium.launch({ args: ['--font-render-hinting=none'] }), F = 'http://sweet.test/';
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
async function open(mach, { grinders = ['Niche Zero'], w = 390, brews = [] } = {}) {
  const x = await b.newContext({ viewport: { width: w, height: 844 } }), p = await x.newPage(); p.setDefaultTimeout(4000); p.on('pageerror', e => errs.push(mach + ': ' + e.message));
  await p.route('**/*', r => { const u = r.request().url(); if (u.startsWith(F) && !/\.json/.test(u)) return r.fulfill({ contentType: 'text/html', body: HTML.replace(HOOK, 'window.T={RECIPES,espAdvise,MACHX,MACHDB,GRINDERS,scaleOf,S,machGrinder,setMachine,machList};' + HOOK) }); return r.abort() });
  await p.addInitScript(({ mach, grinders, brews }) => { Object.defineProperty(navigator, 'webdriver', { value: false }); if (localStorage.getItem('t')) return; localStorage.setItem('t', 1); localStorage.setItem('ss.beta', '1'); localStorage.setItem('mygrind.v1', JSON.stringify({ gear: [], rs: {}, prof: { methods: ['espresso', 'v60'], grinders, mach, done: 1, ts: 2 }, brews })) }, { mach, grinders, brews });
  await p.goto(F + '#home'); await p.waitForTimeout(300); return p }
const go = async (p, h) => { await p.evaluate(h => { location.hash = h }, h); await p.waitForTimeout(250) }, txt = (p, s) => p.$eval(s, e => e.textContent.replace(/\s+/g, ' ').trim());
const slide = (p, id, v) => p.$eval('#sl-' + id, (e, v) => { e.value = v; e.dispatchEvent(new Event('input')) }, v), last = p => p.evaluate(() => T.S.brews.slice().sort((a, c) => c.ts - a.ts)[0]);

// the lists fit together
let p = await open('Jura E8', { grinders: ['Jura E8 (built-in)', 'Wilfa Svart'] });
const d = await p.evaluate(() => ({ lost: Object.keys(T.MACHX).filter(k => !T.MACHDB.some(r => r[0] === k)), pos: Object.entries(T.MACHX).filter(([, x]) => x.t?.o && (x.t.b && x.t.b.length !== x.t.o.length || Object.values(x.t.r).some(i => !x.t.o[i]))).map(([k]) => k), dial: T.GRINDERS.filter(g => g.built && g.start).filter(g => { const s = T.scaleOf(g), [a, z] = g.start.espresso.map(s.find); return a < 0 || z <= a }).map(g => g.name),
  mid: ['Sage Barista Express', 'Sage Barista Express Impress', 'Sage Barista Pro', 'Sage Barista Touch Impress', 'Sage Oracle Touch'].map(n => { const g = T.GRINDERS.find(g => g.name === T.machGrinder(n)), s = T.scaleOf(g), [a, z] = g.start.espresso.map(s.find); return s.pos[Math.round((a + z) / 2)].l }).join() }));
ok(await p.evaluate(() => T.S.prof.mach) === 'Jura E8', 'the machine is still there after reopening the app');
ok(!d.lost.length && !d.pos.length && !d.dial.length, 'every machine entry is complete ' + [d.lost, d.pos, d.dial].join(' '));
ok(d.mid === '8,16,15,16,30', 'starting grinds as the maker says: ' + d.mid);
// one change per cup, for every bean-to-cup machine and every answer
const c = await p.evaluate(() => { const bad = []; let n = 0; for (const [mach, , t] of T.MACHDB.filter(r => r[2] === 'super')) { const N = T.MACHX[mach].cup.s.length; for (const grind of ['', '1', '3', '99']) for (let str = 0; str < N; str++) for (const water of [15, 40, 200]) for (let s = -2; s <= 2; s++) for (let f = -2; f <= 2; f++) { n++;
  const b = { method: 'espresso', cup: 1, mach, dose: '', water, str, grind, grinder: T.machGrinder(mach), roast: 'light' }, r = T.espAdvise(b, { flavor: f, strength: s }), ch = ['water', 'str', 'grind'].filter(k => String(r.next[k]) !== String(b[k]));
  if (!s && !f ? !r.good || ch.length : r.good || ch.length > 1 || !r.out[0].why || r.out.length > 2 || /undefined|NaN/.test(JSON.stringify(r)) || r.next.str < 0 || r.next.str >= N) bad.push([mach, grind, str, water, s, f, JSON.stringify(r)].join(' ')) } } return { n, bad } });
ok(!c.bad.length, `${c.n} bean-to-cup tastings: one change each ${c.bad.slice(0, 2).join('\n')}`);

// bean-to-cup from start to saved
await go(p, 'method-espresso'); ok(!/18 g|1:2/.test(await txt(p, '#app')), 'method page: no grams or ratio');
await go(p, 'recipe-espresso'); let t = await txt(p, '#app'); ok(/Strength/.test(t) && /In the cup/.test(t) && !/tamp|basket|Dose in|Shot time/i.test(t), 'bean-to-cup: strength and amount, no tamping or basket');
await p.click('.stages .go'); await p.click('#cdone'); await slide(p, 'flavor', -1); t = await txt(p, '#adv'); ok(/one step finer/.test(t) && /only while it grinds/.test(t) && /coffee temperature to high/.test(t), 'sour: finer while it grinds, then hotter: ' + t);
await p.click('#again2'); await p.waitForTimeout(300); let l = await last(p); ok(l.cup === 1 && l.mach === 'Jura E8' && l.water === 40 && l.dose === '' && l.useNext, 'the cup is saved'); await p.click('.stages [data-p=result]');
await slide(p, 'strength', -1); ok(/8/.test(await txt(p, '.nextbox .now')), 'thin: stronger'); await slide(p, 'strength', 0); await p.click('#tolog'); await p.waitForTimeout(400);
t = await txt(p, '#app'); ok(/Save it on your machine/.test(t) && /at 40 ml/.test(t) && !/undefined|NaN|Ratio/.test(t), 'dialled in: how to save it on the machine');
for (const h of ['my-brews', 'log', 'home']) { await go(p, h); t = await txt(p, '#app'); ok(!/undefined|NaN/.test(t), h + ' shows the cup') }
l = await last(p); await go(p, 'edit-' + l.id); await p.click('.stages [data-p=brew]'); await p.waitForTimeout(150); ok(await txt(p, '#lh-d') === 'Strength' && await p.isHidden('#w-time'), 'edit: strength, no shot time');
await p.click('.stages [data-p=result]'); await slide(p, 'flavor', 1); ok(/coarser/.test(await txt(p, '#adv')), 'edit: bitter says coarser'); await p.click('#sv'); await p.waitForTimeout(400); l = await last(p); ok(l.cup === 1 && l.water === 40, 'edited brew stays a bean-to-cup brew'); ok(/Next time/.test(await txt(p, '#app')), 'and shows the tip');
await go(p, 'log'); await p.click('#lg-new'); await p.waitForTimeout(150); await p.selectOption('#f-m', 'espresso'); await p.click('.stages [data-p=brew]'); ok(await txt(p, '#lh-w') === 'In the cup', 'Log a brew: the same two wheels'); await p.click('.stages [data-p=result]'); await p.click('#sv'); await p.waitForTimeout(400); ok((await last(p)).cup === 1, 'Log a brew saves it'); await go(p, 'home'); await go(p, 'log'); await p.click('#lg-again'); await p.waitForTimeout(300); ok(await p.isVisible('#wh-d') && /On your Jura E8/.test(await txt(p, '#app')), 'Brew again opens it');
await go(p, 'home'); await go(p, 'log'); await p.click('#lg-new'); await p.selectOption('#f-m', 'v60'); await p.click('.stages [data-p=brew]'); ok(await p.isVisible('#w-time') && await txt(p, '#lh-d') === 'Coffee' && await p.isVisible('#lrt'), 'another method keeps its own wheels'); await p.context().close();

// machines with a basket
const setup = async (mach, roast, o) => { const p = await open(mach, o); if (/built-in/.test(o?.grinders)) await p.evaluate(m => T.setMachine(m, T.machList().find(i => i.m === m)), mach); await go(p, 'recipe-espresso'); if (roast) await p.selectOption('#in-ro', roast); await p.waitForTimeout(100); return p };
p = await setup('Lelit Mara X', 'light'); ok(/II \(extra hot\)/.test(await txt(p, '#facts')) && /24 minutes/.test(await p.$eval('#prep', e => e.textContent)), 'Mara X: switch position and heat-up time');
await p.selectOption('#in-ro', 'medium'); await p.click('.stages .go'); await p.click('#ownt'); await slide(p, 'flavor', -1); ok(/Set the temperature switch to II/.test(await txt(p, '#adv')), 'sour on a medium roast: the switch is the second tip'); await p.context().close();
p = await setup('Sage Oracle Jet', '', { grinders: ['Sage Oracle Jet (built-in)'] }); t = await txt(p, '#eswarn') + await p.$eval('#prep', e => e.textContent); ok(/22 g/.test(await txt(p, '#btemp')) && /doses 22 g by itself/.test(t) && !/Tamp flat/.test(t), 'Oracle Jet: 22 g, no tamping'); await p.context().close();
p = await setup('Ninja Luxe Café', '', { grinders: ['Ninja Luxe Café (built-in)'] }); ok(/weighs the coffee/.test(await txt(p, '#eswarn')), 'Ninja: weighs'); await p.context().close();
p = await setup('Sage Barista Express', 'light', { grinders: ['Sage Barista Express (built-in)'] }); ok(/1 step warmer/.test(await txt(p, '#facts')) && /1 CUP/.test(await txt(p, '#facts')) && /Grind 8/.test(await txt(p, '#btemp')), 'Barista Express: grind 8, one step warmer for light');
await p.click('.stages .go'); await p.click('#ownt'); await slide(p, 'flavor', 0); await p.click('#tolog'); await p.waitForTimeout(400); ok(/Press PROGRAMME once.*at 36 g/.test(await txt(p, '.svm')), 'and how to save the shot'); await p.context().close();
p = await setup('De’Longhi La Specialista Arte', 'dark', { grinders: ['De’Longhi La Specialista (built-in)'] }); t = await txt(p, '#facts'); ok(/De’Longhi suggests 5 to 6 for this roast/.test(t) && /MIN/.test(t), 'La Specialista Arte: grind and MIN for dark'); await p.context().close();
p = await setup('Rocket Appartamento'); ok(/15 to 18 minutes/.test(await p.$eval('#prep', e => e.textContent)), 'Appartamento: heat-up time'); await p.context().close();
// 0.21.1: 13 more machines
p = await setup('Meticulous Meticulous', 'dark'); ok(/84 °C, in the profile/.test(await txt(p, '#facts')), 'Meticulous: its own degrees'); await p.click('.stages .go'); await p.click('#ownt'); await slide(p, 'flavor', 0); await p.click('#tolog'); await p.waitForTimeout(400); t = await txt(p, '.svm'); ok(/target weight in your profile to 36 g/.test(t) && !/Check the scale/.test(t), 'and it stops by weight itself'); await p.context().close();
p = await setup('Flair Pro 3'); t = await txt(p, '#facts'); ok(/35–45 s/.test(t) && /From the gauge reaching 6 bar to 32 g/.test(t) && /16 g/.test(await txt(p, '#btemp')), 'Flair Pro 3: 16 g and 35 to 45 s'); await go(p, 'method-espresso'); ok(/16 g in, 32 g out, 35 to 45 s/.test(await txt(p, '#app')), 'also on the method page'); await go(p, 'recipe-ristretto'); ok(/30–40 s/.test(await txt(p, '#facts')), 'the ristretto moves along');
{ const [a, c] = await p.evaluate(() => ['Flair Pro 3', ''].map(mach => T.espAdvise({ method: 'espresso', rk: 'espresso', mach, dose: 16, water: 32, shot: 40, grind: '16', grinder: 'Niche Zero' }, { flavor: 1, strength: 0 }).out[0].k)); ok(a === 'Shorter shot' && c === 'Grind', '40 s is fine on a Flair, slow elsewhere: ' + a + ', ' + c) } await p.context().close();
p = await setup('De’Longhi La Specialista Maestro', 'light', { grinders: ['De’Longhi La Specialista (built-in)'] }); t = await txt(p, '#facts'); ok(/suggests 3 for this roast/.test(t) && /Temperature 5/.test(t), 'La Specialista Maestro: grind 3, temperature 5 for light'); await p.context().close();
p = await setup('My own machine'); ok(/if you can set it/.test(await txt(p, '#facts')) && /20 minutes/.test(await p.$eval('#prep', e => e.textContent)), 'a machine we do not know: the general advice'); await p.context().close();
p = await setup(''); ok(/if you can set it/.test(await txt(p, '#facts')), 'no machine set: the general advice'); await p.context().close();
// everything fits on a narrow phone
p = await open('', { w: 320 }); const wide = [];
for (const [n, built] of await p.evaluate(() => T.MACHDB.map(r => [r[0], r[1]]))) { await p.evaluate(async ([n, built]) => { T.S.rs = {}; await T.setMachine(n, T.machList().find(i => i.m === n)); if (!built) T.S.prof.grinders = ['Niche Zero']; location.hash = 'home' }, [n, built]); await p.waitForTimeout(40); await go(p, 'recipe-espresso');
  const sw = await p.evaluate(() => document.documentElement.scrollWidth), a = await txt(p, '#app'); if (sw > 320 || /undefined|NaN|\{[DYT]\}/.test(a)) wide.push(n + ' ' + sw) }
ok(!wide.length, 'every machine fits at 320 px ' + wide.join(', ')); await p.context().close();
ok(!errs.length, 'no errors ' + errs.join('; ')); await b.close(); process.exit(fail ? 1 : 0);
