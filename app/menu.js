// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Fast taps, links from emails, the menu, the search bar with filters

/* Tapping fast while a page changes (Erwin, 31 Dec). Two taps don't count: a finger that came down on the page before, and a second tap on the same spot right after the page changed (‹ on the next page sits right under it) */
{
  let last = null,
    down = null,
    at = 0;
  addEventListener('hashchange', () => {
    at = performance.now();
  });
  addEventListener(
    'touchstart',
    e => {
      const t = e.touches[0],
        n = performance.now();
      down = {
        x: t.clientX,
        y: t.clientY,
        h: location.href,
        twice: !!last && n - at < 400 && at >= last.t && Math.hypot(t.clientX - last.x, t.clientY - last.y) < 40
      };
    },
    { passive: true, capture: true }
  );
  addEventListener(
    'pointerdown',
    e => {
      if (e.pointerType === 'mouse') down = null;
    },
    true
  );
  addEventListener(
    'click',
    e => {
      const d = down;
      down = null;
      if (!d || !e.detail) return;
      if (d.twice || d.h !== location.href) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      last = { x: d.x, y: d.y, t: performance.now() };
    },
    true
  );
}
/* swipe in from the left edge to go back. Never ours and the phone's own at the same time, that went back two pages (Erwin, 20 and 22 Dec).
   - Safari tab on an iPhone or iPad: Safari does it, we do nothing.
   - Home-screen app on an iPhone or iPad: ours. After the phone's own swipe taps reacted slowly there (Erwin, 23 Dec), so we stop that one
     (preventDefault on the first touch) and go back ourselves. If the phone won't let us stop it, we do nothing.
   - Everywhere else: ours. */
{
  let sx = null,
    sy = 0,
    ly = 0,
    href = '',
    tgt = null,
    mv = 0;
  const ios = IOS && window.top === window,
    own = ios && isPWA(),
    EDGE = 28,
    FAR = 70;
  const back = () => (history.length > 1 ? history.back() : (location.hash = 'home'));
  const end = () => {
    sx = null;
  };
  if (!ios) {
    addEventListener(
      'touchstart',
      e => {
        const t = e.touches[0];
        sx = t.clientX < EDGE && !document.body.classList.contains('is-home') ? t.clientX : null;
        sy = t.clientY;
        href = location.href;
      },
      { passive: true }
    );
    addEventListener(
      'touchend',
      e => {
        if (sx == null) return;
        const t = e.changedTouches[0];
        if (location.href === href && t.clientX - sx > FAR && Math.abs(t.clientY - sy) < 60) back();
        sx = null;
      },
      { passive: true }
    );
  }
  if (own) {
    addEventListener(
      'touchstart',
      e => {
        end();
        const t = e.touches[0];
        if (e.touches.length > 1 || t.clientX >= EDGE || !e.cancelable || e.target.closest?.('input,textarea,select'))
          return;
        e.preventDefault();
        sx = t.clientX;
        sy = ly = t.clientY;
        mv = 0;
        tgt = e.target;
        href = location.href;
      },
      { passive: false }
    );
    addEventListener(
      'touchmove',
      e => {
        if (sx == null) return;
        const t = e.touches[0],
          dx = t.clientX - sx,
          dy = t.clientY - sy;
        if (!mv && Math.max(Math.abs(dx), Math.abs(dy)) > 8)
          mv = Math.abs(dx) > Math.abs(dy) ? 1 : 2; /* 1 = going back, 2 = scrolling */
        if (mv === 2 && app.contains(tgt)) app.scrollTop -= t.clientY - ly;
        ly = t.clientY;
      },
      { passive: true }
    );
    addEventListener(
      'touchend',
      e => {
        if (sx == null) return;
        const t = e.changedTouches[0],
          go = mv === 1 && t.clientX - sx > FAR && location.href === href,
          el = !mv && tgt;
        end();
        if (go) back();
        else if (el && location.href === href)
          el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      },
      { passive: true }
    ); /* stopping the first touch also stops the tap, so give it back */
    addEventListener('touchcancel', end, { passive: true });
  }
  addEventListener('touchstart', () => {}, { passive: true });
} /* iPhones only show :active when the page listens for touches */
(function () {
  const h = location.hash;
  if (!/access_token=|error_description=/.test(h)) return;
  const p = new URLSearchParams(h.slice(1));
  if (p.get('access_token')) {
    sessFrom({
      access_token: p.get('access_token'),
      refresh_token: p.get('refresh_token'),
      expires_in: p.get('expires_in'),
      expires_at: +p.get('expires_at') || 0
    });
    acctMode = p.get('type') === 'recovery' ? 'newpw' : '';
    sbFetch('/auth/v1/user')
      .then(u => {
        if (SESS && u) {
          SESS.email = u.email;
          SESS.uid = u.id;
          setSess(SESS);
        }
        syncNow();
        const un = acctMode === 'newpw' && view === 'account' && document.querySelector('#username');
        if (un) {
          un.value = SESS?.email || '';
          un.closest('.fld').hidden = !un.value;
        } else if (view === 'account') renderAccount();
      })
      .catch(() => {});
    setTimeout(
      () => toast(acctMode === 'newpw' ? 'Choose a new password.' : 'Email confirmed. You are logged in.'),
      300
    );
  } else setTimeout(() => toast((p.get('error_description') || 'That link did not work.').replace(/\+/g, ' ')), 300);
  history.replaceState(history.state, '', location.pathname + location.search + '#account');
})();
/* ---------- ☰ menu (Erwin 21 Dec): the top bar is only the logo, Feedback and ☰; every page lives in the menu ---------- */
let ADM = null;
/* a row: address, name, is it the open page, small text, 1 = not everyone sees it: orange (Erwin, 2 Jan 2027) */
const MENU = () => [
  /* Erwin 21 Dec: same order as home; Find coffee moves to the lower part */ ['home', 'Home', h => h === 'home'],
  ['log', 'Log a brew', h => h === 'log'],
  ['suggestions', 'Recipe suggestions', (h, s) => s === 's'],
  ['my-brews', 'My Brews', (h, s) => s === 'm' && !/^(log|my-coffees)$/.test(h)],
  ...(photoWas() ? [['my-coffees', 'My coffees', h => h === 'my-coffees', '', 1]] : []),
  null,
  ['school', 'Brew school', h => /^school(-|$)/.test(h)],
  ['coffees', 'Find coffee', (h, s) => s === 'c'],
  ['profile', 'My equipment', h => h === 'profile'],
  ['account', SESS ? 'My account' : 'Log in / Sign up', h => h === 'account'],
  ['@fb', 'Send feedback', () => false],
  [
    'settings',
    'Settings',
    h => /^(settings|country|release-notes|privacy)$/.test(h)
  ] /* Erwin 23 Dec: the menu got crowded, so what people rarely need has its own page */,
  ['share', 'Share Cupgrade', h => h === 'share'],
  ...ownRows()
];
/* only for the owner: usage stats, and the cafe part (cafe.html, a page of its own) once it is switched on in Settings (Erwin, 25 Dec: hidden from everyone else for now) */
const cafeOn = () => {
  try {
    return localStorage.getItem('ss.cafe') === '1';
  } catch (e) {
    return false;
  }
};
const ownRows = () =>
  ADM && SESS
    ? [
        ['stats', 'Usage stats', h => h === 'stats', '', 1],
        ...(cafeOn() ? [['cafe.html', 'Cupgrade Cafe', () => false, '', 1]] : [])
      ]
    : [];
