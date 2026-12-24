// 0.20.0: one change per brew with a reason, "Better than last time?", "Saved only on this phone", Start brew, more grinders, calm pop-ups, darker small orange, weekly stock.
// Run: node tests/r20.mjs   (exit code 1 on any failed check)
import { createRequire } from 'module'; import fs from 'fs';
const require = createRequire('/opt/node22/lib/node_modules/'); const { chromium } = require('playwright');
const HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), HOOK = "track('app_open',{...(CO?", b = await chromium.launch({ args: ['--font-render-hinting=none'] }), F = 'http://sweet.test/';
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile/15E148 Safari/604.1';
async function open({ brews = [], sess, stock, w = 390, h = 844, visits } = {}) {
  const x = await b.newContext({ viewport: { width: w, height: h }, userAgent: IPHONE }), p = await x.newPage(); p.ev = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => { const q = r.request(), u = q.url(), H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
    if (u === F + 'data/stock.json') return stock ? r.fulfill({ contentType: 'application/json', body: JSON.stringify(stock) }) : r.fulfill({ status: 404, body: '' });
    if (u.startsWith(F)) return r.fulfill({ contentType: 'text/html', body: HTML.replace(HOOK, 'window.T={RECIPES,advise,espAdvise,GRINDERS,scaleOf,usedTip,askConfirm,S,ROASTERS};' + HOOK) });
    if (!/supabase/.test(u)) return r.abort(); if (q.method() === 'POST' && /\/events/.test(u)) p.ev.push(q.postDataJSON()); return r.fulfill({ headers: H, contentType: 'application/json', body: '[]' }) });
  await p.addInitScript(({ brews, sess }) => { Object.defineProperty(navigator, 'webdriver', { value: false }); if (localStorage.getItem('t')) return; localStorage.setItem('t', 1); if (sess) localStorage.setItem('mygrind.sess', JSON.stringify({ access_token: 'x', refresh_token: 'y', email: 't@t.nl', uid: 'u', expires_at: 4e9 }));
    localStorage.setItem('ss.beta', '1'); localStorage.setItem('mygrind.v1', JSON.stringify({ gear: [], rs: {}, prof: { methods: ['v60'], grinders: ['Niche Zero'], done: 1, ts: 2 }, brews })) }, { brews, sess });
  await p.goto(F + '#home'); await p.waitForTimeout(400); return p }
const go = async (p, h) => { await p.evaluate(h => { location.hash = h }, h); await p.waitForTimeout(300) }, slide = (p, id, v) => p.$eval('#sl-' + id, (e, v) => { e.value = v; e.dispatchEvent(new Event('input')) }, v);

// 3 and 4: every combination of answers gives one change, a reason, and never both at once
let p = await open();
const r = await p.evaluate(() => { const bad = [], B = { method: 'v60', dose: 15, water: 250, temp: 94, grind: '40', grinder: 'Niche Zero', roast: 'medium' }; let n = 0, then = 0;
  for (const m of ['v60', 'aeropress', 'frenchpress', 'moccamaster']) for (const g of ['40', '', '0', '50']) for (const temp of [94, 90, null]) for (let s = -2; s <= 2; s++) for (let f = -2; f <= 2; f++) for (let a = -2; a <= 2; a++) {
    const b = { ...B, method: m, grind: g, temp }, r = T.advise(b, { strength: s, flavor: f, finish: a }), ch = ['dose', 'water', 'temp', 'grind'].filter(k => String(r.next[k] ?? '') !== String(b[k] ?? '')); n++;
    if (!s && !f && !a) { if (!r.good || ch.length) bad.push('good'); continue } if (r.out[1]?.then) then++;
    if (ch.length > 1 || r.out.length > 2 || !r.out[0].why || !r.out[0].x || (r.out[1] && (!r.out[1].then || r.out[1].k === r.out[0].k))) bad.push([m, g, temp, s, f, a, JSON.stringify(r)].join(' ')) }
  for (const shot of [0, 20, 28, 40]) for (let s = -2; s <= 2; s++) for (let f = -2; f <= 2; f++) { const b = { method: 'espresso', rk: 'espresso', dose: 18, water: 36, target: 36, shot, grind: '15', grinder: 'Niche Zero' }, r = T.espAdvise(b, { strength: s, flavor: f }), ch = ['water', 'grind'].filter(k => String(r.next[k]) !== String(b[k])); n++; if (ch.length > 1 || (!r.good && !r.out[0].why)) bad.push('espresso ' + [shot, s, f, JSON.stringify(r)].join(' ')) }
  return { n, then, bad } });
