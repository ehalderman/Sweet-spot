// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Pop-ups for returning visitors, sharing, Brew school loading, "Something new to try"

/* Pop-ups for returning visitors (Erwin, 23 Dec). Only on home, one per visit, 3 days between two, each shown once, skipped when already done.
   The welcome and "New since your last visit" go first and use up the visit. Order = POPS. Preview: ?pop=equip (the equipment questions, in welcome.js), gear, home, save, acct, rate or share.
   Usage stats counts per pop-up: seen (pop_seen), tapped yes (pop_tap) and really done within 7 days (sql/stats-v4-pops.sql). */
function visitCount() {
  try {
    return +localStorage.getItem('ss.visits') || 0;
  } catch (e) {
    return 0;
  }
}
try {
  if (!sessionStorage.getItem('ss.vs')) {
    sessionStorage.setItem('ss.vs', '1');
    localStorage.setItem('ss.visits', visitCount() + 1);
  }
} catch (e) {}
const POPK = 'ss.pops',
  POPGAP = 3 * 864e5;
function popState() {
  let p = {};
  try {
    p = JSON.parse(localStorage.getItem(POPK) || '{}') || {};
  } catch (e) {}
  p.seen = p.seen || {};
  p.fin = p.fin || {};
  try {
    if (localStorage.getItem('ss.nudge') && !p.seen.acct) p.seen.acct = 1; /* the old sign-in pop-up */
  } catch (e) {}
  return p;
}
function popSave(p) {
  try {
    localStorage.setItem(POPK, JSON.stringify(p));
  } catch (e) {}
}
/* finished brews per recipe, also for people who never save (called from track) */
function countFin(name, rk) {
  if (!/^(recipe_done|easy_done|matcha_done|shot_timed)$/.test(name) || !rk) return;
  const p = popState();
  p.fin[rk] = (p.fin[rk] || 0) + 1;
  popSave(p);
}
const popUsed = () => {
  try {
    sessionStorage.setItem('ss.popv', '1');
  } catch (e) {}
};
const everSaved = () => S.brews.length > 0 || Object.keys(S.del || {}).length > 0;
const isPWA = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let INSTALL = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  INSTALL = e;
});
addEventListener('appinstalled', () => {
  INSTALL = null;
  track('installed');
});
/* a phone or tablet browser that can add us, or any browser that offers it. Not when opened from the home screen or inside Instagram and the like */
const canHome = () =>
  !isPWA() &&
  (!!INSTALL ||
    ((IOS || /Android/.test(navigator.userAgent)) && !/FBAN|FBAV|Instagram|Line\//.test(navigator.userAgent)));
const noMethods = () => !S.prof.methods.length && !(S.prof.extra || []).length;
const POPS = {
  gear: {
    when: v => v >= 2 && (!S.prof.grinders.length || noMethods()),
    show: () =>
      askConfirm(
        S.prof.grinders.length ? 'What do you brew with?' : 'Which grinder do you use?',
        S.prof.grinders.length
          ? 'Add your brew methods, and we fill them in for you.'
          : 'Add it, and we suggest a grind setting for every recipe.',
        S.prof.grinders.length ? 'Add them' : 'Add it',
        'Not now'
      ),
    yes: () => {
      location.hash = 'profile';
    }
  },
  /* an iPhone home screen app starts empty, so people with saved brews get the account pop-up first and this one only when signed in */
  home: { when: v => v >= 2 && canHome() && !(IOS && everSaved() && !SESS), show: popHome },
  save: {
    when: () => !everSaved() && Object.values(popState().fin).reduce((a, n) => a + n, 0) >= 2,
    show: () =>
      askConfirm('Liked that brew?', 'Save it, and next time you start from what worked.', 'Log a brew', 'Not now'),
    yes: () => {
      location.hash = 'log';
    }
  },
  acct: {
    when: v => v >= 3 && !SESS && S.brews.length > 0,
    show: () =>
      askConfirm(
        'Keep your brews safe?',
        'Make a free account. Your brews are backed up and stay in sync on all your devices.',
        'Create account',
        'Not now'
      ),
    yes: () => {
      location.href = 'signup.html';
    }
  },
  rate: { when: v => v >= 5, show: popRate }
};
async function popNext() {
  const force = (/[?&]pop=(\w+)/.exec(location.search) || [])[1];
  if (view !== 'home') return;
  if (force) {
    if (document.querySelector('.modal')) return;
    if (force === 'share') return popShare(true);
    const f = POPS[force];
    if (f && (await f.show(true)) && f.yes) f.yes();
    return;
  }
  if (navigator.webdriver) return;
  if (welcomeOpen()) return popUsed();
  if (needsSetup() || document.querySelector('.modal,#menu,.fbo')) return;
  try {
    if (sessionStorage.getItem('ss.popv')) return;
  } catch (e) {
    return;
  }
  const p = popState(),
    now = Date.now(),
    v = visitCount();
  if (now - (p.last || 0) < POPGAP) return;
  const k = Object.keys(POPS).find(k => !p.seen[k] && POPS[k].when(v));
  if (!k) return;
  p.seen[k] = p.last = now;
  popSave(p);
  popUsed();
  track('pop_seen', { p: k, v });
  if (await POPS[k].show()) {
    track('pop_tap', { p: k, v });
    POPS[k].yes && POPS[k].yes();
  }
}
/* a pop-up with its own content. wire(box, close) sets up the buttons; Escape, a tap outside and leaving the page close it (not when keep() says there is something to lose) */
function popBox(html, wire, keep) {
  return new Promise(res => {
    const m = document.createElement('div');
    m.className = 'modal pop';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-labelledby', 'poph');
    m.innerHTML = `<div class="mbox">${html}</div>`;
    const close = v => {
        m.remove();
        document.removeEventListener('keydown', key);
        removeEventListener('hashchange', gone);
        res(v);
      },
      key = e => {
        if (e.key === 'Escape') close(false);
      },
      gone = () => close(false);
    m.addEventListener('click', e => {
      if (e.target === m && !(keep && keep())) close(false);
      else if (e.target.closest('[data-no]')) close(false);
    });
    document.addEventListener('keydown', key);
    addEventListener('hashchange', gone);
    document.body.appendChild(m);
    wire(m, close);
    focusBox(m);
  });
}
/* The first step differs per iPhone (Erwin saw other buttons, 23 Dec): Safari 27 has three lines left of the address, Safari 26 has ••• right of it, both with Share inside;
   older ones, iPads and Chrome show Share itself. "Version/27" is the real Safari version, "OS 18_7" in the same text is frozen by Apple.
   On 26 and 27 people can also pick a layout with Share in the bar. We can't see which, hence the extra line. */
const HICO = (d, l) =>
  `<svg class="hico" viewBox="0 0 24 24" role="img" aria-label="${l}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const HI = {
  lines: HICO('M4 6h16M4 12h16M4 18h10', 'three lines'),
  dots: HICO('M5 12h.01M12 12h.01M19 12h.01', 'three dots').replace('stroke-width="2"', 'stroke-width="4"'),
  share: HICO('M12 15V3M8 7l4-4 4 4M8 10H5v11h14V10h-3', 'square with an arrow'),
  plus: HICO('M4 4h16v16H4zM12 8v8M8 12h8', 'square with a plus')
};
function homeSteps() {
  const ua = navigator.userAgent;
  if (!IOS)
    return ['Tap <b>⋮</b> in your browser', 'Tap <b>Add to Home screen</b>', 'Tap <b>Install</b> or <b>Add</b>'];
  const v = /iPhone|iPod/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua) ? +(/Version\/(\d+)/.exec(ua) || [])[1] || 0 : 0,
    alt = `<small>See a Share button ${HI.share} already? Tap that.</small>`;
  return [
    v >= 27
      ? `Tap ${HI.lines} to the left of the address, then <b>Share</b>${alt}`
      : v === 26
        ? `Tap ${HI.dots} to the right of the address, then <b>Share</b>${alt}`
        : `Tap the <b>Share</b> button ${HI.share}`,
    `Tap <b>Add to Home Screen</b> ${HI.plus}<small>Not there? Tap View More or scroll down.</small>`,
    'Tap <b>Add</b>'
  ];
}
function popHome() {
  const ask = INSTALL,
    steps = homeSteps();
  return popBox(
    `<p id="poph">Keep Cupgrade one tap away</p><small>Add it to your home screen. It opens like an app.</small>${ask ? '' : `<ol>${steps.map(x => `<li>${x}</li>`).join('')}</ol>`}<div class="row"><button type="button" class="btn alt" data-no>Not now</button><button type="button" class="btn" id="popy">${ask ? 'Add' : 'Got it'}</button></div>`,
    (m, close) => {
      m.querySelector('#popy').onclick = () => {
        if (ask) {
          INSTALL = null;
          try {
            ask.prompt();
          } catch (e) {}
        }
        close(true);
      };
    }
  );
}
async function popRate(force) {
  let n = 0;
  const sent = await popBox(
    `<p id="poph">How do you like Cupgrade so far?</p><div class="rate5" role="group" aria-labelledby="poph">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-r="${i}" aria-pressed="false"${i === 1 ? ' aria-label="1, not for me"' : i === 5 ? ' aria-label="5, love it"' : ''}>${i}</button>`).join('')}</div><div class="ratel" aria-hidden="true"><span>Not for me</span><span>Love it</span></div>
   <label class="fl">What should we improve first? (optional)<textarea id="popt" rows="2" maxlength="1500"></textarea></label><p class="hint amsg" id="popm" role="status"></p><div class="row"><button type="button" class="btn alt" data-no>Not now</button><button type="button" class="btn" id="popy" disabled>Send</button></div>`,
    (m, close) => {
      const q = x => m.querySelector(x),
        R = m.querySelectorAll('[data-r]');
      R.forEach(
        b =>
          (b.onclick = () => {
            n = +b.dataset.r;
            R.forEach(x => x.setAttribute('aria-pressed', x === b));
            q('#popy').disabled = false;
          })
      );
      q('#popy').onclick = async () => {
        const note = q('#popt').value.trim();
        if (force) return close(true);
        q('#popy').disabled = true;
        q('#popm').textContent = '';
        try {
          const post = (t, b) =>
            sbFetch('/rest/v1/' + t, {
              method: 'POST',
              headers: { Prefer: 'return=minimal' },
              body: JSON.stringify(b)
            });
          if (note && !q('#popt').dataset.ok) {
            await post('feedback', {
              device: DEV,
              name: (localStorage.getItem('mygrind.fbname') || '').slice(0, 60) || null,
              note,
              page: 'Rating pop-up',
              context: {
                v: APPV,
                rating: n,
                ua: navigator.userAgent.slice(0, 160),
                w: innerWidth,
                h: innerHeight,
                pwa: isPWA(),
                brews: S.brews.length,
                acct: !!SESS
              }
            });
            q('#popt').dataset.ok = 1;
          }
          await post('events', {
            device: DEV,
            name: 'pop_rate',
            props: { r: n, t: note ? 1 : 0 },
            site: location.hostname.slice(0, 20)
          });
          close(true);
        } catch (e) {
          q('#popy').disabled = false;
          q('#popm').textContent = /fetch|network|load failed/i.test(e.message)
            ? 'No connection. Try again when you are online.'
            : 'Could not send. Try again later.';
        }
      };
    },
    () => n || document.getElementById('popt').value.trim()
  );
  if (!sent) return false;
  if (n >= 4) setTimeout(() => popShare(force), 0);
  else toast('Thanks! Your feedback was sent.');
  return true;
}
/* right after a 4 or 5, so not an extra interruption */
async function popShare(force) {
  if (!force) track('pop_seen', { p: 'share' });
  if (
    !(await askConfirm(
      'Thanks! Know someone who would like it too?',
      'Send them a link to Cupgrade.',
      'Share',
      'Not now'
    ))
  )
    return;
  if (!force) track('pop_tap', { p: 'share' });
  shareApp(force ? '' : 'pop');
}
/* the phone's own share menu, else the link is copied. We count the tap and that the phone handed it over; which app it went to, the phone never says. from '' = preview, not counted */
async function shareApp(from) {
  const n = k => from && track(k, { p: from }),
    url = 'https://cupgrade.app/?s=share';
  n('share_tap');
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Cupgrade', text: 'Better cups, one brew at a time.', url });
      n('share_sent');
      return;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return;
  }
  try {
    await navigator.clipboard.writeText(url);
    n('share_copy');
    toast('Link copied.');
  } catch (e) {
    toast('Share this link: cupgrade.app');
  }
}
/* Share Cupgrade (Erwin, 25 Dec): a QR code to show and a button to send the link. The code opens cupgrade.app/?s=qr, so its visits are counted apart from the cafe's. Made by tools/share-qr.mjs */
const SHAREQR = [
  33,
  'M4 4h7v1h-7zM13 4h2v1h-2zM16 4h1v1h-1zM18 4h2v1h-2zM22 4h7v1h-7zM4 5h1v1h-1zM10 5h1v1h-1zM14 5h1v1h-1zM19 5h2v1h-2zM22 5h1v1h-1zM28 5h1v1h-1zM4 6h1v1h-1zM6 6h3v1h-3zM10 6h1v1h-1zM14 6h2v1h-2zM18 6h2v1h-2zM22 6h1v1h-1zM24 6h3v1h-3zM28 6h1v1h-1zM4 7h1v1h-1zM6 7h3v1h-3zM10 7h1v1h-1zM14 7h2v1h-2zM18 7h1v1h-1zM22 7h1v1h-1zM24 7h3v1h-3zM28 7h1v1h-1zM4 8h1v1h-1zM6 8h3v1h-3zM10 8h1v1h-1zM17 8h1v1h-1zM19 8h1v1h-1zM22 8h1v1h-1zM24 8h3v1h-3zM28 8h1v1h-1zM4 9h1v1h-1zM10 9h1v1h-1zM12 9h9v1h-9zM22 9h1v1h-1zM28 9h1v1h-1zM4 10h7v1h-7zM12 10h1v1h-1zM14 10h1v1h-1zM16 10h1v1h-1zM18 10h1v1h-1zM20 10h1v1h-1zM22 10h7v1h-7zM16 11h1v1h-1zM19 11h1v1h-1zM4 12h1v1h-1zM7 12h1v1h-1zM9 12h2v1h-2zM12 12h1v1h-1zM15 12h4v1h-4zM20 12h2v1h-2zM23 12h1v1h-1zM6 13h2v1h-2zM9 13h1v1h-1zM12 13h7v1h-7zM20 13h1v1h-1zM22 13h1v1h-1zM28 13h1v1h-1zM5 14h2v1h-2zM9 14h2v1h-2zM12 14h1v1h-1zM14 14h1v1h-1zM17 14h2v1h-2zM21 14h2v1h-2zM27 14h2v1h-2zM6 15h1v1h-1zM8 15h1v1h-1zM12 15h1v1h-1zM14 15h2v1h-2zM17 15h5v1h-5zM23 15h2v1h-2zM5 16h1v1h-1zM9 16h4v1h-4zM16 16h3v1h-3zM20 16h3v1h-3zM25 16h1v1h-1zM27 16h2v1h-2zM6 17h1v1h-1zM8 17h2v1h-2zM12 17h1v1h-1zM15 17h1v1h-1zM17 17h1v1h-1zM22 17h2v1h-2zM25 17h2v1h-2zM28 17h1v1h-1zM4 18h1v1h-1zM6 18h1v1h-1zM8 18h3v1h-3zM12 18h1v1h-1zM15 18h4v1h-4zM21 18h4v1h-4zM26 18h1v1h-1zM28 18h1v1h-1zM5 19h1v1h-1zM7 19h1v1h-1zM9 19h1v1h-1zM12 19h1v1h-1zM17 19h3v1h-3zM21 19h1v1h-1zM24 19h1v1h-1zM27 19h1v1h-1zM4 20h3v1h-3zM8 20h1v1h-1zM10 20h3v1h-3zM18 20h1v1h-1zM20 20h7v1h-7zM12 21h1v1h-1zM15 21h2v1h-2zM19 21h2v1h-2zM24 21h2v1h-2zM28 21h1v1h-1zM4 22h7v1h-7zM14 22h1v1h-1zM17 22h1v1h-1zM19 22h2v1h-2zM22 22h1v1h-1zM24 22h2v1h-2zM27 22h2v1h-2zM4 23h1v1h-1zM10 23h1v1h-1zM12 23h2v1h-2zM15 23h1v1h-1zM18 23h1v1h-1zM20 23h1v1h-1zM24 23h5v1h-5zM4 24h1v1h-1zM6 24h3v1h-3zM10 24h1v1h-1zM13 24h3v1h-3zM17 24h2v1h-2zM20 24h6v1h-6zM27 24h1v1h-1zM4 25h1v1h-1zM6 25h3v1h-3zM10 25h1v1h-1zM12 25h3v1h-3zM16 25h5v1h-5zM23 25h4v1h-4zM4 26h1v1h-1zM6 26h3v1h-3zM10 26h1v1h-1zM13 26h2v1h-2zM18 26h1v1h-1zM23 26h2v1h-2zM26 26h1v1h-1zM28 26h1v1h-1zM4 27h1v1h-1zM10 27h1v1h-1zM13 27h2v1h-2zM16 27h2v1h-2zM20 27h2v1h-2zM25 27h1v1h-1zM4 28h7v1h-7zM12 28h1v1h-1zM15 28h1v1h-1zM17 28h5v1h-5zM23 28h1v1h-1zM27 28h2v1h-2z'
];
/* Brew school (Erwin, 25 Dec): the same lessons as in Cupgrade Cafe, from school/. They load after the app itself, so it still starts fast. Raise ?v= here and in cafe.html after a change there */
const SCHOOLJS = ['recipes.js?v=3', 'brewers.js?v=4', 'icons.js?v=4', 'school.js?v=11'];
let schoolP = null;
const schoolIn = new Set(); /* a second try only gets what is still missing */
const loadSchool = () =>
  (schoolP =
    schoolP ||
    SCHOOLJS.filter(f => !schoolIn.has(f))
      .reduce(
        (p, f) =>
          p.then(
            () =>
              new Promise((ok, no) => {
                const s = document.createElement('script');
                s.src = 'school/' + f;
                s.onload = () => {
                  schoolIn.add(f);
                  ok();
                };
                s.onerror = no;
                document.head.append(s);
              })
          ),
        Promise.resolve()
      )
      .catch(e => {
        schoolP = null;
        throw e;
      }));
