// 0.42.0: one welcome that leads to a recipe, equipment after the first brew, no taste chosen in advance, "Save without taste",
// your last brew says how it tasted, "Next" in Log a brew, Just right in CC.
// Run: node tests/r420.mjs   (exit code 1 on any failed check).
import { appHtml } from '../tools/lib/app.mjs';
import { launch } from './lib/browser.mjs';
import fs from 'fs';
const b = await launch(), HTML = appHtml(), U = 'http://sweet.test/', errs = [];
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
const X = o => ({ ts: Date.now() - 864e5, method: 'v60', rk: 'v60', dose: 15, water: 250, temp: 96, coffee: 'Las Marias', roaster: 'Manhattan', grinder: 'Wilfa Svart', grind: '18', roast: 'light', rated: true, taste: { strength: 0, flavor: 0, finish: 0 }, ...o });
const SEED = (brews = [], prof = {}) => ({ gear: [], rs: {}, prof: { methods: ['v60', 'espresso'], grinders: ['Wilfa Svart'], done: 1, ts: 2, ...prof }, brews });
async function open(seed, q = '', w = 390, h = 844) { const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith(U) && r.request().resourceType() === 'document' ? r.fulfill({ contentType: 'text/html', body: HTML }) : r.abort());
  if (seed) { await p.goto(U + '#privacy'); await p.evaluate(s => localStorage.setItem('mygrind.v1', JSON.stringify(s)), seed) } await p.goto(U + q); if (seed) await p.reload(); await p.waitForTimeout(400); return p }
const go = async (p, h) => { await p.evaluate(() => { location.hash = 'privacy' }); await p.waitForTimeout(60); await p.evaluate(h => { location.hash = h }, h); await p.waitForTimeout(300) }, stage = async (p, s) => { await p.click(`.stages [data-p=${s}]`); await p.waitForTimeout(200) };
const last = p => p.evaluate(() => JSON.parse(localStorage.getItem('mygrind.v1')).brews.sort((a, c) => c.ts - a.ts)[0]), hash = p => p.evaluate(() => location.hash), none = p => p.$$eval('#tq [aria-pressed=true]', a => !a.length), txt = (p, s) => p.innerText(s);

// 1: the welcome and the equipment questions
for (const [w, h] of [[390, 844], [320, 568], [1180, 820]]) { const p = await open(null, '?welcome', w, h);
  ok(!await p.$('#pm') && !await p.$('.beta') && /orange button/.test(await txt(p, '#welp')), w + ': one message, no equipment questions');
  ok(await p.evaluate(() => { const r = document.querySelector('#welp .mbox').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && document.querySelector('#welp .mbox').scrollHeight <= document.querySelector('#welp .mbox').clientHeight + 1 }), w + ': fits the screen');
  await p.click('#wpick'); await p.waitForTimeout(300); ok(await hash(p) === '#suggestions' && !await p.$('#welp'), w + ': Pick a recipe opens the recipes');
  await go(p, 'home'); ok(!await p.$('#welp'), w + ': back on home without a brew: nothing asked');
  await go(p, 'recipe-v60'); await stage(p, 'result'); await p.click('#tolog'); await p.waitForTimeout(300); await go(p, 'home');
  ok(await p.isVisible('#welp #pm') && await p.$eval('#pm [data-m=v60]', e => e.classList.contains('on')), w + ': after the first brew it asks, with V60 already on');
  await p.click('#wskip'); await p.waitForTimeout(200); await go(p, 'home'); ok(!await p.$('#welp'), w + ': asked only once'); await p.close() }
{ let p = await open(null, '?welcome'); await p.click('#wlook'); await p.waitForTimeout(200); ok(!await p.$('.modal') && await p.isVisible('#hb-log'), 'Look around first stays on home'); await p.reload(); await p.waitForTimeout(300); ok(!await p.$('#welp'), 'and the welcome does not come back'); await p.close();
  p = await open(SEED([X({ id: 'a' })]), '?welcome'); ok(!await p.$('.modal'), 'people with their equipment in are not asked'); await p.close();
  p = await open(SEED([X({ id: 'a' })], { grinders: [] }), '?welcome'); ok(!await p.$('.modal'), 'nor people who skipped it in the old welcome'); await p.close();
  p = await open(SEED([X({ id: 'a' })], { grinders: [], done: 0 }), '?welcome'); ok(await p.isVisible('#welp #wsave'), 'someone who started on a recipe page is asked after the brew'); await p.close() }

