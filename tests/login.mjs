// Sign-in fields that password apps recognise, the eye on passwords, and ratio level with the arrow.
// Run: node tests/login.mjs   (exit code 1 on any failed check)
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const fs = require('fs'), b = await chromium.launch(), F = 'http://sweet.test/#';
const HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const SEED = { gear: [], rs: {}, prof: { methods: ['v60', 'espresso', 'aeropress'], grinders: ['Wilfa Svart'], done: 1, ts: 2 }, brews: [] };
let login = null, put = null, slow = 0;
async function page(opt, hash) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, ...opt })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', async r => { const u = new URL(r.request().url()), J = (o, s = 200) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
    if (u.host === 'sweet.test') return r.fulfill({ contentType: 'text/html', body: HTML });
    if (u.pathname === '/auth/v1/token') { login = JSON.parse(r.request().postData()); return J({ error_description: 'Invalid login credentials' }, 400) }
    if (u.pathname === '/auth/v1/user') { if (r.request().method() === 'PUT') put = JSON.parse(r.request().postData()); else await new Promise(f => setTimeout(f, slow)); return J({ id: 'u1', email: 'me@test.nl' }) }
    if (u.host.endsWith('supabase.co')) return J([]);
    return r.abort() });
  await p.goto(F + 'home'); await p.evaluate(s => localStorage.setItem('mygrind.v1', JSON.stringify(s)), SEED);
  await p.goto('about:blank'); await p.goto(F + (hash || 'home')); await p.waitForTimeout(300); return p }
const type = p => p.getAttribute('#password', 'type');

for (const [name, opt] of [['phone', {}], ['iPad', { viewport: { width: 1180, height: 820 }, hasTouch: true }]]) {
  const p = await page(opt, 'account');
  const f = await p.evaluate(() => { const u = document.querySelector('#username'), w = document.querySelector('#password'); return { t: u.type, a: u.autocomplete, n: u.name, i: u.inputMode, l: u.labels[0]?.innerText, pa: w.autocomplete, same: u.form === w.form && !!u.form, uh: u.offsetHeight, ph: w.offsetHeight, uw: u.offsetWidth, pw: w.offsetWidth } });
  ok(f.t === 'text' && f.a === 'username' && f.n === 'username' && f.i === 'email' && f.l === 'Email', name + ': email box is a login name with the email keyboard');
  ok(f.pa === 'current-password' && f.same, name + ': password box belongs to the same login');
  ok(f.uh === f.ph && f.uw === f.pw, name + ': both boxes have the same size');
  await p.fill('#username', 'me@test.nl'); await p.fill('#password', 'wrong-one'); ok(await type(p) === 'password', name + ': dots by default');
  await p.click('#pweye'); ok(await type(p) === 'text' && await p.getAttribute('#pweye', 'aria-label') === 'Hide password' && await p.inputValue('#password') === 'wrong-one', name + ': eye shows the password');
  ok(await p.evaluate(() => document.activeElement.id) === 'password', name + ': the keyboard stays open');
  login = null; await p.click('#ago'); await p.waitForTimeout(300);
  ok(await type(p) === 'password' && login?.email === 'me@test.nl' && login?.password === 'wrong-one', name + ': signing in sends both and goes back to dots');
  await p.click('#aswap'); await p.waitForTimeout(50);
  ok(await p.getAttribute('#password', 'autocomplete') === 'new-password' && await p.isVisible('#pweye') && await type(p) === 'password', name + ': create account has the eye too');
  for (const m of ['espresso', 'aeropress']) { await p.goto(F + 'method-' + m); await p.waitForTimeout(200);
    const d = await p.evaluate(() => [...document.querySelectorAll('.item .ratio')].map(r => { const a = r.getBoundingClientRect(), c = r.parentElement.querySelector('.chev').getBoundingClientRect(); return Math.abs((a.top + a.bottom) / 2 - (c.top + c.bottom) / 2) }));
    if (m === 'espresso') ok(d.length > 0, name + ': espresso recipes show a ratio');
    ok(d.every(x => x <= 1), `${name}: ${m} ratio level with the arrow (${d.length} rows, off by ${d.map(x => x.toFixed(1))})`) }
  await p.context().close() }

// reset link: the email arrives late and must not wipe a half-typed password
slow = 700; const p = await page({}, 'access_token=at&refresh_token=rt&expires_in=3600&type=recovery');
ok(await p.isVisible('#password'), 'reset link opens Choose a new password');
ok(!await p.isVisible('#username'), 'no empty email box while the email is loading');
await p.fill('#password', 'brandnew1'); await p.waitForTimeout(1000);
ok(await p.inputValue('#username') === 'me@test.nl' && await p.isVisible('#username'), 'email shown once known');
ok(await p.inputValue('#password') === 'brandnew1', 'typed password kept');
await p.click('#ago'); await p.waitForTimeout(300); ok(put?.password === 'brandnew1', 'new password saved');
ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0);
