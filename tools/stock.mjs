// Weekly stock check: asks each roaster's webshop what is for sale and writes data/stock.json, which the app lays over its own coffee list.
// It marks the coffees we list as in or out of stock, and adds new ones by itself when the shop clearly sells them as coffee (tools/coffee.mjs). Doubtful ones are only printed.
// Added coffees (add in the file) stay there, also when sold out: Erwin wants a coffee kept for at least 3 months and as long as anyone brews with it, and this tool can't see brews. It prints the ones that are gone longer.
// It also saves the page of each coffee in the shop (u), for the "Buy at" button. Shops it can't read are looked up by hand, in data/links.json.
// Run: node tools/stock.mjs          Try it without writing: node tools/stock.mjs --dry          Only one country: --co=BE, --co=DE and so on
import { createRequire } from 'module';
import { coffees as sorted, words } from './coffee.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire(process.env.PW_MODULES || '/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), OUT = path.join(root, 'data/stock.json'), dry = process.argv.includes('--dry');
export const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&amp;|&#0?38;/g, '&').replace(/&#8217;|[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
// is this product one of our coffees? The same name, or our name as whole words inside a longer product name ("Bombe" in "Bombe - Ethiopia 250g")
export function match(coffee, products) { const c = norm(coffee), same = products.filter(p => norm(p.n) === c); if (same.length) return same; const inside = c.length < 4 ? [] : products.filter(p => (' ' + norm(p.n) + ' ').includes(' ' + c + ' ')); if (inside.length) return inside;
  // or all our words in another order or language ("Kimuli Washed Filter" in "FILTER - Uganda Kimuli WASHED")
  const w = words(coffee); return w.length < 2 ? [] : products.filter(p => { const o = new Set(words(p.n)); return w.every(x => o.has(x)) }) }
// what the shop says about our coffees. null when too little matches: then the shop shows something else and we keep what we had
export function compare(coffees, products, minShare = 0.4) {
  const r = { in: [], out: [], gone: [] }; let listed = 0, was = 0;
  for (const c of coffees) { const m = match(c[0], products), now = m.some(p => p.ok); if (c[2] !== 0) was++; if (m.length && c[2] !== 0) listed++; (now ? r.in : r.out).push(c[0]) }
  return minShare >= 0 && (!was || listed / was < minShare || !r.in.length) ? null : r }

// the page of each coffee we list: the one that is for sale first, then the shortest name ("Bombe" before "Bombe gift box"). Only https, and only on the shop's own site
export function links(coffees, products, origin) { const host = h => h.replace(/^www\./, ''), own = u => { try { const x = new URL(u); return x.protocol === 'https:' && host(x.hostname) === host(new URL(origin).hostname) } catch (e) { return false } };
  return Object.fromEntries(coffees.map(c => [c[0], match(c[0], products).filter(p => own(p.u)).sort((a, b) => b.ok - a.ok || a.n.length - b.n.length)[0]?.u]).filter(x => x[1])) }

