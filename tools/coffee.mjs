// Is this product in a roaster's webshop a bag of coffee, and which one? Used by stock.mjs to add new coffees without anyone looking them up (Erwin, 1 Jan 2027).
// Only the shop's own words count: its category, tags, product name, bag weight and description. Three answers:
//   yes    the shop files it under coffee, and it has a bag weight or a country of origin
//   maybe  something points to coffee but not enough; it is only printed, so a person can decide
//   no     gear, tea, boxes, subscriptions, workshops and so on
const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ENT = { amp: '&', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '–', rsquo: '’', lsquo: '‘', hellip: '…', eacute: 'é', egrave: 'è', euml: 'ë', uuml: 'ü', ouml: 'ö', iuml: 'ï', agrave: 'à', ccedil: 'ç', ntilde: 'ñ' };
export const text = s => String(s || '').replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m).replace(/\s+/g, ' ').trim();

// countries that grow coffee, as shops write them in English, Dutch, French, German, Italian and Spanish
const LAND = { Ethiopia: 'ethiopi\\w*|ethiopie|athiopien|etiopia', Kenya: 'kenya|kenia', Colombia: 'colombi[ae]?|kolumbien|colombie', Brazil: 'bra[sz]il\\w*|bresil', Guatemala: 'guatemala', Honduras: 'honduras', 'Costa Rica': 'costa[ -]?rica', 'El Salvador': 'el salvador|salvador', Nicaragua: 'nicaragua', Panama: 'panama', Peru: 'peru|perou', Bolivia: 'bolivi[ae]\\w*', Ecuador: 'ecuador|equateur', Mexico: 'mexi[ck]o|mexique', Rwanda: 'rwanda|ruanda', Burundi: 'burundi', Uganda: 'uganda|ouganda|oeganda', Tanzania: 'tanzani\\w*', Malawi: 'malawi', Zambia: 'zambia', 'DR Congo': 'congo|kongo', Yemen: 'yemen|jemen', India: 'india|inde|indien', Indonesia: 'indonesi\\w*|sumatra|java|sulawesi|bali', Vietnam: 'vietnam', Laos: 'laos', Thailand: 'thailand|thailande', Myanmar: 'myanmar', China: 'china|chine|yunnan', 'Papua New Guinea': 'papua\\w*[ -]\\w+[ -]\\w+|papua', 'Timor-Leste': 'timor\\w*', Jamaica: 'jamaica|jamaique', Cuba: 'cuba', Haiti: 'haiti', 'Dominican Republic': 'dominican republic|republique dominicaine' };
const LRE = Object.entries(LAND).map(([n, r]) => [n, new RegExp(`(^|[^a-z])(${r})(?![a-z])`)]);
export const lands = s => { const t = plain(s); return LRE.filter(([, r]) => r.test(t)).map(([n]) => n) };

const NO = /gift|cadeau|kado|geschenk|bundle|bundel|\bbox\b|\bpack\b|pakket|coffret|giftcard|voucher|\bbon\b|tegoed|subscri|abonn|abo\b|workshop|training|course|cursus|formation|\btour\b|event|ticket|\btea\b|\bthee\b|matcha|chai|hojicha|rooibos|cacao|cocoa|chocola|syrup|siroop|sirop|cascara|capsule|cups?\b|\bpods?\b|nespresso|drip ?bag|brew bag|single serve|coffee ?bag|instant|soluble|cold brew (can|bottle)|\bcan\b|liqueur|likeur|liqu|t-?shirt|\btee\b|hoodie|sweater|\bcap\b|beanie|\bhat\b|sock|sokken|tote|\bbag\b(?! of)|mug|\bmok\b|tasse|kopje|kop en|glass|glaz|verre|tumbler|bottle|\bfles|spoon|lepel|\bscale|weegschaal|balance|kettle|ketel|bouilloire|grinder|molen|moulin|dripper|brewer|server|filterpap|paper|papier|filters\b|aeropress|chemex|hario|kalita|kinto|origami|moccamaster|machine|tamper|portafilter|knock|cleaner|descal|ontkalk|nettoy|detartr|brush|borstel|water ?filter|poster|book|boek|livre|sticker|\bpin\b|candle|kaars|zeep|soap|granola|honey\b(?=.*jar)|cookie|koek|sample|proef|tasting|taster|discovery|decouverte|green coffee|groene koffie|green beans|unroasted|vert\b|wholesale|horeca|b2b|test roast|deposit|shipping|advent/;
const COFFEE = /coffee|koffie|cafe|kaffee|caffe|espresso|filter|bean|bonen|grains|single origin|blend|omni/, BEANS = /coffee|koffie|cafe|kaffee|espresso|filter|bonen|beans|grains|single origin|blend|omni/;
const WEIGHT = /\b(\d{2,4}) ?(g|gr|gram|grams|gramme|grammes)\b|\b(0[.,]\d+|\d([.,]\d+)?) ?(kg|kilo)\b/;

