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
/* the same colour as it looks in good light: photos make everything a bit dull (Erwin, 2 Jan 2027: the colours should pop). Black, white and brown paper stay what they are */
function pop(c) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255),
    M = Math.max(r, g, b),
    m = Math.min(r, g, b),
    d = M - m,
    l = (M + m) / 2;
  if (d < 0.08) return l < 0.35 ? '#161616' : l > 0.8 ? '#ffffff' : c;
  const s = d / (1 - Math.abs(2 * l - 1)),
    h = (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  if (h > 20 && h < 45 && s < 0.6) return c;
  const S2 = Math.max(s, l > 0.72 ? 0.85 : 0.72),
    L2 = l > 0.72 ? 0.78 : l < 0.3 ? 0.3 : l < 0.5 ? Math.max(l, 0.4) : Math.min(l, 0.6),
    at = n => {
      const k = (n + h / 30) % 12,
        v = L2 - S2 * Math.min(L2, 1 - L2) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      return Math.round(v * 255)
        .toString(16)
        .padStart(2, '0');
    };
  return '#' + at(0) + at(8) + at(4);
}
const plain = c => {
  const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  return Math.max(...v) - Math.min(...v) < 22;
};
const near = (a, b) =>
  [1, 3, 5].reduce((s, i) => s + Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)), 0) < 90;
