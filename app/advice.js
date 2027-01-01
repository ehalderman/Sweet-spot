// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// The advice after tasting a filter brew

/* ---------- advice engine ---------- */
/* How it tasted, in words you tap (Erwin, 28 Dec; sliders before that). l runs from -2 to 2. Taste shows all five words, the others the middle three:
   their first and last word are only for brews saved with a slider. */
const SL_ = (window.SL_ = {
  flavor: {
    q: 'How did it taste?',
    l: ['Very sour', 'A bit sour', 'Just right', 'A bit bitter', 'Very bitter'],
    all: 1
  },
  strength: { q: 'How strong was it?', l: ['Very watery', 'Too weak', 'Just right', 'Too strong', 'Way too strong'] },
  finish: { q: 'How did it finish?', l: ['Thin, hollow', 'Hollow', 'Sweet, clean', 'Dry', 'Dry, astringent'] }
});
/* One change per brew, so you learn what helped (Erwin, 23 Dec). out[0] is that change, with a short reason in why;
   the next best change is kept as {then:1} and shown as "If that isn’t enough". next holds only the first change. */
const WHY = {
  sour: 'Sour often means too little was extracted.',
  bitter: 'Bitter often means too much was extracted.',
  thin: 'A thin finish often means too little was extracted.',
  dry: 'A dry finish often means too much was extracted.',
  weak: 'Watery often means too little coffee for the water.',
  strong: 'Too strong often means too much coffee for the water.',
  uneven: 'Sour and dry together often means the water ran through unevenly.',
  uneven2: 'Bitter and thin together often means the water ran through unevenly.'
};
/* sour and dry, or bitter and thin: part of the coffee gave too much and part too little. What evens that out depends on the brewer */
const EVEN = {
  aeropress: 'Stir until all the coffee is wet, and press slowly.',
  phin: 'Level the coffee before you put the press on top, and don’t push it down hard.',
  moka: 'Level the coffee in the basket without pressing it, and use lower heat.',
  oxo: 'Level the coffee before you start, and pump slowly.',
  cezve: 'Stir until there are no dry lumps left, and use lower heat.',
  ...Object.fromEntries(
    ['frenchpress', 'clever', 'switch', 'siphon', 'coldbrew'].map(k => [
      k,
      'Make sure all the coffee gets wet, and stir it well once.'
    ])
  )
};
/* Advice that remembers (0.34.0): earlier brews of the same coffee, on the same grinder and with about the same amounts, show which settings
   were already too sour, too bitter or just right. So the tip goes in between, or back to the good one, and never up and down between the same two. */
function triedBefore(b, k) {
  if (!b.coffee || !b.grinder) return [];
  const n = x => norm(b[x] || ''),
    now = b.ts || Date.now(),
    E = isEsp(b),
    own = x => (ownRec(x) ? x.rk : ''),
    near = (x, y, p) => !(x > 0 && y > 0) || Math.abs(x / y - 1) <= p,
    yl = x => (E ? espTarget(x) : +x.water),
    grd = x => String(x.grind || '') === String(b.grind || ''),
    dT = x => (+x.temp && +b.temp ? Math.abs(x.temp - b.temp) : 0);
  /* what may differ: by default the grind (and a little of the rest); 'same' nothing; 'dose' only the coffee; 'temp' only the temperature; 'far' the grind and the temperature */
  const fit = x =>
    k === 'same'
      ? grd(x) && +x.dose === +b.dose && yl(x) === yl(b) && !dT(x)
      : k === 'dose'
        ? grd(x) && near(yl(x), yl(b), 0.03) && near(+x.dose, +b.dose, 0.35) && dT(x) <= 3
        : (k !== 'temp' || grd(x)) &&
          near(+x.dose, +b.dose, E ? 0.03 : 0.15) &&
          (E || (near(x.water / x.dose, b.water / b.dose, 0.08) && (k === 'far' || k === 'temp' || dT(x) <= 3)));
  return S.brews
    .filter(
      x =>
        x.id !== b.id &&
        x.ts < now &&
        now - x.ts < 60 * 864e5 &&
        x.rated &&
        !x.easy &&
        !x.mtaste &&
        !x.cup &&
        x.method === b.method &&
        own(x) === own(b) &&
        ['coffee', 'roaster', 'grinder', 'mach', 'fmach'].every(k => norm(x[k] || '') === n(k)) &&
        fit(x)
    )
    .sort((p, q) => q.ts - p.ts);
}
/* one cup that is off says little when exactly this recipe was just right before, at least twice and also the last time: brew it once more first */
function proven(b, ok) {
  const L = triedBefore(b, 'same'),
    n = L.filter(ok).length;
  return n > 1 && ok(L[0])
    ? {
        out: [
          {
            k: 'Same again',
            x: 'Brew it the same way once more before you change anything.',
            why: `This was just right ${n} times. Brew it the same way once more before you change anything.`,
            lr: 1
          }
        ],
        same: true,
        good: false
      }
    : null;
}
/* L: {p: place on the scale, w: which way it had to go from there (-1, 1, or 0 = good), b: the brew}, newest first. from/d: where you are and which way to go.
   Per place the newest brew counts, unless it was good there at least twice and half of the time.
   Gives {to, good}, {to, over}, {to, still} or {to, edge} (back to the last place before it went too far); {stop, over} when you are there already; null when earlier brews say nothing. */
