// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Find coffee, roaster pages and coffee pages

/* ---------- Find coffee (Erwin 21 Dec): search like the brew setup picker, roaster pages, coffee pages ---------- */
let cfPick = null,
  FC = { q: '', st: {}, n: 40, y: 0, open: new Set() }; /* open: countries unfolded in Find coffee */
const ckey = (r, c) => encodeURIComponent(r) + '~' + encodeURIComponent(c);
const unkey = k => {
  const i = k.indexOf('~');
  return i < 0 ? null : [decodeURIComponent(k.slice(0, i)), decodeURIComponent(k.slice(i + 1))];
};
/* coffees read from the roasters' own shops; a third field 0 = seen before but out of stock now (kept 3 months, see roaster-data notes) */
let SIc = null,
  SIn = -1;
const shopInfoC = () => {
  if (!SIc || SIn !== S.catalog.length) {
    SIc = shopInfo();
    SIn = S.catalog.length;
  }
  return SIc;
};
function shopInfo() {
  const m = new Map();
  const add = (r, cs, checked) =>
    (cs || []).forEach(c => {
      if (!Array.isArray(c)) return;
      m.set(norm(r) + '|' + norm(c[0]), { checked: checked || '', out: c[2] === 0, roast: c[3] || '' });
    });
  ROASTERS.forEach(r => add(r.name, r.coffees, r.checked));
  S.catalog.forEach(r => add(r.name, r.coffees, r.checked));
  return m;
}
const COUNTRY = s => {
  const p = String(s || '')
    .split(',')
    .map(x => x.trim())
    .filter(x => x && !/^(decaf|blend|espresso|filter|natural|washed)/i.test(x) && !/blend$/i.test(x));
  const l = p[p.length - 1] || '';
  return /&/.test(l) || /blend/i.test(s) ? '' : l;
};
function coffeeRows() {
  const SI = shopInfo(),
    RI = new Map();
  return allRoasters().flatMap(r =>
    [...r.coffees].map(([name, origin]) => {
      const si = SI.get(norm(r.name) + '|' + norm(name));
      if (!RI.has(r.name)) RI.set(r.name, 0);
      const ro = roastInfo(r.name, name, origin).def;
      return {
        name,
        origin,
        r: r.name,
        city: r.city || RINFO[r.name]?.city || '',
        co: r.co,
        home: !homeFirst(r),
        roast: ro,
        shop: !!si,
        out: !!si?.out,
        checked: si?.checked || '',
        decaf: /decaf|no-caf|cafeïnevrij/i.test(name + ' ' + origin),
        blend: /blend/i.test(name + ' ' + origin),
        country: COUNTRY(origin)
      };
    })
  );
}
const roastShort = k => (ROAST[k] ? ROAST[k].n : '');
/* the weekly stock check (tools/stock.mjs, run by GitHub every Sunday) lies over our own list: in or out of stock, and the date */
let STOCKD = NL;
/* the coffee's own page in the shop: from the weekly check (u in data/stock.json), else looked up by hand (data/links.json). Neither = the shop's front page */
let LINKS = {},
  LINKH = null;
const linkOf = (r, c) => {
  const u = LINKS[r]?.[c] || LINKH?.[r]?.[c];
  return /^https:\/\//.test(u || '') ? u : '';
};
const handLinks = () =>
  LINKH
    ? Promise.resolve()
    : fetch('data/links.json')
        .then(r => (r.ok ? r.json() : null))
        .then(j => {
          LINKH = j?.r || {};
        })
        .catch(() => {});
