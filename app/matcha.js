// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Matcha: brands, recipes and brewing

/* ---------- matcha (Erwin 22 Dec): a nice-to-have next to the coffee recipes. On purpose not a coffee method:
   it stays out of My equipment, Log a brew and Find coffee. METHODS.matcha is non-enumerable, so names and saved brews work but no list shows it.
   Amounts are per cup, after Ippodo (Kyoto). The 30 + 30 s whisk is Erwin's own. ---------- */
Object.defineProperty(METHODS, 'matcha', {
  value: { name: 'Matcha', ratio: 33, serving: 60, temp: 80, grind: '' },
  enumerable: false
});
const MATCHA = {
  matcha: { short: 'Classic', title: 'Matcha', desc: 'Matcha and hot water, whisked to a foam', g: 2, w: 60, t: 80 },
  matchalatte: {
    short: 'Latte',
    title: 'Matcha latte',
    desc: 'With warm or foamed milk',
    g: 3,
    w: 100,
    t: 80,
    milk: 100
  },
  matchaiced: {
    short: 'Iced latte',
    title: 'Iced matcha latte',
    desc: 'Over cold milk and ice',
    g: 3,
    w: 100,
    t: 80,
    milk: 100,
    ice: 1
  }
};
/* Matcha sold in the Netherlands, read from the shops 22 Dec 2026. Chun, Matcha Next Door, MICHI, MOMO, Namacha, SHIN and Unmatched: 25 Dec 2026, without a tag because most don't show their stock, so we never suggest them. tag: sweet = suggested when too grassy, first = first harvest, suggested when too earthy. from = back in stock on that date.
   gen = supermarket or drugstore matcha (Erwin 22 Dec): people can pick it, we never suggest it, and when the taste is off we suggest a better one straight away. */
