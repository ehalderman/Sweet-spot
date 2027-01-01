// 0.39.0: new coffees from the shops (tools/coffee.mjs, add in data/stock.json), Belgian roasters, a heading per country in Find coffee.
// Run: node tests/be.mjs   (exit code 1 on any failed check). SHOTS=dir saves pictures.
import fs from 'fs'; import { launch } from './lib/browser.mjs'; import { judge, coffees, clean } from '../tools/coffee.mjs'; import { match, compare, get } from '../tools/stock.mjs';
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
// what counts as coffee
const J = (n, type = '', tags = [], sizes = [], body = '') => judge({ n, type, tags, sizes, body }, 'X');
for (const [w, j, o, r] of [['yes', J('Decaf | Ethiopië Gewassen', '', ['Coffee', 'Shop'], ['250 g']), 'Ethiopia, decaf', ''], ['yes', J('Rip Currant', '', ['Filter'], ['250g'], 'From Kenya'), 'Kenya', 'light'], ['yes', J('COLOMBIE EL PARAISO 250G', 'Café en grains'), 'Colombia', ''], ['yes', J('The Blend', 'Coffee', [], ['1 kg']), 'blend', ''],
  ['yes', J('XPL/07 Costa Rica Java Natural', 'coffee', [], ['250g']), 'Costa Rica', ''], ['yes', J('ESPRESSO - Uganda Kimuli', '', ['filter', 'espresso'], ['250g']), 'Uganda', 'espresso'], ['maybe', J('Fruity Washed', '', ['coffee'])], ['maybe', J('La Fruta', '', ['coffee'], [], 'From Kenya and Peru')],
  ['no', J('Comandante Grinder', '', ['Gear'])], ['no', J('Navy Tote Bag', '', ['Wear'])], ['no', J('Coffee subscription', 'Coffee')], ['no', J('Drip Bag Kenya Box', '', ['Coffee'])], ['no', J('Oolong from Thailand', '', ['Tea'])], ['no', J('Franke A600')], ['no', J('Colombia 250 g gemalen', 'coffee')]])
  ok(j.is === w && (w !== 'yes' || j.origin === o && j.roast === r), `${w}: ${j.name || 'left out'} [${j.origin || ''}|${j.roast || ''}]`);
ok(clean('*New* KENYA AA Roasters 250g', '') === 'Kenya AA Roasters' && clean('MOK Coffee - Kenya, SL28', 'MOK Coffee') === 'Kenya, SL28', 'names without weight, roaster, "new" and shouting');
ok(coffees([{ n: 'Kenya AA 250g', type: 'coffee', ok: false, u: 'a' }, { n: 'KENYA AA 1kg', type: 'coffee', ok: true, u: 'b' }]).yes.map(y => y.ok + y.u).join() === 'trueb', 'two sizes are one coffee, for sale if one is');
ok(match('Kimuli Washed Filter', [{ n: 'FILTER - Uganda Kimuli WASHED' }, { n: 'ESPRESSO - Uganda Kimuli WASHED' }]).length === 1 && match('Decaf Ethiopia', [{ n: 'Decaf | Ethiopië Gewassen' }]).length === 1 && !match('Brazil Santos', [{ n: 'Brazil Dutra' }]).length, 'same words in another order or language are the same coffee');
ok(compare([['Old']], [{ n: 'New', ok: true }], -1).out.join() === 'Old', 'an old list can be replaced when the shop clearly sells coffee');
ok(clean('L&amp;#8216;Or &amp; Co') === 'L‘Or & Co', 'double HTML codes are decoded');
{ const real = globalThis.fetch, w = []; let n = 0; const say = (status, h = {}) => new Response(status === 200 ? '{"a":1}' : '', { status, headers: h });
  globalThis.fetch = async () => n++ ? say(200) : say(429, { 'retry-after': '60' }); const a = await get('https://x.test/p', ms => w.push(ms)); ok(a?.a === 1 && w.join() === '60000', 'a busy shop is asked again after the time it names');
  n = 0; globalThis.fetch = async () => { n++; return say(429, { 'retry-after': '9999' }) }; const b = await get('https://x.test/p', ms => w.push(ms)); ok(b === null && n === 3 && w[1] === 70000, 'three tries, never longer than 70 seconds'); globalThis.fetch = real }
