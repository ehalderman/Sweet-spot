// 0.26.2: Log a brew says where the amounts come from, and goes to the standard ratio with one tap. Run: node tests/r262.mjs (exit code 1 on fail)
import { launch } from './lib/browser.mjs';
const b = await launch(); let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; }, errs = [];
const U = new URL('../index.html', import.meta.url).href + '#', wait = ms => new Promise(r => setTimeout(r, ms || 300));
const V60 = { id: 'a', ts: Date.UTC(2026, 11, 24, 12), method: 'v60', coffee: 'Kii', roaster: 'Friedhats', dose: 15, water: 300, temp: 96, btime: 180, grinder: 'Wilfa Svart' };
const open = async (width, height, brews) => { const p = await (await b.newContext({ viewport: { width, height } })).newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(U + 'home');
  await p.evaluate(brews => localStorage.setItem('mygrind.v1', JSON.stringify({ brews, gear: [], rs: {}, prof: { methods: ['v60', 'aeropress', 'espresso', 'phin', 'moccamaster', 'frenchpress'], grinders: ['Wilfa Svart'], done: 1, ts: 2 } })), brews); await p.reload(); await wait(); return p };
const log = async (p, m) => { await p.goto(U + 'home'); await wait(150); await p.goto(U + 'log'); await wait(); if (await p.$('#lg-new')) await p.click('#lg-new'); if (m) await p.selectOption('#f-m', m); await p.click('.stages [data-p=brew]'); await wait() };
const src = p => p.textContent('#psrc'), std = p => p.textContent('#rstd'), rat = p => p.textContent('#lrt'), w = p => p.inputValue('#f-water'), vis = p => p.isVisible('#rgo');
const turn = async (p, id, by) => { await p.evaluate(([id, by]) => { const e = document.querySelector(id); [e, ...e.querySelectorAll('*')].find(x => x.scrollHeight > x.clientHeight + 50).scrollTop += by }, [id, by]); await wait(600) };
const tops = p => p.evaluate(() => ['w-dose', 'rhint', 'w-time', 'w-temp'].map(i => Math.round(document.getElementById(i).getBoundingClientRect().top)).join());

const p = await open(390, 844, [V60]);
await log(p, 'v60'); const t0 = await tops(p); ok(/^Filled in from your last brew of this coffee \(24 Dec\)\. Change what was different this time\.$/.test(await src(p)), await src(p));
ok(await rat(p) === '1:20' && await std(p) === 'Standard for V60: 1:17' && await p.textContent('#rgo') === 'Use 1:17' && await vis(p), 'standard ratio is rounded, with a button: ' + await std(p)); if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/a.png' });
await p.click('#rgo'); await wait(600); ok(await w(p) === '250' && await p.inputValue('#f-dose') === '15' && await rat(p) === '1:17' && !(await vis(p)), 'Use 1:17 keeps the coffee and changes the water: ' + await w(p));
ok(await src(p) === 'Changed for this brew. Your earlier brews stay the same.' && await tops(p) === t0, 'says what a change does, and nothing moves'); if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/b.png' });
await p.click('#lreset'); await wait(600); ok(await w(p) === '300' && /^Filled in from/.test(await src(p)) && await vis(p), 'Reset goes back to the last brew, text too');
await turn(p, '#w-temp', -60); ok(/^Changed for this brew/.test(await src(p)), 'another temperature is a change too');
// every method: the button lands on the standard ratio, whatever the dose
for (const m of ['v60', 'aeropress', 'phin', 'moccamaster', 'frenchpress', 'espresso']) { await log(p, m); const s = await src(p), r = (await std(p)).match(/1:[\d.]+/)[0], bad = [];
  for (const by of [0, 210, 330]) { if (by) await turn(p, '#w-dose', by); if (await vis(p)) { await p.click('#rgo'); await wait(600) } if (await vis(p)) bad.push(await p.inputValue('#f-dose')); const got = +(await rat(p)).slice(2), want = +r.slice(2); if (Math.abs(got - want) > 0.5) bad.push(got) }
  ok(!bad.length && /Change (it|what)/.test(s) && !/undefined|Espresso machine|last Filter/.test(s), `${m}: ${await std(p)} | ${s} ${bad}`) }
await p.goto(U + 'edit-a'); await wait(); await p.click('.stages [data-p=brew]'); await wait(); ok(/^The amounts you saved/.test(await src(p)), 'edit: ' + await src(p)); await p.click('#rgo'); await wait(600); ok(/^Changed\. It is kept when you save/.test(await src(p)), 'edit, changed: ' + await src(p));
const q = await open(390, 844, [{ ...V60, rated: true, useNext: true, next: { dose: 16, water: 300, temp: 95 } }]); await log(q, 'v60'); ok(/^Your last brew of this coffee \(24 Dec\) with our suggested change\./.test(await src(q)), await src(q));

// fits everywhere
for (const [W, H] of [[320, 568], [390, 844], [820, 1180], [1180, 820]]) for (const n of [0, 1]) { const s = await open(W, H, n ? [{ ...V60, rated: true, useNext: true, next: { dose: 16, water: 330, temp: 95 } }] : []);
  for (const m of ['v60', 'espresso', 'moccamaster']) { await log(s, m); const o = await s.evaluate(() => { const a = document.getElementById('psrc'), h = document.getElementById('rhint'), x = document.getElementById('rstd'); return { wide: document.documentElement.scrollWidth > innerWidth, cut: a.scrollHeight > a.clientHeight + 1 || h.scrollHeight > h.clientHeight + 1 || h.scrollWidth > h.clientWidth + 1, ph: a.clientHeight, min: parseFloat(getComputedStyle(a).minHeight), hh: h.clientHeight, hmin: parseFloat(getComputedStyle(h).minHeight) } });
    if (o.wide || o.cut || o.ph > o.min + 1 || o.hh > o.hmin + 1) ok(false, `${W} px, ${m}, ${n ? 'last brew' : 'first brew'}: ${JSON.stringify(o)} ${await src(s)}`) }
  if (process.env.SHOTS) await s.screenshot({ path: `${process.env.SHOTS}/w${W}-${n}.png` }); await s.context().close() }
ok(true, 'texts checked at 320, 390, 820 and 1180 px'); ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0);
