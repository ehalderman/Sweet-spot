// AeroPress championships: list, winner pages, brew pages, grind estimates and history kept apart from everyday brews.
// Run: node tests/wac.mjs   (exit code 1 on any failed check). Add -v to print every recipe and grind estimate.
import { createRequire } from 'module';
import { readFileSync } from 'fs';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const V = process.argv.includes('-v');
const b = await chromium.launch({ args: ['--font-render-hinting=none'] });
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
// the app's code is private to the page, so serve a copy that also exposes the recipe data
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/^const ORDER=/m, 'window.T={RECIPES,WAC,GRINDERS,scaleOf,wacGrind};\nconst ORDER=');
await p.route('**/*', r => r.request().url().startsWith('http://app.test/') ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
const U = 'http://app.test/#';
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const txt = async s => (await p.textContent(s)).replace(/\u00a0/g, ' ');
const go = async h => { await p.goto(U + h); await p.waitForTimeout(200) };
await go('home');
await p.evaluate(() => { localStorage.clear(); localStorage.setItem('mygrind.v1', JSON.stringify({ gear: [], rs: {}, prof: { methods: ['aeropress'], grinders: ['Comandante C40 MK4'], done: 1, ts: 2 },
  brews: [{ id: 'b1', ts: 1, method: 'aeropress', dose: 13, water: 235, temp: 99, grind: '17', grinder: 'Comandante C40 MK4', coffee: 'Test', roast: 'light', rk: 'aeropress' }] })) });
await p.reload();

await go('method-aeropress');
ok(await p.evaluate(() => [...document.querySelectorAll('.item')].pop().id === 'champs'), 'Championships is the last item of the AeroPress list');
await p.click('#champs'); await p.waitForTimeout(200);
const years = await p.$$eval('a.item', a => a.map(x => x.hash.slice(1)));
ok(years.length === 18, '18 winners listed');
for (const y of years) {
  await go(y);
  const t = await p.textContent('main'), wide = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  if (/undefined|NaN|null/.test(t) || wide) ok(false, y + ' page text or width');
  const btn = await p.$('#wacgo'); if (!!btn === /2008|2010/.test(y)) ok(false, y + ' brew button');
  if (!btn) continue;
  await btn.click(); await p.waitForTimeout(200);
  const r = await p.evaluate(() => ({ h: document.querySelector('h1').innerText, d: document.querySelector('#in-d').value, w: document.querySelector('#in-w').value, f: document.querySelector('#facts').innerText, n: document.querySelector('.wacn').innerText, prep: [...document.querySelectorAll('#prep li')].map(x => x.textContent), s: [...document.querySelectorAll('#steps li')].map(x => x.textContent) }));
  const k = y.slice(9), rc = await p.evaluate(k => { const r = T.RECIPES['wac' + k]; return { dose: r.dose, water: r.water, temp: r.temp, seq: r.steps.every((s, i) => s.end > s.at && (!i || s.at === r.steps[i - 1].end)), full: r.steps.filter(s => s.to).pop().to === 1 } }, k);
  ok(+r.d === rc.dose && +r.w === rc.water && r.f.replace(/\u00a0/g, ' ').includes(rc.temp + ' °C') && rc.seq && rc.full && !/[{}]|undefined|NaN/.test(r.s.join() + r.prep.join() + r.f), k + ' recipe: amounts, temperature, steps');
  if (V) console.log(r.h, '\n ', r.f.replace(/\n+/g, ' | '), '\n ', r.n.replace(/\n+/g, ' | '), '\n  ' + [...r.prep, ...r.s].join('\n  '));
}
await go('champion-2020'); ok(await p.$('.home'), '2020 has no page');

// grind estimates
const G = await p.evaluate(() => { const { GRINDERS, WAC, RECIPES, scaleOf, wacGrind } = T; return GRINDERS.filter(g => g.start?.aeropress).map(g => { const sc = scaleOf(g), L = WAC.filter(w => w.r).map(w => ({ c: w.c, own: !!(w.own && w.own[0] === g.id), x: wacGrind(g, RECIPES['wac' + w.y]), y: w.y })); const e = L.filter(l => !l.own).sort((a, b) => a.c - b.c); return { n: g.name, bad: L.some(l => !l.x) || e.some((l, i) => i && sc.find(l.x.l) < sc.find(e[i - 1].x.l)), t: L.map(l => l.y + ':' + (l.x && l.x.t) + (l.x?.exact ? '!' : '')).join(' ') } }) });
ok(G.every(g => !g.bad), 'every grinder gets a setting, coarser winners never finer: ' + G.filter(g => g.bad).map(g => g.n));
if (V) G.forEach(g => console.log(g.n, g.t));
await go('recipe-wac2026');
ok(/35 clicks/.test(await p.textContent('#gt')) && /own setting/.test(await p.textContent('#gt')), 'same grinder shows the exact setting, not the last everyday grind');
await p.selectOption('#in-g', 'Wilfa Svart'); ok(/about dot/.test(await p.textContent('#gt')) && /estimate/.test(await p.textContent('#gt')), 'other grinder shows an estimate');
await p.selectOption('#in-g', 'Eureka Mignon Specialita'); ok(/Coarse/.test(await p.textContent('#gt')), 'grinder without numbers shows words');
await p.selectOption('#in-g', 'Comandante C40 MK4'); await p.click('#gt'); await p.waitForTimeout(300);
ok(await p.textContent('#gv') === '35', 'dial opens on the suggestion');
await p.selectOption('#in-ro', 'light'); ok(/90 °C/.test(await txt('#facts')), 'roast keeps the winner’s temperature');

// guided brew, then save a sour cup
await p.click('.stages [data-p=brew]'); await p.click('#gdgo'); ok(/90 °C/.test(await txt('#gbody')), 'guide shows the temperature');
await p.click('#gnx'); await p.click('#gbody .gst button'); await p.waitForTimeout(1300); ok(/0:01/.test(await txt('#clk')) && !(await txt('#gbody')).includes('{'), 'guide runs');
await p.click('.stages [data-p=result]');
await p.evaluate(() => { const e = document.querySelector('#sl-flavor'); e.value = -1; e.dispatchEvent(new Event('input')) });
await p.click('#tolog'); await p.waitForTimeout(400);
const sv = await p.evaluate(() => JSON.parse(localStorage.getItem('mygrind.v1')).brews.find(x => x.rk === 'wac2026'));
ok(sv && sv.next && +sv.next.temp === 90 && /92 °C/.test(sv.advice.find(a => a.then)?.x), 'one change first; the second tip goes 2 °C up from the winner’s temperature: ' + sv?.advice?.map(a => a.x).join(' | '));
await go('recipe-aeropress'); ok(/13 g/.test(await p.textContent('#uselast')) && !/33|34|35/.test(await p.textContent('#gt')), 'Standard AeroPress ignores championship brews');
await go('recipe-wac2026'); ok(/19 g/.test(await p.textContent('#uselast').catch(() => '')), 'championship recipe remembers its own last brew');
ok(!errs.length, 'no page errors ' + errs.join(' | '));
await b.close(); process.exit(fail ? 1 : 0);
