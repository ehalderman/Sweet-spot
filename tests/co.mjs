// 0.19.0: country from the time zone, own roasters first, hello from the Netherlands, °F, countries in stats.
// Run: node tests/co.mjs   (exit code 1 on any failed check). SHOTS=dir saves pictures.
import { launch } from './lib/browser.mjs';
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const fs = require('fs'), b = await launch(), F = 'http://sweet.test/#';
const HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace('route();fbButton();', () => 'window.T_={get S(){return S},allRoasters,coffeeList,tzCountry,COUNTRIES,inF,shopOpen,S_,get CO(){return CO}};route();fbButton();');
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const shot = async (p, n) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }) };
const SEED = { gear: [], rs: {}, prof: { methods: ['v60', 'espresso'], grinders: ['Wilfa Svart'], done: 1, ts: 2 }, brews: [{ id: 'a', ts: 1, method: 'v60', coffee: 'Kii', roaster: 'La Cabra', dose: 15, water: 250, temp: 94, notes: 'I used 90 °C' }] };
async function page(timezoneId) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('http://sweet.test/') ? r.fulfill({ contentType: 'text/html', body: HTML }) : r.abort());
  await p.goto(F + 'home'); await p.evaluate(s => localStorage.setItem('mygrind.v1', JSON.stringify(s)), SEED); await p.reload(); await p.waitForTimeout(200); return p }
const go = async (p, h) => { await p.goto(F + 'home'); await p.goto(F + h); await p.waitForTimeout(200) }, txt = (p, s = '#app') => p.evaluate(s => document.querySelector(s).innerText.replace(/\u00a0/g, ' '), s);

// Netherlands: as before
{ const p = await page('Europe/Amsterdam'); await go(p, 'coffees');
  ok(await p.evaluate(() => T_.CO) === 'NL' && !(await p.$('#fchi')), 'NL: guessed, no hello');
  ok(/^\d+ coffees in stock at \d+ roasters/m.test(await txt(p)) && !/Dutch roasters/.test(await txt(p)), 'no longer calls every roaster Dutch');
  const R = await p.evaluate(() => T_.allRoasters().map(r => r.co)), i = R.findIndex(c => c !== 'NL'); ok(R.length >= 70 && i === R.filter(c => c === 'NL').length && R.every(Boolean), `NL: ${i} Dutch first, then ${R.length - i} others`);
  await p.fill('#fq', 'Kii'); await p.waitForTimeout(300); ok(/AARHUS, DENMARK/i.test(await txt(p, '#fcl')), 'a roaster abroad shows its country');
  await go(p, 'brew-a'); ok(/94 °C/.test(await txt(p)) && !/°F/.test(await txt(p)), 'NL: °C'); await p.context().close() }

// Germany: own first, hello once
{ const p = await page('Europe/Berlin'); await go(p, 'coffees'); ok(!(await p.$('#fchi')), 'DE: enough roasters of its own, so no hello');
  ok((await p.$$eval('.fcco', e => e.map(x => x.textContent)))[0] === 'Germany' && /^19grams/.test((await p.textContent('.fcl .fgl')).trim()), 'DE: Germany on top'); await shot(p, 'de');
  ok(await p.evaluate(() => T_.allRoasters().find(r => r.name === T_.coffeeList().find(c => c.g !== 'Your coffees').r)?.co === 'DE'), 'DE: brew setup starts with German coffees, after your own');
  await p.click('#fq-f'); await p.click('.fsh [data-g=rco] [data-v=DE]'); await p.click('#fs-go'); await p.waitForTimeout(200); ok(/19grams/i.test(await txt(p, '#fcl')) && !/Friedhats/i.test(await txt(p, '#fcl')) && !(await p.$('.fcco')), 'filter by roaster country'); await p.context().close() }
// a country with one or two roasters still gets the hello
{ const p = await page('Europe/Copenhagen'); await go(p, 'coffees');
  ok(await p.isVisible('#fchi') && /Hello from the Netherlands/.test(await txt(p, '#fchi')), 'DK: hello on top of Find coffee');
  await p.click('.fci'); await p.waitForTimeout(200); await p.goBack(); await p.waitForTimeout(200); ok(await p.isVisible('#fchi'), 'stays during this visit'); await p.reload(); await go(p, 'coffees'); ok(await p.isVisible('#fchi'), 'and on the next visit, until they tap');
  await p.click('#hi-s'); await p.waitForTimeout(100); ok(await p.isVisible('#srf') && !(await p.$('#fchi')), 'Suggest a roaster opens the form'); await p.click('#sr-x');
  await p.reload(); await go(p, 'coffees'); ok(!(await p.$('#fchi')), 'hello never comes back'); await p.context().close() }

