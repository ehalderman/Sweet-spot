// iPad layout (0.16.0): nothing sticks out, buttons keep their place, two columns in landscape, phones and split screen keep the phone layout.
// Run: node tests/ipad.mjs   (exit code 1 on any failed check). SHOTS=dir saves pictures.
import { createRequire } from 'module';
import { readFileSync } from 'fs';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const b = await chromium.launch({ args: ['--font-render-hinting=none'] }); let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
const D = 864e5, now = Date.now(), B = (id, d, o) => ({ id, ts: now - d * D, method: 'v60', dose: 15, water: 250, temp: 96, coffee: 'Kii', roaster: 'Friedhats', grinder: 'Wilfa Svart', grind: '18', roast: 'light', rated: true, rk: 'v60', taste: { strength: 0, flavor: 1, finish: 0 }, ...o });
const seed = { gear: [], rs: {}, prof: { methods: ['v60', 'espresso', 'phin'], grinders: ['Wilfa Svart'], done: 1, ts: 2 }, brews: [B('a', 1), B('m', 2, { method: 'matcha', rk: 'matcha', mq: 'bitter', per: { g: 2, t: 80, wh: 30 }, dose: 2, water: 60 })] };
const sizes = { 'iPad portrait': [820, 1106], 'iPad landscape': [1180, 746], 'iPad mini landscape': [1133, 660], 'iPad 13 landscape': [1366, 940], 'split screen': [507, 746], iPhone: [390, 844] };
await Promise.all(Object.entries(sizes).map(async ([n, [w, h]]) => {
  const tab = w >= 700, land = tab && w > h, p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage(); p.setDefaultTimeout(5000);
  p.on('pageerror', e => ok(false, n + ' page error: ' + e.message)); await p.clock.install();
  await p.route('**/*', r => new URL(r.request().url()).host === 'app.test' && new URL(r.request().url()).pathname === '/' ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
  const U = 'http://app.test/#', run = ms => p.clock.runFor(ms || 300), go = async x => { await p.goto('about:blank'); await p.goto(U + x); await run() };
  const st = x => p.evaluate(x => document.querySelector(`.stages button[data-p="${x}"]`).click(), x);
  const box = s => p.evaluate(s => { const e = document.querySelector(s); if (!e || !e.checkVisibility()) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), r: Math.round(r.right), b: Math.round(r.bottom) } }, s);
  const at = async s => { const r = await box(s); return r && r.x + ',' + r.y };
  const fits = async m => { const bad = await p.evaluate(() => [...document.querySelectorAll('#app *')].filter(e => e.checkVisibility() && !e.closest('.strip,svg') && e.getBoundingClientRect().right > innerWidth + 1).map(e => e.tagName + '.' + e.className).slice(0, 3)); if (bad.length) ok(false, `${n}: ${m} sticks out: ${bad}`); if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}-${m}.png`.replace(/ /g, '_') }) };
  await p.goto(U + 'home'); await p.evaluate(o => localStorage.setItem('mygrind.v1', JSON.stringify(o)), seed); await p.reload(); await run();
  for (const v of ['home', 'suggestions', 'method-espresso', 'recipe-v60', 'recipe-v60iced', 'recipe-moccamaster', 'recipe-phinegg', 'recipe-espresso', 'easy-v60', 'log', 'my-brews', 'brew-a', 'brew-m', 'coffees', 'profile', 'account', 'championships', 'matcha-matcha', 'release-notes', 'settings']) { await go(v); await fits(v) }

  await go('home'); if (land) { const l = await box('.logo'), t = await box('#hb-log .bt'); ok(Math.abs(l.x - t.x) < 3, n + ': home titles line up with the logo'); ok(/Recipe suggestions/.test(await p.evaluate(() => document.querySelector('#hb-rec .bt').innerText)), n + ': title on one line with its space') }
  await go('suggestions'); const l = await box('#app .list'), a = await box('#askb'); ok(Math.abs(l.x - a.x) < 2 && Math.abs(l.r - a.r) < 2, n + ': Missing a recipe is as wide as the list');
  // hidden wheels must not fall back to the lowest amount
  await go('recipe-v60'); await st('brew'); await run(500); ok(/38 g/.test(await p.textContent('#steps')), n + ': amounts stay when you leave Setup');
  await st('setup'); await run(); ok(await p.evaluate(() => { const o = document.querySelector('#wh-d .wi.on').getBoundingClientRect(), s = document.querySelector('#wh-d .wsel').getBoundingClientRect(); return Math.abs(o.top + o.height / 2 - s.top - s.height / 2) < 3 }), n + ': wheel value sits in its frame');
  if (land) { const x = await box('#setfull .rgs'), y = await box('#setfull .sclr'); ok(x.r < y.x && Math.abs(x.y - y.y) < 3, n + ': Setup in two columns') }
  else { const x = await box('#setfull .rgs'), y = await box('#setfull .sclr'); ok(x.b <= y.y, n + ': Setup in one column') }
  // guided brew
  await st('brew'); await p.click('#gdgo'); await run(); const p1 = await at('#gnx'); await fits('guided 1'); await p.click('#gnx'); await run(); await fits('guided start'); const back = await at('#gbk'); await p.click('#gstart'); await run(1500); const p2 = await at('#gnx'), clk = await box('#clk'), nx = await box('#gnx'); await fits('guided timer');
  if (tab) { ok(p1 === p2, `${n}: Next keeps its place from step 1 to the timer (${p1} / ${p2})`); ok(back === await at('#gbk'), n + ': Back keeps its place'); ok(clk.b <= nx.y && clk.r <= w, n + ': clock above the buttons'); const g = await box('#gbody .gls'); ok(land ? g.x > nx.r : g.y > nx.b, n + ': steps ' + (land ? 'beside' : 'below') + ' the timer') }
  await run(100000); ok(await p.evaluate(() => { const o = document.querySelector('.gls li.on').getBoundingClientRect(), s = document.querySelector('.stages').getBoundingClientRect(); return o.bottom <= s.top + 1 && o.top >= 56 }), n + ': current step in view after 100 s');
  for (let i = 0; i < 12 && !/taste/.test(await p.textContent('#gnx')); i++) await p.click('#gnx'); await run(); await fits('guided done'); if (tab) ok(p2 === await at('#gnx'), n + ': How did it taste is where Next was');
  // result
  await st('result'); await run(); const s0 = await at('#tolog'); await p.evaluate(() => { const e = document.querySelector('.sl input'); e.value = -2; e.dispatchEvent(new Event('input', { bubbles: true })) }); await run(); await fits('result'); if (land) { ok(s0 === await at('#tolog'), n + ': Save does not move when tips appear'); ok((await box('#adv')).x > (await box('#tq')).r, n + ': tips beside the sliders') }
  // beginner's guide and matcha
  await go('easy-v60'); await p.click('#ez-go'); await run(); const e1 = await at('#ez-nx'); await p.click('#ez-nx'); await run(); await p.click('#ez-st'); await run(2000); await fits('guide timer'); if (tab) ok(e1 === await at('#ez-nx'), `${n}: guide keeps Next in place`);
  await go('matcha-matcha'); await st('brew'); await run(); const m1 = await at('#mt-nx'); await p.click('#mt-st'); await run(2000); await fits('matcha timer'); if (tab) ok(m1 === await at('#mt-nx'), n + ': matcha button stays in place');
  await go('recipe-espresso'); await st('shot'); await run(); await fits('shot'); await st('result'); await run(); await fits('espresso taste');
  await go('log'); await p.click('#lg-new'); await run(); await fits('log setup'); await st('brew'); await run(); await fits('log brew'); await st('result'); await run(); await fits('log result');
  if (land) { await go('brew-a'); ok((await box('.dl')).r < (await box('.sec.taste')).x, n + ': saved brew in two columns') }
  // turning the iPad during a brew
  if (tab) { await go('recipe-v60'); await st('brew'); await p.click('#gdgo'); await p.click('#gnx'); await p.click('#gstart'); await run(5000); await p.setViewportSize({ width: h, height: w }); await run(1000); ok(/^0:0[5-7]$/.test(await p.textContent('#clk')), n + ': turning keeps the timer running'); await st('setup'); await run(); ok(/^15 g/.test(await p.textContent('#wh-d .wi.on')), n + ': turning keeps the amounts') }
}));
await b.close(); process.exit(fail ? 1 : 0);
