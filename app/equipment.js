// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// My equipment: choosing and adding machines, grinders and methods, and the smart search

/* the machines of one kind, as small as the methods (Erwin, 26 Dec): black with × when chosen, "+ Add" behind them opens the search below */
const chip = (k, v, t) =>
  `<button type="button" class="on" ${k}="${esc(v)}" aria-label="Remove ${esc(t)}">${esc(t)} <i aria-hidden="true">×</i></button>`;
function mBoxes(id, box, word, L, hint) {
  return `<div class="mach" id="${box}"><h3>My ${word}${L.length > 1 ? 's' : ''}</h3>${L.length ? `<div class="seg">${L.map(n => chip('data-m', n, n)).join('')}<button type="button" class="add" aria-label="Add ${/^[aeiou]/.test(word) ? 'an' : 'a'} ${word}">+ Add</button></div>` : ''}
  <span class="cw gpick"${L.length ? ' hidden' : ''}><input id="${id}" placeholder="Search your machine" aria-label="Your ${word}"></span>${hint}</div>`;
}
/* set(name,item,old) saves, list() = what can be picked, first = a new machine takes the place of the one that is there */
function mWire(box, kind, L, list, set, redraw, first, clean = v => v) {
  const o = pRoot().querySelector('#' + box);
  if (!o) return;
  const old = first ? undefined : null,
    i = o.querySelector('input'),
    w = i.closest('.gpick'),
    p = o.querySelector('.seg .add');
  o.querySelectorAll('[data-m]').forEach(
    b =>
      (b.onclick = async () => {
        await set('', null, b.dataset.m);
        redraw();
      })
  );
  combo(
    i,
    q => list().filter(x => inL(L, clean(x.v)) < 0),
    async (v, isNew, item) => {
      v = clean(String(v || '')).trim();
      if (!v) return;
      if (isNew) {
        mOld = { k: kind, v: old };
        try {
          await smartAdd(v, kind, redraw);
        } finally {
          mOld = undefined;
        }
        return;
      }
      await set(v, item, old);
      redraw();
    },
    kind === 'fm' ? 'filter machine' : 'machine',
    1
  );
  if (p) {
    p.onclick = () => {
      p.hidden = true;
      w.hidden = false;
      i.focus();
    };
    addBack(i, p, w);
  }
}
function fmHTML() {
  if (!myMethods().includes('moccamaster')) return '';
  return mBoxes(
    'fmi',
    'fmbox',
    'filter machine',
    myFMs(),
    '<p class="hint">Descale it about every three months, more often if your water is hard.</p>'
  );
}
function fmWire(redraw) {
  mWire('fmbox', 'fm', myFMs(), fmList, (v, item, old) => setFM(v, false, old), redraw, !S.prof.fmachs?.length);
}
/* a machine method was just added and no machine is known yet: open its search straight away. Ask before adding, open after the redraw, all within the tap, or the iPhone keeps its keyboard closed */
const needMach = k =>
  !S.prof.methods.includes(k) &&
  (k === 'espresso' ? !myMach() : k === 'moccamaster' && (!S.prof.fmach || S.prof.fmach === FMG));
const openMach = k => {
  const o = pRoot().querySelector(k === 'espresso' ? '#mach' : '#fmbox');
  (
    o?.querySelector('.seg .add') || {
      click() {
        o?.querySelector('input').focus();
      }
    }
  ).click();
};
const machX = n => MACHX[Object.keys(MACHX).find(k => norm(k) === norm(n || ''))] || null,
  machT = n => (MACHDB.find(r => norm(r[0]) === norm(n || '')) || [])[2] || '';
/* bean-to-cup machines have no dose, tamping or basket: strength, amount in the cup and grind instead */
const CUPML = { espresso: 40, ristretto: 25, lungo: 60 },
  isCup = n => machT(n) === 'super' || (!!machX(n)?.modes && S.prof.nmode !== 'manual'),
  cupS = n => (machX(n) || {}).cup || { s: MMS },
  cupMl = (n, k) => cupS(n).ml?.[k] || CUPML[k],
  cupRg = (C, k, ml) => (C.rg ? C.rg[k === 'lungo' || ml > 70 ? 'lungo' : 'espresso'] : [15, 200]);
