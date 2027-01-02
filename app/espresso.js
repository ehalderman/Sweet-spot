// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Espresso: advice, machines that brew by the cup, the three steps, dialling in

/* ---------- espresso (Erwin, 19 Dec): dose in, yield out, shot time; dial in shot by shot, over days if you like ---------- */
const ESL = {
  flavor: { q: 'How did it taste?', l: SL_.flavor.l, all: 1 },
  strength: { q: 'How did it feel?', l: ['Watery', 'Thin', 'Just right', 'Heavy', 'Thick, muddy'] }
};
/* the finish counts less than the taste, unless it is the only sign */
const tasteE = t => (+t?.flavor || 0) + (+t?.finish || 0) * (+t?.flavor ? 0.6 : 1);
const slFor = m => (m === 'espresso' ? ESL : SL_);
const isEsp = b => b && b.method === 'espresso';
const espTarget = b => +b.target || +b.water || 0;
/* the shot time to aim for; a machine with its own time moves the ristretto and lungo along */
const machWin = (X, r) => {
  const w = r && r.tmin ? [r.tmin, r.tmax] : [25, 30];
  return X?.time ? [X.time[0] + w[0] - 25, X.time[1] + w[1] - 30] : w;
};
const espWin = b => machWin(machX(b.mach), RECIPES[b.rk]);
const espCan = g => !!(g && (g.espOk || (g.start && g.start.espresso)));
const ESPTEMP = roast => ({ light: 94, omni: 93, medium: 93, espresso: 92, dark: 90 })[roast] || 93;
function espAdvise(b, t) {
  const f = +t.flavor || 0,
    s = +t.strength || 0,
    g = grinderBy(b.grinder),
    sh = +b.shot || 0,
    [lo, hi] = espWin(b),
    tg = espTarget(b),
    out = [];
  if (b.cup) return cupAdvise(b, t);
  const next = {
    dose: +b.dose || 0,
    water: tg,
    grind: b.grind || '',
    temp: b.temp === '' || b.temp == null ? null : +b.temp
  };
  const grind = (dir, why) => {
    let x = `Grind ${dir}${why}.`;
    const sc = g ? scaleOf(g) : null,
      pi = sc ? sc.find(b.grind) : -1;
    /* only a shot that ran fast or slow says something about the grind; when no setting is left, half a gram of coffee does the rest */
    const d = dir === 'finer' ? -1 : 1,
      L =
        sc && pi >= 0 && why && (fast || slow)
          ? learnFrom(
              before
                .map(y => ({
                  p: sc.find(y.grind),
                  w: y.sweet ? 0 : +y.shot ? (+y.shot < lo ? -1 : +y.shot > hi ? 1 : null) : null,
                  b: y
                }))
                .filter(y => y.p >= 0 && y.w != null),
              pi,
              d,
              Math.max(1, g.step || 1)
            )
          : null;
    if (L) {
      const A = d < 0 ? 'fast' : 'slow',
        B = d < 0 ? 'slow' : 'fast';
      lw = L.good
        ? `At ${sc.say(L.to)} it was dialled in on ${fmtShort(L.good.ts)}.`
        : L.over
          ? `It ran ${A} at ${sc.say(L.a)} and ${B} at ${sc.say(L.at)}, so ${L.stop ? 'change the dose a little instead' : L.edge ? `go back to ${sc.say(L.a)} first` : 'try in between'}.`
          : `At ${sc.say(L.a)} it still ran ${A}, so go a step further.`;
      if (L.stop) {
        next.dose = r1(next.dose - d * 0.5);
        out.push({
          k: d < 0 ? 'More coffee' : 'Less coffee',
          x: `Keep the grind. Use ${next.dose} g of coffee instead of ${r1(+b.dose)} g.`
        });
        return;
      }
    }
    if (sc && pi >= 0) {
      const np = clamp(L?.to ?? pi + d * Math.max(1, g.step || 1), 0, sc.pos.length - 1);
      next.grind = sc.pos[np].l;
      x =
        np === pi
          ? dir === 'finer' && g.built
            ? g.inner
              ? 'You’re at the finest setting. Set the inner burr one step finer (inside the bean hopper, see your manual), or try fresher beans.'
              : 'You’re at the finest setting. Try fresher beans.'
            : `You are at the ${dir === 'finer' ? 'finest' : 'coarsest'} end of the dial, so change the dose instead.`
          : `Grind ${dir}${why}: try ${sc.say(np)} instead of ${sc.say(pi)}.`;
    } else if (g) x = `Grind ${dir}${why}: a small ${g.id === 'nunc' ? 'step' : 'turn of the dial'} on your ${g.name}.`;
    out.push({ k: 'Grind', x });
  };
  const fast = sh && sh < lo,
    slow = sh && sh > hi,
    tx = sh ? ` (${sh} s)` : '',
    before = triedBefore(b);
  let lw = '';
  if ((f || s) && !fast && !slow) {
    const p = proven(b, y => y.sweet);
    if (p) return { ...p, next };
  }
  if (!f && !s) {
    if (fast || slow)
      out.push({
        k: 'Keep it',
        x: `It ran ${fast ? 'fast' : 'slow'}${tx}, but taste wins. Pull it the same way next time.`
      });
    else out.push({ k: 'Keep it', x: 'You’re dialled in. Pull it the same way next time.' });
    return { out, next, good: true };
  }
  /* a yield that was already too bitter (or too sour) at this grind: stop in between */
  const mid = (ny, up) => {
    const x = before
      .filter(
        y =>
          String(y.grind) === String(b.grind) &&
          (espTarget(y) - tg) * up > 1 &&
          (y.sweet || (+y.taste?.flavor || 0) * up > 0)
      )
      .sort((p, q) => (espTarget(p) - espTarget(q)) * up)[0];
    if (!x || (espTarget(x) - ny) * up > 0) return ny;
    const y = espTarget(x);
    lw = x.sweet
      ? `At ${y} g it was dialled in on ${fmtShort(x.ts)}.`
      : `It was ${up > 0 ? 'sour' : 'bitter'} at ${tg} g and ${up > 0 ? 'bitter' : 'sour'} at ${y} g, so stop in between.`;
    return x.sweet ? y : Math.round((tg + y) / 2);
  };
  /* thin or heavy: a little less or more in the cup, and in between when both were tried at this grind */
  const body = d => {
    const w0 = next.water,
      L = f
        ? null
        : learnFrom(
            before
              .filter(y => String(y.grind) === String(b.grind))
              .map(y => ({
                p: Math.round(espTarget(y)),
                w: y.sweet ? 0 : +y.taste?.flavor ? null : Math.sign(+y.taste?.strength || 0) || null,
                b: y
              }))
              .filter(y => y.w != null),
            Math.round(w0),
            d,
            Math.max(1, Math.round(w0 * 0.1))
          );
    if (L)
      lw = learnSay(
        L,
        x => x + ' g',
        d < 0 ? 'thin' : 'heavy',
        d < 0 ? 'heavy' : 'thin',
        'change the grind a little instead'
      );
    if (L?.stop) {
      grind(d < 0 ? 'finer' : 'coarser', d < 0 ? ' for a fuller shot' : ' for a lighter shot');
      return;
    }
    const ny = L ? L.to : Math.round(w0 * (d < 0 ? 0.9 : 1.1));
    out.push(
      d < 0
        ? { k: 'More body', x: `Stop a little sooner, at ${ny} g, for a thicker shot.` }
        : { k: 'Lighter', x: `Let it run a little longer, to ${ny} g, for a lighter shot.` }
    );
    next.water = ny;
  };
  const odd =
    (f < 0 && slow) ||
    (f > 0 && fast); /* slow but sour, or fast but bitter: the water found a channel, so even out the coffee first */
  if (odd) {
    out.push(
      { k: 'Technique', x: 'Break up the clumps, level the coffee and tamp flat.' },
      {
        k: 'Grind',
        x: slow ? 'Grind a little coarser, to bring the time down.' : 'Grind a little finer, to slow the shot down.',
        then: 1
      }
    );
  } else if (f < 0) {
    if (fast || (!sh && s <= 0)) grind('finer', fast ? `: it ran fast${tx}` : '');
    else {
      const ny = mid(Math.round(tg * (f <= -2 ? 1.15 : 1.1)), 1);
      next.water = ny;
      out.push({
        k: 'Longer shot',
        x: sh
          ? `The time${tx} is fine, so let it run longer: stop at ${ny} g instead of ${tg} g.`
          : `Let it run longer: stop at ${ny} g instead of ${tg} g.`
      });
    }
  } else if (f > 0) {
    if (slow || (!sh && s >= 0)) grind('coarser', slow ? `: it ran slow${tx}` : '');
    else {
      const ny = mid(Math.round(tg * (f >= 2 ? 0.85 : 0.9)), -1);
      next.water = ny;
      out.push({
        k: 'Shorter shot',
        x: sh
          ? `The time${tx} is fine, so stop sooner: at ${ny} g instead of ${tg} g.`
          : `Stop sooner: at ${ny} g instead of ${tg} g.`
      });
    }
  }
  // Taste and body asking for opposite yields (bitter + heavy, sour + thin): one grind change fixes both, keep the yield.
  const yk = out.find(o => o.k === 'Longer shot' || o.k === 'Shorter shot');
  if (yk && ((s < 0 && yk.k === 'Longer shot') || (s > 0 && yk.k === 'Shorter shot'))) {
    out.splice(out.indexOf(yk), 1);
    next.water = tg;
    lw = '';
    grind(f < 0 ? 'finer' : 'coarser', f < 0 ? ' for a sweeter, fuller shot' : ' for a smoother, lighter shot');
  } else if (odd) {
  } else if (!f && ((s < 0 && fast) || (s > 0 && slow)))
    grind(fast ? 'finer' : 'coarser', `: it ran ${fast ? 'fast' : 'slow'}${tx}`);
  else if (s < 0 && !out.some(o => o.k === 'Shorter shot')) body(-1);
  else if (s > 0 && !out.some(o => o.k === 'Longer shot')) body(1);
  // one change per shot: when both the grind and the yield would move, the yield waits
  {
    const y = out.find(o => o.k === 'More body' || o.k === 'Lighter');
    if (y && out[0] !== y) {
      y.then = 1;
      if (out[0].k === 'Grind' || / coffee$/.test(out[0].k)) next.water = tg;
    }
  }
  if (f && !out.some(o => o.then)) {
    const x = tempTip(machX(b.mach || myMach()), b.roast, f < 0);
    if (x) out.push({ k: 'Temperature', x, then: 1 });
  }
  if (out[0] && lw) {
    out[0].why = lw;
    out[0].lr = 1;
  } else if (out[0])
    out[0].why = odd
      ? `${slow ? 'Slow but sour' : 'Fast but bitter'} often means the water found a channel through the coffee.`
      : f < 0
        ? WHY.sour
        : f > 0
          ? WHY.bitter
          : s < 0 && fast
            ? 'A shot that runs fast often tastes thin.'
            : s > 0 && slow
              ? 'A shot that runs slow often tastes heavy.'
              : s < 0
                ? 'A thin shot often has too much water for the coffee.'
                : 'A heavy shot often has too little water for the coffee.';
  const act = +b.water;
  if (tg && act && Math.abs(act - tg) >= 3)
    out.push({ k: 'Weigh it', x: `You got ${act} g out. Stop the shot when the scale reads ${next.water} g.` });
  return { out, next, good: false };
}
/* a bean-to-cup machine with a fixed grind (Philips Baristina; Erwin, 27 Dec): boost, amount and roast are all you can change. Boost and new beans: Philips' manual; light beans taste thin: Seattle Coffee Gear; the rest is general coffee advice */
function cupFix(b, t) {
  const f = +t.flavor || 0,
    s = +t.strength || 0,
    C = cupS(b.mach),
    ml = +b.water || 40,
    str = clamp(+b.str || 0, 0, 1),
    [lo, hi] = cupRg(C, b.rk, ml),
    next = { water: ml, str, grind: b.grind || '' },
    c = [],
    light = ['light', 'omni'].includes(b.roast);
  const boost = on => {
    if (!!str !== on)
      c.push(
        on
          ? {
              k: 'Stronger',
              x: 'Press Intensity boost after you choose your drink. The machine then grinds more coffee.',
              set: { str: 1 }
            }
          : { k: 'Milder', x: 'Leave Intensity boost off.', set: { str: 0 } }
      );
  };
  const cup = up => {
    const w = clamp(Math.round((ml * (up ? 1.15 : 0.85)) / 5) * 5, lo, hi);
    if (up ? w > ml : w < ml)
      c.push({
        k: up ? 'More in the cup' : 'Less in the cup',
        x: `Set the amount to ${w} ml instead of ${ml} ml.`,
        set: { water: w }
      });
  };
  const roast = x => c.push({ k: 'Other beans', x, set: {} });
  if (f < 0) {
    if (s > 0) cup(true);
    else if (light || !ROAST[b.roast]) roast('Try a medium roast. Light beans can taste sour here.');
  }
  if (f > 0) {
    if (s < 0) cup(false);
    else {
      boost(false);
      if (!light) roast('Try a lighter roast.');
    }
  }
  if (s < 0) {
    boost(true);
    cup(false);
  } else if (s > 0) {
    boost(false);
    cup(true);
  } else if (f) cup(f < 0);
  if (!c.length) roast('Try fresher beans, or another roast. Your machine is at the end of its settings.');
  Object.assign(next, c[0].set);
  const out = c
    .filter((x, i) => c.findIndex(y => y.k === x.k) === i)
    .slice(0, 2)
    .map(({ k, x }, i) => (i ? { k, x, then: 1 } : { k, x }));
  out[0].why =
    f < 0
      ? WHY.sour
      : f > 0
        ? WHY.bitter
        : s < 0
          ? 'A thin cup often has too much water for the coffee.'
          : 'A heavy cup often has too little water for the coffee.';
  return { out, next, good: false };
}
/* nunc. in Dynamic: it adjusts with every shot (nunc's own site: a new coffee may need a few), so brew again first, then another drink, then Manual */
function autoAdvise(b, t) {
  const f = +t.flavor || 0,
    s = +t.strength || 0,
    str = clamp(+b.str || 0, 0, 2),
    next = { water: '', str, grind: '' },
    ts = b.ts || Date.now();
  const L = shotsOf(b)
      .filter(x => x.id !== b.id && x.ts < ts && ts - x.ts < 60 * 864e5 && x.rated)
      .reverse(),
    man = `Switch to Manual${f ? ` and grind a little ${f < 0 ? 'finer' : 'coarser'}` : ` and use a little ${s < 0 ? 'more' : 'less'} coffee`}.`;
  const why =
    f < 0
      ? WHY.sour
      : f > 0
        ? WHY.bitter
        : s < 0
          ? 'A thin shot often has too much water for the coffee.'
          : 'A heavy shot often has too little water for the coffee.';
  /* sour or strong: more water; bitter or weak: less. Sour and weak, or bitter and strong: only the grind helps both */
  const up = (f < 0 && s >= 0) || (!f && s > 0),
    both = f && s && f < 0 === s < 0,
    k = both ? -1 : str + (up ? 1 : -1),
    d = cupS(b.mach).s[k],
    drink =
      d &&
      `Make ${k === 1 ? 'an' : 'a'} ${d.toLowerCase()} instead of ${str === 1 ? 'an' : 'a'} ${cupS(b.mach).s[str].toLowerCase()}.`;
  if (!L.length || L[0].sweet)
    return {
      out: [
        {
          k: 'Same again',
          x: 'Brew it the same way once more.',
          why: 'Your nunc. adjusts itself with every shot, and a new coffee can take a few.'
        },
        { k: 'Then', x: drink || man, then: 1 }
      ],
      next,
      same: true,
      good: false
    };
  if (drink) {
    next.str = k;
    return {
      out: [
        { k: up ? 'Longer drink' : 'Shorter drink', x: drink, why },
        { k: 'Manual', x: man, then: 1 }
      ],
      next,
      good: false
    };
  }
  return { out: [{ k: 'Manual', x: man, why }], next, good: false };
}
/* bean-to-cup: grind first when it is sour or bitter, strength when it is thin or heavy; one change per cup */
function cupAdvise(b, t) {
  const f = +t.flavor || 0,
    s = +t.strength || 0,
    X = machX(b.mach),
    C = cupS(b.mach),
    n = C.s.length,
    ml = +b.water || 40,
    str = clamp(+b.str || 0, 0, n - 1),
    g = grinderBy(b.grinder),
    sc = g ? scaleOf(g) : null,
    pi = sc ? sc.find(b.grind) : -1;
  const next = { water: ml, str, grind: b.grind || '' },
    c = [],
    r5 = x => Math.max(15, Math.round(x / 5) * 5);
  if (!f && !s)
    return { out: [{ k: 'Keep it', x: 'You’re dialled in. Make it the same way next time.' }], next, good: true };
  if (C.auto) return autoAdvise(b, t);
  if (C.fix) return cupFix(b, t);
  const grind = dir => {
    const fin = dir === 'finer',
      np = pi < 0 ? -1 : pi + (fin ? -1 : 1);
    if (pi >= 0 && !sc.pos[np]) return;
    c.push({
      k: 'Grind',
      x: `Grind one step ${dir}${np >= 0 ? `: ${sc.say(np)} instead of ${sc.say(pi)}` : ''}.${C.run ? ' Turn the knob only while it grinds.' : ''}${C.after ? ` You taste the difference after ${C.after}.` : ''}`,
      set: np >= 0 ? { grind: sc.pos[np].l } : {}
    });
  };
  const strong = up => {
    const k = str + (up ? 1 : -1);
    if (C.s[k])
      c.push({
        k: up ? 'Stronger' : 'Milder',
        x: `Set the strength to ${C.s[k].toLowerCase()} instead of ${C.s[str].toLowerCase()}.`,
        set: { str: k }
      });
  };
  const cup = up => {
    const w = r5(ml * (up ? 1.15 : 0.85));
    if (w !== ml)
      c.push({
        k: up ? 'More in the cup' : 'Less in the cup',
        x: `Set the amount to ${w} ml instead of ${ml} ml.`,
        set: { water: w }
      });
  };
  if (f < 0 && s > 0) cup(true);
  else if (f > 0 && s < 0) cup(false);
  if (f) grind(f < 0 ? 'finer' : 'coarser');
  if (f) {
    const x = tempTip(X, b.roast, f < 0);
    if (x) c.push({ k: 'Temperature', x, set: {} });
  }
  if (s) {
    strong(s < 0);
    cup(s > 0);
  }
  if (!c.length)
    c.push({
      k: 'Try fresher beans',
      x: 'Your machine is at the end of its settings. Fresher beans, or another roast, will change more.',
      set: {}
    });
  Object.assign(next, c[0].set);
  const out = c
    .filter((x, i) => c.findIndex(y => y.k === x.k) === i)
    .slice(0, 2)
    .map(({ k, x }, i) => (i ? { k, x, then: 1 } : { k, x }));
  out[0].why =
    f < 0
      ? WHY.sour
      : f > 0
        ? WHY.bitter
        : s < 0
          ? 'A thin cup often has too much water for the coffee.'
          : 'A heavy cup often has too little water for the coffee.';
  return { out, next, good: false };
}
/* the rows of the Next time box for a bean-to-cup brew */
const cupRows = (b, n) => {
  const C = cupS(b.mach),
    l = i => C.s[+i || 0],
    g = n.grind || b.grind;
  return C.auto
    ? [{ l: 'Drink', was: l(b.str), now: l(n.str) }]
    : [
        { l: 'Strength', was: l(b.str), now: l(n.str) },
        { l: 'In the cup', was: Math.round(b.water) + ' ml', now: Math.round(n.water) + ' ml' },
        ...(g ? [{ l: 'Grind', was: b.grind || '', now: g }] : [])
      ];
};
/* a tip without a number of its own ("one step finer", a temperature position) still gets a line in the box */
const cupBox = (b, a, title = 'Next time') => {
  const n = a.next,
    o = a.out[0],
    rows = cupRows(b, n);
  if (!rows.some(r => String(r.was) !== String(r.now)))
    rows.push({
      l: o.k === 'Grind' ? 'Grind' : 'Do this',
      was: '',
      now: o.k === 'Grind' ? (/finer/.test(o.x) ? 'one step finer' : 'one step coarser') : o.x
    });
  return (
    nextHTML(
      rows.filter((r, i) => !(r.l === 'Grind' && rows.findIndex(x => x.l === 'Grind' && x !== r) > i)),
      '',
      title,
      whyHTML(a.out)
    ) + (o.k === 'Grind' ? `<div class="adv tips"><div><b>Grind</b><span>${esc(o.x)}</span></div></div>` : '')
  );
};
const shotsOf = b =>
  S.brews
    .filter(
      x =>
        isEsp(x) &&
        !x.cup === !b.cup &&
        norm(x.coffee || '') === norm(b.coffee || '') &&
        norm(x.roaster || '') === norm(b.roaster || '') &&
        norm(x.grinder || '') === norm(b.grinder || '')
    )
    .sort((a, c) => a.ts - c.ts);
