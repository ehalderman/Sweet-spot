// Release 0.15.0: search lists (tap outside, hint, keyboard), account row, new roasters, matcha brands and tips.
// Run: node tests/r15.mjs   (exit code 1 on any failed check). SHOTS=dir saves pictures.
import { launch } from './lib/browser.mjs';
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const fs = require('fs'), b = await launch(), F = 'http://sweet.test/#';
// the app keeps its functions to itself: serve a copy that also hands them to this test
const HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace('route();fbButton();', () => 'window.T_={get S(){return S},allRoasters,roastInfo,MATTYPES,matName,MATREC,matBuy,matTip};route();fbButton();');
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const shot = async (p, n) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }) };
const SEED = { gear: [], rs: {}, prof: { methods: ['v60', 'espresso'], grinders: ['Wilfa Svart'], done: 1, ts: 2 }, brews: [{ id: 'a', ts: 1, method: 'v60', coffee: 'Kii', roaster: 'La Cabra', dose: 15, water: 250, temp: 96 }] };
async function page(opt, init) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, ...opt })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('http://sweet.test/') ? r.fulfill({ contentType: 'text/html', body: HTML }) : r.abort());
  if (init) await p.addInitScript(init); await p.goto(F + 'home'); await p.evaluate(s => localStorage.setItem('mygrind.v1', JSON.stringify(s)), SEED); await p.reload(); await p.waitForTimeout(200); return p }
const go = async (p, h) => { await p.goto(F + 'home'); await p.goto(F + h); await p.waitForTimeout(150) };
const list = p => p.evaluate(() => [...document.querySelectorAll('.cbx')].some(c => !c.hidden && c.offsetParent));

for (const touch of [false, true]) { const p = await page({ hasTouch: touch, isMobile: touch }), T = touch ? 'touch' : 'mouse', at = (x, y) => touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
  const mid = async s => { const r = await (await p.$(s)).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2] };
  // a coffee that was picked before comes back; the tap presses nothing
  await go(p, 'recipe-v60'); await p.fill('#in-cf', ''); await p.click('#in-cf'); await p.keyboard.type('Kii'); await p.waitForTimeout(60); await p.click('.cbx button[data-k="0"]'); const was = await p.inputValue('#in-cf'); ok(!!was, `${T}: picking still works (${was})`);
  await p.click('#in-cf'); await p.fill('#in-cf', 'zzz'); const h0 = await p.evaluate(() => location.hash); const m = await mid('#mnb'); await at(...m); await p.waitForTimeout(300);
  ok((await p.inputValue('#in-cf')) === was && !(await list(p)), `${T}: tap outside brings back the earlier coffee`); ok(!(await p.$('#menu')) && (await p.evaluate(() => location.hash)) === h0, `${T}: that tap doesn't press the menu button`);
  await at(...m); await p.waitForTimeout(300); ok(!!(await p.$('#menu')), `${T}: the next tap does`); await p.keyboard.press('Escape');
  // enter still adds; tapping outside doesn't
  await go(p, 'profile'); if (await p.isVisible('#pmadd')) await p.click('#pmadd'); await p.click('#pmi'); await p.fill('#pmi', 'Clever dripper'); await at(195, 60); await p.waitForTimeout(250);
  ok((await p.inputValue('#pmi')) === '' && !(await p.evaluate(() => (T_.S.prof.extra || []).length)), `${T}: nothing added after a tap outside`);
  if (await p.isVisible('#pmadd')) await p.click('#pmadd'); await p.fill('#pmi', 'Clever dripper'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); ok(await p.evaluate(() => (T_.S.prof.extra || []).includes('Clever dripper')), `${T}: Enter adds it`);
  // × is not "outside"
  if (await p.isVisible('#mach .seg .add')) await p.click('#mach .seg .add'); await p.fill('#mchi', 'gagg'); await p.click('.mach .cbx button[data-k="0"]'); await p.waitForTimeout(250); const mv = await p.textContent('#mach .seg'); await p.click('#mach .seg [data-m^=Gaggia]'); await p.waitForTimeout(200); ok(/Gaggia/.test(mv) && !/Gaggia/.test(await p.textContent('#mach')), `${T}: tapping a chosen machine removes it`);
  // hint
  await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(250);
  for (const s of ['#pmi', '#mchi', '#pgs']) { const a = { '#pgs': '#pgadd', '#pmi': '#pmadd', '#mchi': '#mach .seg .add' }[s]; if (a && await p.isVisible(a)) await p.click(a); await p.click(s); await p.waitForTimeout(60); ok(/Not in the list\? Type its name to add it\.$/.test(await p.evaluate(s => document.querySelector(s).parentNode.querySelector('.cbx').textContent, s)), `${T}: ${s} ends with the hint`); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(250) }
  ok(!(await p.$('#pwrap .acct')) && !/My account/.test(await p.textContent('#app')), T + ': no My account in My equipment');
  await p.context().close() }

