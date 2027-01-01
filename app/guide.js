// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// The beginner's guide

/* Beginner's guide: one simple screen per step for the method's main hot recipe. Coffee is always in whole grams (Erwin, 25 Dec), other recipes keep decimals. Grams first, tablespoons behind (1 level tablespoon of ground coffee ≈ 5 g). */
/* No guide for these (Erwin, 31 Dec): they have one standard recipe, and Brew with guidance already leads you through it. Moka pot and phin keep theirs */
const NOGUIDE = ['switch', 'clever', 'cone', 'chemex', 'kalita', 'cezve', 'origami', 'orea', 'siphon', 'oxo'];
const easyKey = d =>
  NOGUIDE.includes(d)
    ? null
    : ORDER.find(k => {
        const r = RECIPES[k];
        return r.method === d && !r.cold && !r.add && !r.mix && !r.tmin && r.steps;
      }) || null;
const spoons = g => {
  const s = Math.max(0.5, Math.round((g / 5) * 2) / 2);
  return 'about ' + String(s).replace('.5', '½').replace(/^0½/, '½') + (s > 1 ? ' tablespoons' : ' tablespoon');
};
const GRIND_FEEL = {
  Fine: 'like fine table salt',
  'Very fine': 'like flour',
  'Medium-fine': 'like table salt',
  Medium: 'like sand',
  'Medium-coarse': 'like coarse sand',
  Coarse: 'like sea salt'
};
const easyWater = (rc, m) =>
  rc.ezw
    ? rc.ezw
    : rc.method === 'moccamaster'
      ? 'Cold water in the tank. The machine heats it.'
      : m.temp == null
        ? 'Hot water from the kettle'
        : m.temp >= 98
          ? 'Just boiled, straight from the kettle'
          : 'Boiled, then left for a minute';
