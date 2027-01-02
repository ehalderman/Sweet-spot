// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Connects the web app to the phone. Only in the iPhone and Android apps (copy-web.mjs adds it); the website never loads this.
// It offers the phone's own functions under the names a browser uses, so the web app needs no second version of its code.
(function () {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const SITE = 'https://cupgrade.app/', IOS = C.getPlatform() === 'ios', P = n => C.registerPlugin(n);
  const App = P('App'), Haptics = P('Haptics'), Share = P('Share'), Files = P('Filesystem'), Notes = P('LocalNotifications'), Prefs = P('Preferences'), Awake = P('KeepAwake');
  const quiet = p => Promise.resolve(p).catch(() => {}), put = (o, k, value) => Object.defineProperty(o, k, { configurable: true, value }), get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  window.CUPAPP = IOS ? 'ios-app' : 'android-app';
  if (IOS) window.CUPSIGN = P('SignIn'); // Continue with Apple / Google on login.html and signup.html (ios/App/App/SignIn.swift)

  /* ---------- things that only make sense on the website ---------- */
  try { delete Navigator.prototype.serviceWorker } catch (e) {} // everything is in the app already, no offline copy needed
  put(navigator, 'standalone', true); // no "Add to your home screen"
  try { localStorage.setItem('ss.beta', '1') } catch (e) {} // no "thanks for testing" message

  /* ---------- buzz, screen stays on, the phone's share menu ---------- */
  put(navigator, 'vibrate', () => { quiet(Haptics.notification({ type: 'SUCCESS' })); return true });
  let locks = 0;
  put(navigator, 'wakeLock', { request: async () => {
    locks++; await quiet(Awake.keepAwake()); let on = true;
    return { get released() { return !on }, addEventListener() {}, release: async () => { if (!on) return; on = false; if (!--locks) await quiet(Awake.allowSleep()) } };
  } });
  const b64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = no; r.readAsDataURL(f) });
  put(navigator, 'canShare', () => true);
  put(navigator, 'share', async d => {
    const o = {}; if (d.title) o.title = d.title; if (d.text) o.text = d.text; if (d.url) o.url = d.url;
    if (d.files && d.files.length) { o.files = []; for (const f of d.files) o.files.push((await Files.writeFile({ path: f.name, data: await b64(f), directory: 'CACHE' })).uri) }
    try { await Share.share(o) } catch (e) { if (/cancel/i.test(e && e.message)) throw new DOMException('Share canceled', 'AbortError'); throw e }
  });

  /* ---------- internet ---------- */
  const realFetch = window.fetch.bind(window);
  window.fetch = async (u, o) => {
    if (typeof u !== 'string') return realFetch(u, o);
    // what is in stock changes every week: take it from the website, and use the list in the app without a connection
    if (/^data\/\w+\.json/.test(u)) { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 4000);
      try { const r = await realFetch(SITE + u, { ...o, signal: stop.signal }); if (r.ok) { const txt = await r.text(); JSON.parse(txt); return new Response(txt, { headers: { 'Content-Type': 'application/json' } }) } } catch (e) {} finally { clearTimeout(t) }
      return realFetch(u, o) }
    // links in emails open the website: an address inside the app means nothing to a mail program
    if (/\/auth\/v1\/.*[?&]redirect_to=/.test(u)) u = u.replace(/([?&]redirect_to=)[^&]*/, '$1' + encodeURIComponent(SITE));
    // in the usage stats the apps are counted apart from the website
    if (/\/rest\/v1\/events$/.test(u) && o && o.body) try { const b = JSON.parse(o.body); if (/^(guide_open|easy_start)$/.test(b.name)) setTimeout(() => quiet(askNotes()), 400); if (b.site) o = { ...o, body: JSON.stringify({ ...b, site: window.CUPAPP }) } } catch (e) {}
    return realFetch(u, o);
  };
  // pages that are only on the website (the recipe and grinder pages) open in the browser
  addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; const h = new URL(a.getAttribute('href'), location.href), page = h.pathname || '/'; // the iPhone app starts at capacitor://localhost, without the last /, and then there is no path at all
    if (h.host !== location.host || h.protocol !== location.protocol || /^\/(index\.html|login(\.html)?|signup(\.html)?)?$/.test(page)) return;
    e.preventDefault(); e.stopPropagation(); window.open(SITE + page.slice(1) + h.search + h.hash, '_blank') }, true);

  /* ---------- a second copy of the brews ----------
     iPhones may clear what a web page stores when they run out of room. The copy is in the app's own storage, which stays. */
  const KEY = 'mygrind.v1', DEV = 'mygrind.dev', keepCopy = () => [KEY, DEV].forEach(k => { const v = get(k); if (v) quiet(Prefs.set({ key: k, value: v })) });
  if (!get(KEY)) Prefs.get({ key: KEY }).then(async r => {
    const now = JSON.parse(get(KEY) || 'null'); if (!r.value || now && now.brews && now.brews.length) return;
    if (!(JSON.parse(r.value).brews || []).length) return;
    const d = await Prefs.get({ key: DEV }); localStorage.setItem(KEY, r.value); if (d.value) localStorage.setItem(DEV, d.value); location.reload();
  }).catch(() => {});

  /* ---------- a message when a step starts while you are in another app ---------- */
  const ACTK = 'ss.act', act = () => { try { return JSON.parse(get(ACTK) || 'null') } catch (e) { return null } };
  const clean = s => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  // app/recipe.js keeps {k:'r', key, at, T, dose, water} of a guided brew, app/guide.js {k:'e', endAt} of a beginner's guide
  function plan(now) {
    const a = act(), L = []; if (!a || a.done) return L;
    const name = (() => { try { return RECIPES[a.key].title } catch (e) { return 'Cupgrade' } })();
    if (a.k === 'r' && a.at) {
      try {
        const rc = RECIPES[a.key], W = a.water, g = n => Math.round(n) + ' g';
        for (const s of model(rc, a.dose, W).steps) { if (!s.at) continue;
          const t = clean(s.text.replace('{W}', g(W)).replace('{B}', g(Math.min(0.35 * W, a.dose * 2.5))).replace(/\{P([\d.]+)\}/g, (_, n) => g((W * n) / 100)));
          L.push({ at: a.at + s.at * 1000, title: name, body: /[{}]/.test(t) ? 'Time for the next step.' : t }) }
      } catch (e) {}
      L.push({ at: a.at + a.T * 1000, title: name, body: 'Your brew is ready. How did it taste?' });
    }
    if (a.k === 'e' && a.endAt) L.push({ at: a.endAt, title: name, body: 'Time for the next step.' });
    return L.filter(x => x.at > now + 1500).slice(0, 20);
  }
  const timers = () => { const c = document.querySelector('#te-clk'), m = c && /^(\d+):(\d\d)$/.exec(c.textContent.trim()); return m ? [{ at: Date.now() + (m[1] * 60 + +m[2]) * 1000, title: 'Iced tea', body: 'Take the tea out.' }] : [] };
  const IDS = Array.from({ length: 20 }, (_, i) => ({ id: 100 + i }));
  const clear = () => { quiet(Notes.cancel({ notifications: IDS })); quiet(Notes.removeAllDeliveredNotifications()) }; // the planned ones, and those already on the phone
  async function away() {
    keepCopy(); const L = plan(Date.now()).concat(timers()).slice(0, 20); if (!L.length) return;
    if ((await Notes.checkPermissions()).display !== 'granted') return;
    // Android only keeps an exact time for apps that may set alarms. We never send people to the settings for it.
    let exact = true; if (!IOS) try { exact = (await Notes.checkExactNotificationSetting()).exact_alarm === 'granted' } catch (e) { exact = false }
    await Notes.schedule({ notifications: L.map((x, i) => ({ id: 100 + i, title: x.title, body: x.body, schedule: { at: new Date(x.at), allowWhileIdle: true }, ...(IOS ? { interruptionLevel: 'active' } : { isExactNotification: exact }) })) });
  }
  // Asked once, on the page with the preparation of a first brew: then it makes sense, and nobody is pouring yet
  const ASKED = 'cup.asked';
  async function askNotes() {
    if (get(ASKED) || (await Notes.checkPermissions()).display !== 'prompt' || document.querySelector('.modal,#menu')) return;
    try { localStorage.setItem(ASKED, '1') } catch (e) {}
    if (await askConfirm('Want a message when the next step starts?', 'Handy if you open another app during a brew.', 'Yes', 'No thanks')) await Notes.requestPermissions();
  }
  App.addListener('pause', () => quiet(away()));
  App.addListener('resume', clear);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') keepCopy() });
  clear();

  /* ---------- Android's back button: close what is open, else one page back, else leave ---------- */
  if (!IOS) App.addListener('backButton', () => {
    if (document.querySelector('.modal,#menu:not([hidden]),.fbo')) return document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const h = location.hash.slice(1); if (/\/(login|signup)\.html$/.test(location.pathname) || (h && h !== 'home' && history.length > 1)) return history.back();
    quiet(App.minimizeApp());
  });
  window.CUPTEST = { plan, away }; // for test.mjs
})();
