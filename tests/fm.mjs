// 0.22.0: filter machines: pick your machine, steps and tips that fit it, a generic one for basic machines, and old Moccamaster brews stay as they are.
// Run: node tests/fm.mjs   (exit code 1 on any failed check)
import { launch } from './lib/browser.mjs';
import fs from 'fs';
const HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), HOOK = "track('app_open',{...(CO?", b = await launch(), F = 'http://sweet.test/';
const DATA = JSON.parse(fs.readFileSync(new URL('../data/filter-machines.json', import.meta.url), 'utf8'));
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
async function open(prof, { brews = [], w = 390, h = 844 } = {}) {
  const x = await b.newContext({ viewport: { width: w, height: h } }), p = await x.newPage(); p.setDefaultTimeout(4000); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => { const u = r.request().url(); if (u.startsWith(F) && !/\.json/.test(u)) return r.fulfill({ contentType: 'text/html', body: HTML.replace(HOOK, 'window.T={FMX,FMG,fmRec,fmOf,mName,myFM,advise,gearMatch,RECIPES,S};' + HOOK) }); return r.abort() });
  await p.addInitScript(({ prof, brews }) => { if (localStorage.getItem('t')) return; localStorage.setItem('t', 1); localStorage.setItem('ss.beta', '1'); localStorage.setItem('mygrind.v1', JSON.stringify({ gear: [], rs: {}, brews, prof: { done: 1, ts: 1, grinders: ['Niche Zero'], ...prof } })) }, { prof, brews });
  await p.goto(F + '#home'); await p.waitForTimeout(300); return p }
const go = async (p, h) => { await p.evaluate(h => { location.hash = h }, h); await p.waitForTimeout(250) }, txt = (p, s = '#app') => p.$eval(s, e => e.textContent.replace(/\s+/g, ' ').trim());
const prof = p => p.evaluate(() => T.S.prof), last = p => p.evaluate(() => T.S.brews.slice().sort((a, c) => c.ts - a.ts)[0]);
const slide = (p, id, v) => p.$eval('#sl-' + id, (e, v) => { e.value = v; e.dispatchEvent(new Event('input')) }, v);

