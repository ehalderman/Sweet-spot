// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Which page shows (route), the steps and the bottom bar, going back, the toast

/* ---------- router ---------- */
let view = 'home',
  timer = null,
  beepCtx = null;
/* one sound for every timer. iPhones can't vibrate, and only allow sound that started with a tap: call soundOn() from a tap */
function soundOn() {
  try {
    beepCtx = beepCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (beepCtx.state !== 'running') beepCtx.resume()?.catch?.(() => {});
  } catch (e) {}
}
function beep() {
  try {
    navigator.vibrate && navigator.vibrate(200);
  } catch (e) {}
  try {
    if (!beepCtx) return;
    const o = beepCtx.createOscillator(),
      g = beepCtx.createGain();
    o.frequency.value = 880;
    g.gain.value = 0.08;
    o.connect(g).connect(beepCtx.destination);
    o.start();
    o.stop(beepCtx.currentTime + 0.15);
  } catch (e) {}
}
const app = $('#app');
/* searching with the keyboard open (Erwin, 26 Dec): on an iPad in landscape hardly any list was left. The logo bar goes away (kb), and on Find coffee and My Brews the title too (kbs), so the field sits on top.
   Scrolling the results closes the keyboard. Everything comes back once the page stands still, with the results in the same place. In pop-ups there is no logo bar to hide. */
{
  const vv = window.visualViewport,
    C = document.body.classList;
  let off = 0;
  const kind = () => {
      const a = document.activeElement;
      return !a || !app.contains(a) ? 0 : a.matches('.search') ? 2 : a.matches('[role=combobox]') ? 1 : 0;
    },
    up = () => vv && document.documentElement.clientHeight - vv.height * vv.scale >= 120;
  const back = () => {
    off = 0;
    if (up() && kind()) return;
    const big = C.contains('kbs'),
      y = app.getBoundingClientRect().top + app.clientHeight / 2,
      x = big && app.scrollTop > 0 ? document.elementFromPoint(innerWidth / 2, y) : null,
      t = x?.getBoundingClientRect().top;
    C.remove('kb', 'kbs');
    if (x && app.contains(x)) app.scrollTop += x.getBoundingClientRect().top - t;
  };
  const wait = () => {
    clearTimeout(off);
    off = setTimeout(back, 250);
  };
  const look = () => {
    const k = up() ? kind() : 0;
    if (!k) return C.contains('kb') && !off ? wait() : undefined;
    clearTimeout(off);
    off = 0;
    C.add('kb');
    if (k === 2 && !C.contains('kbs')) {
      C.add('kbs');
      window.scrollTo(0, 0);
      if (!app.querySelector('.fctop')) app.scrollTop = 0;
    } else if (k === 1) C.remove('kbs');
  };
  vv?.addEventListener('resize', look);
  app.addEventListener('focusin', look);
  app.addEventListener('focusout', () => setTimeout(look, 50));
  app.addEventListener(
    'scroll',
    () => {
      if (off) wait();
    },
    { passive: true }
  );
  app.addEventListener(
    'touchmove',
    e => {
      if (off) wait();
      if (C.contains('kbs') && kind() === 2 && !e.target.closest('.sbar')) document.activeElement.blur();
    },
    { passive: true }
  );
  addEventListener('hashchange', () => {
    clearTimeout(off);
    off = 0;
    C.remove('kb', 'kbs');
  });
}
/* ---------- flow: steps on top, a bar with back and the way on at the bottom (Erwin, 25 Dec); swipe sideways between steps ---------- */
let flow = null;
/* the bar: back = [step, label], or ['', label, id] for a button that does its own thing. Its buttons sit in the panel they belong to, so they come and go with it */
const bbar = (back, act) =>
  `<div class="bbar"><div>${back ? `<button type="button" class="bbk"${back[0] ? ` data-go="${back[0]}"` : ''}${back[2] ? ` id="${back[2]}"` : ''}>‹ ${back[1]}</button>` : ''}<span class="bba">${act}</span></div></div>`;
/* quiet = black outline, for a page that already has its own orange button */
const goBtn = (to, l, quiet) =>
  `<button type="button" class="btn${quiet ? ' ghost' : ''}" data-go="${to}">${l} ›</button>`;