function easyGet(k) {
  try {
    return JSON.parse(localStorage.getItem('ss.easy') || '{}')[k] || null;
  } catch (e) {
    return null;
  }
}
function easySet(k, v) {
  try {
    const o = JSON.parse(localStorage.getItem('ss.easy') || '{}');
    o[k] = v;
    localStorage.setItem('ss.easy', JSON.stringify(o));
  } catch (e) {}
}
const EZW = [
  ['weak', 'Too weak'],
  ['good', 'Just right'],
  ['bitter', 'Too bitter']
]; /* the beginner's answers */
/* drawn icons for a saved beginner's brew (review item 19), flat style like the method illustrations */
const EZI = {
  weak: '<svg viewBox="0 0 44 34" width="44" height="34" aria-hidden="true"><path d="M33 11h3a6 6 0 0 1 0 12h-3" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="4"/><path d="M5 6h28v13a11 11 0 0 1-11 11h-6A11 11 0 0 1 5 19z" fill="currentColor" fill-opacity=".14"/><path d="M5 17h28v2a11 11 0 0 1-11 11h-6A11 11 0 0 1 5 19z" fill="#d8b088"/></svg>',
  good: '<svg viewBox="0 0 44 34" width="44" height="34" aria-hidden="true"><circle cx="22" cy="17" r="15" fill="#1f4d3a"/><circle cx="22" cy="17" r="10" fill="#fff"/><circle cx="22" cy="17" r="5" fill="#c5540f"/></svg>',
  bitter:
    '<svg viewBox="0 0 44 34" width="44" height="34" aria-hidden="true"><path d="M33 11h3a6 6 0 0 1 0 12h-3" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="4"/><path d="M5 6h28v13a11 11 0 0 1-11 11h-6A11 11 0 0 1 5 19z" fill="currentColor" fill-opacity=".14"/><path d="M5 8h28v11a11 11 0 0 1-11 11h-6A11 11 0 0 1 5 19z" fill="#3a2214"/></svg>'
};
function renderEasy(key) {
  let rc = RECIPES[key],
    fm = myFM();
  const m = METHODS[rc.method],
    FM = rc.method === 'moccamaster',
    batch = BATCH.includes(rc.method),
    q = s => app.querySelector(s);
  const sv = easyGet(key) || {},
    ratio = rc.water / (sv.dose && sv.water ? (sv.dose * rc.water) / sv.water : rc.dose);
  let water = sv.water && batch ? sv.water : rc.water,
    dose = Math.round(water / ratio),
    stage = 'setup',
    i = 0,
    running = false,
    left = 0,
    endAt = 0,
    raf = null,
    wl = null,
    pick = null,
    started = false;
  const ticks = new Set();
  const gname = defGrinder('', rc.method),
    g = grinderBy(gname),
    gs = g ? startText(g, gKey(rc)) : '',
    gw = rc.grind || m.grind;
  const RS = actFor('e', key);
  if (RS) {
    dose = RS.dose;
    water = RS.water;
    fm = RS.fm || fm;
  }
  const keep = o => actSet({ k: 'e', key, dose, water, fm, i, endAt, done: 0, ...o });
  setSteps(null);
  track('easy_open', { rk: key });
  app.innerHTML = `<section class="band rhead mini"><div class="wrap"><h1>${esc(m.name)}</h1><p class="ezk">Beginner’s guide</p></div></section><section class="band ez" style="padding-top:12px"><div id="ez"></div></section>`;
  const box = q('#ez');
  const fillT = s =>
    s
      .replace('{W}', Math.round(water) + ' ' + WU(rc.method))
      .replace('{B}', Math.round(Math.min(0.35 * water, dose * 2.5)) + ' g')
      .replace(/\{P([\d.]+)\}/g, (_, n) => Math.round((water * n) / 100) + ' g')
      .replace(/\{A\}/g, rc.add ? Math.round((water * rc.add.f) / 5) * 5 + ' g' : '')
      .replace(/\{E\d\}/g, '');
  const rcNow = () => {
    rc = fmRec(RECIPES[key], fm, water, dose);
  };
  rcNow();
  let M = model(rc, dose, water);
  // Screens: all prep on one "Get ready" screen, then steps grouped until a screen lasts at least 40 s. A screen with only hands-on steps (stir, press...) has no timer.
  // Timed screens start by themselves; waits say how long. The finish line shows on the result.
  const TIMED = ['wait', 'drain', 'drip', 'machine', 'brew', 'heat', 'cool', 'pour'],
    WAITS = ['wait', 'drain', 'drip', 'machine', 'brew', 'heat', 'cool'];
  const howLong = (st, from) => {
    const d = st.end - (from ?? st.at);
    if (!WAITS.includes(st.type) || d < 25 || /\d:\d\d|minute|second|\bsec\b|hours/.test(st.text)) return st.text;
    const h = Math.round(d / 30) / 2,
      n = d % 60 === 0 || d >= 90 ? h : 0,
      ms = String(n).replace('.5', '½');
    return (
      st.text + (n ? ` About ${n === 1 ? 'a minute' : ms + ' minutes'}.` : ` About ${Math.round(d / 5) * 5} seconds.`)
    );
  };
  const list = () => {
    const L = [];
    if ((rc.prep || []).length) L.push({ prep: rc.prep.slice() });
    let g = null;
    for (const st of M.steps) {
      if (!g) {
        g = { lines: [], at: st.at, sec: 0, timed: false };
        L.push(g);
      }
      g.lines.push({ st, off: st.at - g.at });
      if (TIMED.includes(st.type) && !st.free) g.timed = true;
      g.sec = st.end - g.at;
      if (g.sec >= 40) g = null;
    }
    for (let j = L.length - 1; j > 0; j--) {
      const a = L[j - 1],
        b = L[j];
      if (a.lines && !a.timed && !b.timed) {
        a.lines.push(...b.lines);
        L.splice(j, 1);
      }
    }
    // A wait that ends a screen gives the whole screen's time, so it matches the timer (e.g. swirl 10 s + settle 30 s = about 40 seconds).
    for (const x of L)
      if (x.lines)
        x.lines.forEach((ln, k) => {
          const st = ln.st;
          ln.text = st.free ? st.text : howLong(st, k === x.lines.length - 1 && x.timed ? x.at : undefined);
        });
    return L;
  };
  function setup() {
    rcNow();
    M = model(rc, dose, water);
    const mins = Math.round(M.T / 60),
      std = Math.round((water * rc.dose) / rc.water),
      adjusted = !!sv.dose && dose !== std;
    box.innerHTML = `<div class="wrap">
     ${batch ? `<div class="ezt"><span class="lab">How many cups?</span><div class="ezc"><button type="button" id="ez-m" aria-label="Fewer cups">−</button><b id="ez-n">${r1(water / m.serving)}</b><button type="button" id="ez-p" aria-label="More cups">+</button><span class="mut">mugs of ${m.serving} ml</span></div></div>` : ''}
     <div class="ezt"><span class="lab">Coffee</span><b class="ezv">${r1(dose)} g</b><span class="ezs">${spoons(dose)}</span></div>
     <div class="ezt"><span class="lab">Grind</span><b class="ezv">${esc(gw)}</b><span class="ezs">${esc(GRIND_FEEL[gw] || '')}${gs ? ` · on your ${esc(g.name)}: ${esc(gs.replace(/ \([^)]*\)/g, ''))}` : ''}</span></div>
     <div class="ezt"><span class="lab">Water</span><b class="ezv">${Math.round(water)} ${WU(rc.method)}</b><span class="ezs">${esc(easyWater(rc, m))}</span></div>
     ${FM ? `<div class="ezt rgs"><label class="rg" for="ez-fm">Machine <select id="ez-fm">${fmOptions(fm)}</select></label></div>` : ''}
     <p class="ezn">Takes about ${mins} minute${mins === 1 ? '' : 's'}. We tell you each step.</p>
     ${adjusted ? `<p class="ezn ezadj">Adjusted after your last brew (the recipe uses ${std} g). <button type="button" class="lnk" id="ez-orig">Back to the original recipe</button></p>` : ''}
     </div>${bbar(null, '<button type="button" class="btn" id="ez-go">Start brew ›</button>')}`;
    if (batch) {
      const c = v => {
        const n = Math.max(1, Math.min(m.maxCups || 6, Math.round(water / m.serving) + v));
        water = n * m.serving;
        dose = Math.round(water / ratio);
        setup();
      };
      q('#ez-m').onclick = () => c(-1);
      q('#ez-p').onclick = () => c(1);
    }
    if (FM)
      q('#ez-fm').onchange = e => {
        fm = e.target.value;
        setFM(fm);
        setup();
      };
    const og = q('#ez-orig');
    if (og)
      og.onclick = () => {
        easySet(key, null);
        track('easy_original', { rk: key });
        renderEasy(key);
      };
    q('#ez-go').onclick = () => {
      stage = 'brew';
      enter(0);
      track('easy_start', { rk: key });
    };
  }
  box.addEventListener('click', soundOn);
  // Open screen n: a timed screen starts its timer straight away (no Pause); Back reopens the screen before.
  function enter(n) {
    cancelAnimationFrame(raf);
    const L = list();
    i = n;
    const sc = L[i];
    const ft = L.findIndex(x => !x.prep && x.timed);
    if (n < ft || (n === ft && !started)) started = n > ft;
    running = !sc.prep && sc.timed && (started || n !== ft);
    left = running ? sc.sec : 0;
    endAt = Date.now() + left * 1000;
    if (started) keep();
    if (running && !wl) {
      try {
        navigator.wakeLock
          ?.request('screen')
          .then(x => {
            wl = x;
          })
          .catch(() => {});
      } catch (e) {}
    }
    brew();
  }
  /* you were away while the timer ran: go to the step you would be at now */
  function catchUp() {
    const L = list();
    cancelAnimationFrame(raf);
    while (running && Date.now() >= endAt && i < L.length - 1) {
      i++;
      running = !L[i].prep && L[i].timed;
      if (running) endAt += L[i].sec * 1000;
    }
    if (running && Date.now() >= endAt) return finish();
    left = running ? (endAt - Date.now()) / 1000 : 0;
    keep();
    brew();
  }
  function finish() {
    running = false;
    stage = 'result';
    try {
      wl?.release();
    } catch (e) {}
    wl = null;
    beep();
    track('easy_done', { rk: key });
    keep({ done: 1 });
    result();
  }
  function brew() {
    const L = list(),
      s = L[i],
      timed = !s.prep && s.timed;
    if (brew.seen !== i + '/' + L.length) {
      brew.seen = i + '/' + L.length;
      track('easy_step', { rk: key, i: i + 1, n: L.length });
    }
    const lineAt = e => {
      let k = 0;
      if (s.lines)
        s.lines.forEach((l, j) => {
          if (e >= l.off) k = j;
        });
      return k;
    };
    const cur = timed ? (running || left > 0 ? lineAt(s.sec - left) : 0) : -1;
    const pre = timed && !running && left === 0 && !started;
    const items = s.prep
      ? s.prep.map(t => t.replace(/\bthe coffee\b/, r1(dose) + ' g of coffee (' + spoons(dose) + ')'))
      : [];
    box.innerHTML = `<div class="wrap ezb gd"><div class="gtop"><span></span><span>Step ${i + 1} of ${L.length}</span></div><div class="gseg">${L.map((_, k) => `<i class="${k < i ? 'dn' : k === i ? 'on' : ''}"></i>`).join('')}</div>
     ${
       s.prep
         ? `<h2 class="gh gh1">Before you start</h2><ol class="gls gprep">${items.map((t, k) => `<li><span class="tm">${k + 1}</span><span>${esc(fillT(t))}</span></li>`).join('')}</ol>`
         : `${
             pre
               ? `<div class="gst"><button type="button" class="gstart" id="ez-st"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>Start</button><p class="gsm">Tap Start and begin straight away.</p></div>`
               : timed
                 ? `<div class="ezhd"><div class="ezclk" id="ez-clk">${mmss(Math.ceil(left))}</div><div class="pbar"><i id="ez-pb"></i></div></div>`
                 : ''
           }
     <ul class="ezl2${timed ? '' : ' big'}" id="ez-ln">${pre ? '<li class="on">Start the timer</li>' : ''}${s.lines
       .map(l => l.text)
       .map(
         (t, j) =>
           `<li class="${pre ? '' : timed ? (j < cur ? 'dn' : j === cur ? 'on' : '') : /^Optional:/.test(t) ? 'op' : ''}">${esc(fillT(t))}</li>`
       )
       .join('')}</ul>`
     }
     </div>${bbar(['', 'Back', 'ez-bk'], `<button type="button" class="btn" id="ez-nx" ${pre ? 'hidden' : ''}>${s.prep || i < L.length - 1 ? 'Next ›' : 'Done ›'}</button>`)}`;
    box.querySelectorAll('.gck button').forEach(
      b =>
        (b.onclick = () => {
          const k = +b.dataset.k;
          ticks.has(k) ? ticks.delete(k) : ticks.add(k);
          brew();
        })
    );
    {
      const st = q('#ez-st');
      if (st)
        st.onclick = () => {
          started = true;
          actFile();
          enter(i);
        };
    }
    const go = () => {
      cancelAnimationFrame(raf);
      if (i < L.length - 1) {
        if (timed && left <= 0) beep();
        enter(i + 1);
      } else finish();
    };
    q('#ez-nx').onclick = go;
    q('#ez-bk').onclick = () => {
      cancelAnimationFrame(raf);
      if (i > 0) enter(i - 1);
      else {
        running = false;
        stage = 'setup';
        if (ACT?.key === key) actClear();
        setup();
      }
    };
    if (timed && !pre) {
      const clk = q('#ez-clk'),
        pb = q('#ez-pb'),
        lis = [...app.querySelectorAll('#ez-ln li')];
      let lc = cur;
      const tk = () => {
        if (!app.contains(clk)) return;
        left = Math.max(0, (endAt - Date.now()) / 1000);
        clk.textContent = mmss(Math.ceil(left));
        pb.style.width = 100 - (left / s.sec) * 100 + '%';
        const c = lineAt(s.sec - left);
        if (c !== lc) {
          lc = c;
          beep();
          lis.forEach((li, j) => (li.className = j < c ? 'dn' : j === c ? 'on' : ''));
        }
        if (Date.now() - endAt > 1500) {
          catchUp();
          return;
        }
        if (left <= 0) {
          go();
          return;
        }
        raf = requestAnimationFrame(tk);
      };
      tk();
    }
  }
  stopTimer.fn = () => {
    running = false;
    cancelAnimationFrame(raf);
    try {
      wl?.release();
    } catch (e) {}
  };
  const tasteOf = ezTaste;
  const advOf = k =>
    advise(
      { method: rc.method, cold: false, dose, water, temp: m.temp, roast: '', grind: '', grinder: gname || '' },
      tasteOf(k)
    );
  // Beginners change the amount of coffee first (easier than the grind): about 8% per brew, at least 1 g. Grind is the second tip.
  const nextDose = k => ezNextDose(dose, k, rc.method),
    tipOf = k => ezTip(dose, k, rc.method),
    moka = rc.method === 'moka';
  function result() {
    box.innerHTML = `<div class="wrap">${rc.finish ? `<p class="ezdone">${esc(fillT(rc.finish))}</p>` : ''}<h2 class="ezh">How was it?</h2>
     <div class="tw ezf">${EZW.map(([k, l]) => `<button type="button" data-k="${k}" aria-pressed="${pick === k}">${l}</button>`).join('')}</div>
     ${pick ? `<div class="eztip ${pick}">${esc(tipOf(pick))}</div>` : ''}
     </div>${bbar(['', 'Back', 'ez-rb'], `<button type="button" class="btn" id="ez-sv" ${pick ? '' : 'disabled'}>Save to My Brews ›</button>`)}`;
    box.querySelectorAll('.ezf button').forEach(
      b =>
        (b.onclick = () => {
          pick = b.dataset.k;
          keep({ done: 1, pick });
          result();
        })
    );
    q('#ez-rb').onclick = () => {
      stage = 'brew';
      const L = list();
      i = L.length - 1;
      running = false;
      left = 0;
      brew();
    };
    q('#ez-sv').onclick = async () => {
      if (!pick) return;
      const taste = tasteOf(pick),
        a = advOf(pick),
        ndose = nextDose(pick);
      a.next = { ...a.next, dose: ndose, temp: m.temp ?? null, grind: '' };
      if (pick !== 'good')
        a.out = [{ k: moka ? 'Technique' : pick === 'weak' ? 'More coffee' : 'Less coffee', x: tipOf(pick) }];
      easySet(key, { dose: ndose, water });
      const b = {
        method: rc.method,
        dose,
        water,
        temp: m.temp ?? '',
        roast: '',
        grinder: gname || '',
        grind: '',
        coffee: '',
        roaster: '',
        rk: key,
        ...(FM ? { fmach: fm } : {}),
        easy: true,
        id: uid(),
        ts: Date.now(),
        notes: '',
        stars: 0,
        rated: true,
        taste,
        next: a.next,
        advice: a.out,
        useNext: pick !== 'good' && !moka
      };
      actClear();
      await putBrew(b);
      track('brew_saved', {
        m: b.method,
        g: b.grinder,
        rated: true,
        rk: key,
        src: 'easy',
        t: pick === 'good' ? 'good' : 'off'
      });
      JUST = b.id;
      location.hash = 'brew-' + b.id;
    };
  }
  if (!RS) return setup();
  rcNow();
  M = model(rc, dose, water);
  if (RS.done) {
    stage = 'result';
    pick = RS.pick || null;
    return result();
  }
  stage = 'brew';
  started = true;
  i = Math.min(RS.i, list().length - 1);
  endAt = RS.endAt;
  {
    const x = list()[i];
    running = !x.prep && x.timed;
  }
  if (running)
    navigator.wakeLock
      ?.request('screen')
      .then(x => {
        wl = x;
      })
      .catch(() => {});
  catchUp();
}
