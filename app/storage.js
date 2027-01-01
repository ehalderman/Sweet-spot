// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// What is kept on the phone, the account and sync, usage counting, country and °C/°F

/* ---------- storage ---------- */
const LS = 'mygrind.v1';
let S = { brews: [], gear: [], catalog: [], rs: {}, prof: { methods: [], grinders: [] } };
try {
  const j = JSON.parse(localStorage.getItem(LS) || '{}');
  S.brews = j.brews || [];
  S.gear = j.gear || [];
  S.rs = j.rs || {};
  S.del = j.del || {};
  if (j.prof)
    S.prof = {
      ...j.prof,
      methods: j.prof.methods || [],
      grinders: j.prof.grinders || [],
      roast: j.prof.roast || '',
      roasts: j.prof.roasts || (j.prof.roast ? [j.prof.roast] : []),
      rvar: j.prof.rvar || 0,
      done: j.prof.done || 0,
      extra: j.prof.extra || [],
      logo: j.prof.logo || '',
      ts: j.prof.ts || 0
    };
} catch (e) {}
let NOROOM = false; /* the browser's storage is full: the last save didn't work */
const saveLocalOnly = () => {
  try {
    localStorage.setItem(
      LS,
      JSON.stringify({ brews: S.brews, gear: S.gear, rs: S.rs, prof: S.prof, del: S.del || {} })
    );
    NOROOM = false;
  } catch (e) {
    NOROOM = true;
  }
};
/* nothing is kept on this device, and there is no account that keeps it: never say "saved" then */
const lost = () => !DB && !SESS && (NOROOM || !!window.NOSTORE);
const lostTxt = () =>
  window.NOSTORE
    ? 'Your browser blocks storage, so this brew is gone when you close Cupgrade.'
    : 'Your browser has no room left, so this brew is gone when you close Cupgrade.';
const saveLocal = () => {
  saveLocalOnly();
  sbQueue();
};
/* ---------- Cupgrade backend (website only): accounts, sync, suggestions, anonymous usage ---------- */
const SB = { url: 'https://gjpvibbsuyjriwpzpejz.supabase.co', key: 'sb_publishable_xoek-GZvshDhY0LWvHAmbg_xA9l4nCH' };
const SB_ON = !window.claude;
const DEV = (() => {
  try {
    let d = localStorage.getItem('mygrind.dev');
    if (!d) {
      d = crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now();
      localStorage.setItem('mygrind.dev', d);
    }
    return d;
  } catch (e) {
    return 'x';
  }
})();
let SESS = null;
try {
  SESS = JSON.parse(localStorage.getItem('mygrind.sess') || 'null');
} catch (e) {}
const setSess = x => {
  SESS = x;
  try {
    x ? localStorage.setItem('mygrind.sess', JSON.stringify(x)) : localStorage.removeItem('mygrind.sess');
  } catch (e) {}
};
function sessFrom(j) {
  setSess({
    access_token: j.access_token,
    refresh_token: j.refresh_token,
    expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (+j.expires_in || 3600),
    email: j.user?.email || SESS?.email || '',
    uid: j.user?.id || SESS?.uid || ''
  });
}
async function sbRefresh() {
  if (!SESS || SESS.expires_at * 1000 - Date.now() > 60000) return;
  try {
    const r = await fetch(SB.url + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { apikey: SB.key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: SESS.refresh_token })
    });
    if (r.ok) sessFrom(await r.json());
    else if (r.status >= 400 && r.status < 500) setSess(null);
  } catch (e) {}
}
async function sbFetch(path, opt = {}, auth = true) {
  const h = { apikey: SB.key, 'Content-Type': 'application/json', ...(opt.headers || {}) };
  if (auth && SESS) {
    await sbRefresh();
    if (SESS) h.Authorization = 'Bearer ' + SESS.access_token;
  }
  const r = await fetch(SB.url + path, { ...opt, headers: h });
  const tx = await r.text();
  let j = null;
  try {
    j = tx ? JSON.parse(tx) : null;
  } catch (e) {}
  if (!r.ok) {
    const e = new Error((j && (j.msg || j.error_description || j.message || j.error)) || 'Error ' + r.status);
    e.status = r.status;
    e.code = j && (j.error_code || j.code);
    throw e;
  }
  return j;
}
/* taste outcome for stats: good when every answer was in the middle */
const tTag = b => (!b.rated ? 'none' : Object.values(b.mtaste || b.taste || {}).every(v => !+v) ? 'good' : 'off');
function track(name, props = {}) {
  countFin(name, props.rk);
  if (!SB_ON || navigator.webdriver) return;
  try {
    fetch(SB.url + '/rest/v1/events', {
      method: 'POST',
      keepalive: true,
      headers: { apikey: SB.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ device: DEV, name, props, site: location.hostname.slice(0, 20) })
    }).catch(() => {});
  } catch (e) {}
}
/* ---------- what we count about a visit (Erwin 24 Dec): type of device, the site people came from, whether they tapped something, and errors in the app ---------- */
const UA = navigator.userAgent,
  DEVT = IPAD()
    ? 'ipad'
    : /iP(hone|od)/.test(UA)
      ? 'iphone'
      : /Android/.test(UA)
        ? /Mobile/.test(UA)
          ? 'android'
          : 'android_tablet'
        : 'computer';
