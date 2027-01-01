// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Log a brew

/* Add a brew lists methods in the Recipe suggestions order (Erwin 21 Dec; re-rank later from usage stats) */
const LOGM = () =>
  [...DEVICES, ...Object.keys(METHODS).filter(k => !DEVICES.includes(k))]
    .filter(k => METHODS[k])
    .map(k => [k, METHODS[k]]);
let logNew = false; /* set when "Set up a new brew" was tapped on the Add a brew start */
/* Erwin 22 Dec: brew time only where it tells you something: pour-over drawdown and phin drip time (espresso has its shot time) */
const BTM = m => ['v60', 'chemex', 'kalita', 'phin', 'switch', 'cone', 'origami', 'orea'].includes(m);
function renderLog(edit) {
  const cb = S.brews.filter(b => b.method !== 'matcha'),
    last = cb[0] || {}; /* coffee only */
  /* Erwin 22 Dec: starts with Set up a new brew (big orange box), then Brew again with your last 3 different brews (coffee + method) */
  const DRAFT = !edit && !pendingDraft && !logNew ? actFor('l', 'log') : null; /* what you were filling in */
  if (!DRAFT && !edit && !pendingDraft && !logNew && cb.length) {
    const seen = new Set(),
      ls = cb
        .filter(b => {
          const k = [b.method, b.mx, b.coffee, b.roaster].map(norm).join('|');
          return !seen.has(k) && seen.add(k);
        })
        .slice(0, 3);
    app.innerHTML = `<section class="band rhead"><div class="wrap"><h1>Log a brew</h1></div></section>
    <section class="band lgstart"><div class="wrap"><button type="button" class="lgnew" id="lg-new"><span>Set up a new brew</span>${CHEV}</button>
     <h2>Brew again</h2>${ls.map((b, i) => `<div class="lgc">${againCard(b, againOf(b), { id: i ? 'lg-again' + i : 'lg-again', label: fmtDate(b.ts) })}${canLog(b) ? `<button type="button" class="lgj" data-log="${i}" aria-label="Just log it: ${esc([b.coffee, mName(b)].filter(Boolean).join(', '))}">Just log it ›</button>` : ''}</div>`).join('')}</div></section>`;
    ls.forEach((b, i) => (app.querySelector(i ? '#lg-again' + i : '#lg-again').onclick = () => brewAgain(b)));
    app.querySelectorAll('[data-log]').forEach(
      x =>
        (x.onclick = () => {
          justLog(ls[+x.dataset.log]);
        })
    );
    app.querySelector('#lg-new').onclick = () => {
      logNew = true;
      renderLog(null);
      logNew = false;
      actBar();
      track('log_new', {});
    };
    return;
  }
  if (DRAFT) pendingDraft = { ...DRAFT.b, ...DRAFT.f, rated: !!DRAFT.tasted, taste: { ...DRAFT.taste } };
  const mm = myMethods(),
    dm = mm.length === 1 ? mm[0] : mm.length ? (mm.includes(last.method) ? last.method : mm[0]) : last.method || 'v60';
  const d = edit
    ? JSON.parse(JSON.stringify(edit))
    : pendingDraft || {
        method: dm,
        dose: '',
        water: '',
        temp: '',
        grinder: defGrinder(S.brews.find(b => b.method === dm)?.grinder || last.grinder, dm),
        grind: '',
        roaster: last.roaster || '',
        coffee: last.coffee || '',
        taste: { strength: 0, flavor: 0, finish: 0 },
        rated: false
      };
  pendingDraft = null;
  d.taste = d.taste || { strength: 0, flavor: 0, finish: 0 };
  if (!edit) {
    useMach(d.mach);
    modeOf(d);
  }
  let lm = d.mach || '',
    lfm =
      d.method === 'moccamaster'
        ? edit
          ? fmOf(edit)
          : d.fmach || myFM()
        : myFM(); /* the machine of this brew: of an espresso you edit, and of a filter brew */
  const mk = d.method;
  const cupM = () => (method === 'espresso' && (edit ? d.cup && lm : isCup(myMach()) && myMach())) || '';
  /* bean-to-cup: strength and ml */ const autoM = () =>
    !!(cupM() && cupS(cupM()).auto); /* nunc. in Dynamic: only the drink */
  /* Erwin 21 Dec: "Log a brew" Setup works like a recipe's Setup: method on top, then coffee, roast, grinder, the wheels and the grind setting */
  const mOpts = LOGM().filter(([k]) => k !== 'other' && (k !== 'coldbrew' || k === mk || mm.includes(k)));
  const mShown = k => k === mk || (mm.length ? mm.includes(k) : DEVICES.slice(0, 4).includes(k));
  /* Erwin 22 Dec: method is a dropdown to save space; your methods first, the rest under "More methods", then "+ Add" */
  const mOptsHTML = (cur = mk, mxv = d.mx) => {
    const a = mOpts.filter(([k]) => mShown(k)),
      b = mOpts.filter(([k]) => !mShown(k)),
      o = ([k, m]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${esc(m.name)}</option>`;
    return (
      a.map(o).join('') +
      (cur === 'other' ? `<option value="other" selected>${esc(mxv || 'Other')}</option>` : '') +
      (b.length ? `<optgroup label="More methods">${b.map(o).join('')}</optgroup>` : '') +
      '<option value="__add">+ Add another method…</option>'
    );
  };
  app.innerHTML = `<section class="band rhead mini lghead"><div class="wrap"><h1>${edit ? 'Edit brew' : 'Log a brew'}</h1></div></section>
  <section class="band lgbody"><div class="wrap"><form class="f" id="fm" autocomplete="off">
   <div class="lp f" data-p="setup">
    <label class="rg lgm" for="f-m">Method <select id="f-m">${mOptsHTML()}</select></label>
    <div id="lgma" hidden></div>
    <span class="madd lgmx" id="lgmx" hidden><input id="lgmi" placeholder="What else do you brew with?" aria-label="Other brew method"><button type="button" class="btn sm" id="lgmok">Add</button></span>
    <div class="rgs"><div class="rg rcf"><label for="f-coffee">Coffee</label><span class="cw"><input id="f-coffee" value="${esc(d.coffee)}" placeholder="Which coffee? Search or add"></span></div><input type="hidden" id="f-roaster" value="${esc(d.roaster)}">
     <label class="rg" for="f-ro">Roast <select id="f-ro"><option value="">Not sure</option>${RKEYS.map(k => `<option value="${k}">${ROAST[k].n}</option>`).join('')}</select></label>
     <label class="rg" for="f-grinder">Grinder <select id="f-grinder">${grinderOptions(d.grinder, true, d.method)}</select></label></div>
    <p class="hint lgh" id="roh"></p>
    <div id="addg" class="addg" hidden><h3>Add your own grinder</h3>
     <div class="g2"><label class="fl">Name<input id="ag-name" placeholder="e.g. Lagom Mini 2"></label>
     <label class="fl">How is the dial marked?<select id="ag-type"><option value="num">Numbers</option><option value="clicks">Clicks counted from closed</option><option value="marks">Dots, letters or words</option><option value="free">No markings</option></select></label></div>
     <div class="g2" id="ag-range"><label class="fl">Finest number<input id="ag-min" type="number" inputmode="numeric" value="0"></label><label class="fl">Coarsest number<input id="ag-max" type="number" inputmode="numeric" value="40"></label></div>
     <label class="fl" id="ag-marksl" hidden>Marks from finest to coarsest, separated by spaces. Use a full stop for a dot.<input id="ag-marks" placeholder="e.g. . . E S P R E S S O . F I L T E R . ."></label>
     <div class="row"><button type="button" class="btn sm" id="ag-save">Add grinder</button><button type="button" class="btn ghost sm" id="ag-cancel">Cancel</button></div></div>
    <div class="fl lgg"><span class="lh">Grind setting</span><div id="gauge" class="gauge"></div><span class="hint" id="ghint"></span></div>
    ${bbar(null, goBtn('brew', 'Next'))}
   </div>
   <div class="lp f" data-p="brew" hidden>
    <p class="hint lgt" id="psrc"></p>
    <div class="sclr lgw"><div class="scaler two"><div class="num wn"><span class="lb" id="lh-d">Coffee</span><div class="wheel sm" id="w-dose"></div></div><div class="num wn"><span class="lb" id="lh-w">Water</span><div class="wheel sm" id="w-water"></div></div></div>
     <div class="rside"><span class="lb">Ratio</span><b id="lrt"></b><button type="button" class="btn ghost sm" id="lreset" hidden>Reset</button></div></div>
    <div class="hint lgt" id="rhint"><span id="rstd"></span><button type="button" class="btn ghost sm" id="rgo"></button></div>
    <div class="sclr lgw"><div class="scaler two"><div class="num wn" id="n-time"><span class="lb" id="lh-s">Brew time</span><div class="wheel sm" id="w-time"></div></div><div class="num wn" id="n-temp"><span class="lb">Temperature</span><div class="wheel sm" id="w-temp"></div></div></div>
     <div class="rside" id="tmh"></div></div>
    <p class="hint lgt" id="tset" hidden></p>
    <input type="hidden" id="f-dose" value="${esc(d.dose)}"><input type="hidden" id="f-water" value="${esc(d.water)}"><input type="hidden" id="f-temp" value="${esc(d.temp ?? '')}"><input type="hidden" id="f-str" value="${esc(d.str ?? '')}"><input type="hidden" id="f-shot" value="${esc(d.shot || '')}"><input type="hidden" id="f-btime" value="${esc(d.btime || '')}">
    ${bbar(['setup', 'Setup'], goBtn('result', 'Rate it'))}
   </div>
   <div class="lp f" data-p="result" hidden>
   <p class="hint lgsum" id="lgsum" hidden></p>
   <div class="taste"><input type="checkbox" id="f-rated" ${d.rated ? 'checked' : ''} hidden>
    <div id="tbox"><div id="tq"></div><div id="adv"></div></div></div>
   <button type="button" class="lnk" id="addn" ${d.notes || d.note ? 'hidden' : ''}>+ Add a note (optional)</button>
   <label class="fl" id="nbox" ${d.notes || d.note ? '' : 'hidden'}><textarea id="f-notes" aria-label="Note" placeholder="Brew time, filter, anything to remember">${esc(d.notes || d.note || '')}</textarea></label>
   ${bbar(['brew', 'Brew'], `<button class="btn savt" type="submit" id="sv">${edit ? 'Save changes' : saveTxt(d.rated)}</button>`)}</div>
  </form></div></section>
  <nav class="stages" aria-label="Brew log steps"><button type="button" data-p="setup" aria-pressed="true">Setup</button><button type="button" data-p="brew">Brew</button><button type="button" data-p="result">Result</button></nav>`;
  /* Erwin 22 Dec: Setup = method, coffee, roast, grinder, grind; the Brew tab holds the wheels */
  const LST = ['setup', 'brew', 'result'],
    LSL = { setup: 'Setup', brew: 'Brew', result: 'Result' };
  const logFilled = k => {
    const v = x => (app.querySelector(x)?.value || '').trim();
    return k === 'brew' ? autoM() || !!((v('#f-dose') || cupM()) && v('#f-water')) : true;
  };
  const lstep = n => {
    if (n === 'result') {
      if (d.jump) lgSum();
    }
    app.querySelectorAll('.lp').forEach(e => (e.hidden = e.dataset.p !== n));
    app.querySelectorAll('.stages button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === n));
    app.scrollTop = 0;
    setSteps(LST, LSL, n, lstep, logFilled);
    at = n;
    keepLog();
  };
  app.querySelectorAll('.stages button').forEach(b => (b.onclick = () => lstep(b.dataset.p)));
  setSteps(LST, LSL, 'setup', lstep, logFilled);
  {
    const $a = app.querySelector('#addn');
    $a.onclick = () => {
      $a.hidden = true;
      app.querySelector('#nbox').hidden = false;
      app.querySelector('#f-notes').focus();
    };
  }
  const q = s => app.querySelector(s);
  let method = mk,
    stars = d.stars || 0,
    useNext = edit ? !!d.useNext : d.useNext !== false,
    grindVal = d.grind || '',
    roast = d.roast || '',
    roastSet = !!d.roast;
  const val = () => ({
    method,
    roaster: q('#f-roaster').value.trim(),
    coffee: q('#f-coffee').value.trim(),
    grinder: q('#f-grinder').value === '__add' ? '' : q('#f-grinder').value,
    grind: grindVal,
    dose: parseFloat(q('#f-dose').value) || '',
    water: parseFloat(q('#f-water').value) || '',
    temp: method === 'espresso' || q('#f-temp').value === '' ? '' : +q('#f-temp').value,
    roast,
    notes: q('#f-notes').value,
    ...(method === 'espresso'
      ? {
          shot: shSet ? +q('#f-shot').value || '' : '',
          target: d.target && d.method === 'espresso' ? d.target : parseFloat(q('#f-water').value) || '',
          ...(cupM()
            ? {
                cup: 1,
                mach: cupM(),
                str: +q('#f-str').value || 0,
                dose: '',
                shot: '',
                target: '',
                ...(autoM() ? { water: '' } : {})
              }
            : { mach: edit ? lm : myMach() })
        }
      : { btime: btSet && BTM(method) ? +q('#f-btime').value || '' : '' }),
    ...(method === 'moccamaster' ? { fmach: lfm } : {}),
    ...(method === 'other' && mx ? { mx } : {})
  });
  /* your last brew with this method and grinder: of this coffee if there is one */
  function lastOn() {
    const g = norm(q('#f-grinder').value || ''),
      L = S.brews.filter(
        b =>
          b.method === method &&
          b.grind &&
          (isWac(b) || gKey(b) === method) &&
          !b.cup === !cupM() &&
          norm(b.grinder || '') === g &&
          (!edit || b.id !== edit.id)
      );
    return L.find(sameCof) || L[0];
  }
  function sameCof(b) {
    const c = norm(q('#f-coffee').value.trim()),
      r = norm(q('#f-roaster').value.trim());
    return !!c && norm(b.coffee || '') === c && (!r || !b.roaster || norm(b.roaster) === r);
  }
  /* what you fill in is kept until you save, unless another brew is waiting */
  let used = false,
    at = 'setup';
  ['pointerdown', 'keydown', 'input'].forEach(k =>
    q('#fm').addEventListener(k, () => {
      used = true;
    })
  );
  q('#f-notes').addEventListener('input', () => keepLog());
  function keepLog() {
    if (edit || (!used && !d.jump) || !app.contains(q('#fm')) || (ACT && ACT.k !== 'l' && actLive())) return;
    const b = val();
    if (b.method === 'other' && !b.mx) return;
    actSet({
      k: 'l',
      key: 'log',
      done: 1,
      step: at,
      tasted: tasted ? 1 : 0,
      taste: { ...d.taste },
      f: {
        ...(d.rk ? { rk: d.rk } : {}),
        btSet,
        shSet,
        ...(b.shot ? {} : { shot: '' }),
        jump: d.jump || 0,
        was: d.was,
        step: at
      },
      b: { ...b, ...(d.rk && RECIPES[d.rk]?.method === b.method ? { rk: d.rk } : {}) }
    });
  }
  function hints() {
    const v = val(),
      m = METHODS[method],
      g = grinderBy(v.grinder);
    if (cupM()) q('#lreset').hidden = true;
    else {
      const s = startAmt();
      q('#lreset').hidden = r1(+v.dose || 0) === r1(s.dose) && Math.round(+v.water || 0) === Math.round(s.water);
    } /* like a recipe: only once something changed */
    q('#lrt').textContent = v.dose && v.water ? '1:' + RT(v.water / v.dose) : '–';
    q('#lrt').closest('.rside').hidden = !!cupM();
    /* the standard ratio, rounded like the box above, and one tap to go there (Erwin 25 Dec) */
    const sr = '1:' + RT(1000 / m.ratio),
      no = cupM() || method === 'other';
    q('#rhint').hidden = method === 'other' || autoM();
    q('#rstd').textContent = cupM()
      ? cupS(cupM()).rg
        ? 'Standard for espresso: 40 ml'
        : 'Standard for espresso: 25 to 40 ml'
      : method === 'espresso'
        ? `Standard for espresso: ${sr}, 25 to 30 s`
        : `Standard for ${mLbl()}: ${sr}`;
    {
      const no = cupM() || (method === 'espresso' ? shSet : btSet || !BTM(method));
      q('#tset').hidden = !!no;
      q('#tset').textContent = 'Not timed? Leave it, then no time is saved.';
    }
    q('#rgo').textContent = 'Use ' + sr;
    q('#rgo').classList.toggle('off', !!no || !v.dose || stdW() === +v.water || '1:' + RT(v.water / v.dose) === sr);
    /* why these amounts, and what a change does (Erwin 25 Dec) */
    q('#psrc').textContent = (cupM() ? touched : !q('#lreset').hidden || othSet)
      ? edit
        ? 'Changed. It is kept when you save.'
        : 'Changed for this brew. Your earlier brews stay the same.'
      : srcT;
    const prev = v.grinder ? lastOn() : null;
    q('#ghint').textContent = prev
      ? `Last ${METHODS[method].name} on this grinder: ${prev.grind}${prev.coffee && !sameCof(prev) ? ' (' + prev.coffee + ')' : ''}${prev.stars ? ' (' + prev.stars + '/5)' : ''}`
      : '';
  }
  function adv() {
    keepLog();
    if (!edit) q('#sv').textContent = saveTxt(tasted);
    if (!tasted) {
      q('#adv').innerHTML = '';
      return;
    }
    const v = {
      ...val(),
      ...(d.rk && RECIPES[d.rk]?.method === method ? { rk: d.rk } : {}),
      ...(edit ? { id: edit.id, ts: edit.ts } : {})
    };
    q('#adv').innerHTML = advHTML(advise(v, d.taste), method, 3, '', v);
  }
  let tasted = !!d.rated;
  const tUI = () =>
    tasteUI(
      q('#tq'),
      d.taste,
      () => {
        q('#f-rated').checked = true;
        tasted = true;
        adv();
      },
      slFor(method),
      tasted
    );
  tUI();
  /* Erwin 21 Dec: "+ Add" shows the other methods and asks what else people brew with, so we learn what they use */
  let mx = d.mx || '',
    btSet = !!(d.btime && (edit || d.btSet)),
    shSet = !!(d.shot && (edit || d.shSet)); /* a time is saved only when you set it */
  let prevM = mk;
  q('#f-m').onchange = () => {
    const v = q('#f-m').value;
    if (v === '__add') {
      q('#f-m').value = prevM;
      q('#lgmx').hidden = false;
      q('#lgmi').focus();
      track('log_madd', {});
      return;
    }
    prevM = v;
    pickM(v);
  };
  {
    const go = async () => {
      const i = q('#lgmi'),
        v = i.value.trim();
      if (!v) return;
      const r = await smartAdd(v, 'method');
      if (!r || !app.contains(i)) return;
      i.value = '';
      q('#lgmx').hidden = true;
      if (r.kind === 'grinder') {
        const fg = q('#f-grinder');
        fg.innerHTML = grinderOptions(r.id, true, method);
        fg.dispatchEvent(new Event('change'));
        return;
      }
      const k =
        r.kind === 'machine'
          ? 'espresso'
          : r.kind === 'fm'
            ? 'moccamaster'
            : r.kind === 'method' && !r.isNew
              ? r.id
              : 'other';
      if (k === 'other') mx = r.label;
      else if (!mOpts.some(([x]) => x === k)) mOpts.push([k, METHODS[k]]);
      q('#f-m').innerHTML = mOptsHTML(k, mx);
      prevM = k;
      pickM(k);
    };
    q('#lgmok').onclick = go;
    q('#lgmi').onkeydown = e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        go();
      }
    };
  }
  /* which machine, when you have more than one. A saved espresso keeps its kind: a bean-to-cup brew has no dose or shot time */
  const machUI = () => {
    const w = q('#lgma'),
      E = method === 'espresso',
      cur = E ? (edit ? lm : myMach()) : lfm,
      l = E ? myMachs().filter(n => !edit || isCup(n) === !!d.cup) : method === 'moccamaster' ? myFMs() : [],
      o = cur && inL(l, cur) < 0 ? [cur, ...l] : l;
    const pk = o.length > 1 || (E && edit && !cur && o.length),
      mo = E && !edit && machX(cur)?.modes;
    w.hidden = !pk && !mo;
    w.innerHTML =
      (mo ? modePick('f-mode') : '') +
      (!pk
        ? ''
        : `<label class="rg lgm" for="f-mach">Machine <select id="f-mach">${E && !cur ? '<option value="">Not filled in</option>' : ''}${mOpt(o, cur)}</select></label>`);
    if (mo)
      q('#f-mode').onchange = e => {
        setMode(e.target.value);
        touched = false;
        pickM('espresso');
        q('#f-mode')?.focus();
      };
    if (pk)
      q('#f-mach').onchange = e => {
        const v = e.target.value;
        if (!E) {
          lfm = v;
          if (!edit) setFM(v);
          hints();
          adv();
          return;
        }
        if (edit) {
          lm = v;
          if (d.cup) wheels();
          hints();
          adv();
          return;
        }
        useMach(v);
        if (isCup(v) !== isCup(cur)) touched = false;
        pickM('espresso');
        q('#f-mach')?.focus();
      };
  };
  let ownG = !!(edit || DRAFT || d.rk || d.jump),
    setG = false;
  q('#f-grinder').addEventListener('change', () => {
    if (!setG) ownG = true;
  }); /* ownG: they chose the grinder themselves */
  const pickM = k => {
    method = k;
    machUI();
    if (!edit) grindVal = '';
    {
      const fg = q('#f-grinder');
      if (fg) {
        const old = fg.value;
        let v = fg.value;
        if (method !== 'espresso' && isBuilt(v)) v = defGrinder('', method);
        else if (
          method === 'espresso' &&
          (!ownG || myGrinders().some(isBuilt)) &&
          (!isBuilt(v) || myMachs().length > 1)
        )
          v = defGrinder(v, 'espresso');
        if (!ownG && !isBuilt(v)) v = defGrinder(v, method);
        fg.innerHTML = grinderOptions(v, true, method);
        if (fg.value !== old) {
          setG = true;
          fg.dispatchEvent(new Event('change'));
          setG = false;
        }
      }
    }
    d.taste = { strength: 0, flavor: 0, finish: 0 };
    tasted = q('#f-rated').checked = false; /* other questions, so the answers start again */
    tUI();
    dial();
    touched ? wheels() : preset();
    roastUI();
    hints();
    adv();
  };
  const findR = n => allRoasters().find(r => norm(r.name) === norm(n));
  const rnote = () => {
    const rv = q('#f-roaster').value.trim(),
      r = findR(rv);
    const h = q('#rhint2');
    if (h) h.textContent = rv ? [r ? r.name : rv, r?.city].filter(Boolean).join(' · ') : '';
  };
  combo(
    q('#f-coffee'),
    coffeeList,
    (v, isNew, item) => {
      if (isNew && v) {
        newCoffee(v).then(nc => {
          if (!nc) {
            q('#f-coffee').value = '';
            q('#f-roaster').value = '';
          } else {
            q('#f-coffee').value = nc.coffee;
            q('#f-roaster').value = nc.roaster;
            if (nc.roast) {
              roast = nc.roast;
              roastSet = true;
              if (!tempTouched && METHODS[method].temp != null) q('#f-temp').value = roastTemp(method, roast);
            }
          }
          rnote();
          roastUI(!roastSet);
          if (!touched) preset();
          else wheels();
          hints();
        });
        return;
      }
      q('#f-roaster').value = item?.r || roasterOf(v) || '';
      rnote();
    },
    'coffee',
    false,
    true
  );
  q('#f-coffee').addEventListener('change', () => {
    const v = q('#f-coffee').value.trim();
    if (!v) q('#f-roaster').value = '';
    else if (!q('#f-roaster').value) q('#f-roaster').value = roasterOf(v);
    rnote();
  });
  q('#f-roaster').addEventListener('input', rnote);
  rnote();
  function roastUI(fromCoffee) {
    const ri = roastInfo(q('#f-roaster').value.trim(), q('#f-coffee').value.trim());
    if (fromCoffee && !roastSet) roast = ri.def;
    q('#f-ro').value = ROAST[roast] ? roast : '';
    q('#roh').textContent =
      !q('#f-coffee').value.trim() && !q('#f-roaster').value.trim()
        ? ''
        : ri.opts.length > 1
          ? `Sold as ${ri.opts.map(k => ROAST[k].n.toLowerCase()).join(' or ')} roast. Which is yours?`
          : '';
    const th = ROAST[roast],
      mt = METHODS[method].temp,
      no = mt == null || method === 'espresso',
      [lo, hi] = no ? [] : th ? th.t : [mt - 4, Math.min(100, mt + 1)];
    q('#tmh').hidden = no;
    q('#tmh').innerHTML = no
      ? ''
      : `<span class="tl">${th ? th.n + ' roast' : 'Usual'}</span><b>${lo}–${hi} °C</b><span><span class="bkey"></span> suggested</span>`;
  }
  q('#f-ro').onchange = () => {
    roast = q('#f-ro').value;
    roastSet = true;
    roastUI();
    if (!tempTouched && METHODS[method].temp != null && roast) q('#f-temp').value = roastTemp(method, roast);
    wheels();
    hints();
    adv();
  };
  ['#f-roaster', '#f-coffee'].forEach(s =>
    q(s).addEventListener('change', () => {
      roastSet = roastSet && !!edit;
      const o = !edit && S.brews.find(b => b.method === method && sameCof(b) && ROAST[b.roast]);
      if (o && !roastSet) {
        roast = o.roast;
        roastSet = true;
      }
      roastUI(true);
      if (!tempTouched && !touched) preset();
      if (!edit && !gT && q('#gauge')) {
        grindVal = '';
        dial();
        hints();
        adv();
      }
    })
  );
  q('#f-rated').onchange = adv;
  /* start the grind setting from your last brew with this method and grinder, like a recipe does */
  let gT = !!d.grind;
  /* you chose the grind yourself */ ['pointerdown', 'keydown', 'input'].forEach(k =>
    q('#gauge').addEventListener(k, () => {
      gT = true;
    })
  );
  const lastGrind = () => {
    const pb = lastOn();
    return pb ? String(pb.useNext && pb.next?.grind ? pb.next.grind : pb.grind) : '';
  };
  const dial = () => {
    const fx = !!cupS(cupM()).fix;
    q('.lgg').hidden = fx;
    if (fx) {
      grindVal = '';
      return;
    }
    if (!grindVal && !edit) grindVal = lastGrind();
    gauge(q('#gauge'), grinderBy(q('#f-grinder').value), method, grindVal, l => {
      if (!q('#f-roaster')) return;
      /* the dial can still settle after you left */ grindVal = l;
      hints();
      adv();
    });
  };
  let prevG = q('#f-grinder').value;
  q('#f-grinder').onchange = e => {
    if (e.target.value === '__add') {
      q('#addg').hidden = false;
      q('#ag-name').focus();
      return;
    }
    q('#addg').hidden = true;
    if (e.target.value !== prevG) grindVal = '';
    prevG = e.target.value;
    dial();
    hints();
    adv();
  };
  app.querySelectorAll('#gseg button').forEach(
    b =>
      (b.onclick = () => {
        const sel = q('#f-grinder');
        sel.value = [...sel.options].find(o => norm(o.value) === norm(b.dataset.g))?.value || '';
        sel.dispatchEvent(new Event('change'));
      })
  );
  q('#f-grinder').addEventListener('change', () =>
    app
      .querySelectorAll('#gseg button')
      .forEach(b => b.classList.toggle('on', norm(b.dataset.g) === norm(q('#f-grinder').value)))
  );
  q('#ag-type').onchange = e => {
    const t = e.target.value;
    q('#ag-range').hidden = !(t === 'num' || t === 'clicks');
    q('#ag-min').disabled = t === 'clicks';
    q('#ag-marksl').hidden = t !== 'marks';
  };
  q('#ag-cancel').onclick = () => {
    q('#addg').hidden = true;
    q('#f-grinder').value = prevG;
  };
  q('#ag-save').onclick = async () => {
    const name = q('#ag-name').value.trim(),
      t = q('#ag-type').value;
    if (!name) {
      toast('Give your grinder a name.');
      return;
    }
    let scale = { t: 'free' };
    if (t === 'num' || t === 'clicks') {
      const lo = t === 'clicks' ? 0 : Math.round(+q('#ag-min').value || 0),
        hi = Math.round(+q('#ag-max').value || 0);
      if (hi <= lo || hi - lo > 300) {
        toast('Check the finest and coarsest numbers.');
        return;
      }
      scale = { t, min: lo, max: hi };
    }
    if (t === 'marks') {
      const mk = q('#ag-marks').value.trim().split(/\s+/).filter(Boolean);
      if (mk.length < 3) {
        toast('Add at least three marks.');
        return;
      }
      const seen = {};
      scale = {
        t: 'marks',
        marks: mk.map(x => {
          const m = x === '.' ? '•' : x.slice(0, 4);
          seen[m] = (seen[m] || 0) + 1;
          return { m, l: m === '•' ? 'Dot ' + seen[m] : seen[m] > 1 ? m + ' (' + seen[m] + ')' : m };
        })
      };
    }
    /* a machine with a built-in grinder, typed here: add it as the machine (Erwin, 27 Dec) */
    const km = gearMatch(name, 'grinder');
    if (km?.sure && km.kind === 'machine' && km.item?.gr) {
      await smartAdd(name, 'grinder');
      if (!q('#addg')) return;
      q('#addg').hidden = true;
      q('#f-grinder').innerHTML = grinderOptions(method === 'espresso' ? machGrinder(km.id) : prevG, true, method);
      prevG = q('#f-grinder').value;
      grindVal = '';
      machUI();
      dial();
      if (!touched) preset();
      else wheels();
      hints();
      adv();
      return;
    }
    await addGear('grinder', name, { scale, step: 1, how: 'Your own grinder.' });
    suggest('grinder', name, { scale: scale.t });
    q('#f-grinder').innerHTML = grinderOptions(name, true, method);
    q('#addg').hidden = true;
    prevG = name;
    grindVal = '';
    dial();
    hints();
    adv();
    toast('Grinder added.');
  };
  ['#f-dose', '#f-water', '#f-temp'].forEach(s =>
    q(s).addEventListener('input', () => {
      hints();
      adv();
    })
  );
  /* Reset (Erwin 25 Dec): coffee and water go back to where they started; your own time and temperature stay */
  const ini = edit || (d.dose && d.water) ? { method, dose: +d.dose, water: +d.water } : null;
  let othSet = false;
  /* text above the wheels: where the amounts come from */
  let srcT = edit
    ? 'The amounts you saved. Change what isn’t right.'
    : 'Filled in from your last brew. Change what was different this time.';
  function mLbl() {
    return method === 'espresso' ? 'espresso' : method === 'moccamaster' ? 'a filter machine' : METHODS[method].name;
  }
  /* water for the standard ratio with your coffee, on a step of the wheel */
  function stdW() {
    const s = METHODS[method].ratio >= 400 ? 1 : 5;
    return Math.round(((parseFloat(q('#f-dose').value) || 0) * 1000) / METHODS[method].ratio / s) * s;
  }
  q('#rgo').onclick = () => {
    q('#f-water').value = stdW();
    touched = true;
    wheels();
    hints();
    adv();
  };
  function startAmt() {
    return ini && ini.method === method ? ini : startOf().v;
  }
  q('#lreset').onclick = () => {
    const s = startAmt();
    if (!ini && !othSet) {
      touched = false;
      preset();
      return;
    }
    q('#f-dose').value = s.dose;
    q('#f-water').value = s.water;
    wheels();
    hints();
    adv();
  };
  let touched = !!(edit || (d.dose && d.water)),
    tempTouched = !!(edit || (d.temp !== '' && d.temp != null));
  /* where the wheels start for this method and coffee, and where that comes from */
  function startOf() {
    const m = METHODS[method],
      coffee = q('#f-coffee').value.trim().toLowerCase();
    const mine = S.brews.filter(
      b => b.method === method && !b.cup === !cupM() && !isWac(b) && (!edit || b.id !== edit.id)
    );
    const best = mine.find(sameCof) || mine[0];
    const rc = Object.values(RECIPES).find(r => r.method === method);
    let v, src;
    if (best) {
      const n = best.rated && best.next && best.useNext ? best.next : best;
      v = { dose: +n.dose || +best.dose, water: +n.water || +best.water, temp: n.temp ?? best.temp };
      const L = `your last ${sameCof(best) ? 'brew of this coffee' : method === 'moccamaster' ? 'filter machine brew' : mLbl()} (${fmtShort(best.ts)})`;
      src =
        (n === best ? `Filled in from ${L}.` : `${L[0].toUpperCase() + L.slice(1)} with our suggested change.`) +
        ' Change what was different this time.';
    } else if (rc) {
      v = { dose: rc.dose, water: rc.water, temp: m.temp };
      src = `Filled in from our ${method === 'moccamaster' ? 'filter machine' : mLbl()} recipe. Change it to what you used.`;
    } else {
      const w = m.serving;
      v = { dose: r1((w * m.ratio) / 1000), water: w, temp: m.temp };
      src = 'A good place to start. Change it to what you used.';
    }
    return { v, src, best, rc, m, coffee };
  }
  function preset() {
    const m = METHODS[method],
      coffee = q('#f-coffee').value.trim().toLowerCase();
    const mine = S.brews.filter(
      b => b.method === method && !b.cup === !cupM() && !isWac(b) && (!edit || b.id !== edit.id)
    );
    if (cupM()) {
      const b = mine.filter(x => x.cup && isAuto(x) === autoM()),
        c = b.find(b => coffee && String(b.coffee).toLowerCase() === coffee) || b[0],
        n = c && ((c.useNext && c.next) || c);
      q('#f-str').value = n ? n.str : Math.max(0, cupS(cupM()).s.length - 2);
      q('#f-water').value = (n && n.water) || 40;
      q('#f-dose').value = '';
      srcT = c
        ? `Filled in from your last espresso (${fmtShort(c.ts)}). Change what was different this time.`
        : 'A good place to start. Change it to what you used.';
      wheels();
      hints();
      adv();
      return;
    }
    const { v, src, best, rc } = startOf();
    const same = best && sameCof(best) && (best.roast || '') === roast;
    if (roast && m.temp != null && !same) {
      const R = ROAST[roast];
      const nt = v.temp == null || v.temp < R.t[0] || v.temp > R.t[1] || !best ? roastTemp(method, roast) : v.temp;
      v.temp = nt;
    }
    q('#f-dose').value = v.dose;
    q('#f-water').value = v.water;
    q('#f-temp').value = v.temp ?? '';
    if (method === 'espresso') q('#f-shot').value = (best && best.shot) || 28;
    else {
      const st = rc && rc.steps && rc.steps.length ? rc.steps[rc.steps.length - 1].end : 0;
      q('#f-btime').value = (best && +best.btime) || (st >= 30 && st <= 1200 ? Math.round(st / 15) * 15 : 180);
    }
    srcT = src;
    wheels();
    hints();
    adv();
  }
  function wheels() {
    const m = METHODS[method],
      big = m.ratio >= 400,
      E = method === 'espresso';
    const range = (a, b, st) => {
      const o = [];
      for (let x = a; x <= b + 1e-9; x += st) o.push(Math.round(x * 10) / 10);
      return o;
    };
    const set = (id, val) => {
      q(id).value = val;
      touched = true;
      if (id !== '#f-dose' && id !== '#f-water') othSet = true;
      if (id === '#f-temp') tempTouched = true;
      hints();
      adv();
    };
    q('#lh-d').textContent = E ? 'Dose in' : 'Coffee';
    q('#lh-w').textContent = E ? 'Yield out' : 'Water';
    q('#lh-s').textContent = E ? 'Shot time' : 'Brew time';
    q('#n-temp').hidden = E;
    q('#n-time').hidden = !E && !BTM(method);
    {
      const s = q('#w-time').closest('.scaler').classList;
      s.toggle('two', !E && BTM(method));
      s.toggle('one', E || !BTM(method));
    }
    q('#n-time').closest('.sclr').hidden = !!cupM();
    {
      const A = autoM(),
        n = q('#w-water').closest('.num');
      n.hidden = A;
      n.parentElement.classList.toggle('two', !A);
      n.parentElement.classList.toggle('one', A);
    }
    if (cupM()) {
      const C = cupS(cupM());
      if (C.rg && q('#f-water').value) q('#f-water').value = clamp(Math.round(q('#f-water').value / 5) * 5, 30, 200);
      q('#lh-d').textContent = C.auto ? 'Drink' : 'Strength';
      q('#lh-w').textContent = 'In the cup';
      if (q('#f-str').value === '') q('#f-str').value = Math.max(0, C.s.length - 2);
      wheel(
        q('#w-dose'),
        C.s.map((_, i) => i),
        +q('#f-str').value,
        i => C.s[i],
        v => set('#f-str', v)
      );
      wheel(
        q('#w-water'),
        C.rg ? range(30, 200, 5) : range(15, 200, 5),
        +q('#f-water').value || 40,
        v => v + ' ml',
        v => set('#f-water', v)
      );
      return;
    }
    if (E) {
      wheel(
        q('#w-dose'),
        range(5, 30, 0.5),
        +q('#f-dose').value || 18,
        v => v + ' g',
        v => set('#f-dose', v)
      );
      wheel(
        q('#w-water'),
        range(10, 120, 1),
        +q('#f-water').value || 36,
        v => v + ' g',
        v => set('#f-water', v)
      );
      if (!q('#f-shot').value) q('#f-shot').value = 28;
      wheel(
        q('#w-time'),
        range(5, 90, 1),
        +q('#f-shot').value,
        v => v + ' s',
        v => {
          shSet = true;
          set('#f-shot', v);
        }
      );
      return;
    }
    wheel(
      q('#w-dose'),
      range(5, 80, 0.5),
      +q('#f-dose').value || 15,
      v => v + ' g',
      v => set('#f-dose', v)
    );
    wheel(
      q('#w-water'),
      big ? range(10, 120, 1) : range(30, 1500, 5),
      +q('#f-water').value || 250,
      v => v + ' ' + WU(method),
      v => set('#f-water', v)
    );
    if (!q('#f-btime').value) q('#f-btime').value = 180;
    wheel(
      q('#w-time'),
      range(15, 1200, 15),
      +q('#f-btime').value,
      v => Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0'),
      v => {
        btSet = true;
        set('#f-btime', v);
      }
    );
    if (m.temp == null && q('#f-temp').value === '') {
      q('#w-temp').innerHTML = '<p class="wna">Set by the machine</p>';
    } else {
      const R = ROAST[roast],
        lo = R ? R.t[0] : m.temp != null ? m.temp - 4 : 90,
        hi = R ? R.t[1] : Math.min(100, (m.temp ?? 96) + 1),
        best = roastTemp(method, roast) ?? m.temp;
      wheel(
        q('#w-temp'),
        range(80, 100, 1),
        +q('#f-temp').value || m.temp || 94,
        v => v + ' °C',
        v => set('#f-temp', v),
        v =>
          v < lo || v > hi
            ? ''
            : 'ok' + (v === lo ? ' top' : '') + (v === hi ? ' bot' : '') + (v === best ? ' best' : '')
      );
    }
  }
  if (!touched) preset();
  else {
    wheels();
    hints();
  }
  roastUI(!roast);
  machUI();
  q('#f-coffee').addEventListener('change', () => {
    if (!touched) preset();
  });
  dial();
  hints();
  adv();
  async function save(fav) {
    const v = val();
    if ((!v.dose && !v.cup) || (!v.water && !autoM())) {
      toast('Add the grams of coffee and the ml of water.');
      return;
    }
    const rated = q('#f-rated').checked;
    const b = {
      ...(edit || {}),
      ...v,
      ...(autoM() ? { rk: NDR[v.str] } : {}),
      id: edit?.id || uid(),
      ts: edit?.ts || Date.now(),
      rated,
      taste: rated ? { ...d.taste } : { strength: 0, flavor: 0, finish: 0 },
      stars: rated ? stars : 0,
      ...(!autoM() && d.rk && RECIPES[d.rk]?.method === v.method ? { rk: d.rk } : {})
    };
    if (rated) {
      const a = advise(b, b.taste);
      b.next = a.next;
      b.advice = a.out;
      b.useNext = !a.good && !a.same;
    } else b.useNext = false;
    if (!edit && ACT?.k === 'l') actClear();
    await putBrew(b);
    if (!edit) autoMethod(b.method);
    if (v.roaster) addGear('roaster', v.roaster);
    if (v.coffee) addGear('coffee', v.coffee, { roaster: v.roaster, ...(v.roast ? { roast: v.roast } : {}) });
    track('brew_saved', {
      m: b.method,
      g: b.grinder || '',
      rated: !!b.rated,
      rk: b.rk || '',
      src: 'log',
      t: tTag(b),
      c: b.coffee || '',
      r: b.roaster || ''
    });
    if (edit) brewed = null; /* changing an old brew is not a brew */
    JUST = b.id;
    location.hash = 'brew-' + b.id;
    if (!SESS && bkSince() >= 10 && Date.now() - bkAt() > 30 * 864e5)
      toast('Brew saved. Time to back up your brews?', 'My account', () => (location.hash = 'account'));
    else toast(b.useNext ? 'Brew saved. Its suggestions will be used next time.' : 'Brew saved.');
  }
  /* Just log it: what will be saved, in one line above the taste */
  function lgSum() {
    const v = val(),
      tip = k => {
        const w = d.was?.[k];
        return w && k !== 'str' && String(w[0]) === String(v[k]) ? ` (our tip, was ${w[1]})` : '';
      },
      x = q('#lgsum'),
      E = method === 'espresso',
      am = isAuto(v)
        ? cupS(v.mach).s[+v.str || 0]
        : v.cup
          ? `${cupS(v.mach).s[+v.str || 0]}, ${v.water} ml`
          : E
            ? `${v.dose} g in${tip('dose')}, ${v.water} g out${tip('water')}${v.shot ? `, ${v.shot} s` : ''}`
            : `${v.dose} g${tip('dose')} / ${v.water} ${WU(method)}${tip('water')}`;
    x.hidden = false;
    x.innerHTML = `<b>${esc(
      [
        v.coffee,
        mLbl()
          .replace(/^a filter/, 'Filter')
          .replace(/^e/, 'E')
      ]
        .filter(Boolean)
        .join(' · ')
    )}</b><br>${esc([am, v.temp ? v.temp + ' °C' + tip('temp') : '', v.grind ? 'grind ' + v.grind + tip('grind') : ''].filter(Boolean).join(' · '))}. <button type="button" class="lnk" id="lgch">Change</button>${E && !v.cup && !v.shot ? ' or <button type="button" class="lnk" id="lgtm">add the shot time</button>' : ''}`;
    q('#lgch').onclick = () => lstep('brew');
    if (q('#lgtm')) q('#lgtm').onclick = () => lstep('brew');
  }
  if (d.step && d.step !== 'setup') lstep(d.step);
  else if (d.jump && !d.step) lstep('result');
  q('#fm').onsubmit = e => {
    e.preventDefault();
    save(false);
  };
}