function setSteps(names, labels, cur, go, filled) {
  flow = names ? { names, labels, cur, go } : null;
  if (!names) return;
  const ci = names.indexOf(cur),
    bar = app.querySelector('.stages'),
    hd = app.querySelector('.rhead');
  if (bar.parentNode !== hd) {
    hd.appendChild(bar);
    bar
      .querySelectorAll('button+button')
      .forEach(b => b.insertAdjacentHTML('beforebegin', '<i class="sl2" aria-hidden="true"></i>'));
  }
  bar.querySelectorAll('.sl2').forEach((l, i) => l.classList.toggle('dn', i < ci));
  bar.querySelectorAll('button').forEach(b => {
    const i = names.indexOf(b.dataset.p);
    if (i < 0) return;
    const done = i < ci && (!filled || filled(b.dataset.p));
    b.classList.toggle('done', done);
    b.classList.toggle('cur', i === ci);
    b.innerHTML = `<span class="sn" aria-hidden="true">${done ? '✓' : i + 1}</span><span>${esc(labels[b.dataset.p])}</span>`;
    b.setAttribute('aria-label', `Step ${i + 1}: ${labels[b.dataset.p]}${done ? ', done' : ''}`);
  });
}
const stepAt = o => {
  if (!flow) return null;
  const i = flow.names.indexOf(flow.cur) + o;
  return flow.names[i] || null;
};
app.addEventListener('click', e => {
  const b = e.target.closest('.bbar [data-go]');
  if (b && flow) flow.go(b.dataset.go);
});
{
  let x0 = null,
    y0 = 0,
    dx = 0,
    dy = 0;
  app.addEventListener(
    'touchstart',
    e => {
      dx = dy = 0;
      const t = e.touches[0];
      if (
        !flow ||
        t.clientX < 28 ||
        e.target.closest('.wheel,.strip,input,textarea,select,.cbx,.stages,.bbar,.gauge,.wheels')
      ) {
        x0 = null;
        return;
      }
      x0 = t.clientX;
      y0 = t.clientY;
    },
    { passive: true }
  );
  app.addEventListener(
    'touchmove',
    e => {
      if (x0 == null) return;
      const t = e.touches[0];
      dx = t.clientX - x0;
      dy = y0 - t.clientY;
    },
    { passive: true }
  );
  app.addEventListener(
    'touchend',
    () => {
      if (x0 == null) return;
      x0 = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        const n = stepAt(dx < 0 ? 1 : -1);
        if (n) flow.go(n);
      }
    },
    { passive: true }
  );
}

