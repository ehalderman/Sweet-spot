// Makes one plain web page per recipe in recipes/, per grinder in grinders/, per machine in machines/, per Brew school lesson in brew-school/ and per roaster in roasters/, plus the drawings in drawings/ and sitemap.xml, so Google can find them. The app is the only source: never edit these pages by hand.
// Run after changing a recipe, grinder, machine, roaster or coffee: node tools/recipe-pages.mjs      Only check that the pages are up to date: node tools/recipe-pages.mjs --check
// Left out: hidden methods and the championship recipes.
import { createRequire } from 'module'; import { readSettings, settingPages, slug } from './setting-pages.mjs'; import { schoolPages, lesson } from './school-pages.mjs'; import { readRoasters, roasterPages } from './roaster-pages.mjs';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire(process.env.PW_MODULES || '/opt/node22/lib/node_modules/');
const { chromium } = require('playwright');
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), SITE = 'https://cupgrade.app/', check = process.argv.includes('--check');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// open the app and read its recipes
const HOOK = "track('app_open',{...(CO?", html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (html.split(HOOK).length !== 2) throw new Error('The line this tool hooks into (track app_open) changed in index.html');
const b = await chromium.launch(), p = await b.newPage();
await p.route('**/*', r => r.request().url().startsWith('http://sweet.test/') ? r.fulfill({ contentType: 'text/html', body: html.replace(HOOK, 'window.__R={RECIPES,METHODS,MATCHA,HIDDEN_M,extraAmt,WU,roastTemp,GRINDERS,GSRC,gRange,scaleOf,FMX,FMG,fmRec,MACHDB,MACHX,MACHINES,machTemp,machWin,ESPTEMP,CUPML,ICON,allRoasters,coffeeRows,hrs,DAYS,coName,ROAST,get RINFO(){return RINFO},get RINFO_D(){return RINFO_D}};' + HOOK) }) : r.abort());
await p.goto('http://sweet.test/#home');
const list = await p.evaluate(() => {
  const { RECIPES, METHODS, HIDDEN_M, extraAmt, WU } = __R, hidden = new Set(HIDDEN_M), r5 = x => Math.round(x * 2) / 2, mmss = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  return Object.entries(RECIPES).filter(([, r]) => !r.wy && !hidden.has(r.method)).map(([key, r]) => {
    const m = METHODS[r.method], W = r.water, D = r.dose, u = WU(r.method), esp = r.method === 'espresso';
    const add = r.add ? Math.round(W * r.add.f / 5) * 5 + (/ice/i.test(r.add.k) ? ' g' : ' ml') : '';
    const fill = s => s.replace(/\{D(\d+)\}/g, (_, n) => r5(D * n / 100) + ' g').replace('{D}', D + ' g').replace('{W}', W + ' ' + u).replace('{B}', Math.round(Math.min(0.35 * W, D * 2.5)) + ' g').replace(/\{P([\d.]+)\}/g, (_, n) => Math.round(W * n / 100) + ' g').replace(/\{E(\d)\}/g, (_, i) => extraAmt(r, +i, W, 1)).replace(/\{A\}/g, add);
    const short = s => (s || '').replace(/ ?Set your roast above and the temperature follows\./, '');
    return { key, link: 'recipe-' + key, method: m.name, m: r.method, short: r.short, name: r.short === 'Standard' ? m.name : r.title, desc: r.desc.replace(/ Start here\.$/, ''), by: r.by,
      facts: [['Coffee', D + ' g'], [esp ? 'Out' : 'Water', W + ' ' + u], ['Ratio', '1:' + (W / D < 10 ? r5(W / D) : Math.round(W / D))], esp ? ['Shot time', r.tmin + ' to ' + r.tmax + ' s'] : r.steps?.length ? ['Time', mmss(r.steps[r.steps.length - 1].end)] : null].filter(Boolean),
      need: [...(r.extras || []).map((e, i) => e.n ? extraAmt(r, i, W, 1) : extraAmt(r, i, W, 1) + ' ' + e.k.toLowerCase()), ...(r.add ? [add + ' ' + r.add.k.toLowerCase()] : [])],
      grind: r.grindNote || r.grind || '', temp: short(r.tempNote), prep: r.prep.map(fill), steps: esp ? [['', 'Start the shot and the timer together.'], ['', `Stop when the scale reads ${W} g. That should take ${r.tmin} to ${r.tmax} seconds.`]] : r.steps.map(s => [mmss(s.at), fill(s.text)]),
      after: [...(r.mix || []).map(x => x.t + ': ' + fill(x.x)), ...(r.mix || !r.finish ? [] : [fill(r.finish)]), ...(r.note ? [r.note] : [])], sec: esp ? r.tmax : r.steps?.length ? r.steps[r.steps.length - 1].end : 0 } })
});
for (const [key, title, desc, g, w, t, milk] of await p.evaluate(() => Object.entries(__R.MATCHA).map(([k, r]) => [k, r.title, r.desc, r.g, r.w, r.t, r.milk || 0]))) {
  await p.goto('about:blank'); await p.goto('http://sweet.test/#matcha-' + key); await p.click('.stages [data-p=brew]'); await p.waitForSelector('#mt-ln li', { state: 'attached' });
  const steps = await p.$$eval('#mt-ln li', l => l.map(x => x.lastElementChild.textContent.trim()));
  list.push({ key, link: 'matcha-' + key, method: 'Matcha', m: 'matcha', short: title, name: title, desc, by: '', facts: [['Matcha', g + ' g'], ['Water', w + ' ml'], ['Temperature', t + ' °C'], ...(milk ? [['Milk', milk + ' ml']] : [])], need: [], grind: '', temp: '', prep: [], steps: steps.map(s => ['', s]), after: [], sec: 0 });
}
const settings = await p.evaluate(readSettings), roasters = await p.evaluate(readRoasters), heat = await p.evaluate(() => Object.fromEntries(['v60', 'aeropress'].map(m => [m, ['light', 'medium', 'dark'].map(k => [__R.ROAST[k].n, __R.roastTemp(m, k) + ' °C'])]))), ICON = await p.evaluate(() => ({ ...__R.ICON }));
await p.goto('about:blank'); for (const f of ['recipes', 'brewers', 'icons', 'school']) await p.addScriptTag({ content: fs.readFileSync(path.join(root, 'school', f + '.js'), 'utf8') }); const S = await p.evaluate(() => SCHOOL.pages());
await b.close();

