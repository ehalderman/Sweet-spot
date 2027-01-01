// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Privacy page, the beta welcome and the Feedback button

function renderPrivacy() {
  app.innerHTML = `<section class="band rhead"><div class="wrap"><h1>Privacy</h1><p class="hint" style="margin:4px 0 0">Last updated 31 December 2026</p></div></section><section class="band"><div class="wrap prose">
<p>Cupgrade is a small coffee app made by Erwin Halderman in the Netherlands. This page explains what the app stores, why, and what you can do about it. Questions: <a href="mailto:hello@cupgrade.app">hello@cupgrade.app</a>.</p>
<h3>Without an account</h3><p>Your brews, grinders, roasts and settings stay in this browser on your phone. Nobody else can see them. Clearing your browser data or losing your phone deletes them, so save a backup file now and then (Menu › My account).</p>
<h3>With an account (optional)</h3><p>We store your email address, your password (encrypted, we can't read it), and a copy of your brews and settings, so they are safe and the same on every phone or tablet. This is stored by <a href="https://supabase.com/privacy" rel="noopener">Supabase</a> on servers in Frankfurt, Germany (EU). We only use your email to sign you in and to send account emails, such as a password reset. We never sell it or send newsletters.</p>
<h3>Anonymous usage</h3><p>To learn what to improve, the app counts actions such as "recipe started", "brew saved" or "setup done", with details such as the recipe, the brew method and the grinder model. Each phone gets a random code instead of a name, so we can count how many phones use the app without knowing who you are. Counts can include coffee and roaster names, the links you tap on a roaster page, what you search for in Find coffee and under More, which pop-ups you saw, the 1 to 5 rating you give, your type of device (such as iPhone or computer), the name of the website you came from (or that you opened a shared link or scanned a QR code), whether you shared the app, whether you tapped something, errors in the app, and your country. The app guesses your country from your phone's time zone (you can change it under Menu › Country and units); it never asks for your location. No names, emails or notes are sent this way. Usage data is deleted after 12 months.</p>
<h3>Suggestions and feedback</h3><p>When you add a grinder, roaster, coffee, method or recipe that is not in the app, that name is sent to us so we can add it for everyone. When you suggest a roaster, your country goes with it. When you send feedback, we receive your note, the name you type (optional), the page you were on, the last pages you visited, your phone type and screen size and, if you leave it ticked, a screenshot of the screen. Check the screenshot before sending: it shows what was on screen.</p>
<h3>Hosting</h3><p>The website runs on GitHub Pages. Like every website host, GitHub briefly logs visitors' IP addresses for security. The fonts are stored with the app itself, so no data goes to Google.</p>
<h3>Your rights</h3><p>You can save all your data as a file (Menu › My account › Save backup), delete your account and its online data (Menu › My account › Delete my account), or email us to see, correct or delete anything we have about you. You can also complain to your data protection authority (in the Netherlands, the Autoriteit Persoonsgegevens).</p>
<h3>Legal basis</h3><p>Accounts: to provide the service you asked for. Anonymous usage, suggestions and feedback: our legitimate interest in improving the app, kept as small as we can.</p>
</div></section>`;
}
const TRAILK = 'mygrind.trail';
function trailPush() {
  try {
    const t = JSON.parse(sessionStorage.getItem(TRAILK) || '[]');
    const h = (location.hash || '#home').slice(1);
    if (!t.length || t[t.length - 1].h !== h) t.push({ h, t: Math.round(Date.now() / 1000) });
    sessionStorage.setItem(TRAILK, JSON.stringify(t.slice(-15)));
  } catch (e) {}
}
function pageInfo() {
  const st = app.querySelector('.stages [aria-pressed="true"]');
  return (location.hash || '#home').slice(1) + (st ? ' › ' + st.innerText.replace(/\s+/g, ' ').trim() : '');
}
let h2cP = null;
const loadH2C = () =>
  h2cP ||
  (h2cP = new Promise((ok, no) => {
    if (window.html2canvas) return ok();
    const sc = document.createElement('script');
    sc.src = 'vendor/html2canvas.min.js';
    sc.onload = ok;
    sc.onerror = no;
    document.head.appendChild(sc);
  }));