function applyStock(j) {
  let n = 0,
    last = '';
  ROASTERS.forEach(r => {
    const x = j && j.r && j.r[r.name];
    if (!x || !/^\d{4}-\d\d-\d\d$/.test(x.at)) return;
    const i = new Set(x.in),
      o = new Set(x.out);
    if (x.u) LINKS[r.name] = x.u;
    /* new coffees the weekly check found in the shop itself (1 Jan 2027) */
    (Array.isArray(x.add) ? x.add : []).forEach(c => {
      if (Array.isArray(c) && typeof c[0] === 'string' && c[0] && !r.coffees.some(y => norm(y[0]) === norm(c[0])))
        r.coffees.push([c[0].slice(0, 70), String(c[1] || '').slice(0, 80), 1, ROAST[c[3]] ? c[3] : '']);
    });
    r.coffees.forEach(c => {
      if (Array.isArray(c) && (i.has(c[0]) || o.has(c[0]))) c[2] = i.has(c[0]) ? 1 : 0;
    });
    r.checked = new Date(x.at + 'T12:00:00').toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    n++;
    if (x.at > last) {
      last = x.at;
      STOCKD = r.checked;
    }
  });
  SIc = null;
  FCROWS = null;
  return n;
}
if (/^https?:$/.test(location.protocol) && SB_ON)
  fetch('data/stock.json')
    .then(r => (r.ok ? r.json() : null))
    .then(j => {
      if (applyStock(j) && /^(coffees|coffee|roaster)$/.test(view) && !document.activeElement?.matches?.('input'))
        route();
    })
    .catch(() => {});
const shortDate = d => String(d || '').replace(/ 20\d\d$/, '');
function fcGroups(rows) {
  const cnt = f => {
    const c = {};
    rows.forEach(x => {
      const v = f(x);
      if (v) c[v] = (c[v] || 0) + 1;
    });
    return Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  };
  return [
    { k: 'roast', t: 'Roast', opts: RKEYS.map(k => [k, ROAST[k].n]) },
    {
      k: 'country',
      t: 'Origin',
      opts: cnt(x => x.country)
        .slice(0, 14)
        .map(([v]) => [v, v])
    },
    { k: 'rco', t: 'Roaster’s country', opts: cnt(x => x.co).map(([v]) => [v, coName(v)]) },
    {
      k: 'city',
      t: 'Roaster’s city',
      opts: cnt(x => x.city)
        .slice(0, 10)
        .map(([v]) => [v, v])
    },
    {
      k: 'more',
      t: 'More',
      opts: [
        ['instock', 'In stock'],
        ['decaf', 'Decaf'],
        ['blend', 'Blends'],
        ['single', 'Single origin'],
        ['shop', 'Roaster has a shop']
      ]
    }
  ];
}
function fcMatch(x, st, q) {
  const has = (k, v) => !st[k] || !st[k].size || st[k].has(v);
  if (!has('roast', x.roast) || !has('country', x.country) || !has('city', x.city) || !has('rco', x.co)) return false;
  const mo = st.more || new Set();
  if (mo.has('instock') && (!x.shop || x.out)) return false;
  if (mo.has('decaf') && !x.decaf) return false;
  if (mo.has('blend') && !x.blend) return false;
  if (mo.has('single') && x.blend) return false;
  if (mo.has('shop') && !(RINFO[x.r]?.shops || []).length) return false;
  return !q || findIn(fcText(x), q);
} /* q: from findWords */
const fcText = x => x.t || (x.t = norm([x.name, x.origin, x.r, x.city, coName(x.co), roastShort(x.roast)].join(' ')));
let FCback = false,
  FCROWS = null,
  SCROLLTO = 0;