const low = s => s.charAt(0).toLowerCase() + s.slice(1), dot = s => /[.!?]$/.test(s) ? s : s + '.';
const CSS = fs.readFileSync(path.join(root, 'recipes/recipes.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\.\.\/fonts/g, '/fonts').replace(/\n+/g, '\n').trim();
const head = (title, desc, url, ld) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#1f4d3a">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="max-image-preview:large">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Cupgrade">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}icons/share.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/icons/icon-64.png">
<style>${CSS}</style>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body>
<header><div><a href="/" aria-label="Cupgrade, home"><svg viewBox="32 46 142 112" aria-hidden="true"><path d="M36 52h104v56a44 44 0 0 1-44 44h-16a44 44 0 0 1-44-44z" fill="#fff"/><path d="M138 70h8a20 20 0 0 1 0 42h-10" fill="none" stroke="#fff" stroke-width="14"/><path d="M58 112L88 82L118 112" fill="none" stroke="#cf5a12" stroke-width="16"/></svg><span>C<b>up</b>grade <i>Beta</i></span></a><button type="button" id="mnb" aria-label="Menu" aria-expanded="false"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg></button></div></header>
<main>
`, foot = '</main>\n<footer><nav aria-label="More on Cupgrade"><a href="/recipes/">Recipes</a><a href="/grinders/">Grinder settings</a><a href="/machines/">Machine settings</a><a href="/brew-school/">Brew school</a><a href="/roasters/">Roasters</a></nav><p>© 2026 Erwin Halderman. All rights reserved.</p></footer>\n<script src="/recipes/menu.js?v=2"></script>\n</body>\n</html>\n', files = {}, url = r => SITE + 'recipes/' + r.key + '.html';
// pages that people find with a name (Erwin, 27 Dec 2026: Google shows the French press page for "James Hoffmann French press recipe"). Always "inspired by": it is our page, not theirs
const WEB = { frenchpress: { title: 'James Hoffmann-inspired French press recipe, step by step', h1: 'French press recipe, inspired by James Hoffmann',
  desc: 'A clean, sweet cup without sludge. 30 g coffee, 500 g water, about 10 minutes. See what to do at every step, and why it works.', lead: 'A clean, sweet cup without sludge. It takes about 10 minutes, and most of that is waiting.',
  why: ['<b>You wait longer.</b> All the coffee sits in all the water, so it slows down by itself. A few extra minutes do little harm.', '<b>You stir the crust and scoop off the foam.</b> Most of the grounds then sink. What keeps floating goes out, instead of into your cup.', '<b>You don’t press down.</b> Pressing stirs up the fine grounds that just sank. Here the mesh is only a sieve while you pour.', '<b>You don’t need a coarse grind.</b> The fine grounds get time to sink, so you can grind medium and get more taste out of the coffee.'],
  src: 'This is our own version of the method James Hoffmann shows in <a href="https://www.youtube.com/watch?v=st571DYYTR8" target="_blank" rel="noopener">The Ultimate French Press Technique</a> on YouTube. Cupgrade isn’t connected to him.' },
  // V60 and AeroPress (Erwin, 1 Jan 2027). amounts: [cups, coffee, and what to pour], only for the amounts in the recipe above; facts about tests and reasons come from the videos named in src
  v60: { title: 'V60 recipe inspired by James Hoffmann, step by step', h1: 'V60 recipe, inspired by James Hoffmann',
    desc: 'One clean, sweet cup in about 3 minutes. 15 g coffee, 250 g water. Every pour with its time, the grind setting for your grinder, and why each step works.', lead: 'One clean, sweet cup in a little over 3 minutes. Two pours after the bloom, one stir and one swirl.',
    amounts: ['For one cup or two', ['', 'One cup', 'Two cups'], [['Coffee', '15 g', '30 g'], ['Bloom', '38 g', '75 g'], ['First pour, up to', '150 g', '300 g'], ['Second pour, up to', '250 g', '500 g']], 'The times of the pours stay the same. Two cups take a bit longer to drain, so a slightly coarser grind can help.'],
    why: ['<b>The bloom lets gas out.</b> Fresh coffee holds gas that pushes water away. Wet all of it first and wait, and the rest of the water gets in evenly.', '<b>The swirl wets the dry clumps.</b> Coffee that stays dry during the bloom gives less taste later.', '<b>The first pour is the bigger one.</b> More than half of the water goes in early, while the coffee gives the most taste. A full cone also stays hotter.', '<b>The stir clears the walls.</b> Grounds that stick high on the paper are left out of the brew. One slow turn each way brings them back. Don’t make a whirlpool.', '<b>The last swirl makes the bed flat.</b> Water takes the easiest way down. Through a flat bed that is the same everywhere.'],
    more: [['Too fast or too slow?', '<p>Look at the clock when the last water has drained. It should be between 3:00 and 3:30.</p>\n<ul><li><b>Done well before 3:00:</b> the cup is often thin or sour. Grind a little finer.</li><li><b>Still dripping after 4:00:</b> the cup is often bitter or dry. Grind a little coarser and pour more gently.</li><li><b>Good time, but not a good taste:</b> believe your taste, not the clock.</li></ul>\n'],
      ['Questions', '<p><b>Do I need a kettle with a thin spout?</b> No, but it makes pouring slowly easier. With a normal kettle, pour close to the coffee.</p>\n<p><b>Plastic, glass or ceramic?</b> Plastic takes the least heat from the water. Warm a glass or ceramic cone well with hot water first.</p>\n<p><b>Why rinse the paper?</b> It takes away the paper taste, makes the filter stick to the cone and warms it up.</p>\n']],
    src: 'This is our own version, for one cup, of the method James Hoffmann shows in <a href="https://www.youtube.com/watch?v=AI4ynXzkSQo" target="_blank" rel="noopener">The Ultimate V60 Technique</a> on YouTube. Cupgrade isn’t connected to him.' },
  aeropress: { title: 'AeroPress recipe inspired by James Hoffmann, step by step', h1: 'AeroPress recipe, inspired by James Hoffmann',
    desc: 'A sweet, clean cup in about 3 minutes, without turning it upside down. 13 g coffee, 235 g water, the grind setting for your grinder, and why it works.', lead: 'A sweet, clean cup in about 3 minutes. No rinsing, no bloom and no turning it upside down.',
    amounts: ['For a smaller or a full cup', ['', 'Smaller cup', 'Full cup'], [['Coffee', '11 g', '13 g'], ['Water', '200 g', '235 g']], 'The steps and times stay the same.'],
    why: ['<b>All the water goes in at once.</b> The coffee sits in the water the whole time, so a bloom adds little here.', '<b>The plunger stops the drips.</b> Set 1 cm deep, it holds the water in the tube. That does the job of turning the AeroPress upside down, without the risk of hot coffee on your counter.', '<b>The swirl makes the grounds sink.</b> They settle in a flat layer on the filter, and the water passes evenly when you press.', '<b>You press slowly.</b> The brewing is mostly done by then. Pressing harder only makes it harder work.'],
    more: [['What you can skip', '<p>James Hoffmann tried many AeroPress habits side by side in <a href="https://www.youtube.com/watch?v=jBXm8fCWdo8" target="_blank" rel="noopener">an earlier video</a>. These made little or no difference to the taste:</p>\n<ul><li><b>Rinsing the paper.</b> The filter is tiny compared with the water.</li><li><b>Warming up the AeroPress.</b> Plastic takes very little heat from the water.</li><li><b>A bloom.</b> Pouring everything at once tasted just as good.</li><li><b>Brewing upside down.</b> Little gain, and it can come apart when you turn it.</li><li><b>Stopping at the hiss.</b> You can press all the way down.</li></ul>\n'],
      ['If pressing goes wrong', '<ul><li><b>It’s very hard to press:</b> the grind is too fine. Go a little coarser.</li><li><b>It goes down with no effort:</b> the grind is too coarse, and the cup is often sour or thin. Go a little finer.</li><li><b>It drips before you press:</b> set the plunger in sooner, right after pouring.</li></ul>\n']],
    src: 'This is our own version of the method James Hoffmann shows in <a href="https://www.youtube.com/watch?v=j6VlT_jUVPc" target="_blank" rel="noopener">The Ultimate AeroPress Technique</a> on YouTube, with a little more coffee and water. Cupgrade isn’t connected to him.' } };
// on those two: where to start on well-known grinders, from the grinder pages
const KNOWN = ['Comandante C40 MK4', 'Timemore Chestnut C2', '1Zpresso K-Ultra', 'KINGrinder K6', 'Baratza Encore', 'Fellow Ode Gen 2', 'Wilfa Svart'];
const table = (h, rows) => `<table><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>\n`;
const onGrinders = m => table(['Grinder', 'Start at'], KNOWN.map(n => { const g = settings.grinders.find(g => g.name.toLowerCase() === n.toLowerCase()); if (!g) throw new Error('No grinder called ' + n); return [`<a href="/grinders/${slug(g.name)}.html">${esc(g.name)}</a>`, esc(g.rows.find(r => r[0] === m)[2])] }));
for (const r of list) {
  const w = WEB[r.key], h1 = w?.h1 || r.name + ' recipe', amounts = r.facts.slice(0, 2).map(([k, v]) => v + ' ' + (k === 'Out' ? 'out' : k.toLowerCase())).join(', '), desc = w?.desc || `${dot(r.desc)} ${amounts}, with every step and time.`.replace(', with every step and time', r.steps.some(s => s[0]) ? ', with every step and time' : ', step by step');
  const ld = { '@context': 'https://schema.org', '@type': 'Recipe', name: h1, description: desc, image: [SITE + `drawings/${r.m}.png`, SITE + `drawings/${r.m}.svg`], author: { '@type': 'Organization', name: 'Cupgrade', url: SITE }, recipeCategory: 'Drink', keywords: [...new Set([r.name, r.method, r.m === 'matcha' ? 'matcha recipe' : 'coffee recipe'])].join(', '), recipeYield: '1', ...(r.sec ? { totalTime: `PT${Math.floor(r.sec / 60)}M${r.sec % 60}S` } : {}),
    recipeIngredient: [...r.facts.filter(([k]) => /^(Coffee|Matcha|Water|Milk)$/.test(k)).map(([k, v]) => v + ' ' + k.toLowerCase()), ...r.need], recipeInstructions: [...r.prep, ...r.steps.map(s => s[1]), ...r.after].map(text => ({ '@type': 'HowToStep', text })) };
  const more = list.filter(x => x.method === r.method && x !== r);
  files['recipes/' + r.key + '.html'] = head(w ? w.title + ' | Cupgrade' : `${h1}: ${amounts} | Cupgrade`, desc, url(r), ld) + `<div class="top"><div><h1>${esc(h1)}</h1>
<p class="lead">${esc(w?.lead || dot(r.desc))}${r.by && !w ? ` ${esc(dot(r.by))}` : ''}</p></div><img src="/drawings/${r.m}.svg" alt="Drawing of ${r.m === 'matcha' ? 'a matcha bowl and whisk' : esc(lesson(r.m)?.[1] || (/^[AEIO]/.test(r.method) ? 'an ' : 'a ') + r.method)}" width="100" height="120"></div>
<dl>${r.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
<p><a class="btn" href="/#${r.link}">Brew it with a timer ›</a></p>
${r.need.length ? `<h2>You also need</h2>\n<ul>${r.need.map(x => `<li>${esc(x)}</li>`).join('')}</ul>\n` : ''}${r.grind ? `<h2>Grind</h2>\n<p>${esc(dot(r.grind))} See <a href="/grinders/">the setting for your grinder</a>${w?.amounts ? ', or start here' : ''}.</p>\n${w?.amounts ? onGrinders(r.m) : ''}` : ''}${r.temp ? `<h2>Water temperature</h2>\n<p>${esc(r.temp)}</p>\n${w?.amounts ? table(['Roast', 'Water'], heat[r.m]) : ''}` : ''}${r.prep.length ? `<h2>Before you start</h2>\n<ol>${r.prep.map(x => `<li>${esc(x)}</li>`).join('')}</ol>\n` : ''}<h2>Steps</h2>
<ol${r.steps.some(s => s[0]) ? ' class="t"' : ''}>${r.steps.map(([t, x]) => `<li>${t ? `<b>${t}</b> ` : ''}${esc(x)}</li>`).join('')}</ol>
${r.after.map(x => `<p>${esc(x)}</p>\n`).join('')}${w?.amounts ? `<h2>${w.amounts[0]}</h2>\n${table(w.amounts[1], w.amounts[2])}<p>${w.amounts[3]}</p>\n` : ''}${w ? `<h2>Why it works</h2>\n<ul>${w.why.map(x => `<li>${x}</li>`).join('')}</ul>\n${(w.more || []).map(([t, x]) => `<h2>${t}</h2>\n${x}`).join('')}<p>${w.src}</p>\n` : ''}<h2>Not quite right?</h2>
<p>${r.method === 'Matcha' ? 'Tell Cupgrade how it tasted, and it says what to change next time.' : 'Sour often means too little was extracted: grind a little finer. Bitter often means too much: grind a little coarser. Change one thing at a time. Rate your cup in Cupgrade and it works out the next step for you.'}</p>
${r.m === 'matcha' ? '' : `<ul>${lesson(r.m) ? `<li><a href="/brew-school/${lesson(r.m)[0]}.html">How ${esc(lesson(r.m)[1])} works, with tips</a></li>` : ''}<li><a href="/brew-school/why-is-my-coffee-sour.html">Why is my coffee sour?</a></li><li><a href="/brew-school/why-is-my-coffee-bitter.html">Why is my coffee bitter?</a></li></ul>\n`}${more.length ? `<h2>More ${esc({ Matcha: 'matcha', 'Espresso machine': 'espresso' }[r.method] || r.method)} recipes</h2>\n<ul>${more.map(x => `<li><a href="${x.key}.html">${esc(x.name)}</a></li>`).join('')}</ul>\n` : ''}<p><a href="./">All recipes ›</a></p>
` + foot;
}
const groups = [...new Set(list.map(r => r.method))];
files['recipes/index.html'] = head('Coffee and matcha recipes, step by step | Cupgrade', 'Recipes for AeroPress, V60, French press, filter machines, espresso, Vietnamese phin and matcha, with amounts, times and steps.', SITE + 'recipes/') + `<h1>Coffee and matcha recipes</h1>
<p class="lead">Better cups, one brew at a time. Each recipe has the amounts, the times and every step.</p>
${groups.map(g => `<h2 class="pic"><img src="/drawings/${list.find(r => r.method === g).m}.svg" alt="" width="35" height="42">${esc(g)}</h2>\n<ul>${list.filter(r => r.method === g).map(r => `<li><a href="${r.key}.html">${esc(r.name)}</a>: ${esc(low(dot(r.desc)).replace(/^hanoi/, 'Hanoi').replace(/^huế/, 'Huế'))}</li>`).join('')}</ul>\n`).join('')}<h2>Settings for your gear</h2>\n<ul><li><a href="/grinders/">Coffee grinder settings</a></li><li><a href="/machines/">Coffee machine settings</a></li></ul>\n<h2>Learn how it works</h2>\n<ul><li><a href="/brew-school/">Brew school: how each method works, and how to fix the taste</a></li></ul>\n<h2>Coffee</h2>\n<ul><li><a href="/roasters/">Coffee roasters and their coffees</a></li></ul>
<p><a class="btn" href="/">Open Cupgrade ›</a></p>
` + foot;
Object.assign(files, settingPages(settings, { root, SITE, esc, head, foot, recipes: list.map(r => r.key) }), schoolPages({ S, ICON }, { SITE, esc, head, foot, recipes: list.map(r => r.key) }), roasterPages(roasters, { SITE, esc, head, foot, recipes: list.map(r => r.key) }));
// every page under a list gets its place in the site for Google (Cupgrade > Recipes > V60 recipe), and a page about one method its own picture when someone shares it (tools/share-pictures.mjs)
const PART = { recipes: 'Recipes', grinders: 'Grinder settings', machines: 'Machine settings', 'brew-school': 'Brew school', roasters: 'Roasters' }, crumb = l => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: l.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
for (const f of Object.keys(files).filter(f => f.endsWith('.html'))) { const [d, n] = f.split('/'), h1 = /<h1>(.*?)<\/h1>/.exec(files[f])[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'), pic = /<div class="top">.*?<img src="\/drawings\/([\w-]+)\.svg"/s.exec(files[f])?.[1];
  const l = [['Cupgrade', SITE], [PART[d], `${SITE}${d}/`], ...(n === 'index.html' ? [] : [[h1, SITE + f]])];
  files[f] = files[f].replace('</head>', () => `<script type="application/ld+json">${JSON.stringify(crumb(l)).replace(/</g, '\\u003c')}</script>\n</head>`); if (pic) files[f] = files[f].replace(`${SITE}icons/share.png">`, `${SITE}drawings/${pic}.png">`) }

// sitemap.xml says when each page last changed. Only its own text counts (what is in <main>), not the top or bottom that all pages share, so search engines can trust the date.
const now = f => { try { return fs.readFileSync(path.join(root, f), 'utf8') } catch (e) { return '' } }, text = t => /<main>([\s\S]*?)<\/main>/.exec(t)?.[1].replace(/<p>© .*?<\/p>\n/, '') || '', today = new Date().toISOString().slice(0, 10), was = Object.fromEntries([...now('sitemap.xml').matchAll(/<loc>(.*?)<\/loc><lastmod>(.*?)</g)].map(m => [m[1], m[2]]));
const appDate = new Date(/APPD='(.*?)'/.exec(html)[1] + ' UTC').toISOString().slice(0, 10), loc = f => SITE + f.replace(/index\.html$/, ''), row = (u, d) => `<url><loc>${u}</loc><lastmod>${d}</lastmod></url>`;
files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[row(SITE, appDate), ...Object.keys(files).filter(f => f.endsWith('.html')).map(f => row(loc(f), was[loc(f)] && text(now(f)) === text(files[f]) ? was[loc(f)] : today))].join('\n')}\n</urlset>\n`;
// GitHub Pages shows 404.html for an address that doesn't exist
files['404.html'] = head('Page not found | Cupgrade', 'This page doesn’t exist.', SITE, null).replace(/<link rel="canonical".*\n<meta name="robots".*\n/, '<meta name="robots" content="noindex">\n').replace(/<meta property="og:.*\n|<meta name="twitter.*\n/g, '') + `<h1>This page doesn’t exist</h1>
<p class="lead">It may have moved. Try one of these.</p>
<ul><li><a href="/recipes/">Coffee and matcha recipes</a></li><li><a href="/grinders/">Coffee grinder settings</a></li><li><a href="/machines/">Coffee machine settings</a></li><li><a href="/brew-school/">Brew school</a></li><li><a href="/roasters/">Coffee roasters</a></li></ul>
<p style="margin-top:24px"><a class="btn" href="/">Open Cupgrade ›</a></p>
` + foot;

const DIRS = ['recipes', 'grinders', 'machines', 'brew-school', 'drawings', 'roasters'], pages = Object.keys(files).filter(f => /\/.*\.html$/.test(f)).length; for (const d of DIRS) fs.mkdirSync(path.join(root, d), { recursive: true });
const old = DIRS.flatMap(d => fs.readdirSync(path.join(root, d)).filter(f => /\.(html|svg)$/.test(f)).map(f => d + '/' + f)).filter(f => !files[f]), same = (f, t) => f === 'sitemap.xml' ? t.replace(/<lastmod>.*?<\/lastmod>/g, '') : t, stale = Object.keys(files).filter(f => same(f, now(f)) !== same(f, files[f])).concat(old);
const holes = Object.entries(files).filter(([, t]) => /\{[A-Z]\d*\}|undefined|NaN/.test(t)).map(([f]) => f);
if (holes.length) { console.log('FAIL a gap that was not filled in: ' + holes.join(' ')); process.exit(1) }
if (check) { console.log(stale.length ? 'FAIL recipe pages are out of date, run node tools/recipe-pages.mjs: ' + stale.join(' ') : `ok   ${pages} recipe, grinder, machine, Brew school and roaster pages are up to date`); process.exit(stale.length ? 1 : 0) }
for (const f of old) fs.unlinkSync(path.join(root, f)); for (const [f, t] of Object.entries(files)) fs.writeFileSync(path.join(root, f), t);
console.log(`${pages} pages, ${stale.length} files changed`);