// people who had the Moccamaster keep it
const old = { id: 'o', ts: 5, method: 'moccamaster', rk: 'moccamaster', dose: 30, water: 500, temp: '', grind: '45', grinder: 'Niche Zero', roast: '', coffee: '', roaster: '', notes: '', stars: 0, rated: true, taste: { strength: 0, flavor: 1, finish: 0 } };
let p = await open({ methods: ['moccamaster'] }, { brews: [old] });
ok(await p.evaluate(() => T.myFM()) === 'Moccamaster', 'an existing Moccamaster user still has a Moccamaster');
await go(p, 'my-brews'); ok(/Moccamaster/.test(await txt(p)), 'an old brew is still called Moccamaster');
await go(p, 'brew-o'); ok(/Moccamaster/.test(await txt(p, 'h1')), 'also on its own page'); await p.click('#again'); await p.waitForTimeout(300);
ok(await txt(p, 'h1') === 'Moccamaster' && await p.evaluate(() => document.querySelector('#in-fm').value) === 'Moccamaster', 'Brew again uses the Moccamaster');
await go(p, 'recipe-moccamaster'); await p.click('.stages [data-p=brew]'); ok(/#4/.test(await txt(p, '#prep')) && /Water comes after 30 sec/.test(await txt(p, '#steps')), 'the Moccamaster recipe is unchanged');

// every machine, every amount, on Setup, in the steps and in the beginner's guide
p = await open({ methods: ['v60'] });
ok(await p.evaluate(() => T.myFM() === T.FMG), 'nothing picked: the generic machine');
const all = await p.evaluate(() => { const bad = []; let n = 0; for (const k of Object.keys(T.FMX)) for (const w of [50, 250, 450, 455, 500, 750, 1000, 1250, 1500]) { n++; const r = T.fmRec(T.RECIPES.moccamaster, k, w, w * 0.06), s = JSON.stringify(r); if (/undefined|NaN|null/.test(s) || !r.prep.length || !r.steps.length || !r.finish || !r.by) bad.push(k + w) } return { n, bad, names: Object.keys(T.FMX) } });
ok(!all.bad.length && all.n === 63, `${all.n} machine and amount pairs are complete ${all.bad}`);
ok(all.names.join() === Object.keys(DATA.machines).join() && Object.values(DATA.machines).every(m => m.sources.length), 'every machine has a source in data/filter-machines.json');
const prep = (k, w) => p.evaluate(([k, w]) => T.fmRec(T.RECIPES.moccamaster, k, w, w * 0.06).prep.join(' '), [k, w]);
ok(/green basket.*3 pulses/.test(await prep('Fellow Aiden', 450)) && /blue basket.*1 pulse\./.test(await prep('Fellow Aiden', 500)), 'Aiden: cone basket up to 450 ml, flat basket above');
ok(/half pot/.test(await prep('Moccamaster KBG Select', 750)) && /a full pot/.test(await prep('Moccamaster KBG Select', 800)), 'KBG Select: half pot up to 750 ml');
ok(/to 0.5 litre/.test(await prep('Wilfa Performance', 500)) && /to 1.25 litre/.test(await prep('Wilfa Performance', 1500)), 'Wilfa: the dial follows the amount');
ok(/Small pots/.test(await prep('Generic filter machine', 250)) && !/Small pots/.test(await prep('Generic filter machine', 500)), 'generic: a word about small pots');

// tips
const tips = await p.evaluate(() => { const bad = []; let n = 0, mach = {}; for (const k of [...Object.keys(T.FMX), 'My own machine']) for (const grind of ['45', '', '0', '50']) for (let s = -2; s <= 2; s++) for (let f = -2; f <= 2; f++) for (let a = -2; a <= 2; a++) { n++;
  const q = { method: 'moccamaster', fmach: k, dose: 30, water: 500, temp: '', grind, grinder: 'Niche Zero', roast: '' }, r = T.advise(q, { strength: s, flavor: f, finish: a }), ch = ['dose', 'water', 'grind'].filter(x => String(r.next[x]) !== String(q[x]));
  if (!s && !f && !a) { if (!r.good) bad.push('good'); continue } if (ch.length > 1 || r.out.length > 2 || !r.out[0].why || r.next.temp != null || /undefined|NaN|Pour more/.test(JSON.stringify(r))) bad.push([k, grind, s, f, a, JSON.stringify(r)].join(' '));
  r.out.filter(o => o.k === 'Machine').forEach(o => { (mach[k] = mach[k] || new Set()).add(o.x) }) } return { n, bad, mach: Object.fromEntries(Object.entries(mach).map(([k, v]) => [k, [...v].join(' ')])) } });
ok(!tips.bad.length, `${tips.n} tastings: one change each ${tips.bad.slice(0, 2)}`);
ok(/a little higher.*a little lower|a little lower.*a little higher/.test(tips.mach['Fellow Aiden']) && /bloom time a little longer/.test(tips.mach['Sage Luxe Brewer']) && /hot plate/.test(tips.mach['Generic filter machine']) && /hot plate/.test(tips.mach['My own machine']), 'the second tip fits the machine');

// picking a machine in the recipe
await go(p, 'suggestions'); ok(/Filter machine/.test(await txt(p)) && !/Moccamaster/.test(await txt(p)), 'Recipe suggestions says Filter machine');
await go(p, 'recipe-moccamaster'); ok(await txt(p, 'h1') === 'Standard filter coffee' && /Set by machine/.test(await txt(p, '#facts')), 'generic recipe');
await p.selectOption('#in-fm', 'Fellow Aiden'); await p.waitForTimeout(150); ok(await txt(p, 'h1') === 'Fellow Aiden' && /96/.test(await txt(p, '#facts')) && /brew profile/.test(await txt(p, '#facts')), 'Fellow Aiden: its temperature shows');
await p.click('.stages [data-p=brew]'); ok(/Fellow’s own/.test(await txt(p, '#bw-by')) && /dial to start/.test(await txt(p, '#steps')) && !/[Ss]tir/.test(await txt(p, '#steps')), 'its own steps');
await p.click('#gdgo'); ok(!/kettle/i.test(await txt(p, '#gbody')) && /brew profile/.test(await txt(p, '#gbody')), 'guided: its settings, no kettle'); await p.click('#gnx'); await p.click('#gstart'); await p.waitForTimeout(150); ok(await p.isVisible('#anim svg'), 'the timer runs');
await p.click('#gx'); await p.click('.stages [data-p=result]'); await slide(p, 'flavor', 1); ok(/coarser/i.test(await txt(p, '#adv')) && /a little lower/.test(await txt(p, '#adv')), 'too bitter: coarser first, then a lower temperature');
await p.click('#tolog'); await p.waitForTimeout(300); const l = await last(p); ok(l.fmach === 'Fellow Aiden' && l.method === 'moccamaster', 'the brew remembers the machine'); ok(/Fellow Aiden/.test(await txt(p, 'h1')), 'and is called after it');
await go(p, 'edit-' + l.id); await p.click('.stages [data-p=result]'); await p.click('#sv'); await p.waitForTimeout(300); ok((await last(p)).fmach === 'Fellow Aiden', 'editing keeps the machine');

// beginner's guide
await go(p, 'easy-moccamaster'); ok(await p.inputValue('#ez-fm') === 'Fellow Aiden' && /500 ml/.test(await txt(p)), 'the guide knows the machine'); await p.selectOption('#ez-fm', 'Generic filter machine'); await p.click('#ez-go'); ok(/125 to 150 ml/.test(await txt(p)), 'generic: cups on the machine are small');
for (let i = 0; i < 12 && !(await p.$('.ezf')); i++) { if (await p.isVisible('#ez-st').catch(() => false)) await p.click('#ez-st'); await p.click('#ez-nx') } await p.click('.ezf [data-k=weak]'); await p.click('#ez-sv'); await p.waitForTimeout(300); ok((await last(p)).fmach === 'Generic filter machine' && /Filter machine/.test(await txt(p, 'h1')), 'saved as Filter machine');

// My equipment and the search
p = await open({ methods: [] }); await go(p, 'profile'); ok(!(await p.$('#fmi')), 'no machine field without the method');
await p.fill('#pmi', 'filter machine'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); ok((await prof(p)).methods.join() === 'moccamaster' && await p.inputValue('#fmi') === '', 'new user: Filter machine opens an empty search'); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(250); ok(await p.$$eval('#fmbox [data-m]', a => a.map(x => x.dataset.m).join()) === 'Generic filter machine' && !await p.isVisible('#fmi'), 'new user: Filter machine starts as generic');
const pick = async t => { if (!await p.isVisible('#fmi')) await p.click('#fmbox .seg .add'); await p.fill('#fmi', t); await p.keyboard.press('Enter'); await p.waitForTimeout(300) };
await pick('breville luxe brewer'); ok((await prof(p)).fmach === 'Sage Luxe Brewer', 'Breville name finds the Sage');
await pick('Melitta Epour'); ok((await prof(p)).fmach === 'Melitta Epour' && /look up your machine/.test(await txt(p, '#toast')), 'an unknown machine can be added');
await go(p, 'recipe-moccamaster'); ok(await p.inputValue('#in-fm') === 'Melitta Epour' && await txt(p, 'h1') === 'Melitta Epour', 'and gets the generic recipe'); await p.click('.stages [data-p=brew]'); ok(/125 to 150 ml/.test(await txt(p, '#prep')), 'with the generic steps');
const M = await p.evaluate(() => ['fellow aiden', 'aiden', 'moccamaster', 'mocca master', 'technivorm', 'moccamaster kbg select', 'wilfa performance', 'sage precision brewer', 'filter machine', 'wilfa svart', 'sage barista express'].map(t => { const m = T.gearMatch(t, 'method'); return m && m.sure ? m.kind + ':' + m.label : '?' }));
ok(M.join() === 'fm:Fellow Aiden,fm:Fellow Aiden,fm:Moccamaster,fm:Moccamaster,fm:Moccamaster,fm:Moccamaster KBG Select,fm:Wilfa Performance,fm:Sage Precision Brewer,method:Filter machine,grinder:Wilfa Svart,machine:Sage Barista Express', 'typed names end up right: ' + M);
await go(p, 'profile'); if (await p.isVisible('#pmadd')) await p.click('#pmadd'); await p.fill('#pmi', 'fellow aiden'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); ok((await prof(p)).fmach === 'Fellow Aiden' && /your filter machine/.test(await txt(p, '#toast')), 'a machine typed as method goes to its own field');

// °F, narrow screens, copyright
for (const w of [320, 390, 1180]) { const q = await open({ methods: ['moccamaster'], fmach: 'Moccamaster KBG Select' }, { w }); for (const h of ['recipe-moccamaster', 'easy-moccamaster', 'profile', 'settings']) { await go(q, h); ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('#app').scrollWidth <= document.querySelector('#app').clientWidth), `${h} fits at ${w}`) } }
await go(p, 'settings'); ok(/© 2026 Erwin Halderman/.test(await txt(p, '#copyr')), 'copyright in Settings');
const line = "© 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code."; ok(['index.html', 'auth.js', 'sw.js'].every(f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').slice(0, 200).includes(line)), 'copyright line on top of the code');
ok(!errs.length, 'no page errors ' + errs.slice(0, 3)); await b.close(); process.exit(fail ? 1 : 0);