function route() {
  if (location.hash !== '#brew-' + JUST) JUST = '';
  stopTimer(true);
  flow = null;
  trailPush();
  askPhoto();
  document.body.classList.remove('wel');
  const h = (location.hash || '#home').slice(1);
  const sec =
    menuSec(h) ||
    (/^(profile|account|stats|settings|privacy|release-notes|country|share|school.*)$/.test(h) ? 'p' : '');
  document.body.classList.toggle('is-home', !sec);

  if (h !== 'home' && h !== 'welcome' && welcomeOpen()) {
    document.getElementById('welp').remove();
    document.body.classList.remove('welon');
  }
  if (h === 'account') {
    view = 'account';
    return renderAccount();
  }
  if (h === 'settings') {
    view = 'settings';
    return renderSettings();
  }
  if (h === 'country') {
    view = 'country';
    return renderCountry();
  }
  if (h === 'share') {
    view = 'share';
    return renderShare();
  }
  if (/^school(-|$)/.test(h)) {
    view = 'school';
    return renderSchool(h);
  }
  if (h === 'privacy') {
    view = 'privacy';
    return renderPrivacy();
  }
  if (h === 'release-notes') {
    view = 'notes';
    return renderNotes();
  }
  if (h === 'stats') {
    view = 'stats';
    return renderStats();
  }
  if (h.startsWith('recipe-') && RECIPES[h.slice(7)]) {
    view = 'recipe';
    track('recipe_view', { rk: h.slice(7) });
    return RECIPES[h.slice(7)].method === 'espresso' ? renderEspresso(h.slice(7)) : renderRecipe(h.slice(7));
  }
  if (h.startsWith('dial-')) {
    const b = S.brews.find(x => x.id === h.slice(5));
    view = 'dial';
    if (b) return renderDial(b);
    return renderMy();
  }
  if (h === 'matcha') {
    view = 'matcha';
    track('method_open', { m: 'matcha' });
    return renderMatcha();
  }
  if (h.startsWith('matcha-') && MATCHA[h.slice(7)]) {
    view = 'matcha';
    track('recipe_view', { rk: h.slice(7) });
    return renderMatchaRecipe(h.slice(7));
  }
  if (h === 'icedtea') {
    view = 'tea';
    return renderTea();
  }
  if (h.startsWith('icedtea-') && Object.hasOwn(TEA, h.slice(8))) {
    view = 'tea';
    track('tea_view', { w: h.slice(8) });
    return renderTeaRecipe(h.slice(8));
  }
  if (h === 'cacao') {
    view = 'cacao';
    track('cacao_view', {});
    return renderCacao();
  }
  if (h === 'mate' || h.startsWith('mate-for-')) {
    view = 'mate';
    track('mate_view', {});
    return renderMate(mateFor(h));
  }
  if (h === 'championships') {
    view = 'champs';
    track('champ_open', {});
    return renderChamps();
  }
  if (h.startsWith('champion-') && wacOf(h.slice(9))) {
    view = 'champ';
    track('champ_view', { y: +h.slice(9) });
    return renderChamp(wacOf(h.slice(9)));
  }
  if (h === 'suggestions') {
    view = 'suggestions';
    return renderSuggestions();
  }
  if (h === 'more') {
    view = 'more';
    return renderMore();
  }
  if (h === 'coffees') {
    if (view !== 'coffees') track('find_open', {});
    FCback = WASBACK || view === 'coffee' || view === 'roaster';
    if (!FCback) FCROWS = null;
    view = 'coffees';
    return renderCoffees();
  }
  if (h.startsWith('roaster-')) {
    view = 'roaster';
    let n = h.slice(8);
    try {
      n = decodeURIComponent(n);
    } catch (e) {}
    return renderRoaster(n);
  }
  if (h.startsWith('coffee-')) {
    view = 'coffee';
    return renderCoffee(h.slice(7));
  }
  if (h.startsWith('method-') && ORDER.some(k => RECIPES[k].method === h.slice(7))) {
    const d = h.slice(7),
      one = devItem(d).h;
    view = 'method';
    track('method_open', { m: d });
    if (one !== h) return swapTo(one);
    /* one recipe: no page to choose on */ renderMethod(d);
    if (MILKGO) {
      MILKGO = false;
      const k = app.querySelector('.milkd');
      if (k) SCROLLTO = k.getBoundingClientRect().top - app.getBoundingClientRect().top;
    }
    return;
  }
  if (h.startsWith('easy-') && RECIPES[h.slice(5)]) {
    const k = h.slice(5);
    if (easyKey(RECIPES[k].method) !== k) return swapTo('recipe-' + k);
    view = 'easy';
    return renderEasy(k);
  }
  if (h === 'profile') {
    view = 'profile';
    return renderProfile();
  }
  if (h === 'my-coffees') {
    view = 'my-coffees';
    return renderBags();
  }
  if (h === 'my-brews') {
    view = 'my-brews';
    return renderMy();
  }
  if (h.startsWith('mine-')) {
    const b = S.brews.find(x => x.id === h.slice(5));
    view = b ? 'mine' : 'my-brews';
    return b ? renderMine(b) : renderMy();
  }
  if (h === 'log') {
    view = 'log';
    return renderLog(null);
  }
  if (h.startsWith('brew-')) {
    const b = S.brews.find(x => x.id === h.slice(5));
    view = 'brew';
    if (b) return b.method === 'matcha' ? renderMatchaBrew(b) : renderBrew(b);
    return renderMy();
  }
  if (h.startsWith('edit-')) {
    const b = S.brews.find(x => x.id === h.slice(5));
    view = 'edit';
    if (b) return b.method === 'matcha' ? renderMatchaBrew(b) : renderLog(b);
    return renderMy();
  }
  view = 'home';
  renderHome();
  setTimeout(() => {
    showWelcome(h === 'welcome');
    if (actShow(actLive())) return;
    /* a brew is waiting: no pop-ups now */ if (askGear())
      return popUsed(); /* one question about the brew they just made */
    whatsNew() ? popUsed() : popNext();
  }, 0);
}
/* Going back returns to where you were on that page; a page you open anew starts at the top (Erwin, 23 Dec).
   Every page in the browser history gets a number. If the page we arrive at already has one, we came back to it. */