/* fetched quietly once the app is up, so Brew school opens at once like the other pages (Erwin, 27 Dec). All four at the same time, and only used when they really are our files: hotel wifi can answer with a page of its own. Not when someone saves data */
const warmSchool = () => {
  if (!/^http/.test(location.protocol) || navigator.connection?.saveData) return;
  setTimeout(
    () =>
      Promise.all(
        SCHOOLJS.map(f =>
          fetch('school/' + f).then(r => {
            if (!r.ok || !/javascript/.test(r.headers.get('content-type'))) throw 0;
            return r.text();
          })
        )
      )
        .then(loadSchool)
        .catch(() => {}),
    1000
  );
};
function renderSchool(h) {
  const go = () =>
    SCHOOL.open(app, h, {
      swap: swapTo,
      send: t => suggest('other', t, { what: 'Brew school' }),
      found: n => suggest('other', n, { what: 'Brew school search' }),
      seen: k => track('school_open', { p: k.slice(0, 30) }),
      /* where to start on their own grinder, for Grinding */ gear: () => {
        const g = grinderBy(defGrinder('', 'v60'));
        if (!g || g.built) return null;
        const r = ['espresso', 'aeropress', 'v60', 'moccamaster', 'frenchpress']
          .map(m => [METHODS[m].name, startText(g, m)])
          .filter(x => x[1]);
        return r.length ? { n: g.name, r } : null;
      }
    });
  if (window.SCHOOL) return go();
  app.innerHTML =
    '<section class="band rhead"><div class="wrap"><h1>Brew school</h1></div></section><section class="band"><div class="wrap sch"><p class="hint" role="status"></p></div></section>';
  /* only when it takes a while */
  const wait = app.querySelector('.hint');
  setTimeout(() => {
    if (!wait.textContent) wait.textContent = 'Loading…';
  }, 500);
  const here = () => location.hash.slice(1) === h;
  loadSchool().then(
    () => {
      if (here()) go();
    },
    () => {
      if (!here()) return;
      const t = app.querySelector('.hint');
      t.textContent = 'Brew school needs a connection the first time you open it.';
      t.insertAdjacentHTML('afterend', '<button type="button" class="btn">Try again</button>');
      app.querySelector('.btn').onclick = () => renderSchool(h);
    }
  );
}
function renderShare() {
  track('share_page');
  app.innerHTML = `<section class="band rhead"><div class="wrap"><h1>Share Cupgrade</h1></div></section>
   <section class="band shpg"><div class="wrap"><p>Let a friend scan this code with their camera.</p>
   <svg viewBox="0 0 ${SHAREQR[0]} ${SHAREQR[0]}" role="img" aria-label="QR code that opens cupgrade.app" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${SHAREQR[0]}v${SHAREQR[0]}H0z"/><path fill="#111" d="${SHAREQR[1]}"/></svg>
   <b>cupgrade.app</b><p>Not together? Send them the link.</p><button type="button" class="btn" id="shgo">${navigator.share ? 'Share link' : 'Copy link'}</button></div></section>`;
  $('#shgo').onclick = () => shareApp('page');
}
/* "Something new to try" on Recipe suggestions (Erwin, 23 Dec): after 5 brews with one method, a recipe of that method they haven't made. Iced or cold first.
   It stayed until you made the recipe, which annoyed Erwin. So once closed or opened, that recipe never comes back, and another one waits 4 weeks and 5 more brews */