// 0.15.1: the field glides up only as far as needed, the list ends just above the ✓ bar, also when the iPhone shifts the page
{ const kb = () => { const t = new EventTarget(); t.height = innerHeight; t.scale = 1; t.offsetTop = 0; Object.defineProperty(window, 'visualViewport', { value: t }); window.KB = (h, o) => { t.height = document.documentElement.clientHeight - h; t.offsetTop = o || 0; t.dispatchEvent(new Event('resize')) }; window.VT = t; window.scrollTo = () => { t.offsetTop = 0 }; Object.defineProperty(navigator, 'userAgent', { value: 'iPhone' }) };
  const p = await page({ viewport: { width: 402, height: 874 } }, kb), END = 478;/* sizes from Erwin's iPhone: the visible page ends at 478, the ✓ bar starts at 488 */
  for (const s of ['#mchi', '#pgs', '#pmi']) { await go(p, 'profile'); const a = { '#pgs': '#pgadd', '#pmi': '#pmadd', '#mchi': '#mach .seg .add' }[s]; if (a && await p.isVisible(a)) await p.click(a, { noWaitAfter: true }); else await p.click(s);
    await p.evaluate(() => { window.Y = []; const f = () => { Y.push(app.scrollTop); if (Y.length < 40) requestAnimationFrame(f) }; f() }); await p.waitForTimeout(60); await p.evaluate(e => KB(874 - e, 43), END); await p.waitForTimeout(1300);
    const r = await p.evaluate(s => { const i = document.querySelector(s), c = i.parentNode.querySelector('.cbx'), R = e => e.getBoundingClientRect(); c.scrollTop = 1e6; return { top: R(i).top - R(app).top, bottom: R(c).bottom, last: R(c.lastElementChild).bottom, h: R(c).height, jump: Math.max(...Y.slice(1).map((y, k) => y - Y[k])), moved: app.scrollTop } }, s);
    ok(r.top >= 33 && r.bottom <= END && r.bottom > END - 30 && r.last <= r.bottom && r.h > 200, `${s}: list ends just above the ✓ bar ${JSON.stringify(r)}`); ok(!r.moved || r.jump < r.moved / 2, `${s}: glides, no jump`); await shot(p, 'kb' + s.slice(1));
    await p.evaluate(() => { document.activeElement.blur(); KB(0) }); await p.waitForTimeout(700); ok(await p.evaluate(() => app.style.paddingBottom === ''), s + ': no empty room left under the page') }
  await go(p, 'profile'); await p.click('#pmadd'); await p.waitForTimeout(300); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(700); ok(await p.isVisible('#pmadd') && !(await p.isVisible('#pmi')), 'empty search: + Add comes back');
  await p.click('#pmadd'); await p.fill('#pmi', 'french'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  ok(await p.isVisible('#pmadd') && !(await p.isVisible('#pmi')) && await p.evaluate(() => T_.S.prof.methods.includes('frenchpress') && document.querySelector('#pm').lastElementChild.id === 'pmadd'), 'after adding: + Add behind the last method');
  await p.click('#pgadd'); await p.fill('#pgs', 'niche zero'); await p.keyboard.press('Enter'); await p.waitForTimeout(400); ok(await p.isVisible('#pgadd') && !(await p.isVisible('#pgs')), 'grinders work the same'); await p.context().close() }

// roasters and matcha
{ const p = await page({}); const R = await p.evaluate(() => ['Rush Rush', 'Caffènation', 'Bonanza Coffee Roasters', 'Koppi', 'Drop Coffee', 'Wakuli', 'Five Ways Coffee Roasters', 'Sprout Coffee Roasters', 'Moyee Coffee', 'Boot Koffie', 'La Cabra', 'The Barn', 'Coffee Collective', 'Tim Wendelboe'].map(n => [n, T_.allRoasters().find(r => r.name === n)?.coffees.size || 0]));
  ok(R.every(r => r[1]), 'coffees for all: ' + R.map(r => r.join(' ')).join(', ')); ok(await p.evaluate(() => T_.allRoasters().some(r => r.name === 'Chatwick Coffee Roasters')), 'Chatwick is in');
  ok(await p.evaluate(() => T_.roastInfo('Koppi', 'Halo Beriti').def === 'light' && T_.roastInfo('Coffee Collective', 'Kieni Espresso').def === 'espresso' && T_.roastInfo('La Cabra', 'Megadu').def === ''), 'roast only where the shop says so');
  for (const n of ['Rush Rush', 'Chatwick Coffee Roasters', 'Bonanza Coffee Roasters']) { await go(p, 'roaster-' + encodeURIComponent(n)); ok((await p.textContent('#app')).includes(n), n + ' page opens'); await shot(p, 'ro-' + n.slice(0, 4)) }
  await go(p, 'roaster-' + encodeURIComponent('Five Ways Coffee Roasters')); ok(/Yuzu Disco/.test(await p.textContent('#app')) && /Kinkerstraat 186/.test(await p.textContent('#app')), 'Five Ways: own coffees and both cafes');
  ok(await p.evaluate(() => { const n = T_.MATTYPES.map(T_.matName); return new Set(n).size === n.length && T_.MATREC.every(r => T_.MATTYPES.some(x => x.b === r.b && (!r.n || r.n.test(x.n)))) && T_.MATTYPES.filter(x => x.tag).every(x => x.u && !x.gen) }), 'matcha list is consistent');
  const v = { g: 2, w: 60, t: 80, wh: 30 }; const M = await p.evaluate(v => ({ good: T_.matBuy('good', '', 'AH Ceremonial matcha'), bit: T_.matBuy('bitter', '', 'AH Ceremonial matcha'), tip: T_.matTip('matcha', v, 'bitter', '', 'AH Ceremonial matcha'), other: T_.matBuy('bitter', '', 'Kaaoichi Ceremoniële matcha') }), v);
  ok(!M.good && /Kaaoichi/.test(M.bit) && /Simon L/.test(M.bit) && /softer matcha/.test(M.tip) && !M.other, 'supermarket matcha: better ones only when the taste is off'); await go(p, 'suggestions'); await shot(p, 'methods'); await go(p, 'matcha'); await shot(p, 'matcha'); await p.context().close() }
ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0);
