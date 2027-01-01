// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Brew methods, grinders with their scales, and espresso machines with a built-in grinder

/* ---------- reference data (easy to extend) ---------- */
// ratio = grams of coffee per litre of water
const METHODS = {
  aeropress: { name: 'AeroPress', ratio: 55, serving: 200, temp: 99, grind: 'Medium-fine' },
  v60: { name: 'V60', ratio: 60, serving: 250, temp: 100, grind: 'Medium-fine' },
  moccamaster: { name: 'Filter machine', ratio: 60, serving: 250, temp: null, grind: 'Medium', maxCups: 5 },
  frenchpress: { name: 'French press', ratio: 60, serving: 250, temp: 100, grind: 'Medium' },
  chemex: { name: 'Chemex', ratio: 60, serving: 250, temp: 99, grind: 'Medium-coarse' },
  kalita: { name: 'Kalita Wave', ratio: 60, serving: 250, temp: 98, grind: 'Medium-fine' },
  moka: { name: 'Moka pot', ratio: 100, serving: 150, temp: null, grind: 'Fine' },
  phin: { name: 'Vietnamese phin', ratio: 200, serving: 100, temp: 95, grind: 'Medium-fine' },
  espresso: { name: 'Espresso machine', ratio: 500, serving: 36, temp: 93, grind: 'Fine' },
  switch: { name: 'Hario Switch', ratio: 83, serving: 240, temp: 100, grind: 'Medium-fine' },
  clever: { name: 'Clever Dripper', ratio: 67, serving: 300, temp: 100, grind: 'Coarse' },
  cone: { name: 'Filter cone', ratio: 60, serving: 250, temp: 98, grind: 'Medium-fine' },
  origami: { name: 'Origami', ratio: 62, serving: 340, temp: 98, grind: 'Medium-fine' },
  orea: { name: 'Orea', ratio: 60, serving: 200, temp: 99, grind: 'Medium-fine' },
  siphon: { name: 'Siphon', ratio: 67, serving: 300, temp: null, grind: 'Medium' },
  oxo: { name: 'OXO Rapid Brewer', ratio: 125, serving: 160, temp: 100, grind: 'Fine' },
  cezve: { name: 'Cezve', ratio: 100, serving: 70, temp: null, grind: 'Very fine' },
  coldbrew: { name: 'Cold brew', ratio: 100, serving: 250, temp: null, grind: 'Coarse' },
  other: { name: 'Other', ratio: 60, serving: 250, temp: null, grind: '' }
};
/* Grinders. Each scale lists dial positions from finest to coarsest.
   Starting ranges (Dec 2026) combine the maker's guide where there is one with Honest Coffee Guide's
   per-grinder charts and retailer guides (see GSRC). They are starting points: taste decides. */
const dotted = (n, b) => {
  const a = [];
  for (let i = 1; i <= n; i++) {
    a.push({ m: String(i), l: String(i) });
    if (i < n) for (let j = 1; j <= b; j++) a.push({ m: '•', l: i + '.' + j });
  }
  return a;
};
/* a dial you read to one decimal, and one that counts down (KitchenAid: a high number is fine) */
const tenths = (lo, hi) => {
  const a = [];
  for (let i = lo * 10; i <= hi * 10; i++) a.push({ m: i % 10 ? '' : String(i / 10), l: String(i / 10) });
  return a;
};
const down = n => {
  const a = [];
  for (let i = n; i >= 1; i--) a.push({ m: i % 5 ? '' : String(i), l: String(i) });
  return a;
};
/* half steps: the KitchenAid Artisan counts down from 8, the Eureka knob has 0 to 5.5 per turn, written as turn+number (1+4 = one turn and number 4) */
const halves = (lo, hi) => {
  const a = [];
  for (let i = lo * 2; i <= hi * 2; i++) a.push({ m: i % 2 ? '' : String(i / 2), l: String(i / 2) });
  return a;
};
const turns = n => {
  const a = [];
  for (let i = 0; i <= n * 12; i++) {
    const t = Math.floor(i / 12),
      x = (i % 12) / 2;
    a.push({ m: x % 1 ? '' : String(x), l: (t ? t + '+' : '') + x });
  }
  return a;
};
/* Wilfa Svart: an unnumbered ring of dots with five method names (STEEP, FRENCH PRESS, FILTER, AEROPRESS, MOCCA).
   Retailers list "5 grind settings with 32 steps in between", so we number 37 dots, 1 = finest. */
