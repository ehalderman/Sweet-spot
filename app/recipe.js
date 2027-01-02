// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// A recipe: Setup, Brew with the timer, Result

const BATCH = ['moccamaster', 'frenchpress', 'chemex'];
const readyTxt = rc =>
  'Ready when you are. Tap Start brew ' +
  ({ moccamaster: 'as you switch it on.', moka: 'as you put it on the heat.', siphon: 'as you add the coffee.' }[
    rc.method
  ] || 'as you pour.');
/* A brew that is going on, or that you didn't rate yet, is kept on the phone: a reload, a call or a wrong tap doesn't lose it.
   k: 'r' recipe or 'e' beginner's guide, key: recipe, at: when the clock started, T: planned seconds, done: brewed, not saved. The strip under the logo bar brings you back. */
const ACTK = 'ss.act';
let ACT = null,
  ACTGO = true; /* the first page after opening the app counts as coming back */
try {
  ACT = JSON.parse(localStorage.getItem(ACTK) || 'null');
} catch (e) {}
const actLive = () => {
  if (ACT && ((ACT.k !== 'l' && !RECIPES[ACT.key]) || Date.now() - ACT.ts > 3 * 36e5)) actClear();
  return ACT;
};
/* a log you only just opened is kept, but gets no line */
const actShow = a => !!a && !(a.k === 'l' && a.step !== 'result');
function actSet(o) {
  ACT = { ...o, ts: Date.now() };
  try {
    localStorage.setItem(ACTK, JSON.stringify(ACT));
  } catch (e) {}
}
function actClear() {
  ACT = null;
  try {
    localStorage.removeItem(ACTK);
  } catch (e) {}
}
const actRuns = a =>
  a.k === 'e' ? !a.done && Date.now() < (a.endAt || a.ts) + 900e3 : !a.done && Date.now() - a.at < (a.T + 900) * 1000;