// the name as we list it: without weight, roaster, "coffee beans" and shouting
export function clean(name, roaster = '') {
  let n = text(name), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); const first = roaster.replace(/\b(coffee|roasters?|koffie|roastery|cafe)\b/gi, '').trim();
  n = n.replace(/[\[(]?\b\d+([.,]\d+)? ?(g|gr|gram|grams|grammes?|kg|kilo)\b\.?[\])]?/gi, ' ').replace(/\b(koffiebonen|coffee beans|specialty coffee|whole beans?|café en grains?|cafe en grains?|en grains)\b/gi, ' ');
  for (const r of [roaster, first].filter(x => x.length > 2)) n = n.replace(new RegExp(`^${esc(r)}\\s*[-–|:·]\\s*|\\s*[-–|:·]\\s*${esc(r)}$`, 'i'), '');
  n = n.replace(/\(\s*\)|\[\s*\]/g, ' ').replace(/\s*[|]\s*/g, ' – ').replace(/\s+[-–]\s+/g, ' – ').replace(/(\s–)+(?=\s–)/g, '').replace(/\s+/g, ' ').replace(/^[\s\-–:,·*]+|[\s\-–:,·*]+$/g, '').trim();
  if (n.length > 4 && n === n.toUpperCase() && /[A-Z]{4}/.test(n)) n = n.toLowerCase().replace(/(^|[\s\-–(/.])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/\b(Aa|Ab|Sl\d+|Coe|Ii|Iii)\b/g, x => x.toUpperCase());
  return n.slice(0, 70).trim() }

// p = { n: name, type, tags: [], sizes: [], body }
export function judge(p, roaster = '') {
  const name = clean(p.n, roaster), t = plain(text(p.n)), file = plain([p.type, ...(p.tags || [])].map(text).join(' | ')), sizes = plain([p.n, ...(p.sizes || [])].map(text).join(' | ')), body = text(p.body);
  if (!name || NO.test(t) || NO.test(plain(text(p.type)))) return { is: 'no' };
  const filed = BEANS.test(plain(text(p.type))) || (p.tags || []).some(x => COFFEE.test(plain(text(x)))), weighs = WEIGHT.test(sizes);
  let l = lands(p.n); if (!l.length) l = lands(file); if (!l.length) { const b = lands(body.slice(0, 1500)); if (b.length <= 3) l = b }
  const blend = /blend|melange|melange/.test(t) || /\b(blend|melange)\b/.test(file) || l.length > 1, decaf = /decaf|cafeinevrij|deca\b|sans cafeine|entkoffein/.test(t + ' ' + file);
  const gear = (p.tags || []).some(x => /^(gear|equipment|accessor\w*|merch\w*|wear|tea|thee|the)$/.test(plain(text(x))));
  const is = gear ? 'no' : filed && (weighs || l.length) ? 'yes' : weighs && l.length ? 'yes' : filed || weighs || l.length ? 'maybe' : 'no';
  const two = l.length > 1 ? l.slice(0, -1).join(', ') + ' & ' + l[l.length - 1] : l[0] || '', origin = [two || (blend ? 'blend' : ''), two && blend ? 'blend' : '', decaf ? 'decaf' : ''].filter(Boolean).join(', ');
  const f = /\bfilter\b/.test(t + ' ' + file), e = /\bespresso\b/.test(t + ' ' + file), roast = /\bomni/.test(t + ' ' + file) || f && e ? 'omni' : e ? 'espresso' : f ? 'light' : '';
  return { is, name, origin, roast } }

// the coffees in a shop's list, each name once; a name that is for sale wins
export function coffees(products, roaster = '') { const yes = new Map(), maybe = [];
  for (const p of products) { const j = judge(p, roaster); if (j.is === 'maybe') { if (p.ok) maybe.push(j.name) } else if (j.is === 'yes') { const k = plain(j.name).replace(/[^a-z0-9]+/g, ' ').trim(), o = yes.get(k); if (k && (!o || p.ok && !o.ok)) yes.set(k, { ...j, ok: !!p.ok, u: p.u }) } }
  return { yes: [...yes.values()], maybe: [...new Set(maybe)] } }