/* the colour of the bag and of the card on it. The card takes the colour that stands out, from the stripe or the label */
function bagCols(b) {
  if (!isHex(b.colour))
    return [
      PAINT[[...norm(b.coffee + b.roaster)].reduce((s, x) => (s * 31 + x.charCodeAt(0)) % 9973, 7) % PAINT.length],
      '#f4efe4'
    ];
  const bag = pop(b.colour),
    c = [b.stripe, b.label]
      .filter(x => isHex(x) && !plain(x))
      .map(pop)
      .find(x => !near(x, bag));
  return [bag, c || (lum(bag) > 140 ? '#161616' : '#ffffff')];
}
const inkOn = c => (lum(c) > 140 ? '#111' : '#fff');
/* the biggest letters with which a name fits: whole words if possible, and never cut off */
let MEAS = null;
const textW = (t, s, w = 800) => {
  MEAS ||= document.createElement('canvas').getContext('2d');
  MEAS.font = `${w} 100px "Inter Tight", sans-serif`;
  return (MEAS.measureText(t).width * s) / 100;
};
function fitText(t, w, sizes, rows, weight) {
  for (const s of sizes) {
    const L = [];
    for (const x of String(t).trim().split(/\s+/)) {
      const n = L.length ? L[L.length - 1] + ' ' + x : x;
      if (L.length && textW(n, s, weight) <= w) L[L.length - 1] = n;
      else L.push(x);
    }
    if (L.every(l => textW(l, s, weight) <= w) && L.length * s * 1.06 <= rows) return { s, L };
  }
  const s = sizes[sizes.length - 1],
    L = [];
  for (const x of String(t).trim().split('')) {
    const l = L[L.length - 1];
    if (l != null && textW(l + x, s, weight) <= w) L[L.length - 1] += x;
    else L.push(x);
  }
  return { s, L: L.map(x => x.trim()) };
}
const shortRoaster = r => String(r || '').replace(/\s+(specialty\s+)?coffee(\s+roasters|\s+roastery)?$/i, '');
/* a flat bag in the style of our other drawings: the roaster on the bag itself, the coffee and its country on a card (Erwin, 2 Jan 2027) */
function bagSvg(b) {
  const [c, card] = bagCols(b),
    i1 = inkOn(c),
    i2 = inkOn(card),
    land = landOf(b.origin),
    sub = land && land.length < 22 && !norm(b.coffee).includes(norm(land)) ? land : '',
    r = fitText(shortRoaster(b.roaster), 98, [25, 23, 21, 19, 17, 15, 13, 11.5, 10], 34, 800),
    n = fitText(b.coffee, 84, [20, 18.5, 17, 15.5, 14, 13, 12, 11, 10, 9, 8], sub ? 58 : 70, 800),
    lines = (f, y, x, ink) =>
      f.L.map(
        (l, i) =>
          `<text x="${x}" y="${(y + f.s * 0.76 + i * f.s * 1.04).toFixed(1)}" font-size="${f.s}" fill="${ink}">${esc(l)}</text>`
      ).join('');
  return `<svg class="bag" viewBox="0 0 120 168" aria-hidden="true"><path d="M8 0h104l7 32v130q0 6-6 6H7q-6 0-6-6V32z" fill="${c}"/><path d="M8 0h104l2.6 12H5.4z" fill="${i1}" opacity=".2"/><path d="M8.5 .5h103l7 31.5v130q0 5.5-5.5 5.5H7q-5.5 0-5.5-5.5V32z" fill="none" stroke="#111" stroke-opacity=".16"/><g font-weight="800" letter-spacing="-.3">${lines(r, 25, 11, i1)}<rect x="10" y="70" width="100" height="84" fill="${card}"/>${lines(n, 78, 18, i2)}</g>${sub ? `<text x="18" y="147" font-weight="600" font-size="9" fill="${i2}">${esc(sub)}</text>` : ''}</svg>`;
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

let FONTED = false;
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
       : '<h2>Your shelf is empty</h2><p>Add the coffees you have at home.</p>'
   }
   ${open.length ? `<div class="bgg">${open.map(one).join('')}</div>` : ''}${done.length ? `<h2>Finished</h2><div class="bgg">${done.map(one).join('')}</div>` : ''}</div></section>
   ${bbar(null, '<button type="button" class="btn" id="bg-add">+ Add a coffee</button>')}`;
  /* the names are measured to fit, so the font has to be there */
  if (document.fonts && !document.fonts.check('800 20px "Inter Tight"') && !FONTED) {
    FONTED = true;
    document.fonts.load('800 20px "Inter Tight"').then(
      () => location.hash === '#my-coffees' && !document.querySelector('.bgf,.modal') && renderBags(),
      () => {}
    );
  }
  NEWBAG = '';
  $('#bg-add').onclick = addCoffee;
  app.querySelectorAll('.bgs').forEach(x => (x.onclick = () => openBag(all[+x.dataset.i])));
}
/* the one way to add a coffee (Erwin, 2 Jan 2027): search or type it, or a photo with the camera in the same field */
function addCoffee() {
  const m = document.createElement('div');
  m.className = 'modal ncm adc';
  m.setAttribute('role', 'dialog');
  m.setAttribute('aria-modal', 'true');
  m.setAttribute('aria-labelledby', 'ac-h');
  m.innerHTML = `<div class="mbox"><div class="adh"><h2 id="ac-h">Add a coffee</h2><button type="button" class="lnk cbk" id="ac-x">Close</button></div>
   <div class="rcf"><span class="cw"><input id="ac-c" aria-label="Coffee" placeholder="Search or type a coffee"></span></div></div>`;
  document.body.append(m);
  const i = m.querySelector('#ac-c'),
    shut = () => {
      removeEventListener('hashchange', shut);
      m.remove();
    },
    put = nc => {
      const had = S.gear.some(
          g =>
            g.kind === 'bag' &&
            !g.gone &&
            !g.out &&
            bagKey({ coffee: g.name, roaster: g.roaster }) === bagKey(nc) &&
            (!g.roasted || !nc.roasted || g.roasted === nc.roasted)
        ),
        b = addBag(nc);
      NEWBAG = b.id;
      track('bag_typed');
      if (location.hash === '#my-coffees') renderBags();
      toast(
        had
          ? 'This coffee is already on your shelf.'
          : b.roasted
            ? 'Added.'
            : 'Added. Tap the bag to add its roast date.'
      );
    };
  addEventListener('hashchange', shut);
  m.querySelector('#ac-x').onclick = shut;
  /* (a handler that returns false would block the camera and the keys) */
  m.addEventListener('click', e => e.target === m && shut());
  m.addEventListener('keydown', e => e.key === 'Escape' && shut());
  combo(
    i,
    coffeeList,
    async (v, isNew, item) => {
      if (!v) return;
      shut();
      const r = item?.r || roasterOf(v);
      if (!isNew && r) return put({ coffee: v, roaster: r, roast: roastInfo(r, v).def });
      const nc = await newCoffee(v, r, { fresh: 1 });
      if (nc) put({ ...nc, ...saveCoffee(nc.coffee, nc.roaster, nc.roast) });
    },
    'coffee'
  );
  camIn(i, f => (shut(), bagFlow(f)));
  i.focus();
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
  m.addEventListener('keydown', e => e.key === 'Escape' && shut());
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