let HID = 0,
  WASBACK = false,
  SWAP = false,
  ATH = '';
const SPOT = {},
  hNew = tr => {
    HID = Date.now() + Math.random();
    history.replaceState({ ...history.state, id: HID, tr: tr || [] }, '');
  };
/* Every page also knows the pages before it (tr: [address, title], oldest first), so a ‹ link really goes back instead of opening the page again (Erwin, 31 Dec). swapTo replaces the page we're on, so it isn't one of them */
let TR = [];
const swapTo = h => {
  SWAP = true;
  location.replace('#' + h);
};
/* ‹ Brew school and so on: to the page you came from, with its name. Not to a form or a guide, and not from lesson to lesson: then the link keeps its own page, and goes back to it if it's one of the pages before */
const NOBACK = /^(log|edit-|dial-|easy-|account|welcome|home$)/,
  LESSON = /^school-(start|beans|grind|water|methods|taste)$/;
function backLink() {
  const a = app.querySelector('a.back');
  if (!a || a.dataset.own) return;
  a.dataset.own = a.getAttribute('href').slice(1);
  const p = TR[TR.length - 1],
    h = location.hash.slice(1);
  if (p && p[1] && !NOBACK.test(p[0]) && !(LESSON.test(p[0]) && LESSON.test(h)) && p[0] !== a.dataset.own) {
    a.setAttribute('href', '#' + p[0]);
    a.textContent = '‹ ' + (p[1].length > 30 ? p[1].slice(0, 28).trim() + '…' : p[1]);
  }
}
new MutationObserver(backLink).observe(app, { childList: true });
app.addEventListener('click', e => {
  const a = e.target.closest('a.back');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const h = a.getAttribute('href').slice(1),
    i = TR.findLastIndex ? TR.findLastIndex(x => x[0] === h) : TR.map(x => x[0]).lastIndexOf(h);
  if (i >= 0) {
    e.preventDefault();
    history.go(i - TR.length);
  }
});
/* A newer version is saved on this phone (sw.js says so). It loads when someone opens another page, so nobody notices (Erwin, 1 Jan 2027).
   Only on the way to a plain page: not with a brew going, something just brewed or filled in, or when this browser keeps nothing. Otherwise it waits for the next page */
let FRESH = false;
function freshGo() {
  if (!/^(home|suggestions|more|my-brews|coffees|profile|log|school|method-.+)$/.test(ATH)) return false;
  if (WASBACK || window.NOSTORE || lost() || brewed || pendingDraft || logNew || actShow(actLive())) return false;
  if (document.querySelector('.modal,.fbo,.bgf')) return false;
  FRESH = false;
  try {
    sessionStorage.setItem('ss.upd', '1');
  } catch (e) {}
  /* sw.js answers when it is ready to open the saved copy; no answer: load anyway */
  const ch = new MessageChannel(),
    go = () => {
      clearTimeout(t);
      location.reload();
    },
    t = setTimeout(go, 300);
  ch.port1.onmessage = go;
  navigator.serviceWorker?.controller?.postMessage({ type: 'now' }, [ch.port2]);
  return true;
}
addEventListener('hashchange', () => {
  if (HID) SPOT[HID] = { y: app.scrollTop, s: flow?.cur };
  const id = history.state?.id;
  WASBACK = !!id;
  const was = [ATH, (app.querySelector('h1')?.textContent || '').trim()];
  if (id) {
    HID = id;
    TR = history.state.tr || [];
  } else {
    if (!SWAP) TR = [...TR, was].slice(-20);
    hNew(TR);
  }
  SWAP = false;
  ATH = (location.hash || '#home').slice(1);
  SCROLLTO = 0;
  if (FRESH && freshGo()) return;
  route();
  actBar();
  const o = WASBACK && SPOT[HID];
  WASBACK = false;
  app.scrollTop = SCROLLTO || (o && o.s === flow?.cur ? o.y : 0);
  SCROLLTO = 0;
});
let pendingDraft = null,
  againCtx = null,
  baseRet = null,
  baseBack = null;
const rkOf = b =>
  RECIPES[b.rk] && RECIPES[b.rk].method === b.method
    ? b.rk
    : ORDER.find(k => RECIPES[k].method === b.method && !RECIPES[k].cold) ||
      ORDER.find(k => RECIPES[k].method === b.method) ||
      null;
