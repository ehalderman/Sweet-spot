// Tests may never reach the real database or any other site. Run: node tests/net.mjs (exit code 1 on fail)
import { launch } from './lib/browser.mjs';
import fs from 'fs'; import http from 'http';
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
const own = fs.readdirSync(new URL('.', import.meta.url)).filter(f => f.endsWith('.mjs') && f !== 'net.mjs' && /playwright['"]|chromium|webkit|firefox/.test(fs.readFileSync(new URL(f, import.meta.url), 'utf8')));
ok(!own.length, 'every test uses the shared browser in lib/browser.mjs ' + own.join(' '));
const host = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').match(/const SB=\{url:'([^']+)'/)[1];
const srv = http.createServer((q, r) => r.end('hi')); await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await launch(), p = await b.newPage(); await p.goto(`http://localhost:${srv.address().port}/`); ok(await p.textContent('body') === 'hi', 'this computer can be reached');
// harmless reads only: no key, nothing is sent
for (const u of [host + '/auth/v1/health', 'https://cupgrade.app/']) { const why = new Promise(r => p.once('requestfailed', q => r(q.failure().errorText))); const got = await p.evaluate(u => fetch(u, { mode: 'no-cors' }).then(() => 1, () => 0), u);
  ok(!got && await why === 'net::ERR_NAME_NOT_RESOLVED', u + ' is blocked') }
await b.close(); srv.close(); process.exit(fail ? 1 : 0);
