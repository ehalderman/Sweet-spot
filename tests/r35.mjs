// 0.35.0: first brew after the welcome, advice first on a saved brew, calmer My Brews, list by date, darker orange, bigger chips, coffee search, red Delete.
// Run: node tests/r35.mjs   (exit code 1 on any failed check). SHOTS=dir saves pictures.
import { launch } from './lib/browser.mjs';
import fs from 'fs';
const b = await launch(), HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), U = 'http://sweet.test/', errs = [];
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
const at = d => new Date(2026, d < 3 ? 11 : 10, 20 - d, 9).getTime(), t = (strength, flavor) => ({ strength, flavor, finish: 0 });
const X = (d, o) => ({ id: 'b' + d, ts: at(d), method: 'v60', rk: 'v60', dose: 15, water: 250, temp: 96, coffee: 'Las Marias', roaster: 'Manhattan', grinder: 'Wilfa Svart', grind: '18', roast: 'light', rated: true, taste: t(0, 0), ...o });
const SEED = { gear: [], rs: {}, prof: { methods: ['v60', 'espresso'], grinders: ['Wilfa Svart'], done: 1, ts: 2 }, brews: [
  X(0, { taste: t(0, 1), useNext: 1, notes: 'A note' }), X(1, { method: 'espresso', rk: 'espresso', dose: 18, water: 36, shot: 28, coffee: 'Blend', roast: 'medium', sweet: true }),
  X(2, { method: 'matcha', rk: 'matcha', mq: 'bitter', mat: '', per: { g: 2, t: 80, wh: 30 }, dose: 2, water: 60, coffee: '', roaster: '', useNext: 1 }), X(3, { rk: 'v60iced', water: 150 }), X(4, { rated: false, taste: {}, coffee: 'Bombe' }), X(5, { easy: true, taste: t(-1, 0) })] };
async function open(seed, w = 390, h = 844, q = '') { const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith(U) && r.request().resourceType() === 'document' ? r.fulfill({ contentType: 'text/html', body: HTML }) : r.abort());
  if (seed) { await p.goto(U + '#privacy'); await p.evaluate(s => localStorage.setItem('mygrind.v1', JSON.stringify(s)), seed) } await p.goto(U + q); await p.waitForTimeout(400); return p }
const go = async (p, h) => { await p.evaluate(() => { location.hash = 'privacy' }); await p.waitForTimeout(60); await p.evaluate(h => { location.hash = h }, h); await p.waitForTimeout(250) };
const shot = async (p, n) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/r35-${n}.png` }) }, txt = (p, s) => p.innerText(s), hash = p => p.evaluate(() => location.hash);
const wide = p => p.evaluate(() => Math.max(...['#app', '#pg', 'html'].map(s => document.querySelector(s)).filter(Boolean).map(e => e.scrollWidth - e.clientWidth)));

// 1: the first brew
for (const [m, n, h] of [['v60', 'V60', /^#easy-v60/], ['espresso', 'espresso', /^#(easy|method|recipe)-espresso/], ['frenchpress', 'French press', /frenchpress/]]) {
  const p = await open(null, 390, 844, '?welcome'); if (!await p.isVisible(`#pm [data-m=${m}]`)) await p.click('#pmadd'); await p.click(`#pm [data-m=${m}]`); await p.waitForTimeout(150); await p.keyboard.press('Escape'); if (m === 'v60') { ok(/any time in My equipment/.test(await txt(p, '#welp')), 'welcome: says My equipment'); await shot(p, 'welcome') }
  await p.click('#wsave'); await p.waitForTimeout(200); if (await p.$('#welp')) await p.click('#wsave'); await p.waitForTimeout(200);
  ok(!!await p.$('#first') && (await txt(p, '#first')).includes(`Ready for your first ${n}?`), `${m}: asks for the first brew`); if (m !== 'frenchpress') await shot(p, 'first-' + m);
  await p.click('#first [data-a="1"]'); await p.waitForTimeout(250); ok(h.test(await hash(p)) && !await p.$('.modal'), `${m}: opens it (${await hash(p)})`); await p.close() }
{ const p = await open(null, 390, 844, '?welcome'); await p.click('#pm [data-m=v60]'); await p.click('#wsave'); await p.waitForTimeout(200); await p.click('#first [data-a="0"]'); await p.waitForTimeout(200);
  ok(!await p.$('.modal') && await p.isVisible('#hb-log') && /Saved in My equipment/.test(await txt(p, '#toast')), 'Look around first: stays on Home'); await p.close();
  const q = await open(null, 390, 844, '?welcome'); await q.click('#wskip'); await q.waitForTimeout(200); ok(!await q.$('#first'), '× in the welcome: no question'); await q.close() }

