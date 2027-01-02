// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// My account: sign in, sign out, password

let acctMode = '',
  CONFIRM = ''; /* CONFIRM = email of a new account that still has to be confirmed */
/* back from login.html or signup.html: say what happened, once */
function afterLogin() {
  let a = null;
  try {
    a = JSON.parse(sessionStorage.getItem('ss.after') || 'null');
    sessionStorage.removeItem('ss.after');
  } catch (e) {}
  if (/[?&]forgot\b/.test(location.search) && !SESS) acctMode = 'forgot';
  if (/^[^#]*\?(forgot)?(#|$)/.test(location.href))
    history.replaceState(history.state, '', location.pathname + location.hash);
  if (!a) return;
  if (a.t === 'confirm') {
    CONFIRM = a.email || '';
    track('signup');
    return;
  }
  if (!SESS) return;
  track(a.t === 'new' ? 'signup' : 'login');
  syncNow().then(() =>
    toast(a.t === 'new' ? 'Account created. Your brews are backed up.' : 'Logged in. Your brews are synced.')
  );
}
const AERR = m =>
  /invalid login/i.test(m)
    ? 'Email or password is wrong.'
    : /already registered|already exists/i.test(m)
      ? 'That email already has an account. Log in instead.'
      : /not confirmed/i.test(m)
        ? 'Confirm your email first. Check your inbox.'
        : /password/i.test(m) && /(6|8|short|weak)/i.test(m)
          ? 'Choose a longer password (8 characters or more).'
          : /fetch|network/i.test(m)
            ? 'No connection. Try again when you are online.'
            : m;
const RDR = () => encodeURIComponent(location.origin + location.pathname);
/* The email box is a text field called "username": as type=email, iPhones offered contact emails and put the saved password in it (Erwin, 23 Dec) */
const userF = (v = '', ro) =>
  `<div class="fld"${ro && !v ? ' hidden' : ''}><label for="username">Email</label><input id="username" name="username" type="text" autocomplete="username" inputmode="email" autocapitalize="none" autocorrect="off" spellcheck="false" value="${esc(v)}" ${ro ? 'readonly' : 'required'}></div>`;
const passF = (label, ac, attrs = '') =>
  `<div class="fld"><label for="password">${label}</label><span class="pwb"><input id="password" name="password" type="password" autocomplete="${ac}" autocapitalize="none" autocorrect="off" spellcheck="false" ${attrs} required><button type="button" id="pweye" aria-label="Show password" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="sl" d="M4 20L20 4"/></svg></button></span></div>`;
/* made with Continue with Apple? Apple keeps its own list of apps, which only the person can clear */
const viaApple = () => {
  try {
    const p = JSON.parse(atob(SESS.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return (p.app_metadata.providers || []).includes('apple');
  } catch (e) {
    return false;
  }
};
function renderAccount() {
  let body = '';
  if (acctMode === 'newpw')
    body = `<form id="af" class="af" action="#" method="post"><h2>Choose a new password</h2>${userF(SESS?.email || '', true)}${passF('New password', 'new-password', 'minlength="8" passwordrules="minlength: 8;"')}<button type="submit" class="btn" id="ago">Save password</button></form>`;
  else if (SESS)
    body = `<div class="ast"><span class="aok${lastSync ? '' : ' wait'}" id="ast">${lastSync ? '✓ Synced ' + ago(lastSync) : 'Syncing…'}</span><span class="hint">Logged in as <b>${esc(SESS.email || '…')}</b></span></div><div class="row" style="gap:8px;margin-top:4px"><button type="button" class="btn ghost sm" id="aout">Log out</button></div><button type="button" class="lnk adel" id="adel">Delete my account</button>`;
  else if (acctMode === 'forgot')
    body = `<form id="af" class="af" action="#" method="post"><h2>Reset your password</h2>${userF()}<button type="submit" class="btn" id="ago">Send reset link</button></form><button type="button" class="lnk" id="aback">Back</button>`;
  /* logging in happens on its own pages, login.html and signup.html (Erwin, 23 Dec): iPhones did not recognise a form drawn inside the app */
  else
    body = `${CONFIRM ? `<div class="ast"><span class="aok">Almost done</span><span class="hint">Open the email we just sent to <b>${esc(CONFIRM)}</b> and tap the link.</span></div>` : ''}<div class="row" style="gap:8px"><a class="btn" id="alogin" href="login.html">Log in ›</a><a class="btn ghost" id="asignup" href="signup.html">Create account ›</a></div>`;
  app.innerHTML = `<section class="band rhead"><div class="wrap"><h1>My account</h1><p class="hint" style="margin:4px 0 0">${SESS ? 'Your brews are backed up and sync between your phones and tablets.' : 'You’re not logged in, so your brews are only on this device. An account is free and optional: it backs up your brews and lets you use them on your other phones and tablets.'}</p></div></section>
   <section class="band"><div class="wrap f" style="display:grid;gap:12px">${body}<p class="hint amsg" id="amsg" role="status"></p></div></section>
   <section class="band"${SESS ? ' hidden' : ''}><div class="wrap"><div class="row" style="justify-content:space-between;align-items:center;gap:6px"><h3>Backup file</h3><div class="row" style="gap:6px"><button type="button" class="btn ghost sm" id="bks">Save backup</button><button type="button" class="btn ghost sm" id="bkr">Restore</button></div></div><input type="file" id="bkf" accept=".json,application/json" hidden><p class="hint" style="margin:4px 0 0" id="bkh"></p>
   <p class="hint" style="margin-top:14px">Cupgrade counts anonymous use (which recipes are brewed, no names or emails) to improve the app. <a href="#privacy">Privacy</a></p></div></section>`;
  bkUI(renderAccount);
  const msg = t => {
      app.querySelector('#amsg').textContent = t;
    },
    q = x => app.querySelector(x),
    busy = on => {
      const b = q('#ago');
      if (b) b.disabled = on;
    };
  q('#aback') &&
    (q('#aback').onclick = () => {
      acctMode = '';
      location.href = 'login.html';
    });
  q('#asy') &&
    (q('#asy').onclick = async () => {
      msg('Syncing…');
      await syncNow();
      msg(SESS ? 'Synced.' : 'Please log in again.');
    });
  q('#aout') &&
    (q('#aout').onclick = async () => {
      try {
        await sbFetch('/auth/v1/logout', { method: 'POST' });
      } catch (e) {}
      setSess(null);
      acctMode = '';
      renderAccount();
      toast('Logged out. Your brews stay on this device.');
    });
  q('#adel') &&
    (q('#adel').onclick = () => {
      const c = q('#adel');
      c.outerHTML =
        '<div class="confirm"><p>Delete your account and the brews stored online? The brews on this device stay.</p><div class="row" style="gap:8px;margin-top:8px"><button type="button" class="btn sm" id="adely">Delete account</button><button type="button" class="btn alt sm" id="adeln">Keep it</button></div></div>';
      q('#adeln').onclick = () => renderAccount();
      q('#adely').onclick = async () => {
        try {
          const apple = viaApple();
          await sbFetch('/rest/v1/rpc/delete_me', { method: 'POST', body: '{}' });
          setSess(null);
          track('account_deleted');
          renderAccount();
          toast('Account deleted.');
          if (apple)
            app.querySelector('#amsg').textContent =
              'Your account is deleted. Apple still lists Cupgrade: to remove it there, open Settings on your iPhone, tap your name, then Sign in with Apple.';
        } catch (e) {
          msg('Could not delete the account. Email hello@cupgrade.app and it will be done by hand.');
        }
      };
    });
  const go = q('#ago'),
    af = q('#af');
  if (!go || !af) return;
  const eye = on => {
    const i = q('#password'),
      b = q('#pweye');
    if (!i || !b) return;
    i.type = on ? 'text' : 'password';
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', on ? 'Hide password' : 'Show password');
  };
  const eb = q('#pweye');
  if (eb) {
    eb.onpointerdown = e => e.preventDefault();
    /* keeps the keyboard open */ eb.onclick = () => eye(q('#password').type === 'password');
  }
  const run = async () => {
    eye(false);
    const em = (q('#username')?.value || '').trim(),
      pw = q('#password')?.value || '';
    busy(true);
    msg('');
    try {
      if (acctMode === 'newpw') {
        if (pw.length < 8) throw new Error('Choose a longer password (8 characters or more).');
        await sbFetch('/auth/v1/user', { method: 'PUT', body: JSON.stringify({ password: pw }) });
        acctMode = '';
        renderAccount();
        toast('Password changed.');
        return;
      }
      if (!/^\S+@\S+\.\S+$/.test(em)) throw new Error('Fill in your email address.');
      if (acctMode === 'forgot') {
        await sbFetch(
          '/auth/v1/recover?redirect_to=' + RDR(),
          { method: 'POST', body: JSON.stringify({ email: em }) },
          false
        );
        msg('If that email has an account, a reset link is on its way.');
        return;
      }
    } catch (e) {
      msg(AERR(e.message || String(e)));
    } finally {
      busy(false);
    }
  };
  af.onsubmit = e => {
    e.preventDefault();
    run();
  };
}
