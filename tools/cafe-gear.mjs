// Makes cafe/gear.js: the names of the grinders and espresso machines in index.html, for the café page. The app is the only source: never edit that file by hand.
// Run after adding a grinder or machine: node tools/cafe-gear.mjs      Only check: node tools/cafe-gear.mjs --check
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(process.env.PW_MODULES || '/opt/node22/lib/node_modules/')('playwright');
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), HOOK = "track('app_open',{...(CO?", html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (html.split(HOOK).length !== 2) throw new Error('The line this tool hooks into (track app_open) changed in index.html');
const b = await chromium.launch(), p = await b.newPage();
await p.route('**/*', r => r.request().url().startsWith('http://sweet.test/') ? r.fulfill({ contentType: 'text/html', body: html.replace(HOOK, 'window.__G={GRINDERS,MACHDB,isBuilt};' + HOOK) }) : r.abort());
await p.goto('http://sweet.test/#home');
const o = await p.evaluate(() => ({ grinders: __G.GRINDERS.filter(g => !g.built).map(g => g.name).sort(), machines: __G.MACHDB.filter(m => m[2] !== 'super').map(m => m[0]).sort() })); await b.close();
const out = `// Made by tools/cafe-gear.mjs from index.html. Don't edit by hand.\nwindow.GEAR=${JSON.stringify(o)};\n`, f = path.join(root, 'cafe/gear.js');
if (process.argv.includes('--check')) { const same = fs.existsSync(f) && fs.readFileSync(f, 'utf8') === out; console.log(same ? 'ok cafe/gear.js is up to date' : 'cafe/gear.js is out of date: run node tools/cafe-gear.mjs'); process.exit(same ? 0 : 1) }
fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, out); console.log(o.grinders.length + ' grinders, ' + o.machines.length + ' machines');