const ESPIC = `<svg viewBox="0 0 200 240"><g transform="translate(0,22)"><rect x="26" y="18" width="148" height="60" rx="14" fill="${DG}"/><circle cx="146" cy="48" r="12" fill="#fff"/><rect x="44" y="40" width="44" height="12" rx="6" fill="${DO}"/><rect x="78" y="76" width="44" height="14" rx="4" fill="${DGD}"/><path d="M72 88 h56 v8 q0 12 -12 12 h-32 q-12 0 -12 -12z" fill="${DDK}"/><rect x="124" y="91" width="62" height="10" rx="5" fill="${DDK}"/><rect x="92" y="108" width="5" height="30" rx="2.5" fill="${DC}"/><rect x="103" y="108" width="5" height="30" rx="2.5" fill="${DC}"/><path d="M130 146 q16 0 16 10 t-16 10" fill="none" stroke="${DO}" stroke-width="10" stroke-linecap="round"/><path d="M68 134 h64 v26 q0 18 -18 18 h-28 q-18 0 -18 -18z" fill="${DO}"/><rect x="26" y="182" width="148" height="10" rx="5" fill="${DG}"/></g></svg>`;
const espSVG = () => `<svg viewBox="0 0 200 240" aria-hidden="true"><g transform="translate(0,22)">
<rect x="26" y="18" width="148" height="60" rx="14" fill="${DG}"/>
<circle cx="146" cy="48" r="12" fill="#fff"/><path d="M146 48 l7 -6" stroke="${DO}" stroke-width="4" stroke-linecap="round"/>
<rect x="44" y="40" width="44" height="12" rx="6" fill="${DO}"/>
<rect x="78" y="76" width="44" height="14" rx="4" fill="${DGD}"/>
<path d="M72 88 h56 v8 q0 12 -12 12 h-32 q-12 0 -12 -12z" fill="${DDK}"/>
<rect x="124" y="91" width="62" height="10" rx="5" fill="${DDK}"/>
<g id="es-st" opacity="0"><rect x="92" y="108" width="5" height="30" rx="2.5" fill="${DC}"/><rect x="103" y="108" width="5" height="30" rx="2.5" fill="${DC}"/></g>
<path d="M130 146 q16 0 16 10 t-16 10" fill="none" stroke="${DO}" stroke-width="8" stroke-linecap="round"/>
<path d="M68 134 h64 v26 q0 18 -18 18 h-28 q-18 0 -18 -18z" fill="${DO}"/>
<clipPath id="es-cp"><path d="M74 140 h52 v20 q0 12 -12 12 h-28 q-12 0 -12 -12z"/></clipPath>
<g clip-path="url(#es-cp)"><rect id="es-lq" x="70" y="172" width="60" height="0" fill="${DC}"/><rect id="es-cr" x="70" y="172" width="60" height="0" fill="#d8a15c"/></g>
<rect x="26" y="182" width="148" height="10" rx="5" fill="${DG}"/></g></svg>`;
function espFill(box, p, on) {
  const h = Math.max(0, Math.min(1, p)) * 30;
  const lq = box.querySelector('#es-lq'),
    cr = box.querySelector('#es-cr');
  if (!lq) return;
  setRect(lq, 172, h);
  setRect(cr, 172 - h, h ? 5 : 0);
  box.querySelector('#es-st').setAttribute('opacity', on ? 1 : 0);
}

