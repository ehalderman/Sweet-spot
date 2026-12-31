// Usage stats: methods and recipes opened, started, finished. And Cold brew is no longer listed as a method.
// Run: node tests/stats.mjs   (exit code 1 on any failed check). SHOTS=dir saves pictures.
import { launch } from './lib/browser.mjs';
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const fs = require('fs'), b = await launch(), F = 'http://sweet.test/#', HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const STATS = { methods: { aeropress: { total: 10, only: 4 }, matcha: { total: 2, only: 1 }, espresso: { total: 4, only: 0 }, coldbrew: { total: 1, only: 1 } }, recipes: { aeropress: { open: 2, done: 1 }, wac2023: { open: 1, done: 0 }, espresso: { open: 4, done: 1 }, matcha: { open: 1, done: 1 } }, guides: { aeropress: { open: 3, done: 2 } } };
const PEOPLE = { people: 20, looked: 3, gone: 7, by_day: { '2026-12-20': 4, '2026-12-23': 8 }, steps: { setup: 18, start: 6, finish: 5, save: 5, rate: 4 }, days2: 6, brew2: 2, again: 1, devices: { iphone: 12, computer: 3 }, from: { 'instagram.com': 5 }, countries: { NL: 9 }, errors: [{ m: 'x is undefined <b>', v: '0.22.4', n: 3, people: 1 }], error_phones: 1 };
const MAIN = { devices: 30, accounts: 2, events: { app_open: 40 }, taste: { good: 9, off: 3, after_off: 2, fixed: 1 }, guide: {}, suggestions: [{ kind: 'grinder', text: 'New one', status: 'new' }, { kind: 'grinder', text: 'Old one', status: 'done' }] };
async function page(prof, sess, brews = [], people = PEOPLE, ctx = {}, url) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, ...ctx })).newPage(); p.ev = []; p.asked = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', async r => { const u = r.request().url(), J = o => r.fulfill({ headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }, contentType: 'application/json', body: JSON.stringify(o) });
    if (u.startsWith('http://sweet.test/')) return r.fulfill({ contentType: 'text/html', body: HTML }); if (!/supabase/.test(u)) return r.abort();
    if (/\/events/.test(u) && r.request().method() === 'POST') p.ev.push(r.request().postDataJSON());
    if (/rpc\//.test(u) && r.request().method() === 'POST') { p.asked.push({ u, t: Date.now() }); if (/admin_/.test(u) && !/settings/.test(u)) await new Promise(f => setTimeout(f, 250)) }
    return J(/admin_stats_paths/.test(u) ? STATS : /admin_stats_people/.test(u) ? people : /admin_stats$/.test(u) ? MAIN : /admin_feedback$/.test(u) ? [{ id: 1, status: 'new', note: 'Fresh', at: '2026-12-24T08:00:00Z' }, { id: 2, status: 'done', note: 'Handled', at: '2026-12-23T08:00:00Z' }] : /is_admin/.test(u) ? true : []) });
  await p.addInitScript(({ prof, sess, brews }) => { Object.defineProperty(navigator, 'webdriver', { value: false }); if (localStorage.getItem('t')) return; localStorage.setItem('t', '1'); localStorage.setItem('ss.beta', '1');
    if (sess) localStorage.setItem('mygrind.sess', JSON.stringify({ access_token: 'x', refresh_token: 'y', email: 't@t.nl', uid: 'u', expires_at: 4e9 }));
    localStorage.setItem('mygrind.v1', JSON.stringify({ gear: [], rs: {}, prof: { methods: ['v60', 'espresso'], grinders: ['Wilfa Svart'], done: 1, ts: 2, ...prof }, brews })) }, { prof, sess, brews });
  await p.goto(F + 'suggestions', url || {}); await p.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 15000 }); await p.waitForTimeout(200); return p }
const go = async (p, h) => { await p.evaluate(h => { location.hash = h }, h); await p.waitForTimeout(250) };
const n = (p, name, k, v) => p.ev.filter(e => e.name === name && e.props[k] === v).length;