// a country without roasters
{ const p = await page('Europe/Madrid'); await go(p, 'coffees'); ok(await p.isVisible('#fchi') && !(await p.$('.fcco')), 'ES: hello, no empty heading'); await p.click('#hi-x'); ok(!(await p.$('#fchi')), 'Got it closes it'); await p.reload(); await go(p, 'coffees'); ok(!(await p.$('#fchi')), 'and it stays closed'); await p.context().close() }

// United States: °F everywhere, °C kept in the data
{ const p = await page('America/Chicago'); await go(p, 'brew-a'); const t = await txt(p);
  ok(/201 °F/.test(t) && !/94 °C/.test(t), 'US: 94 °C shows as 201 °F'); ok(/I used 90 °C/.test(t), 'a note stays as typed');
  const left = [], W = ['recipe-v60', 'easy-v60', 'matcha-matcha', 'champion-2024', 'champion-2010', 'log', 'recipe-phinblack', 'recipe-espresso', 'suggestions', 'method-espresso', 'edit-a', 'recipe-aeropress'];
  for (const h of W) { await go(p, h); if (/°C/.test(await p.evaluate(() => { const c = app.cloneNode(true); c.querySelectorAll('textarea').forEach(t => t.remove()); return c.textContent }))) left.push(h) } ok(!left.length, 'no °C left on ' + W.length + ' pages: ' + left);
  await go(p, 'recipe-v60'); ok(/\d{3}(–\d{3})? °F/.test(await txt(p)), 'recipe setup in °F'); await shot(p, 'us');
  ok(await p.evaluate(() => T_.S.brews[0].temp) === 94, 'the saved brew keeps °C');
  await go(p, 'coffees'); ok(/Onyx/.test(await p.textContent('.fcl .fgl')), 'US: Onyx on top');
  await p.click('#mnb'); await p.waitForTimeout(250); await p.click('#menu a[href="#settings"]'); await p.waitForTimeout(300); ok(/United States · °F/.test(await txt(p, '.list')), 'Settings shows the country and unit'); await p.click('.list a[href="#country"]'); await p.waitForTimeout(300); ok(await p.inputValue('#co-s') === 'US' && (await txt(p, '#co-t .on')) === '°F', 'menu page: United States, °F'); await shot(p, 'country');
  await p.click('#co-t [data-t=C]'); ok((await txt(p, '#co-t .on')) === '°C', 'switch to °C'); await go(p, 'brew-a'); ok(/94 °C/.test(await txt(p)), '°C again');
  await go(p, 'country'); await p.selectOption('#co-s', 'NL'); await p.reload(); ok(await p.evaluate(() => T_.CO) === 'NL', 'a picked country stays'); await go(p, 'coffees'); ok(!(await p.$('#fchi')), 'NL picked: no hello'); await p.context().close() }

// helpers
{ const p = await page('UTC'); ok(await p.evaluate(() => T_.CO) === '' && !(await (await go(p, 'coffees'), p.$('#fchi'))), 'unknown time zone: nothing changes');
  await go(p, 'country'); ok(await p.inputValue('#co-s') === '', 'unknown: asks to pick');
  const r = await p.evaluate(() => ({ n: T_.COUNTRIES.length, z: ['Asia/Calcutta', 'Europe/Kiev', 'America/Argentina/Buenos_Aires', 'America/Indiana/Indianapolis', 'Europe/London', 'Europe/Brussels', 'x', 'Asia/Saigon'].map(T_.tzCountry).join(), f: ['90 to 96 °C', '75–80\u00a0°C', '1 g · 50 ml · 80 °C'].map(T_.inF).join('|') }));
  ok(r.n > 240 && r.z === 'IN,UA,AR,US,GB,BE,,VN', 'time zones: ' + r.n + ' countries, ' + r.z); ok(r.f === '194 to 205 °F|167–176\u00a0°F|1 g · 50 ml · 176 °F', r.f);
  await p.clock.setFixedTime(new Date('2026-12-23T08:30:00Z')); const o = await p.evaluate(() => [T_.shopOpen(T_.S_('a', '', 'Amsterdam', 'Mo-Su 9-17')).open, T_.shopOpen(T_.S_('a', '', 'London', 'Mo-Su 9-17')).open]); ok(o[0] && !o[1], 'open now: 9:30 in Amsterdam, 8:30 in London'); await p.context().close() }

ok(!errs.length, 'no page errors ' + errs.slice(0, 3)); await b.close(); process.exit(fail ? 1 : 0);
