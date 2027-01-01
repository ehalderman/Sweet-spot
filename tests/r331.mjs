// 0.33.1: the home page inside Instagram, and the short link cupgrade.app/champions.
// Run: node tests/r331.mjs   (exit code 1 on any failed check)
import { launch } from './lib/browser.mjs';
const b = await launch(), U = new URL('../', import.meta.url).href; let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
const p = await (await b.newContext({ viewport: { width: 393, height: 120 } })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
const hs = () => p.$$eval('.hb', a => a.map(e => [e.offsetHeight, e.scrollHeight]));
await p.goto(U + 'index.html'); await p.waitForTimeout(600); let h = await hs();
ok(h.length === 3 && h.every(([a, s]) => a >= s), 'a window that is still opening: every block shows its text ' + JSON.stringify(h));
await p.setViewportSize({ width: 393, height: 780 }); await p.waitForTimeout(200); h = await hs();
ok(h.every(([a]) => Math.abs(a - h[0][0]) < 2) && h[0][0] > 200, 'full window: three equal blocks ' + JSON.stringify(h));
// iOS kept the old heights: imitate that, then the page has to repair itself
ok(await p.evaluate(() => { const e = document.querySelector('.home.h3'); let n = 0; new MutationObserver(m => n += m.length).observe(app, { attributes: true, attributeFilter: ['style'] }); e.style.cssText = 'flex:none;height:132px'; dispatchEvent(new Event('resize')); return new Promise(r => setTimeout(() => r(n > 0 && app.style.display === ''), 50)) }), 'too low: laid out again');
const q = await (await b.newContext()).newPage(); await q.route('http://x.test/**', async r => { const f = new URL(r.request().url()).pathname; const fs = await import('fs'); const n = f === '/' ? 'index.html' : f === '/champions' ? 'champions.html' : f.startsWith('/app/') ? f.slice(1) : ''; return n ? r.fulfill({ contentType: /css$/.test(n) ? 'text/css' : /js$/.test(n) ? 'text/javascript' : 'text/html', body: fs.readFileSync(new URL('../' + n, import.meta.url), 'utf8') }) : r.abort() });
await q.goto('http://x.test/champions?fbclid=x'); await q.waitForTimeout(1000); ok(/\/\?fbclid=x#championships$/.test(q.url()) && /^Championships/.test((await q.innerText('#app')).trim()), 'cupgrade.app/champions opens the champions: ' + q.url());
ok(!errs.length, 'no errors ' + errs); await b.close(); process.exit(fail ? 1 : 0);