/* you start another brew while one wasn't rated: that one goes to My Brews as it is, so it isn't lost */
function actFile() {
  const a = actLive();
  if (!a) return;
  if ((!a.done && Date.now() - (a.at || a.ts) < 60e3) || (a.k === 'l' && a.step !== 'result')) return actClear();
  /* only just begun */ const rc = RECIPES[a.key] || {},
    m = rc.method,
    z = { strength: 0, flavor: 0, finish: 0 };
  const b = {
    ...(a.b || {
      method: m,
      dose: a.dose,
      water: a.water,
      temp: a.temp ?? (a.k === 'e' ? METHODS[m].temp : null) ?? '',
      roast: a.roast || '',
      grinder: a.grinder || '',
      grind: a.grind || '',
      coffee: a.coffee || '',
      roaster: a.roaster || '',
      rk: a.key,
      ...(m === 'moccamaster' && a.fm ? { fmach: a.fm } : {}),
      ...(a.tEnd && BTM(m) ? { btime: a.tEnd } : {}),
      ...(rc.mix ? { ex: a.ex } : {})
    }),
    id: uid(),
    ts: a.ts,
    notes: a.b?.notes || '',
    stars: 0,
    rated: false,
    taste: z,
    useNext: false
  };
  if (a.tasted && !rc.mix) {
    b.rated = true;
    b.taste = { ...z, ...a.taste };
    const v = advise(b, b.taste);
    b.next = v.next;
    b.advice = v.out;
    b.useNext = !v.good && !v.same;
    if (isEsp(b)) b.sweet = !!v.good;
  }
  actClear();
  putBrew(b);
  track('act_file', { m: b.method });
  toast(`Your ${brewTitle(b)} from before is in My Brews${b.rated ? '' : ', not rated yet'}.`);
}
/* the kept brew, for the page that shows it: always while it runs, otherwise only when you come back for it */
function actFor(k, key) {
  const a = actLive(),
    go = ACTGO;
  ACTGO = false;
  return a && a.k === k && a.key === key && (go || actRuns(a)) ? a : null;
}
let actT = 0;
function actBar() {
  const bar = $('#act'),
    a = actLive();
  clearInterval(actT);
  if (!bar) return;
  const ls = view === 'log' && !!document.getElementById('lg-new');
  /* the start of Log a brew */ bar.hidden = !actShow(a) || (/^(recipe|easy|log|edit|matcha)$/.test(view) && !ls);
  if (bar.hidden) {
    bar.innerHTML = '';
    return;
  }
  const lg = a.k === 'l',
    rc = RECIPES[a.key] || {},
    n = lg ? '' : (a.k === 'e' ? METHODS[rc.method].name : rc.title).replace(/^Filter machine$/, 'filter coffee'),
    run = !lg && actRuns(a);
  bar.innerHTML = `<div class="wrap"><span>${run ? `Your ${esc(n)} is still brewing${a.k === 'r' ? ' <b id="actt"></b>' : ''}` : lg ? 'Your brew isn’t saved yet.' : `How was your ${esc(n)}?`}</span><button type="button" class="btn sm" id="actgo">${run ? 'Go back ›' : lg ? 'Finish it ›' : 'Rate it ›'}</button><button type="button" class="actx" id="actx" aria-label="Forget this brew">×</button></div>`;
  $('#actgo').onclick = () => {
    track('act_back', { rk: a.key, run: run ? 1 : 0 });
    ACTGO = true;
    const h = lg ? '#log' : '#' + (a.k === 'e' ? 'easy-' : 'recipe-') + a.key;
    if (location.hash === h) {
      route();
      actBar();
    } else location.hash = h;
  };
  $('#actx').onclick = () => {
    const was = ACT;
    actClear();
    actBar();
    toast('Brew forgotten.', 'Undo', () => {
      actSet(was);
      actBar();
    });
  };
  if (run && a.k === 'r') {
    const tk = () => {
      const e = $('#actt');
      if (!e || !actRuns(a)) return actBar();
      e.textContent = mmss((Date.now() - a.at) / 1000);
    };
    tk();
    actT = setInterval(tk, 1000);
  }
}
function renderRecipe(key) {
  let rc = RECIPES[key];
  const m = rc.fixT ? { ...METHODS[rc.method], temp: null } : METHODS[rc.method],
    FM = rc.method === 'moccamaster',
    W = rc.wy ? wacOf(rc.wy) : null;
  const RS = againCtx || baseRet || baseBack || cfPick ? null : actFor('r', key); /* the brew you left */
  /* championship recipes keep the winner's temperature and have their own history, so they never mix with the everyday AeroPress */
  const tFor = ro => rc.temp ?? roastTemp(rc.method, ro),
    mine = b => b.method === rc.method && (W ? b.rk === key : !isWac(b)),
    startOf = g => (W ? wacStart(g, rc) : startText(g, gKey(rc)));
  const ag = againCtx && againCtx.key === key ? againCtx : null;
  againCtx = null;
  let fm = ag ? fmOf(ag.b) : myFM();
  const br = baseRet && RECIPES[baseRet.key]?.base === key ? baseRet : null,
    bb = baseBack && baseBack.key === key ? baseBack : null;
  baseBack = null;
  if (!br) baseRet = null;
  const sv = (S.rs[key] || {}).rev === rc.rev ? S.rs[key] || {} : {};
  const saved = ag
    ? { dose: ag.dose, water: ag.water, temp: ag.temp, grinder: ag.grinder || sv.grinder, roast: ag.roast, ex: sv.ex }
    : sv;
  let dose = saved.dose || rc.dose,
    water = saved.water || rc.water,
    temp = rc.cold ? null : (saved.temp ?? rc.temp ?? (m.temp != null ? m.temp : null)),
    grinder =
      (saved.grinder && !isBuilt(saved.grinder) ? saved.grinder : '') ||
      defGrinder(S.brews.find(b => b.method === rc.method)?.grinder || S.brews[0]?.grinder, rc.method),
    roast = ag ? ag.roast || '' : '',
    doseTouched = false;
  const rcNow = () => {
    rc = fmRec(RECIPES[key], fm, water, dose);
  };
  rcNow();
  let cups = Math.max(1, +saved.cups || 1);
  const ex = (rc.extras || []).map((e, i) => +(saved.ex || [])[i] || 1);
  if (br) {
    dose = br.dose;
    water = br.water;
    doseTouched = true;
  }
  if (RS) {
    dose = RS.dose;
    water = RS.water;
    grinder = RS.grinder;
    roast = RS.roast;
    fm = RS.fm || fm;
    cups = RS.cups || 1;
    (RS.ex || []).forEach((v, i) => {
      ex[i] = v;
    });
    rcNow();
  }
  if (bb) {
    if (bb.grinder) grinder = bb.grinder;
    if (bb.roast) roast = bb.roast;
  }
  if (roast && saved.temp == null && m.temp != null && !rc.cold) temp = tFor(roast);
  let last = ag ? { ...ag.b, grind: ag.grind, dose: ag.dose, water: ag.water } : S.brews.find(mine);
  const lastC = last || S.brews.find(b => b.method === rc.method);
  let cfName = lastC?.coffee || '',
    cfRoaster = lastC?.roaster || '',
    lastMix = null;
  const grindFor = g => {
    if (ag && ag.grind && norm(ag.grinder || '') === norm(g || '')) return ag.grind;
    const pb = S.brews.find(b => mine(b) && b.grind && gKey(b) === gKey(rc) && norm(b.grinder || '') === norm(g || ''));
    return pb ? (pb.useNext && pb.next?.grind ? String(pb.next.grind) : pb.grind) : '';
  };
  let myGrind = grindFor(grinder);
  if (bb) {
    if (bb.grind) myGrind = bb.grind;
    if (bb.coffee) {
      cfName = bb.coffee;
      cfRoaster = bb.roaster || '';
    }
  }
  const PICKED = !!cfPick;
  if (cfPick && !ag && !bb) {
    cfName = cfPick.coffee;
    cfRoaster = cfPick.roaster;
    if (cfPick.roast && ROAST[cfPick.roast]) {
      roast = cfPick.roast;
      if (m.temp != null && !rc.cold) temp = tFor(roast);
    }
    const o = ownBrew();
    if (o) takeOwn(o);
  }
  cfPick = null;
  /* a coffee you brewed this way before brings its own amounts, temperature, roast and grind, with our suggested change */
  function ownBrew() {
    return rc.mix || !cfName
      ? null
      : S.brews.find(
          b =>
            mine(b) &&
            !b.easy &&
            rkOf(b) === key &&
            norm(b.coffee || '') === norm(cfName) &&
            (!cfRoaster || !b.roaster || norm(b.roaster) === norm(cfRoaster))
        );
  }
  function takeOwn(o) {
    const v = againOf(o);
    last = o;
    dose = v.dose || dose;
    water = v.water || water;
    doseTouched = true;
    if (ROAST[o.roast]) roast = o.roast;
    if (v.temp != null && v.temp !== '' && m.temp != null && !rc.cold) temp = +v.temp;
    if (
      o.grinder &&
      !isBuilt(o.grinder) &&
      (!app.contains(document.querySelector('#in-g')) ||
        [...document.querySelector('#in-g').options].some(x => x.value === o.grinder))
    )
      grinder = o.grinder;
    myGrind = o.grinder && norm(o.grinder) === norm(grinder || '') ? String(v.grind || '') : grindFor(grinder);
  }
  /* a brew saved after you last had this recipe open (logged by hand, or with a tip) is newer than the amounts we kept for the recipe */
  if (!ag && !bb && !br && !RS && !PICKED && !rc.mix) {
    const o = cfName ? ownBrew() : S.brews.find(b => mine(b) && !b.easy && !b.coffee && rkOf(b) === key);
    if (o && (o.mt || o.ts) > (sv.at || 0)) takeOwn(o);
  }
  /* coffee is prefilled from the last brew, so its roast comes with it (Erwin, 21 Dec) */
  if (RS) {
    cfName = RS.coffee;
    cfRoaster = RS.roaster;
    myGrind = RS.grind;
    temp = RS.temp;
  }
  if (!RS && !roast && cfName) {
    const rd = roastInfo(cfRoaster, cfName).def;
    if (rd && ROAST[rd]) {
      roast = rd;
      if (saved.temp == null && m.temp != null && !rc.cold) temp = tFor(roast);
    }
  }
  const STG = rc.base
      ? ['setup', 'prep', 'result']
      : rc.mix
        ? ['setup', 'brew', 'prep', 'result']
        : ['setup', 'brew', 'result'],
    STL = { setup: 'Setup', brew: 'Brew', prep: 'Prepare', result: 'Result' };
  app.innerHTML = `<section class="band rhead mini" id="rtitle"><div class="wrap">
   <h1>${esc(rc.title)}</h1><p class="by${ag || br ? ' ag' : ''}">${br ? 'For your ' + esc(RECIPES[br.key].title) : ag ? 'Brewing again: ' + esc([ag.b.coffee, ag.b.roaster].filter(Boolean).join(', ') || 'your last brew') : esc(rc.by)}</p></div></section>
  <div id="p-setup" class="panel">${ag ? `<section class="band agsum" id="agsum"><div class="wrap"><dl id="agl"></dl><div class="row"><button type="button" class="btn ghost" id="agedit">Adjust</button></div></div></section>` : ''}<section class="band rhead" style="padding-top:4px" id="setfull" ${ag ? 'hidden' : ''}><div class="wrap">
   ${rc.base ? '<div class="need" id="need"></div>' : ''}
   ${W ? `<div class="esnote wacn"><p><b>Coffee to look for</b> ${esc(W.look)}</p><p><b>Winner’s grind</b> ${esc(W.grind || 'Not published')}</p>${W.r.wat ? `<p><b>Winner’s water</b> ${esc(W.r.wat)}</p>` : ''}</div>` : ''}
   <div class="rgs"><div class="rg rcf"><label for="in-cf">Coffee</label><span class="cw"><input id="in-cf" placeholder="Which coffee? Search or add" autocomplete="off"></span></div>${FM ? `<label class="rg" for="in-fm">Machine <select id="in-fm">${fmOptions(fm)}</select></label>` : ''}<label class="rg" for="in-ro">Roast <select id="in-ro"><option value="">Not sure</option>${RKEYS.map(k => `<option value="${k}" ${k === roast ? 'selected' : ''}>${ROAST[k].n}</option>`).join('')}</select></label><label class="rg" for="in-g">Grinder <select id="in-g">${grinderOptions(grinder, false, rc.method)}</select></label></div>
   <div class="sclr"><div class="scaler${BATCH.includes(rc.method) ? '' : ' two'}">
    <div class="num wn"><span class="lb">Coffee</span><div class="wheel sm" id="wh-d"></div><input id="in-d" type="hidden"></div>
    <div class="num wn"><span class="lb">Water</span><div class="wheel sm" id="wh-w"></div><input id="in-w" type="hidden"></div>
    <div class="num"${BATCH.includes(rc.method) ? '' : ' hidden'}><label for="in-c">Cups <span style="text-transform:none;letter-spacing:0">(${m.serving} ml)</span></label><div class="in"><input id="in-c" type="number" inputmode="decimal" step="0.5" min="0.5"></div><div class="st"><button type="button" data-k="c" data-v="-0.5" aria-label="Fewer cups">−</button><button type="button" data-k="c" data-v="0.5" aria-label="More cups">+</button></div></div>
   </div>
   <div class="rside"><span class="lb">Ratio</span><b id="rt"></b><input id="in-r" type="hidden"><button type="button" class="btn ghost sm" id="reset">Reset</button></div></div>
   <div id="facts"><div class="facts" id="fa"></div><div class="gbox gauge" id="gbox" hidden></div><div class="facts" id="fb"></div></div>
  </div></section>
  ${bbar(null, ag ? '<button type="button" class="btn" id="agstart">Start brew ›</button>' : rc.base ? goBtn('prep', 'Prepare', 1) : goBtn('brew', 'Start brew'))}</div>
  <div id="p-brew" class="panel" hidden><section class="band"><div class="wrap">
   <button type="button" class="gdgo" id="gdgo"><span><b>Brew with guidance</b><small id="gdsub"></small></span><i aria-hidden="true">›</i></button>
   <div id="bw-ov">
    <h2 class="insh">Instructions</h2>
    <div ${(rc.prep || []).length ? '' : 'hidden'}><h3 class="ins3">Before you start</h3><ol class="insp" id="prep"></ol></div>
    <h3 class="ins3">Brew</h3><ol class="steps" id="steps"></ol>
    <p class="hint" id="bw-by" style="margin-top:8px">${esc(rc.by || '')}</p>
   </div>
   <div id="bw-g" class="gd" hidden>
    <div class="gtop"><button type="button" class="lnk gx" id="gx">× Instructions</button><span id="gn"></span></div>
    <div class="gseg" id="gseg"></div>
    <div id="gbody"></div>
    ${bbar(['', 'Back', 'gbk'], '<button type="button" class="btn" id="gnx">Next ›</button>')}
   </div>
  </div></section>${bbar(['setup', 'Setup'], rc.mix ? goBtn('prep', 'Prepare', 1) : goBtn('result', 'Rate it', 1))}</div>
  ${rc.mix ? `<div id="p-prep" class="panel" hidden><section class="band"><div class="wrap"><h2>Prepare your drink</h2><ol class="mixl" id="mixl"></ol></div></section>${bbar(rc.base ? ['setup', 'Setup'] : ['brew', 'Brew'], '<button type="button" class="btn" id="torate">Rate it ›</button>')}</div>` : ''}
  <div id="p-result" class="panel" hidden><section class="band"><div class="wrap">
   <div class="taste" id="taste"><h2>How was it?</h2><div id="tq"></div><div id="adv"></div></div>
  </div></section>${bbar(rc.mix || rc.base ? ['prep', 'Prepare'] : ['brew', 'Brew'], '<button type="button" class="btn savt" id="tolog">Save to My Brews ›</button>')}</div>
  <nav class="stages${STG.length > 3 ? ' s4' : ''}" aria-label="Brew stages">${STG.map((k, i) => `<button type="button" data-p="${k}" aria-pressed="${i === 0}">${STL[k]}</button>`).join('')}</nav>`;
  const setStage = n => {
    STG.forEach(k => {
      app.querySelector('#p-' + k).hidden = k !== n;
    });
    app.querySelectorAll('.stages button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === n));
    app.scrollTop = 0;
    setSteps(STG, STL, n, setStage);
  };
  app.querySelectorAll('.stages button').forEach(b => (b.onclick = () => setStage(b.dataset.p)));
  setSteps(STG, STL, 'setup', setStage);

  const q = s => app.querySelector(s);
  const goBack = () => {
    if (!br) return;
    baseBack = { key: br.key, grinder, grind: myGrind, coffee: cfName, roaster: cfRoaster, roast };
    baseRet = null;
    location.hash = 'recipe-' + br.key;
  };
  if (rc.base) q('#setfull').classList.add('based');
  if (rc.base) {
    q('#need').addEventListener('click', e => {
      const c = e.target.closest('[data-c]');
      if (c) {
        const n = Math.min(6, Math.max(1, cups + +c.dataset.c));
        if (n !== cups) {
          dose = r1((dose * n) / cups);
          water = Math.round((water * n) / cups);
          cups = n;
          sync();
        }
        return;
      }
      if (!e.target.closest('#mkshot')) return;
      baseRet = { key, dose, water };
      location.hash = 'recipe-' + rc.base;
    });
    if (bb) setTimeout(() => setStage('prep'), 0);
  }
  let WD = null,
    WW = null;
  let M = model(rc, dose, water),
    t = 0,
    running = false,
    start = 0,
    base = 0,
    lastStep = -1;
  const taste = rc.mix
    ? Object.fromEntries(Object.keys(mixSL(rc)).map(k => [k, 0]))
    : { strength: 0, flavor: 0, finish: 0 };
  if (RS?.taste) Object.assign(taste, RS.taste);
  const fill = s =>
    s
      .replace(/\{D(\d+)\}/g, (_, n) => `<b>${r5((dose * n) / 100)} g</b>`)
      .replace('{W}', `<b>${Math.round(water)} ${WU(rc.method)}</b>`)
      .replace('{B}', `<b>${Math.round(Math.min(0.35 * water, dose * 2.5))} g</b>`)
      .replace(/\{P([\d.]+)\}/g, (_, n) => `<b>${Math.round((water * n) / 100)} g</b>`)
      .replace(/\{E(\d)\}/g, (_, i) => `<b>${extraAmt(rc, +i, water, ex[i])}</b>`)
      .replace('{P40}', `<b>${Math.round(water * 0.4)} g</b>`)
      .replace('{P70}', `<b>${Math.round(water * 0.7)} g</b>`)
      .replace(
        /\{A\}/g,
        rc.add ? `<b>${Math.round((water * rc.add.f) / 5) * 5} ${rc.add.k === 'Ice' ? 'g' : 'ml'}</b>` : ''
      );
  function sync(from) {
    rcNow();
    q('#in-d').value = r1(dose);
    q('#in-w').value = Math.round(water);
    if (from !== 'd') WD && WD.set(r1(dose));
    if (from !== 'w') WW && WW.set(Math.round(water));
    if (from !== 'c') q('#in-c').value = r1(water / m.serving);
    q('#in-r').value = Math.round((water / dose) * 2) / 2;
    q('#rt').textContent = '1:' + RT(water / dose);
    const g = grinderBy(grinder),
      gs = startOf(g);
    const TB = rc.tempText
        ? esc(rc.tempText)
        : rc.cold
          ? 'Cold'
          : temp != null
            ? esc(temp) + '&nbsp;°C'
            : 'Set by machine',
      TS =
        FM && rc.tempText
          ? 'Set it in your brew profile'
          : W
            ? `The winner used ${rc.temp}&nbsp;°C`
            : ROAST[roast] && temp != null && !rc.cold
              ? `${ROAST[roast].t[0]}–${ROAST[roast].t[1]}&nbsp;°C for ${esc(ROAST[roast].l)}`
              : rc.cold
                ? 'Cold water from the tap or fridge'
                : '',
      GB = ag && ag.grind ? esc(ag.grind) : gs ? esc(gs.replace(/ \([^)]*\)/g, '')) : esc(rc.grind || m.grind),
      GS =
        W && gs && !(ag && ag.grind)
          ? wacGrind(g, rc).exact
            ? 'The winner’s own setting'
            : `Our estimate for your ${esc(g.name)}`
          : (ag && ag.grind) || gs
            ? `${esc(rc.grind || m.grind)}, on your ${esc(g ? g.name : 'grinder')}`
            : rc.gnote || 'Pick your grinder for an exact setting';
    // No roast picked: show the whole range on the Setup tile (Erwin, 20 Dec); the brew screen keeps one number.
    const anyR = !W && !ROAST[roast] && !rc.tempText && !rc.cold && temp != null && m.temp != null,
      TBf = anyR ? '84–100&nbsp;°C' : TB,
      TSf = anyR ? 'Depends on the roast. Pick yours above.' : TS;
    {
      const bt = q('#btemp');
      if (bt) bt.innerHTML = `<span>Temp <b>${TB}</b></span><span>Grind <b>${myGrind ? esc(myGrind) : GB}</b></span>`;
    }
    q('#fa').innerHTML =
      `${(rc.extras || []).map((e, i) => `<span><b>${esc(e.k)}</b> ${esc(e.n ? extraAmt(rc, i, water, ex[i]).split(' ')[0] : extraAmt(rc, i, water, ex[i]))}</span>`).join('')}${rc.add ? `<span><b>${esc(rc.add.k)}</b> ${Math.round((water * rc.add.f) / 5) * 5} ${rc.add.k === 'Ice' ? 'g' : 'ml'}</span>` : ''}<div class="ft"><div><span>Temperature</span><b${TBf.length > 10 && !anyR ? ' class="sm"' : ''}>${TBf}</b><i>${TSf}</i></div><button type="button" class="gt" id="gt" aria-expanded="${!q('#gbox').hidden}"><span>Grind</span><em>${myGrind ? 'Change ›' : 'Set yours ›'}</em><b>${myGrind ? esc(myGrind) : GB}</b><i>${myGrind ? `Your setting. Suggested: ${GB.replace(/^Dots /, '')}` : GS}</i></button></div>`; /* the grind setting opens right below its tile, so the last brew comes after it (Erwin, 27 Dec) */
    q('#fb').innerHTML =
      `${last && last.grind && !ag ? againCard(last, { dose: +last.dose, water: +last.water, grind: last.grind }, { id: 'uselast', label: lastSaid(last), sm: 1, grinder: 1, noTemp: 1, btn: 'Use this', used: +last.dose === +dose && +last.water === +water && String(last.grind) === String(myGrind) && norm(last.grinder || '') === norm(grinder || '') }) : ''}`;
    q('#prep').innerHTML = rc.prep.map(p => `<li>${fill(esc(p))}</li>`).join('');
    if (rc.base) {
      const B = RECIPES[rc.base],
        ing = [
          ...(rc.extras || []).map((e, k) => [
            e.k,
            e.n ? extraAmt(rc, k, water, ex[k]).split(' ')[0] : extraAmt(rc, k, water, ex[k])
          ]),
          ...(rc.add
            ? [[rc.add.k, Math.round((water * rc.add.f) / 5) * 5 + (rc.add.k.includes('ce') ? ' g' : ' ml')]]
            : [])
        ];
      q('#need').innerHTML =
        `<div class="cups"><span>How many cups?</span><div class="st"><button type="button" data-c="-1" aria-label="Fewer cups"${cups <= 1 ? ' disabled' : ''}>−</button><b>${cups}</b><button type="button" data-c="1" aria-label="More cups"${cups >= 6 ? ' disabled' : ''}>+</button></div></div>
      <h3 class="ingh">Ingredients you need</h3><ul class="ing">${ing.map(([k, v]) => `<li><span>${esc(k)}</span><b>${esc(v)}</b></li>`).join('')}<li class="shot"><span>${esc(B.title)}<small>${r1(dose)} g coffee, ${Math.round(water)} ${WU(rc.method)} water${myGrind ? ', grind ' + esc(myGrind) : ''}</small></span><button type="button" class="btn" id="mkshot">${bb ? 'Make another ›' : 'Make it ›'}</button></li></ul>`;
    }
    M = model(rc, dose, water);
    q('#steps').innerHTML =
      M.steps
        .map((s, i) => `<li data-i="${i}"><span class="tm">${mmss(s.at)}</span><span>${fill(esc(s.text))}</span></li>`)
        .join('') + `<li><span class="tm">${mmss(M.T)}</span><span>${fill(esc(rc.finish))}</span></li>`;
    if (ag && q('#agl')) {
      const ob = ag.b,
        g = grinderBy(grinder),
        was = (a, b, u) => (a !== b && b !== '' && b != null ? ` <small>was ${esc(b)}${u}</small>` : '');
      const row = (k, v, w) => `<div${w ? ' class="ch"' : ''}><dt>${k}</dt><dd>${v}${w || ''}</dd></div>`;
      q('#agl').innerHTML =
        row('Coffee', r1(dose) + ' g', was(String(r1(dose)), String(ob.dose), ' g')) +
        row(
          'Water',
          Math.round(water) + ' ' + WU(rc.method),
          was(String(Math.round(water)), String(ob.water), ' ' + WU(rc.method))
        ) +
        (ag.grind
          ? row(
              'Grind',
              esc(ag.grind) + (g ? ` <small class="on">on ${esc(g.name)}</small>` : ''),
              was(String(ag.grind), String(ob.grind || ''), '')
            )
          : '') +
        (temp != null && !rc.cold
          ? row('Temperature', esc(temp) + ' °C', was(String(temp), String(ob.temp ?? ''), ' °C'))
          : '');
    }
    if (rc.mix) {
      const ml = q('#mixl'),
        on = [...ml.querySelectorAll('li.ok')].map(li => +li.dataset.i);
      ml.innerHTML = rc.mix
        .map(
          (x, i) =>
            `<li data-i="${i}" class="${on.includes(i) ? 'ok' : ''}"><button type="button" class="mk" aria-label="Done">${on.includes(i) ? '✓' : i + 1}</button><div><b>${esc(x.t)}</b><span>${fill(esc(x.x))}</span></div></li>`
        )
        .join('');
    }
    {
      const mn = Math.max(1, Math.round(M.T / 60));
      q('#gdsub').textContent = `Step by step with a timer · about ${mn} minute${mn > 1 ? 's' : ''}`;
    }
    q('#reset').hidden =
      r1(dose) === r1(rc.dose) &&
      Math.round(water) === Math.round(rc.water); /* Erwin 21 Dec: Reset only once something changed */
    S.rs[key] = { dose, water, temp, grinder, roast, ex, rev: rc.rev, cups, at: Date.now() };
    saveLocal();
    if (gi === 0) gRender();
  }
  /* the full ratio lives in RR; water shown on the wheel is snapped to the wheel's step, so the brew steps say the same number (Erwin, 21 Dec) */
  let RR = null;
  const rat = () => RR ?? water / dose,
    WS = m.ratio >= 150 ? 1 : 5,
    snap = x => Math.max(WS, Math.round(x / WS) * WS);
  app.querySelectorAll('.st button').forEach(
    b =>
      (b.onclick = () => {
        const k = b.dataset.k,
          v = +b.dataset.v,
          ratio = rat();
        RR = ratio;
        if (k === 'd') {
          dose = Math.max(1, r5(dose + (v * 0.5 * 2) / 2));
          water = snap(dose * ratio);
          doseTouched = true;
        }
        if (k === 'w') {
          water = Math.max(10, water + v);
          RR = water / dose;
        } /* Erwin 21 Dec: water keeps the coffee, the ratio changes */
        if (k === 'c') {
          const c = Math.min(m.maxCups || 99, Math.max(0.5, r5(water / m.serving + v)));
          water = Math.round(c * m.serving);
          dose = r1(water / ratio);
        }
        sync();
      })
  );
  const wr = (a, b, st) => {
    const o = [];
    for (let x = a; x <= b + 1e-9; x += st) o.push(Math.round(x * 10) / 10);
    return o;
  };
  const smallW = m.ratio >= 150;
  WD = wheel(
    q('#wh-d'),
    wr(3, 80, 0.5),
    r1(dose),
    v => v + ' g',
    v => {
      const ratio = rat();
      RR = ratio;
      dose = v;
      doseTouched = true;
      water = snap(v * ratio);
      sync('d');
    }
  );
  WW = wheel(
    q('#wh-w'),
    smallW ? wr(10, 300, 1) : wr(30, 1500, 5),
    Math.round(water),
    v => v + ' ' + WU(rc.method),
    v => {
      water = v;
      RR = v / dose;
      sync('w');
    }
  ); /* like espresso yield: coffee stays, ratio follows */
  q('#in-c').oninput = e => {
    let v = parseFloat(e.target.value);
    if (m.maxCups && v > m.maxCups) v = m.maxCups;
    if (v > 0) {
      const ratio = rat();
      RR = ratio;
      water = Math.round(v * m.serving);
      dose = r1(water / ratio);
      sync('c');
    }
  };
  q('#in-r').oninput = e => {
    const r = +e.target.value;
    RR = r;
    if (doseTouched) water = snap(dose * r);
    else dose = r1(water / r);
    sync();
  };
  q('#in-g').onchange = e => {
    grinder = e.target.value;
    myGrind = grindFor(grinder);
    if (!q('#gbox').hidden) openGauge();
    sync();
  };
  const gotGrinder = g => {
    const s = q('#in-g');
    s.innerHTML = grinderOptions(g, false, rc.method);
    s.onchange({ target: { value: g } });
  };
  function openGauge() {
    const gb = q('#gbox');
    gb.hidden = false;
    if (noGrinder(grinder)) {
      askGrinder(gb, rc.method, gotGrinder);
      return;
    }
    {
      const g = grinderBy(grinder),
        wg = W && wacGrind(g, rc);
      if (wg && !myGrind) myGrind = wg.l;
      gauge(
        gb,
        wg ? { ...g, start: { aeropress: [wg.l, wg.l] }, src: null } : g,
        rc.method,
        myGrind,
        l => {
          myGrind = l || '';
          sync();
        },
        wg ? rc.method : gKey(rc)
      );
    }
  }
  q('#facts').addEventListener('click', e => {
    if (e.target.closest('#uselast')) {
      /* Erwin 21 Dec: one tap to take the last brew's amounts and grind */
      RR = null;
      dose = +last.dose || dose;
      water = +last.water || water;
      doseTouched = true;
      const gs = q('#in-g');
      if (last.grinder && gs && [...gs.options].some(o => o.value === last.grinder)) {
        grinder = last.grinder;
        gs.value = grinder;
      }
      myGrind = String(last.grind || '');
      if (!q('#gbox').hidden) openGauge();
      sync();
      track('use_last', { rk: key });
      toast('Using your last ' + mName(last) + '.');
      return;
    }
    if (!e.target.closest('#gt')) return;
    const gb = q('#gbox');
    if (gb.hidden) {
      openGauge();
      gb.querySelector('#pgs')?.focus();
    } else gb.hidden = true;
    sync();
  });
  {
    const ci = q('#in-cf');
    ci.value = cfName;
    const gotNew = nc => {
      if (!nc) {
        ci.value = cfName;
        return;
      }
      cfName = nc.coffee;
      cfRoaster = nc.roaster;
      ci.value = nc.coffee;
      if (nc.roast) {
        roast = nc.roast;
        q('#in-ro').value = roast;
        if (m.temp != null && !rc.cold) temp = tFor(roast);
      }
      sync();
    };
    const gotCoffee = (v, isNew, item) => {
      v = String(v || '').trim();
      if (isNew && v) {
        newCoffee(v).then(gotNew);
        return;
      }
      cfName = v;
      cfRoaster = item?.r || (v && norm(v) === norm(lastC?.coffee || '') ? lastC?.roaster || '' : '');
      if (v && !item?.r) {
        const hit = roasterOf(v);
        if (hit) cfRoaster = hit;
      }
      if (v) {
        const ri = roastInfo(cfRoaster, v, item?.sub);
        if (ri.def && ri.def !== roast && ROAST[ri.def]) {
          roast = ri.def;
          q('#in-ro').value = roast;
          if (m.temp != null && !rc.cold) temp = tFor(roast);
          sync();
        }
      }
      if (v && !ag) {
        const o = ownBrew();
        if (o) {
          RR = null;
          takeOwn(o);
          q('#in-ro').value = roast;
          const gs = q('#in-g');
          if (gs) gs.value = grinder;
          if (!q('#gbox').hidden) openGauge();
          sync();
          toast('Filled in from your last brew of this coffee.');
        }
      }
    };
    combo(ci, coffeeList, gotCoffee, 'coffee', false, true);
    photoBtn(
      ci,
      (v, r) => gotCoffee(v, false, { v, r }),
      gotNew,
      rc.mix || rc.base || ag
        ? null
        : () => ({
            m: rc.method,
            facts: [['Coffee', r1(dose) + ' g'], ['Water', Math.round(water) + ' ' + WU(rc.method)], ...tiles(grinder)],
            hot: temp != null && !rc.cold && !rc.tempText,
            go: () => setStage('brew')
          })
    );
    ci.addEventListener('change', () => {
      const v = ci.value.trim();
      if (norm(v) !== norm(cfName)) {
        cfName = v;
        cfRoaster = '';
      }
    });
  }
  if (FM)
    q('#in-fm').onchange = e => {
      fm = e.target.value;
      setFM(fm);
      rcNow();
      q('#rtitle h1').textContent = rc.title;
      const y = q('#rtitle .by');
      if (!ag) y.textContent = rc.by;
      q('#bw-by').textContent = rc.by;
      sync();
    };
  q('#in-ro').onchange = e => {
    roast = e.target.value;
    if (m.temp != null && !rc.cold) temp = tFor(roast);
    sync();
  };
  if (ag) {
    q('#agstart').onclick = () => {
      setStage('brew');
      gGo();
    };
    q('#agedit').onclick = () => {
      q('#agsum').hidden = true;
      q('#setfull').hidden = false;
    };
  }
  q('#reset').onclick = () => {
    RR = null;
    dose = rc.dose;
    water = rc.water;
    doseTouched = false;
    ex.fill(1);
    temp = m.temp != null && !rc.cold ? tFor(roast) : null;
    sync();
  };
  /* Brew tab (Erwin, 21 Dec): "Brew with guidance" on top, instructions below. Guided = one screen per step inside the Brew tab:
     Get ready (ticks), then the steps; the first step has a big Start in place of the clock, then one clock runs through the whole brew.
     The last step waits for Done; the done screen shows the total time, which can be corrected, and it is saved with the brew. */
  let gi = -1,
    tEnd = 0,
    ticks = new Set(),
    gEditing = false,
    cs = 0;
  /* the total time only means something where the drawdown sets it (Erwin 21 Dec): pour-overs and phin */
  const TIMEM = BTM(rc.method);
  const fillTxt = s => fill(esc(s));
  const NS = () => M.steps.length;
  const gStep = () => {
    if (!running && t === 0) return 0;
    const st = M.stepAt(t);
    return st ? M.steps.indexOf(st) : NS() - 1;
  };
  const tAmt = st => (st && st.toF != null && st.type === 'pour' ? Math.round(M.pour(st.end) * water) : 0);
  function gOpen(n) {
    q('#gdgo').hidden = q('#bw-ov').hidden = true;
    q('#bw-g').hidden = false;
    gi = n;
    app.scrollTop = 0;
    gRender();
    if (n === 0) track('guide_open', { rk: key });
  }
  /* the clock runs on while you read the instructions: back to the step you're at, not to the preparation */
  const gGo = () => {
    if (running) return gOpen(gStep() + 1);
    t = 0;
    base = 0;
    cs = 0;
    gOpen(0);
  };
  function gClose() {
    q('#gdgo').hidden = q('#bw-ov').hidden = false;
    q('#bw-g').hidden = true;
    gi = -1;
    app.scrollTop = 0;
    gStick();
  }
  /* title and button keep their place while the instructions scroll away under them (Erwin, 24 Dec) */
  function gStick() {
    const g = q('#gdgo');
    if (!g || !g.offsetHeight || !app.contains(g)) return;
    g.style.position = 'static';
    g.style.top = g.getBoundingClientRect().top - app.getBoundingClientRect().top + app.scrollTop + 'px';
    g.style.position = '';
  }
  if (window.ResizeObserver) new ResizeObserver(gStick).observe(q('#p-brew'));
  function gSeg(cur, all) {
    q('#gseg').innerHTML = Array.from(
      { length: all },
      (_, k) => `<i class="${k < cur ? 'dn' : k === cur ? 'on' : ''}"></i>`
    ).join('');
  }
  function gRender() {
    const N = NS(),
      all = N + 1,
      gb = q('#gbody'),
      bk = q('#gbk'),
      nx = q('#gnx');
    nx.hidden = false;
    if (gi === 0) {
      q('#gn').textContent = `Step 1 of ${all}`;
      gSeg(0, all);
      const g = grinderBy(grinder);
      const hot = temp != null && !rc.cold && METHODS[rc.method].temp != null,
        known = hot && (W || ROAST[roast]) && !rc.tempText,
        gs = startOf(g),
        gw = myGrind || (gs ? gs.replace(/ \([^)]*\)/g, '') : '');
      const tiles = [
        [r1(dose) + ' g', 'coffee'],
        [Math.round(water) + ' ' + WU(rc.method), 'water'],
        ...(known ? [[temp + ' °C', 'kettle']] : rc.cold ? [['Cold', 'water']] : [])
      ];
      const items = [
        ...(hot && !known && !rc.tempText
          ? ['Heat the water to <b>84–100 °C</b>: lighter roasts hotter, darker roasts cooler.']
          : []),
        `Grind ${r1(dose)} g${gw ? ` at <b>${esc(gw)}</b>${g ? ' on your ' + esc(g.name) : ''}` : ` ${esc((rc.grind || METHODS[rc.method].grind || '').toLowerCase())}`}.`,
        ...(rc.prep || []).map(fillTxt)
      ];
      /* Erwin 21 Dec: no 'Get ready', no tick boxes; the same rows as the step list */
      gb.innerHTML = `<h2 class="gh gh1">Before you start</h2><div class="gtl">${tiles.map(([v, l]) => `<div><b>${esc(v)}</b><span>${l}</span></div>`).join('')}</div>
       <ol class="gls gprep">${items.map((x, k) => `<li><span class="tm">${k + 1}</span><span>${x}</span></li>`).join('')}</ol>`;
      nx.innerHTML = 'Next ›';
      return;
    }
    if (gi > N) {
      q('#gn').textContent = 'Done';
      gSeg(all, all);
      const tg = M.T,
        dif = tEnd - tg,
        ok = Math.abs(dif) <= Math.max(20, tg * 0.12);
      gb.innerHTML = `<div class="gtb" id="gtb">${TIMEM ? `<div class="gdone"><span>Total brew time</span><b id="gtt">${mmss(tEnd)}</b><em>${ok ? '✓ Right on time (planned ' + mmss(tg) + ')' : dif < 0 ? 'Faster than planned (' + mmss(tg) + ')' : 'Slower than planned (' + mmss(tg) + ')'}</em></div>` : '<div class="gdone"><b class="gdt">Done. Enjoy!</b></div>'}</div>
       ${TIMEM ? `<button type="button" class="gfix" id="gfix" aria-expanded="${gEditing}">✎ Forgot to stop? Change the time</button><div class="gfw" id="gfw" ${gEditing ? '' : 'hidden'}><div class="wheel sm" id="wh-t"></div></div><h2 class="gh">Done. Enjoy!</h2>` : ''}${rc.finish ? `<p class="gp">${fillTxt(rc.finish.replace(/^Done[.!]\s*/, ''))}</p>` : ''}
       ${TIMEM ? '<p class="gnote">The time is saved with your brew. If the taste is off, it helps the advice: a fast brew that tastes sour usually wants a finer grind, a slow one that tastes bitter a coarser grind.</p>' : ''}`;
      if (TIMEM)
        q('#gfix').onclick = () => {
          gEditing = !gEditing;
          gRender();
        };
      if (gEditing) {
        const vals = [];
        for (let s = 5; s <= Math.max(tg * 3, tEnd + 60); s += 5) vals.push(s);
        const cur = Math.max(5, Math.round(tEnd / 5) * 5);
        wheel(
          q('#wh-t'),
          vals,
          cur,
          v => mmss(v),
          v => {
            tEnd = v;
            keep({ tEnd });
            const b = q('#gtt');
            if (b) b.textContent = mmss(v);
          }
        );
      }
      nx.innerHTML = br
        ? `Back to ${esc(RECIPES[br.key].short.toLowerCase())} coffee ›`
        : rc.mix
          ? 'Prepare ›'
          : 'Rate it ›';
      return;
    }
    const i = gi - 1,
      st = M.steps[i],
      pre = !running && t === 0,
      last = i === N - 1,
      amt = tAmt(st);
    q('#gn').textContent = `Step ${gi + 1} of ${all}`;
    gSeg(gi, all);
    /* Erwin 21 Dec: no big step text and no 'Up next': the whole list, 'Start the timer' first, the current step in orange */
    /* Erwin 21 Dec: no ticks; a done step's time turns green, the current step is orange */
    const li = (cls, tm, tx) => `<li class="${cls}"><span class="tm">${tm}</span><span>${tx}</span></li>`;
    const rows =
      li(pre ? 'on' : 'dn', '0:00', 'Start the timer') +
      M.steps
        .map((s, k) =>
          !pre && k < i
            ? li('dn', mmss(s.at), fillTxt(s.text))
            : !pre && k === i
              ? li('on', mmss(s.at), fillTxt(s.text))
              : li('', mmss(s.at), fillTxt(s.text))
        )
        .join('') +
      (rc.finish ? li('', mmss(M.T), fillTxt(rc.finish)) : '');
    gb.innerHTML = `<div class="gtb" id="gtb">${
      pre
        ? `<div class="gst"><button type="button" class="gstart" id="gstart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>Start</button><p class="gsm">${esc(readyTxt(rc).replace('Ready when you are. Tap Start brew', 'Tap Start'))}</p></div>`
        : `<div class="gclk"><div class="ganim" id="anim">${SVG[rc.method]()}</div><div><div class="clock" id="clk">${mmss(t)}</div><div class="pbar"><i id="pb"></i></div><p class="gsm" id="gun">${last ? 'Tap Done when it has finished.' : 'This step until ' + mmss(st.end)}</p></div></div>`
    }</div>
      <ol class="gls">${rows}</ol>`;
    if (pre) {
      q('#gstart').onclick = gStart;
      nx.hidden = true;
    } else nx.innerHTML = last ? 'Done ›' : 'Next ›';
    tick(true);
    gFollow();
  }
  /* long lists: keep the current and the next step in view, unless the user scrolled in the last few seconds (Erwin 21 Dec) */
  let gUser = 0;
  ['touchstart', 'wheel'].forEach(ev =>
    app.addEventListener(
      ev,
      () => {
        gUser = Date.now();
      },
      { passive: true }
    )
  );
  function gFollow() {
    if (Date.now() - gUser < 4000) return;
    const on = q('#gbody .gls li.on');
    if (!on) return;
    const nx = on.nextElementSibling || on,
      top = q('#gtb'),
      st = q('#bw-g .bbar');
    const vTop =
        top && getComputedStyle(q('#gbody')).display !== 'grid'
          ? top.getBoundingClientRect().bottom
          : app.getBoundingClientRect().top,
      vBot = (st ? st.getBoundingClientRect().top : app.getBoundingClientRect().bottom) - 8;
    const a = on.getBoundingClientRect().top,
      b = nx.getBoundingClientRect().bottom;
    let d = 0;
    if (b > vBot) d = b - vBot;
    if (a - d < vTop) d = a - vTop;
    if (Math.abs(d) > 2) app.scrollBy({ top: d, behavior: reduced ? 'auto' : 'smooth' });
  }
  /* keep it on the phone; o: what changed. The clock is the time of day, so it stays right while the phone sleeps */
  const keep = o => {
    if (br) return;
    const on = ACT && ACT.k === 'r' && ACT.key === key ? ACT : {};
    actSet({
      k: 'r',
      key,
      at: start - base * 1000,
      T: M.T,
      done: 0,
      ...on,
      gi,
      dose,
      water,
      temp,
      roast,
      grinder,
      grind: myGrind || '',
      ...coffeeNow(),
      fm,
      cups,
      ex: ex.slice(),
      ...o
    });
  };
  function resume() {
    if (!RS) return;
    const N = NS(),
      el = (Date.now() - RS.at) / 1000;
    if (actRuns(RS)) {
      setStage('brew');
      base = 0;
      start = RS.at;
      running = true;
      t = el;
      cs = gStep();
      gOpen(clamp(Math.max(RS.gi, cs + 1), 1, N));
      navigator.wakeLock
        ?.request('screen')
        .then(x => {
          wl = x;
        })
        .catch(() => {});
      cancelAnimationFrame(timer);
      timer = requestAnimationFrame(() => tick());
      return;
    }
    tEnd = RS.tEnd || 0;
    if (!RS.done) keep({ done: 1, tEnd: 0 });
    if (rc.mix && !RS.tasted) setStage('prep');
    else setStage('result');
  }
  async function gStart() {
    soundOn();
    track('recipe_start', { rk: key });
    running = true;
    start = Date.now();
    base = 0;
    t = 0;
    lastStep = 0;
    cs = 0;
    ACT && ACT.k === 'r' && ACT.key === key && !ACT.done ? actClear() : actFile();
    keep({ at: start });
    try {
      wl = await navigator.wakeLock?.request('screen');
    } catch (e) {}
    document.onvisibilitychange = async () => {
      if (running && document.visibilityState === 'visible' && app.contains(q('#gbody'))) {
        try {
          wl = await navigator.wakeLock?.request('screen');
        } catch (e) {}
      }
    };
    gRender();
    cancelAnimationFrame(timer);
    timer = requestAnimationFrame(() => tick());
  }
  function gFinish() {
    running = false;
    cancelAnimationFrame(timer);
    tEnd = Math.round(t);
    try {
      wl?.release();
    } catch (e) {}
    beep();
    keep({ done: 1, tEnd });
    track('recipe_done', { rk: key, s: tEnd });
    gEditing = false;
    gi = NS() + 1;
    gRender();
    app.scrollTop = 0;
  }
  function tick(force) {
    if (!app.contains(q('#gbody'))) return;
    if (running) t = base + (Date.now() - start) / 1000;
    if (running && t > M.T + 900) {
      gFinish();
      return;
    }
    if (gi >= 1 && gi <= NS()) {
      const i = gStep();
      /* the clock only ever moves the highlight forward; Next/Back move it by hand and never change the clock (Erwin 21 Dec) */
      if (running && i !== cs) {
        cs = i;
        beep();
        if (i + 1 > gi) {
          gi = i + 1;
          gRender();
          return;
        }
      }
      const st = M.steps[gi - 1],
        clk = q('#clk');
      if (clk) {
        clk.textContent = mmss(t);
        q('#pb').style.width = (t >= M.T ? 100 : clamp((t - st.at) / (st.end - st.at)) * 100) + '%';
        const a = q('#anim');
        if (a) draw(a, rc, M, Math.min(t, M.T));
        const un = q('#gun');
        if (un && t >= M.T && gi === NS()) un.textContent = 'Past the planned time. Tap Done when it has finished.';
      }
    } /* Erwin 21 Dec: no live 'Scale should read' line, it made the screen jump */
    if (running) timer = requestAnimationFrame(() => tick());
  }
  let wl = null;
  q('#gdgo').onclick = gGo;
  q('#gx').onclick = () => {
    gClose();
  };
  q('#gnx').onclick = () => {
    const N = NS();
    if (gi === 0) {
      gi = 1;
      gRender();
      return;
    }
    if (gi > N) {
      if (br) {
        goBack();
        return;
      }
      setStage(rc.mix ? 'prep' : 'result');
      return;
    }
    if (!running && t === 0) {
      gStart();
      return;
    }
    if (gi === N) {
      gFinish();
      return;
    }
    gi = gi + 1;
    gRender();
  };
  q('#gbk').onclick = async () => {
    const N = NS();
    if (gi === 0) {
      gClose();
      return;
    }
    if (gi > N) {
      gi = N;
      base = tEnd;
      t = tEnd;
      start = Date.now();
      running = true;
      keep({ done: 0, at: start - base * 1000 });
      gRender();
      timer = requestAnimationFrame(() => tick());
      return;
    }
    if (gi === 1) {
      if (running || t > 0) {
        if (
          running &&
          t > 10 &&
          (!(await askConfirm('Stop this brew?', 'The timer goes back to 0:00.', 'Stop', 'Keep brewing', true)) ||
            !app.contains(q('#gbody')))
        )
          return;
        gi = 1;
        if (ACT?.key === key) actClear();
        running = false;
        cancelAnimationFrame(timer);
        t = 0;
        base = 0;
        lastStep = 0;
        cs = 0;
        try {
          wl?.release();
        } catch (e) {}
        gRender();
        return;
      }
      gi = 0;
      gRender();
      return;
    }
    gi = gi - 1;
    gRender();
  };
  stopTimer.fn = () => {
    running = false;
    cancelAnimationFrame(timer);
    try {
      wl?.release();
    } catch (e) {}
  };
  const coffeeNow = () => {
    const v = q('#in-cf').value.trim();
    if (norm(v) !== norm(cfName)) {
      cfName = v;
      cfRoaster = '';
    }
    return { coffee: cfName, roaster: cfRoaster };
  };
  const draftBase = () => ({
    method: rc.method,
    dose,
    water,
    temp: temp ?? '',
    roast,
    grinder,
    grind: myGrind || '',
    ...coffeeNow(),
    rk: key,
    ...(FM ? { fmach: fm } : {}),
    ...(tEnd && TIMEM ? { btime: tEnd, bplan: M.T } : {})
  });
  async function saveGuided(extra, msg) {
    const b = { ...draftBase(), id: uid(), ts: Date.now(), notes: '', stars: 0, ...extra };
    actClear();
    await putBrew(b);
    if (b.roaster) addGear('roaster', b.roaster);
    if (b.coffee) addGear('coffee', b.coffee, { roaster: b.roaster, ...(b.roast ? { roast: b.roast } : {}) });
    track('brew_saved', {
      m: b.method,
      g: b.grinder || '',
      rated: !!b.rated,
      rk: key,
      src: 'recipe',
      t: tTag(b),
      c: b.coffee || '',
      r: b.roaster || ''
    });
    JUST = b.id;
    location.hash = 'brew-' + b.id;
    if (!SESS && bkSince() >= 10 && Date.now() - bkAt() > 30 * 864e5)
      toast('Brew saved. Time to back up your brews?', 'My account', () => (location.hash = 'account'));
    else toast(msg || 'Brew saved.');
  }
  // taste
  function cur() {
    return {
      method: rc.method,
      ...(FM ? { fmach: fm } : {}),
      rk: key,
      cold: !!rc.cold,
      dose,
      water,
      temp,
      roast,
      grind: myGrind || '',
      grinder,
      ...coffeeNow()
    };
  }
  const applied = true;
  const saveHint = ch => {
    const h = q('#savehint');
    if (h) h.textContent = ch ? 'Saves this brew. Next time starts with this change.' : 'Saves this brew to My Brews.';
  };
  if (rc.mix) {
    q('#mixl').onclick = e => {
      const li = e.target.closest('li');
      if (!li) return;
      li.classList.toggle('ok');
      li.querySelector('.mk').textContent = li.classList.contains('ok') ? '✓' : +li.dataset.i + 1;
    };
    q('#torate').onclick = () => setStage('result');
    const madv = () => {
      const a = mixAdvise(rc, taste, dose, water, ex);
      q('#adv').innerHTML =
        `${a.good ? `<div class="adv">${a.out.map(o => `<div><b>${esc(o.k)}</b><span>${esc(o.x)}</span></div>`).join('')}</div>` : ''}${
          a.good
            ? ''
            : nextHTML(
                [
                  { l: 'Coffee', was: r1(dose) + ' g', now: r1(a.next.dose) + ' g' },
                  {
                    l: 'Water',
                    was: Math.round(water) + ' ' + WU(rc.method),
                    now: Math.round(a.next.water) + ' ' + WU(rc.method)
                  },
                  ...(rc.extras || [])
                    .map((e, i) =>
                      e.n
                        ? null
                        : {
                            l: e.k,
                            was: extraAmt(rc, i, water, ex[i]),
                            now: extraAmt(rc, i, a.next.water, a.next.ex[i])
                          }
                    )
                    .filter(Boolean)
                ],
                ''
              ) +
              (a.good
                ? ''
                : a.out.length && a.out.some(o => !/^(More|Less) coffee$|^(Less sweet|Sweeter|Softer)$/.test(o.k))
                  ? `<div class="adv tips">${a.out
                      .filter(o => !/^(More|Less) coffee$|^(Less sweet|Sweeter|Softer)$/.test(o.k))
                      .map(o => `<div><b>${esc(o.k)}</b><span>${esc(o.x)}</span></div>`)
                      .join('')}</div>`
                  : '')
        }`;
      lastMix = a;
      if (!mT) q('#adv').innerHTML = '';
      q('#tolog').textContent = saveTxt(mT);
      saveHint(mT && !a.good);
    };
    let mT = !!RS?.tasted;
    tasteUI(
      q('#tq'),
      taste,
      () => {
        mT = true;
        keep({ done: 1, tEnd, tasted: 1, taste: { ...taste } });
        madv();
      },
      mixSL(rc),
      mT
    );
    madv();
    q('#tolog').onclick = () => {
      const a = lastMix,
        nx = applied && mT && a && !a.good;
      if (nx) {
        S.rs[key] = { dose: a.next.dose, water: a.next.water, temp, grinder, roast, ex: a.next.ex, rev: rc.rev };
        saveLocal();
      }
      saveGuided(
        {
          rated: mT,
          taste: { strength: 0, flavor: 0, finish: 0 },
          ...(mT ? { mtaste: { ...taste } } : {}),
          ex: ex.slice(),
          next: mT && a ? { dose: a.next.dose, water: a.next.water, ex: a.next.ex } : null,
          useNext: nx
        },
        nx ? 'Brew saved. The recipe starts with the new amounts next time.' : ''
      );
    };
    sync();
    resume();
    return;
  }
  let rT = !!RS?.tasted;
  const radv = () => {
    q('#tolog').textContent = saveTxt(rT);
    if (!rT) {
      q('#adv').innerHTML = '';
      saveHint(false);
      return;
    }
    const a = advise(cur(), taste),
      tn = a.good ? '' : timeNote(taste, tEnd, M.T);
    q('#adv').innerHTML =
      advHTML(a, rc.method, 1, '', cur()) +
      (tn ? `<div class="adv tips"><div><b>Brew time</b><span>${esc(tn)}</span></div></div>` : '');
    saveHint(!a.good && !a.same);
  };
  tasteUI(
    q('#tq'),
    taste,
    () => {
      rT = true;
      keep({ done: 1, tEnd, tasted: 1, taste: { ...taste } });
      radv();
    },
    SL_,
    rT
  );
  radv();
  q('#tolog').onclick = () => {
    if (!rT) return saveGuided({ rated: false, taste: { ...taste }, next: null, useNext: false });
    const a = advise(cur(), taste),
      nx = applied && !a.good && !a.same;
    if (nx) {
      S.rs[key] = {
        dose: a.next.dose,
        water: +a.next.water || water,
        temp: a.next.temp != null ? a.next.temp : temp,
        grinder,
        roast,
        rev: rc.rev,
        at: Date.now()
      };
      saveLocal();
    }
    saveGuided(
      { rated: true, taste: { ...taste }, next: a.next, advice: a.out, useNext: nx },
      nx ? 'Brew saved. Its suggestions will be used next time.' : ''
    );
  };
  sync();
  resume();
}
/* ratios the way baristas say them (Erwin, 21 Dec): halves below 1:10 (espresso 1:2.5, concentrates), whole numbers from 1:10 up (filter 1:16) */
const RT = x => (x < 10 ? Math.round(x * 2) / 2 : Math.round(x));
function stopTimer() {
  stopTimer.fn?.();
  stopTimer.fn = null;
}
/* the guided brew's total time backs up the taste advice (Erwin, 21 Dec) */
function timeNote(t, s, plan) {
  if (!s || !plan) return '';
  const f = +t.flavor || 0,
    fast = s < plan * 0.85,
    slow = s > plan * 1.15;
  const x =
    f < 0 && fast
      ? `It ran fast (${mmss(s)}, planned ${mmss(plan)}). That fits the sour taste: a finer grind slows it down.`
      : f > 0 && slow
        ? `It ran slow (${mmss(s)}, planned ${mmss(plan)}). That fits the bitter taste: a coarser grind speeds it up.`
        : '';
  return x;
}