function learnFrom(L, from, d, step) {
  const m = new Map();
  L.forEach(x => (m.has(x.p) ? m.get(x.p).push(x) : m.set(x.p, [x])));
  const ahead = [...m.values()]
      .map(l => {
        const g = l.filter(x => !x.w);
        return g.length > 1 && g.length * 2 >= l.length ? g[0] : l[0];
      })
      .filter(x => (x.p - from) * d > 0)
      .sort((a, b) => (a.p - b.p) * d),
    k = ahead.findIndex(x => x.w !== d);
  const x = ahead[k],
    still = (k < 0 ? ahead : ahead.slice(0, k)).at(-1),
    a = still ? still.p : from;
  if (x && !x.w) return { to: x.p, good: x.b };
  if (x) {
    const gap = Math.abs(x.p - a);
    return gap > 1
      ? { to: a + d * Math.floor(gap / 2), over: x.b, a, at: x.p }
      : still
        ? { to: a, edge: 1, over: x.b, a, at: x.p }
        : { stop: 1, over: x.b, a, at: x.p };
  }
  return still ? { to: a + d * step, still: still.b, a } : null;
}
/* the same in words; say: a place, A: how it tastes on this side, B: on the other side */
const learnSay = (L, say, A, B, stop) =>
  L.good
    ? `At ${say(L.to)} it was just right on ${fmtShort(L.good.ts)}.`
    : L.still
      ? `At ${say(L.a)} it was still ${A} on ${fmtShort(L.still.ts)}, so go a step further.`
      : `It was ${A} at ${say(L.a)} and ${B} at ${say(L.at)}, so ${L.stop ? stop : L.edge ? `go back to ${say(L.a)} first` : 'try in between'}.`;
