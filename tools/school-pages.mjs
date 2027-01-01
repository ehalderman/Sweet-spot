// The Brew school pages for Google (brew-school/) and the drawings (drawings/*.svg). Used by recipe-pages.mjs, which writes them.
// The lessons come from school/school.js and the drawings from index.html, so change those. Only the texts around them, and the pages about one taste, are written here.
// One page per method, and one per question people type into a search engine: "why is my coffee sour".

// key in school.js: [name of the page, how it is called in a sentence, title for Google]
const M = {
  v60: ['v60', 'a V60', 'How to brew with a V60'], aeropress: ['aeropress', 'an AeroPress', 'How to use an AeroPress'], chemex: ['chemex', 'a Chemex', 'How to brew with a Chemex'],
  kalita: ['kalita-wave', 'a Kalita Wave', 'How to brew with a Kalita Wave'], switch: ['hario-switch', 'a Hario Switch', 'How to brew with a Hario Switch'], frenchpress: ['french-press', 'a French press', 'How to use a French press'], moka: ['moka-pot', 'a moka pot', 'How to use a moka pot'],
  moccamaster: ['filter-machine', 'a filter machine', 'How to make better coffee with a filter machine'], espresso: ['espresso-machine', 'an espresso machine', 'How to make espresso'],
  manual: ['manual-espresso', 'a manual espresso maker', 'How to make espresso by hand'], phin: ['vietnamese-phin', 'a Vietnamese phin', 'How to use a Vietnamese phin'], coldbrew: ['cold-brew', 'cold brew', 'How to make cold brew'] };
// the taste as school.js names it, then: page, question, description for Google, the short answer, why it happens, good to know
const TASTE = [
  ['It’s sour', 'why-is-my-coffee-sour', 'Why is my coffee sour?', 'Sour coffee usually means the water took too little out of it. What to change first, for V60, AeroPress, French press, espresso and more.',
    'Usually because the water took too little out of the coffee. Grind a little finer and taste again.',
    ['Sour comes out of the coffee first, sweet and bitter come later. If the water runs through too fast, isn’t hot enough or has too little time, it stops at sour.', 'Finer coffee gives its taste faster. That’s why the grind is the first thing to change.'],
    ['A light roast tastes fresher and more like fruit than a dark one. A little of that is meant to be there. Sharp, thin or salty is not.', 'Light roasts need hot water. Use it just off the boil.']],
  ['It’s bitter', 'why-is-my-coffee-bitter', 'Why is my coffee bitter?', 'Bitter coffee usually means the water took too much out of it. What to change first, for V60, AeroPress, French press, espresso and more.',
    'Usually because the water took too much out of the coffee. Grind a little coarser and taste again.',
    ['Bitter comes out of the coffee last. If the coffee is ground very fine, or the water stays with it for too long, too much of it ends up in your cup.', 'Coffee that stands on a hot plate also turns bitter, however well you brewed it.'],
    ['A dark roast is always a bit more bitter than a light one. Slightly cooler water helps.', 'Strong isn’t the same as bitter. If the taste is good but there is too much of it, use less coffee instead.', 'Old coffee stuck in a machine or grinder tastes bitter too. Clean it now and then.']],
  ['It’s watery', 'why-is-my-coffee-watery', 'Why is my coffee watery or weak?', 'Watery coffee usually means there is too little coffee for the water. How much to use, for V60, AeroPress, French press, espresso and more.',
    'Usually because there is too little coffee for the amount of water. Use a bit more coffee and taste again.',
    ['How strong a cup is depends mostly on how much coffee you use for the water. About 60 g for each litre is a good start for filter coffee.', 'A scoop holds a different weight of every coffee, so weigh it if you can.'],
    ['Weak and sour at once? Then the water also took too little out of the coffee. Grind a little finer first.', 'Very small amounts in a filter machine often come out weak. Make at least half a pot.']],
  ['It’s too strong', 'why-is-my-coffee-too-strong', 'Why is my coffee too strong?', 'Coffee that is too strong usually has too much coffee for the water. How to fix the cup you have and the next one.',
    'Usually because there is too much coffee for the amount of water. Add some hot water to this cup, and use a bit less coffee next time.',
    ['How strong a cup is depends mostly on how much coffee you use for the water. About 60 g for each litre is a good start for filter coffee.'],
    ['Strong isn’t the same as bitter. If it tastes harsh and dry, grind a little coarser instead.', 'Adding water after brewing is fine. An Americano is made that way too.']]];

