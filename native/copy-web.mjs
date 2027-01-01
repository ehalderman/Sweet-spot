// Puts a fresh copy of the website in www/, for the iPhone and Android apps. The website itself is never changed by this.
// Run: npm run sync (copies, then hands the copy to both app projects).
// Only what the app needs comes along: not the pages for Google, Cupgrade Cafe, the tests or the offline copy (sw.js), because the app is already on the phone.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), web = path.resolve(process.env.WEB || path.join(here, '..')), out = path.resolve(process.env.OUT || path.join(here, 'www'));
const COPY = ['index.html', 'login.html', 'signup.html', 'auth.js', 'auth.css', 'app', 'data/links.json', 'data/stock.json', 'fonts', 'icons', 'school', 'vendor', 'manifest.webmanifest'];
const PAGES = ['index.html', 'login.html', 'signup.html'];

fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
for (const f of COPY) { const from = path.join(web, f); if (!fs.existsSync(from)) { if (f === 'app') continue; /* before index.html was split */ throw new Error('Not found: ' + f) } fs.cpSync(from, path.join(out, f), { recursive: true }) }
fs.mkdirSync(path.join(out, 'native'));
for (const [from, to] of [['bridge.js', 'bridge.js'], ['node_modules/@capacitor/core/dist/capacitor.js', 'capacitor.js']]) fs.copyFileSync(path.join(here, from), path.join(out, 'native', to));

// The bridge has to run before anything of the app does
const TAGS = '<script src="native/capacitor.js"></script>\n<script src="native/bridge.js"></script>\n';
for (const f of PAGES) { const p = path.join(out, f); let h = fs.readFileSync(p, 'utf8'); if (!h.includes('<head>')) throw new Error('No <head> in ' + f);
  // Apple doesn't accept an app that calls itself a beta (guideline 2.2), so the word stays on the website
  h = h.replace('<head>', '<head>\n' + TAGS).replaceAll(' <i>Beta</i>', '').replaceAll('Cupgrade beta ', 'Cupgrade '); fs.writeFileSync(p, h) }
const js = path.join(out, 'app'); if (fs.existsSync(js)) for (const f of fs.readdirSync(js).filter(f => f.endsWith('.js'))) { const p = path.join(js, f), h = fs.readFileSync(p, 'utf8'), n = h.replaceAll('Cupgrade beta ', 'Cupgrade '); if (n !== h) fs.writeFileSync(p, n) }

// The version of the app is the version of the website
const all = [path.join(out, 'index.html'), ...(fs.existsSync(js) ? fs.readdirSync(js).filter(f => f.endsWith('.js')).map(f => path.join(js, f)) : [])].map(f => fs.readFileSync(f, 'utf8')).join('\n');
const v = (/APPV\s*=\s*'(\d+\.\d+\.\d+)'/.exec(all) || [])[1]; if (!v) throw new Error('The version number (APPV) was not found');
fs.writeFileSync(path.join(out, 'native', 'version.txt'), v);
const size = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
console.log(`Cupgrade ${v} copied, ${(size(out) / 1e6).toFixed(1)} MB`);
