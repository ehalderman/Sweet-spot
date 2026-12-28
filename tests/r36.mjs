// 0.36.0: how it tasted is asked with words you tap, the same way everywhere.
// Run: node tests/r36.mjs   (exit code 1 on any failed check). SHOTS=dir saves pictures.
import { launch } from './lib/browser.mjs';
import fs from 'fs';
const b = await launch(), HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), U = 'http://sweet.test/', errs = [];
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
const X = o => ({ ts: Date.now() - 864e5, method: 'v60', rk: 'v60', dose: 15, water: 250, temp: 96, coffee: 'Las Marias', roaster: 'Manhattan', grinder: 'Wilfa Svart', grind: '18', roast: 'light', rated: true, taste: { strength: 0, flavor: 0, finish: 0 }, ...o });
const SEED = { gear: [], rs: {}, prof: { methods: ['v60', 'espresso'], grinders: ['Wilfa Svart'], done: 1, ts: 2 }, brews: [X({ id: 'old', taste: { strength: 2, flavor: -2, finish: 0 } }), X({ id: 'easy', easy: true, coffee: '', roaster: '', taste: { strength: -1, flavor: 0, finish: 0 }, next: { dose: 16, water: 250 }, useNext: true })] };
async function open(w = 390, h = 844) { const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith(U) && r.request().resourceType() === 'document' ? r.fulfill({ contentType: 'text/html', body: HTML }) : r.abort());
  await p.goto(U + '#privacy'); await p.evaluate(s => localStorage.setItem('mygrind.v1', JSON.stringify(s)), SEED); await p.reload(); await p.waitForTimeout(300); return p }
const go = async (p, h) => { await p.evaluate(() => { location.hash = 'privacy' }); await p.waitForTimeout(60); await p.evaluate(h => { location.hash = h }, h); await p.waitForTimeout(250) }, stage = async (p, s) => { await p.click(`.stages [data-p=${s}]`); await p.waitForTimeout(200) };
const shot = async (p, n) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/r36-${n}.png` }) }, words = (p, k) => p.$$eval(`#sl-${k} button`, a => a.map(e => e.textContent).join('|')), on = (p, k) => p.$$eval(`#sl-${k} [aria-pressed=true]`, a => a.map(e => e.textContent).join('|'));
const last = p => p.evaluate(() => JSON.parse(localStorage.getItem('mygrind.v1')).brews.sort((a, c) => c.ts - a.ts)[0]);
// every word fits in its button, and the buttons are big enough to tap
const fits = p => p.$$eval('.tw', L => L.filter(e => e.offsetParent).every(g => [...g.children].every(e => e.scrollWidth <= e.clientWidth && e.scrollHeight <= e.clientHeight && e.getBoundingClientRect().height >= 44) && g.getBoundingClientRect().right <= innerWidth));

for (const [w, h] of [[390, 844], [320, 640], [820, 1180], [1180, 820]]) { const p = await open(w, h), S = w + ': ';
  await go(p, 'recipe-v60'); await stage(p, 'result'); ok(!await p.$('#p-result input[type=range]') && await words(p, 'flavor') === 'Very sour|A bit sour|Just right|A bit bitter|Very bitter' && await words(p, 'strength') === 'Too weak|Just right|Too strong' && await words(p, 'finish') === 'Hollow|Sweet, clean|Dry', S + 'recipe: words, no sliders');
  ok(await on(p, 'flavor') === 'Just right' && !await p.$('#adv .nextbox'), S + 'starts at Just right, no tip yet'); await p.click('#sl-flavor [data-v="1"]'); ok(await on(p, 'flavor') === 'A bit bitter' && await p.isVisible('#adv .nextbox') && await fits(p), S + 'one tap: chosen, and the tip appears'); await shot(p, 'v60-' + w);
  await go(p, 'recipe-espresso'); await stage(p, 'result'); await p.click('#sl-flavor [data-v="-1"]'); ok(await words(p, 'strength') === 'Thin|Just right|Heavy' && await p.isVisible('#adv .nextbox') && await fits(p), S + 'espresso'); await shot(p, 'esp-' + w);
  await go(p, 'recipe-phinegg'); await stage(p, 'result'); ok(await words(p, 'sweet') === 'Not sweet enough|Just right|Too sweet' && (await p.$$('#tq .tw')).length === 3 && await fits(p), S + 'mixed drink'); await shot(p, 'mix-' + w);
  await go(p, 'edit-old'); await stage(p, 'result'); ok(await on(p, 'strength') === 'Too strong' && await on(p, 'flavor') === 'Very sour' && await fits(p), S + 'a brew saved with a slider shows its answer'); await shot(p, 'edit-' + w);
  await go(p, 'brew-easy'); await p.click('#bedit'); ok((await p.innerText('#ezx .tw')).replace(/\s*\n\s*/g, '|') === 'Too weak|Just right|Too bitter' && await p.textContent('#ezx [aria-pressed=true]') === 'Too weak' && !await p.$('#ezx .tw svg') && await fits(p), S + 'beginner’s brew: same buttons, no pictures'); await shot(p, 'easy-' + w); await p.close() }
{ const p = await open(); // what you tap is what is saved
  await go(p, 'edit-old'); await stage(p, 'result'); await p.click('#sv'); await p.waitForTimeout(300); let s = await p.evaluate(() => JSON.parse(localStorage.getItem('mygrind.v1')).brews.find(x => x.id === 'old')); ok(s.taste.strength === 2 && s.taste.flavor === -2, 'saving an old brew without a tap keeps its answers');
  await go(p, 'recipe-v60'); await stage(p, 'result'); await p.click('#sl-strength [data-v="-1"]'); await p.click('#tolog'); await p.waitForTimeout(400); s = await last(p); ok(s.taste.strength === -1 && s.rated && /Too weak/.test(await p.innerText('.sec.taste')), 'Too weak is saved, and the brew says Too weak');
  await go(p, 'recipe-v60'); await stage(p, 'result'); await p.focus('#sl-flavor [data-v="0"]'); await p.keyboard.press('Enter'); ok(/Keep it/.test(await p.innerText('#adv')), 'tapping Just right counts as an answer, also with the keyboard'); await p.close() }
ok(!errs.length, 'no errors ' + errs.join('; ')); await b.close(); process.exit(fail ? 1 : 0);