export function schoolPages({ S, ICON }, { SITE, esc, head, foot, recipes }) {
  const files = {}, has = new Set(recipes), D = 'brew-school/', plain = s => s.replace(/<[^>]+>/g, ''), low = s => s.charAt(0).toLowerCase() + s.slice(1), h2 = (t, b) => `<h2>${t}</h2>\n${b}`;
  const ul = l => `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>\n`, para = l => l.map(x => `<p>${esc(x)}</p>\n`).join(''), all = `<p><a href="./">All of Brew school ›</a></p>\n`;
  const table = (a, b, rows) => `<table class="w"><thead><tr><th>${a}</th><th>${b}</th></tr></thead><tbody>${rows.map(([x, y]) => `<tr><td>${x}</td><td>${y}</td></tr>`).join('')}</tbody></table>\n`;
  const svg = s => s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ') + '\n', pic = k => k === 'manual' ? 'manual-espresso' : k === 'coldbrew' ? 'frenchpress' : k;
  for (const [k, s] of Object.entries(ICON)) if (k !== 'other') files[`drawings/${k}.svg`] = svg(s);
  files['drawings/manual-espresso.svg'] = svg(S.L.find(g => g.k === 'manual').icon);
  const add = (name, title, desc, img, body) => { const url = SITE + D + (name ? name + '.html' : '');
    files[D + (name || 'index') + '.html'] = head(title + ' | Cupgrade', desc, url, { '@context': 'https://schema.org', '@type': 'Article', headline: title, description: desc, image: [SITE + (img ? `drawings/${img}.png` : 'icons/share.png')], mainEntityOfPage: url, author: { '@type': 'Organization', name: 'Cupgrade', url: SITE }, publisher: { '@type': 'Organization', name: 'Cupgrade', url: SITE } }) + body + foot };
  for (const g of S.L) { if (!M[g.k]) throw new Error('Brew school has a new method, give it a page name in tools/school-pages.mjs: ' + g.k);
    const [slug, a, title] = M[g.k], b = g.brew, rec = has.has(b.key) ? `/recipes/${b.key}.html` : '';
    add(slug, title + ', and how to fix the taste', `${plain(g.i)} How it works, a recipe to start with, tips, and what to change when it tastes sour, bitter or watery.`, pic(g.k),
      `<div class="top"><div><h1>${esc(title)}</h1>
<p class="lead">${esc(g.i)}</p></div><img src="/drawings/${pic(g.k)}.svg" alt="Drawing of ${g.k === 'coldbrew' ? 'a French press, which you can make cold brew in' : esc(a)}" width="100" height="120"></div>
<p><b>Taste:</b> ${esc(g.t)}</p>
<p><b>Good for:</b> ${esc(low(g.w))}</p>
${h2('How it works', ul(g.h.map(esc)))}${h2('Start with this', `<dl>${b.facts.map(([x, y]) => `<div><dt>${esc(x)}</dt><dd>${esc(y)}</dd></div>`).join('')}</dl>\n<p><b>Grind:</b> ${esc(b.grind)} See <a href="/grinders/">the setting for your grinder</a>.</p>\n${b.temp ? `<p><b>Water:</b> ${esc(b.temp)}</p>\n` : ''}<ol>${b.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>\n`)}<p><a class="btn" href="/#recipe-${b.key}">Brew it with a timer ›</a></p>
${h2('Tips', ul(g.a.map(esc)))}${h2('How to fix the taste', table('How it tastes', 'What helps', g.f.map(([q, x]) => { const t = TASTE.find(t => t[0] === q); return [t ? `<a href="${t[1]}.html">${esc(q)}</a>` : esc(q), esc(x)] })) + '<p>Change one thing at a time, then taste again. Rate your cup in Cupgrade and it works out the next step for you.</p>\n')}${rec ? `<p><a href="${rec}">The ${esc(g.k === 'manual' ? 'espresso machine' : g.n)} recipe with times ›</a></p>\n` : ''}${all}`) }
  for (const [q, slug, title, desc, answer, why, know] of TASTE) {
    const rows = S.L.map(g => [g, g.f.find(f => f[0] === q)]); if (!S.SAY.some(x => x[0] === q) || rows.some(r => !r[1])) throw new Error('Brew school names this taste differently now: ' + q);
    add(slug, title, desc, '', `<h1>${esc(title)}</h1>
<p class="lead">${esc(answer)}</p>
${h2('What to change, for each way of brewing', table('Brewing with', 'What helps', rows.map(([g, f]) => [`<a href="${M[g.k][0]}.html">${esc(g.n)}</a>`, esc(f[1])])))}<p>Change one thing at a time, then taste again.</p>
${h2('Why it happens', para(why))}${h2('Good to know', ul(know.map(esc)))}${h2('Let Cupgrade work it out', '<p>Rate your cup in the app. It tells you what to change for your grinder and your coffee, and remembers it for next time. It’s free, without an account.</p>\n<p><a class="btn" href="/#log">Rate your coffee ›</a></p>\n')}${h2('Something else wrong?', ul(TASTE.filter(t => t[0] !== q).map(t => `<a href="${t[1]}.html">${esc(t[2])}</a>`)))}${all}`) }
  add('', 'Brew school: how to make better coffee at home', 'How each way of brewing works, from V60 to espresso and cold brew, and what to change when your coffee tastes sour, bitter, watery or too strong.', '', `<h1>Brew school</h1>
<p class="lead">${esc(S.INTRO)}</p>
${h2('How does your coffee taste?', ul(TASTE.map(t => `<a href="${t[1]}.html">${esc(t[2])}</a>`)))}${h2('Methods', `<ul class="pics">${S.L.map(g => `<li><img src="/drawings/${pic(g.k)}.svg" alt="" width="50" height="60"><span><a href="${M[g.k][0]}.html">${esc(g.n)}</a><br>${esc(g.s)}</span></li>`).join('')}</ul>\n`)}${h2('The basics', `<p>${esc(S.BASIC)}</p>\n${ul(S.BASICS)}`)}${h2('Practise', ul(S.PRACTISE.map(esc)))}<p><a class="btn" href="/#school">Open Brew school in Cupgrade ›</a></p>
<p><a href="/recipes/">All recipes ›</a></p>
`);
  return files }
// recipe method in index.html: the lesson that goes with it
export const lesson = m => M[m] && [M[m][0], M[m][1]];
