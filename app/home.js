// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Home, Recipe suggestions, More and the page of one method

/* one card for a past brew, the same on Add a brew (Brew again) and on a recipe's Setup (Last time) (Erwin 21 Dec) */
/* say how it tasted, so nobody goes back to a grind that was sour without knowing (Erwin, 1 Jan 2027) */
const lastSaid = b => {
  const n = 'Your last ' + mName(b);
  return !b.rated ? n : tasteOf(b) === 'good' ? n + ' was just right' : n + ' tasted ' + low1(tasteWords(b));
};
function againCard(b, v, o = {}) {
  const mn = mName(b),
    hl = (k, t) => (v.ch && v.ch[k] ? `<b>${t}</b>` : t);
  const ttl = b.coffee || (b.roaster ? b.roaster + ' ' + mn : mn),
    imp = v.ch && Object.values(v.ch).some(Boolean);
  const bits = [
    ttl.includes(mn) ? '' : esc(mn),
    b.cup
      ? hl('str', (isAuto(b) ? '' : 'strength ') + esc(cupS(b.mach).s[+v.str || 0].toLowerCase()))
      : hl('dose', r1(v.dose) + ' g'),
    isAuto(b)
      ? ''
      : hl('water', Math.round(v.water) + (b.cup ? ' ml' : b.method === 'espresso' ? ' g out' : ' ' + WU(b.method))),
    v.grind ? hl('grind', 'grind ' + esc(v.grind) + (o.grinder && b.grinder ? ' on ' + esc(b.grinder) : '')) : '',
    v.temp != null && v.temp !== '' && !o.noTemp ? hl('temp', esc(v.temp) + ' °C') : ''
  ].filter(Boolean);
  return `<button type="button" class="again${o.sm ? ' sm' : ''}${o.used ? ' used' : ''}" id="${o.id}"${o.used ? ' disabled' : ''}><span class="al">${esc(o.label || 'Brew again')}${imp ? ' <i>· improved</i>' : ''}${o.used ? ' <i>· in use</i>' : ''}</span><span class="an">${esc(ttl)}</span>${b.coffee && b.roaster ? `<span class="am">${esc(b.roaster)}</span>` : ''}<span class="ad">${bits.join(' · ')}</span>${o.used ? '' : o.btn ? `<span class="ab">${esc(o.btn)}</span>` : CHEV}</button>`;
}
/* Inside Instagram the page can be laid out while its window is still opening, and iOS then keeps the blocks too low (Erwin's screenshot, 27 Dec). Lay the home page out again when that happened. */
function homeFill() {
  const h = app.querySelector('.home.h3');
  if (h && h.offsetHeight < app.clientHeight - 2) {
    app.style.display = 'none';
    app.offsetHeight;
    app.style.display = '';
  }
}
addEventListener('resize', homeFill);
window.visualViewport?.addEventListener('resize', homeFill);
addEventListener('pageshow', homeFill);
[300, 1000, 2500, 5000].forEach(t => setTimeout(homeFill, t));
function renderHome() {
  /* Erwin 21 Dec: three blocks, no heading, no numbers. 22 Dec: one line under each title says what it is */
  const hb = (cls, href, id, l1, l2, sub) =>
    `<a class="hb${cls}" href="${href}" id="${id}"><span class="tp"></span><span class="bt"><span>${l1} <br>${l2}<small>${sub}</small></span>${CHEV.replace(' class="chev"', '')}</span></a>`;
  app.innerHTML = `<section class="home h3">
   ${hb('', '#log', 'hb-log', 'Log a', 'brew', 'Note down what you have just brewed')}
   ${hb(' g', '#suggestions', 'hb-rec', 'Recipe', 'suggestions', 'Guides on how to brew')}
   ${hb('', '#my-brews', 'hb-my', 'My', 'Brews', 'All your saved brews')}</section>`;
}
function renderSuggestions() {
  const devs = shownDevices();
  MOREQ = ''; /* the rest is behind More. Drinks people asked for before 0.38.0 stay on this list */
  setTimeout(() => {
    askWire();
    tryWire();
  }, 0);
  app.innerHTML = `<section class="band rhead"><div class="wrap"><h1>Recipe suggestions</h1></div></section>
  <section class="band"><div class="wrap">${tryHTML()}<div class="list">${devs.map(d => devRow(devItem(d))).join('')}${DRINKS.filter(
    x => x.k === 'matcha' || S.prof[x.f]
  )
    .map(devRow)
    .join(
      ''
    )}<a class="item dev" id="more" href="#more"><span class="ic">${ICON.switch}</span><span><span class="t">More</span><br><span class="s">Hario Switch, phin, iced tea…</span></span><span class="r">${CHEV}</span></a></div>
   </div>${ASK}</section>`;
}
/* More (Erwin, 31 Dec 2026): every method and drink that isn't on the first list, with a search that finds the others too. Expose more, to see what people open: more_open, and more_pick_<key> per item, are in Usage stats */
const DRINKS = [
  {
    k: 'matcha',
    h: 'matcha',
    n: 'Matcha',
    a: 'green tea latte',
    get s() {
      return `Not coffee, but we love it too · ${Object.keys(MATCHA).length} ways`;
    },
    get ic() {
      return icon('matcha');
    }
  },
  {
    k: 'icedtea',
    f: 'tea',
    h: 'icedtea',
    n: 'Iced tea',
    a: 'ice tea ijsthee eistee cold brew tea',
    get s() {
      return `Fresh and not too sweet · ${Object.keys(TEA).length} ways`;
    },
    get ic() {
      return TEAICON;
    }
  },
  {
    k: 'cacao',
    f: 'cacao',
    h: 'cacao',
    n: 'Ceremonial cacao',
    a: 'hot chocolate milk chocolademelk kakaw kakao',
    s: 'Hot chocolate from pure cacao',
    get ic() {
      return CACAOICON;
    }
  },
  {
    k: 'mate',
    f: 'mate',
    h: 'mate',
    n: 'Mate',
    a: 'yerba bombilla terere',
    s: 'The Argentinian way, to share',
    get ic() {
      return MATEICON;
    }
  },
  {
    k: 'syrup',
    h: 'school-syrup',
    n: 'Make your own syrup',
    a: 'vanilla caramel sugar cheong siroop',
    s: 'For iced drinks and milk drinks',
    get ic() {
      return SYRUPICON;
    }
  }
];
const SYRUPICON = ICS(
  `<rect x="84" y="12" width="32" height="26" rx="6" fill="${DO}"/><path d="M82 36h36v34q0 10 12 18q18 12 18 34v94q0 14 -14 14h-68q-14 0 -14 -14v-94q0 -22 18 -34q12 -8 12 -18z" fill="${DGL}"/><path d="M52 128h96v88q0 14 -14 14h-68q-14 0 -14 -14z" fill="#c9772b"/><rect x="52" y="146" width="96" height="50" fill="${DG}"/><path d="M100 152q18 22 18 28a18 12 0 0 1 -36 0q0 -6 18 -28z" fill="${DK_}"/>`
);
const devItem = d => {
  const ks = ORDER.filter(k => RECIPES[k].method === d);
  return {
    k: d,
    h: ks.length > 1 || easyKey(d) ? 'method-' + d : 'recipe-' + ks[0],
    n: METHODS[d].name,
    a: (MALIAS[d] || []).join(' '),
    s: (MDESC[d] || RECIPES[ks[0]].desc) + (ks.length > 1 ? ' · ' + ks.length + ' ways' : ''),
    ic: icon(d)
  };
};
const devRow = x =>
  `<a class="item dev" href="#${x.h}" data-k="${x.k}"${x.milk ? ' data-milk="1"' : ''}><span class="ic">${x.ic}</span><span><span class="t">${esc(x.n)}</span><br><span class="s">${esc(x.s)}</span></span><span class="r">${CHEV}</span></a>`;
