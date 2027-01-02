// Logging in: login.html and signup.html are plain pages that password apps recognise, and really leave the page. Plus the eye, resetting a password, offline, and the ratio level with the arrow.
// Run: node tests/login.mjs   (exit code 1 on any failed check). SHOTS=dir saves pictures.
import { launch } from './lib/browser.mjs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const fs = require('fs'), http = require('http'), path = require('path'), { fileURLToPath } = require('url');
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), b = await launch();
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

// Continue with Apple and Continue with Google. The ids are filled in here, so the test doesn't depend on what is switched on
{ const AJ = fs.readFileSync(path.join(root, 'auth.js'), 'utf8'), IDS = /const ID=\{[^}]*\}/; ok(IDS.test(AJ), 'auth.js has one place with the ids of Apple and Google');
  const hash = s => require('crypto').createHash('sha256').update(s).digest('hex');
  const open = async (ids, at, init) => { const p = await page({}, '#home'); login = null;
    await p.context().route(/\/auth\.js/, r => r.fulfill({ contentType: 'text/javascript', body: AJ.replace(IDS, 'const ID=' + JSON.stringify(ids)) }));
    await p.context().route(/supabase\.co\/auth\/v1\/token/, r => { const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }; if (r.request().method() === 'OPTIONS') return r.fulfill({ headers: H, body: '{}' });
      login = JSON.parse(r.request().postData()); return r.fulfill({ headers: H, contentType: 'application/json', body: JSON.stringify({ ...SESSION, user: { ...SESSION.user, created_at: new Date(Date.now() - (p.fresh ? 0 : 9e6)).toISOString() } }) }) });
    await p.context().route(/appleid\.cdn-apple\.com/, r => r.fulfill({ contentType: 'text/javascript', body: 'window.AppleID={auth:{init:o=>{window.ao=o},signIn:async()=>{if(window.no)throw{error:"popup_closed_by_user"};return{authorization:{id_token:"apple-note"}}}}}' }));
    await p.context().route(/accounts\.google\.com/, r => r.fulfill({ contentType: 'text/html', body: 'Google' }));
    if (init) await p.addInitScript(init);
    await p.goto(U + at); await p.waitForTimeout(250); return p };
  const NONE = { apple: '', google: '', appleApp: false, googleApp: '' }, WEB = { ...NONE, apple: 'app.cupgrade.web', google: 'web.apps.googleusercontent.com' };
  let p = await open(NONE, 'login.html'); ok(!await p.isVisible('#soc') && !await p.isVisible('#apple') && !await p.isVisible('#google'), 'nothing switched on: no buttons'); await p.context().close();

  p = await open(WEB, 'signup.html'); p.fresh = true; ok(await p.isVisible('#apple') && await p.isVisible('#google') && /Share My Email/.test(await p.innerText('#soc')), 'both buttons, and the advice about Share My Email');
  ok(await p.evaluate(() => { const h = s => document.querySelector(s).getBoundingClientRect(); return h('#apple').height >= 56 && h('#apple').height === h('#google').height && h('#apple').width === h('#go').width && document.documentElement.scrollWidth <= innerWidth }), 'as wide and high as the orange button');
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/social.png`, fullPage: true });
  await p.evaluate(() => { window.no = 1 }); await p.click('#apple'); await p.waitForTimeout(150); ok(!(await p.innerText('#msg')) && !await p.isDisabled('#apple') && !login, 'closing the Apple window: no error, try again');
  const ao = await p.evaluate(() => { window.no = 0; return window.ao }); await p.click('#apple'); await p.waitForURL(/#account/); await p.waitForTimeout(400);
  ok(login?.provider === 'apple' && login.id_token === 'apple-note' && ao.nonce === hash(login.nonce) && ao.redirectURI === U + 'login.html' && ao.usePopup, 'Apple: the note and the right number go to the server');
  ok((await sess(p))?.email === 'me@test.nl' && /Account created/.test(await p.innerText('#toast')), 'Apple: a new account is logged in and told so'); await p.context().close();

  p = await open(WEB, 'login.html'); await p.click('#google'); await p.waitForURL(/accounts\.google/); let q = new URL(p.url()).searchParams;
  ok(q.get('response_type') === 'id_token' && q.get('redirect_uri') === U + 'login.html' && q.get('client_id') === WEB.google && q.get('scope') === 'openid email', 'Google: asks only for the email address');
  await p.goto(U + `login.html#state=${q.get('state')}&id_token=google-note`); await p.waitForURL(/#account/); await p.waitForTimeout(400);
  ok(login?.provider === 'google' && login.id_token === 'google-note' && q.get('nonce') === hash(login.nonce), 'Google: the note and the right number go to the server');
  ok((await sess(p))?.email === 'me@test.nl' && /Logged in\./.test(await p.innerText('#toast')) && !/note/.test(p.url()), 'Google: logged in, clean address'); await p.context().close();

  p = await open(WEB, 'login.html#state=made-up&id_token=someone-else'); ok(!login && /too long/.test(await p.innerText('#msg')) && !/id_token/.test(p.url()), 'a link made by somebody else does not log you in'); await p.context().close();
  p = await open(WEB, 'login.html#error=access_denied'); ok(!(await p.innerText('#msg')) && !await p.isDisabled('#google'), 'stopped at Google: no error'); await p.context().close();

  const APPS = { ...WEB, appleApp: true, googleApp: 'ios.apps.googleusercontent.com' }, phone = () => { window.CUPAPP = 'ios-app'; window.CUPSIGN = { apple: async o => ({ token: 'sheet-' + o.nonce }), google: async o => ({ token: 'g-' + o.client + o.nonce }) } };
  for (const w of ['apple', 'google']) { p = await open(APPS, 'login.html', phone); await p.click('#' + w); await p.waitForURL(/#account/); ok(login?.provider === w && login.id_token === (w === 'apple' ? 'sheet-' : 'g-' + APPS.googleApp) + login.nonce, 'iPhone app: ' + w + " with the phone's own sheet"); await p.context().close() }
  p = await open(APPS, 'login.html', () => { window.CUPAPP = 'android-app' }); ok(!await p.isVisible('#soc'), 'Android app: no buttons yet'); await p.context().close() }

{ const p = await page({}, '#home', 'allow'); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(500); await p.goto(U + 'login.html'); await p.waitForTimeout(300); // offline: every page keeps its own saved copy
  await new Promise(go => { srv.close(go); srv.closeAllConnections() });
  await p.goto(U + '#home'); await p.reload(); await p.waitForTimeout(400); ok(await p.$('#mnb') && !(await p.$('#login')), 'offline: the app still opens the app after visiting Log in');
  await p.goto(U + 'signup.html'); ok(await p.isVisible('#signup'), 'offline: Create account opens too'); await p.context().close() }
ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0);
