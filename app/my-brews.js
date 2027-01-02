// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// My Brews

/* ---------- My Brews by coffee (Erwin, 24 Dec): one card per coffee with a row per method and what to brew today; the page of a row lists every date ---------- */
/* iced, cold, mixed and championship recipes are other drinks, so they get their own row; so do cups from a bean-to-cup machine. A ristretto and a lungo share the dialling in of the double */
const ownRec = b => {
  const R = RECIPES[b.rk];
  return R && R.method === b.method && !isEsp(b) && b.rk !== b.method ? R : null;
};
const mineKey = b =>
  (b.method === 'matcha'
    ? ['matcha', b.rk, b.mat]
    : [b.method, b.coffee, b.roaster, ownRec(b) ? b.rk : '', b.cup ? 'cup' : '', b.mx]
  )
    .map(x => norm(x || ''))
    .join('|');
/* newest brew first, both the coffees and the brews in them */
const mineGroups = l => {
  const m = new Map();
  l.slice()
    .sort((a, b) => b.ts - a.ts)
    .forEach(b => {
      const k = mineKey(b);
      m.has(k) ? m.get(k).push(b) : m.set(k, [b]);
    });
  return [...m.values()];
};
const mineMeth = b =>
  b.method === 'matcha'
    ? (MATCHA[b.rk] || MATCHA.matcha).title
    : ownRec(b)?.title || (isEsp(b) ? 'Espresso' : mName(b));
