// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Starts the app. Always the last file

/* tests and tools put their code here */
HID = history.state?.id || 0;
if (!HID) hNew();
TR = history.state.tr || [];
ATH = (location.hash || '#home').slice(1);
tidyGear();
afterLogin();
route();
fbButton();
ACTGO = false;
actBar();
betaWelcome();
/* stats: who unfolds "Before you start", per recipe */
document.addEventListener(
  'toggle',
  e => {
    const d = e.target;
    if (d.matches && d.matches('details.bys') && d.open) {
      const rk = (location.hash.match(/^#recipe-(.+)$/) || [])[1];
      if (rk) track('bys_open', { rk });
    }
  },
  true
);
/* Send feedback in the menu of the recipe and grinder pages (recipes/menu.js) */
if (/[?&]feedback\b/.test(location.search) && SB_ON) {
  history.replaceState(history.state, '', location.pathname + location.hash);
  setTimeout(openFeedback, 600);
}
warmSchool();
if (QRCAFE || QRSHARE) history.replaceState(history.state, '', location.pathname + location.hash);
if (SHARED_LINK) {
  track('share_open');
  history.replaceState(history.state, '', location.pathname + location.hash);
}
track('app_open', {
  ...(CO ? { co: CO } : {}),
  dev: DEVT,
  ...(cameFrom() ? { from: cameFrom() } : {}),
  acct: !!SESS,
  brews: Math.min(S.brews.length, 999),
  pwa: matchMedia('(display-mode: standalone)').matches
});
if (SESS) syncNow();
addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && SESS) syncNow();
});
