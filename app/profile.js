// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Backup file, the confirm pop-up, My equipment page

const BK = 'mygrind.bk';
const bkAt = () => +localStorage.getItem(BK) || 0;
function bkSince() {
  const t = bkAt();
  return S.brews.filter(b => (b.ts || 0) > t).length;
}
function bkUI(redraw) {
  const t = bkAt(),
    h = app.querySelector('#bkh');
  if (DB || window.claude) {
    app.querySelector('#bks').parentNode.hidden = true;
    h.textContent = (S.brews.length ? S.brews.length + ' brews · ' : '') + 'saved to your Claude account';
    return;
  }
  h.textContent =
    (S.brews.length ? S.brews.length + (S.brews.length > 1 ? ' brews · ' : ' brew · ') : '') +
    (t
      ? 'Last backup ' + new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
      : 'Not backed up yet');
  app.querySelector('#bks').onclick = async () => {
    const d = new Date(),
      name = 'cupgrade-backup-' + d.toISOString().slice(0, 10) + '.json';
    /* app:'sweet-spot' is the old name: keep it, or backups people already have stop restoring */
    const txt = JSON.stringify(
      { app: 'sweet-spot', v: 1, at: d.toISOString(), brews: S.brews, gear: S.gear, rs: S.rs, prof: S.prof },
      null,
      1
    );
    const file = new File([txt], name, { type: 'application/json' });
    let ok = false;
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Cupgrade backup' });
        ok = true;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
    if (!ok) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(file);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 1000);
    }
    localStorage.setItem(BK, String(Date.now()));
    toast('Backup saved.');
    redraw();
  };
  const f = app.querySelector('#bkf');
  app.querySelector('#bkr').onclick = () => f.click();
  f.onchange = async () => {
    const fl = f.files[0];
    if (!fl) return;
    let j;
    try {
      j = JSON.parse(await fl.text());
    } catch (e) {
      return toast('That file is not a Cupgrade backup.');
    }
    if (!j || j.app !== 'sweet-spot' || !Array.isArray(j.brews)) return toast('That file is not a Cupgrade backup.');
    const have = new Set(S.brews.map(b => b.id)),
      add = j.brews.filter(b => b && b.id && !have.has(b.id));
    for (const b of add) await putBrew(b);
    S.brews.sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const gh = new Set(S.gear.map(g => g.id));
    (j.gear || []).forEach(g => {
      if (g && g.id && !gh.has(g.id)) S.gear.push(g);
    });
    S.rs = { ...(j.rs || {}), ...S.rs };
    if (j.prof) {
      const P = j.prof;
      if (!S.prof.fmach) S.prof.fmach = P.fmach || ((P.methods || []).includes('moccamaster') ? 'Moccamaster' : '');
      for (const k of ['mach', 'machs', 'fmachs']) if (!S.prof[k]?.length && P[k]) S.prof[k] = P[k];
      S.prof.methods = [...new Set([...S.prof.methods, ...(P.methods || [])])];
      S.prof.grinders = [...new Set([...S.prof.grinders, ...(P.grinders || [])])];
      if (!S.prof.roast && P.roast) S.prof.roast = P.roast;
      S.prof.done = 1;
    }
    await saveProf();
    toast(
      add.length
        ? 'Restored ' + add.length + ' brew' + (add.length > 1 ? 's' : '') + '.'
        : 'Nothing new: all brews were already here.'
    );
    f.value = '';
    redraw();
  };
}
/* a pop-up takes the focus itself, so no button opens with an orange frame; Tab goes to the first button */
function focusBox(m) {
  const x = m.querySelector('.mbox');
  x.tabIndex = -1;
  x.focus();
}
function askConfirm(q, sub, yes, no, red) {
  return new Promise(res => {
    const m = document.createElement('div');
    m.className = 'modal';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.innerHTML = `<div class="mbox"><p>${esc(q)}</p>${sub ? `<small>${esc(sub)}</small>` : ''}<div class="row"><button class="btn alt" type="button" data-a="0">${esc(no)}</button><button class="btn${red ? ' del' : ''}" type="button" data-a="1">${esc(yes)}</button></div></div>`;
    const done = v => {
      m.remove();
      document.removeEventListener('keydown', key);
      res(v);
    };
    const key = e => {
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
  });
}
function renderProfile() {
  pmOpen = false;
  const draw = () => {
    const mm = myMethods(),
      mg = myGrinders();
    app.innerHTML = `<section class="band rhead"><div class="wrap"><h1>My equipment</h1></div></section>
    <section class="band"><div class="wrap f welcome" id="pwrap" style="display:grid;gap:22px">
     <div><h3>My methods</h3>
      <div class="seg" id="pm">${mm.map(k => chip('data-m', k, METHODS[k].name)).join('')}${(S.prof.extra || []).map(x => chip('data-x', x, x)).join('')}${methodFieldHTML(pmOpen || (!mm.length && !(S.prof.extra || []).length))}</div>
     ${machHTML()}
     ${fmHTML()}
     <div><h3>My grinders</h3>${grinderPickHTML(true)}</div>
     <p class="hint" id="appv" style="margin-top:18px;text-align:center">Cupgrade beta ${APPV} · ${APPD}</p>
    </div></section>`;
    app.querySelectorAll('#pm [data-x]').forEach(
      b =>
        (b.onclick = () => {
          S.prof.extra = (S.prof.extra || []).filter(x => x !== b.dataset.x);
          saveProf();
          draw();
        })
    );
    methodFieldWire(draw);
    app.querySelectorAll('#pm [data-m]').forEach(
      b =>
        (b.onclick = () => {
          const k = b.dataset.m;
          S.prof.methods = S.prof.methods.filter(x => x !== k);
          mRemoved(k, true);
          saveProf();
          draw();
        })
    );
    grinderPickWire(draw);
    machWire(draw);
    fmWire(draw);
  };
  draw();
}
