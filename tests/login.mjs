// Logging in: login.html and signup.html are plain pages that password apps recognise, and really leave the page. Plus the eye, resetting a password, offline, and the ratio level with the arrow.
// Run: node tests/login.mjs   (exit code 1 on any failed check). SHOTS=dir saves pictures.
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path'), { fileURLToPath } = require('url');
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), b = await chromium.launch({ args: ['--font-render-hinting=none'] });
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2' }, asked = [];
const srv = http.createServer((q, r) => { asked.push(q.method + ' ' + q.url); let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html';
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
await new Promise(go => srv.listen(0, '127.0.0.1', go));
const U = `http://localhost:${srv.address().port}/`;
const SEED = { gear: [], rs: {}, prof: { methods: ['v60', 'espresso', 'aeropress'], grinders: ['Wilfa Svart'], done: 1, ts: 2 }, brews: [] };
let login = null, put = null, signup = null, recover = null, slow = 0, confirm = true;
const SESSION = { access_token: 'at', refresh_token: 'rt', expires_in: 3600, user: { id: 'u1', email: 'me@test.nl' } };
async function page(opt, at = '#home', sw = 'block') {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: sw, ...opt }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.ev = [];
  await c.route(/supabase\.co/, async r => { const u = new URL(r.request().url()), body = () => JSON.parse(r.request().postData()), J = (o, s = 200) => r.fulfill({ status: s, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }, contentType: 'application/json', body: JSON.stringify(o) });
    if (r.request().method() === 'OPTIONS') return J({});
    if (/\/events/.test(u.pathname)) { if (r.request().method() === 'POST') p.ev.push(body().name); return J([]) }
    if (u.pathname === '/auth/v1/token') { login = body(); return login.password === 'secret123' ? J(SESSION) : J({ error_description: 'Invalid login credentials' }, 400) }
    if (u.pathname === '/auth/v1/signup') { signup = { ...body(), to: u.searchParams.get('redirect_to') }; return J(confirm ? { id: 'u1' } : SESSION) }
    if (u.pathname === '/auth/v1/recover') { recover = body(); return J({}) }
    if (u.pathname === '/auth/v1/user') { if (r.request().method() === 'PUT') put = body(); else await new Promise(f => setTimeout(f, slow)); return J({ id: 'u1', email: 'me@test.nl' }) }
    return J([]) });
  await c.addInitScript(s => { Object.defineProperty(navigator, 'webdriver', { value: false }); if (!localStorage.getItem('mygrind.v1')) { localStorage.setItem('mygrind.v1', JSON.stringify(s)); localStorage.setItem('ss.beta', '1'); sessionStorage.setItem('ss.splash', '1') } }, SEED);
  await p.goto(U + at); await p.waitForTimeout(250); return p }
const type = p => p.getAttribute('#password', 'type'), sess = p => p.evaluate(() => JSON.parse(localStorage.getItem('mygrind.sess') || 'null'));

