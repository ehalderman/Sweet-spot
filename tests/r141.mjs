// Release 0.14.1: menu row without reopening, lists above the keyboard, double tap, matcha setup layout, button positions at the end of a guided brew.
// Run: node tests/r141.mjs   (exit code 1 on any failed check). SHOTS=dir saves pictures.
import { launch } from './lib/browser.mjs';
const b = await launch(), F = new URL('../index.html', import.meta.url).href + '#';
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const shot = async (p, n) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }) };
const SEED = { gear: [], rs: {}, prof: { methods: ['v60', 'aeropress'], grinders: ['Wilfa Svart'], done: 1, ts: 2 }, brews: [{ id: 'a', ts: 1, method: 'v60', coffee: 'Kii', roaster: 'Friedhats', dose: 15, water: 250, temp: 96 }] };
async function page(w, h, init) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  if (init) await p.addInitScript(init); await p.goto(F + 'home'); await p.evaluate(s => localStorage.setItem('mygrind.v1', JSON.stringify(s)), SEED); await p.reload(); await p.waitForTimeout(200); return p }

// 1. menu: the admin row is added to the same menu
{ const p = await page(390, 844);
  await p.route('**/*.supabase.co/**', async r => { const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }, u = r.request().url(); if (/is_admin/.test(u) && r.request().method() === 'POST') await new Promise(x => setTimeout(x, 300)); return r.fulfill({ status: 200, headers: H, contentType: 'application/json', body: /is_admin/.test(u) ? 'true' : '[]' }) });
  await p.evaluate(() => localStorage.setItem('mygrind.sess', JSON.stringify({ access_token: 'x', refresh_token: 'y', email: 'test', uid: 'u', expires_at: 4e9 }))); await p.reload(); await p.waitForTimeout(300);
  await p.click('#mnb'); await p.evaluate(() => { document.getElementById('menu').dataset.same = '1' }); const n = await p.$$eval('#menu li', l => l.length); await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.querySelectorAll('.mnu').length === 1 && document.getElementById('menu').dataset.same === '1') && (await p.$$eval('#menu li', l => l.length)) === n + 1 && /Usage stats/.test(await p.textContent('#menu li:last-child')), 'Usage stats joins the open menu');
  await p.click('#menu a[href="#stats"]'); await p.waitForTimeout(400); ok((await p.evaluate(() => location.hash)) === '#stats' && !(await p.$('#menu')), 'and it works');
  // 3. double tap
  ok(await p.evaluate(() => [...document.querySelectorAll('body *')].every(e => getComputedStyle(e).touchAction === 'manipulation')), 'no double-tap zoom anywhere, pinch allowed'); await p.context().close() }

// 2. lists above a simulated iPhone keyboard (visual viewport shrinks, the page does not)
{ const kb = () => { const t = new EventTarget(); t.height = innerHeight; t.scale = 1; t.offsetTop = 0; Object.defineProperty(window, 'visualViewport', { value: t }); window.KB = h => { t.height = document.documentElement.clientHeight - h; t.dispatchEvent(new Event('resize')) }; Object.defineProperty(navigator, 'userAgent', { value: 'iPhone' }) };
  for (const [w, h, k] of [[390, 844, 336], [375, 667, 260]]) { const p = await page(w, h, kb);
    for (const [hash, sel, pre] of [['profile', '#pmi', '#pmadd'], ['profile', '#pgs', '#pgadd'], ['matcha-matcha', '#mt-in'], ['recipe-v60', '#in-cf']]) {
      await p.goto(F + 'home'); await p.goto(F + hash); await p.waitForTimeout(150); if (pre && await p.isVisible(pre)) await p.click(pre); await p.click(sel); await p.evaluate(k => KB(k), k + 58); await p.waitForTimeout(500);/* what is left ends above the ✓ bar */
      await p.evaluate(s => new Promise(done => { let was = '', n = 0; const e = document.querySelector(s), look = () => { const now = e.getBoundingClientRect().top + ' ' + e.parentNode.querySelector('.cbx').offsetHeight; n = now === was ? n + 1 : 0; was = now; n < 20 ? requestAnimationFrame(look) : done() }; look() }), sel);/* on a busy computer the field is still gliding after 500 ms */
      const r = await p.evaluate(s => { const i = document.querySelector(s), c = i.parentNode.querySelector('.cbx'); c.scrollTop = 1e6; const R = e => e.getBoundingClientRect(), l = c.lastElementChild; return { list: R(c).bottom, last: R(l).bottom, h: R(c).height, top: R(i).top, app: R(app).top } }, sel);
      ok(r.last <= h - k - 64 && r.list <= h - k - 63 && r.h >= (sel === '#in-cf' ? 80 : 150) && r.top >= r.app, `${w}x${h} ${sel}: last option above the keyboard (list ${Math.round(r.h)} high)`); await shot(p, `kb-${w}-${sel.slice(1)}`);
      await p.evaluate(() => { document.activeElement.blur(); KB(0) }); await p.waitForTimeout(700); ok(await p.evaluate(() => app.style.paddingBottom === ''), sel + ': page is back to normal') }
    await p.context().close() } }