/* another machine can mean another grinder, dose, time or a bean-to-cup screen, so Setup is drawn again with the same coffee */
const machSwap = (q, key, br, cf) => {
  const m = q('#in-m');
  if (m)
    m.onchange = () => {
      useMach(m.value);
      const c = cf();
      cfPick = c.coffee ? c : null;
      baseRet = br;
      renderEspresso(key);
      app.querySelector('#in-m')?.focus();
    };
  const o = q('#in-mode');
  if (o)
    o.onchange = () => {
      setMode(o.value);
      const c = cf();
      cfPick = c.coffee ? c : null;
      baseRet = br;
      renderEspresso(key);
      app.querySelector('#in-mode')?.focus();
    };
};
function renderEspresso(key) {
  const RS = againCtx || baseRet || cfPick ? null : actFor('s', key); /* the shot you left */
  const rc = RECIPES[key],
    m = METHODS.espresso,
    ag = againCtx && againCtx.key === key ? againCtx : null;
  againCtx = null;
  if (ag) {
    useMach(ag.b.mach);
    modeOf(ag.b);
  }
  const mach = myMach(),
    MX = machX(mach),
    lever = machT(mach) === 'lever';
  /* an espresso saved in grams, before we knew the machine: brew it again in ml */ if (
    !rc.base &&
    ag &&
    !ag.b.cup &&
    cupS(mach).fix &&
    !MX.modes
  ) {
    const { coffee, roaster, roast } = ag.b;
    cfPick = coffee ? { coffee, roaster, roast } : null;
    return renderCup(key, null);
  }
  if (!rc.base && (ag ? ag.b.cup : isCup(mach))) return renderCup(key, ag);
  const D0 = MX?.dose || rc.dose,
    Y0 = Math.round((D0 * rc.water) / rc.dose);
  const q = s => app.querySelector(s);
  const br = baseRet && RECIPES[baseRet.key]?.base === key ? baseRet : null;
  baseRet = null;
  const MK = br ? RECIPES[br.key] : rc;
  if (rc.base) {
    const B = RECIPES[rc.base];
    app.innerHTML = `<section class="band rhead mini" id="rtitle"><div class="wrap"><h1>${esc(rc.title)}</h1><p class="by">${esc(rc.by)}</p></div></section>
    <section class="band"><div class="wrap"><div class="need"><div><small>First</small><b>Make a ${esc(B.title.toLowerCase())}</b><span>${B.dose} g in, ${B.water} g out, ${B.tmin} to ${B.tmax} s. Your dial-in for this coffee carries over.</span></div><button type="button" class="btn" id="mkshot">Make the shot ›</button></div>
    <div class="milk" style="margin-top:14px"><small>Then</small><b>${esc(rc.milkT)}</b><span>${esc(rc.milk)}</span></div>
    <p class="hint" style="margin-top:12px">${esc(rc.note || '')}</p></div></section>`;
    q('#mkshot').onclick = () => {
      baseRet = { key };
      location.hash = 'recipe-' + rc.base;
    };
    return;
  }
  const sv = MX?.dose && S.rs[key]?.mach !== mach ? {} : S.rs[key] || {};
  const lastEsp = ag ? ag.b : S.brews.find(b => isEsp(b) && !b.cup);
  let grinder = ag
    ? ag.b.grinder || ''
    : ((myMachs().length < 2 || S.rs[key]?.mach === mach) && sv.grinder) ||
      defGrinder(lastEsp?.grinder || S.brews[0]?.grinder, 'espresso');
  let cfName = lastEsp?.coffee || '',
    cfRoaster = lastEsp?.roaster || '',
    roast = '';
  if (cfPick && !ag) {
    cfName = cfPick.coffee;
    cfRoaster = cfPick.roaster;
    if (ROAST[cfPick.roast]) roast = cfPick.roast;
  }
  cfPick = null;
  let dose = D0,
    target = Y0,
    grind = '',
    temp = null,
    shot = 0,
    out = 0,
    timed = false,
    shotSet = false,
    fromPrev = null;
  const taste = { flavor: 0, strength: 0, finish: 0 };
  let tasted = false,
    applied = true;
  // presets: the last shot of this coffee on this grinder (with its "next" if Use next time), so dialling in can go on another day
  function preset() {
    const sh = shotsOf({ coffee: cfName, roaster: cfRoaster, grinder }),
      p = sh[sh.length - 1];
    fromPrev = p || null;
    if (p) {
      const n = p.useNext && p.next ? p.next : p;
      dose = +n.dose || +p.dose;
      target = +(p.useNext && p.next ? p.next.water : espTarget(p)) || rc.water;
      grind = String((p.useNext && p.next && p.next.grind) || p.grind || '');
      if (p.roast && !roast) roast = p.roast;
      if (p.rk !== key) target = Math.round((dose * rc.water) / rc.dose);
    } else {
      dose = sv.dose || D0;
      target = sv.target || Y0;
      const pb = S.brews.find(b => isEsp(b) && !b.cup && b.grind && norm(b.grinder || '') === norm(grinder || ''));
      grind = pb ? String(pb.useNext && pb.next?.grind ? pb.next.grind : pb.grind) : '';
      if (!grind) {
        const g = grinderBy(grinder),
          r = g?.start?.espresso;
        if (r) {
          const sc = scaleOf(g),
            a = sc.find(r[0]),
            z = sc.find(r[1]);
          if (a >= 0 && z >= 0) grind = sc.pos[Math.round((a + z) / 2)].l;
        }
      }
    }
    temp = null;
  }
  preset();
  if (RS) {
    ({ dose, target, grind, grinder, roast, cfName, cfRoaster, shot, out, shotSet, timed } = RS.s);
    tasted = !!RS.tasted;
    Object.assign(taste, RS.taste);
  }
  /* the shot you pulled is kept until you save it */
  const keepS = () => {
    if (br || q('#p-result')?.hidden) return;
    coffeeNow();
    if (ACT && !(ACT.k === 's' && ACT.key === key)) actFile();
    actSet({
      k: 's',
      key,
      done: 1,
      s: { dose, target, grind, grinder, roast, cfName, cfRoaster, shot, out, shotSet, timed },
      tasted: tasted ? 1 : 0,
      taste: { ...taste },
      b: cur()
    });
  };
  const STG = ['setup', 'shot', 'result'],
    STL = { setup: 'Setup', shot: 'Shot', result: 'Result' };
  app.innerHTML = `<section class="band rhead mini" id="rtitle"><div class="wrap"><h1>${esc(rc.title)}</h1><p class="by${br ? ' ag' : ''}">${br ? 'For your ' + esc(MK.title) : esc(rc.by)}</p></div></section>
  <div id="p-setup" class="panel"><section class="band rhead" style="padding-top:4px" id="setfull"><div class="wrap">
   <div class="esdial" id="esdial" hidden></div>
   <div class="rgs"><div class="rg rcf"><label for="in-cf">Coffee</label><span class="cw"><input id="in-cf" placeholder="Which coffee? Search or add" autocomplete="off"></span></div>${machPick('in-m', mach)}${machX(mach)?.modes ? modePick('in-mode') : ''}<label class="rg" for="in-ro">Roast <select id="in-ro"><option value="">Not sure</option>${RKEYS.map(k => `<option value="${k}">${ROAST[k].n}</option>`).join('')}</select></label><label class="rg" for="in-g">Grinder <select id="in-g">${grinderOptions(grinder, false, 'espresso')}</select></label></div>
   <div class="sclr"><div class="scaler two"><div class="num wn"><span class="lb">Dose in</span><div class="wheel sm" id="wh-d"></div></div><div class="num wn"><span class="lb">Yield out</span><div class="wheel sm" id="wh-y"></div></div></div>
   <div class="rside"><span class="lb">Ratio</span><b id="rt"></b><input id="in-r" type="hidden"><button type="button" class="btn ghost sm" id="reset">Reset</button></div></div>
   <p class="eswarn" id="eswarn" hidden></p>
   <div id="facts"><div class="facts" id="fa"></div><div class="gbox gauge" id="gbox" hidden></div><div class="facts" id="fb"></div></div>
  </div></section>
  ${bbar(null, goBtn('shot', 'Start brew'))}</div>
  <div id="p-shot" class="panel" hidden><section class="band"><div class="wrap">
   <div class="stage"><div class="anim" id="anim">${espSVG()}</div><div><div class="btemp" id="btemp"></div><div class="clock" id="clk">0:00</div></div></div>
   <div class="tbar" id="tbar"><div class="win"></div><div class="fill" id="tfill"></div><span class="tk" id="tk1"></span><span class="tk" id="tk2"></span></div>
   <p class="now" id="now"></p>
   <div class="row" style="margin-top:14px"><button type="button" class="btn" id="go">Start shot</button><button type="button" class="btn ghost" id="rs" hidden>Reset</button></div>
   <p class="hint" style="margin-top:14px"><button type="button" class="lnk" id="ownt">Timing it on your machine? Enter the time ›</button></p>
   <h2 class="insh">Instructions</h2><h3 class="ins3">Before you start</h3><ol class="insp" id="prep"></ol><p class="hint" style="margin-top:8px">${esc(rc.note || '')}</p>
  </div></section>${bbar(['setup', 'Setup'], goBtn('result', 'Rate it', 1))}</div>
  <div id="p-result" class="panel" hidden><section class="band"><div class="wrap">
   <div id="milk"></div>
   <div class="scaler two"><div class="num wn"><span class="lb">Shot time</span><div class="wheel sm" id="wh-t"></div></div><div class="num wn"><span class="lb">Out on the scale</span><div class="wheel sm" id="wh-o"></div></div></div>
   <p class="hint" id="thint" style="margin:6px 0 10px"></p>
   <div class="taste" id="taste"><h2>How was it?</h2><div id="tq"></div><div id="adv"></div>
    <p class="hint" id="savehint" style="margin-top:6px">Both save this shot. Finish now and next time starts with these changes.</p></div>
  </div></section>${bbar(['shot', 'Shot'], '<button type="button" class="btn ghost" id="tolog">Finish</button><button type="button" class="btn" id="again2">Next shot ›</button>')}</div>
  <nav class="stages" aria-label="Shot stages">${STG.map((k, i) => `<button type="button" data-p="${k}" aria-pressed="${i === 0}">${STL[k]}</button>`).join('')}</nav>`;
  const setStage = n => {
    STG.forEach(k => {
      q('#p-' + k).hidden = k !== n;
    });
    app.querySelectorAll('.stages button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === n));
    app.scrollTop = 0;
    setSteps(STG, STL, n, setStage);
    if (n === 'result') resWheels();
  };
  app.querySelectorAll('.stages button').forEach(b => (b.onclick = () => setStage(b.dataset.p)));
  setSteps(STG, STL, 'setup', setStage);
  const wr = (a, b, st) => {
    const o = [];
    for (let x = a; x <= b + 1e-9; x += st) o.push(Math.round(x * 10) / 10);
    return o;
  };
  let WD = null,
    WY = null;
  const [lo, hi] = machWin(MX, rc),
    TMAX = Math.max(45, hi + 15);
  function sync(from) {
    if (from !== 'd') WD && WD.set(r1(dose));
    if (from !== 'y') WY && WY.set(Math.round(target));
    q('#in-r').value = Math.round((target / dose) * 4) / 4;
    q('#rt').textContent = '1:' + RT(target / dose);
    const g = grinderBy(grinder),
      gs = startText(g, 'espresso').replace(/ \([^)]*\)/g, ''),
      can = espCan(g);
    const w = q('#eswarn');
    w.hidden = !g || (can && !g.built);
    if (g && g.built)
      w.innerHTML = MX?.weigh
        ? esc(MX.weigh)
        : `Your machine grinds by time, not weight. Weigh your first dose once, then turn the grind amount dial until it gives ${r1(dose)} g.`;
    else if (g && !can)
      w.innerHTML = g.custom
        ? `We don’t know your ${esc(g.name)}. Start near its finest setting and go from there.`
        : `Your ${esc(g.name)} is made for filter and won’t grind fine enough for good espresso. Pick an espresso grinder, or try the <a href="#recipe-apconc">AeroPress concentrate</a> for a strong small cup.`;
    const tv = temp != null ? temp : ESPTEMP(roast);
    const grm = g && g.built && MX?.gr ? MX.gr[roast] || MX.gr[''] : '',
      mt = machTemp(MX, roast, tv);
    const GB = grind ? esc(grind) : gs ? esc(gs) : can || !g ? 'Fine' : 'Finest';
    q('#fa').innerHTML =
      `<div class="ft"><div><span>Shot time</span><b>${lo}–${hi}&nbsp;s</b><i>From ${MX?.from || (lever ? 'pressing the lever' : 'pressing the button')} to ${Math.round(target)} g in the cup</i></div><button type="button" class="gt" id="gt" aria-expanded="${!q('#gbox').hidden}"><span>Grind</span><em>${grind ? 'Change ›' : 'Set yours ›'}</em><b>${GB}</b><i>${fromPrev ? `Your last shot: ${esc(fromPrev.grind || '?')}${fromPrev.shot ? ', ' + esc(fromPrev.shot) + ' s' : ''}${fromPrev.rated ? ', ' + esc(ESL.flavor.l[(+fromPrev.taste?.flavor || 0) + 2].toLowerCase()) : ''}` : grind ? `Start ${esc(gs || 'fine')}` : grm ? `${esc(mach.split(' ')[0])} suggests ${esc(grm)}${grm === MX.gr[''] ? ' to start' : ' for this roast'}` : g ? (can ? `Espresso range on your ${esc(g.name)}` : '') : 'Pick your grinder for an exact setting'}</i></button></div>`;
    q('#fb').innerHTML =
      `<span>${mt ? `<b>Temperature</b> ${esc(mt)}` : `<b>Machine</b> ${tv} °C if you can set it`}</span>`;
    {
      const bt = q('#btemp');
      bt.innerHTML = `<span>Grind <b>${GB}</b></span><span>In <b>${r1(dose)} g</b> · Out <b>${Math.round(target)} g</b></span>`;
    }
    q('#prep').innerHTML = espPrep(rc, MX, lever)
      .map(p => `<li>${esc(p.replace('{D}', r1(dose) + ' g'))}</li>`)
      .join('');
    const d = q('#esdial'),
      sh = cfName ? shotsOf({ coffee: cfName, roaster: cfRoaster, grinder }) : [];
    d.hidden = !sh.length;
    if (sh.length) {
      const p = sh[sh.length - 1],
        found = sh.some(x => x.sweet);
      d.innerHTML = `<a href="#dial-${esc(p.id)}"><span><b>${found ? 'Dialled in' : 'Dialling in'}: ${esc(cfName)}</b><small>${sh.length} shot${sh.length > 1 ? 's' : ''} so far · last ${esc(fmtShort(p.ts))}${p.shot ? ' · ' + esc(p.shot) + ' s' : ''}${p.useNext && p.next ? ' · suggestions applied' : ''}</small></span><svg class="chev" viewBox="0 0 28 44" aria-hidden="true"><path d="M4 5l17 17L4 39" fill="none" stroke="#c5540f" stroke-width="9"/></svg></a>`;
    }
    q('#tk1').textContent = lo + ' s';
    q('#tk2').textContent = hi + ' s';
    q('#tk1').style.left = (lo / TMAX) * 100 + '%';
    q('#tk2').style.left = (hi / TMAX) * 100 + '%';
    const win = q('#tbar .win');
    win.style.left = (lo / TMAX) * 100 + '%';
    win.style.width = ((hi - lo) / TMAX) * 100 + '%';
    S.rs[key] = { dose, target, grinder, mach };
    saveLocal();
    paintShot();
  }
  WD = wheel(
    q('#wh-d'),
    wr(5, 30, 0.5),
    r1(dose),
    v => v + ' g',
    v => {
      const r = target / dose;
      dose = v;
      target = Math.round(v * r);
      sync('d');
    }
  );
  WY = wheel(
    q('#wh-y'),
    wr(10, 120, 1),
    Math.round(target),
    v => v + ' g',
    v => {
      target = v;
      sync('y');
    }
  );
  q('#in-r').oninput = e => {
    target = Math.round(dose * +e.target.value);
    sync();
  };
  q('#reset').onclick = () => {
    dose = D0;
    target = Y0;
    sync();
  };
  /* they typed a machine instead: draw Setup again for that machine */
  const gotGrinder = g => {
    if (myMach() !== mach) {
      cfPick = cfName ? { coffee: cfName, roaster: cfRoaster, roast } : null;
      baseRet = br;
      return renderEspresso(key);
    }
    const s = q('#in-g');
    s.innerHTML = grinderOptions(g, false, 'espresso');
    s.onchange({ target: { value: g } });
  };
  function openGauge() {
    const gb = q('#gbox');
    gb.hidden = false;
    if (noGrinder(grinder)) {
      askGrinder(gb, 'espresso', gotGrinder);
      return;
    }
    gauge(gb, grinderBy(grinder), 'espresso', grind, l => {
      grind = l || '';
      sync();
    });
  }
  q('#facts').addEventListener('click', e => {
    if (!e.target.closest('#gt')) return;
    const gb = q('#gbox');
    if (gb.hidden) {
      openGauge();
      gb.querySelector('#pgs')?.focus();
    } else gb.hidden = true;
    sync();
  });
  q('#in-g').onchange = e => {
    grinder = e.target.value;
    preset();
    WD.set(r1(dose));
    if (!q('#gbox').hidden) openGauge();
    sync();
  };
  machSwap(q, key, br, () => ({ coffee: cfName, roaster: cfRoaster, roast }));
  q('#in-ro').value = roast;
  q('#in-ro').onchange = e => {
    roast = e.target.value;
    sync();
  };
  {
    const ci = q('#in-cf');
    ci.value = cfName;
    const gotNew = nc => {
      if (!nc) {
        ci.value = cfName;
        return;
      }
      cfName = nc.coffee;
      cfRoaster = nc.roaster;
      ci.value = nc.coffee;
      roast = nc.roast || '';
      preset();
      q('#in-ro').value = roast;
      WD.set(r1(dose));
      sync();
    };
    const gotCoffee = (v, isNew, item) => {
      v = String(v || '').trim();
      if (isNew && v) {
        newCoffee(v).then(gotNew);
        return;
      }
      cfName = v;
      cfRoaster = item?.r || (v && norm(v) === norm(lastEsp?.coffee || '') ? lastEsp?.roaster || '' : '');
      if (v && !item?.r) {
        const hit = roasterOf(v);
        if (hit) cfRoaster = hit;
      }
      roast = '';
      preset();
      if (v) {
        const ri = roastInfo(cfRoaster, v, item?.sub);
        if (!roast && ri.def && ROAST[ri.def]) roast = ri.def;
      }
      q('#in-ro').value = roast;
      WD.set(r1(dose));
      sync();
    };
    combo(ci, coffeeList, gotCoffee, 'coffee', false, true);
    photoBtn(
      ci,
      (v, r) => gotCoffee(v, false, { v, r }),
      gotNew,
      ag
        ? null
        : () => ({
            m: 'espresso',
            facts: [['Coffee', r1(dose) + ' g'], ['In the cup', Math.round(target) + ' g'], ...tiles(grinder)],
            go: () => setStage('shot')
          })
    );
    ci.addEventListener('change', () => {
      const v = ci.value.trim();
      if (norm(v) !== norm(cfName)) {
        cfName = v;
        cfRoaster = '';
      }
    });
  }
  // the shot timer
  let running = false,
    t = 0,
    start = 0,
    raf = 0,
    wl = null;
  const myClk = q('#clk');
  function paintShot() {
    if (!app.contains(myClk)) return;
    if (running) t = (Date.now() - start) / 1000;
    myClk.textContent = mmss(t);
    q('#tfill').style.width = Math.min(100, (t / TMAX) * 100) + '%';
    q('#tbar').classList.toggle('on', running || t > 0);
    espFill(q('#anim'), t < 6 ? 0 : (t - 6) / ((lo + hi) / 2 - 6), running && t > 5);
    const T = Math.round(target);
    q('#now').innerHTML =
      !running && !t
        ? MX?.from
          ? `Tap Start at ${MX.from}.`.replace('at the gauge reaching', 'when the gauge reaches')
          : lever
            ? 'Tap Start the moment you start to press.'
            : 'Tap Start the moment you press the button on your machine.'
        : running
          ? t < lo
            ? `Stop at <b>${T} g</b> on the scale.`
            : t <= hi
              ? `<span class="okc">In the window.</span> Stop at <b>${T} g</b>.`
              : `<span class="bad">Running slow.</span> Stop at <b>${T} g</b> anyway.`
          : `Shot: <b>${Math.round(t)} s</b>.`;
    if (running) raf = requestAnimationFrame(paintShot);
  }
  q('#go').onclick = async () => {
    if (running) {
      running = false;
      cancelAnimationFrame(raf);
      try {
        wl?.release();
      } catch (e) {}
      shot = Math.round(t);
      timed = true;
      shotSet = true;
      q('#go').textContent = 'Start shot';
      q('#go').classList.remove('org');
      q('#rs').hidden = false;
      paintShot();
      track('shot_timed', { rk: key });
      setTimeout(() => {
        if (app.contains(myClk)) setStage('result');
      }, 600);
      return;
    }
    if (!br) actFile();
    t = 0;
    running = true;
    start = Date.now();
    track('recipe_start', { rk: key });
    q('#go').textContent = 'Stop shot';
    q('#go').classList.add('org');
    q('#rs').hidden = true;
    try {
      wl = await navigator.wakeLock?.request('screen');
    } catch (e) {}
    paintShot();
  };
  q('#rs').onclick = () => {
    t = 0;
    q('#rs').hidden = true;
    paintShot();
  };
  q('#ownt').onclick = () => {
    timed = false;
    setStage('result');
  };
  stopTimer.fn = () => {
    running = false;
    cancelAnimationFrame(raf);
    try {
      wl?.release();
    } catch (e) {}
  };
  // taste
  let WT = null,
    WO = null;
  function resWheels() {
    if (!shotSet) shot = shot || (fromPrev && +fromPrev.shot) || Math.round((lo + hi) / 2);
    if (!out) out = Math.round(target);
    WT = wheel(
      q('#wh-t'),
      wr(5, 90, 1),
      shot,
      v => v + ' s',
      v => {
        shot = v;
        shotSet = true;
        timed = false;
        hint();
        adv();
      }
    );
    WO = wheel(
      q('#wh-o'),
      wr(5, 150, 1),
      out,
      v => v + ' g',
      v => {
        out = v;
        adv();
      }
    );
    q('#milk').innerHTML = MK.milk ? `<div class="milk"><b>${esc(MK.milkT)}</b><span>${esc(MK.milk)}</span></div>` : '';
    hint();
    adv();
  }
  const hint = () => {
    q('#thint').textContent = timed
      ? 'Time from the timer. Check your scale for the weight.'
      : shotSet
        ? ''
        : 'Set the shot time if you know it, otherwise it is left out. And set the weight on your scale.';
  };
  const cur = () => ({
    method: 'espresso',
    ...coffeeNow(),
    rk: key,
    dose,
    water: out || Math.round(target),
    target: Math.round(target),
    shot: shotSet ? shot : '',
    grind,
    grinder,
    roast,
    temp: '',
    mach
  });
  const adv = () => {
    if (shotSet || tasted) keepS();
    if (!tasted) {
      q('#adv').innerHTML = '';
      return;
    }
    const a = espAdvise(cur(), taste),
      n = a.next;
    q('#adv').innerHTML = a.good
      ? `<div class="adv"><div class="first"><b>${esc(a.out[0].k)}</b><span>${esc(a.out[0].x)}</span></div></div>`
      : nextHTML(
          [
            { l: 'Dose in', was: r1(dose) + ' g', now: r1(n.dose) + ' g' },
            { l: 'Yield out', was: Math.round(target) + ' g', now: Math.round(n.water) + ' g' },
            { l: 'Grind', was: grind || '', now: n.grind || grind || '' }
          ].filter(r => r.now !== ''),
          '',
          'Next shot',
          whyHTML(a.out)
        ) +
        `<div class="adv tips">${a.out
          .filter(o => !o.then)
          .map(o => `<div><b>${esc(o.k)}</b><span>${esc(o.x)}</span></div>`)
          .join('')}</div>`;
    const sw = !!a.good;
    q('#again2').hidden = sw;
    q('#tolog').className = sw ? 'btn' : 'btn ghost';
    q('#tolog').innerHTML = sw ? 'Save ›' : 'Finish';
    q('#savehint').textContent = sw
      ? 'Saved to My Brews. Next time starts from this shot.'
      : 'Both save this shot. Finish now and next time starts with these changes.';
  };
  tasteUI(
    q('#tq'),
    taste,
    () => {
      tasted = true;
      adv();
    },
    ESL,
    tasted
  );
  const coffeeNow = () => {
    const v = q('#in-cf').value.trim();
    if (norm(v) !== norm(cfName)) {
      cfName = v;
      cfRoaster = '';
    }
    return { coffee: cfName, roaster: cfRoaster };
  };
  async function save(go) {
    const a = tasted ? espAdvise(cur(), taste) : null,
      nx = !!(a && applied && !a.good && !a.same);
    const b = {
      ...cur(),
      ...coffeeNow(),
      id: uid(),
      ts: Date.now(),
      notes: '',
      stars: 0,
      rated: tasted,
      taste: { ...taste },
      next: a ? a.next : null,
      advice: a ? a.out : null,
      useNext: nx,
      sweet: !!(a && a.good),
      timed
    };
    if (ACT?.k === 's' && !br) actClear();
    await putBrew(b);
    if (b.roaster) addGear('roaster', b.roaster);
    if (b.coffee) addGear('coffee', b.coffee, { roaster: b.roaster, ...(b.roast ? { roast: b.roast } : {}) });
    track('brew_saved', {
      m: 'espresso',
      g: b.grinder || '',
      rated: !!b.rated,
      rk: key,
      src: go ? 'again' : 'recipe',
      t: !b.rated ? 'none' : b.sweet ? 'good' : 'off',
      c: b.coffee || '',
      r: b.roaster || ''
    });
    if (go) {
      if (nx) {
        dose = a.next.dose;
        target = a.next.water;
        if (a.next.grind) grind = a.next.grind;
      }
      fromPrev = b;
      shot = 0;
      out = 0;
      timed = false;
      shotSet = false;
      tasted = false;
      Object.assign(taste, { flavor: 0, strength: 0, finish: 0 });
      tasteUI(
        q('#tq'),
        taste,
        () => {
          tasted = true;
          adv();
        },
        ESL,
        tasted
      );
      t = 0;
      WD.set(r1(dose));
      WY.set(Math.round(target));
      sync();
      setStage('shot');
      toast(nx ? 'Shot saved. Next shot uses the changes.' : 'Shot saved. Pull the next one.');
      return;
    }
    JUST = b.id;
    location.hash = 'brew-' + b.id;
    toast(b.sweet ? 'Saved. Dialled in!' : nx ? 'Saved. Next time starts with the changes.' : 'Shot saved.');
  }
  q('#again2').onclick = () => save(true);
  q('#tolog').onclick = () => save(false);
  // 'Add a note first' left out for now (Erwin, 20 Dec)
  sync();
  if (RS) setStage('result');
}
/* the steps before the shot, with what we know of the machine (Erwin, 24 Dec) */
function espPrep(rc, X, lever) {
  const p = rc.prep.slice();
  if (X?.modes) p.splice(0, 1, 'Let the machine heat up. That takes about a minute.', X.heat);
  else if (X?.heat) p[0] = X.heat;
  else if (lever) p[0] = 'Boil the kettle and warm up the parts the water runs through.';
  else if (X) p[0] = 'Let the machine heat up fully.';
  if (X?.tamp) p[3] = X.tamp;
  if (X?.pull) p.push(X.pull);
  if (X?.auto) p.splice(1, 3, 'Let the machine grind, dose and tamp: {D}.');
  return p;
}
/* espresso from a bean-to-cup machine (Erwin, 24 Dec): Strength and In the cup instead of Dose in and Yield out, no shot timer */
function renderCup(key, ag) {
  const rc = RECIPES[key],
    q = s => app.querySelector(s),
    mach = ag ? ag.b.mach : myMach(),
    X = machX(mach),
    C = cupS(mach),
    br = baseRet && RECIPES[baseRet.key]?.base === key ? baseRet : null;
  baseRet = null;
  const MK = br ? RECIPES[br.key] : rc,
    grinder = machGrinder(mach),
    last = ag ? ag.b : S.brews.find(b => b.cup),
    AU = !!C.auto,
    D = {
      str: AU ? Math.max(0, NDR.indexOf(NDR.includes(key) ? key : 'espresso')) : Math.max(0, C.s.length - 2),
      water: cupMl(mach, key) || 40
    };
  let cfName = last?.coffee || '',
    cfRoaster = last?.roaster || '',
    roast = '';
  if (cfPick && !ag) {
    cfName = cfPick.coffee;
    cfRoaster = cfPick.roaster;
    if (ROAST[cfPick.roast]) roast = cfPick.roast;
  }
  cfPick = null;
  let str = D.str,
    ml = D.water,
    grind = '',
    WS = null,
    WM = null,
    tasted = false;
  const taste = { flavor: 0, strength: 0, finish: 0 };
  /* starts from the last cup of this coffee, with its changes; the grind stays where the machine is */
  function preset() {
    const sh = shotsOf({ coffee: cfName, roaster: cfRoaster, grinder, cup: 1 }).filter(
        b => b.rk === key || (AU && !b.rk)
      ),
      p = ag ? ag.b : sh[sh.length - 1],
      n = p?.useNext && p.next ? p.next : p;
    str = AU && !ag && key !== 'espresso' ? D.str : clamp(+(n?.str ?? D.str), 0, C.s.length - 1);
    ml = clamp(+n?.water || D.water, ...cupRg(C, key, 0));
    const pb = S.brews.find(b => b.cup && b.grinder === grinder && (b.grind || b.next?.grind));
    grind = pb ? String((pb.useNext && pb.next?.grind) || pb.grind || '') : '';
    if (p?.roast && !roast) roast = p.roast;
  }
  preset();
  const STG = ['setup', 'shot', 'result'],
    STL = { setup: 'Setup', shot: 'Brew', result: 'Result' };
  app.innerHTML = `<section class="band rhead mini" id="rtitle"><div class="wrap"><h1>${esc(rc.short === 'Double' ? 'Espresso' : rc.title)}</h1><p class="by${br ? ' ag' : ''}">${br ? 'For your ' + esc(MK.title) : 'On your ' + esc(mach)}</p></div></section>
  <div id="p-setup" class="panel"><section class="band rhead" style="padding-top:4px" id="setfull"><div class="wrap">
   <div class="rgs"><div class="rg rcf"><label for="in-cf">Coffee</label><span class="cw"><input id="in-cf" placeholder="Which coffee? Search or add" autocomplete="off"></span></div>${machPick('in-m', mach)}${machX(mach)?.modes ? modePick('in-mode') : ''}<label class="rg" for="in-ro">Roast <select id="in-ro"><option value="">Not sure</option>${RKEYS.map(k => `<option value="${k}">${ROAST[k].n}</option>`).join('')}</select></label>${AU ? `<label class="rg" for="in-dr">Drink <select id="in-dr">${C.s.map((x, i) => `<option value="${i}">${x}</option>`).join('')}</select></label>` : ''}</div>
   ${
     AU
       ? ''
       : `<div class="sclr"><div class="scaler two"><div class="num wn"><span class="lb">Strength</span><div class="wheel sm" id="wh-d"></div></div><div class="num wn"><span class="lb">In the cup</span><div class="wheel sm" id="wh-y"></div></div></div>
   <div class="rside"><button type="button" class="btn ghost sm" id="reset">Reset</button></div></div>`
   }
   <div id="facts"><div class="facts" id="fa"></div><div class="gbox gauge" id="gbox" hidden></div><div class="facts" id="fb"></div></div>
  </div></section>${bbar(null, goBtn('shot', 'Start brew'))}</div>
  <div id="p-shot" class="panel" hidden><section class="band"><div class="wrap">
   <div class="stage"><div class="anim">${espSVG()}</div><div><div class="btemp" id="btemp"></div></div></div>
   <h2 class="insh">Instructions</h2><ol class="insp" id="prep"></ol>
  </div></section>${bbar(['setup', 'Setup'], '<button type="button" class="btn" id="cdone">Rate it ›</button>')}</div>
  <div id="p-result" class="panel" hidden><section class="band"><div class="wrap">
   ${MK.milk ? `<div class="milk"><b>${esc(MK.milkT)}</b><span>${esc(MK.milk)}</span></div>` : ''}
   <div class="taste" id="taste"><h2>How was it?</h2><div id="tq"></div><div id="adv"></div>
    <p class="hint" id="savehint" style="margin-top:6px"></p></div>
  </div></section>${bbar(['shot', 'Brew'], '<button type="button" class="btn ghost" id="tolog">Finish</button><button type="button" class="btn" id="again2">Next cup ›</button>')}</div>
  <nav class="stages" aria-label="Brew stages">${STG.map((k, i) => `<button type="button" data-p="${k}" aria-pressed="${i === 0}">${STL[k]}</button>`).join('')}</nav>`;
  let started = false;
  const setStage = n => {
    STG.forEach(k => {
      q('#p-' + k).hidden = k !== n;
    });
    app.querySelectorAll('.stages button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === n));
    app.scrollTop = 0;
    setSteps(STG, STL, n, setStage);
    if (n === 'shot' && !started) {
      started = true;
      track('recipe_start', { rk: key });
    }
  };
  app.querySelectorAll('.stages button').forEach(b => (b.onclick = () => setStage(b.dataset.p)));
  setSteps(STG, STL, 'setup', setStage);
  espFill(app, 1, false);
  const g = grinderBy(grinder),
    mls = [],
    [mlo, mhi] = cupRg(C, key, 0);
  for (let x = mlo; x <= mhi; x += 5) mls.push(x);
  function sync() {
    WS && WS.set(str);
    WM && WM.set(ml);
    if (AU) {
      q('#in-dr').value = str;
      q('#rtitle h1').textContent = C.s[str];
    }
    const mt = machTemp(X, roast, ESPTEMP(roast)),
      G = grind ? esc(grind) : 'As it is';
    q('#fa').hidden = !!C.fix;
    q('#fa').innerHTML = C.fix
      ? ''
      : `<div class="ft"><div><span>Temperature</span><b style="font-size:20px">${mt ? esc(mt) : 'As it is'}</b><i>${ROAST[roast] ? 'For ' + esc(ROAST[roast].l) : 'Pick a roast to fit it'}</i></div><button type="button" class="gt" id="gt" aria-expanded="${!q('#gbox').hidden}"><span>Grind</span><em>${grind ? 'Change ›' : 'Set yours ›'}</em><b>${G}</b><i>${grind ? 'Where your machine is now' : 'Taste first, then change it'}</i></button></div>`;
    q('#fb').innerHTML = `${C.note ? `<span>${esc(C.note)}</span>` : ''}`;
    q('#btemp').innerHTML = AU
      ? `<span>Drink <b>${esc(C.s[str])}</b></span>`
      : `<span>Strength <b>${esc(C.s[str])}</b></span><span>In the cup <b>${ml} ml</b></span>`;
    q('#prep').innerHTML = [
      ...(AU
        ? [
            'Fill the pod with your beans and put it on the grinder. Beans from another roaster? Scan the bag in the nunc. app first.',
            'Check that there is water in the tank.'
          ]
        : ['Fill the beans and the water tank.']),
      'Rinse your cup with hot water, so the coffee stays hot.',
      ...(AU
        ? [
            'Let the grinder fill the filter holder, then tamp.',
            `Put the filter holder in, choose ${C.s[str].toLowerCase()} and start. The machine does the rest.`
          ]
        : C.fix
          ? [
              ...(ml !== (key === 'lungo' ? 110 : 40)
                ? [`Set the button to ${ml} ml, you only do this once. ${X.save.replace('{Y}', ml)}`]
                : []),
              `Press the ${key === 'lungo' ? 'Lungo' : 'Espresso'} button.`,
              ...(str ? ['Press Intensity boost.'] : []),
              'Move the filter holder to the right until it clicks. The machine grinds, tamps and brews by itself.'
            ]
          : [
              `Set the strength to ${C.s[str].toLowerCase()} and the amount to ${ml} ml.`,
              ...(mt ? [`Set the temperature to ${mt.toLowerCase()}.`] : []),
              'Press the espresso button.'
            ]),
      'Stir, let it cool for a moment and taste.'
    ]
      .map(p => `<li>${esc(p)}</li>`)
      .join('');
    adv();
  }
  const cur = () => ({
    method: 'espresso',
    cup: 1,
    mach,
    rk: AU ? NDR[str] : key,
    dose: '',
    water: AU ? '' : ml,
    str,
    coffee: cfName,
    roaster: cfRoaster,
    shot: '',
    grind,
    grinder,
    roast,
    temp: ''
  });
  function adv() {
    const a = tasted ? cupAdvise(cur(), taste) : null,
      ok = !!a?.good;
    q('#adv').innerHTML = !a
      ? ''
      : ok
        ? `<div class="adv"><div class="first"><b>${esc(a.out[0].k)}</b><span>${esc(a.out[0].x)}</span></div></div>`
        : cupBox(cur(), a, 'Next cup');
    q('#again2').hidden = ok;
    q('#tolog').className = ok ? 'btn' : 'btn ghost';
    q('#tolog').innerHTML = ok ? 'Save ›' : 'Finish';
    q('#savehint').textContent = ok
      ? 'Saved to My Brews. Next time starts from this cup.'
      : 'Both save this cup. Finish now and next time starts with these changes.';
  }
  const tUI = () =>
    tasteUI(
      q('#tq'),
      taste,
      () => {
        tasted = true;
        adv();
      },
      ESL,
      tasted
    );
  tUI();
  if (AU)
    q('#in-dr').onchange = e => {
      str = +e.target.value;
      sync();
    };
  else {
    WS = wheel(
      q('#wh-d'),
      C.s.map((_, i) => i),
      str,
      i => C.s[i],
      v => {
        str = v;
        sync();
      }
    );
    WM = wheel(
      q('#wh-y'),
      mls,
      ml,
      v => v + ' ml',
      v => {
        ml = v;
        sync();
      }
    );
    q('#reset').onclick = () => {
      str = D.str;
      ml = D.water;
      sync();
    };
  }
  q('#cdone').onclick = () => setStage('result');
  q('#facts').addEventListener('click', e => {
    if (!e.target.closest('#gt')) return;
    const gb = q('#gbox');
    gb.hidden = !gb.hidden;
    if (!gb.hidden)
      gauge(gb, g, 'espresso', grind, l => {
        grind = l || '';
        sync();
      });
    sync();
  });
  machSwap(q, key, br, () => ({ coffee: cfName, roaster: cfRoaster, roast }));
  q('#in-ro').value = roast;
  q('#in-ro').onchange = e => {
    roast = e.target.value;
    sync();
  };
  {
    const ci = q('#in-cf'),
      pick = (n, r, ro) => {
        cfName = n;
        cfRoaster = r;
        roast = '';
        ag = null;
        preset();
        if (ro && ROAST[ro]) roast = ro;
        q('#in-ro').value = roast;
        sync();
      };
    ci.value = cfName;
    const gotNew = nc => {
      if (!nc) {
        ci.value = cfName;
        return;
      }
      ci.value = nc.coffee;
      pick(nc.coffee, nc.roaster, nc.roast);
    };
    const gotCoffee = (v, isNew, item) => {
      v = String(v || '').trim();
      if (isNew && v) {
        newCoffee(v).then(gotNew);
        return;
      }
      const r = item?.r || (v && roasterOf(v)) || '';
      pick(v, r, v ? roastInfo(r, v, item?.sub).def : '');
    };
    combo(ci, coffeeList, gotCoffee, 'coffee', false, true);
    photoBtn(ci, (v, r) => gotCoffee(v, false, { v, r }), gotNew);
    ci.addEventListener('change', () => {
      const v = ci.value.trim();
      if (norm(v) !== norm(cfName)) {
        cfName = v;
        cfRoaster = '';
      }
    });
  }
  async function save(go) {
    const v = q('#in-cf').value.trim();
    if (norm(v) !== norm(cfName)) {
      cfName = v;
      cfRoaster = '';
    }
    const a = tasted ? cupAdvise(cur(), taste) : null,
      nx = !!(a && !a.good && !a.same);
    const b = {
      ...cur(),
      coffee: cfName,
      roaster: cfRoaster,
      id: uid(),
      ts: Date.now(),
      notes: '',
      stars: 0,
      rated: tasted,
      taste: { ...taste },
      next: a ? a.next : null,
      advice: a ? a.out : null,
      useNext: nx,
      sweet: !!a?.good
    };
    await putBrew(b);
    if (b.roaster) addGear('roaster', b.roaster);
    if (b.coffee) addGear('coffee', b.coffee, { roaster: b.roaster, ...(b.roast ? { roast: b.roast } : {}) });
    track('brew_saved', {
      m: 'espresso',
      g: grinder,
      rated: !!b.rated,
      rk: key,
      src: go ? 'again' : 'recipe',
      t: !b.rated ? 'none' : b.sweet ? 'good' : 'off',
      c: b.coffee || '',
      r: b.roaster || ''
    });
    if (go) {
      if (nx) {
        str = a.next.str;
        ml = a.next.water || ml;
        grind = a.next.grind || grind;
      }
      tasted = false;
      Object.assign(taste, { flavor: 0, strength: 0, finish: 0 });
      tUI();
      sync();
      setStage('shot');
      toast(nx ? 'Cup saved. The next one uses the change.' : 'Cup saved. Make the next one.');
      return;
    }
    JUST = b.id;
    location.hash = 'brew-' + b.id;
    toast(b.sweet ? 'Saved. Dialled in!' : nx ? 'Saved. Next time starts with the change.' : 'Brew saved.');
  }
  q('#again2').onclick = () => save(true);
  q('#tolog').onclick = () => save(false);
  sync();
}
function renderDial(b) {
  const sh = shotsOf(b),
    [lo, hi] = espWin(b),
    T0 = Math.min(15, lo - 8, ...sh.map(x => +x.shot || lo)),
    T1 = Math.max(40, hi + 10, ...sh.map(x => +x.shot || hi));
  const W = 340,
    H = 220,
    X = s => 24 + ((s - T0) / (T1 - T0)) * (W - 36),
    Y = f => 18 + ((2 - f) / 4) * (H - 50);
  const pts = sh
    .map((x, i) => ({
      t: +x.shot,
      x: X(+x.shot || lo),
      y: Y(x.rated ? +x.taste?.flavor || 0 : 0),
      i: i + 1,
      s: x.sweet,
      r: x.rated
    }))
    .filter(x => x.t);
  const found = sh.find(x => x.sweet),
    best = found || sh[sh.length - 1];
  app.innerHTML = `<section class="band rhead mini"><div class="wrap"><h1>${found ? 'Dialled in!' : 'Dialling in'}</h1><p class="by">${esc([b.coffee || 'Your coffee', b.roaster, b.grinder].filter(Boolean).join(' · '))}</p></div></section>
  <section class="band"><div class="wrap">
  <svg class="dchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Your shots: time against taste"><rect x="24" y="10" width="${W - 36}" height="${H - 42}" fill="#fafaf8" stroke="#111" stroke-width="2"/>
   <rect x="${X(lo)}" y="${Y(0.6)}" width="${X(hi) - X(lo)}" height="${Y(-0.6) - Y(0.6)}" fill="#dcebdf" stroke="#1f4d3a" stroke-width="2"/><text x="${(X(lo) + X(hi)) / 2}" y="${Y(0.6) - 5}" text-anchor="middle" font-size="12" font-weight="800" fill="#1f4d3a">just right</text>
   ${pts.length > 1 ? `<polyline points="${pts.map(p => p.x + ',' + p.y).join(' ')}" fill="none" stroke="#c5540f" stroke-width="2" stroke-dasharray="4 4"/>` : ''}
   ${pts.map(p => `<circle cx="${p.x}" cy="${p.y}" r="11" fill="${p.s ? '#1f4d3a' : p.r ? '#c5540f' : '#999'}"/><text x="${p.x}" y="${p.y + 4.5}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${p.i}</text>`).join('')}
   <text x="28" y="24" font-size="11" fill="#666">bitter</text><text x="28" y="${H - 38}" font-size="11" fill="#666">sour</text><text x="24" y="${H - 18}" font-size="11" fill="#666">${T0} s</text><text x="${W - 12}" y="${H - 18}" text-anchor="end" font-size="11" fill="#666">${T1} s</text><text x="${W / 2}" y="${H - 4}" text-anchor="middle" font-size="11" fill="#666">shot time</text></svg>
  <table class="shots"><tr><th>#</th><th>Day</th><th>Grind</th><th>In → out</th><th>Time</th><th>Taste</th></tr>${sh
    .map((x, i) => {
      const f = x.rated ? +x.taste?.flavor || 0 : null;
      return `<tr class="${x.sweet ? 'best' : ''}" data-id="${esc(x.id)}"><td>${i + 1}</td><td>${esc(fmtShort(x.ts))}</td><td>${esc(x.grind || '–')}</td><td>${esc(r1(x.dose))} → ${esc(x.water)} g</td><td>${x.shot ? esc(x.shot) + ' s' : '–'}</td><td class="${f == null ? '' : f === 0 ? 'okc' : 'bad'}">${f == null ? '–' : esc(ESL.flavor.l[f + 2])}</td></tr>`;
    })
    .join('')}</table>
  ${found ? `<div class="found"><b>Dialled in after ${sh.indexOf(found) + 1} shot${sh.indexOf(found) ? 's' : ''}!</b><span>${esc(r1(found.dose))} g in, ${esc(found.water)} g out${found.grind ? ', grind ' + esc(found.grind) : ''}${found.shot ? ', ' + esc(found.shot) + ' s' : ''}</span></div>` : `<p class="hint" style="margin-top:12px">Pull the next shot whenever you like: Espresso remembers where you were with this coffee.</p>`}
  ${found ? saveTip(found) : ''}
  <div class="row" style="margin-top:16px"><button class="btn" type="button" id="dnext">${found ? 'Pull it again ›' : 'Pull the next shot ›'}</button></div></div></section>`;
  app.querySelectorAll('.shots tr[data-id]').forEach(r => (r.onclick = () => (location.hash = 'brew-' + r.dataset.id)));
  q2('#dnext').onclick = () => {
    const rk = RECIPES[best.rk]?.method === 'espresso' ? best.rk : 'espresso';
    if (b.coffee) cfPick = { coffee: b.coffee, roaster: b.roaster || '', roast: b.roast || '' };
    location.hash = 'recipe-' + rk;
  };
}
