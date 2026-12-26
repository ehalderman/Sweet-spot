// 0.24.1: whole grams in the beginner's guides, a chosen machine is black in My equipment.
// Run: node tests/r241.mjs   (exit code 1 on any failed check)
import { launch } from './lib/browser.mjs';
import fs from 'fs';
const HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), b = await launch(), F = 'http://sweet.test/';
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
async function open(hash, easy = {}, prof = {}) {
  const x = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await x.newPage(); p.setDefaultTimeout(4000); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => { const u = r.request().url(); return u.startsWith(F) && !/\.json/.test(u) ? r.fulfill({ contentType: 'text/html', body: HTML }) : r.abort() });
  await p.addInitScript(([easy, prof]) => { localStorage.setItem('ss.beta', '1'); localStorage.setItem('ss.easy', JSON.stringify(easy)); localStorage.setItem('mygrind.v1', JSON.stringify({ gear: [], rs: {}, brews: [], prof: { done: 1, ts: 1, grinders: ['Niche Zero'], methods: ['v60', 'espresso', 'moccamaster'], ...prof } })) }, [easy, prof]);
  await p.goto(F + '#' + hash); await p.waitForTimeout(300); return p }
const dose = p => p.$eval('.ezv', e => e.textContent), adj = p => p.$eval('#ez', e => (e.innerText.match(/the recipe uses [^)]*/) || [''])[0]);

for (const [name, s] of [['14 g / 255 g', { dose: 14, water: 255 }], ['11 g / 200 g', { dose: 11, water: 200 }]]) {
  const p = await open('easy-aeropress', { aeropress: s }); ok(await dose(p) === '13 g' && !await adj(p), `AeroPress saved with the old ${name}: ` + await dose(p)); await p.context().close() }
let p = await open('easy-aeropress', { aeropress: { dose: 12, water: 235 } }); ok(await dose(p) === '12 g' && await adj(p) === 'the recipe uses 13 g', 'a real change is still named: ' + await adj(p));
await p.click('#ez-orig'); ok(await dose(p) === '13 g' && !await adj(p), 'back to the original'); await p.context().close();
for (const k of ['frenchpress', 'moccamaster']) {
  p = await open('easy-' + k, { [k]: { dose: 27.5, water: 500 } }); const seen = [await dose(p)]; await p.click('#ez-m'); seen.push(await dose(p)); for (let i = 0; i < 4; i++) { await p.click('#ez-p'); seen.push(await dose(p)) }
  ok(seen.every(d => /^\d+ g$/.test(d)), k + ' at 2, 1, 2, 3, 4 and 5 mugs: ' + seen.join(', ')); await p.context().close() }
for (const [k, w, t] of [['frenchpress', 32, 28], ['moccamaster', 32, 28], ['phin', 22, 18], ['v60', 16, 14], ['aeropress', 14, 12]]) {
  p = await open('easy-' + k); await p.click('#ez-go'); for (let n = 0; n < 30 && !await p.$('.ezf'); n++) await p.click(await p.$('#ez-st') ? '#ez-st' : '#ez-nx');
  const got = []; for (const x of ['weak', 'bitter']) { await p.click(`.ezf [data-k=${x}]`); got.push((await p.textContent('.eztip')).match(/Use ([\d.]+) g/)[1]) }
  ok(got.join() === [w, t].join(), `${k} tips, too weak and too bitter: ` + got.join(' and ')); await p.context().close() }

p = await open('profile', {}, { mach: 'Lelit Bianca', machs: ['Lelit Bianca'], fmach: 'KBG Select', fmachs: ['KBG Select'] });
const look = s => p.$eval(s, e => { const c = getComputedStyle(e); return c.backgroundColor + ' ' + c.color }), BLACK = 'rgb(17, 17, 17) rgb(255, 255, 255)', WHITE = 'rgb(255, 255, 255) rgb(17, 17, 17)';
for (const box of ['mach', 'fmbox']) { const o = await p.evaluate(b => { const c = document.querySelector(`#${b} [data-m]`), m = document.querySelector('#pm [data-m]'), R = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return [Math.round(r.height), s.fontSize, s.backgroundColor, s.color].join() }; return [R(c), R(m), c.textContent, document.querySelector('#pwrap').textContent.includes('✓')] }, box);
  ok(o[0] === o[1] && /×$/.test(o[2]) && !o[3], `${box}: a chosen machine looks like a chosen method, without ✓: ${o}`);
  await p.click(`#${box} .seg .add`); ok(await look(`#${box} input`) === WHITE, box + ' search is white'); await p.$eval(`#${box} input`, e => e.blur()); await p.waitForTimeout(400) }
await p.context().close(); p = await open('profile', {}, { fmach: 'Generic filter machine', fmachs: [] }); ok(await look('#mach input') === WHITE && await look('#fmbox input') === WHITE, 'nothing chosen: the search is there');
ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0);