// the app
const b = await launch(), F = 'http://sweet.test/', HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace('route();fbButton();', () => 'window.T={ROASTERS,RINFO};route();fbButton();');
const open = async (timezoneId, stock) => { const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => { const u = r.request().url(); if (u.endsWith('data/stock.json')) return stock ? r.fulfill({ contentType: 'application/json', body: JSON.stringify(stock) }) : r.fulfill({ status: 404, body: '' }); return u.startsWith(F) ? r.fulfill({ contentType: 'text/html', body: HTML }) : r.abort() });
  await p.goto(F + '#home'); await p.evaluate(() => localStorage.setItem('mygrind.v1', JSON.stringify({ gear: [], rs: {}, brews: [], prof: { methods: ['v60'], grinders: ['Wilfa Svart'], done: 1, ts: 2 } }))); await p.goto(F + '#coffees'); await p.reload(); await p.waitForTimeout(300); return p };
const all = async p => { for (let i = 0; i < 40 && await p.$('#fcmore'); i++) { await p.evaluate(() => { const m = document.querySelector('#fcmore'); m && m.scrollIntoView() }); await p.waitForTimeout(50) } }, heads = p => p.$$eval('.fcco', e => e.map(x => x.textContent));
{ const p = await open('Europe/Brussels', { r: { 'Dees Koffie': { at: '2027-01-10', in: ['Brand New Lot', 'Fazenda Matao – Brazil'], out: [], add: [['Brand New Lot', 'Kenya', 1, 'light'], ['Fazenda Matao – Brazil', 'Brazil', 1, '']], u: {} }, 'Café Velvet': { at: '2027-01-10', in: [], out: [], add: 'x' } } });
  await all(p); const h = await heads(p); ok(h[0] === 'Belgium' && h.includes('Netherlands56 roasters') && h.includes('Germany2 roasters') && !h.includes('Other countries'), 'BE: Belgium on top, then a heading per country: ' + h.slice(0, 4)); ok(!(await p.$('#fchi')), 'BE: no hello from the Netherlands');
  const B = await p.evaluate(() => T.ROASTERS.filter(r => r.co === 'BE').map(r => [r.coffees.length, !!T.RINFO[r.name]?.web])); ok(B.length >= 20 && B.every(x => x[1]) && B.filter(x => x[0]).length >= 19, `${B.length} Belgian roasters, all with a website`);
  const t = await p.textContent('#fcl'); ok(!/Friedhats/.test(t) && /Brand New Lot/.test(t), 'other countries are folded; the new coffee from the weekly check is in the list');
  ok(await p.evaluate(() => T.ROASTERS.find(r => r.name === 'Dees Koffie').coffees.filter(c => /^(Brand New|Fazenda Matao)/.test(c[0])).length) === 2, 'a coffee we list is not added twice');
  if (process.env.SHOTS) { await p.locator('.fcf').last().scrollIntoViewIfNeeded(); await p.screenshot({ path: process.env.SHOTS + '/be.png' }) }
  await p.click('.fcf button[data-co="Germany"]'); await p.waitForTimeout(100); ok(/The Barn/.test(await p.textContent('#fcl')) && !/Friedhats/.test(await p.textContent('#fcl')) && await p.getAttribute('.fcf button[data-co="Germany"]', 'aria-expanded') === 'true', 'tap Germany: its roasters show');
  await p.click('.fcf button[data-co="Germany"]'); ok(!/The Barn/.test(await p.textContent('#fcl')), 'tap again: folded');
  await p.fill('#fq', 'friedhats'); await p.waitForTimeout(300); ok(/Friedhats Blend/.test(await p.textContent('#fcl')) && !(await p.$('.fcf')), 'searching shows coffees from every country');
  const w = await p.evaluate(() => document.documentElement.scrollWidth); ok(w <= 390, 'nothing sticks out'); await p.context().close() }
{ const p = await open('Europe/Amsterdam'); await all(p); const h = await heads(p); ok(h[0] === 'Netherlands' && h.some(x => /^Belgium19 roasters$/.test(x)), 'NL: Netherlands on top, Belgium below: ' + h.slice(0, 3)); await p.context().close() }
ok(!errs.length, 'no page errors ' + errs.slice(0, 3)); await b.close(); process.exit(fail ? 1 : 0);