ok(!r.bad.length && r.then > 100, `${r.n} tastings: one change each, with a reason ${r.bad.slice(0, 2).join('\n')}`);
const t = await p.evaluate(() => { const B = { method: 'v60', dose: 15, water: 250, temp: 94, grind: '40', grinder: 'Niche Zero' }, k = (s, f, a) => T.advise(B, { strength: s, flavor: f, finish: a }); return [k(0, 1, 0), k(-2, 1, 0), k(-1, -1, 0), k(0, -1, 1), k(-1, 0, 0)].map(r => r.out[0].k) });
ok(t.join() === 'Grind,More coffee,Grind,Technique,More coffee', 'the change fits the taste: ' + t.join());

// 16: every starting range exists on its grinder, fine before coarse
const g = await p.evaluate(() => { const bad = []; let n = 0; T.GRINDERS.filter(g => !g.built).forEach(g => { n++; const s = T.scaleOf(g); Object.entries(g.start || {}).forEach(([m, [a, z]]) => { const i = s.find(a), j = s.find(z); if (i < 0 || j <= i) bad.push(g.name + ' ' + m + ' ' + a + '-' + z) }) }); return { n, bad, dup: new Set(T.GRINDERS.map(g => g.id)).size === T.GRINDERS.length } });
ok(g.n >= 50 && !g.bad.length && g.dup, `${g.n} grinders, all settings are on the dial ${g.bad.join(', ')}`);
await go(p, 'recipe-v60'); await p.selectOption('#in-g', 'KitchenAid Burr Grinder (5KCG8433)').catch(async () => { await go(p, 'profile') });

// 1: the way from Setup to the brew
await go(p, 'home'); await go(p, 'recipe-v60'); const tab = () => p.$eval('.stages [data-p=brew]', e => e.innerText.replace(/\s+/g, ' ').trim() + (e.classList.contains('go') ? ' [orange]' : ''));
ok(await tab() === 'Start brew › [orange]', 'Setup: Start brew ›'); await p.click('.stages [data-p=brew]'); await p.waitForTimeout(150); await p.click('.stages [data-p=setup]'); ok(!/orange/.test(await tab()), 'a normal tab once you have been there: ' + await tab());
for (const [h, w] of [['recipe-espresso', 390], ['matcha-matcha', 390], ['recipe-phinegg', 390], ['recipe-phinegg', 320], ['recipe-v60', 320]]) { await p.setViewportSize({ width: w, height: 667 }); await go(p, 'home'); await go(p, h); ok(await p.evaluate(() => { const e = document.querySelector('.stages .go'); return !!e && [...document.querySelectorAll('.stages button')].every(b => b.scrollWidth <= b.clientWidth) && e.offsetHeight < 80 }), `${h} at ${w}: Start brew fits`) }
// 0.20.1: the tabs keep their place, also at the narrowest phones and with four tabs (no recipe has four now); Log a brew has the button too, editing does not
const spots = () => p.$$eval('.stages button', l => l.map(b => Math.round(b.getBoundingClientRect().left)).join());
const four = await p.evaluate(() => Object.keys(T.RECIPES).find(k => T.RECIPES[k].mix && !T.RECIPES[k].base));
for (const w of [320, 390]) for (const h of ['recipe-v60', 'recipe-espresso', 'matcha-matcha', ...(four ? ['recipe-' + four] : [])]) { await p.setViewportSize({ width: w, height: 844 }); await go(p, 'home'); await go(p, h); const a = await spots(), fits = await p.$eval('.stages .go', b => b.scrollWidth <= b.clientWidth && b.firstElementChild.getBoundingClientRect().width <= b.clientWidth - 4); await p.click('.stages .go'); await p.waitForTimeout(100); await p.click('.stages button'); await p.waitForTimeout(100); ok(fits && a === await spots(), `${h} at ${w}: fits and the tabs stay in place (${a})`) }
await p.setViewportSize({ width: 390, height: 844 }); await go(p, 'log'); if (await p.$('#lg-new')) await p.click('#lg-new'); await p.waitForTimeout(150);
ok(await tab() === 'Brew › [orange]', 'Log a brew: ' + await tab()); await p.click('.stages .go'); await p.waitForTimeout(100); ok(await p.isVisible('#w-dose') && !await p.$('.stages .go'), 'it opens the amounts'); await p.click('.stages button'); await p.waitForTimeout(100); ok(!/orange/.test(await tab()), 'then a normal tab');

