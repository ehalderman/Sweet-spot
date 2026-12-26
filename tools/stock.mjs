// Weekly stock check: asks each roaster's webshop what is for sale and writes data/stock.json, which the app lays over its own coffee list.
// It only marks coffees we already list as in or out of stock. It never adds or removes one: names it doesn't know are printed, so a person can add them.
// It also saves the page of each coffee in the shop (u), for the "Buy at" button. Shops it can't read are looked up by hand, in data/links.json.
// Run: node tools/stock.mjs          Try it without writing: node tools/stock.mjs --dry
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire(process.env.PW_MODULES || '/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), OUT = path.join(root, 'data/stock.json'), dry = process.argv.includes('--dry');
export const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&amp;|&#0?38;/g, '&').replace(/&#8217;|[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
// is this product one of our coffees? The same name, or our name as whole words inside a longer product name ("Bombe" in "Bombe - Ethiopia 250g")
export function match(coffee, products) { const c = norm(coffee), same = products.filter(p => norm(p.n) === c); return same.length ? same : c.length < 4 ? [] : products.filter(p => (' ' + norm(p.n) + ' ').includes(' ' + c + ' ')) }
// what the shop says about our coffees. null when too little matches: then the shop shows something else and we keep what we had
export function compare(coffees, products, minShare = 0.4) {
  const r = { in: [], out: [], gone: [] }; let listed = 0, was = 0;
  for (const c of coffees) { const m = match(c[0], products), now = m.some(p => p.ok); if (c[2] !== 0) was++; if (m.length && c[2] !== 0) listed++; (now ? r.in : r.out).push(c[0]) }
  return !was || listed / was < minShare || !r.in.length ? null : r }

// the page of each coffee we list: the one that is for sale first, then the shortest name ("Bombe" before "Bombe gift box"). Only https, and only on the shop's own site
export function links(coffees, products, origin) { const host = h => h.replace(/^www\./, ''), own = u => { try { const x = new URL(u); return x.protocol === 'https:' && host(x.hostname) === host(new URL(origin).hostname) } catch (e) { return false } };
  return Object.fromEntries(coffees.map(c => [c[0], match(c[0], products).filter(p => own(p.u)).sort((a, b) => b.ok - a.ok || a.n.length - b.n.length)[0]?.u]).filter(x => x[1])) }

async function get(url) { const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
  try { const r = await fetch(url, { signal: c.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; coffee-stock-check)', Accept: 'application/json' } }); if (!r.ok) return null; return JSON.parse(await r.text()) } catch (e) { return null } finally { clearTimeout(t) } }
async function shop(origin) {
  const all = []; for (let n = 1; n <= 4; n++) { const j = await get(`${origin}/products.json?limit=250&page=${n}`); if (!Array.isArray(j?.products)) break; all.push(...j.products.map(p => ({ n: p.title, u: p.handle ? origin + '/products/' + p.handle : '', ok: (p.variants || []).some(v => v.available) }))); if (j.products.length < 250) break }
  if (all.length) return { kind: 'Shopify', all };
  for (let n = 1; n <= 4; n++) { const j = await get(`${origin}/wp-json/wc/store/v1/products?per_page=100&page=${n}`); if (!Array.isArray(j)) break; all.push(...j.map(p => ({ n: p.name, u: p.permalink || '', ok: p.is_in_stock !== false && p.is_purchasable !== false }))); if (j.length < 100) break }
  return all.length ? { kind: 'WooCommerce', all } : null }

async function main() {
  const HOOK = "track('app_open',{...(CO?", html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'); if (html.split(HOOK).length !== 2) throw new Error('The line this tool hooks into (track app_open) changed in index.html');
  const b = await chromium.launch(), p = await b.newPage(); await p.route('**/*', r => r.request().url() === 'http://sweet.test/' ? r.fulfill({ contentType: 'text/html', body: html.replace(HOOK, 'window.__R={ROASTERS,RINFO};' + HOOK) }) : r.abort());
  await p.goto('http://sweet.test/'); const list = await p.evaluate(() => __R.ROASTERS.map(r => ({ name: r.name, coffees: r.coffees.filter(c => c[0] !== 'Steady Eddy House Blend'), urls: [__R.RINFO[r.name]?.shop, __R.RINFO[r.name]?.web].filter(Boolean) }))); await b.close();
  let old = {}; try { old = JSON.parse(fs.readFileSync(OUT, 'utf8')).r || {} } catch (e) { }
  const today = new Date().toISOString().slice(0, 10), r = {}, say = []; let read = 0, linked = 0;
  const one = async x => { if (!x.coffees.length) return; let s = null, at = ''; for (const o of new Set(x.urls.map(u => new URL(u).origin))) if ((s = await shop(o))) { at = o; break }
    const c = s && compare(x.coffees, s.all); if (!c) { if (old[x.name]) r[x.name] = old[x.name]; say.push(`- ${x.name}: ${!x.urls.length ? 'no website known' : s ? 'read, but the names don’t match ours (' + s.all.length + ' products)' : 'the shop has no list we can read'}`); return }
    const u = links(x.coffees, s.all, at); linked += Object.keys(u).length; read++; r[x.name] = { at: today, in: c.in, out: c.out, u }; const fresh = s.all.filter(q => q.ok && !x.coffees.some(k => match(k[0], [q]).length)).map(q => q.n);
    say.push(`- **${x.name}** (${s.kind}): ${c.in.length} in stock, ${c.out.length} out${fresh.length ? `. Not in our list: ${fresh.slice(0, 25).join(', ')}${fresh.length > 25 ? ` and ${fresh.length - 25} more` : ''}` : ''}`) };
  const todo = [...list]; await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await one(todo.shift()) }));
  const text = `Read ${read} of ${list.length} roasters on ${today}, and found the page of ${linked} coffees\n\n${say.sort().join('\n')}\n`; console.log(text); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
  if (!read) { console.log('FAIL no shop could be read, nothing written'); process.exit(1) }
  if (!dry) fs.writeFileSync(OUT, JSON.stringify({ r: Object.fromEntries(Object.entries(r).sort()) }, null, 1) + '\n');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
