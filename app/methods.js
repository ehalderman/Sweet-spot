// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Order of recipes and methods, grind ranges per method, roast levels

const ORDER = [
  'v60',
  'v60iced',
  'aeropress',
  'apiced',
  'apconc',
  'apcold',
  'moccamaster',
  'frenchpress',
  'fpcold',
  'chemex',
  'kalita',
  'moka',
  'switch',
  'switchhy',
  'clever',
  'cone',
  'origami',
  'orea',
  'siphon',
  'oxo',
  'cezve',
  'phin',
  'phinshot',
  'phinsua',
  'phinegg',
  'phincoco',
  'phinsalt',
  'espresso',
  'ristretto',
  'lungo'
];
const DEVICES = [
  'espresso',
  'v60',
  'aeropress',
  'moccamaster',
  'frenchpress',
  'phin',
  'switch',
  'clever',
  'cone',
  'chemex',
  'kalita',
  'moka',
  'cezve',
  'origami',
  'orea',
  'siphon',
  'oxo'
]; /* order set by Erwin 21 Dec */
/* the line under a method in Recipe suggestions, short enough for one line on an iPhone (Erwin, 24 Dec) */
const MDESC = {
  espresso: 'A shot, then milk drinks',
  aeropress: 'A quick 3-minute steep',
  frenchpress: 'Clean and sludge-free',
  phin: 'Strong, drop by drop',
  switch: 'A V60 that can also steep',
  clever: 'Steeps, then drains on your cup',
  cone: 'The classic, Melitta style',
  chemex: 'Bright and clean, for two',
  kalita: 'Three gentle, easy pours',
  moka: 'Strong, from the stove',
  cezve: 'Turkish coffee, no filter',
  origami: 'A folded cone, fast and clean',
  orea: 'Pour-over with a flat bottom',
  siphon: 'Coffee with a show',
  oxo: 'Strong coffee with a hand pump'
};
const DRAWAS = { chemex: 'v60', kalita: 'v60' };
/* cold brew is a drink, not a method (Erwin, 23 Dec): only found by typing it in My equipment */
const HIDDEN_M = ['coldbrew'];
/* Methods behind More in Recipe suggestions (Erwin, 31 Dec): one of these in My equipment also stands on the first list */
const MORE_M = [
  'phin',
  'switch',
  'clever',
  'cone',
  'chemex',
  'kalita',
  'moka',
  'cezve',
  'origami',
  'orea',
  'siphon',
  'oxo'
];
const shownDevices = () => DEVICES.filter(d => !MORE_M.includes(d) || (S.prof.methods || []).includes(d));
/* a grinder without its own range for a method uses that of a method with about the same grind; the cezve has none, most grinders can't go that fine */
const GLIKE = {
    phin: 'aeropress',
    switch: 'v60',
    cone: 'v60',
    origami: 'v60',
    orea: 'v60',
    clever: 'frenchpress',
    siphon: 'moccamaster',
    oxo: 'moka'
  },
  /* Hoffmann's French press takes a medium grind, like a filter machine; start.frenchpress is the coarse range, which cold brew and the Clever use. gk on a recipe: the range it needs when that is not its method's */
  GAS = { frenchpress: 'moccamaster', coldbrew: 'frenchpress' },
  gRange = (g, m) => (m === 'fineap' ? fineAp(g) : g?.start?.[GAS[m] || m] || g?.start?.[GLIKE[m]] || null),
  /* the AeroPress recipes that say Fine: from a bit below the normal AeroPress range to halfway up it */
  fineAp = g => {
    const r = g?.start?.aeropress;
    if (!r) return null;
    const s = scaleOf(g),
      a = s.find(r[0]),
      w = s.find(r[1]) - a;
    return [Math.max(0, a - Math.round(w / 3)), a + Math.ceil(w / 2)].map(i => s.pos[i].l);
  },
  gKey = b => RECIPES[b?.rk]?.gk || b?.gk || b?.method;

/* ---------- roast levels ---------- */
const ROAST = {
  light: { n: 'Light', l: 'light roast', t: [94, 100], d: 99 },
  omni: { n: 'Omni', l: 'omni roast', t: [92, 98], d: 95 },
  medium: { n: 'Medium', l: 'medium roast', t: [90, 95], d: 93 },
  espresso: { n: 'Espresso', l: 'espresso roast', t: [88, 94], d: 91 },
  dark: { n: 'Dark', l: 'dark roast', t: [84, 90], d: 88 }
};
const RORD = Object.keys(ROAST),
  RKEYS = ['light', 'medium', 'dark', 'omni', 'espresso']
    .filter(k => ROAST[k])
    .concat(RORD.filter(k => !['light', 'medium', 'dark', 'omni', 'espresso'].includes(k)));
// Erwin 22 Dec: roast depends on the coffee, not the roaster, so no roaster-level guess. Unknown stays unknown.
function roastInfo(roaster, coffee, note) {
  const c = String(coffee || ''),
    cn = c + ' ' + String(note || ''),
    rn = String(roaster || '').toLowerCase();
  // the user's own choice for this coffee wins
  const mine = S.brews.find(
    b => b.roast && norm(b.coffee) === norm(c) && c && (!roaster || norm(b.roaster) === norm(roaster))
  );
  const g = S.gear.find(
    x =>
      x.kind === 'coffee' &&
      x.roast &&
      norm(x.name) === norm(c) &&
      c &&
      (!roaster || !x.roaster || norm(x.roaster) === norm(roaster))
  );
  let opts = null,
    guess = true;
  if (g && g.roasts && g.roasts.length) {
    opts = g.roasts;
    guess = false;
  }
  if (!opts) {
    const k = shopInfoC().get(norm(roaster) + '|' + norm(c))?.roast;
    if (k && ROAST[k]) opts = [k];
  }
  if (!opts) {
    if (/espresso/i.test(cn)) opts = ['espresso'];
    else if (/filter/i.test(cn)) opts = ['light'];
    else if (/\bdark\b/i.test(cn)) opts = ['dark'];
    else if (/\bmedium\b/i.test(cn)) opts = ['medium'];
  }
  const pick = (mine && mine.roast) || (g && g.roast) || '';
  return { opts: opts || [], def: pick || (opts && opts[0]) || '', mine: !!pick, guess };
}
function roastTemp(method, roast) {
  const m = METHODS[method] || METHODS.other;
  if (m.temp == null) return null;
  const r = ROAST[roast];
  if (!r) return m.temp;
  return roast === 'light' ? Math.max(r.t[0], Math.min(r.t[1], m.temp)) : r.d;
} // light: as hot as the method allows (Hoffmann; Erwin kept this 20 Dec)
