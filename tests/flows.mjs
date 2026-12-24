// Whole flows from start to saved brew (22 Dec 2026). Replaces the old ag, cx, es, gs, lg2, lt, mxs, pf, ro, tb, vr, wh and wl scripts.
// Run: node tests/flows.mjs   (exit code 1 on any failed check)
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const b = await chromium.launch({ args: ['--font-render-hinting=none'] }), U = new URL('../index.html', import.meta.url).href + '#';
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const prof = { methods: ['v60', 'aeropress', 'espresso', 'phin'], grinders: ['Wilfa Svart', 'Niche Zero'], done: 1, ts: 2 };
async function start(brews = []) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => errs.push(e.message));
  await p.goto(U + 'home'); await p.evaluate(d => localStorage.setItem('mygrind.v1', JSON.stringify(d)), { brews, gear: [], rs: {}, prof }); await p.reload(); await p.waitForTimeout(200);
  const w = ms => p.waitForTimeout(ms || 200), go = async h => { await p.goto(U + 'home'); await p.goto(U + h); await w() }, tab = async k => { await p.click(`.stages [data-p=${k}]`); await w() };
  const taste = async (k, v) => { await p.evaluate(([k, v]) => { const e = document.querySelector('#sl-' + k); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })) }, [k, v]); await w(100) };
  const pick = async (sel, t) => { await p.click(sel); await p.fill(sel, t); await w(100); await p.locator(sel).locator('xpath=..').locator('.cbx [role=option]').first().click(); await w() };
  return { p, w, go, tab, taste, pick, brews: () => p.evaluate(() => JSON.parse(localStorage.getItem('mygrind.v1')).brews), txt: s => p.textContent(s || 'main'), hash: () => p.evaluate(() => location.hash) } }

async function part(name, f) { try { await f() } catch (e) { ok(false, name + ' stopped: ' + e.message.split('\n').slice(0, 3).join(' ')) } }
await Promise.all([
  part('log a brew', async () => { const { p, go, tab, taste, pick, brews, txt, hash, w } = await start();
    await go('log'); if (await p.isVisible('#lg-new')) await p.click('#lg-new'); await w(); await p.selectOption('#f-m', 'aeropress'); await pick('#f-coffee', 'friedhats');
    const c = await p.inputValue('#f-coffee'); ok(c && (await p.inputValue('#f-roaster')) === 'Friedhats', 'log: picking a coffee fills its roaster: ' + c);
    await p.focus('#f-ro');/* a real tap moves the focus too */ await p.selectOption('#f-ro', 'light'); await p.selectOption('#f-grinder', 'Wilfa Svart'); await tab('brew');
    const v = async () => [await p.inputValue('#f-dose'), await p.inputValue('#f-water'), await p.inputValue('#f-temp')], v0 = await v(); ok(v0.every(x => +x > 0), 'log: starts with a full recipe ' + v0);
    await p.evaluate(() => { document.querySelector('#w-dose .wl').scrollTop += 36 * 3 }); await w(500); const v1 = await v(); ok(v1[0] !== v0[0], 'log: the coffee wheel changes the dose ' + v1);
    await tab('result'); await taste('strength', -1); await p.click('#sv'); await w(400); const s = (await brews())[0];
    ok(/^#brew-/.test(await hash()) && s.coffee === c && s.roaster === 'Friedhats' && s.method === 'aeropress' && s.roast === 'light' && s.grinder === 'Wilfa Svart' && String(s.dose) === v1[0] && s.rated, 'log: saved as filled in ' + [s.coffee, s.roaster, s.roast, s.grinder, s.dose]);
    ok((await txt()).includes(c), 'log: the saved brew opens') ;
    await go('log'); await p.click('#lg-new'); await w(); await p.selectOption('#f-m', 'aeropress'); await pick('#f-coffee', c); ok((await p.inputValue('#f-ro')) === 'light', 'log: same coffee again, roast remembered ' + await p.inputValue('#f-ro')) }),

  part('brew again', async () => { const { p, go, brews, txt, hash, w, tab } = await start([{ id: 'x1', ts: Date.now() - 1e6, method: 'aeropress', rk: 'aeropress', roaster: 'Friedhats', coffee: 'Kii AA', dose: 11, water: 200, temp: 96, grinder: 'Wilfa Svart', grind: '18', roast: 'light', rated: true, taste: { strength: 0, flavor: 0, finish: 0 } }]);
    await go('brew-x1'); await p.click('#again'); await w(400); ok(/^#recipe-/.test(await hash()) && (await p.inputValue('#in-cf')) === 'Kii AA' && (await p.inputValue('#in-g')) === 'Wilfa Svart', 'brew again: coffee and grinder filled in');
    ok(/11/.test(await p.inputValue('#in-d')) && /200/.test(await p.inputValue('#in-w')), 'brew again: same amounts'); await tab('result'); await p.click('#tolog'); await w(500); ok((await brews()).length === 2, 'brew again: saved as a new brew') }),

  part('v60 recipe', async () => { const { p, go, tab, taste, pick, brews, w } = await start();
    await go('recipe-v60'); await pick('#in-cf', 'guji'); const c = await p.inputValue('#in-cf'); await p.selectOption('#in-g', 'Wilfa Svart'); await w(); await p.click('#gt'); await w(300); await p.click('#gbox button[data-d="1"]'); await w();
    await tab('result'); await taste('flavor', 2); await p.click('#tolog'); await w(500); const s = (await brews())[0]; ok(s.coffee === c && s.grind && s.grinder === 'Wilfa Svart' && s.next, 'v60: saved with coffee, grind setting and advice: ' + [c, s.grind].join(', '));
    await go('recipe-v60'); await pick('#in-cf', c); const g = await p.textContent('#gt'); ok(/last|your/i.test(g) && g.includes(s.next.grind || s.grind), 'v60: grind setting comes back next time: ' + g);
    for (const k of ['apcold', 'apconc', 'fpcold', 'v60iced', 'moccamaster', 'phinegg']) { await go('recipe-' + k); for (const x of await p.$$eval('.stages button', a => a.map(b => b.dataset.p))) await tab(x); ok(!/undefined|NaN/.test(await p.textContent('#app')), k + ' opens on every tab') } }),

  part('espresso', async () => { const { p, go, tab, taste, brews, hash, txt, w } = await start();
    await go('recipe-espresso'); await p.selectOption('#in-g', 'Niche Zero'); await tab('shot'); await p.click('#go'); await w(1300); await p.click('#go'); await w(900); await taste('flavor', -1); await p.click('#again2'); await w(700);
    await p.click('#ownt'); await w(400); await taste('flavor', 0); await p.click('#tolog'); await w(600); const l = await brews();
    ok(/^#brew-/.test(await hash()) && l.length === 2 && l.every(x => x.method === 'espresso'), 'espresso: two shots saved'); await go('dial-' + (await p.evaluate(() => JSON.parse(localStorage.getItem('mygrind.v1')).brews[0].id))); ok(/shot/i.test(await txt()), 'espresso: dialling in page shows the shots') }),

  part('phin egg coffee', async () => { const { p, go, tab, taste, brews, txt, w } = await start();
    await go('recipe-phinegg'); await tab('result'); for (const [k, v] of [['sweet', 1], ['coffee', -1], ['tex', -1]]) await taste(k, v); await p.click('#tolog'); await w(500); const s = (await brews())[0];
    ok(s && s.rated && s.next && !/undefined|NaN/.test(await txt()), 'phin egg: saved with advice') }),
]);
ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0);