const mineName = b => {
  const M = mineMeth(b),
    t = (b.method === 'matcha' ? b.mat : b.coffee || b.roaster) || M;
  return {
    t,
    by: [b.coffee ? b.roaster : '', t === M ? (b.method === 'matcha' ? '' : 'No coffee filled in') : M].filter(Boolean)
  };
};
const mineN = (b, n) => n + ' ' + (b.cup ? 'cup' : isEsp(b) ? 'shot' : 'brew') + (n === 1 ? '' : 's');
/* what you would brew today: {p: amounts {k,l,u,was,now}, ch: a change is suggested, tip: that change in words when it has no number} */
function todayOf(b) {
  let p,
    tip = '';
  const P = (k, l, was, now, u = '') => {
    was = was == null ? '' : String(was);
    now = now == null || now === '' ? was : String(now);
    return { k, l, u, was, now, ch: was !== '' && was !== now };
  };
  if (b.method === 'matcha') {
    const per = b.per || { g: +b.dose, t: b.temp },
      n = (b.useNext && b.next) || per,
      c = +b.cups || 1;
    p = [
      P('dose', 'Matcha', r1(+b.dose), n.g === per.g ? '' : r1(n.g * c), ' g'),
      P('water', 'Water', b.water, '', ' ml'),
      P('temp', 'Temp', matT(per), matT(n), ' °C')
    ];
    if (b.useNext) tip = matTip(b.rk in MATCHA ? b.rk : 'matcha', per, b.mq, b.tin, b.mat);
  } else {
    const v = againOf(b),
      nx = b.rated && b.useNext,
      G = P('grind', 'Grind', b.grind, v.grind);
    p = isAuto(b)
      ? [P('str', 'Drink', cupS(b.mach).s[+b.str || 0], cupS(b.mach).s[+v.str || 0])]
      : b.cup
        ? [
            P('str', 'Strength', cupS(b.mach).s[+b.str || 0], cupS(b.mach).s[+v.str || 0]),
            P('water', 'In the cup', b.water, v.water, ' ml'),
            G
          ]
        : isEsp(b)
          ? [
              P('dose', 'Dose in', r1(+b.dose), r1(v.dose), ' g'),
              P('water', 'Yield out', Math.round(espTarget(b)), nx ? Math.round(v.water) : '', ' g'),
              G
            ]
          : [
              P('dose', 'Coffee', r1(+b.dose), r1(v.dose), ' g'),
              P('water', 'Water', Math.round(+b.water), Math.round(v.water), ' ' + WU(b.method)),
              P('temp', 'Temp', b.temp, v.temp, ' °C'),
              G
            ];
    if (nx) {
      const m =
        b.mtaste && RECIPES[b.rk]?.mix
          ? mixAdvise(
              RECIPES[b.rk],
              b.mtaste,
              +b.dose,
              +b.water,
              (RECIPES[b.rk].extras || []).map((e, i) => +(b.ex || [])[i] || 1)
            ).out
          : b.advice || advise(b, b.taste || {}).out;
      tip = m?.[0]?.x || '';
    }
  }
  p = p.filter(x => x.now !== '');
  const ch = p.some(x => x.ch);
  return { p, ch: ch || !!tip, tip: ch ? '' : tip, lr: ch && b.useNext && b.advice?.[0]?.lr ? b.advice[0].why : '' };
}
const nowTxt = x => `${x.ch ? esc(x.was) + ' &gt; ' : ''}${esc(x.now)}${x.u}`;
/* the same on one line: 15 g / 250 g · grind 11 > 12 */
function todayLine(b, T) {
  const g = k => T.p.find(x => x.k === k),
    w = (x, a = '', z = '') => (x ? `<span class="${x.ch ? 'chg' : ''}">${a}${nowTxt(x)}${z}</span>` : ''),
    t = g('temp');
  return [
    b.cup
      ? [w(g('str')), w(g('water'))].filter(Boolean).join(' · ')
      : isEsp(b)
        ? w(g('dose'), '', ' in') + ', ' + w(g('water'), '', ' out')
        : w(g('dose')) + ' / ' + w(g('water')),
    t?.ch ? w(t) : '',
    w(g('grind'), 'grind '),
    T.tip ? '<span class="chg">see the tip</span>' : ''
  ]
    .filter(Boolean)
    .join(' · ');
}
/* how it tasted, in the words people picked */
function tasteWords(b) {
  if (!b.rated) return 'Not rated';
  if (b.method === 'matcha') return (MATT.find(x => x[0] === b.mq) || MATT[0])[1];
  if (tasteOf(b) === 'good') return 'Just right';
  if (b.mtaste && RECIPES[b.rk]?.mix) {
    const M = mixSL(RECIPES[b.rk]);
    return wordsOf(M, b.mtaste, Object.keys(M));
  }
  const t = b.taste || {};
  if (b.easy) return +t.strength < 0 ? 'Too weak' : 'Too bitter';
  return wordsOf(slFor(b.method), t, ['flavor', 'strength', 'finish']);
}
const wasGood = b => b.rated && (b.method === 'matcha' ? !b.useNext : tasteOf(b) === 'good');
const wordsOf = (L, t, ks) => {
  const w = ks
    .filter(k => +t[k] && L[k])
    .map(k => L[k].l[+t[k] + 2])
    .slice(0, 2);
  return w.length ? w.map((x, i) => (i ? low1(x) : x)).join(', ') : 'Just right';
};
const low1 = x => x[0].toLowerCase() + x.slice(1),
  up1 = x => x[0].toUpperCase() + x.slice(1);
/* one card per coffee, with a row per method (Erwin, 27 Dec). The roaster only shows when two of your coffees have the same name */
const cofKey = b =>
  (b.method === 'matcha' ? ['matcha', b.mat] : ['', b.coffee, b.roaster]).map(x => norm(x || '')).join('|');
