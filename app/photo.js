// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Add a coffee from a photo of the bag: a test for the owners and a few testers (sql/photo-v1.sql, supabase/functions/read-coffee-bag)

/* may this account try it? Asked once per visit, and remembered so the button doesn't jump in next time. The server checks again with every photo */
let PHOTO = null,
  PHOTOU = ''; /* whose answer that is */
const photoOn = () => {
  if (!SESS) return Promise.resolve(false);
  if (PHOTOU !== SESS.uid) PHOTO = null;
  PHOTOU = SESS.uid;
  return (PHOTO ||= sbFetch('/rest/v1/rpc/photo_allowed', { method: 'POST', body: '{}' }).then(
    a => {
      try {
        a === true ? localStorage.setItem('ss.photo', SESS?.uid || '') : localStorage.removeItem('ss.photo');
      } catch (e) {}
      return a === true;
    },
    () => ((PHOTO = null), photoWas())
  ));
};
const photoWas = () => {
  try {
    return !!SESS?.uid && localStorage.getItem('ss.photo') === SESS.uid;
  } catch (e) {
    return false;
  }
};
/* asked as soon as someone is signed in, so My coffees is always in the menu (Erwin, 2 Jan 2027) */
const askPhoto = () => {
  const was = photoWas();
  photoOn().then(a => a && !was && location.hash === '#my-brews' && renderMy());
};
/* phones make photos of 12 megapixels or more: small enough to send quickly, big enough for small print */
async function shrink(file) {
  const u = URL.createObjectURL(file);
  try {
    const i = new Image();
    i.src = u;
    await i.decode();
    const k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)),
      c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(i.naturalWidth * k));
    c.height = Math.max(1, Math.round(i.naturalHeight * k));
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; /* a see-through picture would turn black */
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(i, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.85).split(',')[1];
  } finally {
    URL.revokeObjectURL(u);
  }
}
/* names on a bag differ a bit from our lists: "FRIEDHATS COFFEE ROASTERS" is Friedhats */
const bare = s => {
  const w = norm(s).match(/[\p{L}\p{N}]+/gu) || [],
    k = w.filter(
      x =>
        !/^(the|de|het|coffee|coffees|koffie|kaffee|cafe|roaster|roasters|roastery|roasting|rosterei|kafferosterei|kaffeerosterei|branderij|koffiebranderij|specialty|co|company|bv|gmbh)$/.test(
          x
        )
    );
  return (k.length ? k : w).join(' ');
};
/* what we already know about the coffee on the bag: our roaster, exactly this coffee, or up to 3 that look like it */
function matchBag(r) {
  const b = bare(r.roaster),
    ro = b && allRoasters().find(x => bare(x.name) === b);
  if (!ro) return { roaster: r.roaster, near: [] };
  const names = [...ro.coffees.keys()],
    c = bare(r.coffee),
    /* a country or "washed" says nothing: two coffees from Colombia are not the same coffee */
    plain = new Set(
      bare(
        [...ro.coffees.values(), r.origin, r.process, 'washed natural honey blend decaf filter espresso'].join(' ')
      ).split(' ')
    ),
    words = n =>
      bare(n)
        .split(' ')
        .filter(w => w.length > 2 && !plain.has(w)),
    T = new Set(words(c)),
    score = n => {
      const w = words(n);
      return w.filter(x => T.has(x)).length / Math.max(1, Math.min(w.length, T.size));
    };
  return {
    roaster: ro.name,
    exact: c && names.find(n => bare(n) === c),
    near: names
      .map(n => [n, score(n)])
      .filter(x => x[1] >= 0.5)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(x => x[0])
  };
}
/* 1 or 2 photos of one bag > what is on it. Throws an error with a message to show */
async function readBag(images) {
  let r;
  try {
    r = await sbFetch('/functions/v1/read-coffee-bag', { method: 'POST', body: JSON.stringify({ images }) });
  } catch (e) {
    track('photo_read', { ok: false, n: images.length });
    throw new Error(e.status ? e.message : 'No connection. Please try again.');
  }
  const ok = r.is_coffee && !!(r.coffee || r.roaster);
  track('photo_read', { ok, n: images.length });
  if (!ok) throw new Error('We couldn’t find a coffee in this photo. Try again with the front of the bag.');
  const m = matchBag(r);
  return { ...r, coffee: m.exact || r.coffee, roaster: m.roaster, near: m.exact ? [] : m.near };
}
/* ---------- from bag to brew (Erwin, 2 Jan 2027: "way C"): the photo, the answers dropping in, the roast date if it's missing, then the recipe ---------- */
const CAM_SVG =
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/></svg>',
  CUP_SVG =
    '<svg viewBox="0 0 190 140" width="210" aria-hidden="true"><defs><clipPath id="bgc"><path d="M20 14h120v60a50 50 0 0 1-50 50h-20a50 50 0 0 1-50-50z"/></clipPath></defs><path d="M138 32h10a24 24 0 0 1 0 48h-12" fill="none" stroke="#fff" stroke-width="13"/><path d="M20 14h120v60a50 50 0 0 1-50 50h-20a50 50 0 0 1-50-50z" fill="#fff"/><g clip-path="url(#bgc)"><path class="bgl" d="M-40 8q20-9 40 0t40 0 40 0 40 0 40 0 40 0V150H-40z" fill="#c5540f"/></g></svg>';