const MATTYPES = [
  {
    b: 'Hug the Tea',
    n: 'Ceremonial A (drinking grade)',
    s: 'Grassy, creamy, full-bodied',
    tag: 'first',
    u: 'https://hugthetea.com/products/matcha-thee-kopen'
  },
  { b: 'Hug the Tea', n: 'Premium B (blending grade)', s: 'Strong, for lattes' },
  { b: 'Hug the Tea', n: 'Uji Okumidori Silver', s: 'From Uji' },
  { b: 'Hug the Tea', n: 'Uji Okumidori Gold', s: 'From Uji' },
  { b: 'Abla', n: 'Ceremonial Grade', s: 'Soft, full, umami' },
  { b: 'AH', n: 'Ceremonial matcha', s: 'Pure, soft, creamy', gen: 1 },
  {
    b: 'ASA',
    n: 'Ceremonial Organic Uji',
    s: 'Smooth and creamy, hardly bitter',
    tag: 'sweet',
    u: 'https://asa-matcha.com/products/ceremonial-matcha-organic-uji-30g-tin'
  },
  { b: 'Barú', n: 'Premium Barista', s: 'From Japan, for lattes', gen: 1 },
  { b: 'BioToday', n: 'Premium Grade', s: '', gen: 1 },
  { b: 'Chun', n: 'Ceremonial', s: 'First harvest, creamy, naturally sweet' },
  { b: 'Chun', n: 'Premium', s: 'Gently bitter, for lattes' },
  { b: 'Fairtrade Original', n: 'Ceremonial Grade', s: 'Soft, creamy, fresh, lightly sweet', gen: 1 },
  { b: 'Hey Matcha', n: 'Uji Ceremonial', s: 'Umami, hints of cacao' },
  { b: 'Hey Matcha', n: 'Latte Sakura Silk', s: 'For lattes' },
  { b: 'Holland & Barrett', n: 'Matcha Poeder Biologisch', s: '', gen: 1 },
  { b: 'Holland & Barrett', n: 'ORIGIN Ceremonial', s: '', gen: 1 },
  { b: 'Holland & Barrett', n: 'Premium Matcha Poeder', s: '', gen: 1 },
  {
    b: 'Kaaoichi',
    n: 'Ceremoniële matcha',
    s: 'First harvest, soft, not bitter',
    tag: 'sweet first',
    top: 1,
    u: 'https://kaaoichi.nl'
  },
  { b: 'Kusa', n: 'Ceremonial', s: 'Creamy, lightly sweet umami', tag: 'sweet', u: 'https://kusamatcha.com' },
  {
    b: 'KYŌ-KLUB',
    n: 'Ceremonial Grade',
    s: 'Umami, creamy, sweet',
    tag: 'sweet',
    u: 'https://kyoklub.com/shop/matcha-ceremonial'
  },
  { b: 'MAT31', n: 'Ceremonial', s: 'Soft, creamy, naturally sweet', tag: 'sweet', u: 'https://mat31.nl/' },
  { b: 'Matcha Next Door', n: 'Mountain Green', s: 'First harvest, creamy, nutty, foresty' },
  { b: 'Matcha Next Door', n: 'Spring Green', s: 'First harvest, fresh, grassy, floral' },
  { b: 'Matcha Next Door', n: 'Star Green', s: 'First harvest, umami, bright and sweet' },
  {
    b: 'Matcha Oishii',
    n: 'Premium Ceremonial',
    s: 'First harvest, smooth, naturally sweet',
    tag: 'sweet first',
    u: 'https://matchaoishii.com/products/premium-organic-ceremonial-grade-matcha'
  },
  { b: 'Matcha Oishii', n: 'Premium Classic', s: 'Full, for lattes and baking' },
  {
    b: 'Matchicas',
    n: 'Premium Ceremonial',
    s: 'First harvest, soft and creamy',
    tag: 'first',
    u: 'https://matchicas.com/'
  },
  {
    b: 'Megami',
    n: 'Ceremonial',
    s: 'First harvest, naturally sweet, smooth, umami',
    tag: 'sweet first',
    u: 'https://megamimatcha.com/products/ceremonial-matcha-30-grams'
  },
  { b: 'Megami', n: 'Ceremonial Chocolate', s: 'Chocolate aroma, no added sugar' },
  { b: 'MICHI', n: 'Haru', s: 'First harvest, umami, fresh, jasmine' },
  { b: 'MICHI', n: 'Hiro', s: 'Artichoke, cream, apricot' },
  { b: 'MICHI', n: 'Jaku', s: 'Basil, peony, butter' },
  { b: 'MICHI', n: 'Kai', s: 'Raspberry jam, cashew butter' },
  { b: 'MICHI', n: 'Kaze', s: 'Umami, butter, asparagus' },
  { b: 'MICHI', n: 'Mizu', s: 'Pear, bright green, fennel' },
  { b: 'MICHI', n: 'Tomo', s: 'Pistachio, marzipan, nougat' },
  { b: 'MICHI', n: 'Yasu', s: 'Strong and toasty, for lattes' },
  { b: 'MOMO', n: 'Uji Signature', s: 'First harvest, soft, creamy, lightly sweet' },
  { b: 'Mori Matcha', n: 'Shizuku', s: 'Deep umami, for lattes' },
  {
    b: 'Mori Matcha',
    n: 'Kasumi',
    s: 'First harvest, extra smooth',
    tag: 'first',
    u: 'https://morimatcha.eu/collections/matcha'
  },
  { b: 'Mori Matcha', n: 'Hikari', s: 'Delicate and complex' },
  { b: 'Mori Matcha', n: 'Okumidori', s: 'Their most refined' },
  { b: 'Moychay', n: 'Emerald Silence (Fujian)', s: 'Clean, gently bitter, slightly sweet' },
  { b: 'Moychay', n: 'Fujian High Grade', s: 'Naturally sweet, fresh and green' },
  { b: 'Moychay', n: 'Guizhou Ceremonial', s: 'Naturally sweet and fresh' },
  { b: 'Moychay', n: 'Ise Ceremonial', s: 'Rich aroma, balanced umami' },
  { b: 'Moychay', n: 'Ise Premium', s: 'Light, for lattes' },
  { b: 'Moychay', n: 'Ise Superior', s: 'Umami with more depth' },
  { b: 'Moychay', n: 'Japanese Superior', s: 'Full, silky, a hint of berries' },
  { b: 'Moychay', n: 'Shirakawado Ceremonial', s: 'Mellow, rich, rounded umami' },
  { b: 'Moychay', n: 'Shirakawado Premium', s: 'Smooth and mellow, for lattes' },
  {
    b: 'Moychay',
    n: 'Shirakawado Superior',
    s: 'First harvest, gentle, softly sweet',
    tag: 'first',
    u: 'https://moychay.nl/collections/matcha'
  },
  {
    b: 'Mr. Matcha',
    n: 'Ceremonial A-grade',
    s: 'First harvest, soft and round',
    tag: 'first',
    u: 'https://mrmatcha.nl/products/ceremoniele-matcha-a-grade-30gr-cannister'
  },
  { b: 'Namacha', n: 'Ceremonial', s: 'First harvest, smooth, deep umami' },
  { b: 'Namacha', n: 'Okumidori', s: 'First harvest, umami, soft floral finish' },
  { b: 'PerfectTed', n: 'Ceremonial Grade', s: 'Strong with water, softer with milk', gen: 1 },
  { b: 'Purasana', n: 'Classic', s: 'From Japan', gen: 1 },
  { b: 'Purasana', n: 'Premium', s: 'From Japan', gen: 1 },
  { b: 'Roppongi', n: 'Top Grade Okumidori', s: 'Slightly sweet, floral, a hint of grass' },
  { b: 'SHIN', n: 'Premium', s: 'Soft umami, lightly sweet' },
  { b: 'SHIN', n: 'Super Premium', s: 'First harvest, deep umami, creamy' },
  {
    b: 'Simon Lévelt',
    n: 'Miyazaki Okumidori',
    s: 'Umami and sweet, soft creamy finish',
    tag: 'sweet',
    top: 1,
    u: 'https://www.simonlevelt.nl/nl/matcha-miyazaki-okumidori/19379-M.html'
  },
  { b: 'The Matcha League', n: 'Morning Rise', s: '' },
  { b: 'The Matcha League', n: 'Signature', s: 'From Uji' },
  { b: 'The Matcha League', n: 'Supreme', s: '' },
  { b: 'The Matcha League', n: 'Velvet Top Grade', s: '' },
  { b: 'The Matcha Man', n: 'High Grade', s: 'From Uji' },
  { b: 'The Matcha Man', n: 'Top Grade', s: 'From Uji' },
  { b: 'The Matcha Man', n: 'Supreme', s: 'From Uji' },
  { b: 'Unmatched', n: 'Ceremonial', s: 'First harvest, soft, round, slightly sweet' },
  {
    b: 'Yumesai',
    n: 'Yumesai Matcha',
    s: 'Lightly sweet and nutty',
    tag: 'sweet',
    u: 'https://www.yumesai.nl/collections/shop',
    from: '2027-01-02'
  }
];
/* what the brands themselves suggest for a plain matcha, per cup, read from their own sites 22 Dec 2026 (Erwin: shown under our recipe, only when the brand has one).
   g, w, t, wh = what "Use" fills in (wh = seconds per whisk half); d = their own words in short, tl = their temperature. n = only this product. */
