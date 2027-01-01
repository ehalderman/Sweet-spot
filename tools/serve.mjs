// Shows Cupgrade on your own computer. Run: npm start, then open http://localhost:8123
// Nothing leaves your computer: no visits in Usage stats, no suggestions, no feedback, and no logging in. To log in with a real account and the real database: npm start -- --live
// No offline copy is kept, so a refresh always shows your last change. To try the offline mode: npm start -- --offline
import fs from 'fs'; import http from 'http'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };
// live: may reach other sites. offline: sw.js works
export const server = ({ live = true, offline = true } = {}) => http.createServer((q, r) => {
  let f; try { f = path.join(root, decodeURIComponent(q.url.split('?')[0])) } catch { r.writeHead(400); return r.end() }
  if (f.endsWith(path.sep)) f += 'index.html'; else if (!path.extname(f) && fs.existsSync(f + '.html')) f += '.html'; // /login is login.html, as on GitHub Pages
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory() || !offline && f === path.join(root, 'sw.js')) { r.writeHead(404); return r.end('Not found') }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store', ...(live ? {} : { 'Content-Security-Policy': "connect-src 'self'; form-action 'self'" }) }); fs.createReadStream(f).pipe(r) });
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const live = process.argv.includes('--live'), port = +process.env.PORT || 8123;
  server({ live, offline: process.argv.includes('--offline') }).on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is in use. Try: PORT=8124 npm start` : e.message); process.exit(1) })
    .listen(port, '127.0.0.1', () => console.log(`Cupgrade is on http://localhost:${port}` + (live ? '\nLIVE: visits, suggestions, feedback and accounts go to the real database.' : '')));
}