const TRYGAP = 28 * 864e5,
  madeN = p =>
    Math.max(
      S.brews.length,
      Object.values(p.fin).reduce((a, n) => a + n, 0)
    );
function tryDone(rk) {
  const p = popState();
  p.tryNo = { ...p.tryNo, [rk]: 1 };
  p.tryAt = Date.now();
  p.tryN = madeN(p);
  popSave(p);
}
function tryNew() {
  const p = popState(),
    fin = p.fin,
    no = p.tryNo || {};
  if (p.tryAt && (Date.now() - p.tryAt < TRYGAP || madeN(p) < p.tryN + 5)) return null;
  const did = new Set(Object.keys(fin)),
    n = {};
  S.brews.forEach(b => {
    const k = rkOf(b);
    if (k) did.add(k);
    n[b.method] = (n[b.method] || 0) + 1;
  });
  const f = {};
  Object.entries(fin).forEach(([k, c]) => {
    const m = RECIPES[k] && RECIPES[k].method;
    if (m) f[m] = (f[m] || 0) + c;
  });
  const L = shownDevices()
    .map(m => ({
      m,
      n: Math.max(n[m] || 0, f[m] || 0),
      ks: ORDER.filter(k => RECIPES[k].method === m && k !== 'phinshot' && !did.has(k) && !no[k])
    }))
    .filter(x => x.n >= 5 && x.ks.length)
    .sort((a, b) => b.n - a.n);
  if (!L.length) return null;
  const x = L[0],
    cold = k => (/iced|cold/i.test(RECIPES[k].short + RECIPES[k].desc) ? 0 : 1);
  return { m: x.m, n: x.n, rk: x.ks.sort((a, b) => cold(a) - cold(b))[0] };
}
let tryShown = '';
function tryHTML() {
  const t = tryNew();
  if (!t) return '';
  if (tryShown !== t.rk) {
    tryShown = t.rk;
    track('try_seen', { rk: t.rk });
  }
  return `<div class="acct" id="trynew"><a href="#recipe-${t.rk}"><b>Something new? Try ${esc(RECIPES[t.rk].title)}</b><span class="hint">You’ve made ${t.n} brews with your ${esc(METHODS[t.m].name.replace(/^Espresso/, 'espresso'))}</span></a><button type="button" aria-label="Close this suggestion"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg></button></div>`;
}
function tryWire() {
  const t = app.querySelector('#trynew');
  if (!t) return;
  const rk = tryShown;
  t.querySelector('a').onclick = () => {
    track('try_tap', { rk });
    tryDone(rk);
  };
  t.querySelector('button').onclick = () => {
    track('try_close', { rk });
    tryDone(rk);
    t.remove();
  };
}