// a shop that says "too many requests" (429) gets the time it asks for, up to 70 seconds, and two more tries; then it goes in BUSY, so it isn't mistaken for a shop without a list
const BUSY = new Set(), rest = ms => new Promise(go => setTimeout(go, ms));
export async function get(url, wait = rest) { const host = new URL(url).host;
  for (let n = 0; n < 3; n++) { const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
    try { const r = await fetch(url, { signal: c.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; coffee-stock-check)', Accept: 'application/json' } });
      if (r.status === 429 || r.status === 503) { BUSY.add(host); clearTimeout(t); if (n < 2) await wait(Math.min(70, +r.headers.get('retry-after') || 30) * 1000); continue }
      if (r.ok) BUSY.delete(host); return r.ok ? JSON.parse(await r.text()) : null } catch (e) { return null } finally { clearTimeout(t) } }
  return null }
async function shop(origin) {
  const all = []; for (let n = 1; n <= 4; n++) { const j = await get(`${origin}/products.json?limit=250&page=${n}`); if (!Array.isArray(j?.products)) break; all.push(...j.products.map(p => ({ n: p.title, u: p.handle ? origin + '/products/' + p.handle : '', ok: (p.variants || []).some(v => v.available), type: p.product_type, tags: [].concat(p.tags || []).flatMap(t => String(t).split(',')), sizes: (p.variants || []).flatMap(v => v.title === 'Default Title' ? [] : [v.title, v.grams ? v.grams + ' g' : '']), body: p.body_html }))); if (j.products.length < 250) break }
  if (all.length) return { kind: 'Shopify', all };
  for (let n = 1; n <= 4; n++) { const j = await get(`${origin}/wp-json/wc/store/v1/products?per_page=100&page=${n}`); if (!Array.isArray(j)) break; all.push(...j.map(p => ({ n: p.name, u: p.permalink || '', ok: p.is_in_stock !== false && p.is_purchasable !== false, type: '', tags: [...(p.categories || []), ...(p.tags || [])].map(c => c.name), sizes: (p.attributes || []).flatMap(a => (a.terms || []).map(t => t.name)), body: (p.short_description || '') + ' ' + (p.description || '') }))); if (j.length < 100) break }
  return all.length ? { kind: 'WooCommerce', all } : null }

async function main() {
  const HOOK = "track('app_open',{...(CO?", html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'); if (html.split(HOOK).length !== 2) throw new Error('The line this tool hooks into (track app_open) changed in index.html');
  const b = await chromium.launch(), p = await b.newPage(); await p.route('**/*', r => r.request().url() === 'http://sweet.test/' ? r.fulfill({ contentType: 'text/html', body: html.replace(HOOK, 'window.__R={ROASTERS,RINFO};' + HOOK) }) : r.abort());
  await p.goto('http://sweet.test/'); const CC = (process.argv.find(a => a.startsWith('--co=')) || '').slice(5), list = (await p.evaluate(() => __R.ROASTERS.map(r => ({ name: r.name, co: r.co || 'NL', own: r.coffees.filter(c => c[0] === 'Steady Eddy House Blend'), coffees: r.coffees.filter(c => c[0] !== 'Steady Eddy House Blend'), urls: [__R.RINFO[r.name]?.shop, __R.RINFO[r.name]?.web].filter(Boolean) })))).filter(x => !CC || x.co === CC); await b.close();
  let old = {}; try { old = JSON.parse(fs.readFileSync(OUT, 'utf8')).r || {} } catch (e) { }
  const today = new Date().toISOString().slice(0, 10), r = {}, say = [], gone = []; let read = 0, linked = 0, added = 0;
  const one = async x => {
    const was = old[x.name], known = [...x.coffees, ...(was?.add || []).filter(a => !x.coffees.some(c => norm(c[0]) === norm(a[0])))]; let s = null, at = ''; for (const o of new Set(x.urls.map(u => new URL(u).origin))) if ((s = await shop(o))) { at = o; break }
    const found = s ? sorted(s.all, x.name) : { yes: [], maybe: [] }, sale = found.yes.filter(y => y.ok);
    // our names don't match any more: with 3 clear coffees for sale it is still their coffee shop, and our list is what got old
    const c = s && (compare(known, s.all) || (sale.length >= 3 ? compare(known, s.all, -1) : null));
    if (!c) { if (was) r[x.name] = was; say.push(`- ${x.name}: ${!x.urls.length ? 'no website known' : s ? 'read, but we can’t tell which products are coffee (' + s.all.length + ' products)' + (dry ? ': ' + s.all.filter(q => q.ok).slice(0, 40).map(q => [q.n, q.type, q.tags.slice(0, 4).join('+'), q.sizes.slice(0, 2).join('+')].join(' | ')).join(' ;; ') : '') : x.urls.some(u => BUSY.has(new URL(u).host)) ? 'the shop was too busy to answer (429), last week’s stock stays' : 'the shop has no list we can read'}`); return }
    const same = (a, b) => { a = ' ' + norm(a) + ' '; b = ' ' + norm(b) + ' '; if (a.includes(b) || b.includes(a)) return true; const x = words(a), y = words(b), in2 = (p, q) => p.length > 1 && p.every(w => q.includes(w)); return in2(x, y) || in2(y, x) }, fresh = sale.filter(y => ![...known, ...x.own].some(k => same(k[0], y.name)));
    const add = [...(was?.add || []).filter(a => known.includes(a)), ...fresh.map(y => [y.name, y.origin, 1, y.roast])], all = [...known, ...fresh.map(y => [y.name, y.origin, 1, y.roast])]; added += fresh.length;
    const u = links(all, s.all, at); for (const y of fresh) if (!u[y.name] && y.u) Object.assign(u, links([[y.name]], [{ n: y.name, ok: true, u: y.u }], at));
    // when we last saw each sold-out coffee for sale
    const last = {}; for (const n of c.out) { const d = was?.last?.[n] || (was?.in?.includes(n) ? was.at : today); last[n] = d; if (Date.now() - Date.parse(d) > 92 * 864e5) gone.push(`${x.name}: ${n} (since ${d})`) }
    linked += Object.keys(u).length; read++; r[x.name] = { at: today, in: [...c.in, ...fresh.map(y => y.name)], out: c.out, last, add, u };
    const doubt = found.maybe.filter(n => !all.some(k => same(k[0], n)));
    say.push(`- **${x.name}** (${s.kind}): ${c.in.length + fresh.length} in stock, ${c.out.length} out${fresh.length ? `. Added: ${fresh.map(y => y.name + (y.origin ? ` (${y.origin})` : '')).join('; ')}` : ''}${doubt.length ? `. Not sure: ${doubt.slice(0, 15).join('; ')}${doubt.length > 15 ? ` and ${doubt.length - 15} more` : ''}` : ''}`) };
  const todo = [...list]; await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await one(todo.shift()) }));
  const text = `Read ${read} of ${list.length} roasters on ${today}, and found the page of ${linked} coffees. New coffees added: ${added}\n\n${say.sort().join('\n')}\n${gone.length ? `\nSold out for more than 3 months. Remove one only if nobody brewed with it in that time:\n${gone.map(g => '- ' + g).join('\n')}\n` : ''}`; console.log(text); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
  if (!read) { console.log('FAIL no shop could be read, nothing written'); process.exit(1) }
  if (dry) console.log('DATA ' + JSON.stringify(r));
  if (!dry) fs.writeFileSync(OUT, JSON.stringify({ r: Object.fromEntries(Object.entries(CC ? { ...old, ...r } : r).sort()) }, null, 1) + '\n');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