{ const p = await page(); // what is recorded
  await go(p, 'method-aeropress'); ok(n(p, 'method_open', 'm', 'aeropress') === 1, 'opening a method is recorded once');
  await go(p, 'matcha'); ok(n(p, 'method_open', 'm', 'matcha') === 1, 'matcha too');
  await go(p, 'recipe-espresso'); ok(n(p, 'recipe_view', 'rk', 'espresso') === 1 && !n(p, 'recipe_start', 'rk', 'espresso'), 'opening a recipe is not starting it');
  await p.evaluate(() => document.querySelector('#go').click()); await p.waitForTimeout(200); ok(n(p, 'recipe_start', 'rk', 'espresso') === 1, 'starting a shot counts as started');
  await p.evaluate(() => document.querySelector('#go').click()); await p.waitForTimeout(200); ok(n(p, 'shot_timed', 'rk', 'espresso') === 1, 'stopping it counts as finished');
  // cold brew
  const inLog = async () => { await go(p, 'home'); await go(p, 'log'); await p.evaluate(() => document.querySelector('#lg-new')?.click()); await p.waitForTimeout(150); return p.evaluate(() => [...document.querySelectorAll('#f-m option')].map(o => o.textContent)) };
  const o = await inLog(); ok(o.includes('AeroPress') && !o.includes('Cold brew'), 'Log a brew does not list Cold brew');
  await go(p, 'profile'); await p.click('#pmadd'); await p.waitForTimeout(200); const list = () => p.evaluate(() => [...document.querySelectorAll('[role=option]')].map(x => x.textContent.trim()).join('|'));
  let l = await list(); ok(/AeroPress/.test(l) && !/Cold brew/.test(l), 'My equipment does not list Cold brew');
  await p.fill('#pmi', 'cold brew'); await p.waitForTimeout(200); ok(/Cold brew/.test(await list()), 'typing it still finds it');
  await p.keyboard.press('Enter'); await p.waitForTimeout(300); ok(await p.evaluate(() => /Cold brew/.test(document.querySelector('#pm').textContent)), 'and adds it');
  ok((await inLog()).includes('Cold brew'), 'then it is in Log a brew'); await p.context().close() }

{ const p = await page({}, 0, [{ id: 'cb', ts: 1, method: 'coldbrew', coffee: 'Kii', dose: 50, water: 500 }]); await go(p, 'edit-cb');
  ok(await p.evaluate(() => document.querySelector('#f-m').selectedOptions[0].textContent) === 'Cold brew', 'an old cold brew keeps its method'); await p.context().close() }

