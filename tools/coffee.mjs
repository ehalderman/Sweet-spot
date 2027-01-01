// Is this product in a roaster's webshop a bag of coffee, and which one? Used by stock.mjs to add new coffees without anyone looking them up (Erwin, 1 Jan 2027).
// Only the shop's own words count: its category, tags, product name, bag weight and description. Three answers:
//   yes    the shop files it under coffee, and it has a bag weight or a country of origin
//   maybe  something points to coffee but not enough; it is only printed, so a person can decide
//   no     gear, tea, boxes, subscriptions, workshops and so on
const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ENT = { amp: '&', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '–', rsquo: '’', lsquo: '‘', hellip: '…', eacute: 'é', egrave: 'è', euml: 'ë', uuml: 'ü', ouml: 'ö', iuml: 'ï', agrave: 'à', ccedil: 'ç', ntilde: 'ñ' };
export const text = s => String(s || '').replace(/&amp;(?=#?\w+;)/g, '&').replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m).replace(/\s+/g, ' ').trim();

// countries that grow coffee, as shops write them in English, Dutch, French, German, Italian and Spanish
const LAND = { Ethiopia: 'ethiopi\\w*|ethiopie|athiopien|etiopia', Kenya: 'kenya|kenia', Colombia: 'colombi[ae]?|kolumbien|colombie', Brazil: 'bra[sz]il\\w*|bresil', Guatemala: 'guatemala', Honduras: 'honduras', 'Costa Rica': 'costa[ -]?rica', 'El Salvador': 'el salvador|salvador', Nicaragua: 'nicaragua', Panama: 'panama', Peru: 'peru|perou', Bolivia: 'bolivi[ae]\\w*', Ecuador: 'ecuador|equateur', Mexico: 'mexi[ck]o|mexique', Rwanda: 'rwanda|ruanda', Burundi: 'burundi', Uganda: 'uganda|ouganda|oeganda', Tanzania: 'tanzani\\w*', Malawi: 'malawi', Zambia: 'zambia', 'DR Congo': 'congo|kongo', Yemen: 'yemen|jemen', India: 'india|inde|indien', Indonesia: 'indonesi\\w*', Vietnam: 'vietnam', Laos: 'laos', Thailand: 'thailand|thailande', Myanmar: 'myanmar', China: 'china|chine', 'Papua New Guinea': 'papua\\w*[ -]\\w+[ -]\\w+|papua', 'Timor-Leste': 'timor\\w*', Jamaica: 'jamaica|jamaique', Cuba: 'cuba', Haiti: 'haiti', Venezuela: 'venezuela', Cameroon: 'cameroo?n|cameroun|kameroen', Philippines: 'philippines?|filipijnen', Nepal: 'nepal', 'Dominican Republic': 'dominican republic|republique dominicaine' };
const REGION = [['Indonesia', /\b(sumatra|sulawesi|bali|java)\b/], ['China', /\byunnan\b/]]; // also names of a variety, so only without a country
const LRE = Object.entries(LAND).map(([n, r]) => [n, new RegExp(`(^|[^a-z])(${r})(?![a-z])`)]);
export const lands = s => { const t = plain(s); const l = LRE.filter(([, r]) => r.test(t)).map(([n]) => n); return l.length ? l : REGION.filter(([, r]) => r.test(t)).map(([n]) => n) };

const NO = /gemahlen|^meraki\b|bereiter|catering|\bduo\b|espresso selection|\bsieb\b|kalender|kannchen|rohrzucker|mineralkonz|uberraschung|surprise|\bpakete?\b|essentials|classics \(|testrost|karaffe|burste|pinsel|leveler|mahlscheib|gutschein|probier|entdecker|verkostung|schulung|seminar|\bkurse?\b|baristakurs|rostereifuhrung|muhle|waage|becher|kanne|handfilter|reinig|entkalk|buch\b|loffel|kapsel|beutel\b|dose\b|\bglas|flasche|stollen|schokolade|\btees?\b|weihnachtsset|kennenlern|gift|cadeau|kado|geschenk|bundle|bundel|\bbox\b|\bpack\b|pakket|coffret|giftcard|voucher|\bbon\b|tegoed|subscri|abonn|abo\b|workshop|training|course|cursus|formation|\btour\b|event|ticket|\btea\b|\bthee\b|matcha|oolong|sencha|genmaicha|kabusecha|sobacha|theebuil|chai|hojicha|rooibos|cacao|cocoa|chocola|syrup|siroop|sirop|cascara|capsule|cups?\b|\bpods?\b|nespresso|drip ?bag|brew bag|single serve|coffee ?bag|instant|soluble|cold brew (can|bottle)|\bcan\b|liqueur|likeur|liqu|likor|gemalen|moulu\b|pre-?ground|t-?shirt|\btee\b|hoodie|sweater|\bcap\b|beanie|\bhat\b|sock|sokken|tote|\bbag\b(?! of)|mug|\bmok\b|tasse|kopje|kop en|glass|glaz|verre|tumbler|bottle|\bfles|spoon|lepel|\bscale|weegschaal|balance|kettle|ketel|bouilloire|grinder|molen|moulin|dripper|brewer|server|filterpap|paper|papier|filters\b|aeropress|chemex|hario|kalita|kinto|origami|moccamaster|machine|maschine|tamper|portafilter|knock|cleaner|descal|ontkalk|nettoy|detartr|brush|borstel|water ?filter|poster|book|boek|livre|sticker|\bpin\b|candle|kaars|zeep|soap|granola|honey\b(?=.*jar)|cookie|koek|sample|proef|tasting|taster|discovery|decouverte|green coffee|groene koffie|green beans|unroasted|vert\b|wholesale|airscape|container|canister|vacu|coffeevac|tightvac|\bwdt\b|\btools?\b|\bpomp|\bpump|bialetti|nanopresso|press\b|kombucha|koffieplant|\bplant\b(?!a)|meter\b|pitcher|\bjug\b|melkkan|decanter|\bkit\b|\bbowl|shotglas|handdoek|foam|\btray|cold brew|\bclub\b|to go|combo|monthly|private roast|wisselende|\bset\b|shower|needle|spacer|distribut|cerapotta|handheld|funnel|waterkoker|uitklop|uitkloplade|, ?tin\b| tin$|\bfellow (stagg|carter|ode|opus|aiden)|acaia|timemore|sworksdesign|\bjura\b|yeti|\bmiir\b|sibarist|subminimal|biocaf|\bwmf\b|magimix|barista (hand|tow)|horeca|b2b|test roast|deposit|shipping|advent/;
const COFFEE = /coffee|koffie|cafe|kaffee|caffe|espresso|filter|bean|bonen|grains|single origin|blend|omni/, BEANS = /coffee|koffie|cafe|kaffee|espresso|filter|bonen|beans|grains|single origin|blend|omni/;
const GROWN = /washed|natural|anaerob|ferment|masl|m\.a\.s\.l|altitude|hoogte|variet|finca|producer|producteur|smaak|geschmack|gewaschen|anbauhohe|hohenlage|varietat|rostung|tasting notes|notes de/;
const WEIGHT = /\b(\d{2,4}) ?(g|gr|gram|grams|gramme|grammes)\b|\b(0[.,]\d+|\d([.,]\d+)?) ?(kg|kilo)\b/;

// the name as we list it: without weight, roaster, "coffee beans" and shouting
export function clean(name, roaster = '') {
  let n = text(name), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); const first = roaster.replace(/\b(coffee|roasters?|koffie|roastery|cafe)\b/gi, '').trim();
  n = n.replace(/[\[(]?\b\d+([.,]\d+)? ?(g|gr|gram|grams|grammes?|kg|kilo)\b\.?[\])]?/gi, ' ').replace(/\b(koffiebonen|coffee beans|specialty coffee|whole beans?|café en grains?|cafe en grains?|en grains)\b/gi, ' ');
  n = n.replace(/^[*\s]+/, '').replace(/^!+[^!]*!+\s*/, '').replace(/\(private label[^)]*\)/i, '').replace(/\s+,/g, ',').replace(/^(new crop|new|limited|nieuw|nouveau)\s*[*:!]+\s*/i, '').replace(/^\/[\d.³²¹]+\s*/, '').replace(/\s*\/\/\s*/g, ' – ').replace(/\s*—\s*/g, ' – ');
  for (const r of [roaster, first].filter(x => x.length > 2)) n = n.replace(new RegExp(`^${esc(r)}\\s*[-–|:·]\\s*|\\s*[-–|:·]\\s*${esc(r)}$`, 'i'), '');
  n = n.replace(/\(DE-ÖKO-\d+\)|^\[(online special|bio)\]/gi, ' ').replace(/\b(entkoffeinierte[rs]?\s+)?(kaffeebohnen|ganze bohnen?)\b/gi, ' ').replace(/&\s+[-–]\s+/g, '& ');
  n = n.replace(/\(\s*\)|\[\s*\]/g, ' ').replace(/\s*[|]\s*/g, ' – ').replace(/\s+[-–]\s+/g, ' – ').replace(/(\s–)+(?=\s–)/g, '').replace(/& – /g, '& ').replace(/\s+/g, ' ').replace(/^[\s\-–:,·*&/]+|[\s\-–:,·*&/]+$/g, '').trim();
  n = n.replace(/\p{Lu}[\p{Lu}’']{3,}/gu, w => w[0] + w.slice(1).toLowerCase())
    .replace(/(?<![\p{L}\d-])(LA|LAS|LOS|EL|BY|DE|DEL|DI|DA|DO|THE|RED|NEW|NOT|SO|AND|LOT|MAN|AYA|VAN)(?![\p{L}\d-])/gu, w => w[0] + w.slice(1).toLowerCase()); // no shouting, but AA, SL28 and COE stay
  return (n.charAt(0).toUpperCase() + n.slice(1)).slice(0, 70).trim() }

// p = { n: name, type, tags: [], sizes: [], body }
export function judge(p, roaster = '') {
  const name = clean(p.n, roaster), t = plain(text(p.n)), file = plain([p.type, ...(p.tags || [])].map(text).join(' | ')), sizes = plain([p.n, ...(p.sizes || [])].map(text).join(' | ')), body = text(p.body);
  if (!name || NO.test(t) || NO.test(plain(text(p.type)))) return { is: 'no' };
  const type = plain(text(p.type)), tags = (p.tags || []).map(x => plain(text(x)).trim()), weighs = WEIGHT.test(sizes), filed = BEANS.test(type) || tags.some(x => COFFEE.test(x));
  const gear = tags.some(x => /^(gear|equipment|accessor\w*|merch\w*|wear|tea|thee|the|machines?|tools?)$|\b(teas?|thee|thes?)$/.test(x)) || /\bteas?$|\bthee$/.test(type);
  const blend = /\b(blend|melange)\b/.test(t) || /\w+blend\b/.test(t), decaf = /decaf|cafeinevrij|\bdeca\b|sans cafeine|entkoffein/.test(t + ' ' + file);
  // the country: from the name, else the tags, else the description when it names only one (a blend may name three)
  let l = lands(p.n), sure = l.length; if (!l.length) { l = lands(file); sure = l.length; if (l.length > 3) l = [] } if (!l.length) { const b = lands(body.slice(0, 1500)); if (b.length === 1 || blend && b.length <= 3) l = b }
  // some shops file nothing: then whole beans as a choice, or a name that starts with the kind of coffee and a description of how it grew or tastes (German shops)
  const beans = /ganze bohne|whole bean/.test(sizes) || /^(filterkaffee|espresso) \S/.test(plain(name)) && GROWN.test(plain(body)) && /kaffee|rostung|bohne/.test(plain(body));
  const is = gear ? 'no' : beans || sure && (filed || weighs) || filed && weighs || BEANS.test(type) && l.length || filed && l.length && (blend || GROWN.test(t + ' ' + plain(body))) ? 'yes' : filed || weighs || sure ? 'maybe' : 'no';
  const two = l.length > 1 ? l.slice(0, -1).join(', ') + ' & ' + l[l.length - 1] : l[0] || '', origin = [two || (blend && !decaf ? 'blend' : ''), two && blend ? 'blend' : '', decaf ? 'decaf' : ''].filter(Boolean).join(', ');
  const where = /\b(filter|espresso|omni)/.test(t) ? t : t + ' ' + file, f = /\bfilter(kaffees?|rostung)?\b/.test(where), e = /\bespresso\b/.test(where), roast = /\bomni/.test(where) || f && e ? 'omni' : e ? 'espresso' : f ? 'light' : '';
  return { is, name, origin, roast } }

// the coffees in a shop's list, each name once; a name that is for sale wins
export function coffees(products, roaster = '') { const yes = new Map(), maybe = [];
  for (const p of products) { const j = judge(p, roaster); if (j.is === 'maybe') { if (p.ok) maybe.push(j.name) } else if (j.is === 'yes') { const k = plain(j.name).replace(/[^a-z0-9]+/g, ' ').trim(), o = yes.get(k); if (k && (!o || p.ok && !o.ok)) yes.set(k, { ...j, ok: !!p.ok, u: p.u }) } }
  return { yes: [...yes.values()], maybe: [...new Set(maybe)] } }

// the words of a name, with countries in English and small words left out, to compare two names
export const words = s => { let t = ' ' + plain(text(s)).replace(/['’`]/g, '') + ' '; for (const [n, r] of LRE) t = t.replace(new RegExp(r, 'g'), (m, a) => a + plain(n).replace(/ /g, '')); return [...new Set(t.replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(w => w && !/^(de|het|la|le|el|the|by|of|and|en|et|with|g|gr|kg|\d+g|250|1000|coffee|koffie|cafe)$/.test(w)))] };
