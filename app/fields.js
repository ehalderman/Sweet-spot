// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Lists and input fields: coffees, grinders, the search field, the grinder dial, the scroll wheel

/* ---------- lists ---------- */
/* one coffee picker everywhere (Erwin 21 Dec): roasters as headers, their coffees under them; a new coffee opens a pop-up for roaster, name and roast */
const coffeeList = q => {
  const seen = new Set(),
    k = (v, r) => norm(v) + '|' + norm(r || ''),
    own = S.brews
      .filter(
        b => b.coffee && b.method !== 'matcha' && !seen.has(k(b.coffee, b.roaster)) && seen.add(k(b.coffee, b.roaster))
      )
      .map(b => ({ v: b.coffee, sub: b.roaster || '', r: b.roaster || '', g: 'Your coffees' }));
  return [...(q ? own : own.slice(0, 6)), ...coffeeAll().filter(c => !q || !seen.has(k(c.v, c.r)))];
};
const coffeeAll = () =>
  allRoasters()
    .filter(r => r.coffees.size)
    .flatMap(r => [...r.coffees].map(([v, o]) => ({ v, sub: o || '', r: r.name, g: r.name })));
const roasterOf = c => {
  const h = allRoasters().find(r => [...r.coffees.keys()].some(k => norm(k) === norm(c)));
  return h ? h.name : '';
};
/* bag: what was read from a photo (app/photo.js), to check before it is added. more(image) reads the bag again together with a 2nd photo */
function newCoffee(name, roaster, bag, more) {
  return new Promise(res => {
    const m = document.createElement('div');
    m.className = 'modal ncm';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-labelledby', 'nc-h');
    let ro = '';
    m.innerHTML = `<form class="mbox ncf" id="ncf"><h2 id="nc-h">${bag ? 'Check the coffee' : 'Add a coffee'}</h2><small>${bag ? 'This is what we read on the bag. Change what isn’t right.' : 'We don’t know this one yet. Tell us a bit more and we’ll add it.'}</small>
   ${bag ? '<div id="nc-near"></div>' : ''}<div class="rcf"><label for="nc-r">Roaster</label><span class="cw"><input id="nc-r" placeholder="Search or type the roaster" autocomplete="off" value="${esc(roaster || '')}"></span></div>
   <div class="rcf"><label for="nc-c">Coffee name</label><span class="cw"><input id="nc-c" value="${esc(name || '')}" autocomplete="off"></span></div>
   <div><span class="lh">Roast</span><div class="seg" id="nc-ro">${RKEYS.map(k => `<button type="button" data-r="${k}" aria-pressed="false">${ROAST[k].n}</button>`).join('')}<button type="button" data-r="?" aria-pressed="false">Not sure</button></div></div>
   ${bag ? `<p class="hint" id="nc-also"></p><div class="phb" id="nc-ph">${photoHTML('+ Add a 2nd photo')}</div>` : ''}<p class="amsg" id="nc-m" role="status"></p>
   <div class="row"><button class="btn alt" type="button" id="nc-x">Cancel</button><button class="btn" type="submit">${bag ? 'Use coffee' : 'Add coffee'}</button></div></form>`;
    document.body.appendChild(m);
    const q = x => m.querySelector(x);
    combo(
      q('#nc-r'),
      () => allRoasters().map(r => ({ v: r.name, sub: placeOf(r.city, r.co) })),
      () => {},
      'roaster'
    );
    m.querySelectorAll('#nc-ro button').forEach(
      b =>
        (b.onclick = () => {
          ro = b.dataset.r;
          m.querySelectorAll('#nc-ro button').forEach(x => {
            x.classList.toggle('on', x === b);
            x.setAttribute('aria-pressed', x === b);
          });
        })
    );
    const done = v => {
      m.remove();
      res(v);
    };
    if (bag) {
      let was = { coffee: bag.coffee, roaster: bag.roaster, roast: '' };
      /* a 2nd photo fills in the rest, but never changes what they typed or chose themselves */
      const fill = x => {
        const rk = ROAST[x.roast] ? x.roast : '?',
          put = (i, k) => {
            if (!i.value.trim() || i.value === was[k]) i.value = x[k] || i.value;
          };
        put(q('#nc-c'), 'coffee');
        put(q('#nc-r'), 'roaster');
        q('#nc-r').dispatchEvent(new Event('change'));
        if (ro === was.roast && (rk !== '?' || !ro)) q(`#nc-ro [data-r="${rk}"]`).click();
        was = { coffee: q('#nc-c').value, roaster: q('#nc-r').value, roast: ro };
        q('#nc-near').innerHTML = x.near.length
          ? `<span class="lh">Is it one of these?</span><div class="seg">${x.near.map(n => `<button type="button">${esc(n)}</button>`).join('')}</div>`
          : '';
        m.querySelectorAll('#nc-near button').forEach(
          (b, i) => (b.onclick = () => done({ coffee: x.near[i], roaster: x.roaster, known: true }))
        );
        const dt = /^\d{4}-\d\d-\d\d$/.test(x.roast_date) ? new Date(x.roast_date + 'T12:00') : NaN,
          also = [
            x.origin,
            x.process,
            isNaN(dt)
              ? ''
              : 'roasted ' + dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
            x.notes
          ].filter(Boolean);
        q('#nc-also').textContent = also.length ? 'Also on the bag: ' + also.join(' · ') : '';
      };
      fill(bag);
      photoPick(q('#nc-ph'), async image => {
        const x = await more(image);
        if (!m.isConnected) return;
        fill(x);
        q('#nc-ph').hidden = true; /* two is the most */
      });
    }
    q('#nc-x').onclick = () => done(null);
    m.addEventListener('click', e => {
      if (e.target === m) done(null);
    });
    q('#ncf').onsubmit = e => {
      e.preventDefault();
      const rn = q('#nc-r').value.trim(),
        cn = q('#nc-c').value.trim();
      if (!rn) return (q('#nc-m').textContent = 'Add the roaster.');
      if (!cn) return (q('#nc-m').textContent = 'Add the coffee name.');
      if (!ro) return (q('#nc-m').textContent = 'Pick the roast, or Not sure.');
      const mine = allRoasters().find(r => norm(r.name) === norm(rn)),
        known = !!mine,
        have = bag && mine && [...mine.coffees.keys()].find(c => norm(c) === norm(cn)),
        rk = ro === '?' ? '' : ro;
      if (have) return done({ coffee: have, roaster: mine.name, known: true });
      if (!known) {
        addGear('roaster', rn);
        suggest('roaster', rn);
      }
      addGear('coffee', cn, { roaster: rn, ...(rk ? { roast: rk } : {}) });
      suggest('coffee', cn, { roaster: rn, roast: rk || 'not sure' });
      track('coffee_added', { new_roaster: !known });
      toast('Coffee added. Thanks!');
      done({ coffee: cn, roaster: rn, roast: rk });
    };
  });
}
function allRoasters() {
  const m = new Map();
  const add = (n, cs, extra) => {
    n = String(n || '').trim();
    if (!n) return;
    const k = n.toLowerCase();
    if (!m.has(k)) m.set(k, { name: n, city: '', checked: '', co: '', own: 0, coffees: new Map() });
    const r = m.get(k);
    if (extra) {
      r.city = r.city || extra.city || '';
      r.checked = r.checked || extra.checked || '';
      r.co = r.co || extra.co || '';
      if (extra.own) r.own = 1;
    }
    (cs || []).forEach(c => {
      if (!c) return;
      const nm = Array.isArray(c) ? c[0] : typeof c === 'string' ? c : c.name,
        o = Array.isArray(c) ? c[1] : c.origin || '';
      if (nm && !r.coffees.has(String(nm))) r.coffees.set(String(nm), String(o || ''));
    });
  };
  ROASTERS.forEach(r => add(r.name, r.coffees, { ...r, co: r.co || 'NL' }));
  S.gear.filter(g => g.kind === 'roaster').forEach(g => add(g.name, [], { own: 1 }));
  S.gear.filter(g => g.kind === 'coffee').forEach(g => add(g.roaster || 'Other', [g.name], { own: 1 }));
  S.brews.forEach(b => b.roaster && add(b.roaster, [b.coffee], { own: 1 }));
  return [...m.values()].sort((a, b) => homeFirst(a) - homeFirst(b) || a.name.localeCompare(b.name));
}
const norm = s =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
/* searchable picker with "add new" at the end */
const IOS =
  /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/* glide: scroll the page smoothly (Erwin 22 Dec). A touch, or going to another page, stops it */