const MATREC = [
  {
    b: 'Hug the Tea',
    n: /Ceremonial A/,
    g: 1,
    w: 50,
    t: 80,
    tl: '75–80',
    wh: 10,
    d: '1 g · 50 ml · 75–80 °C · whisk 20 s',
    u: 'https://hugthetea.com/products/matcha-thee-kopen'
  },
  {
    b: 'KYŌ-KLUB',
    g: 1.5,
    w: 65,
    t: 75,
    tl: '70–80',
    d: '1 to 2 g · 60–70 ml · 70–80 °C',
    u: 'https://kyoklub.com/shop/matcha-ceremonial'
  },
  {
    b: 'Mr. Matcha',
    g: 1.2,
    w: 80,
    t: 80,
    tl: '80',
    d: '1.2 g · 80 ml · 80 °C',
    u: 'https://mrmatcha.nl/products/ceremoniele-matcha-a-grade-30gr-cannister'
  },
  {
    b: 'Hey Matcha',
    n: /Uji/,
    g: 1.5,
    w: 85,
    t: 80,
    d: '1 to 2 g · 70–100 ml · not boiling',
    u: 'https://heymatcha.nl/products/hey-matcha-poeder-premium'
  },
  {
    b: 'Roppongi',
    g: 2,
    w: 80,
    t: 80,
    tl: '80',
    d: '1 to 2 teaspoons · 80 ml · 80 °C',
    u: 'https://roppongi.nl/products/matcha-biologisch-top-grade-ceremonial-okumidori'
  },
  {
    b: 'Megami',
    n: /^Ceremonial$/,
    g: 1.5,
    w: 60,
    t: 80,
    tl: '80',
    d: '1 to 2 g · 60 ml · about 80 °C',
    u: 'https://megamimatcha.com/pages/frequently-asked-questions'
  },
  {
    b: 'Yumesai',
    g: 2,
    w: 80,
    t: 80,
    tl: '80',
    d: '2 g · 80 ml · 80 °C',
    u: 'https://www.yumesai.be/blogs/recepten/usucha-matcha-thee'
  },
  { b: 'Abla', g: 2, w: 60, t: 75, tl: '70–80', d: '2 g · 60 ml · 70–80 °C', u: 'https://ablamatcha.com/' },
  {
    b: 'Mori Matcha',
    g: 2,
    w: 60,
    t: 75,
    tl: '70–80',
    wh: 10,
    d: '70–80 °C · whisk 15 to 20 s',
    u: 'https://morimatcha.eu/blogs/news/the-secrets-for-a-perfect-matcha'
  },
  {
    b: 'Simon Lévelt',
    g: 2,
    w: 60,
    t: 70,
    d: '1 to 4 teaspoons · 60 ml · 70 °C',
    u: 'https://www.simonlevelt.nl/nl/matcha-miyazaki-okumidori/19379-M.html'
  },
  {
    b: 'Kaaoichi',
    g: 2,
    w: 70,
    t: 75,
    tl: '70–80',
    wh: 10,
    d: '2 g · 70 ml · 70–80 °C · whisk 15 to 20 s',
    u: 'https://kaaoichi.nl'
  },
  { b: 'MAT31', g: 1.5, w: 75, t: 80, tl: '80', d: '1 to 2 g · 70–80 ml · 80 °C', u: 'https://mat31.nl/' },
  {
    b: 'Moychay',
    n: /Japanese Superior/,
    g: 2,
    w: 70,
    t: 80,
    tl: '80',
    d: '2 g · 70 ml · 80 °C',
    u: 'https://moychay.nl/collections/matcha'
  },
  /* read 25 Dec 2026 */
  { b: 'MICHI', g: 2, w: 65, t: 80, tl: '80', d: '2 g · 65 ml · 80 °C', u: 'https://michitea.nl/products/haru-matcha' },
  {
    b: 'MOMO',
    g: 1.5,
    w: 65,
    t: 70,
    d: '1.5 g · 60–70 ml · 70 °C',
    u: 'https://www.momomatcha.nl/products/uji-signature-matcha'
  },
  {
    b: 'Namacha',
    g: 2,
    w: 70,
    t: 75,
    tl: '70–80',
    d: '2 g · 60–80 ml · 70–80 °C',
    u: 'https://namachamatcha.com/en/products/okumidorimatcha'
  },
  {
    b: 'Unmatched',
    g: 1.5,
    w: 50,
    t: 75,
    tl: '70–80',
    d: '1.5 g · 40–60 ml · 70–80 °C',
    u: 'https://unmatched-matcha.com/en/products/unmatched-ceremonial-matcha'
  }
];
const matRec = mat => {
  const x = MATTYPES.find(y => norm(matName(y)) === norm(mat));
  return x ? MATREC.find(r => r.b === x.b && (!r.n || r.n.test(x.n))) : null;
};
/* 80 °C is shown as 75–80 (Erwin 22 Dec): that is the range the tea houses give */
const matT = v => v.tl || (+v.t >= 80 ? '75–80' : v.t);
const matName = x => (x.n.startsWith(x.b) ? x.n : x.b + ' ' + x.n);
const matBrews = () => S.brews.filter(b => b.method === 'matcha');
const matItems = () => {
  const known = MATTYPES.map(x => ({ v: matName(x), sub: x.s, g: x.b })),
    ks = new Set(known.map(x => norm(x.v)));
  const own = [
    ...new Set(
      matBrews()
        .map(b => b.mat)
        .filter(m => m && !ks.has(norm(m)))
    )
  ].map(v => ({ v, g: 'Added by you' }));
  return [...own, ...known];
};
const MATT = [
  ['good', 'Just right'],
  ['bitter', 'Too bitter'],
  ['thin', 'Too thin'],
  ['grassy', 'Too grassy'],
  ['earthy', 'Too earthy or dull']
];
const MATTIN = [
  ['new', 'Less than a month ago'],
  ['old', 'Longer ago'],
  ['idk', 'I don’t know']
];
const matTsp = g => {
  const h = Math.max(1, Math.round(g)),
    w = Math.floor(h / 2);
  return `about ${w || ''}${h % 2 ? '½' : ''} level teaspoon${h > 2 ? 's' : ''}`;
};
/* what to change next time; everything per cup */
function matNext(rk, v, k) {
  const rc = MATCHA[rk],
    n = { g: v.g, w: v.w || rc.w, t: v.t, wh: v.wh };
  if (k === 'bitter') {
    if (v.t > 75) n.t = 75;
    else if (v.t > 70) n.t = 70;
    else if (v.g > rc.g - 0.5) n.g = r1(v.g - 0.5);
    else n.wh = Math.min(v.wh, 20);
  }
  if (k === 'thin' && v.g < rc.g + 1.5) n.g = r1(v.g + 0.5);
  if (v.tl && n.t === v.t) n.tl = v.tl;
  return n;
}
const matGen = mat => MATTYPES.some(x => x.gen && norm(matName(x)) === norm(mat));
function matTip(rk, v, k, tin, mat) {
  const n = matNext(rk, v, k);
  if (matGen(mat)) {
    if (k === 'bitter')
      return (
        (n.t !== v.t
          ? `Use cooler water next time: ${n.t} °C. `
          : n.g !== v.g
            ? `Use a little less matcha next time: ${n.g} g per cup. `
            : '') + 'A softer matcha will probably help even more.'
      );
    if (k === 'grassy')
      return 'That is mostly the matcha itself, not how you made it. A sweeter one will suit you better.';
    if (k === 'earthy' && tin)
      return tin === 'old'
        ? 'Matcha fades within about a month after opening. When you buy a new one, try a first-harvest matcha.'
        : 'It is probably the matcha itself. A first-harvest matcha tastes fresher.';
  }
  if (k === 'good') return 'Great. We’ll start from the same recipe next time.';
  if (k === 'bitter')
    return n.t !== v.t
      ? `Use cooler water next time: ${n.t} °C. Still bitter after that? Use a little less matcha.`
      : n.g !== v.g
        ? `The water is already cool, so use a little less matcha: ${n.g} g per cup.`
        : v.wh > 20
          ? 'Whisk a bit shorter next time: 20 seconds rough, 20 seconds gentle.'
          : 'You already use cool water, less matcha and a short whisk. A different matcha will help most.';
  if (k === 'thin')
    return n.g !== v.g
      ? `Use a bit more matcha next time: ${n.g} g per cup.`
      : 'You already use a lot of matcha. A fuller type will help more than a bigger spoon.';
  if (k === 'grassy')
    return 'That is mostly the matcha itself, not how you made it. A sweeter or nuttier type will suit you better.';
  return tin === 'old'
    ? 'Matcha fades within about a month after opening. Try a fresh tin first, and keep it closed in the fridge.'
    : tin === 'new'
      ? 'Your tin is fresh, so it is probably the type. Try a first-harvest matcha.'
      : tin === 'idk'
        ? 'Matcha fades within about a month after opening. A fresh tin is worth a try, or a first-harvest matcha.'
        : 'When did you open the tin? Old matcha turns dull.';
}
function matBuy(k, tin, mat) {
  const gen = matGen(mat),
    tag =
      k === 'grassy' || (gen && k === 'bitter')
        ? 'sweet'
        : k === 'earthy' && (tin === 'new' || tin === 'idk' || (gen && tin))
          ? 'first'
          : '';
  if (!tag) return '';
  const today = new Date().toISOString().slice(0, 10);
  const L = MATTYPES.filter(x => (x.tag || '').split(' ').includes(tag) && norm(matName(x)) !== norm(mat))
    .sort((a, b) => (a.from > today ? 1 : 0) - (b.from > today ? 1 : 0) || (b.top || 0) - (a.top || 0))
    .slice(0, 5); /* top: shown first, easy to find or best in a blind test (clubmatcha.nl) */
  return `<div class="mtbuy"><h3>Matcha to try</h3>${L.map(x => `<a href="${esc(x.u)}" target="_blank" rel="noopener"><span><b>${esc(matName(x))}</b><small>${esc(x.s)}${x.from > today ? ' · back ' + esc(fmtShort(Date.parse(x.from + 'T12:00'))) : ''}</small></span>${CHEV}</a>`).join('')}</div>`;
}
/* the "How was it?" block, shared by the recipe and Change answer */
function matAsk(box, rk, v, mat, st, onch) {
  const draw = () => {
    box.innerHTML = `<div class="mtq">${MATT.map(([k, l]) => `<button type="button" data-k="${k}" aria-pressed="${st.k === k}" class="${st.k === k ? 'on' + (k === 'good' ? ' good' : '') : ''}">${l}</button>`).join('')}</div>
     ${st.k === 'earthy' ? `<h3 class="mtth">When did you open the tin?</h3><div class="seg mttin">${MATTIN.map(([k, l]) => `<button type="button" data-t="${k}" aria-pressed="${st.tin === k}" class="${st.tin === k ? 'on' : ''}">${l}</button>`).join('')}</div>` : ''}
     ${st.k && (st.k !== 'earthy' || st.tin) ? `<div class="eztip ${st.k === 'good' ? 'good' : 'weak'}">${esc(matTip(rk, v, st.k, st.tin, mat))}</div>${matBuy(st.k, st.tin, mat)}` : ''}`;
    box.querySelectorAll('.mtq button').forEach(
      b =>
        (b.onclick = () => {
          st.k = b.dataset.k;
          if (st.k !== 'earthy') st.tin = '';
          draw();
          onch();
        })
    );
    box.querySelectorAll('.mttin button').forEach(
      b =>
        (b.onclick = () => {
          st.tin = b.dataset.t;
          draw();
          onch();
        })
    );
  };
  draw();
}
/* fields that depend on the answer. taste is non-zero when something was off, so My Brews filters and stats work as for coffee */
const matRated = (rk, v, st) => ({
  rated: true,
  taste: st.k === 'good' ? {} : { matcha: 1 },
  mq: st.k,
  tin: st.tin || '',
  next: matNext(rk, v, st.k),
  useNext: st.k !== 'good'
});
function renderMatcha() {
  app.innerHTML = `<section class="band rhead"><div class="wrap" style="display:flex;align-items:center;gap:12px"><span class="ic mic">${icon('matcha')}</span><h1>Matcha</h1></div></section>
  <section class="band"><div class="wrap"><div class="list">${Object.entries(MATCHA)
    .map(
      ([k, r]) =>
        `<a class="item opt" href="#matcha-${k}"><span><span class="t">${esc(r.short)}</span><br><span class="s">${esc(r.desc)}</span></span><span class="r">${CHEV}</span></a>`
    )
    .join('')}</div></div></section>`;
}
let matAgain = null;
const MATCUPS = [1, 1.5, 2];
/* Erwin 22 Dec: tabs like a coffee recipe (Setup, Brew, Result) and all steps in one overview with the whisk timer on top */
function renderMatchaRecipe(rk) {
  const rc = MATCHA[rk],
    q = s => app.querySelector(s),
    ag = matAgain && matAgain.rk === rk ? matAgain : null;
  matAgain = null;
  const lastM = matBrews()[0];
  let mat = ag ? ag.mat || '' : lastM?.mat || '',
    cups = MATCUPS.includes(ag && ag.cups) ? ag.cups : 1,
    use = 'last',
    v,
    adj,
    raf = null,
    wl = null,
    started = false,
    ended = false;
  const st = { k: '', tin: '' };
  /* start from what the last cup of this recipe with this matcha taught us. use: last = that, orig = our recipe, brand = the brand's own */
  const load = () => {
    const br = use === 'brand' && matRec(mat),
      p = use === 'last' ? matBrews().find(b => b.rk === rk && norm(b.mat || '') === norm(mat)) : null,
      n = br || (p && p.next);
    v = n
      ? { g: +n.g || rc.g, w: +n.w || rc.w, t: +n.t || rc.t, wh: +n.wh || 30, ...(n.tl ? { tl: n.tl } : {}) }
      : { g: rc.g, w: rc.w, t: rc.t, wh: 30 };
    adj = v.g !== rc.g || v.w !== rc.w || v.t !== rc.t || v.wh !== 30;
  };
  load();
  const G = () => r1(v.g * cups),
    W = () => Math.round(v.w * cups),
    MK = () => rc.milk * cups;
  const STG = ['setup', 'brew', 'result'],
    STL = { setup: 'Setup', brew: 'Brew', result: 'Result' };
  app.innerHTML = `<section class="band rhead mini"><div class="wrap"><h1>${esc(rc.title)}</h1></div></section>
   ${STG.map(k => `<div id="p-${k}" class="panel"${k === 'setup' ? '' : ' hidden'}><section class="band ez" style="padding-top:12px"><div class="wrap"></div></section></div>`).join('')}
   <nav class="stages" aria-label="Matcha steps">${STG.map(k => `<button type="button" data-p="${k}" aria-pressed="${k === 'setup'}">${STL[k]}</button>`).join('')}</nav>`;
  const box = k => q('#p-' + k + ' .wrap'),
    stop = () => {
      cancelAnimationFrame(raf);
      try {
        wl?.release();
      } catch (e) {}
      wl = null;
    };
  stopTimer.fn = stop;
  app.querySelectorAll('.panel').forEach(p => p.addEventListener('click', soundOn));
  const setStage = n => {
    stop();
    if (n === 'brew') {
      brew();
      if (!started) {
        started = true;
        track('matcha_start', { rk });
      }
    }
    if (n === 'result') {
      result();
      if (!ended) {
        ended = true;
        track('matcha_done', { rk });
      }
    }
    STG.forEach(k => (q('#p-' + k).hidden = k !== n));
    app.querySelectorAll('.stages button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === n));
    app.scrollTop = 0;
    setSteps(STG, STL, n, setStage);
  };
  app.querySelectorAll('.stages button').forEach(b => (b.onclick = () => setStage(b.dataset.p)));
  setSteps(STG, STL, 'setup', setStage);
  function setup() {
    const ci = MATCUPS.indexOf(cups),
      br = rk === 'matcha' ? matRec(mat) : null,
      inB =
        !!br &&
        v.g === br.g &&
        v.w === br.w &&
        v.t === br.t &&
        v.wh === (br.wh || 30); /* inB: this is the brand's recipe, so its box is not needed */
    box('setup').innerHTML =
      `<div class="mtp"><label class="lab" for="mt-in">Which matcha?</label><div class="mtc"><input id="mt-in" type="text" placeholder="Search brand or type" value="${esc(mat)}"></div></div>
     <div class="ezt"><span class="lab">How many cups?</span><div class="ezc mtcu"><button type="button" id="mt-m" aria-label="Fewer cups"${ci < 1 ? ' disabled' : ''}>−</button><b class="mtn">${cups}</b><button type="button" id="mt-pl" aria-label="More cups"${ci > 1 ? ' disabled' : ''}>+</button><span class="ezs">Make max 2 at a time, or it won’t foam well</span></div></div>
     <div class="ezt"><span class="lab">Matcha</span><div class="mtv"><b class="ezv">${G()} g</b><span class="ezs">${matTsp(G())}</span></div></div>
     <div class="ezt"><span class="lab">Water</span><b class="ezv">${W()} ml, ${matT(v)} °C</b><span class="ezs">${v.t < 80 ? 'Boiled, then left to cool for a few minutes' : 'Boiled, then poured into a cup first to cool'}</span></div>
     ${rc.milk ? `<div class="ezt"><span class="lab">Milk</span><div class="mtv"><b class="ezv">${MK()} ml</b><span class="ezs">${rc.ice ? 'any milk, cold with ice' : 'any milk, warm or foamed'}</span></div></div>` : ''}${rc.ice ? '<p class="ezn"><a href="#school-foam">Want foam on top? Make cold foam ›</a></p>' : ''}
     ${adj ? `<p class="ezn ezadj">${inB ? 'This is the recipe from ' + esc(br.b) + '.' : 'Based on your last cup.'} <button type="button" class="lnk" id="mt-or">Back to our standard recipe</button></p>` : ''}
     ${br && !inB ? `<div class="again sm mtbr"id="mt-br"><span class="al">What ${esc(br.b)} suggests</span><span class="ad">${esc(br.d)}</span><span class="am">For 1 cup · <a href="${esc(br.u)}" target="_blank" rel="noopener">their website</a></span><button type="button" class="ab" id="mt-use">Use</button></div>` : ''}${bbar(null, '<button type="button" class="btn" id="mt-go">Start brew ›</button>')}`;
    const inp = q('#mt-in'),
      set = x => {
        x = x.trim();
        if (x === mat) return;
        mat = x;
        use = 'last';
        load();
        setTimeout(() => {
          if (app.contains(inp)) setup();
        }, 0);
      };
    combo(
      inp,
      matItems,
      (x, isNew) => {
        if (isNew && x) suggest('other', x, { what: 'matcha' });
        set(x);
      },
      'matcha'
    );
    q('#mt-m').onclick = () => {
      cups = MATCUPS[ci - 1];
      setup();
    };
    q('#mt-pl').onclick = () => {
      cups = MATCUPS[ci + 1];
      setup();
    };
    const o = q('#mt-or');
    if (o)
      o.onclick = () => {
        use = 'orig';
        load();
        setup();
      };
    const u = q('#mt-use');
    if (u)
      u.onclick = () => {
        use = 'brand';
        load();
        track('matcha_brand', { b: br.b });
        setup();
        app.scrollTop = 0;
      };
    q('#mt-go').onclick = () => setStage('brew');
  }
  /* [text, whisk half 0 or 1] */
  const steps = () => [
    [`Sift ${G()} g of matcha into a bowl. Sifting prevents lumps.`],
    [`Add ${W()} ml of water at ${matT(v)} °C. Never boiling: that makes it bitter.`],
    ['Start the timer.'],
    [`Whisk fast and rough in a W shape for ${v.wh} seconds.`, 0],
    [`Lift the whisk slightly and go a bit slower for ${v.wh} seconds, still in a W, to build the foam.`, 1],
    ...(rc.ice
      ? [[`Fill a glass with ice and ${MK()} ml of cold milk.`], ['Pour the matcha on top.']]
      : rc.milk
        ? [[`Warm or foam ${MK()} ml of milk.`], ['Pour it into the matcha.']]
        : [])
  ];
  function brew() {
    box('brew').innerHTML = `<div class="gtb mttb" id="mt-tb"></div><ol class="gls" id="mt-ln">${steps()
      .map(
        ([t, h], i) =>
          `<li${h != null ? ` data-h="${h}"` : ''}><span class="tm">${i + 1}</span><span>${esc(t)}</span></li>`
      )
      .join(
        ''
      )}</ol>${bbar(['setup', 'Setup'], '<button type="button" class="btn ghost" id="mt-nx">Rate it ›</button>')}`;
    q('#mt-nx').onclick = () => setStage('result');
    const tb = q('#mt-tb'),
      li = [...app.querySelectorAll('#mt-ln li')],
      half = [0, 1].map(h => li.find(x => x.dataset.h === String(h))),
      sec = v.wh * 2;
    const mark = cur =>
      li.forEach((x, i) => {
        const c = li.indexOf(cur);
        x.className = cur === true || i < c ? 'dn' : x === cur ? 'on' : '';
      });
    const idle = done => {
      tb.innerHTML = `<div class="gst"><button type="button" class="gstart" id="mt-st"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>${done ? 'Again' : 'Start'}</button><p class="gsm">${done ? 'Whisking done.' : `Tap when you start whisking: ${v.wh} seconds rough, ${v.wh} gentle.`}</p></div>`;
      q('#mt-st').onclick = run;
    };
    const run = () => {
      tb.innerHTML = `<div class="gclk"><div class="ganim mic">${icon('matcha')}</div><div><div class="clock" id="mt-clk">${mmss(sec)}</div><div class="pbar"><i id="mt-pb"></i></div></div></div>`;
      const end = performance.now() + sec * 1000,
        clk = q('#mt-clk'),
        pb = q('#mt-pb');
      let h2 = false;
      mark(half[0]);
      try {
        navigator.wakeLock
          ?.request('screen')
          .then(x => {
            app.contains(clk) ? (wl = x) : x.release();
          })
          .catch(() => {});
      } catch (e) {}
      const tk = () => {
        if (!app.contains(clk)) return stop();
        const left = Math.max(0, (end - performance.now()) / 1000);
        clk.textContent = mmss(Math.ceil(left));
        pb.style.width = 100 - (left / sec) * 100 + '%';
        if (!h2 && left <= sec / 2) {
          h2 = true;
          beep();
          mark(half[1]);
        }
        if (left <= 0) {
          beep();
          stop();
          mark(half[1].nextElementSibling || true);
          idle(true);
          return;
        }
        raf = requestAnimationFrame(tk);
      };
      tk();
    };
    idle(false);
  }
  function result() {
    box('result').innerHTML =
      `<p class="ezdone">Your matcha is ready. Enjoy!</p><h2 class="ezh">How was it?</h2><div id="mt-q"></div>
     ${bbar(['brew', 'Brew'], '<button type="button" class="btn" id="mt-sv" disabled>Save to My Brews ›</button>')}`;
    const sv = q('#mt-sv'),
      up = () => {
        sv.disabled = !st.k || (st.k === 'earthy' && !st.tin);
      };
    matAsk(q('#mt-q'), rk, v, mat, st, up);
    up();
    sv.onclick = async () => {
      sv.disabled = true;
      const b = {
        id: uid(),
        ts: Date.now(),
        method: 'matcha',
        rk,
        mat,
        cups,
        dose: G(),
        water: W(),
        temp: v.t,
        milk: rc.milk ? MK() : 0,
        per: { ...v },
        coffee: '',
        roaster: '',
        grinder: '',
        grind: '',
        roast: '',
        notes: '',
        stars: 0,
        ...matRated(rk, v, st)
      };
      await putBrew(b);
      track('brew_saved', { m: 'matcha', rk, rated: true, mat, mq: st.k, t: st.k === 'good' ? 'good' : 'off' });
      JUST = b.id;
      location.hash = 'brew-' + b.id;
    };
  }
  setup();
}
function renderMatchaBrew(b) {
  const rc = MATCHA[b.rk] || MATCHA.matcha,
    rk = MATCHA[b.rk] ? b.rk : 'matcha',
    v = b.per || { g: rc.g, t: rc.t, wh: 30 },
    just = JUST === b.id,
    good = b.mq === 'good';
  app.innerHTML = `<section class="band rhead"><div class="wrap">${svTop(b, '')}
   <div class="row" style="gap:14px;margin-top:4px;flex-wrap:nowrap"><span class="ic" style="flex:none;width:60px;height:60px;background:#eef3ef;display:grid;place-items:center">${icon('matcha').replace('viewBox', 'width="46" height="46" viewBox')}</span><div><h1>${esc(b.mat || rc.title)}</h1><p class="by">${esc([b.mat ? rc.title : '', fmtDate(b.ts)].filter(Boolean).join(' · '))}</p></div></div>${just ? '' : `<button class="btn svag" type="button" id="again">Make again${b.useNext && JSON.stringify(b.next) !== JSON.stringify(v) ? ' with changes' : ''} ›</button>`}<div id="mtx"></div>${justLines(b)}</div></section>
  <section class="band"><div class="wrap"><div class="sec taste"><h2>How it tasted</h2><p class="mtsaid${good ? ' good' : ''}">${esc((MATT.find(x => x[0] === b.mq) || ['', ''])[1])}</p><div class="eztip ${good ? 'good' : 'weak'}">${esc(matTip(rk, v, b.mq, b.tin, b.mat))}</div>${matBuy(b.mq, b.tin, b.mat)}</div>
   <h2 class="wyb">What you made</h2>
   <div class="dl"><div><span>Matcha</span><b>${esc(b.dose)} g</b></div><div><span>Water</span><b>${esc(b.water)} ml</b></div><div><span>Temperature</span><b>${esc(b.per ? matT(b.per) : b.temp)} °C</b></div>${b.milk ? `<div><span>Milk</span><b>${esc(b.milk)} ml</b></div>` : ''}${b.cups > 1 ? `<div><span>Cups</span><b>${esc(b.cups)}</b></div>` : ''}</div>
   ${b.notes ? `<p data-raw style="margin-top:14px">${esc(b.notes)}</p>` : ''}</div></section>`;
  const x = $('#mtx');
  $('#again') && ($('#again').onclick = () => brewAgain(b));
  $('#bedit').onclick = () => {
    if (x.innerHTML) {
      x.innerHTML = '';
      return;
    }
    const st = { k: b.mq, tin: b.tin || '' };
    x.innerHTML = `<h3 style="margin:18px 0 8px">How was it?</h3><div id="mtq2"></div><label class="fl" style="margin-top:16px">Note<textarea id="mtnt" rows="3">${esc(b.notes || '')}</textarea></label><div class="row" style="margin-top:8px"><button class="btn sm" type="button" id="mtaok">Save changes</button><button class="btn ghost sm" type="button" id="mtnx">Cancel</button></div>`;
    const ok = $('#mtaok');
    matAsk($('#mtq2'), rk, v, b.mat, st, () => {
      ok.disabled = st.k === 'earthy' && !st.tin;
    });
    $('#mtnx').onclick = () => (x.innerHTML = '');
    ok.onclick = async () => {
      const ch = st.k !== b.mq || (st.tin || '') !== (b.tin || '');
      await putBrew({ ...b, notes: $('#mtnt').value.trim(), ...(ch ? matRated(rk, v, st) : {}) });
      if (ch) track('taste_change', { rk, t: st.k === 'good' ? 'good' : 'off' });
      route();
      toast('Changes saved.');
    };
  };
  $('#del').onclick = async () => {
    if (!(await askConfirm('Delete this brew?', 'You can undo it right after.', 'Delete', 'Keep it', true))) return;
    const copy = { ...b };
    await delBrew(b.id);
    location.hash = 'my-brews';
    toast('Brew deleted.', 'Undo', () => {
      putBrew(copy);
      route();
    });
  };
}
