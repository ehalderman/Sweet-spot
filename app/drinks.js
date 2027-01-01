// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Iced tea, mate and cacao

/* ---------- iced tea (Erwin, 27 Dec 2026): under More since 31 Dec. S.prof.tea is from people who asked for it before that, and keeps it on their first list. A drink like matcha, not a coffee method: it stays out of My equipment, Log a brew and My Brews.
   Sources: valleyoftea.com and arborteas.com (amounts and times), extension.sdstate.edu (cold brewed tea: always in the fridge; herbal tea only with boiling water). ---------- */
const TEAASK = /\biced?[ -]?teas?\b|\bijs ?thee\b|\beistee\b|\bcold[ -]?brew(ed)?[ -]teas?\b/i;
const TEAICON = ICS(
  `<path d="M126 8 L146 14 L118 108 L98 102z" fill="${DO}"/><path d="M36 62 h128 l-15 160 h-98z" fill="${DGL}"/><path d="M41 92 h118 l-12 120 h-94z" fill="#c9772b"/><rect x="58" y="100" width="36" height="36" rx="6" transform="rotate(-10 76 118)" fill="#f1e3cc" opacity=".75"/><rect x="104" y="114" width="36" height="36" rx="6" transform="rotate(14 122 132)" fill="#f1e3cc" opacity=".75"/><circle cx="160" cy="62" r="28" fill="#f2c230"/><circle cx="160" cy="62" r="20" fill="#fbe58a"/><path d="M160 42v40M140 62h40M146 48l28 28M174 48l-28 28" stroke="#f2c230" stroke-width="4"/>`
);
/* per kind: temperature, what the water needs, minutes for the hot way, hours in the fridge */
const TEAS = {
  black: { n: 'Black', t: 95, x: 'Boiled, then left to cool for a minute', m: 4, h: '8 to 10' },
  green: { n: 'Green', t: 80, x: 'Boiled, then left to cool for about 5 minutes', m: 3, h: '6 to 8' },
  herbal: { n: 'Herbal', t: 100, x: 'Boiling', m: 6 }
};
/* g, w, ice: for one glass, or for one litre */
const TEA = {
  quick: {
    short: 'Quick',
    title: 'Quick iced tea',
    desc: 'Brewed strong, poured over ice',
    g: 2.5,
    w: 125,
    ice: 125,
    n: [1, 2, 3, 4],
    d: 2,
    q: 'How many glasses?'
  },
  overnight: {
    short: 'Overnight',
    title: 'Overnight iced tea',
    desc: 'Steeps in the fridge, soft and mild',
    g: 10,
    w: 1000,
    n: [0.5, 1, 1.5, 2],
    d: 1,
    q: 'How many litres?'
  }
};
function renderTea() {
  app.innerHTML = `<section class="band rhead"><div class="wrap" style="display:flex;align-items:center;gap:12px"><span class="ic mic">${TEAICON}</span><h1>Iced tea</h1></div></section>
  <section class="band"><div class="wrap"><div class="list">${Object.entries(TEA)
    .map(
      ([k, r]) =>
        `<a class="item opt" href="#icedtea-${k}"><span><span class="t">${r.short}</span><br><span class="s">${r.desc}</span></span><span class="r">${CHEV}</span></a>`
    )
    .join('')}</div></div></section>`;
}
function renderTeaRecipe(k) {
  const rc = TEA[k],
    cold = !rc.ice,
    q = s => app.querySelector(s);
  let kind = 'black',
    num = rc.d,
    raf = null,
    wl = null;
  const STG = ['setup', 'brew'],
    STL = { setup: 'Setup', brew: 'Brew' },
    G = () => r1(rc.g * num),
    W = () => Math.round(rc.w * num),
    I = () => Math.round(rc.ice * num),
    bags = () => Math.round(G() / 2.5),
    T = () => TEAS[kind];
  app.innerHTML = `<section class="band rhead mini"><div class="wrap"><h1>${rc.title}</h1></div></section>
   ${STG.map(s => `<div id="p-${s}" class="panel"${s === 'setup' ? '' : ' hidden'}><section class="band ez" style="padding-top:12px"><div class="wrap"></div></section></div>`).join('')}
   <nav class="stages" aria-label="Iced tea steps">${STG.map(s => `<button type="button" data-p="${s}" aria-pressed="${s === 'setup'}">${STL[s]}</button>`).join('')}</nav>`;
  const box = s => q('#p-' + s + ' .wrap'),
    stop = () => {
      cancelAnimationFrame(raf);
      try {
        wl?.release();
      } catch (e) {}
      wl = null;
    };
  stopTimer.fn = stop;
  const setStage = n => {
    stop();
    n === 'brew' ? brew() : setup();
    STG.forEach(s => (q('#p-' + s).hidden = s !== n));
    app.querySelectorAll('.stages button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === n));
    app.scrollTop = 0;
    setSteps(STG, STL, n, setStage);
  };
  app.querySelectorAll('.stages button').forEach(b => (b.onclick = () => setStage(b.dataset.p)));
  function setup() {
    const ci = rc.n.indexOf(num);
    box('setup').innerHTML =
      `<div class="ezt"><span class="lab">Which tea?</span><div class="seg" style="margin-top:6px">${Object.entries(
        TEAS
      )
        .filter(([, x]) => !cold || x.h)
        .map(
          ([id, x]) =>
            `<button type="button" data-t="${id}" class="${id === kind ? 'on' : ''}" aria-pressed="${id === kind}">${x.n}</button>`
        )
        .join('')}</div></div>
     <div class="ezt"><span class="lab">${rc.q}</span><div class="ezc"><button type="button" id="te-m" aria-label="Less"${ci < 1 ? ' disabled' : ''}>−</button><b class="mtn">${num}</b><button type="button" id="te-p" aria-label="More"${ci === rc.n.length - 1 ? ' disabled' : ''}>+</button></div></div>
     <div class="ezt"><span class="lab">Tea</span><div class="mtv"><b class="ezv">${G()} g</b><span class="ezs">or ${bags()} tea bag${bags() === 1 ? '' : 's'}</span></div></div>
     <div class="ezt"><span class="lab">Water</span><b class="ezv">${W()} ml${cold ? '' : `, ${T().t} °C`}</b><span class="ezs">${cold ? 'Cold, straight from the tap' : T().x}</span></div>
     ${cold ? '' : `<div class="ezt"><span class="lab">Ice</span><div class="mtv"><b class="ezv">${I()} g</b><span class="ezs">it cools the tea and thins it to the right strength</span></div></div>`}
     ${cold ? '<p class="ezn">Herbal tea? Make it <a href="#icedtea-quick">the quick way</a>. Dried herbs need boiling water to be safe.</p>' : ''}${bbar(null, '<button type="button" class="btn" id="te-go">Start ›</button>')}`;
    app.querySelectorAll('[data-t]').forEach(
      b =>
        (b.onclick = () => {
          kind = b.dataset.t;
          setup();
        })
    );
    q('#te-m').onclick = () => {
      num = rc.n[ci - 1];
      setup();
    };
    q('#te-p').onclick = () => {
      num = rc.n[ci + 1];
      setup();
    };
    q('#te-go').onclick = () => setStage('brew');
  }
  const steps = () =>
    cold
      ? [
          `Put ${G()} g of tea, or ${bags()} bags, in a clean jug or bottle.`,
          `Add ${W()} ml of cold water and close it.`,
          `Leave it in the fridge for ${T().h} hours. Never on the counter.`,
          'Take the tea out and taste it.',
          'Serve it over ice, with lemon, mint or peach. For something sweeter, stir in a little syrup.'
        ]
      : [
          `Heat ${W()} ml of water to ${T().t} °C.`,
          `Pour it over ${G()} g of tea, or ${bags()} tea bag${bags() === 1 ? '' : 's'}, and start the timer.`,
          `Let it steep for ${T().m} minutes.`,
          'Take the tea out. Like it sweet? Stir in some sugar or honey now, while it’s hot.',
          `Pour it over ${I()} g of ice and stir.`,
          'Add lemon, mint or peach.'
        ];
  const tips = () => [
    [
      'It’s bitter',
      cold
        ? 'Take the tea out 2 hours sooner.'
        : kind === 'herbal'
          ? 'Steep it a minute shorter.'
          : 'Steep it a minute shorter, or use slightly cooler water.'
    ],
    ['It’s weak', 'Use a bit more tea next time. Longer steeping makes it bitter first.'],
    ...(cold ? [] : [['It’s cloudy', 'That happens when strong tea cools fast. It’s fine to drink.']])
  ];
  function brew() {
    box('brew').innerHTML =
      `${cold ? '' : '<div class="gtb mttb" id="te-tb"></div>'}<ol class="gls" id="te-ln">${steps()
        .map((t, i) => `<li><span class="tm">${i + 1}</span><span>${t}</span></li>`)
        .join('')}</ol><h2 class="ezh" style="margin-top:26px">Not quite right?</h2>${tips()
        .map(([a, x]) => `<p class="eztip"><b>${a}.</b> ${x}</p>`)
        .join('')}<p class="ezn">Keep it in the fridge and drink it within 3 days.</p>${bbar(['setup', 'Setup'], '')}`;
    if (cold) return;
    const tb = q('#te-tb'),
      sec = T().m * 60,
      li = [...app.querySelectorAll('#te-ln li')],
      mark = n => li.forEach((x, i) => (x.className = n == null ? '' : i < n ? 'dn' : i === n ? 'on' : ''));
    const idle = done => {
      tb.innerHTML = `<div class="gst"><button type="button" class="gstart" id="te-st"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>${done ? 'Again' : 'Start'}</button><p class="gsm">${done ? 'Done. Take the tea out.' : 'Tap when the water is on the tea.'}</p></div>`;
      q('#te-st').onclick = run;
    };
    const run = () => {
      stop();
      tb.innerHTML = `<div class="gclk"><div class="ganim mic">${TEAICON}</div><div><div class="clock" id="te-clk">${mmss(sec)}</div><div class="pbar"><i id="te-pb"></i></div></div></div>`;
      mark(2);
      const end = performance.now() + sec * 1000,
        clk = q('#te-clk'),
        pb = q('#te-pb');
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
        if (left <= 0) {
          try {
            navigator.vibrate && navigator.vibrate(200);
          } catch (e) {}
          stop();
          mark(3);
          idle(true);
          return;
        }
        raf = requestAnimationFrame(tk);
      };
      tk();
    };
    idle(false);
  }
  setup();
  setSteps(STG, STL, 'setup', setStage);
}
/* ---------- mate (Erwin, 27 Dec 2026), for fun: under More, like iced tea (S.prof.mate keeps it on the first list of people who asked for it before). The page opens from a link too, and #mate-for-Name says hello: the name is only in the link, never in this code.
   Sources: turismo.buenosaires.gob.ar (steps, 70-80 °C), lanacion.com.ar "ocho claves para cebar" (dry top, slow pouring, temperature), solsalute.com (soaking, first one for the cebador, gracias). ---------- */