/* what the search finds: words anywhere in the name, the other names or the line below; else a method with a small spelling mistake */
function moreFind(q) {
  const w = gtok(q),
    all = [...DEVICES.map(devItem), ...DRINKS];
  if (!w.length) return [];
  const hit = all.filter(x => {
    const t = gtok([x.n, x.a, x.s].join(' ')),
      j = t.join('');
    return w.every(y => t.some(u => u.startsWith(y))) || (w.join('').length > 3 && j.includes(w.join('')));
  });
  const rs = moreWays(q, hit);
  if (hit.length || rs.length) return [...hit, ...rs];
  const near = gearFind(q, 'method')
    .filter(c => c.kind === 'method' && c.id !== 'coldbrew')
    .slice(0, 2)
    .map(c => c.id);
  return near.length ? all.filter(x => near.includes(x.k)) : moreWays(q, [], true);
}
/* recipes and milk drinks, only in the search: "iced coffee", "cappuccino". A word that already found the method doesn't add all its recipes */
const WAYA = {
  Iced: 'iced coffee ice ijskoffie koud cold',
  Cold: 'cold brew koud iced',
  Milk: 'iced vietnamese condensed milk ca phe sua da'
};
function moreWays(q, hit, typo) {
  const L = [
    ...ORDER.filter(k => ORDER.some(o => o !== k && RECIPES[o].method === RECIPES[k].method)).map(k => {
      const x = RECIPES[k],
        m = METHODS[x.method];
      return {
        k: 'r_' + k,
        m: x.method,
        h: 'recipe-' + k,
        n: x.title,
        s: x.desc || '',
        ic: icon(x.method),
        t: norm(
          [
            x.title,
            m.name,
            x.short,
            x.by,
            (MALIAS[x.method] || []).join(' '),
            WAYA[x.short.split(' ')[0]] || '',
            x.cold || /onto ice/.test(x.desc) ? 'iced cold koud' : ''
          ].join(' ')
        )
      };
    }),
    ...MILKD.slice(1).map(([n, d]) => ({
      k: 'm_' + n.toLowerCase().replace(/\W+/g, ''),
      h: 'method-espresso',
      milk: 1,
      n,
      s: d + ', with espresso',
      ic: icon('espresso'),
      t: norm(
        [
          n,
          d,
          'coffee koffie milk drink',
          /Flat|Latte|Capp/.test(n) ? 'melk' : '',
          n === 'Latte' ? 'caffe latte macchiato' : ''
        ].join(' ')
      )
    }))
  ];
  if (!typo) {
    const w = gtok(q).filter(y => !/^(coffee|koffie|recipe|recept)$/.test(y));
    if (!w.length) return [];
    const own = new Set(hit.map(x => x.k)),
      me = k => norm([METHODS[k].name, ...(MALIAS[k] || [])].join(' '));
    return L.filter(
      x =>
        w.every(y => gtok(x.t).some(u => u.startsWith(y))) &&
        !(x.m && own.has(x.m) && w.every(y => gtok(me(x.m)).some(u => u.startsWith(y))))
    ).slice(0, 12);
  }
  const T = L.map(x => norm(x.n)),
    W = findWords(q, T);
  return L.filter((x, i) => findIn(T[i], W)).slice(0, 12);
}
let MOREQ = '',
  MILKGO = false;