function againOf(b) {
  const n = b.rated && b.useNext ? b.next || advise(b, b.taste).next : b;
  const v = {
    dose: +n.dose || +b.dose,
    water: +n.water || +b.water,
    temp: n.temp === '' || n.temp == null ? (b.temp === '' ? null : (b.temp ?? null)) : n.temp,
    grind: n.grind || b.grind || '',
    ...(b.cup ? { str: n.str ?? b.str } : {})
  };
  v.ch = {
    str: !!b.cup && +v.str !== +b.str,
    dose: v.dose != +b.dose,
    water: v.water != +b.water,
    temp: v.temp != null && b.temp !== '' && b.temp != null && +v.temp !== +b.temp,
    grind: String(v.grind) !== String(b.grind || '')
  };
  return v;
}
function brewAgain(b) {
  if (b.method === 'matcha') {
    track('brew_again', { rk: b.rk, m: 'matcha' });
    matAgain = { rk: b.rk, mat: b.mat || '', cups: b.cups || 1 };
    location.hash = 'matcha-' + (MATCHA[b.rk] ? b.rk : 'matcha');
    return;
  }
  const v = againOf(b),
    rk = rkOf(b);
  track('brew_again', { rk: rk || '', m: b.method });
  if (b.easy && rk && RECIPES[rk]) {
    easySet(rk, { dose: v.dose, water: v.water });
    location.hash = 'easy-' + rk;
    return;
  }
  if (rk) {
    againCtx = {
      key: rk,
      b,
      dose: v.dose,
      water: v.water,
      temp: v.temp,
      grind: v.grind,
      grinder: b.grinder || '',
      roast: b.roast || ''
    };
    location.hash = 'recipe-' + rk;
    return;
  }
  pendingDraft = {
    method: b.method,
    roaster: b.roaster,
    coffee: b.coffee,
    grinder: b.grinder,
    grind: v.grind,
    dose: v.dose,
    water: v.water,
    temp: v.temp ?? '',
    roast: b.roast || '',
    btime: b.btime || '',
    shot: b.shot || '',
    mx: b.mx || '',
    fmach: b.fmach || '',
    taste: { strength: 0, flavor: 0, finish: 0 },
    rated: false
  };
  location.hash = 'log';
}

/* ---------- toast ---------- */
let tt;
function toast(msg, act, fn) {
  if (lost() && /^(Brew s|S)aved\b/.test(msg)) {
    msg = lostTxt();
    act = 'My account';
    fn = () => (location.hash = 'account');
  }
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${act ? `<button type="button" id="tb">${esc(act)}</button>` : ''}`;
  t.hidden = false;
  if (act)
    $('#tb').onclick = () => {
      t.hidden = true;
      fn();
    };
  clearTimeout(tt);
  tt = setTimeout(() => (t.hidden = true), act ? 6000 : 3000);
}

/* ---------- views ---------- */
/* By date: only the coffee, the method and how it tasted; the amounts are on the brew's own page (Erwin, 27 Dec) */
function brewRow(b) {
  const t = brewTitle(b),
    m = mineMeth(b);
  return `<a class="item" href="#brew-${esc(b.id)}"><span class="ic">${icon(b.method)}</span><span><span class="t">${esc(t)}</span><br><span class="s">${[m === t ? '' : esc(m), b.rated ? `<b class="tst${wasGood(b) ? ' jr' : ''}">${esc(tasteWords(b))}</b>` : ''].filter(Boolean).join(' · ')}</span></span><span class="r"><span class="mut">${esc(fmtShort(b.ts))}</span></span></a>`;
}
const monthOf = b => new Date(b.ts).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
const byMonth = l =>
  l
    .slice()
    .sort((a, b) => b.ts - a.ts)
    .map(
      (b, i, L) => (i && monthOf(b) === monthOf(L[i - 1]) ? '' : `<h2 class="mon">${esc(monthOf(b))}</h2>`) + brewRow(b)
    )
    .join('');
const needsSetup = () =>
  !S.prof.done &&
  !S.brews.length &&
  !S.prof.methods.length &&
  !S.prof.grinders.length &&
  !(navigator.webdriver && !/welcome/.test(location.search));
const pRoot = () => document.getElementById('welp') || app;
/* "Does your espresso machine grind the beans itself?" (Erwin, 21 Dec): asked in the welcome and Profile once Espresso is ticked */