const MATEASK = /(^|[^a-z])(mate|yerba|bombilla|terere)([^a-z]|$)/,
  asksMate = v =>
    MATEASK.test(
      String(v)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
    );
const MATEICON = ICS(
  `<path d="M112 92 L150 14" stroke="${DGD}" stroke-width="10" stroke-linecap="round"/><path d="M150 14 L170 10" stroke="${DO}" stroke-width="12" stroke-linecap="round"/><path d="M58 92 h84 q32 40 22 84 q-12 50 -64 50 q-52 0 -64 -50 q-10 -44 22 -84z" fill="${DG}"/><path d="M34 150 q66 22 132 0 l0 18 q-66 22 -132 0z" fill="${DO}"/><path d="M62 90 q8 -34 34 -30 q30 4 42 30z" fill="#8fb84a"/><rect x="50" y="86" width="100" height="14" rx="7" fill="${DGL}"/>`
);
const mateFor = h => {
  let n = '';
  try {
    n = decodeURIComponent(h.slice(9)).replace(/[-+_]/g, ' ').trim();
  } catch (e) {}
  return /^[\p{L}][\p{L}\p{M} '’.]{0,23}$/u.test(n) ? n : '';
};
function renderMate(name) {
  const need = [
    ['Yerba', 'To fill ¾ of the cup'],
    ['Water', '70–80 °C'],
    ['Cup', 'A mate'],
    ['Straw', 'A bombilla']
  ];
  const steps = [
    'Heat the water to 70–80 °C and put it in a thermos. It should never boil.',
    'Fill the mate three quarters with yerba.',
    'Put your hand on top, turn it upside down and shake. Brush the dust off your hand.',
    'Tilt the mate, so the yerba lies against one side. That’s the <em lang="es">montañita</em>, the little mountain.',
    'Pour a little lukewarm water into the low side and wait 2 minutes.',
    'Close the bombilla with your thumb and push it into the wet side, down to the bottom. From now on, don’t move it. Some people pour first and put the bombilla in after that. Both work.',
    'Pour the hot water slowly, right next to the bombilla. Keep the top of the yerba dry.',
    'Drink it all, fill it up again from the same spot, and pass it on.'
  ];
  const round = [
    '<b>One person pours.</b> That’s the <i lang="es">cebador</i>, who also drinks the first one.',
    '<b>Finish it</b> before you give it back. It’s a small cup, not a mug to sip from.',
    '<b>Say “gracias” only when you’ve had enough.</b> It means you skip the next rounds.'
  ];
  /* yuyitos: a tip from Argentina (27 Dec 2026). Taste only, no health claims, and without the medicinal ones such as boldo */
  const mix = [
    '<b>Citrus:</b> dried orange or lemon peel',
    '<b>Fresh:</b> mint, peperina or cedrón (lemon verbena)',
    '<b>Soft and floral:</b> chamomile, lemon balm or lavender',
    '<b>Warm:</b> ginger, cinnamon or rosemary'
  ];
  const tips = [
    [
      'It’s bitter',
      'A bit of bitter belongs to it. If it’s too much, use cooler water, or add a little honey to the water or the mate.'
    ],
    [
      'It has no taste',
      'Use hotter water, up to 80 °C, and pour slowly. After many rounds the yerba is <i lang="es">lavada</i>, washed out. Then start again with fresh yerba.'
    ],
    ['The bombilla is blocked', 'Shake the dust out better next time, and keep your thumb on it while you push it in.']
  ];
  app.innerHTML = `<section class="band rhead"><div class="wrap" style="display:flex;align-items:center;gap:12px"><span class="ic mic">${MATEICON}</span><h1>Mate</h1></div></section>
  <section class="band"><div class="wrap sch">${name ? `<h2 class="mthi"><span lang="es">¡Hola, ${esc(name)}!</span></h2>` : ''}<p>${name ? 'Did we get this right? ' : ''}Mate the Argentinian way: strong, green and meant to share.</p>
   <h2>What you need</h2><div class="facts">${need.map(([a, x]) => `<div><small>${a}</small><b>${x}</b></div>`).join('')}</div>
   <h2>How to make it</h2><ol class="gls">${steps.map((t, i) => `<li><span class="tm">${i + 1}</span><span>${t}</span></li>`).join('')}</ol>
   <h2>In good company</h2><ul class="dots">${round.map(x => `<li>${x}</li>`).join('')}</ul>
   <h2>Make it your own</h2><p>Argentinians love to mix dried herbs (<i lang="es">yuyitos</i>) or dried peel through the yerba. It makes the taste softer and smells amazing.</p><ul class="dots">${mix.map(x => `<li>${x}</li>`).join('')}</ul>
   <h2>Not quite right?</h2>${tips.map(([a, x]) => `<p class="eztip"><b>${a}.</b> ${x}</p>`).join('')}</div></section>`;
}
/* ---------- ceremonial cacao (Erwin, 27 Dec 2026): under More, like iced tea and mate. The recipe is Erwin's own, per cup; the way without a frother, the spices and the caution come from wildchildcacao.com (recipes, how much to drink) and purekakaw.com (how to make cacao drinks), the origins from purekakaw.com/pages/select-cacao-origin and Wild Child. No health claims. ---------- */
const asksCacao = v =>
  /(^|[^a-z])(cacao|kakaw|kakao|hot choco[a-z]*|choco[a-z]* ?(milk|melk)|warme choco[a-z]*)([^a-z]|$)/.test(
    String(v).toLowerCase()
  );
const CACAOICON = ICS(
  `<path d="M146 104 h14 q24 0 24 28 q0 34 -40 34" fill="none" stroke="${DG}" stroke-width="13"/><path d="M34 78 h114 v84 q0 46 -46 46 h-22 q-46 0 -46 -46z" fill="${DG}"/><path d="M34 128 h114 v16 h-114z" fill="${DO}"/><rect x="26" y="68" width="130" height="18" rx="9" fill="#5a3420"/><path d="M104 70 L132 18" stroke="#a5673f" stroke-width="13" stroke-linecap="round"/>`
);
function renderCacao() {
  let n = 1;
  const top = 4;
  const steps = [
    'Is your cacao in a block? Chop it fine first.',
    'Warm only the milk in your milk frother.',
    'Add the cacao and your spices.',
    'Froth it on the cold setting, so the cacao doesn’t get too hot.'
  ];
  const hand = [
    'Warm the milk to 70–80 °C. Don’t let it boil, that makes the cacao bitter.',
    'Stir the cacao and the spices with a little hot water to a smooth paste.',
    'Pour in the milk and whisk for 30 seconds.'
  ];
  /* four sets right under the amounts, the first one is Erwin's own (Erwin, 27 Dec) */
  const mix = () => [
    [
      'Maca mix',
      `${3 * n}–${5 * n} g maca powder, a bit of Ceylon cinnamon, a tiny bit of cayenne pepper and a pinch of salt`
    ],
    ['Mild', 'cinnamon or vanilla'],
    ['Chai', 'cardamom, ginger, clove and cinnamon'],
    ['Hot', 'cinnamon with a bit more cayenne pepper or chilli']
  ];
  const from = [
    '<b>Peru, Cusco:</b> citrus and tropical fruit, hardly bitter',
    '<b>Guatemala, Cahabón:</b> nuts and red berries',
    '<b>Guatemala, Alta Verapaz:</b> soft and nutty',
    '<b>Nicaragua, Matagalpa:</b> deep chocolate, a bit floral',
    '<b>Dominican Republic:</b> raisin and red fruit'
  ];
  const tips = [
    ['It’s bitter', 'Pure cacao is a bit bitter. Stir in a teaspoon of honey or maple syrup.'],
    ['Too strong or too weak', 'Use 15 g or 25 g of cacao per cup.'],
    ['It has lumps', 'Chop the cacao finer, or make a paste with a little hot water first.']
  ];
  app.innerHTML = `<section class="band rhead"><div class="wrap" style="display:flex;align-items:center;gap:12px"><span class="ic mic">${CACAOICON}</span><h1>Ceremonial cacao</h1></div></section>
  <section class="band"><div class="wrap sch"><p>Hot chocolate from pure cacao. Rich, creamy and warm with spices.</p>
   <h2>What you need</h2><div class="ezc" style="margin:0 0 12px"><button type="button" id="cc-m" aria-label="Fewer cups">−</button><b class="mtn" id="cc-n" aria-live="polite">1</b><button type="button" id="cc-p" aria-label="More cups">+</button><span class="mut" id="cc-l">cup</span></div><div class="facts" id="cc-f"></div>
   <h2>Pick your spices, if you like</h2><div id="cc-s"></div>
   <h2>How to make it</h2><ol class="gls">${steps.map((t, i) => `<li><span class="tm">${i + 1}</span><span>${t}</span></li>`).join('')}</ol>
   <h2>No milk frother?</h2><ol class="gls">${hand.map((t, i) => `<li><span class="tm">${i + 1}</span><span>${t}</span></li>`).join('')}</ol>
   <h2>Every origin tastes different</h2><ul class="dots">${from.map(x => `<li>${x}</li>`).join('')}</ul>
   <h2>Not quite right?</h2>${tips.map(([a, x]) => `<p class="eztip"><b>${a}.</b> ${x}</p>`).join('')}
   <p class="hint">This much pure cacao can keep you awake, so don’t drink it late in the evening. Do you take antidepressants, or do you have a heart condition? Ask your doctor first. Pregnant? Keep it to a small cup.</p></div></section>`;
  const q = x => app.querySelector(x),
    draw = () => {
      q('#cc-n').textContent = n;
      q('#cc-l').textContent = n > 1 ? 'cups' : 'cup';
      q('#cc-m').disabled = n < 2;
      q('#cc-p').disabled = n >= top;
      q('#cc-f').innerHTML = [
        ['Cacao', 20 * n + ' g'],
        ['Milk or oat milk', 200 * n + ' ml']
      ]
        .map(([a, x]) => `<div><small>${a}</small><b>${x}</b></div>`)
        .join('');
      q('#cc-s').innerHTML = mix()
        .map(([a, x]) => `<p class="eztip"><b>${a}:</b> ${x}</p>`)
        .join('');
    };
  q('#cc-m').onclick = () => {
    n--;
    draw();
  };
  q('#cc-p').onclick = () => {
    n++;
    draw();
  };
  draw();
}
