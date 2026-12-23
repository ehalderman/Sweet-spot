// Usage stats: methods and recipes opened, started, finished. And Cold brew is no longer listed as a method.
// Run: node tests/stats.mjs   (exit code 1 on any failed check). SHOTS=dir saves pictures.
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const fs = require('fs'), b = await chromium.launch(), F = 'http://sweet.test/#', HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const STATS = { methods: { aeropress: 7, matcha: 2 }, recipes: { aeropress: { open: 5, start: 3, done: 2 }, wac2023: { open: 1, start: 1, done: 0 }, espresso: { open: 4, start: 2, done: 1 }, matcha: { open: 2, start: 1, done: 1 } }, guides: { aeropress: { open: 6, start: 4, done: 4 } } };
async function page(prof, sess, brews = []) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); p.ev = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => { const u = r.request().url(), J = o => r.fulfill({ headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }, contentType: 'application/json', body: JSON.stringify(o) });
    if (u.startsWith('http://sweet.test/')) return r.fulfill({ contentType: 'text/html', body: HTML }); if (!/supabase/.test(u)) return r.abort();
    if (/\/events/.test(u) && r.request().method() === 'POST') p.ev.push(r.request().postDataJSON());
    return J(/admin_stats_recipes/.test(u) ? STATS : /admin_stats$/.test(u) ? { devices: 9, events: {} } : /is_admin/.test(u) ? true : []) });
  await p.addInitScript(({ prof, sess, brews }) => { Object.defineProperty(navigator, 'webdriver', { value: false }); if (localStorage.getItem('t')) return; localStorage.setItem('t', '1'); localStorage.setItem('ss.beta', '1');
    if (sess) localStorage.setItem('mygrind.sess', JSON.stringify({ access_token: 'x', refresh_token: 'y', email: 't@t.nl', uid: 'u', expires_at: 4e9 }));
    localStorage.setItem('mygrind.v1', JSON.stringify({ gear: [], rs: {}, prof: { methods: ['v60', 'espresso'], grinders: ['Wilfa Svart'], done: 1, ts: 2, ...prof }, brews })) }, { prof, sess, brews });
  await p.goto(F + 'suggestions'); await p.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 15000 }); await p.waitForTimeout(200); return p }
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

{ const p = await page({}, 1); await go(p, 'stats'); await p.waitForTimeout(400); // the stats page
  const g = await p.evaluate(() => { const h = [...document.querySelectorAll('#stb h3')].find(x => x.textContent === 'Methods and recipes'), out = []; for (let e = h?.nextElementSibling; e && e.tagName !== 'H3'; e = e.nextElementSibling) if (e.matches('.gsd')) out.push([...e.querySelectorAll('b,.gsd>.hint,tr')].map(x => [...(x.cells || [x])].map(c => c.textContent.trim()).join(' '))); return out });
  ok(g.map(x => x[0]).join() === 'AeroPress,Espresso machine,Matcha', 'most opened method first: ' + g.map(x => x[0]));
  ok(g[0]?.[1] === 'Method page opened by 7 phones' && g[1]?.[1] === 'Method page: not opened yet', 'method openings');
  ok(g[0]?.slice(3).join('; ') === 'Beginner’s guide 6 4 4 67%; Standard 5 3 2 40%; 2023 champion 1 1 0 0%', 'recipes under AeroPress: ' + g[0]?.slice(3).join('; '));
  ok(/^Classic 2 1 1/.test(g[2]?.[3] || ''), 'matcha recipes have their name');
  ok(!/started · finished/.test(await p.textContent('#stb')), 'old recipe table is gone');
  ok(await p.evaluate(() => { const a = document.querySelector('#app'); return a.scrollWidth <= a.clientWidth }), 'fits a phone');
  if (process.env.SHOTS) { await p.evaluate(() => [...document.querySelectorAll('#stb h3')].find(x => x.textContent === 'Methods and recipes').scrollIntoView()); await p.screenshot({ path: process.env.SHOTS + '/stats.png' }) } }
ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0);