/* a button that opens the camera or the photos. got(file) */
const photoHTML = (t, c = 'btn alt') =>
  `<button type="button" class="${c}">${CAM_SVG}<span>${t}</span></button><input type="file" accept="image/*" hidden aria-label="${t}">`;
function photoPick(d, got) {
  const f = d.querySelector('input');
  d.querySelector('button').onclick = () => f.click();
  f.onchange = () => {
    const file = f.files[0];
    f.value = ''; /* the same photo can be chosen again */
    if (file) got(file);
  };
}
/* o.use(coffee): fills in the page we came from. o.recipe(): { m, facts, hot, go } of that page, if it has a recipe. Without o: started from My coffees */
function bagFlow(file, o = {}) {
  const m = document.createElement('div');
  m.className = 'bgf';
  m.setAttribute('role', 'dialog');
  m.setAttribute('aria-modal', 'true');
  m.setAttribute('aria-label', 'Coffee from a photo');
  document.body.append(m);
  const q = x => m.querySelector(x),
    still = matchMedia('(prefers-reduced-motion: reduce)').matches,
    images = [];
  let bag = null,
    saved = null,
    edited = false,
    added = [],
    noNear = false,
    noDate = false,
    timer = 0;
  const said = what =>
    bag?.id &&
    sbFetch('/rest/v1/rpc/photo_saved', {
      method: 'POST',
      body: JSON.stringify({ read_id: bag.id, what })
    }).catch(() => {});
  const shut = () => {
    clearTimeout(timer);
    removeEventListener('hashchange', shut);
    removeEventListener('keydown', esc1);
    m.remove();
    if (!saved) said({ cancelled: true });
  };
  const esc1 = e => e.key === 'Escape' && !document.querySelector('.modal') && shut();
  addEventListener('hashchange', shut);
  addEventListener('keydown', esc1);
  const show = (c, h) => {
    m.className = 'bgf ' + c;
    m.innerHTML = `<button type="button" class="bgx" aria-label="Close"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.6"/></svg></button>${h}`;
    m.scrollTop = 0;
    q('.bgx').onclick = shut;
    const t = q('h1');
    t.tabIndex = -1;
    t.focus({ preventScroll: true });
  };
  const foot = h => `<div class="bbar"><div>${h}</div></div>`,
    src = i => 'data:image/jpeg;base64,' + i;

  /* 1. the cup fills while we read */
  async function read(file) {
    const back = images.length;
    show(
      'grn',
      `<div class="bgm">${CUP_SVG}<h1 role="status">${back ? 'Looking at the other side…' : 'Reading the small print…'}</h1><div class="bgp"></div></div>`
    );
    try {
      const im = await shrink(file).catch(() => {
        throw new Error('This photo can’t be used.');
      });
      if (!m.isConnected) return;
      q('.bgp').innerHTML = `<img src="${src(im)}" alt="">`;
      const x = await readBag([...images, im]);
      if (!m.isConnected) return;
      images.push(im);
      const now = {
        ...x,
        roast: ROAST[x.roast] ? x.roast : '',
        roasted: okDate(x.roast_date)
      };
      const old = bag;
      /* the 2nd photo adds what was missing, and never changes what they corrected */
      bag = old
        ? {
            ...now,
            ...Object.fromEntries(
              ['coffee', 'roaster', 'roast', 'origin', 'process', 'notes', 'colour', 'label', 'stripe', 'roasted'].map(
                k => [k, old[k] || now[k]]
              )
            ),
            near: edited || noNear ? [] : old.near
          }
        : now;
      if (old) noDate = true;
      answers(old);
    } catch (e) {
      if (!m.isConnected) return;
      show(
        'grn',
        `<div class="bgm"><h1 role="alert">${esc(e.message)}</h1></div>${foot(`<button type="button" class="bbk" id="bg-no">${back ? 'Skip' : 'Close'}</button><span class="bba" id="bg-ag">${photoHTML('Try another photo', 'btn')}</span>`)}`
      );
      q('#bg-no').onclick = () => (back ? ((noDate = true), answers(bag)) : shut());
      photoPick(q('#bg-ag'), read);
    }
  }

  /* 2. the answers drop in one by one; only what is new since the last photo is orange */
  function answers(old) {
    const rows = [
      ['Roaster', bag.roaster, 'roaster'],
      ['Coffee', bag.coffee, 'coffee'],
      ['From', [bag.origin, bag.process && low1(bag.process)].filter(Boolean).join(', '), 'origin'],
      ['Roast', ROAST[bag.roast]?.n, 'roast'],
      ['Roasted', bag.roasted && longDate(bag.roasted), 'roasted']
    ];
    let n = 0;
    const isNew = k => bag[k] && (!old || old[k] !== bag[k]);
    show(
      'ans',
      `<div class="bgh${images.length > 1 ? ' two' : ''}">${images.map(i => `<img src="${src(i)}" alt="Your photo">`).join('')}</div><div class="wrap bgb"><h1 role="status">${old ? 'One moment…' : 'Nice, what’s this?'}</h1><dl class="bgr">${rows
        .map(
          ([l, v, k]) =>
            `<div><dt>${l}</dt><dd>${v ? `<b${isNew(k) ? ` class="in" style="animation-delay:${n++ * 350}ms"` : ''}>${esc(v)}</b>` : `<button type="button" class="lnk" data-add="${k}" aria-label="Add: ${l}">+ Add</button>`}</dd></div>`
        )
        .join('')}</dl><div id="bg-n"></div></div>`
    );
    m.querySelectorAll('[data-add]').forEach(b => (b.onclick = () => add(b.dataset.add, b.parentElement)));
    timer = setTimeout(next, still || !n ? 0 : n * 350 + 350);
  }

  /* what the photo didn't show, filled in right there in its row (Erwin, 2 Jan 2027). "Filter roast" on a bag is a light roast, see the instructions of read-coffee-bag */
  function add(k, d) {
    const put = (v, t) => {
      if (!v) return;
      bag[k] = v;
      added.push(k);
      d.innerHTML = `<b class="in">${esc(t || v)}</b>`;
      clearTimeout(timer);
      next();
    };
    if (k === 'roast') {
      const R = [
        ['light', 'Light'],
        ['medium', 'Medium'],
        ['dark', 'Dark'],
        ['light', 'Filter'],
        ['omni', 'Omni'],
        ['espresso', 'Espresso']
      ];
      d.innerHTML = `<div class="seg">${R.map(x => `<button type="button">${x[1]}</button>`).join('')}</div>`;
      d.querySelectorAll('button').forEach((b, i) => (b.onclick = () => put(...R[i])));
      return d.querySelector('button').focus({ preventScroll: true });
    }
    const date = k === 'roasted',
      name = { origin: 'Country', roaster: 'Roaster', coffee: 'Name of the coffee', roasted: 'Roast date' }[k];
    d.innerHTML = `<form class="bgad"><input ${date ? `type="date" max="${isoDay(Date.now())}"` : `autocomplete="off" maxlength="80" placeholder="${name}"`} aria-label="${name}"><button class="btn alt sm">OK</button></form>`;
    const i = d.querySelector('input');
    i.focus();
    d.firstChild.onsubmit = e => {
      e.preventDefault();
      const v = i.value.trim();
      date ? put(okDate(v), okDate(v) && longDate(v)) : put(v);
    };
  }

  /* 3. one question at a time, and only if we need it */
  function next() {
    if (!m.isConnected) return;
    const d = q('#bg-n'),
      h = (t, x, f) => {
        q('h1').textContent = t;
        d.innerHTML = x + '<button type="button" class="lnk" id="bg-ed">Something wrong? Change it</button>';
        m.querySelector(':scope > .bbar')?.remove();
        if (f) m.insertAdjacentHTML('beforeend', foot(f));
        q('#bg-ed').onclick = change;
        d.scrollIntoView({ block: 'end', behavior: still ? 'auto' : 'smooth' });
      };
    if (!bag.coffee || !bag.roaster) {
      h(
        'Almost there',
        `<div class="bga"><h2>${bag.coffee ? 'Who roasted it?' : 'What is it called?'}</h2><p>We couldn’t read that.</p><button type="button" class="btn" id="bg-fi">Fill it in</button></div>`
      );
      q('#bg-ed').hidden = true;
      q('#bg-fi').onclick = () => q(`[data-add=${bag.coffee ? 'roaster' : 'coffee'}]`)?.click();
    } else if (bag.near?.length && !noNear) {
      h(
        'Is it one of these?',
        `<div class="bga"><p>We already know these from ${esc(bag.roaster)}.</p>${bag.near.map(x => `<button type="button" class="btn alt" data-near>${esc(x)}</button>`).join('')}<button type="button" class="btn alt" id="bg-new">No, it’s ${esc(bag.coffee)}</button></div>`
      );
      d.querySelectorAll('[data-near]').forEach(
        (b, i) =>
          (b.onclick = () => {
            const was = { ...bag };
            bag.coffee = bag.near[i];
            noNear = true;
            answers(was);
          })
      );
      q('#bg-new').onclick = () => ((noNear = true), next());
    } else if (!bag.roasted && !noDate) {
      h(
        'One thing left',
        `<div class="bga"><h2>When was it roasted?</h2><p>Often on the back or the bottom.</p><div id="bg-ba">${photoHTML('Photo of the other side', 'btn')}</div><button type="button" class="btn alt" id="bg-sk">Skip</button></div>`
      );
      photoPick(q('#bg-ba'), read);
      q('#bg-sk').onclick = () => ((noDate = true), next());
    } else {
      h(
        bag.roasted && bag.roast && bag.origin ? 'Got it all' : 'Got it',
        freshBox(bag),
        o.use && !o.recipe
          ? '<span class="bba"><button type="button" class="btn" id="bg-go">Use this coffee ›</button></span>'
          : '<button type="button" class="bbk" id="bg-sh">Keep it for later</button><span class="bba"><button type="button" class="btn" id="bg-go">See my recipe ›</button></span>'
      );
      q('#bg-go').onclick = () => go(true);
      if (q('#bg-sh')) q('#bg-sh').onclick = () => go(false);
    }
  }
  async function change() {
    const nc = await newCoffee(bag.coffee, bag.roaster, bag);
    if (!nc || !m.isConnected) return;
    const was = { ...bag };
    Object.assign(bag, nc, { near: [] });
    edited = noNear = true;
    answers(was);
  }

  /* 4. on the shelf, and on to the recipe */
  function go(brew) {
    const nc = saveCoffee(bag.coffee, bag.roaster, bag.roast),
      b = addBag({ ...bag, coffee: nc.coffee, roaster: nc.roaster });
    saved = b;
    said({
      coffee: nc.coffee,
      roaster: nc.roaster,
      roast: bag.roast,
      roasted: bag.roasted,
      edited,
      added,
      known: !!nc.known
    });
    if (!brew) {
      shut();
      NEWBAG = b.id;
      return location.hash === '#my-coffees' ? renderBags() : void (location.hash = 'my-coffees');
    }
    if (!o.use) {
      shut();
      return brewBag(b);
    }
    o.use(nc);
    if (!o.recipe) return (shut(), toast('Also added to My coffees.'));
    recipe(b, o.recipe);
  }
  function recipe(b, get) {
    saved = b;
    const r = get(),
      n = S.brews.filter(x => x.method === r.m && bagKey(x) === bagKey(b)).length,
      taste = (b.notes || '')
        .split(',')
        .map(x => x.trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 2)
        .join(' and '),
      why = !r.hot
        ? ''
        : b.roast === 'light'
          ? `<b>Why so hot?</b> Light roasts give their flavour away slowly. Hot water helps ${taste ? 'the ' + esc(taste) : 'it'} come out.`
          : b.roast === 'dark'
            ? '<b>Why not hotter?</b> Dark roasts give their flavour away fast. Cooler water keeps the cup from turning bitter.'
            : '';
    show(
      'rec',
      `<div class="bgt"><div class="wrap"><p>${esc(b.coffee)} · ${esc(METHODS[r.m].name)}</p><h1>${n ? 'Your next brew' : 'Your first brew'}</h1></div></div><div class="wrap bgb"><dl class="bgq">${r.facts
        .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd${v.length > 8 ? ' class="sm"' : ''}>${esc(v)}</dd></div>`)
        .join(
          ''
        )}</dl>${why ? `<p>${why}</p>` : ''}<button type="button" class="lnk" id="bg-ch">Change the amounts</button><button type="button" class="lnk" id="bg-ot">Brew it another way</button></div>${foot('<span class="bba"><button type="button" class="btn" id="bg-st">Start brew ›</button></span>')}`
    );
    q('#bg-ch').onclick = shut;
    q('#bg-ot').onclick = () => {
      cfPick = { coffee: b.coffee, roaster: b.roaster, roast: b.roast };
      shut();
      location.hash = 'suggestions';
    };
    q('#bg-st').onclick = () => {
      shut();
      track('photo_brew', { m: r.m });
      r.go();
    };
  }
  file instanceof Blob ? read(file) : recipe(file, o.recipe);
}
/* the camera at the end of a coffee field (Erwin, 2 Jan 2027: not a separate button) */
function camIn(input, got) {
  const d = document.createElement('span'),
    w = input.closest('.cw'),
    on = a => ((d.hidden = !a), w.classList.toggle('cam', a));
  d.className = 'phb';
  d.innerHTML = `<button type="button" aria-label="Photo of the bag">${CAM_SVG}</button><input type="file" accept="image/*" hidden aria-label="Photo of the bag">`;
  w.append(d);
  on(photoWas());
  photoOn().then(on);
  photoPick(d, got);
  return d;
}
/* the same, on a page where you brew. use(nc): coffee, roaster and roast. rec(): the recipe of this page, if it has one */
let GOBAG = null; /* a bag from the shelf: its recipe shows as soon as the recipe page is there */
function photoBtn(input, known, added, rec) {
  const o = {
    recipe: rec,
    use: nc => {
      input.value = nc.coffee;
      /* a coffee of ours brings its own roast and your last brew; what the bag says counts when we don't know */
      nc.known && (!nc.roast || roastInfo(nc.roaster, nc.coffee).def || S.brews.some(b => bagKey(b) === bagKey(nc)))
        ? known(nc.coffee, nc.roaster)
        : added(nc);
    }
  };
  const d = camIn(input, file => bagFlow(file, o));
  const b = GOBAG;
  GOBAG = null;
  if (b && rec) setTimeout(() => d.isConnected && bagFlow(b, o));
}