const cofName = b => (b.method === 'matcha' ? b.mat || '' : b.coffee || b.roaster || '');
const cofGroups = gs => {
  const m = new Map();
  gs.forEach(g => {
    const k = cofKey(g[0]);
    m.has(k) ? m.get(k).push(g) : m.set(k, [g]);
  });
  return [...m.values()];
};
function mineCard(gs, twin) {
  const b = gs[0][0],
    n = cofName(b),
    mat = b.method === 'matcha';
  return `<section class="mcard"><h2 class="mcn${n ? '' : ' none'}">${n ? esc(n) : mat ? 'No matcha filled in' : 'No coffee filled in'}${twin && !mat && b.coffee && b.roaster ? `<small>${esc(b.roaster)}</small>` : ''}</h2>${gs.map(mineRow).join('')}</section>`;
}
function mineRow(g) {
  const b = g[0],
    M = mineMeth(b),
    v = b.method === 'matcha' ? 'Make' : 'Brew';
  return `<div class="mrow"><a href="#mine-${esc(b.id)}"><span class="ic">${icon(b.method)}</span><span class="mrt"><b>${esc(M)}${CHEV}</b><small>${todayLine(b, todayOf(b))}</small></span></a><button type="button" class="btn alt" data-again="${esc(b.id)}" aria-label="${esc([v, cofName(b), M, 'again'].filter(Boolean).join(' '))}">${v} ›</button></div>`;
}
/* log it with the amounts of last time (with the suggested change): straight to the taste, Setup and Brew are filled in */
const canLog = b => b.method !== 'matcha' && !b.mtaste && !ownRec(b)?.mix;
function justLog(b) {
  const v = againOf(b),
    E = isEsp(b) && !b.cup;
  track('log_again', { m: b.method });
  pendingDraft = {
    jump: 1,
    method: b.method,
    roaster: b.roaster || '',
    coffee: b.coffee || '',
    grinder: b.grinder || '',
    grind: v.grind,
    dose: b.cup ? '' : v.dose,
    water: E && !(b.rated && b.useNext) ? espTarget(b) : v.water,
    temp: v.temp ?? '',
    roast: b.roast || '',
    btime: '',
    shot: '',
    was: Object.fromEntries(
      Object.keys(v.ch)
        .filter(k => v.ch[k])
        .map(k => [k, [v[k], k === 'water' && E ? espTarget(b) : b[k]]])
    ),
    mx: b.mx || '',
    fmach: b.fmach || (b.method === 'moccamaster' ? fmOf(b) : ''),
    mach: b.mach || '',
    rk: b.rk || '',
    ...(b.cup ? { cup: 1, str: v.str } : {}),
    taste: { strength: 0, flavor: 0, finish: 0 },
    rated: false
  };
  if (location.hash === '#log') {
    renderLog(null);
    actBar();
    app.scrollTop = 0;
  } else location.hash = 'log';
}
function renderMine(x) {
  const key = mineKey(x),
    g = S.brews.filter(b => mineKey(b) === key).sort((a, b) => b.ts - a.ts),
    b = g[0],
    T = todayOf(b),
    N = mineName(b),
    mat = b.method === 'matcha',
    E = isEsp(b) && !b.cup,
    log = canLog(b);
  const V = {
    dose: y => (y.dose ? r1(+y.dose) + ' g' : ''),
    water: y =>
      y.water ? Math.round(+y.water) + (isEsp(y) && !y.cup ? ' g' : b.cup || mat ? ' ml' : ' ' + WU(y.method)) : '',
    temp: y => (mat ? matT(y.per || { t: y.temp }) + ' °C' : y.temp === '' || y.temp == null ? '' : y.temp + ' °C'),
    grind: y => String(y.grind || ''),
    shot: y => (y.shot ? y.shot + ' s' : ''),
    btime: y => (y.btime ? mmss(y.btime) : ''),
    str: y => cupS(y.mach).s[+y.str || 0],
    taste: tasteWords
  };
  /* what was the same every time goes under the list instead of in it */
  const H = {
      dose: mat ? 'Matcha' : E ? 'Dose' : 'Coffee',
      water: b.cup ? 'Cup' : E ? 'Yield' : 'Water',
      temp: 'Temp',
      grind: 'Grind',
      shot: 'Time',
      btime: 'Time',
      str: isAuto(b) ? 'Drink' : 'Strength',
      taste: 'Taste'
    },
    keep = b.cup
      ? ['str', 'water', 'taste']
      : E
        ? ['water', 'shot', 'grind', 'taste']
        : mat
          ? ['dose', 'taste']
          : ['dose', 'grind', 'taste'];
  const ks = (
      b.cup
        ? ['str', 'water', 'grind', 'taste']
        : E
          ? ['dose', 'water', 'grind', 'shot', 'taste']
          : ['dose', 'water', 'temp', 'grind', 'btime', 'taste']
    ).filter(k => g.some(y => V[k](y))),
    vary = k => new Set(g.map(V[k])).size > 1,
    cols = ks.filter(k => keep.includes(k) || vary(k)),
    same = ks.filter(k => !cols.includes(k));
  /* orange = what you changed since the brew before. Time is a result, and so is what came out of an espresso machine: there only a new target counts */
  const cv = (k, y) => (k === 'water' && E ? String(Math.round(espTarget(y))) : V[k](y)),
    mark = (k, i) =>
      !['taste', 'shot', 'btime'].includes(k) &&
      g[i + 1] &&
      cv(k, g[i]) &&
      cv(k, g[i + 1]) &&
      cv(k, g[i]) !== cv(k, g[i + 1]);
  const tags = [
      y => (mat ? '' : RECIPES[y.rk]?.short || ''),
      y => (y.method === 'moccamaster' ? fmOf(y) : y.mach || ''),
      y => y.grinder || ''
    ].filter(f => new Set(g.map(f)).size > 1),
    any = g.some((y, i) => cols.some(k => mark(k, i)));
  const W = {
      dose: mat ? 'Matcha' : E ? 'Dose in' : 'Coffee',
      water: 'Water',
      temp: 'Temperature',
      btime: 'Brew time',
      grind: 'Grind'
    },
    sm = same.map(k => `${W[k]} (${V[k](b)})`).map((t, i) => (i ? low1(t) : t));
  app.innerHTML = `<section class="band rhead"><div class="wrap"><div class="mhd"><span class="ic">${icon(b.method)}</span><div><h1>${esc(N.t)}</h1><p class="by">${esc([...N.by, b.grinder].filter(Boolean).join(' · '))}</p></div></div>
   <div class="today"><h2>Today</h2><p><b>${T.ch ? 'Suggested change' : 'Same as last time'}.</b> ${b.rated ? `Last ${b.cup ? 'cup' : E ? 'shot' : 'brew'}: ${esc(low1(tasteWords(b)))}.` : 'You didn’t rate the last one.'}${T.lr ? ' ' + esc(T.lr) : ''}${T.tip ? ' ' + esc(T.tip) : ''}</p>
    <div class="tnums">${T.p.map(y => `<div><small>${esc(y.l)}</small><b class="${y.ch ? 'chg' : ''}">${nowTxt(y)}</b></div>`).join('')}</div>
    <div class="row"><button type="button" class="btn org" id="m-again">${mat ? 'Make' : 'Brew'} again ›</button>${log ? '<button type="button" class="btn tlog" id="m-log">Just log it ›</button>' : ''}</div></div>
   ${E ? `<a class="esdial" href="#dial-${esc(b.id)}"><span><b>${shotsOf(b).some(y => y.sweet) ? 'Dialled in!' : 'Dialling in this coffee'}</b><small>See your shots in a chart</small></span>${CHEV}</a>` : ''}
   <h2 class="mh2">Your ${g.length > 1 ? g.length + ' ' : ''}${mineN(b, g.length).replace(/^\d+ /, '')}</h2>
   <div class="mtw"><table class="mtab"><thead><tr><th scope="col">Date</th>${cols.map(k => `<th scope="col">${H[k]}</th>`).join('')}</tr></thead><tbody>${g
     .map(
       (y, i) =>
         `<tr data-id="${esc(y.id)}"><th scope="row"><a href="#brew-${esc(y.id)}">${esc(fmtShort(y.ts))}</a>${
           tags.length
             ? `<small>${esc(
                 tags
                   .map(f => f(y))
                   .filter(Boolean)
                   .join(', ')
               )}</small>`
             : ''
         }</th>${cols.map(k => `<td class="${mark(k, i) ? 'chg' : k === 'taste' && wasGood(y) ? 'jr' : ''}">${esc(V[k](y) || '–')}</td>`).join('')}</tr>`
     )
     .join('')}</tbody></table></div>
   ${any || (g.length > 1 && sm.length) ? `<p class="mfoot">${any ? '<b class="chg">Orange</b> is what you changed. ' : ''}${g.length > 1 && sm.length ? `${esc(sm.length > 1 ? sm.slice(0, -1).join(', ') + ' and ' + sm.at(-1) : sm[0])} ${sm.length > 1 ? 'were' : 'was'} the same every time.` : ''}</p>` : ''}</div></section>`;
  $('#m-again').onclick = () => brewAgain(b);
  if (log) $('#m-log').onclick = () => justLog(b);
  app.querySelectorAll('.mtab tr[data-id]').forEach(
    r =>
      (r.onclick = e => {
        if (!e.target.closest('a')) location.hash = 'brew-' + r.dataset.id;
      })
  );
}

