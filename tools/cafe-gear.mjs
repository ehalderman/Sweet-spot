// Makes cafe/gear.js: the grinders [name, small step or 0 without plain numbers, 1 = a lower number is finer] and the names of the espresso machines in index.html, for the café page. The app is the only source: never edit that file by hand.
// Run after adding a grinder or machine: node tools/cafe-gear.mjs      Only check: node tools/cafe-gear.mjs --check
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(process.env.PW_MODULES || '/opt/node22/lib/node_modules/')('playwright');
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), HOOK = "track('app_open',{...(CO?", html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (html.split(HOOK).length !== 2) throw new Error('The line this tool hooks into (track app_open) changed in index.html');
const b = await chromium.launch(), p = await b.newPage();
await p.route('**/*', r => r.request().url().startsWith('http://sweet.test/') ? r.fulfill({ contentType: 'text/html', body: html.replace(HOOK, 'window.__G={GRINDERS,MACHDB,scaleOf};' + HOOK) }) : r.abort());
await p.goto('http://sweet.test/#home');
const o = await p.evaluate(() => ({ grinders: __G.GRINDERS.filter(g => !g.built).map(g => { const v = __G.scaleOf(g).pos.map(p => +p.l), d = v[1] - v[0], even = v.length > 2 && v.every((x, i) => !i || Math.abs(x - v[i - 1] - d) < 1e-6); return [g.name, even ? Math.round(Math.abs(d) * Math.max(1, g.step || 1) * 100) / 100 : 0, d > 0 ? 1 : 0] }).sort((a, z) => a[0] < z[0] ? -1 : 1), machines: __G.MACHDB.filter(m => m[2] !== 'super').map(m => m[0].replace(' (1 group)', '')).sort() })); await b.close();
const out = `// Made by tools/cafe-gear.mjs from index.html. Don't edit by hand.\nwindow.GEAR=${JSON.stringify(o)};\n`, f = path.join(root, 'cafe/gear.js');
if (process.argv.includes('--check')) { const same = fs.existsSync(f) && fs.readFileSync(f, 'utf8') === out; console.log(same ? 'ok cafe/gear.js is up to date' : 'cafe/gear.js is out of date: run node tools/cafe-gear.mjs'); process.exit(same ? 0 : 1) }
fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, out); console.log(o.grinders.length + ' grinders, ' + o.machines.length + ' machines');