const askOwner = () =>
  sbFetch('/rest/v1/rpc/is_admin', { method: 'POST', body: '{}' }).then(a => {
    ADM = a === true;
  });
function menuSec(h) {
  return /^(recipe-|suggestions|more$|method-|easy-|matcha|cacao|mate$|mate-for-|icedtea|champion)/.test(h)
    ? 's'
    : /^(coffees|coffee-|roaster-)/.test(h)
      ? 'c'
      : /^(my-brews|my-coffees|mine-|log|brew-|edit-|dial-)/.test(h)
        ? 'm'
        : '';
}
function openMenu() {
  if (document.getElementById('menu')) return closeMenu();
  const h = (location.hash || '#home').slice(1),
    s = menuSec(h),
    b = $('#mnb');
  const row = it =>
    !it
      ? '<li class="mnd" aria-hidden="true"></li>'
      : `<li${it[4] ? ' class="own"' : ''}><a href="${it[0] === '@fb' ? '#' : /\.html$/.test(it[0]) ? it[0] : '#' + it[0]}"${it[0] === '@fb' ? ' data-fb="1"' : ''}${it[2](h, s) ? ' aria-current="page"' : ''}><span>${esc(it[1])}${it[3] ? `<small>${esc(it[3])}</small>` : ''}</span>${it[0] === '@fb' ? FB_SVG.replace('<svg ', '<svg class="mnfb" ') : CHEV}</a></li>`;
  const m = document.createElement('div');
  m.id = 'menu';
  m.className = 'mnu';
  m.setAttribute('role', 'dialog');
  m.setAttribute('aria-modal', 'true');
  m.setAttribute('aria-label', 'Menu');
  m.innerHTML = `<nav class="mnp"><div class="mnh"><b>Menu</b><button type="button" class="mnx" aria-label="Close menu"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg></button></div>
   <ul>${MENU().map(row).join('')}</ul>
   <p class="mnv">Cupgrade beta ${APPV} · ${APPD}<br>© 2026 Erwin Halderman</p></nav>`;
  document.body.appendChild(m);
  document.body.classList.add('mnon');
  b.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => m.classList.add('in'));
  m.addEventListener('click', e => {
    if (e.target === m || e.target.closest('.mnx')) return closeMenu();
    const a = e.target.closest('a');
    if (!a) return;
    if (a.dataset.fb) {
      e.preventDefault();
      closeMenu();
      setTimeout(openFeedback, 240);
      return;
    }
    if (a.getAttribute('href') === location.hash || (a.getAttribute('href') === '#home' && !location.hash)) {
      e.preventDefault();
      closeMenu();
    }
  });
  m.querySelector('[aria-current]')?.focus({ preventScroll: true });
  track('menu_open', { p: h.slice(0, 20) });
  /* owner check: a failed one (slow connection) is tried again while the menu is open, and at the next opening (Erwin 23 Dec). The row joins the open menu; reopening it looked like a jump (Erwin 22 Dec) */
  if (!SESS) ADM = null;
  const chk = left =>
    askOwner()
      .then(() => {
        if (m.isConnected && !m.querySelector('a[href="#stats"]'))
          m.querySelector('ul').insertAdjacentHTML('beforeend', ownRows().map(row).join(''));
      })
      .catch(() => {
        if (left && m.isConnected) setTimeout(() => m.isConnected && SESS && chk(left - 1), 1500);
      });
  if (SESS && ADM === null) chk(3);
}
function closeMenu(now) {
  const m = document.getElementById('menu');
  if (!m) return;
  document.body.classList.remove('mnon');
  $('#mnb')?.setAttribute('aria-expanded', 'false');
  if (now) return m.remove();
  m.classList.remove('in');
  setTimeout(() => m.remove(), 220);
}
addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('menu')) closeMenu();
});
addEventListener('hashchange', () => closeMenu());
const CHEV =
  '<svg class="chev" viewBox="0 0 28 44" aria-hidden="true"><path d="M4 5l17 17L4 39" fill="none" stroke="#c5540f" stroke-width="9"/></svg>';
