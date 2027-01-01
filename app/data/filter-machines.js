// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Filter machines and what we know of each

/* ---------- filter machines (Erwin, 24 Dec) ---------- facts and sources: data/filter-machines.json.
   aka: other names people type · min: ml below which a pot comes out weak · temp: shown instead of "Set by machine" · by, title · prep(water, dose): what to do before the brew, with the setting for this amount
   steps, finish: left out = the generic ones · level: what to do when it tastes sour and dry at once · tip: second tip when sour or thin (finer) and bitter or dry (coarser) */
const FMG = 'Generic filter machine',
  FMTANK = 'Fill the tank with {W} of fresh cold water.',
  FMLVL = 'Add the coffee and shake the basket level.',
  FMPLATE = 'Switch off the hot plate as soon as the coffee is done, or pour it into a thermos.',
  FMOWN = (go, end) => [
    { at: 0, end: 270, type: 'machine', to: 1, free: 1, text: go },
    { at: 270, end: 300, type: 'swirl', text: end }
  ],
  FMSAGE = (menu, vol) => ({
    prep: w => [
      FMTANK,
      vol(w),
      FMLVL,
      `Choose ${menu} and set the bloom time to 30 to 60 seconds. Leave the flow rate on medium.`
    ],
    steps: FMOWN(
      'Start the brew. It wets the coffee, pauses, and pours the rest by itself.',
      'When it is done, swirl the jug and pour.'
    ),
    finish: 'Done. Serve soon, before it goes flat.',
    by: 'Based on Sage’s own manual',
    level: 'Shake the basket so the coffee lies level before you start.',
    tip: {
      finer: `Make the bloom time a little longer, under ${menu}.`,
      coarser: `Make the bloom time a little shorter, under ${menu}.`
    }
  }),
  FMMOC = {
    min: 500,
    aka: ['technivorm'],
    by: 'Inspired by James Hoffmann’s batch brew tips',
    prep: () => [
      FMTANK,
      'Fold a coffee filter (#4) along its seams and put it in the basket. Rinse it if you like.',
      FMLVL,
      'Optional: some models have a drip-stop switch on the basket. If yours does and you brew under 750 ml, set it to half open. No switch? Skip this.'
    ],
    steps: [
      { at: 0, end: 30, type: 'machine', text: 'Switch it on. Water comes after 30 sec.' },
      { at: 30, end: 60, type: 'stir', to: 0.1, text: 'Stir gently so nothing stays dry.' },
      { at: 60, end: 270, type: 'machine', to: 1, free: 1, text: 'Let the machine do its thing.' },
      { at: 270, end: 300, type: 'swirl', text: 'When it stops dripping, swirl and pour.' }
    ],
    finish: 'Done. Serve soon, before it goes flat.',
    tip: { coarser: FMPLATE }
  };
const FMX = {
  Moccamaster: FMMOC,
  'Moccamaster KBG Select': {
    ...FMMOC,
    aka: ['technivorm kbg select', 'moccamaster select', 'kbgv select'],
    prep: w => [
      FMTANK,
      `Set the switch on the machine to ${w <= 750 ? 'half' : 'a full'} pot.`,
      'Fold a coffee filter (#4) along its seams and put it in the basket. Rinse it if you like.',
      FMLVL
    ]
  },
  'Fellow Aiden': {
    aka: ['aiden', 'fellow aiden precision coffee maker'],
    temp: '96 °C',
    by: 'Based on Fellow’s own settings',
    prep: (w, d) => [
      FMTANK,
      w <= 450
        ? 'Put in the green basket with a cone filter, and set the shower head to one green dot.'
        : 'Put in the blue basket with a flat-bottom filter, and set the shower head to three blue dots.',
      FMLVL,
      `Set your brew profile: 96 °C, ratio 1:${RT(w / d)}, bloom 1:2 for 30 seconds, ${w <= 450 ? '3 pulses' : '1 pulse'}.`
    ],
    steps: FMOWN('Press the dial to start. It blooms and pours by itself.', 'When it is done, swirl the jug and pour.'),
    finish: 'Done. Serve soon, before it goes flat.',
    level: 'Shake the basket so the coffee lies level before you start.',
    tip: {
      finer: 'Set the temperature in your brew profile a little higher.',
      coarser: 'Set the temperature in your brew profile a little lower.'
    }
  },
  'Sage Luxe Brewer': {
    aka: ['breville luxe brewer', 'luxe brewer'],
    ...FMSAGE('CUSTOM', w =>
      w <= 1200
        ? 'Put the cone insert in the basket, with a cone paper filter.'
        : 'Use the flat basket without the cone insert, with a large paper filter.'
    )
  },
  'Sage Precision Brewer': {
    aka: ['breville precision brewer', 'precision brewer'],
    ...FMSAGE('MY BREW', () => 'Put in the cone basket with a paper filter, or the flat basket for a full pot.')
  },
  'Wilfa Performance': {
    aka: ['wilfa svart performance', 'wilfa svart precision', 'wilfa precision', 'wilfa classic'],
    by: 'Based on Wilfa’s own manual',
    prep: w => [
      FMTANK,
      'Put a paper filter in the basket. Rinse it if you like.',
      FMLVL,
      `Set the flow dial on the basket to ${FMDIAL(w)} litre.`
    ],
    finish: 'Done. Serve soon, before it goes flat.',
    tip: { finer: 'Close the flow dial for the first 30 seconds, then open it again.', coarser: FMPLATE }
  },
  [FMG]: {
    min: 500,
    aka: [
      'filter machine',
      'filter coffee machine',
      'filterkoffie',
      'koffiezetapparaat',
      'drip coffee maker',
      'coffee maker',
      'batch brewer'
    ],
    tip: { finer: 'Stir the coffee gently once, right after the first water.', coarser: FMPLATE }
  }
};
/* the mark on Wilfa's dial for this much water */
const FMDIAL = w => [0.25, 0.5, 0.75, 1, 1.25].find(x => w <= x * 1000 + 60) || 1.25;
const fmKey = n => Object.keys(FMX).find(k => norm(k) === norm(n || '')),
  fmX = n => FMX[fmKey(n)] || FMX[FMG];