/* nunc. in Dynamic: only the coffee, the drink and the taste are saved. str is the drink */
const NDR = ['ristretto', 'espresso', 'lungo'],
  isAuto = b => !!(b && b.cup && cupS(b.mach).auto),
  setMode = m => {
    if ((S.prof.nmode || '') !== m) {
      S.prof.nmode = m;
      saveProf();
    }
  },
  modeOf = b => {
    if (b && machX(b.mach)?.modes) setMode(b.cup ? '' : 'manual');
  };
const modePick = id =>
  `<label class="rg lgm" for="${id}">Mode <select id="${id}"><option value="">Dynamic</option><option value="manual"${S.prof.nmode === 'manual' ? ' selected' : ''}>Manual</option></select></label>`;
const tPos = (X, roast) => {
  const i = X?.t?.r?.[ROAST[roast] ? roast : ''];
  return i ?? -1;
};
/* the Double's line on the method page, with the machine's own dose and time */
const espDesc = r => {
  const X = machX(myMach()),
    d = X?.dose || r.dose,
    [a, z] = machWin(X, r);
  return `${d} g in, ${Math.round((d * r.water) / r.dose)} g out, ${a} to ${z} s. Start here.`;
};
/* where to put the temperature for this roast, in the machine's own words */
function machTemp(X, roast, deg) {
  const t = X?.t;
  if (!t) return '';
  if (t.f) return t.f;
  if (t.w) return `${(t.d && t.d[ROAST[roast] ? roast : '']) || deg} °C, in ${t.w}`;
  const i = tPos(X, roast),
    v = t.o[i];
  return v[0].toUpperCase() + v.slice(1) + (t.b && i !== 2 ? `. ${t.how} ${t.b[i]}.` : '');
}
/* the second tip: one position warmer when sour, cooler when bitter */
function tempTip(X, roast, up) {
  const t = X?.t;
  if (!t || t.f) return '';
  if (t.w) return `Set the temperature one degree ${up ? 'warmer' : 'cooler'}, in ${t.w}.`;
  const i = tPos(X, roast) + (up ? 1 : -1);
  return t.o[i] ? `Set ${t.n} to ${t.o[i]}.${t.b ? ` ${t.how} ${t.b[i]}.` : ''}` : '';
}
const saveTip = b => {
  const X = machX(b.mach || myMach());
  if (!X?.save || !b.water || (/\{T\}/.test(X.save) && !b.shot)) return '';
  return `<div class="milk svm"><b>Save it on your machine</b><span>${esc(X.save.replace('{Y}', Math.round(b.water)).replace('{T}', b.shot))}${/\{Y\}/.test(X.save) && !b.cup && !X.scale ? ' Check the scale now and then, because a new grind changes the amount.' : ''}</span></div>`;
};
/* which grinder entry a machine's built-in grinder uses: our dial data where we have it, else a free-scale one */
const machGrinder = n => {
  const g =
    MACHINES.find(x => norm(x.mach || x.name.replace(' (built-in)', '')) === norm(n)) ||
    (/la specialista/i.test(n) ? MACHINES.find(x => /La Specialista/.test(x.name)) : null);
  return g ? g.name : n + ' (built-in)';
};
const machList = () => {
  const l = MACHDB.map(([n, g, t, a]) => ({ v: n + (g === 2 ? MSUF2 : g ? MSUF : ''), sub: a || '', m: n, gr: g }));
  (S.gear || [])
    .filter(x => x.kind === 'machine' && !MACHDB.some(r => norm(r[0]) === norm(x.name)))
    .forEach(x => l.push({ v: x.name + (x.built ? MSUF : ''), sub: 'Added by you', m: x.name, gr: x.built ? 1 : 0 }));
  return l.sort((a, b) => a.v.localeCompare(b.v));
};
const myMach = () =>
  S.prof.mach || (g => grinderBy(g)?.mach || g.replace(' (built-in)', ''))(myGrinders().find(isBuilt) || '');
const myMachs = () => {
  const l = S.prof.machs || [],
    m = myMach();
  return m && inL(l, m) < 0 ? [m, ...l] : l.slice();
};
/* use another one of your machines: Setup shows this choice when you have more than one */
const useMach = n => {
  if (n && n !== myMach() && inL(myMachs(), n) >= 0) {
    S.prof.machs = myMachs();
    S.prof.mach = n;
    saveProf();
  }
};
const machPick = (id, cur) =>
  myMachs().length > 1
    ? `<label class="rg" for="${id}">Machine <select id="${id}">${mOpt(inL(myMachs(), cur) < 0 ? [cur, ...myMachs()] : myMachs(), cur)}</select></label>`
    : '';
