// Makes cafe/recipes.js for the Brew guide of Cupgrade Café: per method the drawing and the starting recipe from index.html, and the QR code that opens that recipe on a guest's phone. The app is the only source: never edit that file by hand.
// Run after changing one of these recipes: node tools/cafe-guide.mjs      Only check: node tools/cafe-guide.mjs --check
// QR codes: tools/lib/qrcode.cjs (qrcode-generator 2.0.4 by Kazuhiko Arase, MIT licence). Phones never download it, only the finished codes.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(process.env.PW_MODULES || '/opt/node22/lib/node_modules/')('playwright'), qrcode = createRequire(import.meta.url)('./lib/qrcode.cjs');
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), HOOK = "track('app_open',{...(CO?", html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (html.split(HOOK).length !== 2) throw new Error('The line this tool hooks into (track app_open) changed in index.html');
const KEYS = { v60: 'v60', aeropress: 'aeropress', chemex: 'chemex', kalita: 'kalita', frenchpress: 'frenchpress', moka: 'moka', moccamaster: 'moccamaster', espresso: 'espresso', phin: 'phin', coldbrew: 'fpcold' };
const b = await chromium.launch(), p = await b.newPage();
await p.route('**/*', r => r.request().url().startsWith('http://sweet.test/') ? r.fulfill({ contentType: 'text/html', body: html.replace(HOOK, 'window.__B={RECIPES,icon,WU,extraAmt};' + HOOK) }) : r.abort());
await p.goto('http://sweet.test/#home');
const o = await p.evaluate(KEYS => {
  const { RECIPES, icon, WU } = __B, r5 = x => Math.round(x * 2) / 2, mmss = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  return Object.fromEntries(Object.entries(KEYS).map(([m, key]) => {
    const r = RECIPES[key], W = r.water, D = r.dose, u = WU(r.method), esp = r.method === 'espresso', add = r.add ? Math.round(W * r.add.f / 5) * 5 + ' ml' : '';
    const fill = s => s.replace('{D}', D + ' g').replace('{W}', W + ' ' + u).replace('{B}', Math.round(Math.min(0.35 * W, D * 2.5)) + ' g').replace(/\{P([\d.]+)\}/g, (_, n) => Math.round(W * n / 100) + ' g').replace('{A}', add);
    const end = r.steps?.length ? r.steps[r.steps.length - 1].end : 0, short = s => (s || '').replace(/ ?Set your roast above and the temperature follows\./, '');
    return [m, { key, icon: icon(m === 'coldbrew' ? 'frenchpress' : m), facts: [['Coffee', D + ' g'], [esp ? 'Out' : 'Water', W + ' ' + u], ['Ratio', '1:' + (W / D < 10 ? r5(W / D) : Math.round(W / D))], ['Time', m === 'coldbrew' ? '12 to 16 hours' : esp ? r.tmin + ' to ' + r.tmax + ' s' : mmss(end)]],
      grind: r.grindNote || r.grind + '.', temp: short(r.tempNote), steps: [...r.prep.map(fill), ...(esp ? [`Start the shot and the timer together. Stop at ${W} g.`] : r.steps.map(s => fill(s.text))), ...(r.finish ? [fill(r.finish).replace(/^Done\. /, '')] : [])] }]
  }))
}, KEYS);
await b.close();
if (/\{[A-Z]/.test(JSON.stringify(Object.values(o).map(x => x.steps)))) throw new Error('A step still has a placeholder');
for (const x of Object.values(o)) {
  x.url = 'https://cupgrade.app/?s=cafe#recipe-' + x.key; const q = qrcode(0, 'M'); q.addData(x.url); q.make(); const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) { let w = 1; while (c + w < n && q.isDark(r, c + w)) w++; d += `M${c + 4} ${r + 4}h${w}v1h-${w}z`; c += w - 1 }
  x.qr = [n + 8, d];
}
const out = `// Made by tools/cafe-guide.mjs from index.html. Don't edit by hand.\nwindow.BREW=${JSON.stringify(o)};\n`, f = path.join(root, 'cafe/recipes.js');
if (process.argv.includes('--check')) { const same = fs.existsSync(f) && fs.readFileSync(f, 'utf8') === out; console.log(same ? 'ok cafe/recipes.js is up to date' : 'cafe/recipes.js is out of date: run node tools/cafe-guide.mjs'); process.exit(same ? 0 : 1) }
fs.writeFileSync(f, out); console.log(Object.keys(o).length + ' methods, ' + out.length + ' bytes');