async function snap() {
  try {
    await loadH2C();
    const c = await html2canvas(document.body, {
      scale: Math.min(2, devicePixelRatio || 1),
      width: innerWidth,
      height: innerHeight,
      windowWidth: innerWidth,
      windowHeight: innerHeight,
      x: 0,
      y: 0,
      scrollX: 0,
      scrollY: 0,
      logging: false,
      backgroundColor: '#ffffff',
      ignoreElements: el => el.id === 'fbk' || el.id === 'toast'
    });
    const w = Math.min(c.width, 780),
      k = w / c.width,
      o = document.createElement('canvas');
    o.width = w;
    o.height = Math.round(c.height * k);
    o.getContext('2d').drawImage(c, 0, 0, o.width, o.height);
    let d = o.toDataURL('image/jpeg', 0.6);
    if (d.length > 880000) d = o.toDataURL('image/jpeg', 0.35);
    return d;
  } catch (e) {
    return null;
  }
}
const FB_SVG =
  '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 9.5h8M8 12.5h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function fbButton() {
  if (!SB_ON || document.getElementById('fbk')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.id = 'fbk';
  b.title = 'Feedback';
  b.innerHTML = FB_SVG;
  b.setAttribute('aria-label', 'Send feedback');
  document.getElementById('mnb').before(b);
  b.onclick = openFeedback;
}
function betaWelcome() {
  const force = /[?&]beta\b/.test(location.search);
  if (!force && (!SB_ON || navigator.webdriver || QRCAFE)) return;
  try {
    if (!force && localStorage.getItem('ss.beta')) return;
  } catch (e) {}
  const fb = document.getElementById('fbk');
  if (!fb) return;
  const ico = fb.querySelector('svg').outerHTML;
  const o = document.createElement('div');
  o.className = 'beta';
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-modal', 'true');
  o.setAttribute('aria-labelledby', 'beta-h');
  o.innerHTML = `<i class="ar" aria-hidden="true"></i><div class="bx"><span class="tag">BETA</span><h2 id="beta-h">Thanks for testing Cupgrade!</h2>
   <p>This is an early version, so some things may be rough or change. What you tell me shapes what comes next.</p>
   <div class="fb"><i aria-hidden="true">${ico}</i><span>Spot a bug or have an idea? Tap the <b>orange button</b> at the top, any time. It sends a screenshot of where you are, so a few words is enough.</span></div>
   <p class="sig">Erwin</p><button type="button" class="btn" id="beta-ok">Let’s brew ›</button></div>`;
  document.body.append(o);
  document.body.classList.add('betaon');
  const pageBg = c => {
    document.documentElement.style.background = c;
    document.body.style.background = c;
  };
  if (!document.getElementById('splash')) pageBg('#7c7c7c');
  const place = () => {
    const r = fb.getBoundingClientRect(),
      a = o.querySelector('.ar');
    o.style.setProperty('--bt', document.querySelector('header.top').getBoundingClientRect().bottom + 'px');
    a.style.left = r.left + r.width / 2 + 'px';
    a.style.top = o.querySelector('.bx').getBoundingClientRect().top - 11 + 'px';
  };
  place();
  addEventListener('resize', place);
  const close = () => {
    try {
      localStorage.setItem('ss.beta', '1');
    } catch (e) {}
    o.remove();
    pageBg('');
    document.body.classList.remove('betaon');
    removeEventListener('resize', place);
    track('beta_seen');
    if (view === 'home') setTimeout(() => showWelcome(), 250);
  };
  o.querySelector('#beta-ok').onclick = close;
  o.onclick = e => {
    if (e.target === o) close();
  };
}
async function openFeedback() {
  const b = document.getElementById('fbk');
  b.disabled = true;
  const page = pageInfo(),
    shot = await snap();
  b.disabled = false;
  const ov = document.createElement('div');
  ov.className = 'fbo';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-label', 'Send feedback');
  ov.innerHTML = `<form class="fbs" id="fbf"><div class="row" style="justify-content:space-between;align-items:center"><h2>Feedback</h2><button type="button" class="btn ghost sm" id="fbx">Close</button></div>
   <p class="hint">What happened, what confused you, or what would you change? Page: <b>${esc(page)}</b></p>
   <textarea id="fbt" rows="4" required placeholder="Type your note here"></textarea>
   ${shot ? `<label class="fbsh"><input type="checkbox" id="fbi" checked><img src="${shot}" alt="Screenshot of the screen you were on"><span>Include this screenshot</span></label>` : '<p class="hint">No screenshot could be made on this device.</p>'}
   <label class="fl">Your name (optional)<input id="fbn" autocomplete="name" value="${esc(localStorage.getItem('mygrind.fbname') || '')}"></label>
   <button type="submit" class="btn" id="fbgo">Send feedback</button><p class="hint amsg" id="fbm"></p></form>`;
  document.body.appendChild(ov);
  document.body.classList.add('fbopen');
  const q = x => ov.querySelector(x),
    close = () => {
      ov.remove();
      document.body.classList.remove('fbopen');
    };
  q('#fbx').onclick = close;
  ov.onclick = e => {
    if (e.target === ov) close();
  };
  setTimeout(() => q('#fbt').focus(), 50);
  q('#fbf').onsubmit = async e => {
    e.preventDefault();
    const note = q('#fbt').value.trim(),
      name = q('#fbn').value.trim().slice(0, 60);
    if (!note) return q('#fbt').focus();
    localStorage.setItem('mygrind.fbname', name);
    q('#fbgo').disabled = true;
    let trail = [];
    try {
      trail = JSON.parse(sessionStorage.getItem(TRAILK) || '[]');
    } catch (e) {}
    const ctx = {
      v: APPV,
      trail,
      ua: navigator.userAgent.slice(0, 160),
      w: innerWidth,
      h: innerHeight,
      pwa: matchMedia('(display-mode: standalone)').matches,
      brews: S.brews.length,
      acct: !!SESS
    };
    try {
      await sbFetch('/rest/v1/feedback', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          device: DEV,
          name: name || null,
          note: note.slice(0, 2000),
          page,
          context: ctx,
          shot: shot && q('#fbi')?.checked ? shot : null
        })
      });
      track('feedback', { page: page.slice(0, 40) });
      close();
      toast('Thanks! Your feedback was sent.');
    } catch (err) {
      q('#fbgo').disabled = false;
      q('#fbm').textContent = /fetch|network/i.test(err.message)
        ? 'No connection. Try again when you are online.'
        : 'Could not send: ' + err.message;
    }
  };
}
