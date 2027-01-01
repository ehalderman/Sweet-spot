// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// The welcome pop-up and the first brew

/* welcome = one personal pop-up over home (Erwin, 20 Dec, after user research): methods + grinder, then Save or Brew now */
const CUP =
  '<svg viewBox="32 46 142 112" aria-hidden="true"><path d="M36 52h104v56a44 44 0 0 1-44 44h-16a44 44 0 0 1-44-44z" fill="#fff"/><path d="M138 70h8a20 20 0 0 1 0 42h-10" fill="none" stroke="#fff" stroke-width="14"/><path d="M58 112L88 82L118 112" fill="none" stroke="#cf5a12" stroke-width="16"/></svg>';
let wMore = false;
const WEL_HIDE = ['phin'];
function welcomeOpen() {
  return !!document.getElementById('welp');
}
function showWelcome(force) {
  if (welcomeOpen() || document.querySelector('.beta')) return;
  if (!force && !needsSetup()) return;
  const o = document.createElement('div');
  o.className = 'modal welp';
  o.id = 'welp';
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-modal', 'true');
  o.setAttribute('aria-labelledby', 'welh');
  document.body.appendChild(o);
  document.body.classList.add('welon');
  track('welcome_seen');
  const close = () => {
    o.remove();
    document.body.classList.remove('welon');
  };
  const draw = () => {
    const mm = myMethods(),
      ex = S.prof.extra || [];
    o.innerHTML = `<div class="mbox setup"><button type="button" class="wx" id="wskip" aria-label="Skip for now">×</button>
     <div class="ib">${CUP}<span>Welcome to Cupgrade</span></div>
     <h2 id="welh">Ready for a <i>Cupgrade</i>?</h2>
     <p class="tagl">Better cups, one brew at a time</p>
     <p class="il">Tell us how you brew and we’ll help you make every cup better.</p>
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
      S.prof.done = 1;
      saveProf();
      close();
      track('setup_done', {
        skip: how === 'skip',
        how,
        m: S.prof.methods.length,
        g: S.prof.grinders.length,
        x: (S.prof.extra || []).length
      });
      if (how === 'brew') {
        const st = startHref();
        location.hash = st ? st.h.slice(1) : 'suggestions';
      } else {
        if (view === 'home') route();
        if (how === 'save' && !(view === 'home' && firstBrew())) toast('Saved in My equipment.');
      }
    };
    o.querySelector('#wsave').onclick = () => fin('save');
    o.querySelector('#wskip').onclick = () => fin('skip');
  };
  draw();
}
/* Right after the welcome: straight to a first brew (Erwin, 27 Dec). false = no recipe for their methods, so nothing to ask */
const FIRSTN = { espresso: 'espresso', moccamaster: 'filter coffee', frenchpress: 'French press', phin: 'phin coffee' };
function firstBrew() {
  const st = startHref();
  if (!st) return false;
  const n = FIRSTN[st.m] || METHODS[st.m].name,
    m = document.createElement('div');
  m.className = 'modal';
  m.id = 'first';
  m.setAttribute('role', 'dialog');
  m.setAttribute('aria-modal', 'true');
  m.setAttribute('aria-labelledby', 'fbh');
  m.innerHTML = `<div class="mbox"><p id="fbh">Ready for your first ${esc(n)}?</p><small>We guide you step by step${st.m === 'espresso' ? '' : ', with a timer'}.</small><div class="col"><button class="btn" type="button" data-a="1">Make my first ${esc(n)} ›</button><button class="btn alt" type="button" data-a="0">Look around first</button></div></div>`;
  const done = go => {
      m.remove();
      document.removeEventListener('keydown', key);
      track('first_ask', { go, m: st.m });
      if (go) location.hash = st.h.slice(1);
      else toast('Saved in My equipment.');
    },
    key = e => {
      if (e.key === 'Escape') done(false);
    };
  m.addEventListener('click', e => {
    if (e.target === m) return done(false);
    const b = e.target.closest('button[data-a]');
    if (b) done(b.dataset.a === '1');
  });
  document.addEventListener('keydown', key);
  document.body.appendChild(m);
  focusBox(m);
  return true;
}
