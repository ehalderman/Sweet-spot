// Recipe pages (0.20.0): up to date with the app, linked in the sitemap, and the weekly stock check compares names the right way.
// Run: node tests/pages.mjs   (exit code 1 on any failed check)
import { execFileSync } from 'child_process'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { compare, match } from '../tools/stock.mjs';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))); let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
let out = ''; try { out = execFileSync(process.execPath, [path.join(root, 'tools/recipe-pages.mjs'), '--check'], { encoding: 'utf8' }) } catch (e) { out = e.stdout || e.message } ok(/^ok/.test(out), out.trim());
const read = f => fs.readFileSync(path.join(root, f), 'utf8'), pages = fs.readdirSync(path.join(root, 'recipes')).filter(f => f.endsWith('.html')), map = read('sitemap.xml');
ok(pages.length > 20 && pages.every(f => map.includes('https://cupgrade.app/recipes/' + (f === 'index.html' ? '' : f) + '<')), pages.length + ' pages, all in the sitemap');
ok(pages.filter(f => f !== 'index.html').every(f => { const t = read('recipes/' + f), ld = JSON.parse(/ld\+json">(.*?)<\/script>/.exec(t)[1]); return ld.recipeInstructions.length > 1 && ld.recipeIngredient.length > 0 && /href="\/#(recipe|matcha)-/.test(t) }), 'each page has its steps for Google and a way into the app');
ok(/Sitemap: https:\/\/cupgrade\.app\/sitemap\.xml/.test(read('robots.txt')), 'robots.txt names the sitemap');
{ const b = fs.readFileSync(path.join(root, 'icons/share.png')); ok(b.readUInt32BE(16) === 1200 && b.readUInt32BE(20) === 630 && /og:image" content="https:\/\/cupgrade\.app\/icons\/share\.png/.test(read('index.html')), 'the share picture is 1200 by 630 and named in the app') }
// stock check
const shop = [{ n: 'Bombe – Ethiopia 250g', ok: true }, { n: 'EL PARAÍSO', ok: false }, { n: 'Hario V60 filters', ok: true }, { n: 'House Blend', ok: true }];
ok(match('Bombe', shop).length === 1 && match('El Paraiso', shop).length === 1 && !match('Bomb', shop).length, 'names match without accents, capitals or extra words, but not half words');
const c = compare([['Bombe', ''], ['El Paraiso', ''], ['House Blend', ''], ['Old one', '', 0]], shop); ok(c && c.in.join() === 'Bombe,House Blend' && c.out.join() === 'El Paraiso,Old one', 'in and out of stock');
ok(compare([['A lot'], ['Of other'], ['Coffees'], ['House Blend']], shop) === null, 'a shop that shows something else changes nothing');
process.exit(fail ? 1 : 0);