/* a milk drink was tapped: scroll to Milk drinks at a glance */ const moreMiss = new Set();
function renderMore() {
  track('more_open');
  const on = new Set(shownDevices()),
    M = DEVICES.filter(d => !on.has(d)).map(devItem),
    D = DRINKS.filter(x => x.k !== 'matcha' && !S.prof[x.f]);
  let tm = 0;
  app.innerHTML = `<section class="band rhead"><div class="wrap"><h1>More</h1></div></section>
  <section class="band"><div class="wrap"><input class="search" id="mq" type="search" placeholder="Search a method or drink" aria-label="Search a method or drink" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false"><div id="ml"></div><p class="hint" id="mn" role="status"></p></div>${ASK}</section>`;
  const i = app.querySelector('#mq'),
    list = L => `<div class="list">${L.map(devRow).join('')}</div>`,
    draw = () => {
      MOREQ = i.value;
      const q = MOREQ.trim(),
        L = moreFind(q),
        none = q && !L.length;
      clearTimeout(tm);
      app.querySelector('#ml').innerHTML = !q
        ? (M.length ? '<h2 class="moreh">Methods</h2>' + list(M) : '') +
          '<h2 class="moreh">Drinks and extras</h2>' +
          list(D)
        : L.length
          ? list(L)
          : '';
      app.querySelector('#mn').textContent = none
        ? 'We don’t have this one yet. Tell us below, and we’ll look at it.'
        : '';
      /* searched and not found: counted once, after they stopped typing */
      if (none && q.length > 2 && !moreMiss.has(norm(q)))
        tm = setTimeout(() => {
          if (!i.isConnected) return;
          moreMiss.add(norm(q));
          track('more_miss', { q: q.slice(0, 40) });
        }, 2000);
    };
  i.value = MOREQ;
  i.oninput = draw;
  draw();
  askWire();
  app.querySelector('#ml').addEventListener('click', e => {
    const a = e.target.closest('a[data-k]');
    if (a) {
      if (a.dataset.milk) MILKGO = true;
      track('more_pick_' + a.dataset.k, { q: MOREQ.trim() ? 1 : 0 });
    }
  });
}
const ASK = `<div class="ask" id="ask"><button type="button" class="btn ghost" id="askb">Missing a recipe? Tell us</button></div>`;
function askWire() {
  const b = app.querySelector('#askb');
  if (!b) return;
  b.onclick = () => {
    const w = app.querySelector('#ask');
    w.innerHTML =
      '<label class="fl">What are you looking for?<textarea id="askt" rows="3" placeholder="A recipe, a method, a drink…"></textarea></label><div class="row" style="gap:8px;margin-top:8px"><button type="button" class="btn sm" id="asks">Send</button><button type="button" class="btn ghost sm" id="askc">Cancel</button></div>';
    const t = w.querySelector('#askt');
    if (view === 'more' && MOREQ.trim() && !moreFind(MOREQ).length) t.value = MOREQ.trim();
    t.focus();
    w.querySelector('#askc').onclick = () => {
      w.outerHTML = ASK;
      askWire();
    };
    w.querySelector('#asks').onclick = async () => {
      const v = t.value.trim();
      if (!v) return t.focus();
      const have = askHave(v);
      if (have) {
        track('ask_have', { k: have.k });
        location.hash = have.h;
        toast('We have that one. Here it is.');
        return;
      }
      const ok = await suggest('recipe', v, { from: view });
      if (ok) {
        w.innerHTML = '<p class="hint" style="padding:10px 0">Thanks! We read every request.</p>';
      } else toast('Could not send. Try again when you are online.');
    };
  };
}
/* asked for something that is in the app: open it */
const ASKM = {
  chemex: /chemex/i,
  kalita: /kalita/i,
  moka: /\bmoka\b|mokka|stove ?top|bialetti/i,
  phin: /\bphin\b|vietnam/i,
  switch: /(hario|v60) switch|^\s*switch\s*$/i,
  clever: /clever/i,
  cone: /melitta|filter cone/i,
  origami: /origami/i,
  orea: /\borea\b/i,
  siphon: /s[iy]phon|vacuum pot/i,
  oxo: /rapid brewer|\boxo\b/i,
  cezve: /cezve|ibrik|turkish|turkse/i
};
function askHave(v) {
  const d = k => DRINKS.find(x => x.k === k);
  if (TEAASK.test(v)) return d('icedtea');
  if (asksCacao(v)) return d('cacao');
  if (asksMate(v)) return d('mate');
  if (/syrup|siroop/i.test(v)) return d('syrup');
  const m = Object.keys(ASKM).find(k => ASKM[k].test(v));
  return m ? devItem(m) : null;
}
/* milk drinks at a glance (Erwin, 19 Dec): no recipes, just what is in the cup */
const MILKD = [
  ['Espresso', 'A single shot', 'about 30 ml', [[30, 'e']]],
  [
    'Macchiato',
    'Shot, spoon of foam',
    'about 50 ml',
    [
      [35, 'e'],
      [15, 'f']
    ]
  ],
  [
    'Cortado',
    'Double, equal milk',
    'about 120 ml',
    [
      [40, 'e'],
      [70, 'm'],
      [10, 'f']
    ]
  ],
  [
    'Flat white',
    'Double, silky milk',
    'about 160 ml',
    [
      [40, 'e'],
      [110, 'm'],
      [10, 'f']
    ]
  ],
  [
    'Cappuccino',
    'Double, milk, thick foam',
    'about 180 ml',
    [
      [40, 'e'],
      [70, 'm'],
      [70, 'f']
    ]
  ],
  [
    'Latte',
    'Double, lots of milk',
    'about 300 ml',
    [
      [40, 'e'],
      [230, 'm'],
      [30, 'f']
    ]
  ]
];
function milkHTML() {
  const CAP = 300,
    col = { e: '#5a3420', m: '#efe2cc', f: '#f6f1e8' };
  const glass = (L, id) => {
    const W = 90,
      H = 100,
      t = H * 0.1,
      b = H * 0.86,
      x0 = W * 0.1,
      x1 = W * 0.78,
      mid = (x0 + x1) / 2,
      r = (x1 - x0) / 2;
    const body = `M${x0} ${t} L${x0 + W * 0.02} ${b - r * 0.55} Q${x0 + W * 0.04} ${b} ${mid} ${b} Q${x1 - W * 0.04} ${b} ${x1 - W * 0.02} ${b - r * 0.55} L${x1} ${t} Z`;
    let y = b;
    const parts = L.map(([v, k]) => {
      const hh = (v / CAP) * (b - t);
      y -= hh;
      return { y, hh, k };
    });
    return `<svg viewBox="${-W * 0.06} 0 ${W * 0.96} ${H}" aria-hidden="true"><defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs><path d="${body}" fill="#d9e6dd"/><g clip-path="url(#${id})">${parts.map(p => `<rect x="0" y="${p.y}" width="${W}" height="${p.hh + 0.5}" fill="${col[p.k]}"/>${p.k === 'f' ? `<g fill="#d8cbb8">${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${x0 + 6 + (i * (x1 - x0 - 12)) / 5}" cy="${p.y + p.hh / 2}" r="1.5"/>`).join('')}</g>` : ''}`).join('')}</g></svg>`;
  };
  return `<section class="band milkd"><div class="wrap"><h2>Milk drinks at a glance</h2><p class="hint">Sizes are typical; cafes vary.</p>
  <div class="mgrid">${MILKD.map(([n, d, ml, L], i) => `<div>${glass(L, 'mkc' + i)}<b>${esc(n)}</b><small>${esc(d)}</small><span>${ml}</span></div>`).join('')}</div>
  <p class="mkey"><i class="ke"></i>Espresso <i class="km"></i>Steamed milk <i class="kf"></i>Milk foam</p>
  <p class="hint">Steam cold milk to 60–65 °C, until the jug is just too hot to hold. Let in air at the start for foam: a little for a flat white, a lot for a cappuccino.</p></div></section>`;
}
function renderMethod(d) {
  const ks = ORDER.filter(k => RECIPES[k].method === d),
    m = METHODS[d];
  const ek = easyKey(d);
  app.innerHTML = `<section class="band rhead"><div class="wrap" style="display:flex;align-items:center;gap:12px"><span class="ic mic">${icon(d)}</span><h1>${esc(m.name)}</h1></div>${d === 'espresso' ? `<div class="wrap"><div class="esnote" style="margin:14px 0 0"><b>Espresso works differently.</b> ${isCup(myMach()) ? (cupS(myMach()).auto ? 'Your machine sets the grind and the amounts' : 'Pick a strength and an amount') : 'Weigh coffee in, drink out, and time the shot'}. Change one thing at a time until it tastes right.</div></div>` : ''}</section>
  ${ek ? `<section class="band ezcard-b"><div class="wrap"><a class="item opt ezitem" id="ezcard" href="#easy-${ek}"><span><span class="t ezbadge">Beginner’s guide</span><span class="s">New to ${d === 'moccamaster' ? 'filter coffee' : 'the ' + esc(m.name)}? Simple steps with a timer</span></span><span class="r"><svg class="chev" viewBox="0 0 28 44" aria-hidden="true"><path d="M4 5l17 17L4 39" fill="none" stroke="#c5540f" stroke-width="9"/></svg></span></a></div></section>` : ''}
  <section class="band"><div class="wrap">${ek ? '<h2 class="ezmore">More recipes</h2>' : ''}<div class="list">${ks
    .map(k => {
      const r = RECIPES[k];
      return `<a class="item opt" href="#recipe-${k}"><span><span class="t">${esc(r.short)}</span><br><span class="s">${esc(d === 'espresso' && CUPML[k] && isCup(myMach()) ? (k === 'espresso' ? 'Start here. ' : r.desc + ' ') + (cupS(myMach()).auto ? '' : 'About ' + cupMl(myMach(), k) + ' ml.') : k === 'espresso' ? espDesc(r) : r.desc)}</span></span>${r.tmin && !isCup(myMach()) ? `<span class="ratio">1:${r1(r.water / r.dose)}</span>` : ''}<span class="r"><svg class="chev" viewBox="0 0 28 44" aria-hidden="true"><path d="M4 5l17 17L4 39" fill="none" stroke="#c5540f" stroke-width="9"/></svg></span></a>`;
    })
    .join(
      ''
    )}${d === 'aeropress' ? `<a class="item opt" id="champs" href="#championships"><span><span class="t">Championships</span><br><span class="s">Every world champion since 2008, and their brews</span></span><span class="r">${CHEV}</span></a>` : ''}</div></div></section>${d === 'espresso' ? milkHTML() : ''}`;
}
