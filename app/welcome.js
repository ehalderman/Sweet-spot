// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// The welcome pop-up, and the question about a missing grinder or machine after a brew

const CUP =
  '<svg viewBox="32 46 142 112" aria-hidden="true"><path d="M36 52h104v56a44 44 0 0 1-44 44h-16a44 44 0 0 1-44-44z" fill="#fff"/><path d="M138 70h8a20 20 0 0 1 0 42h-10" fill="none" stroke="#fff" stroke-width="14"/><path d="M58 112L88 82L118 112" fill="none" stroke="#cf5a12" stroke-width="16"/></svg>';
function welcomeOpen() {
  return !!document.getElementById('welp');
}
/* the pop-up itself, over home. Returns the box and what closes it */
function welBox() {
  const o = document.createElement('div');
  o.className = 'modal welp';
  o.id = 'welp';
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-modal', 'true');
  o.setAttribute('aria-labelledby', 'welh');
  document.body.appendChild(o);
  document.body.classList.add('welon');
  return [
    o,
    () => {
      o.remove();
      document.body.classList.remove('welon');
    }
  ];
}
/* One message for new people, and straight to a recipe (Erwin, 1 Jan 2027). It replaces the beta message and the equipment questions that came first */
function showWelcome(force) {
  if (welcomeOpen()) return;
  if (!force && !needsSetup()) return;
  /* the address says #welcome only to open it. Left there, every redraw would bring it back */
  if (location.hash === '#welcome') {
    history.replaceState(history.state, '', location.pathname + location.search + '#home');
    ATH = 'home';
  }
  const [o, close] = welBox();
  track('welcome_seen');
  o.innerHTML = `<div class="mbox setup">
     <div class="ib">${CUP}<span>Welcome to Cupgrade</span></div>
     <h2 id="welh">Ready for a <i>Cupgrade</i>?</h2>
     <p class="tagl">Better cups, one brew at a time</p>
     <p class="il">Pick a recipe and we guide you step by step. Then tell us how it tasted, and the next cup gets better.</p>
     <div class="wbt"><button type="button" class="btn" id="wpick">Pick a recipe ›</button><button type="button" class="btn alt" id="wlook">Look around first</button></div>
     <p class="in">This is an early version. Found a bug or have an idea? Tap the orange button at the top. Erwin</p></div>`;
  const fin = how => {
    S.prof.done = 1;
    saveProf();
    close();
    track('setup_done', { how }); /* = past the welcome, so the funnel in Usage stats goes on counting */
    if (how === 'pick') location.hash = 'suggestions';
  };
  o.querySelector('#wpick').onclick = () => fin('pick');
  o.querySelector('#wlook').onclick = () => fin('look');
}
/* One question about what is missing for the brew they just made, when they come back to home (Erwin, 1 Jan 2027: make these pop-ups very specific).
   Never because someone logged in or opened the app, each question once, and only one per brew. Preview: ?pop=grinder, ?pop=machine, ?pop=filter */
let brewed = null,
  gearPre = true;
function justBrewed(name, rk, props) {
  if (name === 'brew_saved') brewed = { m: props.m, g: props.g };
  else if (/^(recipe_done|easy_done|shot_timed)$/.test(name)) brewed = { m: (RECIPES[rk] || {}).method };
}
const GEARN = { espresso: 'espresso', moccamaster: 'filter coffee', phin: 'phin coffee', coldbrew: 'cold brew' };
const GEARQ = {
  /* a machine's own grinder is enough for espresso, not for the rest */
  gear: {
    miss: m => m !== 'other' && (m === 'espresso' ? !myGrinders().length && !isCup(myMach()) : noGrinder('')),
    h: m => `Which grinder do you use for your ${GEARN[m] || METHODS[m].name}?`,
    p: 'Then the recipe shows where to set it.',
    html: () => grinderPickHTML(),
    wire: r => grinderPickWire(r)
  },
  mach: {
    miss: m => m === 'espresso' && !myMach(),
    h: () => 'Which espresso machine do you have?',
    p: 'Then the steps and tips fit your machine.',
    html: () => mBoxes('mchi', 'mach', 'espresso machine', [], ''),
    wire: r => machWire(r)
  },
  fm: {
    miss: m => m === 'moccamaster' && (!S.prof.fmach || S.prof.fmach === FMG),
    h: () => 'Which filter machine do you have?',
    p: 'Then the recipe fits your machine.',
    html: () => mBoxes('fmi', 'fmbox', 'filter machine', [], ''),
    wire: r => fmWire(r)
  }
};
/* true = a question shows */
function askGear() {
  const pre =
    gearPre &&
    { grinder: ['gear', 'v60'], machine: ['mach', 'espresso'], filter: ['fm', 'moccamaster'] }[
      (/[?&]pop=(\w+)/.exec(location.search) || [])[1]
    ];
  gearPre = false;
  if (view !== 'home' || welcomeOpen() || document.querySelector('.modal,#menu,.fbo')) return false;
  if (pre) {
    showGear(...pre, true);
    return true;
  }
  if (!brewed) return false;
  const { m, g } = brewed;
  brewed = null;
  if (!METHODS[m]) return false;
  const p = popState(),
    k = ['mach', 'fm', 'gear'].find(k => !p.seen[k] && !(k === 'gear' && g) && GEARQ[k].miss(m));
  if (!k) return false;
  p.seen[k] = p.last = Date.now();
  popSave(p);
  track('pop_seen', { p: 'gear', q: k, m });
  showGear(k, m);
  return true;
}
function showGear(k, m, pre) {
  if (!pre) autoMethod(m);
  const Q = GEARQ[k],
    [o, close] = welBox();
  const fin = how => {
    close();
    if (how === 'save') autoMethod(m);
    if (how === 'save' && !pre) track('pop_tap', { p: 'gear', q: k, m });
    if (view === 'home') route();
    if (how === 'save') toast('Saved in My equipment.');
  };
  /* picking one from the list is the answer, so it closes by itself */
  const draw = () => {
    if (o.innerHTML && !Q.miss(m)) return fin('save');
    o.innerHTML = `<div class="mbox setup"><h2 id="welh">${esc(Q.h(m))}</h2><p class="il">${Q.p}</p><div class="gq1">${Q.html()}</div>
     <div class="wbt"><button type="button" class="btn" id="wsave">Save</button><button type="button" class="btn alt" id="wskip">Not now</button></div></div>`;
    Q.wire(draw);
  };
  draw();
  o.onclick = e => {
    if (e.target.id === 'wskip') return fin('skip');
    if (e.target.id !== 'wsave') return;
    const i = o.querySelector('.gq1 input');
    if (!i.value.trim()) return i.focus();
    if (k === 'gear') {
      grinderCommitTyped();
      draw();
    } else i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  };
}
