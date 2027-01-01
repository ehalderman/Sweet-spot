// Recipe pages (0.20.0): up to date with the app, linked in the sitemap, and the weekly stock check compares names the right way.
// Run: node tests/pages.mjs   (exit code 1 on any failed check)
import { appHtml } from '../tools/lib/app.mjs';
import { execFileSync } from 'child_process'; import { createHash } from 'crypto'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { compare, match } from '../tools/stock.mjs'; import { MIN, MAIL } from '../tools/roaster-pages.mjs'; import { launch } from './lib/browser.mjs';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))); let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
let out = ''; try { out = execFileSync(process.execPath, [path.join(root, 'tools/recipe-pages.mjs'), '--check'], { encoding: 'utf8' }) } catch (e) { out = e.stdout || e.message } ok(/^ok/.test(out), out.trim());
{ let o = ''; try { o = execFileSync(process.execPath, [path.join(root, 'tools/store-pages.mjs'), '--check'], { encoding: 'utf8' }) } catch (e) { o = '' } ok(o, 'privacy.html and delete-account.html are up to date') }
const read = f => fs.readFileSync(path.join(root, f), 'utf8'), pages = fs.readdirSync(path.join(root, 'recipes')).filter(f => f.endsWith('.html')), map = read('sitemap.xml');
ok(pages.length > 20 && pages.every(f => map.includes('https://cupgrade.app/recipes/' + (f === 'index.html' ? '' : f) + '<')), pages.length + ' pages, all in the sitemap');
ok(pages.filter(f => f !== 'index.html').every(f => { const t = read('recipes/' + f), ld = JSON.parse(/ld\+json">(.*?)<\/script>/.exec(t)[1]); return ld.recipeInstructions.length > 1 && ld.recipeIngredient.length > 0 && /href="\/#(recipe|matcha)-/.test(t) }), 'each page has its steps for Google and a way into the app');
ok(/Sitemap: https:\/\/cupgrade\.app\/sitemap\.xml/.test(read('robots.txt')), 'robots.txt names the sitemap');
{ const b = fs.readFileSync(path.join(root, 'icons/share.png')); ok(b.readUInt32BE(16) === 1200 && b.readUInt32BE(20) === 630 && /og:image" content="https:\/\/cupgrade\.app\/icons\/share\.png/.test(appHtml()), 'the share picture is 1200 by 630 and named in the app') }
// stock check
const shop = [{ n: 'Bombe – Ethiopia 250g', ok: true }, { n: 'EL PARAÍSO', ok: false }, { n: 'Hario V60 filters', ok: true }, { n: 'House Blend', ok: true }];
ok(match('Bombe', shop).length === 1 && match('El Paraiso', shop).length === 1 && !match('Bomb', shop).length, 'names match without accents, capitals or extra words, but not half words');
const c = compare([['Bombe', ''], ['El Paraiso', ''], ['House Blend', ''], ['Old one', '', 0]], shop); ok(c && c.in.join() === 'Bombe,House Blend' && c.out.join() === 'El Paraiso,Old one', 'in and out of stock');
ok(compare([['A lot'], ['Of other'], ['Coffees'], ['House Blend']], shop) === null, 'a shop that shows something else changes nothing');
// grinder and machine pages (0.22.3)
for (const [d, n] of [['grinders', 50], ['machines', 35]]) { const l = fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.html')), t = l.map(f => read(d + '/' + f));
  ok(l.length > n && l.every(f => map.includes(`https://cupgrade.app/${d}/${f === 'index.html' ? '' : f}<`)), `${l.length} pages in ${d}/, all in the sitemap`);
  ok(new Set(t.map(x => /<title>(.*?)</.exec(x)[1])).size === l.length, d + ': every page has its own title');
  ok(l.every((f, i) => f === 'index.html' || /Sources: <a href="https?:/.test(t[i])), d + ': every page names its source') }
{ const bad = []; for (const d of ['recipes', 'grinders', 'machines', 'brew-school', 'roasters']) for (const f of fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.html'))) for (const [, h] of read(d + '/' + f).matchAll(/(?:href|src)="([^"#?]+)/g)) { if (/^(https?|mailto):/.test(h)) continue; const to = h.startsWith('/') ? h.slice(1) : path.join(d, h); if (!fs.existsSync(path.join(root, /(^|\/)$/.test(to) || to === '.' ? path.join(to, 'index.html') : to))) bad.push(d + '/' + f + ' to ' + h) } ok(!bad.length, 'no broken links between the pages ' + bad.slice(0, 5).join(', ')) }
// Brew school pages and drawings (0.27.1)
{ const l = fs.readdirSync(path.join(root, 'brew-school')), t = l.map(f => read('brew-school/' + f)), n = [...read('school/school.js').split('const K={')[0].matchAll(/^([a-z0-9]+):\{n:'/gm)].length;
  ok(n > 10 && l.length === n + 5 && l.every(f => map.includes(`https://cupgrade.app/brew-school/${f === 'index.html' ? '' : f}<`)), `${l.length} Brew school pages: every method, four tastes and the overview, all in the sitemap`);
  ok(new Set(t.map(x => /<title>(.*?)</.exec(x)[1])).size === l.length && t.every(x => /href="\/#(recipe-|log|school)/.test(x) && !/guest/i.test(x)), 'each has its own title and a way into the app, nothing about guests');
  ok(pages.filter(f => f !== 'index.html').every(f => /<img src="\/drawings\/\w+\.svg" alt="Drawing of an? /.test(read('recipes/' + f))) && !map.includes('.svg'), 'every recipe page has its drawing') }
{ const s = read('grinders/wilfa-svart.html'); ok(/dots 10 to 13 \(AEROPRESS\)/.test(s) && /did not measure/.test(s), 'the Wilfa Svart page has the app’s V60 setting and says it is a starting point') }
ok(/href="\/recipes\/"/.test(appHtml()) && /\(recipes\|grinders\|machines\|brew-school\|roasters\)/.test(read('sw.js')), 'the app links to the pages, and never saves one of them as the app');
// roaster pages (Erwin, 26 Dec 2026)
{ const l = fs.readdirSync(path.join(root, 'roasters')).filter(f => f !== 'index.html'), t = l.map(f => read('roasters/' + f)), all = read('roasters/index.html');
  ok(l.length > 60 && l.every(f => map.includes(`https://cupgrade.app/roasters/${f}<`) && all.includes(`href="${f}"`)) && map.includes('https://cupgrade.app/roasters/<'), l.length + ' roaster pages, all in the sitemap and in the list');
  ok(new Set(t.map(x => /<title>(.*?)</.exec(x)[1])).size === l.length && t.every(x => x.includes('href="/#coffee-') && x.split('href="/#coffee-').length > MIN), 'roasters: every page has its own title and enough coffees');
  ok(t.every(x => /isn’t connected to/.test(x) && x.includes('mailto:' + MAIL) && !/<img/.test(x)), 'roasters: every page says we are not connected to them and how to reach us');
  // the links into the app open the right roaster and coffee
  const b = await launch(), p = await b.newPage(), bad = []; await p.route('**/*', r => r.request().url().startsWith('http://sweet.test/') ? r.fulfill({ contentType: 'text/html', body: appHtml() }) : r.abort()); await p.goto('http://sweet.test/#home');
  const un = s => s.replace(/&amp;/g, '&'); for (const x of t) for (const [k, re] of [['roaster', /href="\/(#roaster-[^"]+)"/], ['coffee', /href="\/(#coffee-[^"]+)"/]]) { const h = un(re.exec(x)[1]), want = decodeURIComponent(k === 'coffee' ? h.split('~')[1] : h.slice(9)); await p.evaluate(h => { location.hash = h }, h); try { await p.waitForFunction(w => document.querySelector('#app h1')?.textContent.trim() === w, want, { timeout: 3000 }) } catch (e) { bad.push(h) } }
  await b.close(); ok(!bad.length, 'the links open the right roaster and coffee in the app ' + bad.slice(0, 5).join(' ')) }
// being found (1 Jan 2027): dates in the sitemap, place in the site, pictures, a page for wrong addresses, and an icon Google can read
{ const all = ['recipes', 'grinders', 'machines', 'brew-school', 'roasters'].flatMap(d => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.html')).map(f => d + '/' + f)), t = all.map(read), home = appHtml(), lds = x => [...x.matchAll(/ld\+json">(.*?)<\/script>/g)].map(m => JSON.parse(m[1]));
  ok((map.match(/<url>/g) || []).length === all.length + 1 && [...map.matchAll(/<url><loc>[^<]+<\/loc><lastmod>(\d{4}-\d\d-\d\d)<\/lastmod><\/url>/g)].length === all.length + 1, 'every address in the sitemap says when it changed');
  ok(t.every((x, i) => { const c = lds(x).find(l => l['@type'] === 'BreadcrumbList').itemListElement; return c.length === (all[i].endsWith('/index.html') ? 2 : 3) && x.includes(`canonical" href="${c[c.length - 1].item}"`) }), 'every page tells its place in the site');
  ok(t.every(x => { const f = /og:image" content="https:\/\/cupgrade\.app\/([^"]+)"/.exec(x)[1]; return fs.existsSync(path.join(root, f)) && lds(x).every(l => (l.image || []).every(i => fs.existsSync(path.join(root, i.replace('https://cupgrade.app/', ''))))) }), 'every picture named for sharing and for Google exists');
  const made = JSON.parse(read('drawings/pictures.json')), old = fs.readdirSync(path.join(root, 'drawings')).filter(f => f.endsWith('.svg') && made[f.slice(0, -4)] !== createHash('sha1').update(read('drawings/' + f)).digest('hex').slice(0, 12)); ok(!old.length, 'the share pictures match the drawings, else run node tools/share-pictures.mjs ' + old.join(' '));
  ok(/noindex/.test(read('404.html')) && !map.includes('404') && !/(href|src)="(?![/#]|https:)/.test(read('404.html')), 'a wrong address gets a page that works from every folder and stays out of Google');
  ok(!/<link rel="(icon|apple-touch-icon)"[^>]*href="data:/.test(home) && lds(home)[0]['@graph'].some(x => x['@type'] === 'WebSite' && x.name === 'Cupgrade'), 'the app has an icon file and a site name for Google');
  const key = fs.readdirSync(root).find(f => /^[0-9a-f]{32}\.txt$/.test(f)); ok(key && read(key).trim() === key.slice(0, -4) && read('.github/workflows/indexnow.yml').includes(key.slice(0, -4)), 'the key file for Bing matches') }
process.exit(fail ? 1 : 0);