// 4-6, 9. matcha setup: text beside the numbers, nothing moves, button in view
for (const [w, h] of [[390, 844], [393, 660], [375, 667], [320, 568]]) { const p = await page(w, h);
  for (const k of ['matcha', 'matchalatte', 'matchaiced']) { await p.goto(F + 'matcha-' + k); await p.waitForTimeout(150);
    const g = () => p.evaluate(() => { const R = e => e.getBoundingClientRect(), rows = [...document.querySelectorAll('.mtv')].map(m => [R(m.querySelector('.ezv')), R(m.querySelector('.ezs'))]), pl = R(document.getElementById('mt-pl')), t = R(document.querySelector('.mtcu .ezs')); return { beside: rows.every(([a, c]) => c.left >= a.right && c.top < a.bottom) && t.left > pl.right && t.top < pl.bottom, x: rows.map(r => r[1].left).join() + '|' + pl.left + '|' + R(document.getElementById('mt-go')).top, go: R(document.getElementById('mt-go')).bottom, nav: innerHeight, wide: document.documentElement.scrollWidth > innerWidth || app.scrollWidth > app.clientWidth } });
    const a = await g(); await p.click('#mt-pl'); const c = await g(); await p.click('#mt-pl'); const d = await g(); await shot(p, `${k}-${w}x${h}`);
    ok(a.beside && c.beside && !a.wide && !d.wide, `${w}x${h} ${k}: texts beside the numbers`); ok(a.x === c.x && c.x === d.x, `${w}x${h} ${k}: nothing moves between 1, 1.5 and 2 cups ${a.x} ${c.x} ${d.x}`); if (w > 340 || k === 'matcha') ok(d.go <= d.nav, `${w}x${h} ${k}: button in view (${Math.round(d.go)} of ${Math.round(d.nav)})`) }
  await p.context().close() }

// 8. Back / Rate it where Back / Done were, also when the list was scrolled
for (const [w, h] of [[390, 844], [375, 560]]) { const p = await page(w, h);
  for (const k of ['v60', 'aeropress', 'frenchpress', 'moccamaster', 'phinegg']) for (const sc of [0, 1]) { await p.goto(F + 'home'); await p.goto(F + 'recipe-' + k); await p.waitForTimeout(150); if (!(await p.$('.stages [data-p=brew]'))) continue;
    await p.click('.stages [data-p=brew]'); await p.click('#gdgo'); await p.click('#gnx'); await p.click('#gstart'); for (let i = 0; i < 12 && !/Done/.test(await p.textContent('#gnx')); i++) await p.click('#gnx');
    await p.waitForTimeout(500); if (sc) { await p.evaluate(() => { app.scrollTop = 1e6 }); await p.waitForTimeout(60) }
    const pos = () => p.$$eval('#gbk,#gnx', a => a.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join() }).join(' | ')), t = () => p.textContent('#gnx');
    const x = await pos(); await p.click('#gnx'); await p.waitForTimeout(80); const y = await pos(); await shot(p, `done-${k}-${w}-${sc}`);
    ok(x === y, `${w}x${h} ${k}${sc ? ' scrolled' : ''}: "${await t()}" in the same place ${x} / ${y}`);
    ok(await p.evaluate(() => { const a = document.getElementById('gtb').getBoundingClientRect().bottom, e = document.querySelector('#gbody').children[1]; return !e || e.getBoundingClientRect().top >= a - 1 }), k + ': text starts below the buttons') }
  await p.context().close() }
ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0);