// 5 and 6: after saving
await go(p, 'recipe-v60'); await p.click('.stages [data-p=result]'); await slide(p, 'flavor', 1); const box = await p.textContent('.nextbox'); ok(/change this/.test(box) && /Bitter often means/.test(box) && /If that isn’t enough/.test(box), 'Result: the change, the reason and the second tip');
await p.click('#tolog'); await p.waitForTimeout(400); ok(!await p.$('.btr') && /Saved only on this phone\. Keep it safe ›/.test(await p.textContent('.keep')), 'first brew: no question, and where it is saved');
await go(p, 'home'); await go(p, 'my-brews'); await p.click('a[href^="#brew-"]'); await p.waitForTimeout(250); ok(!await p.$('.keep'), 'an older brew: no reminder'); await p.click('#again'); await p.waitForTimeout(300); await p.click('.stages [data-p=result]'); await slide(p, 'flavor', 0); await p.click('#tolog'); await p.waitForTimeout(400);
ok(/Better than last time\?YesSameNo/.test(await p.textContent('.btr')), 'second brew with the tip: Better than last time?'); await p.click('[data-better=yes]'); await p.waitForTimeout(200);
ok(/helped/.test(await p.textContent('.btr')) && p.ev.some(e => e.name === 'tip_better' && e.props.a === 'yes') && await p.evaluate(() => T.S.brews.some(b => b.better === 'yes')), 'one tap: thanked, counted and kept with the brew');
const u = await p.evaluate(() => { const P = { id: 'a', ts: 1, method: 'v60', rk: 'v60', dose: 15, water: 250, temp: 94, grind: '40', rated: true, useNext: true, next: { dose: 15, water: 250, temp: 94, grind: '42' } }; T.S.brews.length = 0; T.S.brews.push(P); const q = o => T.usedTip({ ...P, id: 'b', ts: 2, useNext: false, next: null, grind: '42', ...o }); return [q({}), q({ grind: '40' }), q({ rk: 'v60iced' })] });
ok(u.join() === 'true,false,false', 'asked only when the tip was really used'); await p.context().close();
p = await open({ sess: 1 }); await go(p, 'recipe-v60'); await p.click('.stages [data-p=result]'); await p.click('#tolog'); await p.waitForTimeout(400); ok(!await p.$('.keep'), 'with an account: no reminder');

// 12: a pop-up opens without a frame around a button; Tab still shows it
await p.evaluate(() => { T.askConfirm('Q?', '', 'Yes', 'Not now') }); ok(await p.evaluate(() => document.activeElement.className === 'mbox' && getComputedStyle(document.activeElement).outlineStyle === 'none'), 'pop-up: no frame'); await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement.textContent === 'Not now'), 'Tab goes to the first button'); await p.keyboard.press('Escape');
// 14: contrast of the small orange
const con = await p.evaluate(() => { const L = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((a, x, i) => a + x * [.2126, .7152, .0722][i], 0), c = getComputedStyle(document.documentElement).getPropertyValue('--acct').trim(); return ['#ffffff', '#fdf0e6', '#f3f3f1'].map(b => +((L(b) + .05) / (L(c) + .05)).toFixed(2)) });
ok(con.every(x => x >= 4.5), 'small orange text reads well: ' + con.join(', ')); await p.context().close();
// 10: the weekly stock file
p = await open({ stock: { r: { Friedhats: { at: '2027-01-04', in: ['Friedhats Blend'], out: ['Kenya Kivanga Estate Washed'] } } } }); const st = await p.evaluate(() => { const r = T.ROASTERS.find(r => r.name === 'Friedhats'), f = n => r.coffees.find(c => c[0] === n)[2]; return [f('Friedhats Blend'), f('Kenya Kivanga Estate Washed'), r.checked].join() }); ok(st === '1,0,4 Jan 2027', 'weekly stock lies over our list: ' + st);
await go(p, 'coffees'); ok(/checked 4 Jan/.test(await p.textContent('.fctop')), 'Find coffee shows the new date');
ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0);