// 2: nothing chosen in advance
{ const p = await open(SEED());
  for (const k of ['v60', 'phinegg']) { await go(p, 'recipe-' + k); await stage(p, 'result'); ok(await none(p) && /Save without taste/.test(await txt(p, '#tolog')), k + ': nothing chosen, Save without taste'); await p.click('#tolog'); await p.waitForTimeout(300);
    const s = await last(p); ok(s.rk === k && s.rated === false && !s.mtaste && !s.next && !s.useNext && /Not rated yet/.test(await txt(p, '#app')), k + ': saved as not rated, without a tip') }
  await p.click('.sec.taste a.btn'); await p.waitForTimeout(300); if (!await p.isVisible('#sv')) await stage(p, 'result'); ok(await none(p), 'rating it later: still nothing chosen');
  await go(p, 'recipe-v60'); await stage(p, 'result'); await p.click('#sl-flavor [data-v="0"]'); ok((await p.$$('#tq [aria-pressed=true]')).length === 1 && /Save to My Brews/.test(await txt(p, '#tolog')), 'one tap: one answer, Save to My Brews'); await p.click('#tolog'); await p.waitForTimeout(300); ok((await last(p)).rated === true, 'and saved as rated');
  await go(p, 'recipe-espresso'); await stage(p, 'result'); ok(await none(p), 'espresso: nothing chosen');
  await p.close() }

// 5: Log a brew says Next, and does not rate by itself
{ const p = await open(SEED()); await go(p, 'log'); ok(/^Next/.test((await txt(p, '.lp[data-p=setup] .bba')).trim()) && !/Start brew/.test(await txt(p, '#app')), 'Log a brew: Next'); await stage(p, 'result'); ok(await none(p) && /Save without taste/.test(await txt(p, '#sv')), 'Log a brew: nothing chosen'); await p.click('#sv'); await p.waitForTimeout(300); ok((await last(p))?.rated === false, 'Log a brew: saved as not rated');
  await go(p, 'log'); await p.click('text=Set up a new brew'); await p.waitForTimeout(200); await stage(p, 'result'); await p.click('#sl-flavor [data-v="-1"]'); ok(/Save to My Brews/.test(await txt(p, '#sv')), 'Log a brew: one tap changes the button'); await p.click('#sv'); await p.waitForTimeout(300); const s = await last(p); ok(s.rated && s.taste.flavor === -1, 'Log a brew: the taste is saved'); await p.close() }

// 4: your last brew says how it tasted
for (const [t, re] of [[{ strength: 0, flavor: -1, finish: 0 }, /Your last V60 tasted a bit sour/i], [{ strength: 0, flavor: 0, finish: 0 }, /Your last V60 was just right/i], [null, /Your last V60(?! (was|tasted))/i]]) { const p = await open(SEED([X({ id: 'a', taste: t || { strength: 0, flavor: 0, finish: 0 }, rated: !!t, useNext: false })]), '', 320, 640); await go(p, 'recipe-v60');
  const e = await p.$('#fb'), s = e && await e.innerText(); ok(re.test(s), `last brew: ${(s || '').split('\n')[0]}`); ok(await p.evaluate(() => document.querySelector('#app').scrollWidth <= innerWidth), 'fits'); await p.close() }

// 9: one word
{ const c = fs.readFileSync('cafe/cafe.js', 'utf8'); ok(!/Balanced|'Good'/.test(c) && /Just right/.test(c), 'CC says Just right') }
ok(!errs.length, 'no errors ' + errs.join('; ')); await b.close(); process.exit(fail ? 1 : 0);
