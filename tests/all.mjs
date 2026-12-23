// Runs every test in this folder, three at a time, and shows what failed. Run: node tests/all.mjs   (exit code 1 if anything failed)
// Only some: node tests/all.mjs smoke r15
// A test fails on: a crash, a line starting with FAIL, a page error it printed, or taking over 2 minutes.
import { spawn } from 'child_process';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url)), root = path.dirname(dir), PORT = 8766;
fs.mkdirSync('/tmp/t', { recursive: true });
// some tests open http://localhost:8766/ : serve the app for them
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html';
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
await new Promise((go, no) => { srv.on('error', e => no(new Error(e.code === 'EADDRINUSE' ? `Port ${PORT} is in use: stop the other server first.` : e.message))); srv.listen(PORT, '127.0.0.1', go) });
const only = process.argv.slice(2), todo = fs.readdirSync(dir).filter(f => f.endsWith('.mjs') && f !== 'all.mjs').map(f => f.slice(0, -4)).filter(t => !only.length || only.includes(t)), bad = [], t0 = Date.now();
const run = t => new Promise(done => { const s = Date.now(), c = spawn(process.execPath, [path.join(dir, t + '.mjs')], { cwd: root }); let out = ''; c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d);
  const timer = setTimeout(() => { out += '\nFAIL took over 2 minutes'; c.kill('SIGKILL') }, 120000);
  c.on('close', code => { clearTimeout(timer); const lines = out.split('\n'), why = lines.filter(l => /^\s*FAIL/.test(l) || /^(errs?|ERR)\b\s*:?\s*\[\s*('|"|$)/i.test(l) || /\berrs\s*\[\s*['"]/i.test(l)); if (code && !why.length) why.push(lines.find(l => /Error/.test(l)) || 'stopped with code ' + code);
    if (why.length) bad.push(t); console.log(`${why.length ? 'FAIL' : 'ok  '} ${t.padEnd(6)} ${((Date.now() - s) / 1000).toFixed(0)} s` + why.map(l => '\n       ' + l.trim().slice(0, 200)).join('')); done() }) });
await Promise.all([0, 1, 2].map(async () => { while (todo.length) await run(todo.shift()) }));
srv.close(); console.log(bad.length ? `\n${bad.length} failed: ${bad.join(' ')}` : `\nAll tests passed in ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(bad.length ? 1 : 0);
