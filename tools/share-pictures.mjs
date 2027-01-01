// Makes drawings/<method>.png (1200 by 630) from each drawing: the picture people see when a page is shared, and the one Google can show with a recipe (it wants a PNG or JPEG of some size).
// Run after a drawing changed (node tools/recipe-pages.mjs first): node tools/share-pictures.mjs      tests/pages.mjs fails when a picture is out of date.
import { createRequire } from 'module'; import { createHash } from 'crypto'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(process.env.PW_MODULES || '/opt/node22/lib/node_modules/')('playwright');
const dir = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), 'drawings'), LIST = path.join(dir, 'pictures.json');
const was = fs.existsSync(LIST) ? JSON.parse(fs.readFileSync(LIST, 'utf8')) : {}, is = {}, all = fs.readdirSync(dir).filter(f => f.endsWith('.svg')).map(f => f.slice(0, -4));
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } }); let n = 0;
for (const k of all) { const svg = fs.readFileSync(path.join(dir, k + '.svg'), 'utf8'), png = path.join(dir, k + '.png'); is[k] = createHash('sha1').update(svg).digest('hex').slice(0, 12); if (was[k] === is[k] && fs.existsSync(png)) continue;
  await p.setContent(`<style>body{margin:0;height:630px;display:grid;place-items:center;background:#fff;border-bottom:0}body>svg{width:450px;height:540px}i{position:fixed;inset:auto 0 0 0;height:20px;background:#1f4d3a}</style>${svg}<i></i>`); await p.screenshot({ path: png }); n++ }
await b.close(); for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.png') && !all.includes(f.slice(0, -4)))) fs.unlinkSync(path.join(dir, f));
fs.writeFileSync(LIST, JSON.stringify(is, null, 1) + '\n'); console.log(`${all.length} pictures, ${n} made`);
