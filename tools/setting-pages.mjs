// The pages with grind settings (grinders/) and machine settings (machines/). Used by recipe-pages.mjs, which writes them; the app is the only source.
// One page per grinder or machine with everything about it, not one per grinder and method: Google sees many near-empty pages as spam.
import fs from 'fs'; import path from 'path';

// runs inside the app: everything in words, so the pages say what the app says
export const readSettings = () => {
  const { METHODS, GRINDERS, GSRC, gRange, scaleOf, FMX, FMG, fmRec, RECIPES, MACHDB, MACHX, MACHINES, machTemp, machWin, ESPTEMP, CUPML } = __R;
  const order = ['espresso', 'moka', 'aeropress', 'v60', 'kalita', 'chemex', 'moccamaster', 'frenchpress', 'coldbrew'];
  const range = (g, m) => { const r = gRange(g, m); if (!r) return null; const sc = scaleOf(g), a = sc.find(r[0]), b = sc.find(r[1]); if (a < 0 || b < 0) throw new Error(g.name + ' ' + m + ': not on its dial');
    const l = [...new Set([a, b])].map(i => sc.pos[i].l).join(' to '), z = [...new Set([sc.pos[a].z, sc.pos[b].z].filter(Boolean))].join(' to ');
    return sc.zones ? `dots ${l} (${z})` : l + (sc.unit ? ' ' + sc.unit : '') };
  const grinders = GRINDERS.filter(g => !g.built && g.start?.v60).map(g => {
    const sc = scaleOf(g), i = sc.find(g.start.v60[1]), num = g.scale.t === 'num', to = num ? +sc.pos[i].l - g.step : sc.pos[i - Math.max(1, Math.round(g.step))]?.l;
    return { name: g.name, kind: g.kind, how: g.how, zones: (sc.zones || []).map(z => [z.name, z.from, z.to]), rows: order.map(m => [m, METHODS[m].name, range(g, m)]).filter(r => r[2]), src: (g.src || []).map(k => GSRC[k]).filter(Boolean),
      finer: [sc.pos[i].l, to].join(' to '), unit: sc.zones ? 'dots' : sc.unit, down: g.scale.t === 'marks' && +sc.pos[0].l > +sc.pos[sc.pos.length - 1].l } });
  const base = RECIPES.moccamaster, amounts = { 'Fellow Aiden': [1000, 300], 'Sage Luxe Brewer': [1000, 1500], 'Moccamaster KBG Select': [1000, 500], 'Wilfa Performance': [1000, 500] };
  const filter = Object.entries(FMX).filter(([n]) => n !== FMG).map(([name, X]) => ({ name, aka: /^Sage/.test(name) ? name.replace('Sage', 'Breville') : '', by: X.by, temp: X.temp || '', min: X.min || 0, tip: X.tip || {}, 
    pots: (amounts[name] || [1000]).map(w => { const d = Math.round(w * 0.06), r = fmRec(base, name, w, d); return { w, d, prep: r.prep.map(s => s.replace('{W}', w + ' ml')), steps: r.steps.map(s => s.text), finish: r.finish } }) }));
  const esp = RECIPES.espresso, cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const espresso = MACHDB.map(([name, built, type, aka]) => {
    const X = MACHX[name] || {}, t = X.t, cup = type === 'super', g = MACHINES.find(m => (m.mach || m.name.replace(' (built-in)', '')) === name), dose = X.dose || esp.dose, out = cup ? CUPML.espresso : Math.round(dose * esp.water / esp.dose), [lo, hi] = machWin(X, esp);
    const set = t && !t.f && !/^Set by/.test(t.f || ''), roasts = [['light', 'Light roast'], ['medium', 'Medium roast'], ['dark', 'Dark roast']];
    return { name: name === 'Meticulous Meticulous' ? 'Meticulous' : name, key: name, aka: /^(EC|PL|EP|EXAM|KES|TQ)/.test(aka) ? '' : aka, model: /^(EC|PL|EP|EXAM|KES|TQ)/.test(aka) ? aka : '', cup, lever: type === 'lever', built, dose: cup ? 0 : dose, out, lo, hi, from: X.from || '',
      grind: [g?.start?.espresso ? `Start between ${range(g, 'espresso').replace(' to ', ' and ')}.` : '', g?.how || '', X.gr ? 'The maker suggests ' + (X.gr[''] && Object.keys(X.gr).length === 1 ? `${X.gr['']} to start.` : roasts.map(([k, n]) => `${X.gr[k] || X.gr['']} for a ${n.toLowerCase()}`).join(', ') + '.') : ''].filter(Boolean),
      temp: set ? roasts.map(([k, n]) => [n, cap(machTemp(X, k, ESPTEMP(k)))]) : [], ownDeg: !!(t && t.w && !t.d), tempFixed: t?.f || '',
      heat: (X.heat || '').replace('{D}', dose + ' g'), weigh: [X.weigh ? X.weigh.replace(/ and set (it|that amount) here as your dose| Set that amount here as your dose\.?/, '').replace(', then set it here as your dose', '') : '', X.tamp || ''].filter(Boolean), pull: X.pull || '', save: X.save ? X.save.replace('{Y}', out).replace('{T} seconds', 'the number of seconds your shot took') : '',
      strength: X.cup && !X.cup.auto ? X.cup.s : null, after: X.cup?.after || '', note: X.cup?.auto ? 'These numbers are for Manual. In Dynamic the machine sets the grind, the dose and the temperature by itself.' : X.cup?.note || '' } });
  return { grinders, filter, espresso };
};