function IPAD() {
  return /iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
/* a guest who scanned the QR code of the Brew school in a cafe (school/school.js): straight to the recipe, without the message for testers */
const QRCAFE = /[?&]s=cafe\b/.test(location.search);
/* someone who scanned the code on Share Cupgrade, or opened a shared link */ const QRSHARE = /[?&]s=qr\b/.test(
    location.search
  ),
  SHARED_LINK = /[?&]s=share\b/.test(location.search);
/* only the name of the site, never the page. Some apps don't pass it on, but say who they are themselves */
function cameFrom() {
  if (QRCAFE) return 'a café (QR code)'; /* with é: sql/stats-v10-share.sql counts this text */
  if (QRSHARE) return 'Share Cupgrade (QR code)';
  if (SHARED_LINK) return 'a shared link';
  const app = /Instagram|WhatsApp|FBAN|FBAV|\bLine\//.exec(UA);
  if (app)
    return (
      { Instagram: 'instagram.com', WhatsApp: 'whatsapp.com' }[app[0]] ||
      (/^FB/.test(app[0]) ? 'facebook.com' : 'line.me')
    );
  try {
    const u = new URL(document.referrer);
    if (u.hostname !== location.hostname) return u.hostname.replace(/^(www|l|lm|m|out)\./, '').slice(0, 40);
    return (/^\/(recipes|grinders|machines)\//.exec(u.pathname) || [])[1] ? 'our own pages' : '';
  } catch (e) {
    return '';
  }
}
{
  let tapped = false;
  const tap = e => {
    if (tapped || !e.isTrusted) return;
    tapped = true;
    track('first_tap');
  };
  ['pointerdown', 'keydown'].forEach(n => addEventListener(n, tap, { capture: true, passive: true }));
  /* 5 seconds on screen without a tap: somebody looked, which bots and link previews don't do */
  let t = 0;
  const look = setInterval(() => {
    if (tapped) return clearInterval(look);
    if (document.visibilityState === 'visible' && ++t >= 5) {
      clearInterval(look);
      track('first_look');
    }
  }, 1000);
  const told = new Set(),
    err = (m, at) => {
      m = String(m || '').replace(/(["“`]).*?["”`]/g, '“…”'); /* could hold something a person typed */
      if (
        !m ||
        /^Script error|Failed to fetch|Load failed|NetworkError|network connection|AbortError|aborted|ResizeObserver/i.test(
          m
        ) ||
        told.has(m) ||
        told.size > 4
      )
        return;
      told.add(m);
      track('app_error', {
        m: (m + (at || '')).slice(0, 160),
        v: APPV,
        p: (location.hash.match(/^#[a-z]+/) || [''])[0]
      });
    };
  addEventListener('error', e => {
    if (e.message) err(e.message, e.lineno ? ' (' + e.lineno + ':' + e.colno + ')' : '');
  });
  addEventListener('unhandledrejection', e => err(e.reason?.message || e.reason));
}
/* ---------- country and temperature unit (Erwin 23 Dec) ----------
   The country is guessed once from the phone's time zone (no location question, no IP lookup) and remembered, so a holiday doesn't change it.
   People can change it in Menu > Settings > Country and units. Unknown time zone = '' = nothing changes. TZC: the tz database's zone.tab, plus old names some browsers still give. */
const TZC = {
  Europe:
    'AD Andorra|AL Tirane|AT Vienna|AX Mariehamn|BA Sarajevo|BE Brussels|BG Sofia|BY Minsk|CH Zurich|CZ Prague|DE Berlin Busingen|DK Copenhagen|EE Tallinn|ES Madrid|FI Helsinki|FR Paris|GB London Belfast|GG Guernsey|GI Gibraltar|GR Athens|HR Zagreb|HU Budapest|IE Dublin|IM Isle_of_Man|IT Rome|JE Jersey|LI Vaduz|LT Vilnius|LU Luxembourg|LV Riga|MC Monaco|MD Chisinau|ME Podgorica|MK Skopje|MT Malta|NL Amsterdam|NO Oslo|PL Warsaw|PT Lisbon|RO Bucharest|RS Belgrade|RU Kaliningrad Moscow Kirov Volgograd Astrakhan Saratov Ulyanovsk Samara|UA Simferopol Kyiv Kiev Uzhgorod Zaporozhye|SE Stockholm|SI Ljubljana|SK Bratislava|SM San_Marino|TR Istanbul|VA Vatican',
  Asia: 'AE Dubai|AF Kabul|AM Yerevan|AZ Baku|BD Dhaka|BH Bahrain|BN Brunei|BT Thimphu|CN Shanghai Urumqi|CY Nicosia Famagusta|GE Tbilisi|HK Hong_Kong|ID Jakarta Pontianak Makassar Jayapura|IL Jerusalem|IN Kolkata Calcutta|IQ Baghdad|IR Tehran|JO Amman|JP Tokyo|KG Bishkek|KH Phnom_Penh|KP Pyongyang|KR Seoul|KW Kuwait|KZ Almaty Qyzylorda Qostanay Aqtobe Aqtau Atyrau Oral|LA Vientiane|LB Beirut|LK Colombo|MM Yangon Rangoon|MN Ulaanbaatar Hovd|MO Macau|MY Kuala_Lumpur Kuching|NP Kathmandu Katmandu|OM Muscat|PH Manila|PK Karachi|PS Gaza Hebron|QA Qatar|RU Yekaterinburg Omsk Novosibirsk Barnaul Tomsk Novokuznetsk Krasnoyarsk Irkutsk Chita Yakutsk Khandyga Vladivostok Ust-Nera Magadan Sakhalin Srednekolymsk Kamchatka Anadyr|SA Riyadh|SG Singapore|SY Damascus|TH Bangkok|TJ Dushanbe|TL Dili|TM Ashgabat|TW Taipei|UZ Samarkand Tashkent|VN Ho_Chi_Minh Saigon|YE Aden',
  America:
    'AG Antigua|AI Anguilla|AR Argentina/Buenos_Aires Argentina/Cordoba Argentina/Salta Argentina/Jujuy Argentina/Tucuman Argentina/Catamarca Argentina/La_Rioja Argentina/San_Juan Argentina/Mendoza Argentina/San_Luis Argentina/Rio_Gallegos Argentina/Ushuaia Buenos_Aires Catamarca Cordoba Jujuy Mendoza|AW Aruba|BB Barbados|BL St_Barthelemy|BO La_Paz|BQ Kralendijk|BR Noronha Belem Fortaleza Recife Araguaina Maceio Bahia Sao_Paulo Campo_Grande Cuiaba Santarem Porto_Velho Boa_Vista Manaus Eirunepe Rio_Branco|BS Nassau|BZ Belize|CA St_Johns Halifax Glace_Bay Moncton Goose_Bay Blanc-Sablon Toronto Iqaluit Atikokan Winnipeg Resolute Rankin_Inlet Regina Swift_Current Edmonton Cambridge_Bay Inuvik Vancouver Creston Dawson_Creek Fort_Nelson Whitehorse Dawson Coral_Harbour Montreal|CL Santiago Coyhaique Punta_Arenas|CO Bogota|CR Costa_Rica|CU Havana|CW Curacao|DM Dominica|DO Santo_Domingo|EC Guayaquil|GD Grenada|GF Cayenne|GL Nuuk Danmarkshavn Scoresbysund Thule Godthab|GP Guadeloupe|GT Guatemala|GY Guyana|HN Tegucigalpa|HT Port-au-Prince|JM Jamaica|KN St_Kitts|KY Cayman|LC St_Lucia|MF Marigot|MQ Martinique|MS Montserrat|MX Mexico_City Cancun Merida Monterrey Matamoros Chihuahua Ciudad_Juarez Ojinaga Mazatlan Bahia_Banderas Hermosillo Tijuana|NI Managua|PA Panama|PE Lima|PM Miquelon|PR Puerto_Rico|PY Asuncion|SR Paramaribo|SV El_Salvador|SX Lower_Princes|TC Grand_Turk|TT Port_of_Spain|US New_York Detroit Kentucky/Louisville Kentucky/Monticello Indiana/Indianapolis Indiana/Vincennes Indiana/Winamac Indiana/Marengo Indiana/Petersburg Indiana/Vevay Chicago Indiana/Tell_City Indiana/Knox Menominee North_Dakota/Center North_Dakota/New_Salem North_Dakota/Beulah Denver Boise Phoenix Los_Angeles Anchorage Juneau Sitka Metlakatla Yakutat Nome Adak Indianapolis Louisville|UY Montevideo|VC St_Vincent|VE Caracas|VG Tortola|VI St_Thomas',
  Africa:
    'AO Luanda|BF Ouagadougou|BI Bujumbura|BJ Porto-Novo|BW Gaborone|CD Kinshasa Lubumbashi|CF Bangui|CG Brazzaville|CI Abidjan|CM Douala|DJ Djibouti|DZ Algiers|EG Cairo|EH El_Aaiun|ER Asmara Asmera|ES Ceuta|ET Addis_Ababa|GA Libreville|GH Accra|GM Banjul|GN Conakry|GQ Malabo|GW Bissau|KE Nairobi|LR Monrovia|LS Maseru|LY Tripoli|MA Casablanca|ML Bamako|MR Nouakchott|MW Blantyre|MZ Maputo|NA Windhoek|NE Niamey|NG Lagos|RW Kigali|SD Khartoum|SL Freetown|SN Dakar|SO Mogadishu|SS Juba|ST Sao_Tome|SZ Mbabane|TD Ndjamena|TG Lome|TN Tunis|TZ Dar_es_Salaam|UG Kampala|ZA Johannesburg|ZM Lusaka|ZW Harare',
  Antarctica: 'AQ McMurdo Casey Davis DumontDUrville Mawson Palmer Rothera Syowa Troll Vostok|AU Macquarie',
  Pacific:
    'AS Pago_Pago|CK Rarotonga|CL Easter|EC Galapagos|FJ Fiji|FM Chuuk Pohnpei Kosrae Ponape Truk|GU Guam|KI Tarawa Kanton Kiritimati Enderbury|MH Majuro Kwajalein|MP Saipan|NC Noumea|NF Norfolk|NR Nauru|NU Niue|NZ Auckland Chatham|PF Tahiti Marquesas Gambier|PG Port_Moresby Bougainville|PN Pitcairn|PW Palau|SB Guadalcanal|TK Fakaofo|TO Tongatapu|TV Funafuti|UM Midway Wake|US Honolulu Johnston|VU Efate|WF Wallis|WS Apia',
  Australia: 'AU Lord_Howe Hobart Melbourne Sydney Broken_Hill Brisbane Lindeman Adelaide Darwin Perth Eucla',
  Atlantic:
    'BM Bermuda|CV Cape_Verde|ES Canary|FK Stanley|FO Faroe Faeroe|GS South_Georgia|IS Reykjavik|PT Madeira Azores|SH St_Helena',
  Indian:
    'CC Cocos|CX Christmas|IO Chagos|KM Comoro|MG Antananarivo|MU Mauritius|MV Maldives|RE Reunion|SC Mahe|TF Kerguelen|YT Mayotte',
  Arctic: 'SJ Longyearbyen'
};
const tzCountry = z => {
  const i = String(z || '').indexOf('/');
  if (i < 0) return '';
  const a = TZC[z.slice(0, i)],
    n = z.slice(i + 1);
  return ((a || '').split('|').find(x => x.split(' ').slice(1).includes(n)) || '').slice(0, 2);
};
const COUNTRIES = [...new Set(Object.values(TZC).flatMap(v => v.split('|').map(x => x.slice(0, 2))))];
let CO = '',
  TU = ''; /* CO: country code. TU: 'C' or 'F' once picked by hand, else it follows the country */
try {
  CO = localStorage.getItem('ss.country') || '';
  TU = localStorage.getItem('ss.temp') || '';
  if (!CO) {
    CO = tzCountry(Intl.DateTimeFormat().resolvedOptions().timeZone);
    if (CO) localStorage.setItem('ss.country', CO);
  }
} catch (e) {}
if (!COUNTRIES.includes(CO)) CO = '';
const coName = (() => {
  let d = null;
  try {
    d = new Intl.DisplayNames(['en'], { type: 'region' });
  } catch (e) {}
  return c => {
    try {
      return c ? (d ? d.of(c) : c) : '';
    } catch (e) {
      return c;
    }
  };
})();
const tempF = () => (TU ? TU === 'F' : /^(US|PR|VI|GU|AS|MP|UM|LR|FM|MH|PW|KY|BS)$/.test(CO));
/* Brews and recipes always keep °C. For °F the text on screen is changed, before it is drawn, so every "94 °C" and "90 to 96 °C" in the app follows.
   What people typed themselves (data-raw) stays as it is. */
const toF = c => Math.round(+c * 1.8 + 32),
  CRE = /(\d+(?:\.\d+)?)(?:(\s*(?:–|to)\s*)(\d+(?:\.\d+)?))?(\s*)°C/g;
const inF = t => t.replace(CRE, (m, a, mid, b, sp) => toF(a) + (b ? mid + toF(b) : '') + sp + '°F');
function paintF(n) {
  if (n.nodeType === 3) {
    if (n.data.includes('°C') && !n.parentElement?.closest('[data-raw],textarea,script,style')) {
      const t = inF(n.data);
      if (t !== n.data) n.data = t;
    }
  } else if (n.nodeType === 1 && n.textContent.includes('°C')) {
    const w = document.createTreeWalker(n, 4);
    while (w.nextNode()) paintF(w.currentNode);
  }
}
new MutationObserver(L => {
  if (tempF()) L.forEach(m => (m.type === 'characterData' ? paintF(m.target) : m.addedNodes.forEach(paintF)));
}).observe(document.body, { childList: true, subtree: true, characterData: true });
/* a roaster's own country first, then people's own additions, then the rest */
const homeFirst = r => (!CO || r.co === CO || (!r.co && r.own) ? 0 : 1);
const placeOf = (city, co) => [city, co && co !== (CO || 'NL') ? coName(co) : ''].filter(Boolean).join(', ');
function renderSettings() {
  const row = (h, t, x) =>
    `<a class="item opt" href="${h[0] === '/' ? '' : '#'}${h}"><span><span class="t">${t}</span>${x ? `<br><span class="s">${esc(x)}</span>` : ''}</span><span class="r">${CHEV}</span></a>`;
  app.innerHTML = `<section class="band rhead"><div class="wrap"><h1>Settings</h1></div></section>
   <section class="band"><div class="wrap"><div class="list">${canHome() ? row('settings" id="st-home', 'Add to home screen', 'Opens like an app') : ''}${row('country', 'Country and units', [CO && coName(CO), tempF() ? '°F' : '°C'].filter(Boolean).join(' · '))}${row('/recipes/', 'Recipes and grinder settings', 'Every recipe, grinder and machine on its own web page') /* on home this link distracted (Erwin, 24 Dec) */}${row('release-notes', 'Release notes', 'What changed in each version')}${row('privacy', 'Privacy', 'What the app stores')}</div><p class="hint" id="copyr" style="margin-top:18px;text-align:center">© 2026 Erwin Halderman. All rights reserved.<br>Please don’t copy or reuse the code, texts or drawings.</p></div></section>`;
  app
    .querySelector('a[href="/recipes/"]')
    ?.addEventListener('click', () => track('settings_pages')); /* do people find it here? (Erwin, 26 Dec) */
  const a = $('#st-home');
  if (a)
    a.onclick = e => {
      e.preventDefault();
      popHome();
    };
  /* the owner's switch for the cafe part */
  const own = () => {
    if (!(ADM && SESS) || view !== 'settings' || $('#cafe-sw')) return;
    const d = document.createElement('div');
    d.id = 'cafe-sw';
    d.style.marginTop = '24px';
    $('#copyr').before(d);
    const paint = () => {
      const on = cafeOn();
      d.innerHTML = `<span class="lh">Cupgrade Cafe</span><p class="shx" style="margin:0 0 8px">Only you see this switch.</p><div class="seg" role="group" aria-label="Cupgrade Cafe"><button type="button" data-c="1">On</button><button type="button" data-c="0">Off</button></div>${on ? `<div class="list" style="margin-top:14px"><a class="item opt" href="cafe.html"><span><span class="t">Open Cupgrade Cafe</span></span><span class="r">${CHEV}</span></a></div>` : ''}`;
      d.querySelectorAll('button').forEach(b => {
        const me = (b.dataset.c === '1') === on;
        b.classList.toggle('on', me);
        b.setAttribute('aria-pressed', me);
        b.onclick = () => {
          try {
            b.dataset.c === '1' ? localStorage.setItem('ss.cafe', '1') : localStorage.removeItem('ss.cafe');
          } catch (e) {}
          paint();
        };
      });
    };
    paint();
  };
  if (SB_ON && SESS)
    ADM === null
      ? askOwner()
          .then(own)
          .catch(() => {})
      : own();
}
function renderCountry() {
  const L = COUNTRIES.map(c => [c, coName(c)]).sort((a, b) => a[1].localeCompare(b[1])),
    f = tempF();
  app.innerHTML = `<section class="band rhead"><div class="wrap"><h1>Country and units</h1></div></section>
   <section class="band"><div class="wrap rpg"><div class="rgs"><label class="rg" for="co-s">Country <select id="co-s">${CO ? '' : '<option value="">Pick your country</option>'}${L.map(([c, n]) => `<option value="${c}"${c === CO ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>
    <p class="shx" style="margin:0">Roasters from your country come first.${CO ? ' We guess it from your phone’s time zone, not from your location.' : ''}</p>
    <div><span class="lh">Temperature</span><div class="seg" id="co-t"><button type="button" data-t="C">°C</button><button type="button" data-t="F">°F</button></div></div></div></section>`;
  const paint = () =>
    app.querySelectorAll('#co-t button').forEach(b => {
      const on = (b.dataset.t === 'F') === tempF();
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  paint();
  const keep = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
  };
  $('#co-s').onchange = e => {
    if (!e.target.value) return;
    CO = e.target.value;
    keep('ss.country', CO);
    track('country_set', { co: CO });
    paint();
  };
  app.querySelectorAll('#co-t button').forEach(
    b =>
      (b.onclick = () => {
        TU = b.dataset.t;
        keep('ss.temp', TU);
        track('temp_set', { t: TU });
        paint();
      })
  );
}
/* where in the app a "+ Add" happened (Erwin 21 Dec): welcome pop-up, or the page, e.g. log, recipe, coffees, roaster, profile */
const sgFrom = () => (document.getElementById('welp') ? 'welcome' : location.hash.slice(1).split('-')[0] || 'home');
async function suggest(kind, text, extra = {}) {
  text = String(text || '')
    .trim()
    .slice(0, 500);
  if (!text || !SB_ON) return false;
  extra = { from: sgFrom(), ...extra };
  const k = 'mygrind.sg',
    seen = JSON.parse(localStorage.getItem(k) || '[]'),
    id = kind + ':' + norm(text) + ':' + norm(extra.roaster || '');
  if (seen.includes(id)) return true;
  try {
    await sbFetch('/rest/v1/suggestions', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ kind, text, extra, device: DEV })
    });
    seen.push(id);
    localStorage.setItem(k, JSON.stringify(seen.slice(-300)));
    track('suggest', { kind, from: extra.from });
    return true;
  } catch (e) {
    return false;
  }
}
let syncT = null,
  syncing = false,
  lastSync = +localStorage.getItem('mygrind.sync') || 0;
function sbQueue() {
  if (!SB_ON || !SESS) return;
  clearTimeout(syncT);
  syncT = setTimeout(syncNow, 2500);
}
function mergeState(r) {
  let ch = false;
  const del = { ...(r.del || {}), ...(S.del || {}) };
  S.del = del;
  const m = new Map();
  for (const b of r.brews || []) if (b && b.id) m.set(b.id, b);
  for (const b of S.brews) {
    const o = m.get(b.id);
    if (!o || (b.mt || b.ts || 0) >= (o.mt || o.ts || 0)) m.set(b.id, b);
  }
  const nb = [...m.values()]
    .filter(b => !(del[b.id] && del[b.id] >= (b.mt || 0)))
    .sort((a, b) => (b.ts || 0) - (a.ts || 0));
  if (nb.map(b => b.id + (b.mt || '')).join() !== S.brews.map(b => b.id + (b.mt || '')).join()) ch = true;
  S.brews = nb;
  const g = new Map();
  for (const x of r.gear || []) if (x && x.id) g.set(x.id, x);
  for (const x of S.gear) g.set(x.id, x);
  if (g.size !== S.gear.length) ch = true;
  S.gear = [...g.values()];
  S.rs = { ...(r.rs || {}), ...S.rs };
  if (r.prof && (r.prof.ts || 0) > (S.prof.ts || 0)) {
    S.prof = { ...S.prof, ...r.prof };
    ch = true;
  }
  return ch;
}
async function syncNow() {
  if (!SB_ON || !SESS || syncing) return;
  syncing = true;
  try {
    await sbRefresh();
    if (!SESS || !SESS.uid) return;
    const rows = await sbFetch('/rest/v1/user_data?select=data&user_id=eq.' + encodeURIComponent(SESS.uid));
    const mg = mergeState(rows && rows[0] ? rows[0].data || {} : {}),
      ch = tidyGear() || mg;
    saveLocalOnly();
    await sbFetch('/rest/v1/user_data?on_conflict=user_id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({
        user_id: SESS.uid,
        data: { v: 1, brews: S.brews, gear: S.gear, rs: S.rs, prof: S.prof, del: S.del || {} },
        updated_at: new Date().toISOString()
      })
    });
    lastSync = Date.now();
    {
      const e = document.querySelector('#ast');
      if (e) {
        e.className = 'aok';
        e.textContent = '✓ Synced ' + ago(lastSync);
      }
    }
    localStorage.setItem('mygrind.sync', String(lastSync));
    if (ch && ['home', 'my-brews', 'mine', 'brew', 'profile'].includes(view)) route();
    else if (view === 'account' && acctMode !== 'newpw') renderAccount();
  } catch (e) {
    if (e.status === 401) setSess(null);
  } finally {
    syncing = false;
  }
}
const ago = ts => {
  const m = Math.round((Date.now() - ts) / 60000);
  return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : fmtDate(ts);
};
let DB = null,
  UID = null,
  cloud = 'local',
  synced = false;
const brewsCol = () => DB.collection('data/users/' + UID);
const gearCol = () => DB.doc('data/users/' + UID + '/profile').collection('gear');
/* the app can be open twice: first take in what the other tab saved, so nothing is written over */
function takeIn() {
  try {
    const j = JSON.parse(localStorage.getItem(LS) || 'null');
    return j ? mergeState(j) : false;
  } catch (e) {
    return false;
  }
}
const takeShow = () => {
  if (takeIn() && ['home', 'my-brews', 'mine', 'brew', 'profile'].includes(view)) route();
};
addEventListener('storage', e => {
  if (e.key === LS && e.newValue) takeShow();
  else if (e.key === ACTK) {
    try {
      ACT = JSON.parse(e.newValue || 'null');
    } catch (x) {
      ACT = null;
    }
    actBar();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') takeShow();
});
async function putBrew(b) {
  takeIn();
  b = { ...b, mt: Date.now() };
  if (S.del) delete S.del[b.id];
  const i = S.brews.findIndex(x => x.id === b.id);
  if (i >= 0) S.brews[i] = b;
  else S.brews.unshift(b);
  saveLocal();
  try {
    navigator.storage?.persist?.().catch(() => {});
  } catch (e) {} /* ask the browser not to clear our storage */
  if (DB && UID) {
    try {
      await brewsCol()
        .doc(b.id)
        .set(JSON.parse(JSON.stringify(b)));
    } catch (e) {
      toast('Saved on this device only. Cloud save failed.');
    }
  }
}
async function delBrew(id) {
  takeIn();
  S.brews = S.brews.filter(x => x.id !== id);
  (S.del = S.del || {})[id] = Date.now();
  saveLocal();
  if (DB && UID) {
    try {
      await brewsCol().doc(id).delete();
    } catch (e) {}
  }
}
async function addGear(kind, name, extra) {
  name = String(name || '').trim();
  if (!name) return;
  const key = (kind + '-' + name.toLowerCase()).replace(/[^a-z0-9_.~:@+-]+/g, '-').slice(0, 120);
  const ex = S.gear.find(g => g.id === key);
  const item = { id: key, kind, name, ...(ex || {}), ...(extra || {}) };
  if (ex && JSON.stringify(ex) === JSON.stringify(item)) return;
  if (ex) Object.assign(ex, item);
  else S.gear.push(item);
  saveLocal();
  if (DB && UID) {
    try {
      await gearCol().doc(key).set(item);
    } catch (e) {}
  }
}
(async () => {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db) return;
    try {
      DB = db;
      UID = user ? await user.id() : null;
    } catch (e) {
      UID = null;
    }
    DB.collection('catalog').onSnapshot(
      s => {
        S.catalog = s.docs.map(d => ({ ...d.data(), id: d.id }));
        if (view === 'log' || view === 'edit') refreshLists();
      },
      () => {}
    );
    if (!UID) {
      DB = null;
      return;
    }
    cloud = 'cloud';
    const local = S.brews.slice(),
      lgear = S.gear.slice();
    brewsCol().onSnapshot(
      s => {
        const rows = s.docs.filter(d => d.id !== 'profile').map(d => ({ ...d.data(), id: d.id }));
        if (!s.metadata.fromCache && !synced) {
          synced = true;
          const have = new Set(rows.map(r => r.id));
          (async () => {
            for (const b of local)
              if (!have.has(b.id)) {
                try {
                  await brewsCol().doc(b.id).set(b);
                } catch (e) {}
              }
          })();
          for (const b of local) if (!have.has(b.id)) rows.push(b);
        }
        if (rows.length || !s.metadata.fromCache) {
          S.brews = rows.sort((a, b) => (b.ts || 0) - (a.ts || 0));
          saveLocal();
          if (['home', 'my-brews', 'brew'].includes(view)) route();
        }
      },
      () => {}
    );
    gearCol().onSnapshot(
      s => {
        const rows = s.docs.map(d => ({ ...d.data(), id: d.id }));
        if (!s.metadata.fromCache) {
          const have = new Set(rows.map(r => r.id));
          (async () => {
            for (const g of lgear)
              if (!have.has(g.id)) {
                try {
                  await gearCol().doc(g.id).set(g);
                } catch (e) {}
              }
          })();
          for (const g of lgear) if (!have.has(g.id)) rows.push(g);
        }
        const pr = rows.find(r => r.id === 'profile-settings');
        if (pr && (pr.ts || 0) >= (S.prof.ts || 0))
          S.prof = {
            ...S.prof,
            methods: pr.methods || [],
            grinders: pr.grinders || [],
            roast: pr.roast || '',
            roasts: pr.roasts || (pr.roast ? [pr.roast] : []),
            rvar: pr.rvar || 0,
            done: pr.done || S.prof.done || 0,
            extra: S.prof.extra || [],
            logo: pr.logo || S.prof.logo || '',
            ts: pr.ts || 0
          };
        else if (!s.metadata.fromCache && (S.prof.ts || 0) > (pr?.ts || 0)) saveProf();
        if (rows.length || !s.metadata.fromCache) {
          S.gear = rows;
          saveLocal();
        }
      },
      () => {}
    );
  } catch (e) {}
})();

async function saveProf() {
  S.prof.ts = Date.now();
  saveLocal();
  if (DB && UID) {
    try {
      await gearCol()
        .doc('profile-settings')
        .set({
          id: 'profile-settings',
          kind: 'profile',
          methods: S.prof.methods.slice(),
          grinders: S.prof.grinders.slice(),
          roast: S.prof.roast || '',
          roasts: S.prof.roasts || [],
          rvar: S.prof.rvar || 0,
          done: S.prof.done || 0,
          ts: S.prof.ts
        });
    } catch (e) {}
  }
}
const myMethods = () => S.prof.methods.filter(k => METHODS[k]);
/* Erwin 21 Dec: logging a brew adds its method to your methods, unless you removed that method yourself before */
function mRemoved(k, off) {
  const r = new Set(S.prof.mrem || []);
  off ? r.add(k) : r.delete(k);
  S.prof.mrem = [...r];
  /* the machine goes with its method, so adding it again starts with an empty search (Erwin, 24 Dec). Saved brews keep theirs */
  if (off && k === 'moccamaster') {
    S.prof.fmach = FMG;
    S.prof.fmachs = [];
  }
  if (off && k === 'espresso') setMachine('');
}
function autoMethod(k) {
  if (!METHODS[k] || k === 'other' || S.prof.methods.includes(k) || (S.prof.mrem || []).includes(k)) return;
  fmKeep(k);
  S.prof.methods = [...S.prof.methods, k];
  saveProf();
  track('method_auto', { m: k });
}
const myGrinders = () => S.prof.grinders.filter(Boolean);
function defGrinder(fallback, method) {
  /* a machine's built-in grinder is for espresso only, and it is the one to use there */
  if (method) {
    const all = myGrinders(),
      own = norm(machGrinder(myMach())),
      b = all.filter(x => isBuilt(x) && norm(x) === own);
    /* with several machines: the one you use now */ if (method === 'espresso') {
      if (b.length && norm(fallback) !== own) return b[0];
      if (!b.length && isBuilt(fallback)) fallback = '';
    } else {
      if (fallback && isBuilt(fallback)) fallback = '';
      const o = all.filter(x => !isBuilt(x));
      if (o.length === 1) return o[0];
      if (!o.length) return fallback || '';
    }
  }
  const g = myGrinders().filter(
    x => !method || !isBuilt(x) || (method === 'espresso' && norm(x) === norm(machGrinder(myMach())))
  );
  if (g.length === 1) return g[0];
  if (g.length > 1) {
    const n = (x, m) => S.brews.filter(b => (!m || b.method === m) && norm(b.grinder) === norm(x)).length;
    /* the one you use for this method, else the one you use most */ return g
      .slice()
      .sort(
        (a, b) =>
          (method ? n(b, method) - n(a, method) : 0) ||
          n(b) - n(a) ||
          (norm(b) === norm(fallback)) - (norm(a) === norm(fallback))
      )[0];
  }
  return fallback || '';
}
function usualRoast(method) {
  const c = {};
  const add = b => {
    if (b.roast && ROAST[b.roast]) c[b.roast] = (c[b.roast] || 0) + 1;
  };
  S.brews.filter(b => b.method === method).forEach(add);
  if (!Object.keys(c).length) S.brews.forEach(add);
  return (
    Object.keys(c).sort((a, b) => c[b] - c[a])[0] ||
    (ROAST[S.prof.roast] ? S.prof.roast : { phin: 'medium', moka: 'medium' }[method] || 'light')
  );
}