{ const p = await page({}, 1); await go(p, 'stats'); await p.waitForSelector('.gsd .mt'); // the stats page
  const c = p.asked.filter(x => /admin_/.test(x.u) && !/settings|is_admin/.test(x.u)), last = Math.max(...c.map(x => x.t)), first = Math.min(...c.map(x => x.t));
  ok(c.length >= 6 && last - first < 200, 'the numbers are asked at the same time (' + (last - first) + ' ms apart)');
  const T = s => p.evaluate(s => document.querySelector(s).innerText.replace(/\s+/g, ' ').trim(), s), c1 = await T('.concl');
  ok(/20 people used Cupgrade\. 10 more phones only opened it/.test(c1) && /18 of 20 finished the setup/.test(c1) && /between “Finished the setup” \(18\) and “Started a brew” \(6\)/.test(c1) && /6 of 20 came back/.test(c1) && /75% of 12 rated brews/.test(c1) && /1 person ran into an error/.test(c1), 'conclusions: ' + c1);
  const bars = await p.$$eval('#stb .ub', a => a.filter(x => x.offsetParent).map(x => { const s = x.querySelector('span').getBoundingClientRect(), i = x.querySelector('i').getBoundingClientRect(), sp = x.querySelector('span'); return i.top >= s.bottom && sp.scrollWidth <= sp.clientWidth && i.width > 300 }));
  ok(bars.length > 9 && bars.every(Boolean), 'every label is readable, above its own bar: ' + bars.length);
  const vis = await T('#stb'); ok(/Fresh/.test(vis) && /New one/.test(vis) && !/Handled$|Old one/.test(vis) && !/x is undefined/.test(vis), 'new feedback and suggestions show, handled ones and errors are folded'); ok(/iPhone 12/.test(vis) && /5 people came before/.test(vis) && /instagram\.com 5/.test(vis), 'devices and where people come from');
  await p.click('.ufold[data-k=errors] summary'); ok(/1 person x is undefined <b> 0\.22\.4/.test(await T('.ufold[data-k=errors]')), 'errors unfold, as plain text'); await p.click('#sdays [data-d="7"]'); await p.waitForTimeout(700); ok(await p.$eval('.ufold[data-k=errors]', x => x.open) && !await p.$eval('.ufold[data-k=pops]', x => x.open), 'an open part stays open when you change the days');
  ok(await p.$$eval('.spark i', a => a.length) === 4, 'days without visits are in the chart');
  const g = await p.evaluate(() => { const h = [...document.querySelectorAll('#stb h3')].find(x => x.textContent === 'Methods and recipes'), out = []; for (let e = h?.nextElementSibling; e && e.tagName !== 'H3'; e = e.nextElementSibling) if (e.matches('.gsd')) out.push([...e.querySelectorAll('b,.gsd>.hint,tr')].map(x => [...(x.cells || [x])].map(c => c.textContent.trim()).join(' '))); return out });
  const names = g.map(x => x[1].trim().replace(/ \d+$/, ''));
  ok(names.slice(0, 4).join() === 'AeroPress,Espresso machine,Matcha,Cold brew', 'most opened method first: ' + names);
  const ny = await p.textContent('#notyet'); ok(names.length === 4 && ['V60', 'Filter machine', 'French press'].every(m => ny.includes(m)) && !/Moka pot|phin/.test(ny), 'methods nobody opened are one line, those under More are not: ' + ny);
  ok(g.map(x => x.length - 3).join() === '3,1,1,0', 'only recipes somebody opened: ' + g.map(x => x.length - 3));
  ok(g[0]?.[0].trim() === 'Opened Finished' && g[0]?.[1].trim() === 'AeroPress 10', 'the method shows just its total: ' + g[0]?.slice(0, 2));
  ok(g[0]?.slice(2, 5).join('; ') === 'Beginner’s guide 3 30% 2 67%; Standard 2 20% 1 50%; 2023 champion 1 10% 0 0%', 'recipes under AeroPress: ' + g[0]?.slice(2, 5).join('; '));
  ok(g[0]?.at(-1).trim() === 'Went no further 4 40%', 'who went no further: ' + g[0]?.at(-1));
  ok(/^Classic 1 50% 1 100%/.test(g[2]?.[2] || ''), 'matcha recipes have their name');
  ok(!/started · finished/.test(await p.textContent('#stb')), 'old recipe table is gone');
  ok(await p.evaluate(() => { const a = document.querySelector('#app'); return a.scrollWidth <= a.clientWidth }), 'fits a phone');
  if (process.env.SHOTS) { await p.evaluate(() => [...document.querySelectorAll('#stb h3')].find(x => x.textContent === 'Methods and recipes').scrollIntoView()); await p.screenshot({ path: process.env.SHOTS + '/stats.png' }) } }
{ const p = await page({}, 1, [], { people: 3, looked: 0, gone: 1, by_day: {}, steps: { setup: 2 } }); await go(p, 'stats'); await p.waitForSelector('.concl'); const c = await p.textContent('.concl'); ok(/3 people/.test(c) && /too few to draw conclusions/.test(c) && !/biggest drop/.test(c), 'too few people: no conclusions'); await p.context().close() }
{ const p = await page({}, 1, [], null); await go(p, 'stats'); await p.waitForSelector('.concl'); ok(/Could not load the numbers about people/.test(await p.textContent('.concl')) && await p.$('.gsd .mt'), 'without the new numbers the rest still shows'); await p.context().close() }
// what a visit records
const names = p => p.ev.map(e => e.name).join(), open = p => p.ev.find(e => e.name === 'app_open').props;
for (const [ua, d] of [['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari', 'iphone'], ['Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X)', 'ipad'], ['Mozilla/5.0 (Linux; Android 14; Pixel) Mobile', 'android'], ['Mozilla/5.0 (Linux; Android 14; Tab)', 'android_tablet'], ['Mozilla/5.0 (Windows NT 10.0)', 'computer'], ['Mozilla/5.0 (iPhone) Instagram 300', 'iphone']]) { const p = await page({}, 0, [], null, { userAgent: ua }); ok(open(p).dev === d && open(p).from === (/Insta/.test(ua) ? 'instagram.com' : undefined), 'device: ' + d + ' ' + (open(p).from || '')); await p.context().close() }
{ const p = await page({}, 0, [], null, {}, { referer: 'https://www.google.com/search?q=secret' }); ok(open(p).from === 'google.com', 'only the name of the site: ' + open(p).from);
  ok(!/first_/.test(names(p)), 'nothing yet'); await p.waitForTimeout(5200); ok(/first_look/.test(names(p)) && !/first_tap/.test(names(p)), '5 seconds without a tap'); await p.mouse.click(200, 5); await p.mouse.click(200, 5); await p.waitForTimeout(100); ok(p.ev.filter(e => e.name === 'first_tap').length === 1, 'one first tap');
  await p.evaluate(() => { for (let i = 0; i < 3; i++) dispatchEvent(new ErrorEvent('error', { message: 'Bad token "my secret note" here', lineno: 5, colno: 2 })); dispatchEvent(new ErrorEvent('error', { message: 'Load failed' })) }); await p.waitForTimeout(100); const e = p.ev.filter(e => e.name === 'app_error'); ok(e.length === 1 && e[0].props.m === 'Bad token “…” here (5:2)' && e[0].props.p === '#suggestions', 'an error once, without typed text or lost connections: ' + JSON.stringify(e.map(x => x.props))); await p.context().close() }
{ const p = await page({}, 0, [], null, {}, { referer: F.replace('#', 'recipes/v60.html') }); ok(open(p).from === 'our own pages', 'our recipe pages'); await p.context().close() }
ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0);