export const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '').replace(/\+/g, ' plus').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const and = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1], host = u => new URL(u).hostname.replace(/^www\./, ''), brand = n => n.split(' ')[0];

export function settingPages({ grinders, filter, espresso }, { root, SITE, esc, head, foot, recipes }) {
  const files = {}, has = new Set(recipes), read = f => JSON.parse(fs.readFileSync(path.join(root, 'data', f), 'utf8')).machines, FS = read('filter-machines.json'), ES = read('espresso-machines.json');
  const add = (dir, name, title, desc, body) => { const f = `${dir}/${name ? slug(name) : 'index'}.html`; if (files[f]) throw new Error('Two pages want to be ' + f); files[f] = head(title + ' | Cupgrade', desc, SITE + dir + '/' + (name ? slug(name) + '.html' : '')) + body + foot };
  const li = l => `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>\n`, ol = l => `<ol>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ol>\n`, h2 = (t, b) => b ? `<h2>${t}</h2>\n${b}` : '', para = l => l.filter(Boolean).map(x => `<p>${esc(x)}</p>\n`).join('');
  const link = n => `<a href="${slug(n)}.html">${esc(n)}</a>`, src = l => `<p class="src">Sources: ${l.map(([n, u]) => `<a href="${esc(u)}" rel="noopener">${esc(n)}</a>`).join(', ')}.</p>\n`;
  const btn = '<p><a class="btn" href="/">Open Cupgrade ›</a></p>\n', table = (a, b, rows) => `<table><thead><tr><th>${a}</th><th>${b}</th></tr></thead><tbody>${rows.map(([x, y]) => `<tr><td>${x}</td><td>${y}</td></tr>`).join('')}</tbody></table>\n`;

  for (const g of grinders) {
    const esp = g.rows.find(r => r[0] === 'espresso'), at = m => g.rows.find(r => r[0] === m)?.[2], more = grinders.filter(x => x !== g && brand(x.name) === brand(g.name));
    add('grinders', g.name, `${g.name} grind settings for V60, AeroPress and ${esp ? 'espresso' : 'French press'}`, `Where to start on the ${g.name}: V60 ${at('v60')}, AeroPress ${at('aeropress')}, French press ${at('frenchpress')}${esp ? `, espresso ${esp[2]}` : ''}. And which way to turn when it tastes sour or bitter.`,
      `<h1>${esc(g.name)} grind settings</h1>
<p class="lead">Where to start for each way of brewing, from fine to coarse. Your beans and your taste decide the rest.</p>
${table('Brewing with', 'Start at', g.rows.map(([m, n, r]) => [has.has(m === 'coldbrew' ? 'fpcold' : m) ? `<a href="/recipes/${m === 'coldbrew' ? 'fpcold' : m}.html">${esc(n)}</a>` : esc(n), esc(r)]))}${esp ? '' : '<p>Espresso is not in the list, because this grinder is made for filter coffee.</p>\n'}${h2('How to read the dial', para([g.how]) + (g.zones.length ? li(g.zones.map(([n, a, b]) => `<b>${esc(n)}</b>: dots ${a} to ${b}`)) : ''))}${h2('Sour or bitter?', `<p>Sour or thin: grind finer, so go to a ${g.down ? 'higher' : 'lower'} number. For example from ${esc(g.finer)}${g.unit ? ' ' + esc(g.unit) : ''}.</p>\n<p>Bitter or dry: go the same step the other way. Change only the grind, then taste again.</p>\n`)}<p>Rate your cup in Cupgrade and it works out the next setting for your ${esc(g.name)}, and remembers it.</p>
${btn}${h2('Where these settings come from', `<p>They are starting points taken or worked out from the guides below. We did not measure them on this grinder, and two grinders of the same model can differ a little.</p>\n${src(g.src)}`)}${more.length ? h2(`More ${esc(brand(g.name))} grinders`, li(more.map(x => link(x.name)))) : ''}<p><a href="./">All grinders ›</a></p>
`);
  }
  const kinds = [['Hand', 'Hand grinders'], ['Electric', 'Electric grinders']], abc = l => [...l].sort((a, b) => a.name.localeCompare(b.name));
  add('grinders', '', 'Coffee grinder settings for V60, AeroPress, espresso and more', `Grind settings to start with for ${grinders.length} coffee grinders, such as Comandante, 1Zpresso, Fellow, Baratza, Wilfa and Timemore.`,
    `<h1>Coffee grinder settings</h1>
<p class="lead">Pick your grinder to see where to start for each way of brewing.</p>
${kinds.map(([k, t]) => h2(t, table('Grinder', 'V60', abc(grinders.filter(g => g.kind === k)).map(g => [link(g.name), esc(g.rows.find(r => r[0] === 'v60')[2])])))).join('')}<p><a href="/machines/">Coffee machine settings ›</a></p>
<p><a href="/recipes/">All recipes ›</a></p>
${btn}`);

  const litre = w => w === 1000 ? '1 litre' : w === 1500 ? '1.5 litres' : w + ' ml', made = [];
  for (const m of filter) {
    const [a, b] = m.pots, S = FS[m.name].sources, diff = b ? b.prep.filter(x => !a.prep.includes(x)) : [];
    made.push({ name: m.name, k: 'f' });
    add('machines', m.name, `${m.name} settings and recipe`, `How to set up the ${m.name}: ${a.d} g of coffee for ${litre(a.w)}, every step, and what to change when it tastes sour or bitter.`,
      `<h1>${esc(m.name)} settings</h1>
<p class="lead">${m.aka ? `Also sold as ${esc(m.aka)}. ` : ''}${esc(m.by)}.</p>
<dl><div><dt>Coffee</dt><dd>${a.d} g</dd></div><div><dt>Water</dt><dd>${a.w} ml</dd></div>${m.temp ? `<div><dt>Temperature</dt><dd>${esc(m.temp)}</dd></div>` : ''}<div><dt>Grind</dt><dd>Medium</dd></div></dl>
<p>Use 60 g of coffee per litre for other amounts. See <a href="/grinders/">the setting for your grinder</a>.</p>
${h2(`Set it up for ${litre(a.w)}`, ol(a.prep))}${h2('Brew', ol(a.steps) + para([a.finish]))}${diff.length ? h2(`For ${litre(b.w)}, use ${b.d} g and change this`, li(diff.map(esc))) : ''}${m.min ? `<p>Small pots often come out weak. If you can, brew ${m.min} ml or more.</p>\n` : ''}${h2('Sour or bitter?', para(['Sour or thin: grind a little finer.' + (m.tip.finer ? ' If that isn’t enough: ' + m.tip.finer.charAt(0).toLowerCase() + m.tip.finer.slice(1) : ''), 'Bitter or dry: grind a little coarser.' + (m.tip.coarser ? ' If that isn’t enough: ' + m.tip.coarser.charAt(0).toLowerCase() + m.tip.coarser.slice(1) : '')]))}${btn}${src(S.map(u => [host(u), u]))}<p><a href="./">All machines ›</a></p>
`);
  }
  for (const m of espresso) {
    // a page needs at least two things that are really about this machine
    const facts = [m.grind.length, m.temp.length, m.heat, m.pull, m.save, m.weigh.length].filter(Boolean).length; if (facts < 2) continue;
    const S = ES[m.key.toLowerCase().replace(/’/g, '').replace(/ /g, '-')]; if (!S) throw new Error('No source for ' + m.key);
    const what = [m.grind.length ? 'grind size' : '', m.temp.length ? 'temperature' : '', m.cup ? 'strength' : 'dose', m.cup ? '' : 'shot time'].filter(Boolean);
    made.push({ name: m.name, k: m.cup ? 'c' : m.lever ? 'l' : 'e' });
    add('machines', m.name, `${m.name} settings: ${and(what)}`, `${m.name} settings to start with: ${m.cup ? `an espresso of ${m.out} ml` : `${m.dose} g in, ${m.out} g out, ${m.lo} to ${m.hi} seconds`}. ${m.temp.length ? 'With the temperature per roast and what' : 'And what'} to change when it tastes sour or bitter.`,
      `<h1>${esc(m.name)} settings</h1>
<p class="lead">${m.aka ? `Also known as ${esc(m.aka)}. ` : m.model ? `Model ${esc(m.model)}. ` : ''}Where to start for a good ${m.cup ? 'cup' : 'double espresso'}.</p>
<dl>${m.cup ? `<div><dt>Espresso</dt><dd>${m.out} ml</dd></div><div><dt>Strength</dt><dd>${esc(m.strength[0])} to ${esc(m.strength[m.strength.length - 1])}</dd></div>` : `<div><dt>Coffee in</dt><dd>${m.dose} g</dd></div><div><dt>Coffee out</dt><dd>${m.out} g</dd></div><div><dt>Shot time</dt><dd>${m.lo} to ${m.hi} s</dd></div>`}</dl>
${m.from ? `<p>Count the time from ${esc(m.from)}.</p>\n` : ''}${h2('Heat it up', para([m.heat]))}${h2('Grind size', m.grind.length ? para([...m.grind, m.after ? `You taste a new grind setting after ${m.after}.` : '', m.note]) : m.built || m.cup ? '' : '<p>Fine. See <a href="/grinders/">the espresso setting for your grinder</a>.</p>\n')}${h2('Dose and tamp', para(m.weigh))}${m.temp.length ? h2('Temperature per roast', table('Roast', 'Set it to', m.temp.map(r => r.map(esc))) + `<p>${m.ownDeg ? 'The degrees are our starting points' : 'Which setting suits which roast is our starting point'}. Where to set it comes from the source below.</p>\n`) : h2('Temperature', para([m.tempFixed ? m.tempFixed + '.' : '']))}${h2('Pull the shot', para([m.pull]))}${h2(m.cup ? 'Save your cup size' : 'Save your shot on the machine', para([m.save]))}${h2('Sour or bitter?', m.cup ? para(['Sour or thin: grind one step finer. Bitter or dry: grind one step coarser. Change one thing at a time.']) : para([`Sour, or faster than ${m.lo} seconds: grind a little finer.`, `Bitter, or slower than ${m.hi} seconds: grind a little coarser. Keep the dose the same and change one thing at a time.`]))}<p>Rate your ${m.cup ? 'cup' : 'shot'} in Cupgrade and it works out what to change next.</p>
${btn}${src([].concat(S.source).map((u, i) => [(!i && S.by && !/^maker$/i.test(S.by) ? S.by.replace(/'/g, '’') + ', ' : '') + host(u), new URL(u).href]))}<p><a href="./">All machines ›</a></p>
`);
  }
  add('machines', '', 'Coffee machine settings: filter, espresso and bean-to-cup', `Settings to start with for ${made.length} coffee machines, such as Moccamaster, Fellow Aiden, Sage, De’Longhi, Lelit and La Marzocco.`,
    `<h1>Coffee machine settings</h1>
<p class="lead">Pick your machine to see how to set it up, and what to change when it tastes sour or bitter.</p>
${[['f', 'Filter machines'], ['e', 'Espresso machines'], ['l', 'Lever and hand espresso'], ['c', 'Bean-to-cup machines']].map(([k, t]) => h2(t, li(abc(made.filter(m => m.k === k)).map(m => link(m.name))))).join('')}<p><a href="/grinders/">Coffee grinder settings ›</a></p>
<p><a href="/recipes/">All recipes ›</a></p>
${btn}`);
  return files;
}