for (const [w, h] of [[390, 844], [360, 640], [1180, 820]]) { const p = await open(SEED, w, h), S = w + ': ';
  // 2: advice first
  for (const [id, H] of [['b0', 'What you brewed'], ['b1', 'What you brewed'], ['b2', 'What you made'], ['b4', 'What you brewed'], ['b5', 'What you brewed']]) { await go(p, 'brew-' + id);
    const y = await p.evaluate(() => ['.sec.taste', '.wyb', '.dl'].map(s => document.querySelector('#app ' + s).getBoundingClientRect().top)); ok((w > 1000 ? y[0] <= y[1] : y[0] < y[1]) && y[1] < y[2] && await txt(p, '.wyb') === H && await wide(p) <= 0, S + id + ': advice, then the amounts'); await shot(p, id + '-' + w) }
  // 10: Delete is red, other pop-ups are not
  await go(p, 'brew-b0'); await p.click('#del'); ok(await p.$eval('.modal [data-a="1"]', e => getComputedStyle(e).backgroundColor) === 'rgb(179, 38, 30)', S + 'Delete is red'); await shot(p, 'del-' + w); await p.click('.modal [data-a="0"]');
  // 3 and 4: My Brews
  await go(p, 'my-brews'); if (await p.$('.mby [data-by=coffee][aria-pressed=false]')) await p.click('.mby [data-by=coffee]'); const cs = await p.$$eval('.mrow .btn', a => a.map(e => getComputedStyle(e).backgroundColor)); ok(cs.length > 2 && cs.every(c => c !== 'rgb(197, 84, 15)'), S + 'Brew buttons are not orange'); await shot(p, 'coffee-' + w);
  await p.click('.mby [data-by=date]'); const r = (await txt(p, '#bl')).replace(/\s+/g, ' '), m = await p.$$eval('#bl .mon', a => a.map(e => e.textContent)); await shot(p, 'date-' + w);
  ok(m.join() === 'December 2026,November 2026', S + 'a heading per month (' + m + ')'); ok(/Las Marias V60 · A bit bitter 20 Dec/i.test(r) && /Blend Espresso · Just right/.test(r) && !/\d+ g|\bml\b|grind/i.test(r), S + 'rows: coffee, method, taste, date'); ok(await wide(p) <= 0, S + 'list fits');
  // 7: arrow in the table, chips you can tap
  await go(p, 'mine-b0'); ok(await p.$eval('.mtab tbody td:last-child', e => /svg/.test(getComputedStyle(e).backgroundImage)) && await wide(p) <= 0, S + 'arrow per row'); await shot(p, 'mine-' + w); await p.click('.mtab tbody td:last-child'); ok(/^#brew-/.test(await hash(p)), S + 'the whole row opens the brew');
  await go(p, 'profile'); const hs = await p.$$eval('#pwrap .seg button', a => a.filter(e => e.offsetParent).map(e => Math.round(e.getBoundingClientRect().height))); ok(hs.length > 4 && Math.min(...hs) >= 44, S + 'equipment chips at least 44 high (' + Math.min(...hs) + ')'); await shot(p, 'profile-' + w);
  // 7 and 8: coffee search
  await go(p, 'recipe-v60'); const a = await p.$('#rc-add'); if (a && await a.isVisible()) ok((await a.boundingBox()).height >= 44, S + '+ Missing a coffee is 44 high');
  await p.click('#in-cf'); await p.fill('#in-cf', 'colom'); await p.waitForTimeout(200); await shot(p, 'search-' + w);
  const o = await p.$$eval('.cbx:not([hidden]) button.cgi', a => a.filter(e => e.querySelector('span')).slice(0, 12).map(e => { const n = e.querySelector('b').getBoundingClientRect(), s = e.querySelector('span').getBoundingClientRect(); return s.top >= n.bottom - 1 && e.getBoundingClientRect().height >= 44 })); ok(o.length > 2 && o.every(Boolean), S + 'origin below the name');
  // 9
  await go(p, 'recipe-espresso'); ok(/Result/.test(await txt(p, '.stages')) && !/Taste/.test(await txt(p, '.stages')), S + 'espresso: step 3 is Result'); ok((await (await p.$('#reset')).boundingBox()).height >= 44, S + 'Reset is 44 high'); await shot(p, 'esp-' + w); await p.close() }
// 5: white on the orange is readable (4.5 or more)
{ const L = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), c = HTML.match(/:root\[data-theme\]\{[^}]*--acc:(#\w{6})/)[1]; ok(1.05 / (L(c) + .05) >= 4.5, 'contrast of the orange ' + (1.05 / (L(c) + .05)).toFixed(2)) }
ok(!errs.length, 'no errors ' + errs.join('; ')); await b.close(); process.exit(fail ? 1 : 0);