let MB = { q: '', st: {}, by: 'coffee', open: false };
try {
  MB.by = localStorage.getItem('ss.mby') || 'coffee';
} catch (e) {}
const tasteOf = b => (isEsp(b) ? (!b.rated ? 'none' : b.sweet ? 'good' : 'off') : tTag(b));
function mbMatch(b, st, q) {
  const has = (k, v) => !st[k] || !st[k].size || st[k].has(v);
  if (!has('m', b.method) || !has('t', tasteOf(b)) || !has('r', b.roaster || '')) return false;
  if (st.d && st.d.size) {
    const age = (Date.now() - (b.ts || 0)) / 864e5;
    if (!((st.d.has('7') && age <= 7) || (st.d.has('30') && age <= 30) || (st.d.has('90') && age <= 90))) return false;
  }
  return !q || findIn(mbText(b), q);
}
const mbText = b =>
    norm(
      [
        b.mat,
        b.coffee,
        b.roaster,
        b.grinder,
        b.notes,
        mName(b),
        (METHODS[b.method] || METHODS.other).name,
        tasteWords(b)
      ].join(' ')
    ),
  mbWords = () => (MB.q.trim() ? findWords(MB.q, S.brews.map(mbText)) : null);
function renderMy() {
  app.innerHTML = `<section class="band rhead"><div class="wrap"><div class="row" style="justify-content:space-between"><h1>My Brews</h1><a class="btn" href="#log">Log a brew ›</a></div></div></section>
   <section class="band"><div class="wrap">${photoWas() ? '<a class="lnk bglk" href="#my-coffees">My coffees ›</a>' : ''}${
     S.brews.length
       ? `<div class="mtop"><div class="mby" role="group" aria-label="Show your brews">${[
           ['coffee', 'By coffee'],
           ['date', 'By date']
         ]
           .map(([k, l]) => `<button type="button" data-by="${k}">${l}</button>`)
           .join(
             ''
           )}</div><button type="button" class="fbtn" id="mfind" aria-label="Search and filter" aria-controls="mbar">${FIND_SVG}</button></div><div id="mbar">${searchBar('sq', 'Search coffee, roaster, grinder', 'Search brews')}</div><p class="fcn" id="mbn" role="status"></p><div id="bl"></div>`
       : `<div class="empty">${ICON.other.replace('viewBox', 'width="120" height="120" viewBox')}<h3>No brews yet</h3><p class="mut" style="margin:8px 0 16px">Log what you brewed: coffee, grinder, setting, grams and water. Rate it and get tips for the next cup.</p><a class="btn" href="#log">Log your first brew ›</a><p style="margin-top:14px"><a class="lnk" href="#suggestions">or follow a recipe ›</a></p></div>`
   }</div></section>`;
  if (!S.brews.length) return;
  const cnt = f => {
    const c = {};
    S.brews.forEach(b => {
      const v = f(b);
      if (v) c[v] = (c[v] || 0) + 1;
    });
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  };
  const groups = [
    { k: 'm', t: 'Method', opts: cnt(b => b.method).map(([k]) => [k, (METHODS[k] || METHODS.other).name]) },
    {
      k: 't',
      t: 'How it tasted',
      opts: [
        ['good', 'Just right'],
        ['off', 'Needs a tweak'],
        ['none', 'Not rated']
      ].filter(([v]) => S.brews.some(b => tasteOf(b) === v))
    },
    {
      k: 'r',
      t: 'Roaster',
      opts: cnt(b => b.roaster)
        .slice(0, 10)
        .map(([v]) => [v, v])
    },
    {
      k: 'd',
      t: 'When',
      one: true,
      opts: [
        ['7', 'Last 7 days'],
        ['30', 'Last 30 days'],
        ['90', 'Last 3 months']
      ]
    }
  ].filter(g => g.opts.length > 1 || g.k === 'd');
  const draw2 = () => {
    const q = mbWords(),
      rows = S.brews.filter(b => mbMatch(b, MB.st, q)),
      on = Object.values(MB.st).some(s => s.size) || q,
      C = MB.by !== 'date',
      bl = $('#bl');
    /* a search finds rows; a row still starts from its last brew */
    const has = C && new Set(rows.map(mineKey)),
      gs = C ? mineGroups(S.brews).filter(g => has.has(mineKey(g[0]))) : [],
      cs = cofGroups(gs),
      nm = cs.map(c => norm(cofName(c[0][0])));
    bl.className = C ? 'mcards' : 'list';
    bl.innerHTML = !rows.length
      ? '<p class="mut">No brews match.</p>'
      : C
        ? cs.map((c, i) => mineCard(c, nm.filter(x => x === nm[i]).length > 1)).join('')
        : byMonth(rows);
    bl.querySelectorAll('[data-again]').forEach(
      x => (x.onclick = () => brewAgain(S.brews.find(b => b.id === x.dataset.again)))
    );
    app
      .querySelectorAll('.mby button')
      .forEach(x => x.setAttribute('aria-pressed', x.dataset.by === (C ? 'coffee' : 'date')));
    const op = MB.open || !!on;
    $('#mbar').hidden = !op;
    $('#mfind').setAttribute('aria-expanded', op);
    $('#mfind').classList.toggle('on', op);
    const n = C ? cs.length : rows.length,
      w = C ? 'coffee' : 'brew';
    $('#mbn').innerHTML = on ? `<b>${n} ${w}${n === 1 ? '' : 's'}</b>` : '';
    filterBadge('sq', MB.st);
  };
  app.querySelectorAll('.mby button').forEach(
    x =>
      (x.onclick = () => {
        MB.by = x.dataset.by;
        try {
          localStorage.setItem('ss.mby', MB.by);
        } catch (e) {}
        track('mybrews_by', { by: MB.by });
        draw2();
      })
  );
  /* closing the search also clears it, so nothing stays hidden */
  $('#mfind').onclick = () => {
    const op = $('#mbar').hidden;
    MB.open = op;
    if (!op) {
      MB.q = '';
      MB.st = {};
      $('#sq').value = '';
    }
    draw2();
    if (op) $('#sq').focus();
  };
  $('#sq').value = MB.q;
  $('#sq').oninput = e => {
    MB.q = e.target.value;
    draw2();
  };
  $('#sq-f').onclick = () =>
    filterSheet(
      'Filter brews',
      groups,
      MB.st,
      cur => {
        const q = mbWords();
        return S.brews.filter(b => mbMatch(b, cur, q)).length;
      },
      cur => {
        MB.st = cur;
        draw2();
      }
    );
  draw2();
}
