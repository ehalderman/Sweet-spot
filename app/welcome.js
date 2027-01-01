// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// The welcome pop-up, and the equipment questions after the first brew

const CUP =
  '<svg viewBox="32 46 142 112" aria-hidden="true"><path d="M36 52h104v56a44 44 0 0 1-44 44h-16a44 44 0 0 1-44-44z" fill="#fff"/><path d="M138 70h8a20 20 0 0 1 0 42h-10" fill="none" stroke="#fff" stroke-width="14"/><path d="M58 112L88 82L118 112" fill="none" stroke="#cf5a12" stroke-width="16"/></svg>';
let wMore = false;
const WEL_HIDE = ['phin'];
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
const GEARQ = 'ss.gearq'; /* '1' = ask about the equipment after the first brew, '0' = asked */
function gearQ(v) {
  try {
    if (v == null) return localStorage.getItem(GEARQ);
    localStorage.setItem(GEARQ, v);
  } catch (e) {}
  return null;
}
/* One message for new people, and straight to a recipe (Erwin, 1 Jan 2027). It replaces the beta message and the equipment questions that came first */
function showWelcome(force) {
  if (welcomeOpen()) return;
  if (!force && !needsSetup()) return;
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
    gearQ('1');
    close();
    track('setup_done', { how }); /* = past the welcome, so the funnel in Usage stats goes on counting */
    if (how === 'pick') location.hash = 'suggestions';
  };
  o.querySelector('#wpick').onclick = () => fin('pick');
  o.querySelector('#wlook').onclick = () => fin('look');
}
/* After the first brew, back on home: methods + grinder, once. Also for people who came in on a recipe page and never saw the welcome. true = it shows */
let gearShown = false;
function askGear() {
  const force = !gearShown && /[?&]pop=equip\b/.test(location.search);
  if (!force) {
    if (navigator.webdriver && !/welcome/.test(location.search)) return false;
    if (welcomeOpen() || view !== 'home' || document.querySelector('.modal,#menu,.fbo')) return false;
    if (gearQ() === '0' || (gearQ() !== '1' && S.prof.done)) return false;
    if (S.prof.grinders.length && !noMethods()) return false;
    if (!everSaved() && !Object.keys(popState().fin).length) return false;
  } else if (welcomeOpen()) return true;
  S.brews.forEach(b => autoMethod(b.method)); /* what they already brewed with is on */
  gearShown = true;
  showGear();
  return true;
}
function showGear() {
  const [o, close] = welBox();
  const draw = () => {
    const mm = myMethods(),
      ex = S.prof.extra || [];
    o.innerHTML = `<div class="mbox setup"><button type="button" class="wx" id="wskip" aria-label="Skip for now">×</button>
     <h2 id="welh">What do you use?</h2>
     <p class="il">Tell us once, and the recipes show a grind setting for your grinder.</p>
     <div><h3>What do you brew with?</h3><div class="seg" id="pm">${DEVICES.filter(
       k => !MORE_M.includes(k) || mm.includes(k) || WEL_HIDE.includes(k)
     )
       .map(k => {
         const hide = WEL_HIDE.includes(k) && !mm.includes(k) && !wMore;
         return `<button type="button" data-m="${k}" class="${mm.includes(k) ? 'on' : ''}" aria-pressed="${mm.includes(k)}"${hide ? ' hidden' : ''}>${esc(METHODS[k].name)}</button>`;
       })
       .join(
         ''
       )}${ex.map(x => `<button type="button" class="on" disabled>${esc(x)}</button>`).join('')}${methodFieldHTML(pmOpen)}</div>
     ${machHTML()}
     ${fmHTML()}
     <div><h3>Which grinder do you use?</h3>${grinderPickHTML(true)}</div>
     <div class="wbt"><button type="button" class="btn" id="wsave">Save to My equipment</button></div>
     <p class="in">You can change this any time in My equipment.</p></div>`;
    o.querySelectorAll('#pm [data-m]').forEach(
      b =>
        (b.onclick = () => {
          const k = b.dataset.m,
            on = S.prof.methods.includes(k),
            nm = needMach(k);
          if (!on) fmKeep(k);
          S.prof.methods = on ? S.prof.methods.filter(x => x !== k) : [...S.prof.methods, k];
          mRemoved(k, on);
          saveProf();
          if (k === 'espresso' || k === 'moccamaster') {
            draw();
            if (nm) openMach(k);
            return;
          }
          b.classList.toggle('on', !on);
          b.setAttribute('aria-pressed', !on);
        })
    );
    methodFieldWire(draw);
    grinderPickWire(draw);
    machWire(draw);
    fmWire(draw);
    {
      const pa = o.querySelector('#pmadd');
      if (pa && !wMore && o.querySelector('#pm [data-m][hidden]')) {
        const orig = pa.onclick;
        pa.onclick = () => {
          wMore = true;
          o.querySelectorAll('#pm [data-m][hidden]').forEach(x => (x.hidden = false));
          orig();
        };
      }
    }
    const fin = how => {
      if (how !== 'skip') grinderCommitTyped();
      gearQ('0');
      const p = popState();
      p.seen.gear = p.last = Date.now(); /* the smaller pop-up asks the same */
      popSave(p);
      S.prof.done = 1;
      saveProf();
      close();
      track('gear_done', {
        skip: how === 'skip',
        m: S.prof.methods.length,
        g: S.prof.grinders.length,
        x: (S.prof.extra || []).length
      });
      if (view === 'home') route();
      if (how === 'save') toast('Saved in My equipment.');
    };
    o.querySelector('#wsave').onclick = () => fin('save');
    o.querySelector('#wskip').onclick = () => fin('skip');
  };
  draw();
}