function machHTML() {
  if (!myMethods().includes('espresso')) return '';
  const l = machList(),
    it = n => l.find(i => norm(i.m) === norm(n)),
    L = myMachs(),
    gr = L.filter(n => it(n)?.gr).length;
  return mBoxes(
    'mchi',
    'mach',
    'espresso machine',
    L,
    gr
      ? `<p class="hint">${gr > 1 ? 'Their grinders are' : it(L.find(n => it(n)?.gr)).gr === 2 ? 'Its grinder is' : 'Its built-in grinder is'} in your grinders.</p>`
      : ''
  );
}
function machWire(redraw) {
  mWire(
    'mach',
    'machine',
    myMachs(),
    machList,
    (v, item, old) => setMachine(v, item || machList().find(x => norm(x.m) === norm(v)), false, old),
    redraw,
    false,
    v => v.replace(MSUF, '').replace(MSUF2, '')
  );
}
function grinderPickHTML(compact) {
  const mg = myGrinders().filter(x => !isBuilt(x)),
    c = compact && mg.length;
  return `<div class="seg" id="pg">${mg.map(g => chip('data-g', g, g)).join('')}${c ? '<button type="button" class="add" id="pgadd">+ Add</button>' : ''}</div>
  <span class="cw gpick"${c ? ' hidden' : ''}><input id="pgs" placeholder="${mg.length ? 'Add another grinder…' : 'Type your grinder…'}" aria-label="Search grinders"></span>`;
}
function grinderCommitTyped() {
  const inp = pRoot().querySelector('#pgs');
  if (!inp) return;
  const v = inp.value.trim();
  if (!v) return;
  const sm = gearMatch(v, 'grinder');
  if (sm && sm.sure && sm.kind !== 'extra') {
    inp.value = '';
    if (sm.kind === 'grinder') addGrinder(sm.id);
    else {
      addMethod(sm.kind === 'method' ? sm.id : sm.kind === 'fm' ? 'moccamaster' : 'espresso');
      if (sm.kind === 'fm') setFM(sm.id);
      if (sm.kind === 'machine') setMachine(sm.id, sm.item);
    }
    return;
  }
  const all = allGrinders(),
    ex = all.find(g => norm(g.name) === norm(v)),
    hits = all.filter(g => norm(g.name).includes(norm(v))),
    name = ex ? ex.name : hits.length === 1 ? hits[0].name : v;
  if (!S.prof.grinders.some(x => norm(x) === norm(name)))
    (gearAdded('grinder', name), (S.prof.grinders = [...S.prof.grinders, name]));
  if (!ex && hits.length !== 1) {
    addGear('grinder', name);
    suggest('grinder', name);
  }
  inp.value = '';
  saveProf();
}
/* Setup of a brew without a grinder: "Set yours" opens this same search (Erwin, 27 Dec). What they pick goes to My equipment and is used right away */
const noGrinder = g => !g && !myGrinders().some(x => !isBuilt(x));
function askGrinder(gb, method, done) {
  gb.innerHTML = grinderPickHTML();
  grinderPickWire(() => {
    const g = defGrinder('', method);
    if (g) done(g);
    else askGrinder(gb, method, done);
  });
}
function grinderPickWire(redraw) {
  {
    const ga = pRoot().querySelector('#pgadd');
    if (ga) {
      const i = pRoot().querySelector('#pgs'),
        w = i.closest('.gpick');
      ga.onclick = () => {
        ga.hidden = true;
        w.hidden = false;
        i.focus();
      };
      addBack(i, ga, w);
    }
  }
  pRoot()
    .querySelectorAll('#pg [data-g]')
    .forEach(
      b =>
        (b.onclick = () => {
          const g = b.dataset.g;
          S.prof.grinders = S.prof.grinders.filter(x => norm(x) !== norm(g));
          saveProf();
          redraw();
        })
    );
  const inp = pRoot().querySelector('#pgs');
  combo(
    inp,
    () =>
      allGrinders()
        .filter(g => !g.built && !myGrinders().some(x => norm(x) === norm(g.name)))
        .map(g => ({ v: g.name, sub: g.custom ? 'Added by you' : '' })),
    (v, isNew) => {
      v = String(v || '').trim();
      if (!v) return;
      if (isNew) {
        smartAdd(v, 'grinder', redraw);
        return;
      }
      addGrinder(v);
      redraw();
    },
    'grinder'
  );
}
/* ---------- smart equipment search (Erwin 22 Dec): one matcher for methods, espresso machines and grinders, so a typo or the wrong field still ends up right ---------- */
const MALIAS = {
  aeropress: ['aeropress'],
  v60: ['v60', 'hario v60', 'pour over'],
  moccamaster: ['filter machine', 'filter coffee machine'],
  frenchpress: ['french press', 'cafetiere', 'coffee press', 'press pot'],
  chemex: ['chemex'],
  kalita: ['kalita wave', 'kalita'],
  moka: ['moka pot', 'mokka pot', 'bialetti', 'stovetop', 'percolator', 'caffettiera'],
  phin: ['vietnamese phin', 'phin'],
  espresso: ['espresso machine', 'espressomachine', 'espresso'],
  coldbrew: ['cold brew'],
  switch: ['hario switch', 'v60 switch'],
  clever: ['clever dripper'],
  cone: ['filter cone', 'melitta', 'melitta cone', 'bee house'],
  origami: ['origami dripper'],
  orea: ['orea'],
  siphon: ['syphon', 'vacuum pot'],
  oxo: ['oxo rapid brewer', 'rapid brewer'],
  cezve: ['ibrik', 'turkish coffee pot', 'turkish coffee', 'briki']
};
const GFILL = new Set(
  'coffee koffie machine maker grinder grinders filter pot the my a an with brewer dripper hand manual electric for and'.split(
    ' '
  )
);
const gtok = s =>
  norm(String(s || '').replace(/[’'`]/g, ''))
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
function lev(a, b) {
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++)
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[b.length];
}
/* 0 = the same, up to 0.4 = close, 9 = no match. within: "AeroPress Go" also counts as AeroPress (methods only) */
function gscore(q, c, within) {
  const qt = gtok(q),
    ct = gtok(c),
    qs = qt.join(''),
    cs = ct.join('');
  if (!qs || !cs) return 9;
  if (qs === cs) return 0;
  const qk = qt.filter(t => !GFILL.has(t)),
    ck = ct.filter(t => !GFILL.has(t)),
    d = lev(qs, cs),
    n = Math.min(qs.length, cs.length);
  let s = 9;
  if (!qk.length) return 9;
  if (d <= (n < 4 ? 0 : n < 6 ? 1 : n < 9 ? 2 : 3)) s = d === 1 ? 0.05 : n > 7 && d === 2 ? 0.12 : 0.32;
  const same = (a, b) => a === b || (Math.min(a.length, b.length) > 4 && !/\d/.test(a + b) && lev(a, b) < 2),
    inn = (a, b) => a.length && a.every(t => b.some(u => same(t, u)));
  if (inn(qk, ck)) s = Math.min(s, 0.12 + 0.05 * (ck.length - qk.length));
  if (within && inn(ck, qk)) s = Math.min(s, 0.1 + 0.03 * (qk.length - ck.length));
  if (qs.length > 3 && cs.startsWith(qs)) s = Math.min(s, 0.35);
  return s;
}
/* what a typed name most likely is: {kind, k or name, label, sure} or null. from = the field it was typed in, which wins a tie */
/* ---------- one way to search coffees, brews and recipes ----------
   Every word has to be somewhere in the text. Names people use instead (Dutch, or another spelling) count too; if nothing fits, a word with a typing mistake finds the closest one. */
const SAME = [
  'geisha gesha',
  'kenya kenia',
  'ethiopia ethiopie',
  'brazil brazilie brasil',
  'indonesia indonesie',
  'colombia columbia',
  'mexico mexiko',
  'peruvian peru',
  'natural natuurlijk',
  'washed gewassen',
  'decaf cafeinevrij decaffeinated',
  'chocolate chocolade',
  'lemon citroen',
  'strawberry aardbei',
  'hazelnut hazelnoot',
  'iced ice ijs ijskoffie',
  'sumatra soematra'
].map(x => x.split(' '));
function findWords(q, texts) {
  q = norm(q)
    .replace(/\bsixty[ -]?one\b/, '61')
    .trim();
  const has = (t, a) => a.some(w => t.includes(w));
  const W = q
    .split(/\s+/)
    .filter(Boolean)
    .map(w => [w, ...(w.length > 3 ? SAME.filter(g => g.some(x => x.startsWith(w))).flat() : [])]);
  if (!W.length || texts.some(t => W.every(a => has(t, a)))) return W;
  const V = [...new Set(texts.join(' ').split(/[^a-z0-9]+/))].filter(v => v.length > 3);
  return W.map(a => {
    const w = a[0];
    if (w.length < 4 || /\d/.test(w) || texts.some(t => has(t, a))) return a;
    let best = w.length < 8 ? 1 : 2,
      n = [];
    for (const v of V) {
      if (v[0] !== w[0] || v.length < w.length - 2) continue;
      const d = Math.min(lev(w, v), lev(w, v.slice(0, w.length)));
      if (d < best) {
        best = d;
        n = [v];
      } else if (d === best) n.push(v);
    }
    return n.length ? n : a;
  });
}
const findIn = (t, W) => W.every(a => a.some(w => t.includes(w)));
function gearFind(text, from) {
  if (!norm(text) || /nespresso|senseo|dolce ?gusto|tassimo|^\s*brew\s*$/i.test(text)) return [];
  const C = [],
    add = (kind, id, label, names, within, x) => {
      const s =
        Math.min(...names.filter(Boolean).map(n => gscore(text, n, within))) +
        (kind === from || (kind === 'extra' && from === 'method') ? 0 : 0.01);
      if (s < 9) C.push({ kind, id, label, s, ...x });
    };
  Object.entries(MALIAS).forEach(([k, a]) =>
    from !== 'method' && ((k === 'oxo' && !/rapid/i.test(text)) || (k === 'cone' && !/cone/i.test(text)))
      ? 0 /* OXO and Melitta make grinders and machines too */
      : add('method', k, METHODS[k].name, [METHODS[k].name, ...a], k !== 'cone')
  );
  (S.prof.extra || []).forEach(x => add('extra', x, x, [x]));
  Object.entries(FMX).forEach(([n, x]) => {
    if (n !== FMG || from === 'fm') add('fm', n, n, [n, ...x.aka], n === 'Moccamaster');
  });
  machList().forEach(i => {
    const al = (i.sub === 'Added by you' ? '' : i.sub).replace(/\(.*?\)/, '').split(' / ');
    add('machine', i.m, i.m, [i.m, ...al, ...(/ \/ /.test(i.m) ? i.m.split(' / ').slice(0, 1) : [])], false, {
      item: i
    });
  });
  if (!/\bbrewer/i.test(text))
    /* a “balance brewer” is not the Wilfa Balance */ allGrinders()
      .filter(g => !g.built)
      .forEach(g => add('grinder', g.name, g.name, [g.name]));
  C.forEach(c => {
    if (c.kind === 'grinder' && grinderBy(c.id)?.top) c.s -= 0.04;
  }); /* "Comandante" is the C40, not the X25 */
  return C.sort((a, b) => a.s - b.s);
}
function gearMatch(text, from) {
  const [a, b] = gearFind(text, from);
  return a ? { ...a, sure: a.s < 0.03 || (a.s < 0.27 && (!b || b.s - a.s > 0.02)) } : null;
}
/* People who added a Baristina before we knew it, as a machine or as a grinder, get the real one: on their profile and on saved brews, where only the names change (Erwin, 27 Dec). Runs when the app opens and after a sync; does nothing the second time */
function tidyGear() {
  const M = 'Philips Baristina',
    G = machGrinder(M),
    rx = n => /^(philips )?baristina( ?\(?(bar ?\d+\S*|espresso( machine)?|coffee machine))?\)?$/.test(norm(n || '')),
    is = n => n !== M && rx(n),
    isG = n => n !== G && rx(n) /* as a grinder, 'Philips Baristina' is wrong too */,
    P = S.prof,
    uq = l => [...new Set(l)],
    asG = (P.grinders || []).some(isG),
    mine = g => (g.kind === 'grinder' ? isG(g.name) : g.kind === 'machine' && rx(g.name)),
    own = S.gear.some(mine);
  const asM = is(P.mach) || (P.machs || []).some(is),
    old = S.brews.filter(b => is(b.mach) || isG(b.grinder));
  if (!asG && !asM && !own && !old.length) return false;
  old.forEach(b => {
    if (is(b.mach) || (b.method === 'espresso' && !b.mach)) b.mach = M;
    if (isG(b.grinder)) b.grinder = G;
    b.mt = Date.now();
  });
  S.gear = S.gear.filter(g => !mine(g));
  if (asG || asM) {
    P.machs = uq([...myMachs().map(n => (is(n) ? M : n)), M]);
    P.mach = !P.mach || is(P.mach) ? M : P.mach;
    P.grinders = uq([...P.grinders.filter(g => !isG(g)), G]);
    P.machine = 'yes';
    if (!P.methods.includes('espresso')) P.methods = [...P.methods, 'espresso'];
    if (!S.gear.some(g => g.name === G))
      addGear('grinder', G, { scale: { t: 'free' }, step: 1, built: 1, how: 'The grind is fixed.' });
  }
  saveProf();
  return true;
}
/* no name and no old: forget them all */
async function setMachine(name, item, isNew, old) {
  old = oldOf('machine', old);
  const was = myMach(),
    had = myMachs(),
    l = name || old ? swapIn(had, name, old) : [],
    fits = x => l.some(m => norm(machGrinder(m)) === norm(x));
  S.prof.grinders = S.prof.grinders.filter(x => !isBuilt(x) || fits(x));
  S.prof.machs = l;
  S.prof.mach = name || (inL(l, was) >= 0 ? was : l[0] || '');
  if (name && item && item.gr) {
    const gn = machGrinder(name);
    if (!grinderBy(gn))
      await addGear('grinder', gn, {
        scale: { t: 'free' },
        step: 1,
        built: 1,
        how: 'Type the grind setting your machine shows.'
      });
    if (!S.prof.grinders.includes(gn)) S.prof.grinders = [...S.prof.grinders, gn];
  }
  if (name && isNew) {
    await addGear('machine', name, {});
    suggest('grinder', name, { machine: 1 });
  }
  S.prof.machine = !l.length ? '' : S.prof.grinders.some(isBuilt) ? 'yes' : 'no';
  saveProf();
  if (name && inL(had, name) < 0) track('machine_pick', { g: name.slice(0, 60), n: isNew ? 1 : 0 });
}
const gearAdded = (k, g) =>
  track('gear_added', {
    k,
    g: String(g).slice(0, 60)
  }); /* for the equipment pop-up in Usage stats; machines have machine_pick */
const addMethod = k => {
  fmKeep(k);
  if (!S.prof.methods.includes(k)) gearAdded('method', k);
  mRemoved(k, false);
  if (!S.prof.methods.includes(k)) S.prof.methods = [...S.prof.methods, k];
  saveProf();
};
const addGrinder = n => {
  if (!S.prof.grinders.some(x => norm(x) === norm(n)))
    (gearAdded('grinder', n), (S.prof.grinders = [...S.prof.grinders, n]));
  saveProf();
};
/* put what was typed in the right place and say where it went. Returns what it became */
async function smartAdd(text, from, redraw) {
  text = String(text || '').trim();
  if (!text) return null;
  let m = gearMatch(text, from);
  if (
    m &&
    !m.sure &&
    !(await askConfirm('Did you mean ' + m.label + '?', 'You typed “' + text + '”.', 'Yes', 'No, add as typed'))
  )
    m = null;
  let open = '';
  const old = JSON.parse(JSON.stringify(S.prof)),
    undo = () => {
      S.prof = old;
      saveProf();
      redraw && redraw();
    },
    moved = m && m.kind !== from && m.kind !== 'extra';
  const say = t => (moved && redraw ? toast(t, 'Undo', undo) : toast(t));
  if (m) track('gear_match', { from, to: m.kind, g: m.label.slice(0, 40) });
  if (!m) {
    if (from === 'method') {
      S.prof.extra = [...new Set([...(S.prof.extra || []), text])];
      saveProf();
      gearAdded('method', text);
      suggest('method', text);
      say(text + ' added. We will look at adding it for everyone.');
    } else if (from === 'fm') {
      setFM(text, true);
      say('Thanks! We will look up your machine.');
    } else if (from === 'machine') {
      await setMachine(text, null, true);
      say('Thanks! We will look up your machine.');
    } else {
      addGrinder(text);
      addGear('grinder', text);
      suggest('grinder', text);
      say('Grinder added. We will look up its settings.');
    }
    m = { kind: from, id: text, label: text, isNew: true };
  } else if (m.kind === 'extra') say(m.label + ' is already in your methods.');
  else if (m.kind === 'method') {
    const had = S.prof.methods.includes(m.id),
      nm = needMach(m.id);
    if (!had && HIDDEN_M.includes(m.id)) suggest('method', text, { unlocked: m.id });
    addMethod(m.id);
    if (nm) open = m.id;
    say(had ? m.label + ' is already in your methods.' : m.label + ' added to your methods.');
  } else if (m.kind === 'fm') {
    addMethod('moccamaster');
    setFM(m.id);
    say(m.id + ' is set as your filter machine.');
  } else if (m.kind === 'machine') {
    addMethod('espresso');
    await setMachine(m.id, m.item);
    say(m.id + ' is set as your espresso machine.');
  } else {
    addGrinder(m.id);
    say(m.id + ' added to your grinders.');
  }
  redraw && redraw();
  if (open && redraw) openMach(open);
  return m;
}
/* the list under the methods field: methods you don't have yet; while typing also close matches, machines and grinders */
const methodItems = q => {
  const mm = myMethods(),
    L = LOGM()
      .filter(([k]) => k !== 'other' && k !== 'coldbrew' && !mm.includes(k))
      .map(([k, m]) => ({ v: m.name, id: k, kind: 'method' }));
  if (!q) return L;
  const hits = gearFind(q, 'method').filter(c => c.kind !== 'extra'),
    of = (k, g, n) =>
      hits
        .filter(c => c.kind === k)
        .slice(0, n)
        .map(c => ({
          v: c.label,
          id: c.id,
          kind: k,
          item: c.item,
          hit: 1,
          ...(k === 'method' && mm.includes(c.id) ? { sub: 'Already in your methods' } : {}),
          ...(g ? { g } : {})
        }));
  const a = of('method', '', 4);
  return [
    ...a,
    ...L.filter(i => !a.some(x => x.id === i.id)),
    ...of('fm', 'Filter machines', 4),
    ...of('machine', 'Espresso machines', 4),
    ...of('grinder', 'Grinders', 4)
  ];
};
let pmOpen = false; /* after an add the search hides again behind + Add (Erwin 22 Dec: most people won't add many) */
/* leaving the search empty also brings + Add back */
const addBack = (i, b, w) =>
  i.addEventListener('blur', () =>
    setTimeout(() => {
      if (!i.isConnected || document.activeElement === i || i.value.trim()) return;
      pmOpen = pmOpen && i.id !== 'pmi';
      w.hidden = true;
      b.hidden = false;
    }, 200)
  );
function methodFieldHTML(open) {
  return `<button type="button" class="add" id="pmadd"${open ? ' hidden' : ''}>+ Add</button></div><span class="cw gpick pmw"${open ? '' : ' hidden'}><input id="pmi" placeholder="Search or type a method…" aria-label="Search brew methods"></span>`;
}
function methodFieldWire(redraw) {
  const r = pRoot(),
    i = r.querySelector('#pmi'),
    b = r.querySelector('#pmadd');
  if (!i) return;
  b.onclick = () => {
    pmOpen = true;
    b.hidden = true;
    r.querySelector('.pmw').hidden = false;
    i.focus();
  };
  if (myMethods().length || (S.prof.extra || []).length) addBack(i, b, r.querySelector('.pmw'));
  combo(
    i,
    methodItems,
    async (v, isNew, item) => {
      v = String(v || '').trim();
      if (!v) return;
      pmOpen = false;
      if (item && item.kind === 'method') {
        if (HIDDEN_M.includes(item.id)) suggest('method', item.v, { unlocked: item.id });
        const nm = needMach(item.id);
        addMethod(item.id);
        redraw();
        if (nm) openMach(item.id);
        return;
      }
      await smartAdd(v, 'method', redraw);
    },
    'method'
  );
}
