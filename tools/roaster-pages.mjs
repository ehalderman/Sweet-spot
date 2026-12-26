// One plain web page per coffee roaster (roasters/), so Google can find them and a roaster can link to theirs (Erwin, 26 Dec 2026). Used by recipe-pages.mjs, which writes them; the app is the only source.
// Only roasters with enough coffees: Google sees many near-empty pages as spam. No logos or photos, and every page says that Cupgrade isn't connected to the roaster.
// Stock and links to one coffee in a shop are left out on purpose: they change every week in data/, without anyone running this tool.
import { slug } from './setting-pages.mjs';
export const MIN = 3, MAIL = 'hello@cupgrade.app';

// runs inside the app
export const readRoasters = () => {
  const { allRoasters, coffeeRows, RINFO, RINFO_D, ROAST, DAYS, hrs, coName } = __R, rows = coffeeRows();
  return allRoasters().map(r => { const I = RINFO[r.name] || {};
    return { name: r.name, city: r.city || I.city || '', co: r.co || 'NL', land: coName(r.co || 'NL'), checked: r.checked, web: I.web || '', shop: I.shop && I.shop !== I.web ? I.shop : '', ig: I.ig || '', about: I.about || '', cafeOnly: !!I.cafeOnly, hoursDate: RINFO_D,
      cafes: (I.shops || []).map(s => ({ n: s.n || 'Cafe', a: [s.a, s.c].filter(Boolean).join(', '), h: s.h ? DAYS.map((d, i) => [d, hrs(s.h[i]).replace(/\b0(\d:)/g, '$1').replace(' – ', ' to ')]) : null })),
      coffees: rows.filter(x => x.r === r.name).map(x => ({ name: x.name, origin: x.origin, country: x.country, roast: ROAST[x.roast]?.n || '' })) } });
};