function advise(b, t) {
  if (b.method === 'espresso') return espAdvise(b, t);
  const m = METHODS[b.method] || METHODS.other,
    g = grinderBy(b.grinder);
  const s = +t.strength || 0,
    f = +t.flavor || 0,
    a = +t.finish || 0;
  const next = {
    dose: +b.dose || 0,
    water: +b.water || 0,
    temp: b.temp === '' || b.temp == null ? null : +b.temp,
    grind: b.grind || ''
  };
  const e = tasteE(t);
  if (!s && !f && !a) {
    return {
      out: [{ k: 'Keep it', x: 'That sounds like a great cup. Brew it the same way next time.' }],
      next,
      good: true
    };
  }
  {
    const p = proven(b, y => tTag(y) === 'good');
    if (p) return { ...p, next };
  }
  const F = b.method === 'moccamaster' ? fmX(fmOf(b)) : null;
  const c = [];
  /* possible changes, best first: k and x to show, set = what it changes in next */ let lw = '',
    shut = false; /* lw: what earlier brews say about the grind; shut: no setting left to try */
  const dir = e <= -0.9 ? 'finer' : e >= 0.9 ? 'coarser' : null,
    tw = f < 0 ? WHY.sour : f > 0 ? WHY.bitter : a < 0 ? WHY.thin : WHY.dry;
  // channeling / uneven
  if ((f <= -1 && a >= 1) || (f >= 1 && a <= -1)) {
    const w = f < 0 ? WHY.uneven : WHY.uneven2;
    c.push({
      k: 'Technique',
      x: F
        ? F.level || 'Shake the basket level before you start, and stir gently once after the first water.'
        : EVEN[b.method] || 'Pour more gently and swirl to level the bed.',
      why: EVEN[b.method] ? w.replace('the water ran through unevenly', 'the coffee and water mixed unevenly') : w,
      set: {}
    });
  }
  // grind
  if (dir) {
    const n = Math.abs(e) >= 1.8 ? 2 : 1;
    let x = `Grind ${dir}${n > 1 ? ' by a clear step' : ' by a little'}.`,
      to = '',
      end = false;
    const sc = g ? scaleOf(g) : null,
      pi = sc ? sc.find(b.grind) : -1,
      cur = parseFloat(String(b.grind).replace(',', '.'));
    if (sc && pi >= 0) {
      const d = dir === 'finer' ? -1 : 1,
        st = Math.max(1, g.step || 1) * n,
        /* sour with hotter water, or bitter with cooler water, counts at any temperature */ tOk = (y, w) => {
          const x = +y.temp && +b.temp ? y.temp - b.temp : 0;
          return Math.abs(x) <= 3 || x * w < 0;
        },
        L = learnFrom(
          triedBefore(b, 'far')
            .map(y => {
              const u = tasteE(y.taste);
              return { p: sc.find(y.grind), w: u <= -0.9 ? -1 : u >= 0.9 ? 1 : tTag(y) === 'good' ? 0 : null, b: y };
            })
            .filter(y => y.p >= 0 && y.w != null && tOk(y.b, y.w)),
          pi,
          d,
          st
        ),
        np = clamp(L?.to ?? pi + d * st, 0, sc.pos.length - 1);
      if (L) {
        const W = t => (+t?.flavor ? (t.flavor < 0 ? 'sour' : 'bitter') : +t?.finish < 0 ? 'thin' : 'dry'),
          A = W(L.still ? L.still.taste : t),
          B = L.over ? W(L.over.taste) : '';
        lw = learnSay(L, sc.say, A, B, 'the best grind is around there. Change something else');
      }
      if (L?.stop) shut = true;
      end = np === pi || shut;
      to = sc.pos[np].l;
      x = `Grind ${dir}: try ${sc.say(np)} instead of ${sc.say(pi)}.`;
    } else if (g && g.step > 0 && !isNaN(cur) && /^[\d.,\s]+$/.test(String(b.grind))) {
      const nv = r1(cur + g.step * n * (dir === 'finer' ? -1 : 1));
      to = String(nv);
      x = `Grind ${dir}: try ${nv}${g.unit ? ' ' + g.unit : ''} instead of ${cur}.`;
    } else if (g) x = `Grind ${dir}: a small ${g.id === 'nunc' ? 'step' : 'turn of the dial'} on your ${g.name}.`;
    if (!end) c.push({ k: 'Grind', x, why: lw || tw, lr: !!lw, set: to ? { grind: to } : {} });
  }
  // temperature
  const wac = isWac(b),
    R = wac ? null : ROAST[b.roast],
    lo = R ? R.t[0] : wac ? 70 : 88,
    hi = R ? R.t[1] : 100;
  if (m.temp != null && next.temp != null && !isNaN(next.temp)) {
    let nt = null,
      why = tw,
      lr = false;
    if (f <= -1 && next.temp < hi) nt = Math.min(hi, Math.max(lo, next.temp + (f <= -2 ? 4 : 2)));
    else if (f >= 1 && next.temp > lo) nt = Math.max(lo, Math.min(hi, next.temp - (f >= 2 ? 4 : 2)));
    else if (R && (next.temp < lo || next.temp > hi)) {
      nt = next.temp < lo ? lo : hi;
      why = `${R.n} roasts often taste best at ${lo} to ${hi} °C.`;
    }
    if (nt != null && nt !== next.temp && f) {
      const L = learnFrom(
        triedBefore(b, 'temp')
          .filter(y => +y.temp)
          .map(y => {
            const u = tasteE(y.taste);
            return { p: +y.temp, w: u <= -0.9 ? 1 : u >= 0.9 ? -1 : tTag(y) === 'good' ? 0 : null, b: y };
          })
          .filter(y => y.w != null),
        next.temp,
        f < 0 ? 1 : -1,
        2
      );
      if (L) {
        why = learnSay(
          L,
          x => x + ' °C',
          f < 0 ? 'sour' : 'bitter',
          f < 0 ? 'bitter' : 'sour',
          'leave the temperature'
        );
        lr = true;
        nt = L.stop ? null : clamp(L.to, lo, hi);
        if (L.stop && !lw) {
          shut = true;
          lw = why.replace('leave the temperature', 'the temperature is right. Change something else');
        }
      }
    }
    if (nt != null && nt !== next.temp)
      c.push({
        lr,
        k: 'Temperature',
        x: `Use ${nt > next.temp ? 'hotter' : 'slightly cooler'} water: ${nt} °C instead of ${next.temp} °C.`,
        s: `water of ${nt} °C.`,
        why,
        set: { temp: nt }
      });
  }
  // strength via ratio
  if (s && b.method === 'moka') {
    /* a moka basket is always full, so its dose stays the same */
    const d = {
      k: 'Technique',
      x:
        s < 0
          ? 'Fill the basket to the top, without pressing.' + (dir ? '' : ' Already full? Grind a little finer.')
          : 'Add a little hot water to your cup.',
      why: s < 0 ? WHY.weak : 'A moka pot makes strong coffee, and the basket should stay full.',
      set: {}
    };
    if (!dir || s < 0 !== (dir === 'finer')) c.unshift(d);
    else c.push(d);
  } else if (s !== 0 && next.dose && next.water) {
    const pct = s < 0 ? (s <= -2 ? 0.12 : 0.06) : -(s >= 2 ? 0.12 : 0.06),
      gr = x => x / 2 + ' g',
      L = learnFrom(
        triedBefore(b, 'dose')
          .map(y => ({
            p: Math.round(y.dose * 2),
            w: -Math.sign(+y.taste?.strength || 0) || (tTag(y) === 'good' ? 0 : null),
            b: y
          }))
          .filter(y => y.w != null),
        Math.round(next.dose * 2),
        s < 0 ? 1 : -1,
        2
      ),
      nd = L?.stop ? next.dose : L ? L.to / 2 : r5(next.dose * (1 + pct)),
      why = L
        ? learnSay(L, gr, s < 0 ? 'weak' : 'strong', s < 0 ? 'strong' : 'weak', 'change the water a little instead')
        : s < 0
          ? WHY.weak
          : WHY.strong;
    /* half a gram apart already: a little water does the rest */
    const nw = L?.stop ? Math.max(5, Math.round((next.water * (s < 0 ? 0.98 : 1.02)) / 5) * 5) || next.water : 0,
      nw2 = nw === next.water ? next.water + (s < 0 ? -5 : 5) : nw,
      u = WU(b.method);
    const d = L?.stop
      ? {
          k: s < 0 ? 'Less water' : 'More water',
          x: `Use ${nw2} ${u} of water instead of ${next.water} ${u}.`,
          why,
          lr: true,
          set: { water: nw2 }
        }
      : {
          k: s < 0 ? 'More coffee' : 'Less coffee',
          x: `Use ${nd} g of coffee instead of ${next.dose} g.`,
          s: `${nd} g of coffee.`,
          why,
          lr: !!L,
          set: { dose: nd }
        };
    // finer also makes a stronger cup and coarser a weaker one, so the grind goes first when that fits both.
    // Sour and strong, or bitter and weak: the grind makes one of the two worse, and the amount of coffee helps both
    const both = (s < 0 && dir === 'finer') || (s > 0 && dir === 'coarser'),
      opp = (s > 0 && dir === 'finer') || (s < 0 && dir === 'coarser');
    if (nd !== next.dose || L?.stop) {
      if (opp || (Math.abs(s) > Math.abs(e) && !both)) c.unshift(d);
      else c.push(d);
    }
  }
  if (dir && b.cold)
    c.push({
      k: 'Time',
      x:
        b.method === 'frenchpress'
          ? dir === 'finer'
            ? 'Leave it in the fridge a few hours longer.'
            : 'Take it out of the fridge a few hours sooner.'
          : dir === 'finer'
            ? 'Stir 20 seconds longer.'
            : 'Stir 20 seconds less.',
      why: tw,
      set: {}
    });
  else if (
    dir &&
    (['aeropress', 'frenchpress', 'clever'].includes(b.method) || (b.method === 'switch' && b.rk !== 'switchhy'))
  )
    c.push({
      k: 'Time',
      x: dir === 'finer' ? 'Steep 30 to 60 seconds longer.' : 'Steep 30 seconds less.',
      why: tw,
      set: {}
    });
  else if (dir === 'coarser' && b.method === 'moka')
    c.push({ k: 'Time', x: 'Use lower heat, and take it off as soon as it sputters.', why: tw, set: {} });
  if (F && dir && F.tip[dir]) c.push({ k: 'Machine', x: F.tip[dir], why: tw, set: {} });
  /* the grind is as good as it gets: more water takes more out of the coffee, less water takes less */
  if (shut && !c.some(o => Object.keys(o.set).length) && next.water) {
    const nw = Math.round((next.water * (dir === 'finer' ? 1.06 : 0.94)) / 5) * 5;
    c.unshift({
      k: dir === 'finer' ? 'More water' : 'Less water',
      x: `Use ${nw} ${WU(b.method)} of water instead of ${next.water} ${WU(b.method)}.`,
      why: lw,
      set: { water: nw }
    });
  }
  if (shut && c[0] && !c[0].lr && !('dose' in c[0].set)) {
    c[0].why = lw;
    c[0].lr = true;
  }
  if (!c.length)
    return {
      out: [
        {
          k: 'Small tweak',
          x:
            e < 0 ? 'Grind a touch finer.' : e > 0 ? 'Grind a touch coarser.' : 'Nearly there. Change one small thing.',
          why: tw
        }
      ],
      next,
      good: false
    };
  Object.assign(next, c[0].set);
  const d2 = c.find(o => o.k !== c[0].k);
  return {
    out: [
      { k: c[0].k, x: c[0].x, why: c[0].why, ...(c[0].lr ? { lr: 1 } : {}) },
      ...(d2 ? [{ k: d2.k, x: d2.s || d2.x, then: 1 }] : [])
    ],
    next,
    good: false
  };
}
