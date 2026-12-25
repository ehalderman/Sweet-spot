// 0.26.1: Reset in Log a brew, the temperature range without a box, narrower steps on iPad. Run: node tests/r261.mjs (exit code 1 on fail)
import { launch } from './lib/browser.mjs';
const b = await launch(); let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; }, errs = [];
const U = new URL('../index.html', import.meta.url).href + '#', wait = ms => new Promise(r => setTimeout(r, ms || 350));
const open = async (width, height) => { const p = await (await b.newContext({ viewport: { width, height } })).newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(U + 'home');
  await p.evaluate(() => localStorage.setItem('mygrind.v1', JSON.stringify({ brews: [{ id: 'a', ts: 2, method: 'v60', coffee: 'Kii', roaster: 'Friedhats', dose: 15, water: 250, temp: 96, btime: 180, grinder: 'Wilfa Svart' }], gear: [], rs: {}, prof: { methods: ['v60', 'aeropress', 'espresso'], grinders: ['Wilfa Svart'], done: 1, ts: 2 } }))); await p.reload(); await wait(); return p };
const go = async (p, h) => { await p.goto(U + h); await wait() }, brew = async p => { await p.click('.stages [data-p=brew]'); await wait() };
const turn = async (p, id, by) => { await p.evaluate(([id, by]) => { const e = document.querySelector(id); [e, ...e.querySelectorAll('*')].find(x => x.scrollHeight > x.clientHeight + 50).scrollTop += by }, [id, by]); await wait(600) };
const v = p => p.evaluate(() => ['dose', 'water', 'temp', 'btime'].map(k => document.getElementById('f-' + k).value).join('/')), rat = p => p.textContent('#lrt'), src = p => p.textContent('#psrc');

const p = await open(390, 844);
await go(p, 'log'); await p.click('#lg-new'); await brew(p);
const v0 = await v(p), r0 = await rat(p), s0 = await src(p); ok(await p.isHidden('#lreset'), 'no Reset before a change: ' + v0);
await turn(p, '#w-dose', 90); ok(await v(p) !== v0 && await rat(p) !== r0 && await p.isVisible('#lreset'), 'Reset shows after a change: ' + await v(p));
ok(await p.evaluate(() => { const a = document.getElementById('lreset').getBoundingClientRect(), x = document.getElementById('lrt').closest('.rside').getBoundingClientRect(); return a.left >= x.left && a.right <= x.right && a.bottom <= x.bottom && document.documentElement.scrollWidth <= innerWidth }), 'Reset fits in the ratio box');
await p.click('#lreset'); await wait(600); ok(await v(p) === v0 && await rat(p) === r0 && await src(p) === s0 && await p.isHidden('#lreset'), 'Reset goes back to the start: ' + await v(p));
await turn(p, '#w-temp', -60); const t1 = (await v(p)).split('/')[2]; ok(t1 !== v0.split('/')[2] && await p.isHidden('#lreset'), 'another temperature is no reason for a Reset');
await turn(p, '#w-water', 90); await p.click('#lreset'); await wait(600); const e = (await v(p)).split('/'), w = v0.split('/'); ok(e[0] === w[0] && e[1] === w[1] && e[2] === t1, 'Reset leaves your own temperature alone: ' + e.join('/'));
await turn(p, '#w-water', 90); await p.click('.stages [data-p=setup]'); await p.selectOption('#f-m', 'aeropress'); await brew(p); await p.click('#lreset'); await wait(600); const ae = await v(p); await go(p, 'home'); await go(p, 'log'); await p.click('#lg-new'); await p.selectOption('#f-m', 'aeropress'); await brew(p);
ok(ae.split('/').slice(0, 2).join() === (await v(p)).split('/').slice(0, 2).join(), 'after another method, Reset takes the amounts of that method: ' + ae);
await go(p, 'edit-a'); await brew(p); ok(await p.isHidden('#lreset'), 'edit: no Reset at first'); await turn(p, '#w-dose', 90); await p.click('#lreset'); await wait(600); ok((await v(p)).startsWith('15/250/96'), 'edit: Reset goes back to the saved amounts: ' + await v(p));

// temperature range
for (const [w, h] of [[390, 844], [320, 568], [820, 1180], [1180, 820]]) { const q = await open(w, h); await go(q, 'log'); await q.click('#lg-new');
  for (const ro of ['', 'light', 'dark']) { await q.selectOption('#f-ro', { index: ['', 'light', 'dark'].indexOf(ro) }); await brew(q);
    const o = await q.evaluate(() => { const t = document.getElementById('tmh'), c = getComputedStyle(t), x = t.querySelector('b'), r = t.getBoundingClientRect(), n = document.getElementById('n-temp').getBoundingClientRect(), k = document.createRange(); k.selectNodeContents(x); const g = k.getBoundingClientRect(); return { box: c.borderTopWidth, bg: getComputedStyle(x).backgroundColor, fits: g.left >= n.right && g.right <= innerWidth && [...t.children].every(e => e.scrollWidth <= t.clientWidth + 1), txt: t.innerText.replace(/\s+/g, ' ') } });
    ok(o.box === '0px' && o.bg === 'rgba(0, 0, 0, 0)' && o.fits, `${w} px: range without a box: ${o.txt}` + (o.fits ? '' : ' (too wide)')); if (process.env.SHOTS && !ro) await q.screenshot({ path: `${process.env.SHOTS}/log-${w}.png` }); await q.click('.stages [data-p=setup]') }
  // steps
  for (const [pg, pre] of [['log', '#lg-new'], ['recipe-v60'], ['recipe-espresso'], ['matcha-matcha'], ['recipe-phinegg']]) { await go(q, 'home'); await go(q, pg); if (pre && await q.$(pre)) await q.click(pre); await wait(100);
    const s = await q.evaluate(() => { const e = document.querySelector('.stages'); if (!e) return null; const r = e.getBoundingClientRect(), f = e.querySelector('button').getBoundingClientRect(), l = [...e.querySelectorAll('button')].at(-1).getBoundingClientRect(); return { n: e.querySelectorAll('button').length, w: Math.round(l.right - f.left), off: Math.round(Math.abs(f.left + l.right - document.documentElement.clientWidth) / 2), over: l.right > r.right + 1 || f.left < r.left - 1 } });
    if (!s) { ok(false, pg + ' has no steps'); continue }
    if (w >= 700) ok(s.w <= (s.n > 3 ? 700 : 560) && s.off <= 2 && !s.over, `${w} px, ${pg}: ${s.n} steps, ${s.w} px wide, centred`); else ok(!s.over && s.off <= 2, `${w} px, ${pg}: steps fit`); if (process.env.SHOTS && w >= 700) await q.screenshot({ path: `${process.env.SHOTS}/${pg}-${w}.png` }) }
  await q.context().close() }
ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0);