/* the machine a brew was made with; brews from before 0.22.0 were all Moccamaster */
const fmOf = b => b.fmach || 'Moccamaster';
/* the user's machine. Nothing picked: a Moccamaster for people who had that method before 0.22.0, else the generic one */
const myFM = () =>
  S.prof.fmach ||
  (S.prof.methods.includes('moccamaster') || S.brews.some(b => b.method === 'moccamaster' && !b.fmach)
    ? 'Moccamaster'
    : FMG);
const fmKeep = k => {
  if (k === 'moccamaster' && !S.prof.fmach) S.prof.fmach = myFM();
}; /* call before adding the method */
/* a brew's method in words: the machine's name, or just "Filter machine" for the generic one */
const mName = b =>
  b.method !== 'moccamaster'
    ? (METHODS[b.method] || METHODS.other).name
    : fmOf(b) === FMG
      ? METHODS.moccamaster.name
      : fmOf(b);
/* people can have several machines (Erwin, 24 Dec). prof.mach and prof.fmach = the one used last, prof.machs and prof.fmachs = all of them; an empty fmachs = none picked, which works as the generic one.
   old = the machine to replace (with no name: to remove), null = add next to the others, left out = add, but a lone generic one makes way */
const inL = (l, n) => l.findIndex(x => norm(x) === norm(n));
const swapIn = (l, n, old) => {
  const i = old ? inL(l, old) : -1;
  l = l.slice();
  if (i >= 0) n ? (l[i] = n) : l.splice(i, 1);
  else if (n && inL(l, n) < 0) l.push(n);
  return l.filter((x, k) => inL(l, x) === k);
};
let mOld; /* the box a typed name belongs to, while smartAdd looks it up: {k:'fm' or 'machine', v:old} */
const oldOf = (k, old) => (old === undefined && mOld?.k === k ? mOld.v : old);
const myFMs = () => {
  const l = S.prof.fmachs,
    m = myFM();
  return !l ? [m] : m !== FMG && inL(l, m) < 0 ? [m, ...l] : l.slice();
};
function setFM(name, isNew, old) {
  old = oldOf('fm', old);
  const n = fmKey(name) || name,
    had = myFMs(),
    l = swapIn(old === undefined && n && had.length === 1 && had[0] === FMG ? [] : had, n, old);
  S.prof.fmachs = l;
  S.prof.fmach = n || (inL(l, myFM()) >= 0 ? myFM() : l[0] || FMG);
  saveProf();
  if (isNew) suggest('method', name, { filter: 1 });
  if (n && inL(had, n) < 0) track('machine_pick', { g: n.slice(0, 60), n: isNew ? 1 : 0, f: 1 });
}
/* the filter recipe for one machine and amount */
function fmRec(rc, name, water, dose) {
  if (rc.method !== 'moccamaster') return rc;
  const X = fmX(name),
    pl = X.prep ? X.prep(water, dose) : rc.prep.slice();
  if (X.min && water < X.min) pl.push(`Small pots often come out weak. If you can, brew ${X.min} ml or more.`);
  return {
    ...rc,
    title: name === FMG ? rc.title : name,
    by: X.by || rc.by,
    prep: pl,
    steps: X.steps || rc.steps,
    finish: X.finish || rc.finish,
    ...(X.temp ? { tempText: X.temp } : {})
  };
}
const mOpt = (l, cur) => l.map(n => `<option${n === cur ? ' selected' : ''}>${esc(n)}</option>`).join('');
const fmOptions = cur => {
  const a = myFMs(),
    l = inL(a, cur) < 0 ? [cur, ...a] : a,
    o = Object.keys(FMX).filter(n => inL(l, n) < 0);
  return mOpt(l, cur) + (o.length ? `<optgroup label="More machines">${mOpt(o)}</optgroup>` : '');
};
const fmList = () =>
  Object.keys(FMX).map(n => ({
    v: n,
    sub: n === FMG ? 'Any other machine, also a basic one' : /^Sage/.test(n) ? n.replace('Sage', 'Breville') : ''
  }));
