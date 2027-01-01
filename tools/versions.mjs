// Writes the version number behind every file of app/ in index.html (app/home.js?v=1a2b3c4d). The number is made from what is in the file,
// so it changes by itself when the file changes, and phones know which files to fetch again. Run after every change in app/: npm run make
// Only look: node tools/versions.mjs --check
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { FILE, appFiles } from './lib/app.mjs';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const page = path.join(root, 'index.html');
const old = fs.readFileSync(page, 'utf8');
const hash = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 8);
const html = old.replace(FILE, (all, f) => `${all.split('"')[0]}"${f}?v=${hash(f)}"`);
const loaded = new Set(appFiles().map(([f]) => f));
const lost = fs.readdirSync(path.join(root, 'app'), { recursive: true }).map(f => 'app/' + f.split(path.sep).join('/')).filter(f => /\.(js|css)$/.test(f) && !loaded.has(f));
if (lost.length) { console.error('Not loaded by index.html: ' + lost.join(', ')); process.exit(1) }
if (html === old) console.log('The version numbers in index.html are right');
else if (process.argv.includes('--check')) { console.error('A file in app/ changed without its version number in index.html. Run: npm run make'); process.exit(1) }
else { fs.writeFileSync(page, html); console.log('New version numbers in index.html') }