const SVART = {
  t: 'zones',
  n: 37,
  flip: true,
  zones: [
    { name: 'MOCCA', from: 1, to: 5 },
    { name: 'AEROPRESS', from: 6, to: 14 },
    { name: 'FILTER', from: 15, to: 23 },
    { name: 'FRENCH PRESS', from: 24, to: 32 },
    { name: 'STEEP', from: 33, to: 37 }
  ]
};
const GSRC = {
  opus2: [
    "Fellow's Opus 2 guide",
    'https://cdn.shopify.com/s/files/1/0057/6235/1219/files/Fellow_Opus2_GTKYG_789-00283_D.pdf'
  ],
  balance: ["Wilfa's manual", 'https://wilfa.com/cdn/shop/files/cg1x-275_20_01.pdf'],
  ka: ["KitchenAid's manual", 'https://manualslib.com/manual/1360675/Kitchenaid-5kcg0702.html?page=6'],
  bch: ['Brew Coffee Home', 'https://www.brewcoffeehome.com/mavo-phantox-pro-manual-coffee-grinder-review/'],
  cm: ['Coffee Master', 'https://coffeemaster.app/guides/eureka-mignon-specialita-grind-settings'],
  hcg: ['Honest Coffee Guide', 'https://honestcoffeeguide.com/coffee-grind-size-chart/'],
  ap: [
    'AeroPress grind cheatsheet',
    'https://cdn.shopify.com/s/files/1/2417/1627/files/AeroPress-Grind-Guide-Cheatsheet.pdf'
  ],
  bb: ['Basic Barista', 'https://thebasicbarista.com/blogs/topics/comandante-grind-size-chart'],
  fellow: ["Fellow's Ode guide", 'https://www.maxicoffee.com/images/pdf/Ode_Gen2_GTKYG_V5%20-%20Copie.pdf'],
  opus: [
    "Fellow's Opus guide",
    'https://manuals.plus/m/9905d676fc642cc2b34c39160df3764690f4a036fafc0877a51abedfa6edfe17'
  ],
  wilfa: ["Wilfa's manual", 'https://www.manualslib.com/manual/2051277/Wilfa-Uniform.html?page=57'],
  niche: [
    "Niche's guide",
    'https://www.nichecoffee.co.uk/blogs/exploring-coffee/the-ultimate-grind-size-guide-for-niche-grinders'
  ],
  baratza: ["Baratza's settings", 'https://support.clivecoffee.com/baratza-recommended-grinder-settings'],
  nb: [
    'Neighbourhood Café Lisbon',
    'https://www.neighbourhoodlisbon.com/blog/neighbourhood-coffee-guide-dialling-your-wilfa-at-home'
  ],
  ar: ['Adams + Russell', 'https://www.adamsandrussell.co.uk/product/wilfa-svart-coffee-grinder/'],
  '1z': ['1Zpresso', 'https://1zpresso.coffee/zp6-special'],
  df: ['DF64 grind chart', 'https://cdn.shopify.com/s/files/1/0774/3632/2009/files/1_DF64_Grind_Size_US.pdf']
};
const ESP_START = {
  'eureka-specialita': ['1', '4'],
  'fellow-opus-2': ['0.2', '1.5'],
  'baratza-encore-esp-pro': ['20', '30'],
  'mavo-phantox-pro': ['2', '3.5'],
  'comandante-c60': ['11', '18'],
  'sage-dose-control-pro': ['6', '14'],
  'kitchenaid-artisan': ['8', '7.5'],
  comandante: ['8', '13'],
  '1z-k-ultra': ['0.2.5', '0.4.0'],
  'fellow-opus': ['1', '2'],
  'baratza-encore-esp': ['5', '12'],
  'wilfa-uniform': ['2', '8'],
  'df64-gen2': ['10', '16'],
  'niche-zero': ['12', '20'],
  '1zpresso-jx-pro': ['1.2.0', '1.8.0'],
  '1zpresso-j-ultra': ['0.9.0', '1.3.0'],
  'kingrinder-k6': ['20', '35'],
  'porlex-mini-ii': ['4', '6'],
  'baratza-vario': ['1', '2'],
  'breville-sage-smart-grinder-pro': ['6', '14'],
  'varia-vs3': ['1', '3'],
  'mahlk-nig-x54': ['3', '7'],
  '1zpresso-x-ultra': ['0.4.1', '1.0.9'],
  '1zpresso-k-max': ['0.2.6', '0.4.3'],
  '1zpresso-j-max': ['0.7.8', '1.4.1'],
  'timemore-c3-esp': ['0.6.1', '1.0.1'],
  'kingrinder-k2': ['28', '47'],
  'kinu-m47-phoenix': ['1.3', '2.1'],
  'comandante-x25': ['8', '13'],
  'baratza-sette-270': ['1', '6'],
  'timemore-sculptor-064s': ['0', '2'],
  'timemore-sculptor-078s': ['0', '2'],
  df54: ['11', '27'],
  df83: ['11', '26'],
  'kitchenaid-5kcg8433': ['70', '62'],
  'smeg-cgf11': ['0', '3'],
  'option-o-lagom-mini': ['21', '34'],
  'option-o-lagom-casa': ['0.4.4', '0.7.3'],
  'varia-vs6': ['1', '4'],
  'mahlkonig-ek43': ['1.4', '3.7'],
  'option-o-lagom-p64': ['0', '1']
};
const ESP_OK = [];
const GRINDERS = [
  {
    id: 'comandante',
    top: 1,
    name: 'Comandante C40 MK4',
    kind: 'Hand',
    scale: { t: 'clicks', max: 40 },
    unit: 'clicks',
    step: 2,
    how: 'Count clicks from fully closed: turn the knob clockwise until it stops, then count back.',
    start: {
      aeropress: ['14', '20'],
      v60: ['20', '26'],
      moccamaster: ['22', '28'],
      frenchpress: ['30', '36'],
      chemex: ['24', '30'],
      kalita: ['21', '26'],
      moka: ['14', '18']
    },
    src: ['hcg', 'ap', 'bb']
  },
  {
    id: '1z-k-ultra',
    top: 1,
    name: '1Zpresso K-Ultra',
    kind: 'Hand',
    scale: { t: 'rnt', nums: 10, ticks: 10, rot: 2 },
    step: 5,
    how: 'External dial: 10 numbers per turn, 10 ticks per number. Written as turn.number.tick, so 0.6.5 is number 6 plus 5 ticks on the first turn.',
    start: {
      aeropress: ['0.5.0', '0.7.0'],
      v60: ['0.6.0', '0.8.0'],
      moccamaster: ['0.7.0', '0.9.0'],
      frenchpress: ['0.9.0', '1.0.0'],
      chemex: ['0.7.0', '0.9.0'],
      kalita: ['0.6.5', '0.8.0'],
      moka: ['0.4.5', '0.5.5']
    },
    src: ['hcg']
  },
  {
    id: '1z-zp6',
    top: 1,
    name: '1Zpresso ZP6 Special',
    kind: 'Hand',
    scale: { t: 'rnt', nums: 9, ticks: 10, rot: 1 },
    step: 5,
    how: 'External dial: numbers 0 to 8, 10 ticks per number (90 clicks in one turn). Written as number.tick, so 4.5 is number 4 plus 5 ticks.',
    start: {
      aeropress: ['3.0', '4.5'],
      v60: ['3.5', '5.0'],
      moccamaster: ['4.5', '6.0'],
      frenchpress: ['6.5', '8.5'],
      chemex: ['4.5', '6.0'],
      kalita: ['4.0', '5.0'],
      moka: ['2.0', '3.0']
    },
    src: ['hcg', '1z']
  },
  {
    id: 'fellow-ode2',
    top: 1,
    name: 'Fellow Ode Gen 2',
    kind: 'Electric',
    scale: { t: 'marks', marks: dotted(11, 2) },
    step: 1,
    how: 'Dial 1 (fine) to 11 (coarse) with two dots between each number: 31 steps. 4.1 means the first dot after 4.',
    start: {
      aeropress: ['3', '5'],
      v60: ['4', '6'],
      moccamaster: ['7', '9'],
      frenchpress: ['8', '10'],
      chemex: ['5', '7'],
      kalita: ['4', '6'],
      moka: ['2', '3']
    },
    src: ['fellow', 'hcg']
  },
  {
    id: 'fellow-opus',
    top: 1,
    name: 'Fellow Opus',
    kind: 'Electric',
    scale: { t: 'marks', marks: dotted(11, 3) },
    step: 1,
    how: 'Outer dial 1 (fine) to 11 (coarse) with three dots between: 41 steps. The inner ring adds fine steps, mostly for espresso.',
    start: {
      aeropress: ['2', '4'],
      v60: ['4', '6'],
      moccamaster: ['7', '9'],
      frenchpress: ['9', '11'],
      chemex: ['5', '7'],
      kalita: ['4', '6'],
      moka: ['2.2', '3']
    },
    src: ['opus', 'hcg']
  },
  {
    id: 'baratza-encore-esp',
    top: 1,
    name: 'Baratza Encore ESP',
    kind: 'Electric',
    scale: { t: 'num', min: 1, max: 40 },
    step: 2,
    how: 'Numbered 1 to 40. 1 to 20 are small espresso steps, 21 to 40 bigger filter steps.',
    start: {
      aeropress: ['16', '22'],
      v60: ['20', '25'],
      moccamaster: ['24', '28'],
      frenchpress: ['30', '38'],
      chemex: ['24', '29'],
      kalita: ['21', '25'],
      moka: ['12', '17']
    },
    src: ['hcg']
  },
  {
    id: 'wilfa-uniform',
    top: 1,
    name: 'Wilfa Uniform',
    kind: 'Electric',
    scale: { t: 'num', min: 1, max: 41 },
    step: 1,
    how: '41 numbered settings, 1 is finest.',
    start: {
      aeropress: ['14', '20'],
      v60: ['16', '22'],
      moccamaster: ['22', '28'],
      frenchpress: ['30', '36'],
      chemex: ['20', '26'],
      kalita: ['17', '22'],
      moka: ['8', '12']
    },
    src: ['wilfa', 'hcg']
  },
  {
    id: 'df64-gen2',
    top: 1,
    name: 'DF64 Gen 2 (Turin)',
    kind: 'Electric',
    scale: { t: 'num', min: 0, max: 90 },
    step: 3,
    how: 'Stepless dial numbered 0 to 90; 0 is where the burrs touch. You can stop between numbers.',
    start: {
      aeropress: ['30', '45'],
      v60: ['40', '55'],
      moccamaster: ['50', '60'],
      frenchpress: ['70', '85'],
      chemex: ['50', '60'],
      kalita: ['45', '55'],
      moka: ['20', '30']
    },
    src: ['df']
  },
  {
    id: 'eureka-specialita',
    top: 1,
    name: 'Eureka Mignon Specialita',
    kind: 'Electric',
    scale: { t: 'marks', marks: turns(4) },
    words: 1,
    step: 1,
    how: 'Stepless knob with 6 numbers per turn. Count from where the burrs touch: 1+4 is one full turn plus number 4. Clockwise is finer. Only change it while it grinds.',
    start: {
      aeropress: ['5', '1+1.5'],
      v60: ['1+0.5', '1+3'],
      moccamaster: ['1+2', '1+4.5'],
      frenchpress: ['2+3', '3+1'],
      chemex: ['1+2.5', '1+5'],
      kalita: ['1+1.5', '1+3.5'],
      moka: ['5', '1+1']
    },
    src: ['hcg', 'cm']
  },
  {
    id: 'niche-zero',
    top: 1,
    name: 'Niche Zero',
    kind: 'Electric',
    scale: { t: 'num', min: 0, max: 50 },
    step: 2,
    how: 'Stepless dial numbered 0 to 50. The blank part of the ring after 50 goes even coarser.',
    start: {
      aeropress: ['30', '35'],
      v60: ['36', '44'],
      moccamaster: ['42', '48'],
      frenchpress: ['46', '50'],
      chemex: ['40', '46'],
      kalita: ['37', '43'],
      moka: ['20', '28']
    },
    src: ['niche', 'hcg']
  },
  {
    id: 'wilfa-svart',
    name: 'Wilfa Svart',
    kind: 'Electric',
    scale: SVART,
    step: 1,
    how: 'No numbers on the grinder: a ring of dots with five method names, from STEEP (coarse) to MOCCA (fine), and about 8 dots between names. We count the dots 1 to 37 from the fine end so you can note your spot.',
    start: {
      aeropress: ['7', '9'],
      v60: ['10', '13'],
      moccamaster: ['17', '21'],
      frenchpress: ['22', '28'],
      chemex: ['14', '18'],
      kalita: ['11', '14'],
      moka: ['3', '6']
    },
    src: ['nb', 'hcg', 'ar']
  },
  {
    id: 'timemore-chestnut-c3',
    name: 'Timemore Chestnut C3',
    kind: 'Hand',
    scale: { t: 'clicks', max: 30 },
    unit: 'clicks',
    step: 1,
    how: 'Count clicks from fully closed. Don’t go below about 6 clicks, it can dull the burrs.',
    start: {
      aeropress: ['12', '16'],
      v60: ['14', '18'],
      moccamaster: ['16', '19'],
      frenchpress: ['20', '25'],
      chemex: ['16', '20'],
      kalita: ['14', '17'],
      moka: ['10', '13']
    },
    src: ['hcg', 'bb', 'ap']
  },
  {
    id: '1zpresso-jx-pro',
    name: '1Zpresso JX-Pro',
    kind: 'Hand',
    scale: { t: 'rnt', nums: 10, ticks: 4, rot: 5 },
    step: 2,
    how: 'External dial: numbers 0 to 9 with 4 ticks each, 40 clicks per turn. Written as turn.number.tick from fully closed.',
    start: {
      aeropress: ['2.0.0', '2.5.0'],
      v60: ['2.4.0', '3.2.0'],
      moccamaster: ['2.8.0', '3.4.0'],
      frenchpress: ['3.8.0', '4.6.0'],
      chemex: ['2.8.0', '3.4.0'],
      kalita: ['2.4.0', '3.0.0'],
      moka: ['1.9.0', '2.4.0']
    },
    src: ['hcg']
  },
  {
    id: '1zpresso-j-ultra',
    name: '1Zpresso J-Ultra',
    kind: 'Hand',
    scale: { t: 'rnt', nums: 10, ticks: 10, rot: 5 },
    step: 5,
    how: 'External dial: numbers 0 to 9 with 10 ticks each, 100 clicks per turn. Written as turn.number.tick from fully closed.',
    start: {
      aeropress: ['1.4.0', '2.0.0'],
      v60: ['1.8.0', '2.4.0'],
      moccamaster: ['2.2.0', '2.8.0'],
      frenchpress: ['3.0.0', '4.0.0'],
      chemex: ['2.2.0', '2.8.0'],
      kalita: ['1.9.0', '2.4.0'],
      moka: ['1.4.0', '1.8.0']
    },
    src: ['hcg']
  },
  {
    id: 'kingrinder-k6',
    name: 'Kingrinder K6',
    kind: 'Hand',
    scale: { t: 'clicks', max: 160 },
    unit: 'clicks',
    step: 5,
    how: 'Count all clicks from fully closed. One full turn is 60 clicks, so 1 turn plus 20 is 80 clicks.',
    start: {
      aeropress: ['50', '70'],
      v60: ['60', '80'],
      moccamaster: ['70', '90'],
      frenchpress: ['100', '130'],
      chemex: ['70', '90'],
      kalita: ['60', '75'],
      moka: ['45', '60']
    },
    src: ['hcg']
  },
  {
    id: 'hario-skerton-pro',
    name: 'Hario Skerton Pro',
    kind: 'Hand',
    scale: { t: 'clicks', max: 15 },
    unit: 'clicks',
    step: 1,
    how: 'Count clicks from fully closed.',
    start: {
      aeropress: ['3', '5'],
      v60: ['4', '6'],
      moccamaster: ['5', '7'],
      frenchpress: ['7', '9'],
      chemex: ['5', '7'],
      kalita: ['4', '6'],
      moka: ['2', '3']
    },
    src: ['hcg', 'ap']
  },
  {
    id: 'porlex-mini-ii',
    name: 'Porlex Mini II',
    kind: 'Hand',
    scale: { t: 'clicks', max: 24 },
    unit: 'clicks',
    step: 1,
    how: 'Count clicks from fully closed.',
    start: {
      aeropress: ['8', '11'],
      v60: ['9', '12'],
      moccamaster: ['11', '14'],
      frenchpress: ['14', '18'],
      chemex: ['11', '14'],
      kalita: ['9', '12'],
      moka: ['7', '9']
    },
    src: ['hcg']
  },
  {
    id: 'niche-duo',
    name: 'Niche Duo',
    kind: 'Electric',
    scale: { t: 'num', min: 0, max: 50 },
    step: 2,
    how: 'Stepless dial numbered 0 to 50 (filter burrs).',
    start: {
      aeropress: ['22', '28'],
      v60: ['32', '40'],
      moccamaster: ['38', '45'],
      frenchpress: ['45', '50'],
      chemex: ['38', '44'],
      kalita: ['33', '40'],
      moka: ['12', '18']
    },
    src: ['niche']
  },
  {
    id: 'baratza-encore',
    name: 'Baratza Encore',
    kind: 'Electric',
    scale: { t: 'num', min: 1, max: 40 },
    step: 2,
    how: 'Numbered 1 (fine) to 40 (coarse).',
    start: {
      aeropress: ['10', '14'],
      v60: ['14', '18'],
      moccamaster: ['16', '20'],
      frenchpress: ['26', '30'],
      chemex: ['18', '22'],
      kalita: ['15', '18'],
      moka: ['8', '12']
    },
    src: ['baratza', 'hcg', 'ap']
  },
  {
    id: 'baratza-virtuoso-',
    name: 'Baratza Virtuoso+',
    kind: 'Electric',
    scale: { t: 'num', min: 1, max: 40 },
    step: 2,
    how: 'Numbered 1 (fine) to 40 (coarse).',
    start: {
      aeropress: ['10', '14'],
      v60: ['14', '18'],
      moccamaster: ['16', '20'],
      frenchpress: ['26', '30'],
      chemex: ['18', '22'],
      kalita: ['15', '18'],
      moka: ['8', '12']
    },
    src: ['baratza', 'hcg']
  },
  {
    id: 'baratza-vario',
    name: 'Baratza Vario',
    kind: 'Electric',
    scale: { t: 'num', min: 1, max: 10 },
    unit: 'macro',
    step: 1,
    how: 'Left lever is macro 1 to 10, right lever micro A to W. Note the macro number here and the micro letter in your notes (most filter brews sit around micro M).',
    start: {
      aeropress: ['3', '4'],
      v60: ['4', '6'],
      moccamaster: ['6', '7'],
      frenchpress: ['9', '10'],
      chemex: ['7', '9'],
      kalita: ['5', '6'],
      moka: ['2', '3']
    },
    src: ['baratza']
  },
  {
    id: 'breville-sage-smart-grinder-pro',
    name: 'Breville / Sage Smart Grinder Pro',
    kind: 'Electric',
    scale: { t: 'num', min: 1, max: 60 },
    step: 2,
    how: '60 numbered settings, 1 is finest.',
    start: {
      aeropress: ['25', '35'],
      v60: ['30', '40'],
      moccamaster: ['38', '46'],
      frenchpress: ['50', '58'],
      chemex: ['40', '48'],
      kalita: ['32', '40'],
      moka: ['18', '24']
    },
    src: ['hcg']
  },
  {
    id: 'timemore-sculptor-078',
    name: 'Timemore Sculptor 078',
    kind: 'Electric',
    scale: { t: 'num', min: 0, max: 18 },
    step: 0.5,
    how: 'Stepless dial numbered 0 to 18. A lower number is finer.',
    start: {
      aeropress: ['2', '4'],
      v60: ['3', '5'],
      moccamaster: ['4', '6'],
      frenchpress: ['8', '12'],
      chemex: ['4', '6'],
      kalita: ['3', '5'],
      moka: ['1', '2']
    },
    src: ['hcg']
  },
  {
    id: 'oxo-brew-conical',
    name: 'OXO Brew Conical',
    kind: 'Electric',
    scale: { t: 'num', min: 1, max: 15 },
    step: 1,
    how: '15 main settings, 1 is finest.',
    start: {
      aeropress: ['5', '7'],
      v60: ['6', '8'],
      moccamaster: ['8', '10'],
      frenchpress: ['12', '15'],
      chemex: ['8', '10'],
      kalita: ['6', '8'],
      moka: ['4', '5']
    },
    src: ['hcg']
  },
  {
    id: 'varia-vs3',
    name: 'Varia VS3',
    kind: 'Electric',
    scale: { t: 'num', min: 0, max: 19 },
    step: 0.5,
    how: 'Stepless dial numbered 0 to 19 (Gen 2).',
    start: {
      aeropress: ['4', '6'],
      v60: ['5', '7'],
      moccamaster: ['6', '8'],
      frenchpress: ['9', '13'],
      chemex: ['6', '8'],
      kalita: ['5', '7'],
      moka: ['3', '5']
    },
    src: ['hcg']
  },
  {
    id: 'mahlk-nig-x54',
    name: 'Mahlkönig X54',
    kind: 'Electric',
    scale: { t: 'num', min: 1, max: 35 },
    step: 1,
    how: 'Numbered dial, 1 is finest.',
    start: {
      aeropress: ['12', '18'],
      v60: ['14', '20'],
      moccamaster: ['18', '24'],
      frenchpress: ['25', '32'],
      chemex: ['18', '24'],
      kalita: ['15', '20'],
      moka: ['8', '12']
    },
    src: ['hcg']
  },
  /* 23 Dec: settings from Honest Coffee Guide, narrowed to the same part of its ranges as the grinders above */
  {
    id: '1zpresso-q-air',
    name: '1Zpresso Q Air',
    kind: 'Hand',
    scale: { t: 'rnt', nums: 10, ticks: 3, rot: 4 },
    step: 2,
    how: 'External dial: 10 numbers per turn, 3 clicks per number. Written as turn.number.click, counted from fully closed.',
    start: {
      aeropress: ['1.1.0', '1.6.0'],
      v60: ['1.6.0', '2.0.2'],
      moccamaster: ['1.7.2', '2.2.1'],
      frenchpress: ['2.4.0', '2.9.0'],
      chemex: ['1.9.0', '2.4.0'],
      kalita: ['1.6.2', '2.0.2'],
      moka: ['1.0.2', '1.4.0']
    },
    src: ['hcg']
  },
  {
    id: '1zpresso-x-ultra',
    name: '1Zpresso X-Ultra',
    kind: 'Hand',
    scale: { t: 'rnt', nums: 6, ticks: 10, rot: 4 },
    step: 5,
    how: 'External dial: 6 numbers per turn, 10 clicks per number. Written as turn.number.click, counted from fully closed.',
    start: {
      aeropress: ['1.1.4', '1.4.7'],
      v60: ['1.4.7', '2.2.0'],
      moccamaster: ['1.5.8', '2.3.1'],
      frenchpress: ['2.4.2', '3.1.5'],
      chemex: ['2.0.9', '2.4.2'],
      kalita: ['1.5.3', '2.2.0'],
      moka: ['1.1.2', '1.3.4']
    },
    src: ['hcg']
  },
  {
    id: '1zpresso-k-max',
    name: '1Zpresso K-Max',
    kind: 'Hand',
    scale: { t: 'rnt', nums: 9, ticks: 10, rot: 2 },
    step: 5,
    how: 'External dial: 9 numbers per turn, 10 clicks per number. Written as turn.number.click, counted from fully closed.',
    start: {
      aeropress: ['0.4.7', '0.6.7'],
      v60: ['0.6.7', '0.8.8'],
      moccamaster: ['0.7.4', '1.0.5'],
      frenchpress: ['1.1.1', '1.3.2'],
      chemex: ['0.8.1', '1.1.1'],
      kalita: ['0.7.1', '0.8.8'],
      moka: ['0.4.5', '0.5.8']
    },
    src: ['hcg']
  },
  {
    id: '1zpresso-j-max',
    name: '1Zpresso J-Max',
    kind: 'Hand',
    scale: { t: 'rnt', nums: 9, ticks: 10, rot: 5 },
    step: 10,
    how: 'External dial: 9 numbers per turn, 10 clicks per number. Written as turn.number.click, counted from fully closed.',
    start: {
      aeropress: ['1.5.1', '2.2.4'],
      v60: ['2.2.4', '2.8.7'],
      moccamaster: ['2.4.5', '3.1.8'],
      frenchpress: ['3.3.9', '4.1.2'],
      chemex: ['2.6.6', '3.3.9'],
      kalita: ['2.3.5', '2.8.7'],
      moka: ['1.4.7', '1.8.9']
    },
    src: ['hcg']
  },
  {
    id: 'timemore-c2',
    name: 'Timemore Chestnut C2',
    kind: 'Hand',
    scale: { t: 'clicks', max: 30 },
    unit: 'clicks',
    step: 1,
    how: 'Count clicks from fully closed.',
    start: {
      aeropress: ['12', '17'],
      v60: ['17', '22'],
      moccamaster: ['19', '24'],
      frenchpress: ['26', '30'],
      chemex: ['20', '26'],
      kalita: ['18', '22'],
      moka: ['12', '16']
    },
    src: ['hcg']
  },
  {
    id: 'timemore-c3-esp',
    name: 'Timemore Chestnut C3 ESP',
    kind: 'Hand',
    scale: { t: 'rnt', nums: 10, ticks: 3, rot: 3 },
    step: 2,
    how: 'External dial: 10 numbers per turn, 3 clicks per number. Written as turn.number.click, counted from fully closed.',
    start: {
      aeropress: ['1.1.1', '1.6.0'],
      v60: ['1.6.0', '2.1.0'],
      moccamaster: ['1.7.2', '2.2.2'],
      frenchpress: ['2.4.1', '2.9.0'],
      chemex: ['1.9.1', '2.4.1'],
      kalita: ['1.7.0', '2.1.0'],
      moka: ['1.1.0', '1.4.0']
    },
    src: ['hcg']
  },
  {
    id: 'kingrinder-k2',
    name: 'Kingrinder K2',
    kind: 'Hand',
    scale: { t: 'clicks', max: 140 },
    unit: 'clicks',
    step: 5,
    how: 'Count all clicks from fully closed.',
    start: {
      aeropress: ['51', '73'],
      v60: ['73', '96'],
      moccamaster: ['81', '104'],
      frenchpress: ['111', '134'],
      chemex: ['88', '111'],
      kalita: ['77', '96'],
      moka: ['49', '64']
    },
    src: ['hcg']
  },
  {
    id: 'kingrinder-p2',
    name: 'Kingrinder P2',
    kind: 'Hand',
    scale: { t: 'clicks', max: 130 },
    unit: 'clicks',
    step: 3,
    how: 'Count all clicks from fully closed.',
    start: {
      aeropress: ['35', '50'],
      v60: ['50', '66'],
      moccamaster: ['55', '71'],
      frenchpress: ['76', '91'],
      chemex: ['61', '76'],
      kalita: ['53', '66'],
      moka: ['34', '44']
    },
    src: ['hcg']
  },
  {
    id: 'kinu-m47-phoenix',
    name: 'Kinu M47 Phoenix',
    kind: 'Hand',
    scale: { t: 'marks', marks: tenths(0, 9) },
    step: 2,
    how: 'Count full turns from fully closed, then the tenths of a turn: 3.5 is three and a half turns.',
    start: {
      aeropress: ['2.3', '3.3'],
      v60: ['3.3', '4.3'],
      moccamaster: ['3.6', '4.6'],
      frenchpress: ['4.9', '5.9'],
      chemex: ['3.9', '4.9'],
      kalita: ['3.5', '4.3'],
      moka: ['2', '2.6']
    },
    src: ['hcg']
  },
  {
    id: 'hario-mini-slim-pro',
    name: 'Hario Mini Mill Slim Pro',
    kind: 'Hand',
    scale: { t: 'clicks', max: 20 },
    unit: 'clicks',
    step: 1,
    how: 'Count clicks from fully closed.',
    start: {
      aeropress: ['4', '6'],
      v60: ['6', '9'],
      moccamaster: ['7', '10'],
      frenchpress: ['11', '13'],
      chemex: ['8', '11'],
      kalita: ['7', '9'],
      moka: ['4', '6']
    },
    src: ['hcg']
  },
  {
    id: 'javapresse',
    name: 'JavaPresse Manual Grinder',
    kind: 'Hand',
    scale: { t: 'clicks', max: 20 },
    unit: 'clicks',
    step: 1,
    how: 'Count clicks from fully closed.',
    start: {
      aeropress: ['5', '7'],
      v60: ['7', '9'],
      moccamaster: ['8', '10'],
      frenchpress: ['11', '13'],
      chemex: ['8', '11'],
      kalita: ['7', '9'],
      moka: ['4', '5']
    },
    src: ['hcg']
  },
  {
    id: 'comandante-x25',
    name: 'Comandante X25 Trailmaster',
    kind: 'Hand',
    scale: { t: 'clicks', max: 40 },
    unit: 'clicks',
    step: 2,
    how: 'Count clicks from fully closed.',
    start: {
      aeropress: ['14', '20'],
      v60: ['20', '26'],
      moccamaster: ['22', '28'],
      frenchpress: ['30', '36'],
      chemex: ['24', '30'],
      kalita: ['21', '26'],
      moka: ['14', '18']
    },
    src: ['hcg']
  },
  {
    id: 'fellow-ode1',
    name: 'Fellow Ode Gen 1',
    kind: 'Electric',
    scale: { t: 'marks', marks: dotted(11, 2) },
    step: 1,
    how: 'Dial 1 (fine) to 11 (coarse) with two dots between each number. 4.1 means the first dot after 4.',
    start: {
      aeropress: ['1', '1.1'],
      v60: ['1', '2.2'],
      moccamaster: ['1.1', '3.1'],
      frenchpress: ['4', '6'],
      chemex: ['2', '4'],
      kalita: ['1', '2.2'],
      moka: ['1', '1.2']
    },
    src: ['hcg']
  },
  {
    id: 'baratza-sette-270',
    name: 'Baratza Sette 270',
    kind: 'Electric',
    scale: { t: 'num', min: 1, max: 31 },
    step: 1,
    how: 'Numbered 1 (fine) to 31 (coarse). The letters A to I on the second ring are fine steps: leave them in the middle for filter coffee.',
    start: {
      aeropress: ['7', '14'],
      v60: ['14', '21'],
      moccamaster: ['16', '23'],
      frenchpress: ['25', '31'],
      chemex: ['18', '25'],
      kalita: ['15', '21'],
      moka: ['7', '11']
    },
    src: ['hcg']
  },
  {
    id: 'timemore-sculptor-064s',
    name: 'Timemore Sculptor 064S',
    kind: 'Electric',
    scale: { t: 'num', min: 0, max: 16 },
    step: 1,
    how: 'Stepless dial numbered 0 to 16.',
    start: {
      aeropress: ['3', '6'],
      v60: ['6', '9'],
      moccamaster: ['7', '11'],
      frenchpress: ['12', '15'],
      chemex: ['8', '12'],
      kalita: ['7', '9'],
      moka: ['2', '4']
    },
    src: ['hcg']
  },
  {
    id: 'timemore-sculptor-078s',
    name: 'Timemore Sculptor 078S',
    kind: 'Electric',
    scale: { t: 'num', min: 0, max: 18 },
    step: 1,
    how: 'Stepless dial numbered 0 to 18.',
    start: {
      aeropress: ['3', '5'],
      v60: ['5', '8'],
      moccamaster: ['6', '9'],
      frenchpress: ['10', '13'],
      chemex: ['7', '10'],
      kalita: ['6', '8'],
      moka: ['2', '3']
    },
    src: ['hcg']
  },
  {
    id: 'df54',
    name: 'DF54 (Turin)',
    kind: 'Electric',
    scale: { t: 'num', min: 0, max: 90 },
    step: 3,
    how: 'Stepless dial numbered 0 to 90. You can stop between numbers.',
    start: {
      aeropress: ['30', '49'],
      v60: ['49', '68'],
      moccamaster: ['55', '74'],
      frenchpress: ['80', '90'],
      chemex: ['62', '80'],
      kalita: ['52', '68'],
      moka: ['29', '41']
    },
    src: ['hcg']
  },
  {
    id: 'df83',
    name: 'DF83 (Turin)',
    kind: 'Electric',
    scale: { t: 'num', min: 0, max: 90 },
    step: 3,
    how: 'Stepless dial numbered 0 to 90. You can stop between numbers.',
    start: {
      aeropress: ['28', '46'],
      v60: ['46', '64'],
      moccamaster: ['52', '70'],
      frenchpress: ['76', '90'],
      chemex: ['58', '76'],
      kalita: ['49', '64'],
      moka: ['27', '38']
    },
    src: ['hcg']
  },
  {
    id: 'delonghi-kg79',
    name: 'De’Longhi KG79 / KG89',
    kind: 'Electric',
    scale: { t: 'clicks', max: 16 },
    unit: 'clicks',
    step: 1,
    how: 'Turn the dial to its finest setting and count the clicks from there.',
    start: {
      aeropress: ['0', '3'],
      v60: ['3', '6'],
      moccamaster: ['4', '7'],
      frenchpress: ['8', '11'],
      chemex: ['5', '8'],
      kalita: ['4', '6'],
      moka: ['0', '1']
    },
    src: ['hcg']
  },
  {
    id: 'melitta-molino',
    name: 'Melitta Molino',
    kind: 'Electric',
    scale: { t: 'num', min: 1, max: 17 },
    step: 1,
    how: '17 settings, 1 is finest.',
    start: {
      aeropress: ['4', '7'],
      v60: ['7', '10'],
      moccamaster: ['8', '11'],
      frenchpress: ['11', '14'],
      chemex: ['9', '11'],
      kalita: ['7', '10'],
      moka: ['4', '6']
    },
    src: ['hcg']
  },
  {
    id: 'melitta-calibra',
    name: 'Melitta Calibra',
    kind: 'Electric',
    scale: { t: 'num', min: 1, max: 39 },
    step: 2,
    how: '39 settings, 1 is finest.',
    start: {
      aeropress: ['1', '6'],
      v60: ['6', '12'],
      moccamaster: ['8', '14'],
      frenchpress: ['16', '22'],
      chemex: ['10', '16'],
      kalita: ['7', '12'],
      moka: ['1', '3']
    },
    src: ['hcg']
  },
  {
    id: 'kitchenaid-5kcg8433',
    name: 'KitchenAid Burr Grinder (5KCG8433)',
    kind: 'Electric',
    scale: { t: 'marks', marks: down(70) },
    step: 2,
    how: 'Numbered 1 to 70, and here a higher number is finer: 70 is finest, 1 is coarsest.',
    start: {
      aeropress: ['59', '47'],
      v60: ['47', '34'],
      moccamaster: ['42', '30'],
      frenchpress: ['25', '13'],
      chemex: ['38', '25'],
      kalita: ['45', '34'],
      moka: ['60', '51']
    },
    src: ['hcg']
  },
  {
    id: 'smeg-cgf11',
    name: 'Smeg CGF11',
    kind: 'Electric',
    scale: { t: 'num', min: 0, max: 30 },
    step: 1,
    how: '30 settings, the lowest is finest.',
    start: {
      aeropress: ['4', '10'],
      v60: ['10', '15'],
      moccamaster: ['11', '17'],
      frenchpress: ['19', '24'],
      chemex: ['13', '19'],
      kalita: ['11', '15'],
      moka: ['3', '6']
    },
    src: ['hcg']
  },
  {
    id: 'krups-gvx2',
    name: 'Krups GVX2',
    kind: 'Electric',
    scale: { t: 'num', min: 1, max: 17 },
    step: 1,
    how: '17 dots on the dial. Count them from the finest one, which is 1.',
    start: {
      aeropress: ['2', '6'],
      v60: ['6', '10'],
      moccamaster: ['7', '12'],
      frenchpress: ['13', '17'],
      chemex: ['9', '13'],
      kalita: ['7', '10'],
      moka: ['1', '3']
    },
    src: ['hcg']
  },
  {
    id: 'option-o-lagom-mini',
    name: 'Option-O Lagom Mini',
    kind: 'Electric',
    scale: { t: 'clicks', max: 140 },
    unit: 'dots',
    step: 4,
    how: 'Count the dots from where the burrs touch.',
    start: {
      aeropress: ['37', '54'],
      v60: ['54', '71'],
      moccamaster: ['60', '76'],
      frenchpress: ['82', '99'],
      chemex: ['65', '82'],
      kalita: ['57', '71'],
      moka: ['36', '47']
    },
    src: ['hcg']
  },
  {
    id: 'option-o-lagom-casa',
    name: 'Option-O Lagom Casa',
    kind: 'Electric',
    scale: { t: 'rnt', nums: 10, ticks: 10, rot: 3 },
    step: 5,
    how: 'Dial with 10 numbers per turn and 10 marks per number. Written as turn.number.mark, counted from where the burrs touch.',
    start: {
      aeropress: ['0.7.9', '1.1.4'],
      v60: ['1.1.4', '1.4.9'],
      moccamaster: ['1.2.6', '1.6.1'],
      frenchpress: ['1.7.2', '2.0.7'],
      chemex: ['1.3.7', '1.7.2'],
      kalita: ['1.2.0', '1.4.9'],
      moka: ['0.7.6', '1.0.0']
    },
    src: ['hcg']
  },
  {
    id: 'varia-vs6',
    name: 'Varia VS6',
    kind: 'Electric',
    scale: { t: 'num', min: 0, max: 24 },
    step: 1,
    how: 'Stepless dial, a lower number is finer.',
    start: {
      aeropress: ['5', '8'],
      v60: ['8', '11'],
      moccamaster: ['9', '12'],
      frenchpress: ['13', '16'],
      chemex: ['10', '13'],
      kalita: ['8', '11'],
      moka: ['4', '6']
    },
    src: ['hcg']
  },
  {
    id: 'mahlkonig-ek43',
    name: 'Mahlkönig EK43',
    kind: 'Electric',
    scale: { t: 'marks', marks: tenths(1, 11) },
    step: 3,
    how: 'Stepless dial numbered 1 to 11. Some EK43s have a dial from 0 to 16, and those numbers are different.',
    start: {
      aeropress: ['4.1', '6.8'],
      v60: ['6.8', '9.5'],
      moccamaster: ['7.7', '10.4'],
      frenchpress: ['10.9', '11'],
      chemex: ['8.6', '11'],
      kalita: ['7.2', '9.5'],
      moka: ['3.9', '5.7']
    },
    src: ['hcg']
  },
  {
    id: 'option-o-lagom-p64',
    name: 'Option-O Lagom P64',
    kind: 'Electric',
    scale: { t: 'marks', marks: tenths(0, 10) },
    step: 2,
    how: 'Stepless dial numbered 0 to 10, a lower number is finer.',
    start: {
      aeropress: ['1.3', '3'],
      v60: ['3', '4.6'],
      moccamaster: ['3.5', '5.2'],
      frenchpress: ['5.7', '7.4'],
      chemex: ['4.1', '5.7'],
      kalita: ['3.2', '4.6'],
      moka: ['1.2', '2.3']
    },
    src: ['hcg']
  },
  {
    id: 'moccamaster-km5',
    name: 'Moccamaster KM5',
    kind: 'Electric',
    scale: { t: 'num', min: 1, max: 9 },
    step: 1,
    how: 'Numbered 1 (fine) to 9 (coarse).',
    start: {
      aeropress: ['1', '2'],
      v60: ['2', '3'],
      moccamaster: ['2', '4'],
      frenchpress: ['5', '6'],
      chemex: ['3', '5'],
      kalita: ['2', '4'],
      moka: ['1', '2']
    },
    src: ['hcg']
  },
  /* 1 Jan 2027 (Erwin): makers' guides where there is one, and Honest Coffee Guide. Wilfa says the Svart Aroma has the same settings as the Svart */
  {
    id: 'fellow-opus-2',
    name: 'Fellow Opus 2',
    kind: 'Electric',
    scale: { t: 'marks', marks: tenths(0, 10) },
    step: 3,
    how: 'Dial from 0 (fine) to 10 (coarse), with small steps in between.',
    start: {
      aeropress: ['3', '5'],
      v60: ['5', '7'],
      moccamaster: ['7', '9'],
      frenchpress: ['8', '10'],
      chemex: ['6', '8'],
      kalita: ['5', '7'],
      moka: ['2', '3']
    },
    src: ['opus2']
  },
  {
    id: 'baratza-encore-esp-pro',
    name: 'Baratza Encore ESP Pro',
    kind: 'Electric',
    scale: { t: 'marks', marks: halves(0, 60) },
    step: 2,
    how: 'Dial from 0 (fine) to 60 (coarse), in half steps. Up to 40 are small espresso steps, above 40 bigger filter steps.',
    start: {
      aeropress: ['41', '45'],
      v60: ['44', '48'],
      moccamaster: ['47', '51'],
      frenchpress: ['53', '58'],
      chemex: ['47', '52'],
      kalita: ['45', '49'],
      moka: ['39', '43']
    },
    src: ['hcg']
  },
  {
    id: 'mavo-phantox-pro',
    name: 'Mavo Phantox Pro',
    kind: 'Hand',
    scale: { t: 'marks', marks: tenths(0, 18) },
    step: 3,
    how: '12 numbers per turn, 10 clicks per number. 6.5 is number 6 plus 5 clicks. After one full turn, count on: 13 is number 1 on the second turn.',
    start: {
      aeropress: ['4', '6'],
      v60: ['5', '7'],
      moccamaster: ['6', '8'],
      frenchpress: ['9', '11'],
      chemex: ['6.5', '8.5'],
      kalita: ['5.5', '7'],
      moka: ['4', '5.5']
    },
    src: ['hcg', 'bch']
  },
  {
    id: 'comandante-c60',
    name: 'Comandante C60 Baracuda',
    kind: 'Hand',
    scale: { t: 'clicks', max: 60 },
    unit: 'clicks',
    step: 2,
    how: 'Count clicks from fully closed. The steps are smaller than on a C40, so you need more of them.',
    start: {
      aeropress: ['20', '28'],
      v60: ['27', '35'],
      moccamaster: ['30', '38'],
      frenchpress: ['41', '49'],
      chemex: ['32', '41'],
      kalita: ['28', '36'],
      moka: ['20', '26']
    },
    src: ['hcg']
  },
  {
    id: 'sage-dose-control-pro',
    name: 'Breville / Sage Dose Control Pro',
    kind: 'Electric',
    scale: { t: 'num', min: 1, max: 60 },
    step: 2,
    how: '60 numbered settings, 1 is finest.',
    start: {
      aeropress: ['25', '35'],
      v60: ['30', '40'],
      moccamaster: ['38', '46'],
      frenchpress: ['50', '58'],
      chemex: ['40', '48'],
      kalita: ['32', '40'],
      moka: ['18', '24']
    },
    src: ['hcg']
  },
  {
    id: 'wilfa-balance',
    name: 'Wilfa Balance',
    kind: 'Electric',
    scale: { t: 'num', min: 1, max: 31 },
    step: 1,
    how: '31 numbered settings, 1 is finest.',
    start: {
      aeropress: ['6', '11'],
      v60: ['11', '15'],
      moccamaster: ['14', '19'],
      frenchpress: ['22', '28'],
      chemex: ['14', '19'],
      kalita: ['12', '16'],
      moka: ['3', '6']
    },
    src: ['balance', 'hcg']
  },
  {
    id: 'kitchenaid-artisan',
    name: 'KitchenAid Artisan (5KCG0702)',
    kind: 'Electric',
    scale: { t: 'marks', marks: halves(1, 8).reverse() },
    step: 1,
    how: 'Numbered 1 to 8 with half steps, and here a higher number is finer: 8 is finest, 1 is coarsest.',
    start: {
      aeropress: ['6.5', '5.5'],
      v60: ['6', '5'],
      moccamaster: ['6', '4.5'],
      frenchpress: ['3', '1.5'],
      chemex: ['5.5', '4'],
      kalita: ['6', '5'],
      moka: ['7', '6']
    },
    src: ['ka', 'hcg']
  },
  {
    id: 'wilfa-svart-aroma',
    name: 'Wilfa Svart Aroma',
    kind: 'Electric',
    scale: SVART,
    step: 1,
    how: 'No numbers on the grinder: a ring of dots with five method names, from STEEP (coarse) to MOCCA (fine), and about 8 dots between names. We count the dots 1 to 37 from the fine end so you can note your spot.',
    start: {
      aeropress: ['7', '9'],
      v60: ['10', '13'],
      moccamaster: ['17', '21'],
      frenchpress: ['22', '28'],
      chemex: ['14', '18'],
      kalita: ['11', '14'],
      moka: ['3', '6']
    },
    src: ['nb', 'hcg', 'ar']
  },
  ...[['Mazzer Philos', 2, '']].map(([name, step, unit]) => ({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name,
    scale: { t: 'free' },
    step,
    unit,
    how: 'Type the number or mark on your dial.'
  }))
];
/* espresso machines with a built-in grinder (Erwin, 21 Dec): espresso only. Dial sizes and starting points come from the makers' manuals, sources in data/espresso-machines.json. La Specialista models differ, so it takes the number as typed. */
const MACHINES = [
  {
    id: 'sage-barista-express',
    name: 'Sage Barista Express (built-in)',
    scale: { t: 'num', min: 1, max: 16 },
    step: 1,
    inner: 1,
    start: { espresso: ['6', '10'] },
    how: 'Grind size dial 1 to 16, 1 is finest. Sage suggests starting at 8. Inside the bean hopper sits an inner burr (1 to 10, factory 6) for going finer still.'
  },
  {
    id: 'sage-barista-express-impress',
    name: 'Sage Barista Express Impress (built-in)',
    scale: { t: 'num', min: 1, max: 25 },
    step: 1,
    inner: 1,
    start: { espresso: ['13', '19'] },
    how: 'Grind size dial 1 to 25, 1 is finest. Sage suggests starting at 16. An inner burr inside the hopper goes finer still.'
  },
  {
    id: 'sage-barista-pro',
    name: 'Sage Barista Pro (built-in)',
    scale: { t: 'num', min: 1, max: 30 },
    step: 1,
    inner: 1,
    start: { espresso: ['12', '18'] },
    how: '30 grind settings on the screen, 1 is finest. Sage suggests starting at 15. An inner burr goes finer still.'
  },
  {
    id: 'sage-barista-touch',
    name: 'Sage Barista Touch (built-in)',
    scale: { t: 'num', min: 1, max: 30 },
    step: 1,
    inner: 1,
    start: { espresso: ['12', '18'] },
    how: '30 grind settings on the screen, 1 is finest. An inner burr goes finer still.'
  },
  {
    id: 'sage-barista-touch-impress',
    name: 'Sage Barista Touch Impress (built-in)',
    scale: { t: 'num', min: 1, max: 25 },
    step: 1,
    inner: 1,
    start: { espresso: ['13', '19'] },
    how: 'Grind settings 1 to 25 on the screen, 1 is finest. An inner burr goes finer still.'
  },
  {
    id: 'sage-oracle-touch',
    name: 'Sage Oracle Touch (built-in)',
    scale: { t: 'num', min: 1, max: 45 },
    step: 1,
    start: { espresso: ['27', '33'] },
    how: '45 grind settings, 1 is finest. Sage suggests starting at 30.'
  },
  {
    id: 'philips-lattego',
    name: 'Philips 3200 / 5400 LatteGo (built-in)',
    scale: { t: 'num', min: 1, max: 12 },
    step: 1,
    how: '12 grind settings, 1 is finest. Turn the knob one step at a time, and only while it grinds.'
  },
  {
    id: 'philips-2200',
    name: 'Philips 2200 / 3300 LatteGo (built-in)',
    scale: { t: 'num', min: 1, max: 12 },
    step: 1,
    how: '12 grind settings, 1 is finest. Turn the knob one step at a time, and only while it grinds.'
  },
  {
    id: 'philips-5500',
    name: 'Philips 4400 / 5500 LatteGo (built-in)',
    scale: { t: 'num', min: 1, max: 12 },
    step: 1,
    how: '12 grind settings, 1 is finest. Turn the knob one step at a time, and only while it grinds.'
  },
  {
    id: 'gaggia-magenta',
    name: 'Gaggia Magenta / Cadorna (built-in)',
    scale: { t: 'num', min: 1, max: 5 },
    step: 1,
    how: '5 grind settings, 1 is finest. Turn the knob one step at a time.'
  },
  {
    id: 'delonghi-la-specialista',
    name: 'De’Longhi La Specialista (built-in)',
    scale: { t: 'free' },
    step: 1,
    how: 'Grind dial on the side: the lower the number, the finer. Type the number you use.'
  },
  /* sold as one set with its machine, so it works like a built-in grinder */
  {
    id: 'nunc',
    name: 'nunc. grinder',
    mach: 'nunc.',
    scale: { t: 'free' },
    step: 1,
    how: 'Type the grind setting your nunc. app or machine shows in Manual.'
  }
].map(g => ({ ...g, kind: 'Built-in', built: 1, espOk: 1 }));
GRINDERS.push(...MACHINES);
const isBuilt = n => !!grinderBy(n)?.built;
GRINDERS.forEach(g => {
  if (ESP_START[g.id]) {
    g.start = g.start || {};
    g.start.espresso = ESP_START[g.id];
  }
  if (ESP_OK.includes(g.id)) g.espOk = 1;
});
