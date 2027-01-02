// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// My coffees: a shelf with your bags (Erwin, 2 Jan 2027: "way B"). Part of the photo test, see app/photo.js
/* a bag is an item in S.gear of kind 'bag': name, roaster, roast, origin, process, notes, roasted, colour + label + stripe (from the photo), at (added), mt (changed), out (finished), gone (removed).
   A removed bag stays as a small note, so another phone doesn't bring it back. Coffees you brewed without a photo stand on the shelf too */

const bagKey = b => norm(b.coffee || '') + '|' + norm(b.roaster || '');
const isoDay = t => {
  const d = new Date(t);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
};
/* a real day, not in the future and not years ago; otherwise empty */
const okDate = s => {
  if (!/^\d{4}-\d\d-\d\d$/.test(s || '')) return '';
  const t = new Date(s + 'T12:00');
  return isNaN(t) || isoDay(t) !== s || s > isoDay(Date.now()) || Date.now() - t > 3 * 365 * 864e5 ? '' : s;
};
const longDate = s => new Date(s + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
const daysOld = s => Math.round((new Date(isoDay(Date.now()) + 'T12:00') - new Date(s + 'T12:00')) / 864e5);
/* the same advice as Brew school, "Your beans": rest about a week, then good for about 3 months */
function fresh(b) {
  if (!b.roasted) return null;
  const d = daysOld(b.roasted),
    rest = b.roast === 'light' ? 7 : b.roast === 'dark' ? 3 : 5;
  return {
    d,
    age: d ? `${d} day${d > 1 ? 's' : ''} old` : 'Roasted today',
    say:
      d < rest
        ? `Let it rest until ${longDate(isoDay(new Date(b.roasted + 'T12:00').getTime() + rest * 864e5))}`
        : d <= 90
          ? 'Good to drink now'
          : 'The taste gets flatter, still fine to drink',
    from: Math.sqrt(rest / 120) * 100,
    at: Math.sqrt(Math.min(d, 120) / 120) * 100
  };
}
const freshBox = b => {
  const f = fresh(b);
  return f
    ? `<div class="bgfr"><h2>${f.age}</h2><div aria-hidden="true"><i style="left:${f.from}%;right:${100 - Math.sqrt(90 / 120) * 100}%"></i><u style="left:${f.at}%"></u></div><p>${f.say}</p></div>`
    : '';
};
/* the numbers on a Setup page, for the recipe after a photo */
const tiles = grinder =>
  [...app.querySelectorAll('#fa .ft > *')].map(t => {
    const k = t.querySelector('span').textContent;
    return [k === 'Grind' && grinder && !noGrinder(grinder) ? grinder : k, t.querySelector('b').textContent];
  });

function addBag(x) {
  const now = Date.now(),
    keep = {
      name: x.coffee,
      roaster: x.roaster || '',
      roast: x.roast || '',
      origin: x.origin || '',
      process: x.process || '',
      notes: x.notes || '',
      roasted: x.roasted || '',
      colour: x.colour || '',
      label: x.label || '',
      stripe: x.stripe || ''
    };
  /* another photo of a bag that already stands there */
  const same = S.gear.find(
    g =>
      g.kind === 'bag' &&
      !g.gone &&
      !g.out &&
      bagKey({ coffee: g.name, roaster: g.roaster }) === bagKey(x) &&
      (!g.roasted || !keep.roasted || g.roasted === keep.roasted)
  );
  let g = same;
  if (g) Object.entries(keep).forEach(([k, v]) => v && (g[k] = v));
  else S.gear.push((g = { id: 'bag-' + now.toString(36), kind: 'bag', ...keep, at: now }));
  g.mt = now;
  saveLocal();
  return asBag(g);
}
const asBag = g => ({ ...g, coffee: g.name });
const setBag = (id, x) => {
  const g = S.gear.find(g => g.id === id);
  Object.assign(g, x, { mt: Date.now() });
  saveLocal();
};
/* everything on the shelf: the bags, each with its brews, and the coffees you only brewed. Open bags first */
function shelf() {
  const bags = S.gear
      .filter(g => g.kind === 'bag' && !g.gone)
      .map(g => ({ ...asBag(g), brews: [] }))
      .sort((a, b) => b.at - a.at),
    loose = new Map();
  S.brews.forEach(b => {
    if (!b.coffee || b.method === 'matcha') return;
    const k = bagKey(b),
      mine = bags.filter(x => bagKey(x) === k || (!b.roaster && norm(x.coffee) === norm(b.coffee)));
    if (mine.length) return (mine.find(x => x.at <= b.ts) || mine[mine.length - 1]).brews.push(b);
    if (!loose.has(k)) loose.set(k, { coffee: b.coffee, roaster: b.roaster || '', roast: b.roast || '', brews: [] });
    loose.get(k).brews.push(b);
  });
  const all = [...bags, ...loose.values()];
  all.forEach(x => {
    x.brews.sort((a, b) => b.ts - a.ts);
    if (!x.origin) x.origin = allOrigins().get(norm(x.roaster) + '|' + norm(x.coffee)) || '';
    x.when = Math.max(x.at || 0, x.brews[0]?.ts || 0);
    /* brewed without a photo, and not for two months: that bag is empty by now */
    if (!x.id && Date.now() - x.when > 60 * 864e5) x.out = 1;
  });
  return all.sort((a, b) => !!a.out - !!b.out || b.when - a.when);
}
let ORIG = null;
const allOrigins = () =>
  (ORIG ||= new Map(ROASTERS.flatMap(r => r.coffees.map(c => [norm(r.name) + '|' + norm(c[0]), c[1] || '']))));
/* "Ethiopia, Guji" and "Guji, Ethiopia": the country, if we know it */
const landOf = s => {
  const p = String(s || '')
      .split(/[,/&]| and /)
      .map(x => x.trim())
      .filter(Boolean),
    L =
      /^(ethiopia|kenya|rwanda|burundi|tanzania|uganda|congo|dr congo|drc|malawi|zambia|cameroon|yemen|india|indonesia|vietnam|laos|myanmar|thailand|china|philippines|nepal|papua new guinea|png|colombia|brazil|peru|ecuador|bolivia|venezuela|guatemala|honduras|el salvador|nicaragua|costa rica|panama|mexico|jamaica|haiti|cuba|dominican republic|puerto rico|hawaii|australia)$/i;
  return p.length > 1 && p.every(x => L.test(x)) ? 'Blend' : p.find(x => L.test(x)) || p[0] || '';
};
const PAINT = ['#d9482b', '#1f4d3a', '#e9b44c', '#2f5d8a', '#8a4f7d', '#3f7f86', '#c27a54'];
const isHex = c => /^#[0-9a-f]{6}$/i.test(c || '');
/* how light a colour is, 0 to 255 */
const lum = c => [1, 3, 5].reduce((s, i, j) => s + parseInt(c.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][j], 0);
/* a flat bag in the style of our other drawings, in the colours of the real one: the bag, its label and a stripe (Erwin, 2 Jan 2027).
   Without a photo: one of our own colours with a cream label */
function bagSvg(b) {
  const real = isHex(b.colour),
    c = real
      ? b.colour
      : PAINT[[...norm(b.coffee + b.roaster)].reduce((s, x) => (s * 31 + x.charCodeAt(0)) % 9973, 7) % PAINT.length],
    lab = real && isHex(b.label) ? b.label : '#f4efe4',
    ink = lum(lab) > 125 ? '#111' : '#fff',
    str = real && isHex(b.stripe) && b.stripe !== lab ? b.stripe : '',
    L = [''];
  String(b.coffee)
    .split(/\s+/)
    .forEach(w => {
      const t = (L[L.length - 1] + ' ' + w).trim();
      t.length <= 10 || !L[L.length - 1] ? (L[L.length - 1] = t) : L.push(w);
    });
  const l = L.slice(0, 2).map((x, i) => (x.length > 11 || (i && L.length > 2) ? x.slice(0, 10).trim() + '…' : x)),
    s = Math.max(...l.map(x => x.length)) > 7 ? 12.5 : 15,
    land = landOf(b.origin),
    sub = land.length > 14 || norm(b.coffee).includes(norm(land)) ? '' : land,
    y = 74 - (l.length - 1) * 8 - (sub ? 6 : 0) + (str ? 4 : 0);
  return `<svg class="bag" viewBox="0 0 100 136" aria-hidden="true"><path d="M8 0h84l6 30v100q0 6-6 6H8q-6 0-6-6V30z" fill="${c}"/><path d="M8 0h84l3 14H5z" fill="#111" opacity=".18"/><path d="M8.5 .5h83l6 30v99q0 6-6 6H8.5q-6 0-6-6V30.5z" fill="none" stroke="#111" stroke-opacity=".16"/><rect x="12" y="42" width="76" height="60" fill="${lab}"/>${str ? `<rect x="12" y="42" width="76" height="9" fill="${str}"/>` : ''}<g text-anchor="middle" fill="${ink}">${l.map((x, i) => `<text x="50" y="${y + i * 16}" font-weight="800" font-size="${s}">${esc(x)}</text>`).join('')}${sub ? `<text x="50" y="${y + l.length * 16}" font-weight="600" font-size="9.5">${esc(sub)}</text>` : ''}</g></svg>`;
}
const bagLines = b => {
  const n = b.brews.length,
    r = b.brews.find(x => x.rated);
  return [
    b.out ? 'Finished' : n ? `${n} brew${n > 1 ? 's' : ''}` : fresh(b)?.age || 'New',
    r ? tasteWords(r) : n ? 'Not rated' : 'Not brewed yet'
  ];
};
/* the way you brewed it last, or else the way you brew most */
const bagMethod = b => {
  const ok = k => METHODS[k] && RECIPES[mainRecipe(k)] && !RECIPES[mainRecipe(k)].mix;
  return [b.brews?.[0]?.method, S.brews.find(x => ok(x.method))?.method, ...myMethods(), 'v60'].find(k => k && ok(k));
};
function brewBag(b) {
  cfPick = { coffee: b.coffee, roaster: b.roaster, roast: b.roast };
  GOBAG = b;
  track('bag_brew', { n: b.brews?.length || 0 });
  location.hash = 'recipe-' + mainRecipe(bagMethod(b));
}

let NEWBAG = ''; /* just put on the shelf: it drops in */
function renderBags() {
  if (!photoWas()) {
    app.innerHTML = '';
    photoOn().then(a => location.hash === '#my-coffees' && (a && photoWas() ? renderBags() : swapTo('my-brews')));
    return;
  }
  const all = shelf(),
    open = all.filter(b => !b.out),
    done = all.filter(b => b.out),
    lands = new Set(all.map(b => landOf(b.origin)).filter(x => x && x !== 'Blend')).size,
    N = (n, w, ws) => `${n} ${n === 1 ? w : ws}`,
    one = b => {
      const [x, y] = bagLines(b);
      return `<button type="button" class="bgs${NEWBAG && b.id === NEWBAG ? ' new' : ''}" data-i="${all.indexOf(b)}" aria-label="${esc([b.coffee, b.roaster, x, y].filter(Boolean).join(', '))}"><span class="bgv">${bagSvg(b)}</span><span class="bgl2"><b>${esc(x)}</b><small>${esc(y)}</small></span></button>`;
    };
  app.innerHTML = `<section class="band rhead"><div class="wrap"><a class="back" href="#my-brews">‹ My Brews</a><h1>My coffees</h1></div></section>
   <section class="band"><div class="wrap bgsh">${
     all.length
       ? `<p class="mut">${N(all.length, 'bag', 'bags')}${lands ? ', ' + N(lands, 'country', 'countries') : ''}</p>`
       : '<h2>Your shelf is empty</h2><p>Take a photo of a bag of coffee. We read what it is and put it here.</p>'
   }<div id="bg-add">${photoHTML('Photo of a new bag', all.length ? 'btn alt' : 'btn')}</div>
   ${open.length ? `<div class="bgg">${open.map(one).join('')}</div>` : ''}${done.length ? `<h2>Finished</h2><div class="bgg">${done.map(one).join('')}</div>` : ''}</div></section>
   ${open.length ? bbar(null, `<button type="button" class="btn" id="bg-br">Brew ${esc(open[0].coffee.length > 18 ? 'this coffee' : open[0].coffee)} ›</button>`) : ''}`;
  NEWBAG = '';
  photoPick(app.querySelector('#bg-add'), f => bagFlow(f));
  app.querySelectorAll('.bgs').forEach(x => (x.onclick = () => openBag(all[+x.dataset.i])));
  if (open.length) $('#bg-br').onclick = () => brewBag(open[0]);
}
/* one bag, in a pop-up */
function openBag(b) {
  const m = document.createElement('div'),
    last = b.brews[0],
    row = (k, v) => (v ? `<div><dt>${k}</dt><dd><b>${esc(v)}</b></dd></div>` : '');
  m.className = 'modal';
  m.setAttribute('role', 'dialog');
  m.setAttribute('aria-modal', 'true');
  m.setAttribute('aria-labelledby', 'bo-h');
  m.innerHTML = `<div class="mbox bgo"><div class="bgoh">${bagSvg(b)}<div><h2 id="bo-h">${esc(b.coffee)}</h2><small>${esc(b.roaster)}</small></div></div>
   <dl class="bgr">${row('From', [b.origin, b.process && low1(b.process)].filter(Boolean).join(', '))}${row('Roast', ROAST[b.roast]?.n)}${row('Notes', b.notes)}${row('Roasted', b.roasted && longDate(b.roasted))}</dl>
   ${b.out ? '' : freshBox(b)}<div class="col"><button type="button" class="btn" id="bo-br">Brew this coffee ›</button>
   ${last ? `<a class="btn alt" href="#mine-${esc(last.id)}">See your brews ›</a>` : ''}
   <button type="button" class="btn alt" id="bo-ed">${b.roasted ? 'Change the details' : 'Add the roast date'}</button>
   <button type="button" class="btn alt" id="bo-out">${b.out ? 'Back on the shelf' : 'The bag is finished'}</button>
   ${b.id && !last ? '<button type="button" class="btn alt" id="bo-rm">Remove</button>' : ''}<button type="button" class="lnk" id="bo-x">Close</button></div></div>`;
  document.body.append(m);
  const q = x => m.querySelector(x),
    shut = () => m.remove(),
    /* a coffee without a photo becomes a bag once you say something about it */
    put = x => {
      if (b.id) setBag(b.id, x);
      else setBag(addBag(b).id, { at: b.brews[b.brews.length - 1].ts, ...x });
      shut();
      renderBags();
    };
  q('#bo-x').focus({ preventScroll: true });
  q('#bo-x').onclick = shut;
  m.onclick = e => (e.target === m || e.target.closest('a')) && shut();
  m.onkeydown = e => e.key === 'Escape' && shut();
  q('#bo-br').onclick = () => (shut(), brewBag(b));
  q('#bo-ed').onclick = async () => {
    const nc = await newCoffee(b.coffee, b.roaster, b);
    if (!nc) return;
    const { coffee, ...x } = nc;
    put({ name: coffee, ...x });
  };
  q('#bo-out').onclick = () => put({ out: b.out ? 0 : 1 });
  if (q('#bo-rm')) q('#bo-rm').onclick = () => put({ gone: 1 });
}