let HELLO = 0; /* 1 = showing, 2 = closed. The same in ss.hello: 1 = seen, 2 = closed */
/* not where we list 5 or more roasters: the list isn't mostly Dutch for them (1 Jan 2027) */
function helloNL() {
  if (!CO || CO === 'NL' || HELLO === 2 || ROASTERS.filter(r => r.co === CO).length >= 5) return false;
  if (!HELLO) {
    let seen = '';
    try {
      seen = localStorage.getItem('ss.hello');
      if (!seen) localStorage.setItem('ss.hello', '1');
    } catch (e) {}
    HELLO = seen === '2' ? 2 : 1;
    if (!seen) track('hello_seen', { co: CO });
  }
  return HELLO === 1;
}
function renderCoffees() {
  const rows = FCROWS || (FCROWS = coffeeRows()),
    shopN = rows.filter(x => x.shop && !x.out).length,
    rN = new Set(rows.filter(x => x.shop).map(x => x.r)).size;
  /* people outside the Netherlands get one hello (Erwin 23 and 26 Dec): it stays, also on later visits, until they tap a button, and never comes back */
  const hello = helloNL();
  /* Erwin 21 Dec: title and search stay on top while the long list scrolls */
  app.innerHTML = `<section class="band rhead fctop"><div class="wrap"><h1>Find coffee</h1><p class="by">${shopN} coffees in stock at ${rN} roasters · checked ${esc(shortDate(STOCKD))}</p>${searchBar('fq', 'Coffee, roaster, origin or city', 'Search coffees')}</div></section>
   <section class="band fcbody"><div class="wrap"><p class="fcn" id="fcn" role="status"></p>${hello ? `<div class="fcs" id="fchi"><b>Hello from the Netherlands! 👋</b><span class="hint">Our coffee list is mostly Dutch for now, but the recipes and guides work anywhere. Which roaster near you should we add?</span><div class="row"><button type="button" class="btn sm" id="hi-s">Suggest a roaster</button><button type="button" class="btn alt sm" id="hi-x">Got it</button></div></div>` : ''}
   <div class="fcl" id="fcl"></div>
   <div class="fcs"><b>Missing a roaster or coffee?</b><span class="hint">Tell us and we’ll add it for everyone.</span><div class="row"><button type="button" class="btn alt sm" id="sg-r">Suggest a roaster</button><button type="button" class="btn alt sm" id="sg-c">Suggest a coffee</button></div></div></div></section>`;
  const qi = $('#fq');
  qi.value = FC.q;
  /* Erwin 22 Dec: the list felt stuck on phones (626 rows at once, rebuilt on each letter). Draw 40 rows, add more as you scroll,
     and coming back from a coffee or roaster page returns to the same search and scroll spot */
  const back = FCback;
  FCback = false;
  let more = null,
    io = null;
  const rt = r => norm(r.name + ' ' + (r.city || '') + ' ' + coName(r.co)),
    words = () => (FC.q.trim() ? findWords(FC.q, [...rows.map(fcText), ...allRoasters().map(rt)]) : null);
  const draw = keepN => {
    const q = words(),
      hit = rows.filter(x => fcMatch(x, FC.st, q));
    if (!keepN) FC.n = 40;
    /* roasters whose name or city matches come first, like the picker in brew setup */
    const rm = q
      ? allRoasters()
          .filter(r => findIn(rt(r), q))
          .slice(0, 6)
      : [];
    let html = '',
      last = '',
      part = null;
    const parts = [],
      split =
        CO &&
        hit.some(x => x.co === CO) &&
        hit.some(
          x => !x.home
        ); /* own country on top, then a heading per country that unfolds (Erwin, 1 Jan 2027). Searching or filtering shows everything */
    const all = !!q || Object.values(FC.st).some(x => x && x.size),
      cn = x => coName(x.co) || 'Other countries',
      rN = {};
    let list = hit;
    if (split) {
      const ab = new Map();
      hit
        .filter(x => !x.home)
        .forEach(x => {
          const k = cn(x);
          if (!ab.has(k)) ab.set(k, []);
          ab.get(k).push(x);
        });
      ab.forEach((v, k) => (rN[k] = new Set(v.map(x => x.r)).size));
      list = [
        ...hit.filter(x => x.home),
        ...[...ab.keys()]
          .sort((a, b) => (a === 'Other countries') - (b === 'Other countries') || a.localeCompare(b))
          .flatMap(k => ab.get(k))
      ];
    }
    if (rm.length && q)
      html +=
        `<p class="fgh">Roasters</p>` +
        rm
          .map(
            r =>
              `<a class="fcr" href="#roaster-${encodeURIComponent(r.name)}"><span><b>${esc(r.name)}</b><span>${esc(placeOf(r.city || RINFO[r.name]?.city, r.co))}${(RINFO[r.name]?.shops || []).length ? ' · has a shop' : ''}</span></span>${CHEV}</a>`
          )
          .join('');
    list.forEach(x => {
      let h = '';
      const k = x.home ? '' : cn(x);
      if (split && k !== part) {
        part = k;
        const n = rN[k],
          o = FC.open.has(k);
        h +=
          !k || all
            ? `<h2 class="fcco">${esc(k || coName(CO))}</h2>`
            : `<h2 class="fcco fcf"><button type="button" data-co="${esc(k)}" aria-expanded="${o}">${esc(k)}<span>${n} ${n === 1 ? 'roaster' : 'roasters'}</span>${CHEV}</button></h2>`;
      }
      if (split && k && !all && !FC.open.has(k)) {
        if (h) parts.push(h);
        return;
      }
      if (x.r !== last) {
        last = x.r;
        h += `<a class="fgh fgl" href="#roaster-${encodeURIComponent(x.r)}">${esc(x.r)}${placeOf(x.city, x.co) ? ` <span>${esc(placeOf(x.city, x.co))}</span>` : ''}${CHEV}</a>`;
      }
      parts.push(
        h +
          `<a class="fci" href="#coffee-${ckey(x.r, x.name)}"><i class="dot ${x.shop ? (x.out ? 'out' : 'in') : 'usr'}" aria-hidden="true"></i><span><b>${esc(x.name)}</b>${x.origin ? `<span>${esc(up1(x.origin))}</span>` : ''}</span><em>${esc(roastShort(x.roast))}</em>${CHEV}</a>`
      );
    });
    const fl = $('#fcl');
    if (io) io.disconnect();
    fl.onclick = e => {
      const b = e.target.closest('.fcf button');
      if (!b) return;
      const k = b.dataset.co,
        o = !FC.open.has(k);
      o ? FC.open.add(k) : FC.open.delete(k);
      if (o) track('country_open', { k: k.slice(0, 40) });
      draw(1);
      [...fl.querySelectorAll('.fcf button')].find(y => y.dataset.co === k)?.focus({ preventScroll: true });
    };
    if (!html && !parts.length) {
      fl.innerHTML = `<p class="mut" style="margin:14px 0">No coffees match. Try fewer filters, or suggest it below.</p>`;
    } else {
      fl.innerHTML =
        html +
        parts.slice(0, FC.n).join('') +
        (parts.length > FC.n ? '<p class="fcmore" id="fcmore">Loading more…</p>' : '');
      more = () => {
        const m = $('#fcmore');
        if (!m) return;
        const n = FC.n + 60;
        m.insertAdjacentHTML('beforebegin', parts.slice(FC.n, n).join(''));
        FC.n = n;
        if (n >= parts.length) {
          m.remove();
          io && io.disconnect();
        }
      };
      const m = $('#fcmore');
      if (m && 'IntersectionObserver' in window) {
        io = new IntersectionObserver(
          e => {
            if (e.some(x => x.isIntersecting)) more();
          },
          { root: null, rootMargin: '600px' }
        );
        io.observe(m);
      }
    }
    $('#fcn').innerHTML =
      `<b>${hit.length === 1 ? '1 coffee' : hit.length + ' coffees'}</b><span class="lg"><i class="dot in"></i>In stock <i class="dot out"></i>Out of stock <i class="dot usr"></i>Stock unknown</span>`;
    filterBadge('fq', FC.st);
  };
  let t = null,
    ts = null;
  qi.oninput = () => {
    FC.q = qi.value;
    clearTimeout(t);
    t = setTimeout(() => $('#fcl') && draw(), 150); /* not when people already left the page */
    clearTimeout(ts);
    ts = setTimeout(() => {
      const v = FC.q.trim();
      if (v.length >= 3) track('fc_search', { q: v.slice(0, 40).toLowerCase() });
    }, 2000);
  };
  $('#fq-f').onclick = () =>
    filterSheet(
      'Filter coffees',
      fcGroups(rows),
      FC.st,
      cur => {
        const q = words();
        return rows.filter(x => fcMatch(x, cur, q)).length;
      },
      cur => {
        FC.st = cur;
        track('coffee_filter', { n: Object.values(cur).reduce((a, s) => a + s.size, 0) });
        draw();
      }
    );
  if (hello) {
    const bye = a => {
      HELLO = 2;
      try {
        localStorage.setItem('ss.hello', '2');
      } catch (e) {}
      $('#fchi')?.remove();
      track('hello_tap', { a });
    };
    $('#hi-x').onclick = () => bye('ok');
    $('#hi-s').onclick = () => {
      bye('suggest');
      suggestRoaster();
    };
  }
  $('#sg-r').onclick = () => suggestRoaster();
  $('#sg-c').onclick = () =>
    newCoffee('').then(nc => {
      if (nc) {
        FCROWS = null;
        renderCoffees();
      }
    });
  if (!back) {
    FC.y = 0;
  }
  draw(back);
  if (back) SCROLLTO = FC.y || 0;
  app.onscroll = () => {
    if (view === 'coffees') {
      FC.y = app.scrollTop;
      if (!('IntersectionObserver' in window) && more && app.scrollTop + app.clientHeight > app.scrollHeight - 800)
        more();
    }
  };
}
/* "open now" uses the time where the cafe is: S_ has the city, SHOPTZ the cities outside Amsterdam's time (Erwin 23 Dec) */
const SHOPTZ = {
  London: 'Europe/London',
  Arkansas: 'America/Chicago',
  Rogers: 'America/Chicago',
  Bentonville: 'America/Chicago'
};
function shopNow(city) {
  const p = new Intl.DateTimeFormat('en-GB', {
      timeZone: SHOPTZ[city] || 'Europe/Amsterdam',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(new Date()),
    g = t => p.find(x => x.type === t)?.value;
  return {
    d: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(g('weekday')),
    m: (+g('hour') % 24) * 60 + +g('minute')
  };
}
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
function shopOpen(s) {
  if (!s.h) return null;
  const n = shopNow(s.c),
    t = s.h[n.d];
  if (!t || t === '-') return { open: false, txt: 'Closed today' };
  const [a, b] = t.split('-').map(x => {
    const [h, m] = x.split(':');
    return +h * 60 + (+m || 0);
  });
  if (n.m < a) return { open: false, txt: 'Opens ' + t.split('-')[0] + ' today' };
  if (n.m >= b) return { open: false, txt: 'Closed now' };
  return { open: true, txt: 'Open now · until ' + t.split('-')[1] };
}
const hrs = t => (!t || t === '-' ? 'Closed' : t.replace('-', ' – '));
/* Erwin 21 Dec: one plain row per cafe (name, address, open now, hours); no nested folding */
function shopHTML(s) {
  const o = shopOpen(s),
    n = shopNow(s.c),
    addr = [s.a, s.c].filter(Boolean).join(', ');
  return `<div class="shp"><b class="shn">${esc(s.n || 'Cafe')}</b>
   <p class="sha"><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((s.n || '') + ' ' + addr)}" target="_blank" rel="noopener" data-lk="addr">${esc(addr)} ↗</a></p>
   ${s.h ? `<details class="shw" data-lk="hours"><summary>${o ? `<b class="${o.open ? 'opn' : 'cls'}">${esc(o.txt)}</b>` : ''}<span>Opening hours</span></summary><table>${DAYS.map((d, i) => `<tr${i === n.d ? ' class="td"' : ''}><th>${d}</th><td>${esc(hrs(s.h[i]))}</td></tr>`).join('')}</table></details>` : `<p class="shx">Opening hours: check their website.</p>`}</div>`;
}
function renderRoaster(name) {
  const r = allRoasters().find(x => norm(x.name) === norm(name));
  const I = RINFO[r?.name || name] || {};
  if (!r) {
    app.innerHTML = `<section class="band"><div class="wrap"><p class="mut">We don’t know this roaster yet.</p><a class="lnk" href="#coffees">‹ Find coffee</a></div></section>`;
    return;
  }
  const rows = coffeeRows().filter(x => x.r === r.name),
    inS = rows.filter(x => x.shop && !x.out),
    outS = rows.filter(x => x.shop && x.out),
    usr = rows.filter(x => !x.shop);
  const shops = I.shops || [];
  /* first shop open now goes on top; the rest fold away */
  const ord = shops.slice().sort((a, b) => (shopOpen(b)?.open ? 1 : 0) - (shopOpen(a)?.open ? 1 : 0));
  const li = x =>
    `<a class="fci" href="#coffee-${ckey(x.r, x.name)}"><i class="dot ${x.shop ? (x.out ? 'out' : 'in') : 'usr'}" aria-hidden="true"></i><span><b>${esc(x.name)}</b>${x.origin ? `<span>${esc(up1(x.origin))}</span>` : ''}</span><em>${esc(roastShort(x.roast))}</em>${CHEV}</a>`;
  const lk = (k, h, t) => `<a href="${esc(h)}" target="_blank" rel="noopener" data-lk="${k}">${t} ↗</a>`;
  const links = [
    I.web ? lk('web', I.web, esc(I.web.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))) : '',
    I.ig ? lk('ig', 'https://www.instagram.com/' + I.ig + '/', 'Instagram') : '',
    I.shop && I.shop !== I.web ? lk('webshop', I.shop, 'Webshop') : ''
  ].filter(Boolean);
  /* Erwin 21 Dec: website and Instagram as small links after the city; two clear sections, Cafes and Coffees */
  app.innerHTML = `<section class="band rhead"><div class="wrap"><a class="back" href="#coffees">‹ Find coffee</a><h1>${esc(r.name)}</h1><p class="by rby">${[esc([placeOf(r.city || I.city, r.co), I.about].filter(Boolean).join(' · ')), ...links].filter(Boolean).join(' · ')}</p></div></section>
   <section class="band"><div class="wrap rpg">
    <div><h2 class="rsec">Cafes${shops.length > 1 ? ` <span>${shops.length}</span>` : ''}</h2>${shops.length ? ord.map(shopHTML).join('') : `<p class="shx">${I.cafeOnly && I.web ? 'See their website for their cafes.' : I.web ? 'No cafe that we know of. Order on their website.' : 'We have no cafe details yet.'}</p>`}${shops.some(x => x.h) ? `<p class="shx">Hours checked ${esc(shortDate(RINFO_D))}. They can change, so tap the address to check in Maps.</p>` : ''}</div>
    <div><h2 class="rsec">Coffees${rows.length ? ` <span>${rows.length}</span>` : ''}</h2>${r.checked || inS.length ? `<p class="shx">${I.cafeOnly ? 'From their website, checked' : 'From their webshop, checked'} ${esc(shortDate(r.checked || NL))}.${I.cafeOnly ? ' Sold in their cafés only.' : ''}</p>` : ''}
     <div class="fcl">${inS.length ? `<p class="fgh">In stock (${inS.length})</p>` + inS.map(li).join('') : ''}${outS.length ? `<p class="fgh">Out of stock (${outS.length})</p>` + outS.map(li).join('') : ''}${usr.length ? `<p class="fgh">Stock unknown (${usr.length})</p>` + usr.map(li).join('') : ''}${!rows.length ? `<p class="shx">${I.cafeOnly ? 'They sell their coffee in their cafes, not online. Bought a bag? Add it below.' : 'No coffees listed yet.'}</p>` : ''}</div>
     <button type="button" class="lnk" id="rc-add" style="margin-top:10px">+ Missing a coffee from ${esc(r.name)}?</button></div>
    <p class="shx">Something wrong or out of date? <button type="button" class="lnk" id="rc-fb">Let us know</button></p>
   </div></section>`;
  /* count taps on the roaster's links (Erwin 21 Dec): website, Instagram, webshop, cafe address, opening hours */
  app
    .querySelectorAll('a[data-lk]')
    .forEach(a =>
      a.addEventListener('click', () => track('roaster_link', { k: a.dataset.lk, r: r.name.slice(0, 40) }))
    );
  app.querySelectorAll('details[data-lk]').forEach(d =>
    d.addEventListener('toggle', () => {
      if (d.open) track('roaster_link', { k: 'hours', r: r.name.slice(0, 40) });
    })
  );
  $('#rc-add').onclick = () =>
    newCoffee('', r.name).then(nc => {
      if (nc) renderRoaster(r.name);
    });
  $('#rc-fb').onclick = () => (SB_ON ? openFeedback() : toast('Feedback works on the website.'));
  track('roaster_view', { r: r.name.slice(0, 40) });
}
/* not in our list: the user typed it, or brewed with it */
const addedByMe = x =>
  S.gear.some(g => g.kind === 'coffee' && norm(g.name) === norm(x.name)) ||
  S.brews.some(b => norm(b.coffee) === norm(x.name));
const mainRecipe = m =>
  ORDER.find(k => {
    const r = RECIPES[k];
    return r.method === m && !r.cold && !r.add && !r.mix && !r.base;
  }) || ORDER.find(k => RECIPES[k].method === m);
function renderCoffee(k) {
  const p = unkey(k);
  if (!p) return swapTo('coffees');
  const [rn, cn] = p,
    x = coffeeRows().find(y => norm(y.r) === norm(rn) && norm(y.name) === norm(cn));
  if (!x) {
    app.innerHTML = `<section class="band"><div class="wrap"><p class="mut">We can’t find this coffee any more.</p><a class="lnk" href="#coffees">‹ Find coffee</a></div></section>`;
    return;
  }
  const I = RINFO[x.r] || {},
    mine = S.brews.filter(b => norm(b.coffee) === norm(x.name) && (!b.roaster || norm(b.roaster) === norm(x.r)));
  /* Erwin 22 Dec: the 4 most used methods; fixed for now (espresso machine, V60, AeroPress, Moccamaster), re-rank later from stats */
  const ms = ['espresso', 'v60', 'aeropress', 'moccamaster'].filter(k => mainRecipe(k));
  const used = mine[0]?.method;
  let mk = ms.includes(used) ? used : ms[0];
  const stock = x.shop ? (x.out ? ['Out of stock', 'cls'] : ['In stock', 'opn']) : ['Unknown', ''];
  app.innerHTML = `<section class="band rhead"><div class="wrap"><a class="back" href="#roaster-${encodeURIComponent(x.r)}">‹ ${esc(x.r)}</a><h1>${esc(x.name)}</h1></div></section>
   <section class="band"><div class="wrap rpg">
    <div class="cfg"><div><small>Origin</small><b>${esc(up1(x.origin || 'Not listed'))}</b></div><div><small>Roast</small><b>${esc(roastShort(x.roast) || 'Unknown')}</b></div>
     <div><small>Roaster</small><b><a href="#roaster-${encodeURIComponent(x.r)}">${esc(x.r)}</a></b><span>${esc(placeOf(x.city, x.co))}</span></div>
     <div><small>Stock</small><b class="${stock[1]}">${stock[0]}</b><span>${x.shop ? 'checked ' + esc(shortDate(x.checked)) : addedByMe(x) ? 'you added this coffee' : 'not checked yet'}</span></div></div>
    <div class="cbr"><small>Brew this coffee</small>${ms.length > 1 ? `<div class="seg" id="cb-m">${ms.map(k => `<button type="button" data-m="${k}" aria-pressed="${k === mk}" class="${k === mk ? 'on' : ''}">${esc(METHODS[k].name)}</button>`).join('')}</div>` : ''}
     <p id="cb-t"></p><button type="button" class="btn" id="cb-go">Brew this coffee ›</button></div>
    ${mine.length ? `<div><h3>Your brews with it</h3><div class="list">${mine.slice(0, 3).map(brewRow).join('')}</div></div>` : ''}
    ${I.web || I.shop ? `<a class="btn alt" id="cf-buy" href="${esc(linkOf(x.r, x.name) || I.shop || I.web)}" target="_blank" rel="noopener">Buy at ${esc(x.r)} ↗</a>` : ''}
   </div></section>`;
  const tx = () => {
    const rk = mainRecipe(mk),
      rc = RECIPES[rk];
    $('#cb-t').textContent = rc ? `${rc.title}, ${rc.dose} g coffee. Your coffee and roast are filled in.` : '';
  };
  tx();
  app.querySelectorAll('#cb-m button').forEach(
    b =>
      (b.onclick = () => {
        mk = b.dataset.m;
        app.querySelectorAll('#cb-m button').forEach(y => {
          y.classList.toggle('on', y === b);
          y.setAttribute('aria-pressed', y === b);
        });
        tx();
      })
  );
  $('#cb-go').onclick = () => {
    cfPick = { coffee: x.name, roaster: x.r, roast: x.roast, origin: x.origin };
    track('brew_this', { m: mk, c: x.name.slice(0, 40), r: x.r.slice(0, 40) });
    location.hash = 'recipe-' + mainRecipe(mk);
  };
  {
    const bb = $('#cf-buy');
    if (bb) {
      bb.addEventListener('click', () => track('roaster_link', { k: 'buy', r: x.r.slice(0, 40) }));
      if (!linkOf(x.r, x.name) && /^https?:$/.test(location.protocol) && SB_ON)
        handLinks().then(() => {
          const u = linkOf(x.r, x.name);
          if (u && bb.isConnected) bb.href = u;
        });
    }
  }
  track('coffee_view', { c: x.name.slice(0, 40), r: x.r.slice(0, 40) });
}
function suggestRoaster() {
  const m = document.createElement('div');
  m.className = 'modal ncm';
  m.setAttribute('role', 'dialog');
  m.setAttribute('aria-modal', 'true');
  m.setAttribute('aria-labelledby', 'sr-h');
  m.innerHTML = `<form class="mbox ncf" id="srf"><h2 id="sr-h">Suggest a roaster</h2><small>We’ll check it and add their coffees for everyone.</small>
   <div class="rcf"><label for="sr-n">Roaster name</label><span class="cw"><input id="sr-n" autocomplete="off"></span></div>
   <div class="rcf"><label for="sr-c">City (optional)</label><span class="cw"><input id="sr-c" autocomplete="off"></span></div>
   <div class="rcf"><label for="sr-w">Website or Instagram (optional)</label><span class="cw"><input id="sr-w" autocomplete="off" inputmode="url"></span></div>
   <p class="amsg" id="sr-m" role="status"></p>
   <div class="row"><button class="btn alt" type="button" id="sr-x">Cancel</button><button class="btn" type="submit">Send</button></div></form>`;
  document.body.appendChild(m);
  const q = s => m.querySelector(s);
  q('#sr-n').focus();
  const done = () => m.remove();
  q('#sr-x').onclick = done;
  m.addEventListener('click', e => {
    if (e.target === m) done();
  });
  q('#srf').onsubmit = async e => {
    e.preventDefault();
    const n = q('#sr-n').value.trim();
    if (!n) return (q('#sr-m').textContent = 'Add the roaster’s name.');
    if (allRoasters().some(r => norm(r.name) === norm(n))) {
      done();
      location.hash = 'roaster-' + encodeURIComponent(allRoasters().find(r => norm(r.name) === norm(n)).name);
      toast('We have that one already.');
      return;
    }
    addGear('roaster', n);
    suggest('roaster', n, {
      city: q('#sr-c').value.trim(),
      web: q('#sr-w').value.trim(),
      country: coName(CO),
      from: 'find'
    });
    done();
    toast('Thanks! We’ll look it up.');
  };
}
