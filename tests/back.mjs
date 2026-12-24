// Going back: returns to the same spot. In the iPhone home-screen app our own swipe replaces the phone's: one page back, taps and scrolling at the edge still work.
// Also: pressed buttons fade, and the saved copy opens after 2 s. Run: node tests/back.mjs   (exit code 1 on any failed check)
import { launch } from './lib/browser.mjs';
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const fs = require('fs'), b = await launch(), F = 'http://sweet.test/#', HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const IP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1';
async function page(home, ua = IP) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 640 }, hasTouch: true, isMobile: true, userAgent: ua })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith('http://sweet.test/') ? r.fulfill({ contentType: 'text/html', body: HTML }) : r.abort());
  await p.addInitScript(home => { if (home) Object.defineProperty(navigator, 'standalone', { get: () => true });
    localStorage.setItem('mygrind.v1', JSON.stringify({ gear: [], rs: {}, prof: { methods: ['v60'], grinders: ['Wilfa Svart'], done: 1, ts: 2 }, brews: [] })) }, home);
  await p.goto(F + 'suggestions'); await p.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 15000 }); await p.waitForTimeout(200); return p }
const go = async (p, h) => { await p.evaluate(h => { location.hash = h }, h); await p.waitForTimeout(200) };
const at = p => p.evaluate(() => [location.hash, Math.round(document.querySelector('#app').scrollTop)]);
const top = (p, y) => p.evaluate(y => { const a = document.querySelector('#app'); a.scrollTop = y; return Math.round(a.scrollTop) }, y); // answers how far the page could go
// real touches through the browser, so preventDefault counts
async function drag(p, x0, y0, x1, y1) { const c = await p.context().newCDPSession(p), T = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await T('touchStart', x0, y0); for (let i = 1; i <= 6; i++) { await T('touchMove', x0 + (x1 - x0) * i / 6, y0 + (y1 - y0) * i / 6); await p.waitForTimeout(16) } await T('touchEnd'); await p.waitForTimeout(300) }

{ const p = await page(true);
  const y1 = await top(p, 120); await go(p, 'method-aeropress'); ok((await at(p))[1] === 0, 'a new page starts at the top');
  const y2 = await top(p, 200); ok(y1 > 40 && y2 > 40, 'both pages scroll'); await go(p, 'recipe-aeropress'); await top(p, 90);
  await drag(p, 8, 300, 220, 310); ok((await at(p)).join() === '#method-aeropress,' + y2, 'swipe goes back one page, to the same spot: ' + await at(p));
  await drag(p, 8, 300, 220, 310); ok((await at(p)).join() === '#suggestions,' + y1, 'again one page, also back to the first page: ' + await at(p));
  await p.evaluate(() => history.forward()); await p.waitForTimeout(250); ok((await at(p)).join() === '#method-aeropress,' + y2, 'forward returns to its spot too: ' + await at(p));
  await drag(p, 8, 300, 40, 302); ok((await at(p))[0] === '#method-aeropress', 'a short swipe does nothing');
  await top(p, 0); await drag(p, 8, 500, 12, 400); const s = await at(p); ok(s[0] === '#method-aeropress' && s[1] > 60, 'scrolling from the edge works: ' + s);
  await go(p, 'suggestions'); await p.evaluate(() => { const i = document.querySelector('#app .item'); i.id = 'tp'; Object.assign(i.style, { position: 'fixed', left: 0, top: '300px', zIndex: 99, background: '#fff' }) }); await p.touchscreen.tap(10, 320); await p.waitForTimeout(250);
  ok((await at(p))[0] !== '#suggestions', 'a tap at the edge still works: ' + await at(p));
  await go(p, 'settings'); ok(!(await p.$('#st-home')) && (await p.$$('.list a')).length === 4, 'Settings: nothing to add when opened from the home screen'); ok(await p.$eval('.list a[href="/recipes/"]', a => a.textContent.includes('Recipes and grinder settings')), 'Settings: link to the web pages'); await go(p, 'home'); ok((await p.$$('#app a')).length === 3, 'home: only the three big buttons'); await go(p, 'settings');
  // the coffee list keeps its spot, also after another page
  await go(p, 'coffees'); await top(p, 900); await p.waitForTimeout(150); await go(p, 'profile'); await p.evaluate(() => history.back()); await p.waitForTimeout(300); ok(Math.abs((await at(p))[1] - 900) < 5, 'Find coffee returns to the same spot: ' + await at(p));
  await go(p, 'log'); await go(p, 'coffees'); ok((await at(p))[1] === 0, 'opened anew it starts at the top');
  await p.context().close() }
{ const p = await page(false); await go(p, 'method-aeropress'); await go(p, 'recipe-aeropress');
  await drag(p, 8, 300, 220, 310); ok((await at(p))[0] === '#recipe-aeropress', 'in Safari we leave the swipe to Safari'); await p.context().close() }
{ const p = await page(false); await go(p, 'settings'); // add to home screen
  ok(await p.$eval('.list a', a => a.textContent.includes('Add to home screen')), 'Settings: Add to home screen in Safari'); await p.click('#st-home'); ok(/Tap .*Share/.test(await p.textContent('.modal.pop')) && (await at(p))[0] === '#settings', 'it shows the iPhone steps'); await p.click('#popy');
  for (const h of ['privacy', 'country', 'release-notes']) { await p.click('.list a[href="#' + h + '"]'); await p.waitForTimeout(200); ok((await at(p))[0] === '#' + h, 'Settings opens ' + h); await p.click('#mnb'); ok(await p.$eval('#menu a[aria-current]', a => a.textContent.trim()) === 'Settings', 'and Settings is marked in the menu'); await p.keyboard.press('Escape'); await p.evaluate(() => history.back()); await p.waitForTimeout(250) } await p.context().close() }
{ const p = await page(false, 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile'); // Android asks directly
  await p.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.asked = 1 }; dispatchEvent(e) }); await go(p, 'settings'); await p.click('#st-home'); await p.click('#popy'); ok(await p.evaluate(() => window.asked) === 1, 'Android: the phone asks to add it'); await p.context().close() }
{ const p = await page(false); // pressed state
  const c = await p.context().newCDPSession(p); await c.send('DOM.enable'); await c.send('CSS.enable');
  const { root } = await c.send('DOM.getDocument'), { nodeId } = await c.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#app .item' }); await c.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['active'] });
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('#app .item')).opacity) === '0.5', 'a pressed row fades'); await p.context().close() }
ok(/\}\),2000\)/.test(fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8')), 'the saved copy opens after 2 s');
ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0);