for (const [name, opt] of [['phone', {}], ['iPad', { viewport: { width: 1180, height: 820 }, hasTouch: true }]]) {
  const p = await page(opt, '#account'); await p.click('#alogin'); await p.waitForURL(/login\.html/);
  const raw = fs.readFileSync(path.join(root, 'login.html'), 'utf8'); ok(/<form[^>]*>[\s\S]*autocomplete="username"[\s\S]*autocomplete="current-password"[\s\S]*type="submit"/.test(raw), name + ': the form is in the page itself, not drawn by a script');
  const f = await p.evaluate(() => { const u = document.querySelector('#username'), w = document.querySelector('#password'); return { t: u.type, a: u.autocomplete, n: u.name, i: u.inputMode, l: u.labels[0]?.innerText, pa: w.autocomplete, same: u.form === w.form && !!u.form, uh: u.offsetHeight, ph: w.offsetHeight, uw: u.offsetWidth, pw: w.offsetWidth, post: u.form.method, wide: document.documentElement.scrollWidth <= innerWidth } });
  ok(f.t === 'text' && f.a === 'username' && f.n === 'username' && f.i === 'email' && f.l === 'Email', name + ': email box is a login name with the email keyboard');
  ok(f.pa === 'current-password' && f.same && f.post === 'post', name + ': password box belongs to the same login');
  ok(f.uh === f.ph && f.uw === f.pw && f.wide, name + ': both boxes have the same size and fit');
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/login-${name}.png` });
  await p.fill('#username', 'me@test'); await p.fill('#password', 'x'); await p.click('#go'); ok(/Fill in your email/.test(await p.innerText('#msg')), name + ': half an email address is refused');
  await p.fill('#username', ' me@test.nl '); await p.fill('#password', 'wrong-one'); ok(await type(p) === 'password', name + ': dots by default');
  await p.click('#pweye'); ok(await type(p) === 'text' && await p.getAttribute('#pweye', 'aria-label') === 'Hide password' && await p.inputValue('#password') === 'wrong-one', name + ': eye shows the password');
  ok(await p.evaluate(() => document.activeElement.id) === 'password', name + ': the keyboard stays open');
  await p.click('#go'); await p.waitForFunction(() => document.querySelector('#msg').textContent); ok(await type(p) === 'password' && /wrong/.test(await p.innerText('#msg')) && !(await p.isDisabled('#go')), name + ': a wrong password says so, back to dots, try again');
  asked.length = 0; await p.fill('#password', 'secret123'); await p.press('#password', 'Enter'); await p.waitForURL(/#account/); await p.waitForTimeout(500);
  ok(login.email === 'me@test.nl' && login.password === 'secret123', name + ': the right login is sent');
  ok(asked.some(x => x === 'GET /?') && !asked.some(x => /secret|test\.nl|username|password|POST/.test(x)), name + ': a real form submit that carries no email or password (' + asked.filter(x => /^\w+ \/\?/.test(x)) + ')');
  ok((await sess(p))?.email === 'me@test.nl' && /Logged in as me@test\.nl/.test(await p.innerText('#app')) && p.url() === U + '#account', name + ': logged in, clean address ' + p.url().replace(U, '/'));
  ok(/Logged in\. Your brews are synced/.test(await p.innerText('#toast')) && p.ev.filter(x => x === 'login').length === 1, name + ': said and counted once');
  await p.goto(U + 'login.html'); await p.waitForURL(/#account/); ok(true, name + ': already logged in: no form');
  await p.reload(); await p.waitForTimeout(300); ok(p.ev.filter(x => x === 'login').length === 1, name + ': not counted again');
  await p.click('#aout'); await p.waitForTimeout(200); ok(!(await sess(p)) && await p.isVisible('#alogin') && await p.isVisible('#asignup'), name + ': Log out shows both buttons');
  await p.goto(U + '#method-espresso'); await p.waitForTimeout(250);
  const d = await p.evaluate(() => [...document.querySelectorAll('.item .ratio')].map(r => { const a = r.getBoundingClientRect(), c = r.parentElement.querySelector('.chev').getBoundingClientRect(); return Math.abs((a.top + a.bottom) / 2 - (c.top + c.bottom) / 2) }));
  ok(d.length > 0 && d.every(x => x <= 1), `${name}: espresso ratio level with the arrow (${d.map(x => x.toFixed(1))})`); await p.context().close() }

{ const p = await page({}, 'login.html'); await p.click('a[href="signup.html"]'); await p.waitForURL(/signup/); // a new account
  ok(await p.getAttribute('#password', 'autocomplete') === 'new-password' && await p.isVisible('#pweye') && await type(p) === 'password', 'Create account: new password with dots and the eye');
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/signup.png` });
  await p.fill('#username', 'me@test.nl'); await p.fill('#password', 'short'); await p.evaluate(() => { document.forms[0].noValidate = true }); await p.click('#go'); ok(/8 characters/.test(await p.innerText('#msg')) && !signup, 'too short is refused');
  await p.fill('#password', 'longenough1'); await p.click('#go'); await p.waitForURL(/#account/); await p.waitForTimeout(300);
  ok(signup.password === 'longenough1' && signup.to === U, 'the confirm link leads to the app: ' + signup.to);
  ok(/Almost done/.test(await p.innerText('#app')) && /me@test\.nl/.test(await p.innerText('#app')) && !(await sess(p)) && p.ev.includes('signup'), 'then says to open the email');
  confirm = false; await p.goto(U + 'signup.html'); await p.fill('#username', 'me@test.nl'); await p.fill('#password', 'longenough1'); await p.click('#go'); await p.waitForURL(/#account/); await p.waitForTimeout(500);
  ok(/Logged in as/.test(await p.innerText('#app')) && /Account created/.test(await p.innerText('#toast')), 'without a confirm email you are logged in at once'); await p.context().close() }

{ const p = await page({}, 'login.html'); await p.click('text=Forgot your password?'); await p.waitForURL(/#account/); await p.waitForTimeout(300); // forgot
  ok(/Reset your password/.test(await p.innerText('#app')) && p.url() === U + '#account', 'Forgot your password opens the reset form');
  await p.fill('#username', 'me@test.nl'); await p.click('#ago'); await p.waitForTimeout(200); ok(recover?.email === 'me@test.nl' && /on its way/.test(await p.innerText('#amsg')), 'reset link is sent');
  await p.click('#aback'); await p.waitForURL(/login\.html/); ok(true, 'Back returns to Log in'); await p.context().close() }

{ slow = 700; const p = await page({}, '#access_token=at&refresh_token=rt&expires_in=3600&type=recovery'); // reset link: the email arrives late and must not wipe a half-typed password
  ok(await p.isVisible('#password') && !await p.isVisible('#username'), 'reset link opens Choose a new password, no empty email box');
  await p.fill('#password', 'brandnew1'); await p.waitForTimeout(1000);
  ok(await p.inputValue('#username') === 'me@test.nl' && await p.isVisible('#username') && await p.inputValue('#password') === 'brandnew1', 'email shown once known, typed password kept');
  await p.click('#pweye'); ok(await type(p) === 'text', 'the eye works here too');
  await p.click('#ago'); await p.waitForTimeout(300); ok(put?.password === 'brandnew1', 'new password saved'); slow = 0; await p.context().close() }

{ const p = await page({}, '#home', 'allow'); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(500); await p.goto(U + 'login.html'); await p.waitForTimeout(300); // offline: every page keeps its own saved copy
  await new Promise(go => { srv.close(go); srv.closeAllConnections() });
  await p.goto(U + '#home'); await p.reload(); await p.waitForTimeout(400); ok(await p.$('#mnb') && !(await p.$('#login')), 'offline: the app still opens the app after visiting Log in');
  await p.goto(U + 'signup.html'); ok(await p.isVisible('#signup'), 'offline: Create account opens too'); await p.context().close() }
ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0);