export function roasterPages(all, { SITE, esc, head, foot, recipes }) {
  const files = {}, list = all.filter(r => r.coffees.length >= MIN), land = r => r.land === 'Netherlands' ? 'the Netherlands' : r.land === 'United States' ? 'the United States' : r.land === 'United Kingdom' ? 'the United Kingdom' : r.land;
  const place = r => [r.city, land(r)].filter(Boolean).join(', '), and = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1], abc = l => [...l].sort((a, b) => a.name.localeCompare(b.name));
  const out = (u, t) => `<a href="${esc(u)}" rel="noopener">${esc(t)}</a>`, host = u => new URL(u).hostname.replace(/^www\./, ''), en = encodeURIComponent, link = r => `<a href="${slug(r.name)}.html">${esc(r.name)}</a>`;
  const add = (name, title, desc, body) => { const f = `roasters/${name ? slug(name) : 'index'}.html`; if (files[f]) throw new Error('Two pages want to be ' + f); files[f] = head(title + ' | Cupgrade', desc, SITE + (name ? f : 'roasters/')) + body + foot };
  // days in a row with the same hours on one line
  const days = h => h.reduce((l, [d, t]) => { const p = l[l.length - 1]; if (p && p[2] === t) { p[1] = d; p[3]++ } else l.push([d, d, t, 1]); return l }, []).map(([a, b, t, n]) => [a === 'Monday' && b === 'Sunday' ? 'Every day' : a === b ? a : a + (n === 2 ? ' and ' : ' to ') + b, t]);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1), ways = [['v60', 'V60'], ['aeropress', 'AeroPress'], ['frenchpress', 'French press'], ['moccamaster', 'Filter machine'], ['espresso', 'Espresso']].filter(([k]) => recipes.includes(k));

  for (const r of list) {
    const n = r.coffees.length, count = {}; for (const c of r.coffees) if (c.country) count[c.country] = (count[c.country] || 0) + 1;
    const from = Object.entries(count).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 4).map(([c]) => c), near = abc(list.filter(x => x !== r && x.co === r.co && x.city === r.city)), roast = r.coffees.some(c => c.roast);
    const title = /coffee|koffie|roast|brander/i.test(r.name) ? r.name : r.name + ' coffee';
    add(r.name, `${title}, ${r.city || r.land}: coffees and recipes`, `${n} coffees from ${r.name} in ${r.city || land(r)}${from.length ? `, with beans from ${and(from.slice(0, 3))}` : ''}. See the list${r.cafes.length ? ', the cafes' : ''} and how to brew them at home.`,
      `<h1>${esc(r.name)}</h1>
<p class="lead">Coffee roaster in ${esc(place(r))}.${r.about ? ` ${esc(r.about)}.` : ''}${from.length ? ` ${from.length > 1 ? 'Their beans come from places such as' : 'They have beans from'} ${esc(and(from))}.` : ''}</p>
<p><a class="btn" href="/#roaster-${en(r.name)}">Brew a coffee from ${esc(r.name)} ›</a></p>
<h2>Coffees</h2>
<table><thead><tr><th>Coffee</th><th>${roast ? 'Origin and roast' : 'Origin'}</th></tr></thead><tbody>${r.coffees.map(c => `<tr><td><a href="/#coffee-${en(r.name)}~${en(c.name)}">${esc(c.name)}</a></td><td>${esc([cap(c.origin), c.roast && !c.origin.toLowerCase().includes(c.roast.toLowerCase()) ? c.origin ? c.roast.toLowerCase() + ' roast' : c.roast + ' roast' : ''].filter(Boolean).join(', ') || 'Not known')}</td></tr>`).join('')}</tbody></table>
<p>${r.checked ? `Taken from their ${r.cafeOnly ? 'website' : 'webshop'} on ${esc(r.checked)}. ` : ''}Coffees come and go, so check with ${esc(r.name)} what they have now.${r.cafeOnly ? ' They sell their coffee in their cafes only.' : ''}</p>
<h2>How to brew them</h2>
<p>Start with one of these recipes. Then rate your cup in Cupgrade, and it says what to change next time. Tastes off? Read <a href="/brew-school/why-is-my-coffee-sour.html">why coffee gets sour</a> or <a href="/brew-school/why-is-my-coffee-bitter.html">bitter</a>.</p>
<ul>${ways.map(([k, t]) => `<li><a href="/recipes/${k}.html">${t} recipe</a></li>`).join('')}<li><a href="/grinders/">The setting for your grinder</a></li></ul>
${r.cafes.length ? `<h2>${r.cafes.length > 1 ? 'Cafes' : 'Cafe'}</h2>\n${r.cafes.map(s => `<p><b>${esc(s.n)}</b><br>${esc(s.a)}</p>\n${s.h ? `<table><tbody>${days(s.h).map(([d, h]) => `<tr><td>${d}</td><td>${esc(h)}</td></tr>`).join('')}</tbody></table>\n` : ''}`).join('')}${r.cafes.some(s => s.h) ? `<p>Hours checked ${esc(r.hoursDate)}. They can change, so check before you go.</p>\n` : ''}` : ''}${r.web || r.ig ? `<h2>Website</h2>\n<ul>${[r.web && out(r.web, host(r.web)), r.shop && out(r.shop, 'Webshop'), r.ig && out(`https://www.instagram.com/${r.ig}/`, 'Instagram')].filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ul>\n` : ''}<h2>Is this your roastery?</h2>
<p>Tell us what to change or add: <a href="mailto:${MAIL}?subject=${en('Our page on Cupgrade: ' + r.name)}">${MAIL}</a>. Cupgrade isn’t connected to ${esc(r.name)}. We made this page for people who brew their coffee.</p>
${near.length ? `<h2>More roasters in ${esc(r.city)}</h2>\n<ul>${near.map(x => `<li>${link(x)}</li>`).join('')}</ul>\n` : ''}<p><a href="./">All roasters ›</a></p>
`);
  }
  const lands = [...new Set(list.map(r => r.land))].sort((a, b) => list.filter(r => r.land === b).length - list.filter(r => r.land === a).length || a.localeCompare(b));
  add('', 'Coffee roasters and their coffees', `${list.length} coffee roasters, most of them in ${land(list.find(r => r.land === lands[0]))}, with their coffees, their cafes and recipes to brew them at home.`, `<h1>Coffee roasters</h1>
<p class="lead">Pick a roaster to see their coffees and how to brew them.</p>
${lands.map(l => `<h2>${esc(land(list.find(r => r.land === l))).replace(/^the /, 'The ')}</h2>\n<table><thead><tr><th>Roaster</th><th>City</th></tr></thead><tbody>${abc(list.filter(r => r.land === l)).map(r => `<tr><td>${link(r)}</td><td>${esc(r.city)}</td></tr>`).join('')}</tbody></table>\n`).join('')}<p>Is your roastery missing? Write to <a href="mailto:${MAIL}?subject=${en('Add our roastery to Cupgrade')}">${MAIL}</a>.</p>
<p><a href="/recipes/">All recipes ›</a></p>
<p><a class="btn" href="/#coffees">Find coffee in Cupgrade ›</a></p>
`);
  return files;
}