const FIND_SVG =
  '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M13 13l5.5 5.5" stroke="currentColor" stroke-width="2.2"/></svg>';
const FILTER_SVG =
  '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 6h18M6 12h12M10 18h4" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg>';

/* ---------- search bar with a filter icon on the right; the icon opens a filter sheet (Erwin 21 Dec) ---------- */
function searchBar(id, ph, label) {
  return `<div class="sbar"><input class="search" id="${id}" type="search" placeholder="${esc(ph)}" aria-label="${esc(label)}" autocomplete="off" autocorrect="off" spellcheck="false"><button type="button" class="fbtn" id="${id}-f" aria-label="Filters">${FILTER_SVG}<b class="fbn" hidden></b></button></div>`;
}
/* groups: [{k,t,opts:[[value,label]],one}] ; st: {k:Set} ; count(st) returns how many results the choice gives */
function filterSheet(title, groups, st, count, apply) {
  const cur = {};
  groups.forEach(g => (cur[g.k] = new Set(st[g.k] || [])));
  const m = document.createElement('div');
  m.className = 'modal fsh';
  m.setAttribute('role', 'dialog');
  m.setAttribute('aria-modal', 'true');
  m.setAttribute('aria-label', title);
  m.innerHTML = `<div class="mbox"><div class="row fsh-h"><h2>${esc(title)}</h2><button type="button" class="lnk" id="fs-clr">Clear all</button></div>
   <div class="fsb">${groups.map(g => `<div class="fsg"><span class="lh">${esc(g.t)}</span><div class="seg" data-g="${g.k}">${g.opts.map(([v, l]) => `<button type="button" data-v="${esc(v)}" aria-pressed="false">${esc(l)}</button>`).join('')}</div></div>`).join('')}</div>
   <div class="row"><button type="button" class="btn" id="fs-go"></button></div></div>`;
  document.body.appendChild(m);
  const paint = () => {
    m.querySelectorAll('.seg').forEach(sg =>
      sg.querySelectorAll('button').forEach(b => {
        const on = cur[sg.dataset.g].has(b.dataset.v);
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on);
      })
    );
    const n = count(cur);
    m.querySelector('#fs-go').textContent = n === 1 ? 'Show 1 result' : 'Show ' + n + ' results';
  };
  m.querySelectorAll('.seg').forEach(sg =>
    sg.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const g = groups.find(x => x.k === sg.dataset.g),
        s = cur[g.k],
        v = b.dataset.v;
      if (s.has(v)) s.delete(v);
      else {
        if (g.one) s.clear();
        s.add(v);
      }
      paint();
    })
  );
  m.querySelector('#fs-clr').onclick = () => {
    groups.forEach(g => cur[g.k].clear());
    paint();
  };
  const done = () => {
    m.remove();
    apply(cur);
  };
  m.querySelector('#fs-go').onclick = done;
  m.addEventListener('click', e => {
    if (e.target === m) done();
  });
  paint();
}
function filterBadge(id, st) {
  const n = Object.values(st).reduce((a, s) => a + s.size, 0),
    b = document.querySelector('#' + id + '-f .fbn'),
    btn = document.querySelector('#' + id + '-f');
  if (!b) return;
  b.hidden = !n;
  b.textContent = n;
  btn.classList.toggle('on', !!n);
  btn.setAttribute('aria-label', n ? `Filters, ${n} on` : 'Filters');
}