let GL = null,
  KBEND = 0; /* KBEND: where the visible page ended when the keyboard was last open */
const glStop = () => {
  if (!GL) return;
  cancelAnimationFrame(GL.f);
  const d = GL.done;
  GL = null;
  d && d();
};
function glide(to, done) {
  glStop();
  const from = app.scrollTop,
    h = location.hash,
    g = (GL = { to, done, f: 0 });
  if (reduced || Math.abs(to - from) < 2) {
    app.scrollTop = to;
    return glStop();
  }
  let t0 = 0;
  const step = t => {
    if (GL !== g) return;
    if (location.hash !== h) return glStop();
    t0 = t0 || t;
    const k = Math.min(1, (t - t0) / 320);
    app.scrollTop = from + (to - from) * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
    if (k < 1) g.f = requestAnimationFrame(step);
    else glStop();
  };
  g.f = requestAnimationFrame(step);
}
for (const e of ['touchstart', 'wheel']) $('#app').addEventListener(e, glStop, { passive: true });
/* fresh: tapping the field starts an empty search; leaving without a choice puts the old text back (Erwin, 24 Dec) */
let CBN = 0;
function combo(input, items, onPick, addWord, fresh, sel) {
  /* sel: tapping a filled field selects its text and shows the whole list, so typing starts a new search */
  const box = document.createElement('div');
  box.className = 'cbx';
  box.hidden = true;
  box.setAttribute('role', 'listbox');
  box.id = 'cbx' + ++CBN;
  input.after(box);
  input.setAttribute('aria-controls', box.id);
  input.setAttribute('aria-expanded', 'false');
  new MutationObserver(() => input.setAttribute('aria-expanded', String(!box.hidden))).observe(box, {
    attributes: true,
    attributeFilter: ['hidden']
  });
  const x = document.createElement('button');
  x.type = 'button';
  x.className = 'cx';
  x.setAttribute('aria-label', 'Clear');
  x.textContent = '×';
  input.after(x);
  const sx = () => {
    x.hidden = !input.value;
  };
  sx();
  input.addEventListener('input', sx);
  input.addEventListener('change', sx);
  x.addEventListener('mousedown', e => e.preventDefault());
  x.onclick = () => {
    if (fresh && document.activeElement === input) {
      input.value = '';
      sx();
      act = -1;
      open();
      return;
    }
    /* while searching, × only wipes what you typed */ input.value = was = '';
    sx();
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('change'));
    onPick('', false, null);
    if (!fresh) input.focus();
  };
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('autocomplete', 'off');
  input.setAttribute('autocorrect', 'off');
  input.setAttribute('spellcheck', 'false'); /* names of coffees and machines aren't real words (Erwin, 25 Dec) */
  let act = -1,
    list = [];
  function open() {
    const q = sel && input.value === was ? '' : norm(input.value.trim()),
      all = items(q);
    list = (q ? all.filter(i => i.hit || norm(i.v + ' ' + (i.sub || '') + ' ' + (i.g || '')).includes(q)) : all).slice(
      0,
      150
    );
    if (q.length > 2 && !list.length) {
      const T = all.map(i => norm(i.v + ' ' + (i.sub || '') + ' ' + (i.g || ''))),
        W = findWords(q, T);
      list = all.filter((i, k) => findIn(T[k], W)).slice(0, 150);
    }
    const exact = all.some(i => norm(i.v) === q);
    box.innerHTML =
      list
        .map(
          (i, k) =>
            (i.g && i.g !== (list[k - 1] || {}).g ? `<p class="cgh">${esc(i.g)}</p>` : '') +
            `<button type="button" role="option" data-k="${k}" class="${k === act ? 'act' : ''}${i.g ? ' cgi' : ''}"><b>${esc(i.v)}</b>${i.sub ? `<span>${esc(i.sub)}</span>` : ''}</button>`
        )
        .join('') +
      (q && !exact
        ? `<button type="button" data-add="1" class="add">+ Add “${esc(input.value.trim())}” as a new ${esc(addWord)}</button>`
        : '') +
      (q
        ? ''
        : `<p class="none">${!list.length ? 'Nothing listed yet. Type a name to add it.' : all.length > list.length ? 'Type to see more, or to add your own.' : 'Not in the list? Type its name to add it.'}</p>`);
    box.hidden = false;
    fit();
    box.querySelector('.act')?.scrollIntoView({ block: 'nearest' });
  }
  /* Erwin 22 Dec: on a phone the field glides up just far enough to show about five rows above the keyboard, and stays put if there is room.
     The visible part of the page (visualViewport) already ends above the iPhone's ✓ bar (seen on Erwin's phone), so no extra room for that.
     Measured again a few times, because iPhones move the page themselves while the keyboard opens. */
  const ROWS = 400,
    vv = window.visualViewport,
    TOUCH = IOS || matchMedia('(pointer:coarse)').matches;
  let was = '',
    ts = [];
  const kbOpen = () => vv && document.documentElement.clientHeight - vv.height * vv.scale >= 120;
  const room = end =>
    end -
    8 -
    input.getBoundingClientRect().bottom -
    4 +
    (GL ? GL.to - app.scrollTop : 0); /* where the field ends up, also while it still glides */
  function lift() {
    if (!TOUCH || !app.contains(input) || box.hidden) return;
    if (kbOpen()) KBEND = vv.offsetTop + vv.height;
    const end = kbOpen()
      ? KBEND
      : KBEND || document.documentElement.clientHeight * 0.55; /* not open yet: last time's size, or a guess */
    const left = GL ? GL.to - app.scrollTop : 0,
      top = input.getBoundingClientRect().top - left - app.getBoundingClientRect().top - 34,
      up = Math.min(Math.min(ROWS, box.scrollHeight + 4) - room(end), top);
    if (up <= 2) return;
    const y = app.scrollTop,
      to = y + left + up,
      bs = box.scrollTop;
    box.style.display = 'none';
    /* the open list must not count as page length */ for (let n = 0; n < 30; n++) {
      /* more rounds on a short page: empty space fills up first */ const lack =
        to - (app.scrollHeight - app.clientHeight);
      if (lack <= 0) break;
      app.style.paddingBottom = parseFloat(getComputedStyle(app).paddingBottom) + lack + (n ? 40 : 0) + 'px';
    }
    box.style.display = '';
    box.scrollTop = bs;
    app.scrollTop = y;
    glide(to, fit);
  }
  function unfit() {
    vv?.removeEventListener('resize', settle);
    vv?.removeEventListener('scroll', fit);
    app.removeEventListener('scroll', fit);
    ts.forEach(clearTimeout);
    ts = [];
  }
  function fit() {
    if (!box.isConnected) {
      unfit();
      if (!GL) app.style.paddingBottom = '';
      return;
    }
    if (box.hidden) return;
    box.style.maxHeight = '';
    if (!kbOpen()) return;
    const max = parseFloat(getComputedStyle(box).maxHeight) || 300,
      st = box.scrollTop;
    box.style.maxHeight = Math.max(96, Math.min(max, room(vv.offsetTop + vv.height))) + 'px';
    box.scrollTop = st;
  }
  function settle() {
    if (!box.isConnected) return fit();
    if (document.activeElement !== input || box.hidden) return;
    if (TOUCH && app.contains(input) && (window.scrollY > 0 || vv?.offsetTop > 0)) window.scrollTo(0, 0);
    lift();
    fit();
  }
  /* the room added under the page goes away again, gliding back down if needed */
  const calm = () => {
    const pad = app.style.paddingBottom;
    if (!pad) return;
    const now = parseFloat(pad);
    app.style.paddingBottom = '';
    const max = app.scrollHeight - app.clientHeight;
    app.style.paddingBottom = now + 'px';
    if (app.scrollTop <= max + 1) app.style.paddingBottom = '';
    else
      glide(max, () => {
        app.style.paddingBottom = '';
      });
  };
  input.addEventListener('focus', () => {
    was = input.value;
    if (sel && was)
      setTimeout(() => {
        if (document.activeElement === input && input.value === was) input.setSelectionRange(0, was.length);
      }, 0);
    if (fresh) {
      input.value = '';
      sx();
    }
    unfit();
    vv?.addEventListener('resize', settle);
    vv?.addEventListener('scroll', fit);
    app.addEventListener('scroll', fit, { passive: true });
    ts = [0, 120, 350, 700, 1100].map(t => setTimeout(settle, t));
  });
  input.addEventListener('blur', () => {
    unfit();
    setTimeout(() => {
      const a = document.activeElement;
      if (!app.contains(a) || !a.matches('[role=combobox]')) calm();
    }, 150);
  });
  /* Erwin 22 Dec: a tap outside cancels what you typed and only closes the list. Scrolling the page doesn't. */
  const outside = e => {
    if (!box.isConnected) watch(false);
    return (
      !box.hidden && box.isConnected && !input.contains(e.target) && !box.contains(e.target) && !x.contains(e.target)
    );
  };
  const cancel = () => {
    input.value = was;
    sx();
    box.hidden = true;
    act = -1;
    input.blur();
  };
  let tp = null;
  const OUT = {
    touchstart: e => {
      const t = e.touches[0];
      tp = e.touches.length === 1 && outside(e) ? [t.clientX, t.clientY] : null;
    },
    touchend: e => {
      const t = e.changedTouches[0];
      if (tp && outside(e) && Math.hypot(t.clientX - tp[0], t.clientY - tp[1]) < 10) {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
        cancel();
      }
      tp = null;
    },
    mousedown: e => {
      if (!outside(e)) return;
      e.preventDefault();
      e.stopPropagation();
      cancel();
      const no = c => {
        c.preventDefault();
        c.stopPropagation();
      };
      document.addEventListener('click', no, { capture: true, once: true });
      document.addEventListener(
        'mouseup',
        () => setTimeout(() => document.removeEventListener('click', no, true), 50),
        { once: true, capture: true }
      );
    }
  };
  const watch = on => {
    for (const k in OUT)
      document[on ? 'addEventListener' : 'removeEventListener'](k, OUT[k], { capture: true, passive: false });
  };
  input.addEventListener('focus', () => watch(true));
  input.addEventListener('blur', () =>
    setTimeout(() => {
      if (document.activeElement !== input) watch(false);
    }, 200)
  );
  input.addEventListener('focus', () => {
    act = -1;
    open();
  });
  input.addEventListener('input', () => {
    act = -1;
    open();
  });
  input.addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'ArrowDown') {
      act = Math.min(list.length - 1, act + 1);
      open();
      e.preventDefault();
    } else if (e.key === 'ArrowUp') {
      act = Math.max(0, act - 1);
      open();
      e.preventDefault();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (act >= 0) pick(list[act].v, false, list[act]);
      else if (sel && input.value === was) {
        box.hidden = true;
        input.blur();
      } else if (input.value.trim()) pick(input.value.trim(), !list.some(i => norm(i.v) === norm(input.value.trim())));
    } else if (e.key === 'Escape') {
      box.hidden = true;
    }
  });
  box.addEventListener('mousedown', e => e.preventDefault());
  box.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.add) pick(input.value.trim(), true);
    else pick(list[+b.dataset.k].v, false, list[+b.dataset.k]);
  });
  input.addEventListener('blur', () =>
    setTimeout(() => {
      box.hidden = true;
      if (fresh && document.activeElement !== input) {
        input.value = was;
        sx();
      }
    }, 150)
  );
  function pick(v, isNew, item) {
    input.value = was = v;
    x.hidden = !v;
    box.hidden = true;
    act = -1;
    onPick(v, isNew, item);
    input.dispatchEvent(new Event('change'));
  }
}
function allGrinders() {
  const list = GRINDERS.slice();
  S.gear
    .filter(g => g.kind === 'grinder')
    .forEach(g => {
      if (!list.some(x => x.name.toLowerCase() === String(g.name).toLowerCase()))
        list.push({
          id: g.id,
          name: g.name,
          custom: true,
          scale: g.scale || { t: 'free' },
          unit: g.unit || '',
          step: +g.step || 1,
          how: g.how || 'Your own grinder.',
          ...(g.built ? { built: 1, espOk: 1, kind: 'Built-in' } : {})
        });
    });
  S.brews.forEach(b => {
    if (b.grinder && !list.some(x => x.name.toLowerCase() === String(b.grinder).toLowerCase()))
      list.push({
        id: 'u-' + b.grinder,
        name: b.grinder,
        custom: true,
        scale: { t: 'free' },
        step: 1,
        how: 'Your own grinder.'
      });
  });
  return list;
}
const grinderBy = name => allGrinders().find(g => g.name.toLowerCase() === String(name || '').toLowerCase());
const SC = new Map();
function scaleOf(g) {
  const k = JSON.stringify(g.scale || { t: 'free' }) + (g.unit || '');
  if (SC.has(k)) return SC.get(k);
  const sp = g.scale || { t: 'free' };
  let pos = [];
  if (sp.t === 'clicks' || sp.t === 'num') {
    const lo = sp.min || 0,
      hi = sp.max;
    const every = hi - lo > 50 ? 5 : 1;
    for (let i = lo; i <= hi; i++) pos.push({ m: i % every === 0 ? String(i) : '', l: String(i) });
  }
  if (sp.t === 'rnt') {
    const per = sp.nums * sp.ticks,
      n = per * sp.rot + (sp.rot > 1 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / per),
        nu = Math.floor(i / sp.ticks) % sp.nums,
        t = i % sp.ticks;
      pos.push({ m: t === 0 ? String(nu) : '', l: sp.rot > 1 ? `${r}.${nu}.${t}` : `${nu}.${t}` });
    }
  }
  if (sp.t === 'zones')
    for (let i = 1; i <= sp.n; i++) {
      const z = sp.zones.find(z => i >= z.from && i <= z.to);
      pos.push({ m: '•', l: String(i), z: z ? z.name : '' });
    }
  if (sp.t === 'marks') pos = sp.marks.map(x => (typeof x === 'string' ? { m: x === '.' ? '•' : x, l: x } : x));
  const unit = g.unit || (sp.t === 'clicks' ? 'clicks' : '');
  const find = l => {
    l = String(l ?? '').trim();
    if (!l) return -1;
    let i = pos.findIndex(p => p.l === l);
    if (i < 0 && (sp.t === 'num' || sp.t === 'clicks')) {
      const v = Math.round(parseFloat(l));
      i = pos.findIndex(p => +p.l === v);
    }
    if (i < 0 && sp.t === 'rnt') {
      const v = l.split('.').map(Number);
      i = pos.findIndex(p => p.l.split('.').map(Number).join('.') === v.join('.'));
    }
    return i;
  };
  const say = i =>
    i < 0 || !pos[i]
      ? ''
      : (sp.t === 'zones' ? 'dot ' : '') +
        pos[i].l +
        (unit ? ' ' + (unit === 'clicks' && pos[i].l === '1' ? 'click' : unit) : '') +
        (pos[i].z ? ' (' + pos[i].z.toLowerCase() + ')' : '');
  const word = sp.t === 'zones' ? 'Dots' : sp.t === 'clicks' ? 'Clicks' : 'Dial';
  const range = (a, b) => (a < 0 || b < 0 || !pos[a] || !pos[b] ? '' : `${word} ${pos[a].l} to ${pos[b].l}`);
  const o = { pos, find, say, range, unit, flip: !!sp.flip, zones: sp.zones || null };
  SC.set(k, o);
  return o;
}
function startText(g, method) {
  const r = gRange(g, method);
  if (!r) return '';
  const sc = scaleOf(g);
  return sc.range(sc.find(r[0]), sc.find(r[1]));
}
function grinderOptions(sel, withAdd, method) {
  const pg = myGrinders().map(norm),
    all0 = allGrinders().filter(
      g => !g.built || method === 'espresso' || (!method && norm(g.name) === norm(sel || ''))
    ),
    own = all0.filter(g => pg.includes(norm(g.name))),
    all = all0.filter(g => !pg.includes(norm(g.name))),
    top = all.filter(g => g.top),
    mine = all.filter(g => g.custom),
    rest = all.filter(g => !g.top && !g.custom);
  const o = g =>
    `<option value="${esc(g.name)}"${g.name.toLowerCase() === String(sel || '').toLowerCase() ? ' selected' : ''}>${esc(g.name)}</option>`;
  return `<option value="">Choose your grinder</option>${own.length ? `<optgroup label="My grinders">${own.map(o).join('')}</optgroup>` : ''}<optgroup label="Popular with coffee lovers">${top.map(o).join('')}</optgroup>${mine.length ? `<optgroup label="Grinders you added">${mine.map(o).join('')}</optgroup>` : ''}<optgroup label="More grinders">${rest.map(o).join('')}</optgroup>${withAdd ? '<option value="__add">+ Add your own grinder…</option>' : ''}`;
}
/* the dial: a ring you scroll under a fixed pointer; the reading follows as it turns */
function gauge(box, g, method, label, onch, gk = method) {
  const sc = g ? scaleOf(g) : null;
  if (!sc || !sc.pos.length || (g.words && /[a-z]{2}/i.test(label || ''))) {
    /* words: saved before this grinder had a dial (0.41.0). Keep them */
    box.innerHTML = `<input id="f-grind" class="gfree" value="${esc(label || '')}" placeholder="${g && g.scale?.t === 'free' && g.top ? 'Grind setting, e.g. 2 marks past the logo' : 'Grind setting'}" aria-label="Grind setting">${g?.how ? `<p class="hint">${esc(g.how)}</p>` : ''}`;
    box.querySelector('#f-grind').oninput = e => onch(e.target.value.trim(), null);
    return;
  }
  let cur = sc.find(label);
  const st0 = gRange(g, gk);
  const rng = st0 ? st0.map(x => sc.find(x)) : null;
  const order = sc.pos.map((p, i) => i);
  if (sc.flip) order.reverse();
  const fin = `<button type="button" class="btn alt sm" data-d="-1" aria-label="Finer">${sc.flip ? 'Finer ›' : '‹ Finer'}</button>`,
    coa = `<button type="button" class="btn alt sm" data-d="1" aria-label="Coarser">${sc.flip ? '‹ Coarser' : 'Coarser ›'}</button>`;
  const zt = sc.zones ? 'zoned' : '';
  box.innerHTML = `<div class="gread">${sc.flip ? coa : fin}<div class="gnum"><b id="gv" aria-live="polite"></b><span id="gz"></span></div>${sc.flip ? fin : coa}</div>
   <div class="dialw ${zt}"><div class="strip" id="gs" tabindex="0" role="slider" aria-label="Grind setting" aria-valuemin="0" aria-valuemax="${sc.pos.length - 1}"><div class="track"><i class="sp"></i>${order
     .map(i => {
       const p = sc.pos[i];
       return `<span class="pm${p.m === '' ? ' tick' : p.m === '•' ? ' dot' : ''}" data-i="${i}"><span>${p.m === '' ? '' : esc(p.m)}</span></span>`;
     })
     .join(
       ''
     )}<i class="sp"></i>${sc.zones ? sc.zones.map(z => `<em class="zn" data-f="${z.from - 1}" data-t="${z.to - 1}">${esc(z.name)}</em>`).join('') : ''}</div></div><div class="ptr" aria-hidden="true"></div></div>
   <details class="hint"><summary>${rng && rng[0] >= 0 ? `<span class="sw"></span> ${rng[0] === rng[1] ? 'Suggested: ' + esc(sc.say(rng[0])) : `${esc(METHODS[method]?.name || method)} start: ${esc(sc.range(rng[0], rng[1]))}`}` : 'About this dial'}</summary>${esc(g.how || '')}${
     rng && rng[0] >= 0
       ? ` The start range is a starting point${
           g.src
             ? `, based on ${g.src
                 .map(k => GSRC[k])
                 .filter(Boolean)
                 .map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>`)
                 .join(', ')}`
             : ''
         }. Taste decides.`
       : ''
   }</details>`;
  const strip = box.querySelector('#gs'),
    cells = [...strip.querySelectorAll('.pm')],
    byI = new Map(cells.map(c => [+c.dataset.i, c]));
  function layout() {
    const sp = Math.max(0, strip.clientWidth / 2 - (cells[0]?.offsetWidth || 32) / 2);
    strip.querySelectorAll('.sp').forEach(e => (e.style.width = sp + 'px'));
    strip.querySelectorAll('.zn').forEach(z => {
      const a = byI.get(+z.dataset.f),
        b = byI.get(+z.dataset.t);
      if (!a || !b) return;
      const l = Math.min(a.offsetLeft, b.offsetLeft),
        r = Math.max(a.offsetLeft, b.offsetLeft) + b.offsetWidth;
      z.style.left = l + 'px';
      z.style.width = r - l + 'px';
    });
  }
  function paint() {
    if (!box.contains(strip)) return;
    const p = sc.pos[cur];
    box.querySelector('#gv').textContent = p ? p.l : '–';
    strip.setAttribute('aria-valuenow', Math.max(0, cur));
    strip.setAttribute('aria-valuetext', p ? sc.say(cur) : 'Not set');
    box.querySelector('#gz').textContent = p
      ? [sc.zones ? 'dot' : '', sc.unit, p.z ? p.z.toLowerCase() + ' zone' : ''].filter(Boolean).join(' · ')
      : '';
    cells.forEach(c => {
      const i = +c.dataset.i;
      c.classList.toggle('on', i === cur);
      c.classList.toggle('in', !!rng && rng[0] >= 0 && i >= Math.min(...rng) && i <= Math.max(...rng));
    });
  }
  const center = (i, smooth) => {
    const el = byI.get(i);
    if (!el) return;
    strip.scrollTo({
      left: el.offsetLeft + el.offsetWidth / 2 - strip.clientWidth / 2,
      behavior: smooth && !reduced ? 'smooth' : 'auto'
    });
  };
  let raf = 0;
  strip.addEventListener(
    'scroll',
    () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!strip.clientWidth) return;
        /* you left the page while it was still turning: it would write 0 on the next page */ const mid =
          strip.scrollLeft + strip.clientWidth / 2;
        let best = cur,
          bd = 1e9;
        for (const c of cells) {
          const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
          if (d < bd) {
            bd = d;
            best = +c.dataset.i;
          }
        }
        if (best !== cur) {
          cur = best;
          paint();
          onch(sc.pos[cur].l, cur);
        }
      });
    },
    { passive: true }
  );
  strip.onclick = e => {
    const c = e.target.closest('.pm');
    if (c) center(+c.dataset.i, true);
  };
  const nudge = d => {
    const base = cur >= 0 ? cur : 0;
    center(clamp(base + d, 0, sc.pos.length - 1), true);
  };
  box.querySelectorAll('.gread button').forEach(b => (b.onclick = () => nudge(+b.dataset.d)));
  strip.onkeydown = e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      nudge((e.key === 'ArrowRight' ? 1 : -1) * (sc.flip ? -1 : 1));
    }
  };
  const start = cur >= 0 ? cur : rng && rng[0] >= 0 ? Math.round((rng[0] + rng[1]) / 2) : Math.floor(sc.pos.length / 2);
  if (cur < 0) {
    cur = start;
    onch(sc.pos[cur].l, cur);
  }
  paint();
  requestAnimationFrame(() => {
    layout();
    center(cur, false);
  });
  const ro = new ResizeObserver(() => {
    if (!box.contains(strip)) {
      ro.disconnect();
      return;
    }
    layout();
    center(cur, false);
  });
  ro.observe(strip);
}
/* iOS-style scroll wheel: swipe up and down, the middle row is the value */
function wheel(box, vals, cur, fmt, onch, mark) {
  let i = vals.reduce((bi, v, k) => (Math.abs(v - cur) < Math.abs(vals[bi] - cur) ? k : bi), 0);
  box.innerHTML = `<div class="wl" tabindex="0" role="spinbutton" aria-label="${esc(box.closest('.num')?.querySelector('.lb')?.textContent || 'Time')}" aria-valuemin="${vals[0]}" aria-valuemax="${vals.at(-1)}" aria-valuenow="${vals[i]}" aria-valuetext="${esc(fmt(vals[i]))}"><div class="wsp"></div>${vals
    .map((v, k) => {
      const c = mark ? mark(v) : '';
      return `<div class="wi${c ? ' ' + c : ''}" data-k="${k}">${esc(fmt(v))}</div>`;
    })
    .join('')}<div class="wsp"></div></div><div class="wsel" aria-hidden="true"></div>`;
  const l = box.querySelector('.wl'),
    H = () =>
      l.querySelector('.wi')?.offsetHeight ||
      36; /* read each time: rows are taller on an iPad, and split screen changes them */
  const paint = () => {
    l.setAttribute('aria-valuenow', vals[i]);
    l.setAttribute('aria-valuetext', fmt(vals[i]));
    l.querySelectorAll('.wi.on').forEach(e => e.classList.remove('on'));
    l.querySelector(`[data-k="${i}"]`)?.classList.add('on');
  };
  const go = (k, sm) => l.scrollTo({ top: k * H(), behavior: sm && !reduced ? 'smooth' : 'auto' });
  let raf = 0;
  l.addEventListener(
    'scroll',
    () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!l.clientHeight) return;
        /* hidden: scrollTop reads 0 and would set the lowest value */ const k = clamp(
          Math.round(l.scrollTop / H()),
          0,
          vals.length - 1
        );
        if (k !== i) {
          i = k;
          paint();
          onch(vals[i]);
        }
      });
    },
    { passive: true }
  );
  l.onclick = e => {
    const it = e.target.closest('.wi');
    if (it) go(+it.dataset.k, true);
  };
  l.onkeydown = e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      go(clamp(i + (e.key === 'ArrowDown' ? 1 : -1), 0, vals.length - 1), true);
    }
  };
  paint();
  const ro = new ResizeObserver(() => {
    if (!box.contains(l)) {
      ro.disconnect();
      return;
    }
    if (l.clientHeight) go(i, false);
  });
  ro.observe(l);
  requestAnimationFrame(() => go(i, false));
  return {
    set(v) {
      const k = vals.reduce((bi, x, j) => (Math.abs(x - v) < Math.abs(vals[bi] - v) ? j : bi), 0);
      if (k === i) return;
      i = k;
      paint();
      go(k, false);
    }
  };
}
