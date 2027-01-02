// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Add a coffee from a photo of the bag: a test for the owners and a few testers (sql/photo-v1.sql, supabase/functions/read-coffee-bag)

/* may this account try it? Asked once per visit, and remembered so the button doesn't jump in next time. The server checks again with every photo */
let PHOTO = null;
const photoOn = () => {
  if (!SESS) return Promise.resolve(false);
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
    T = new Set(c.split(' ').filter(w => w.length > 2)),
    score = n => {
      const w = bare(n)
        .split(' ')
        .filter(x => x.length > 2);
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
/* a button that takes a photo. got(image) may take a while and may throw; the line under the button says how it goes */
const photoHTML = t =>
  `<button type="button" class="btn alt sm">${t}</button><input type="file" accept="image/*" hidden aria-label="${t}"><small class="hint" role="status"></small>`;
function photoPick(d, got) {
  const b = d.querySelector('button'),
    f = d.querySelector('input'),
    say = d.querySelector('small');
  b.onclick = () => f.click();
  f.onchange = async () => {
    const file = f.files[0];
    f.value = ''; /* the same photo can be chosen again */
    if (!file || b.disabled) return;
    b.disabled = true;
    say.textContent = 'Reading the bag…';
    try {
      const image = await shrink(file).catch(() => {
        throw new Error('This photo can’t be used.');
      });
      await got(image, () => (say.textContent = ''));
      say.textContent = '';
    } catch (e) {
      say.textContent = e.message;
    }
    b.disabled = false;
  };
}
/* the button under a coffee field. known(name, roaster): a coffee from the list; added(nc): what newCoffee() gives */
function photoBtn(input, known, added) {
  const d = document.createElement('div');
  d.className = 'phb';
  d.innerHTML = photoHTML('Photo of the bag');
  input.closest('.rcf').append(d);
  d.hidden = !photoWas();
  photoOn().then(a => (d.hidden = !a));
  photoPick(d, async (image, read) => {
    const bag = await readBag([image]);
    if (!d.isConnected) return; /* they went to another page meanwhile */
    read();
    const nc = await newCoffee(bag.coffee, bag.roaster, bag, async second => {
      const two = await readBag([image, second]);
      bag.id = two.id;
      return two;
    });
    sbFetch('/rest/v1/rpc/photo_saved', {
      method: 'POST',
      body: JSON.stringify({ read_id: bag.id, what: nc || { cancelled: true } })
    }).catch(() => {});
    if (!nc || !d.isConnected) return;
    if (nc.known) {
      input.value = nc.coffee;
      known(nc.coffee, nc.roaster);
    } else added(nc);
  });
}
