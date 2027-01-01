// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Usage stats (only for admins)

let statsDays = 30;
const statsOpen = new Set();
async function renderStats() {
  app.innerHTML = `<section class="band rhead"><div class="wrap"><div class="row" style="justify-content:space-between;align-items:center"><h1>Usage</h1><div class="seg" id="sdays">${[7, 30, 90].map(d => `<button type="button" data-d="${d}" class="${d === statsDays ? 'on' : ''}">${d} days</button>`).join('')}</div></div></div></section><section class="band"><div class="wrap" id="stb"><p class="hint">Loading…</p></div></section>`;
  app.querySelectorAll('#sdays button').forEach(
    b =>
      (b.onclick = () => {
        statsDays = +b.dataset.d;
        renderStats();
      })
  );
  const box = app.querySelector('#stb');
  if (!SB_ON || !SESS) {
    box.innerHTML = '<p>Log in with the admin account on the website to see usage.</p>';
    return;
  }
  try {
    await sbFetch('/rest/v1/rpc/admin_stats_settings', {
      method: 'POST',
      body: JSON.stringify({ exclude_device: DEV })
    });
  } catch (e) {}
  /* the settings go first (they leave out this phone), then everything at once instead of one after another */
  const ask = (f, b, or) =>
      sbFetch('/rest/v1/rpc/' + f, { method: 'POST', body: JSON.stringify(b) }).then(
        x => x || or,
        () => or
      ),
    dy = { days: statsDays };
  const rmap = {};
  Object.keys(RECIPES).forEach(k => (rmap[k] = RECIPES[k].method));
  Object.keys(MATCHA).forEach(k => (rmap[k] = 'matcha'));
  const [d, fb, X, H, Q, P, Z] = await Promise.all([
    ask('admin_stats', dy, null),
    ask('admin_feedback', { lim: 50 }, []),
    ask('admin_stats_extra', dy, {}),
    ask('admin_stats_people', dy, null),
    ask('admin_stats_paths', { ...dy, map: rmap }, null),
    ask('admin_stats_pops', dy, {}),
    ask('admin_stats_share', dy, null)
  ]);
  if (view !== 'stats') return;
  if (!d) {
    box.innerHTML = '<p>Only the app owner can see this page.</p>';
    return;
  }
  const E = d.events || {},
    n = k => +E[k] || 0,
    rname = k => (RECIPES[k] ? METHODS[RECIPES[k].method]?.name + ' · ' + RECIPES[k].short : k || '?');
  const bars = (o, keep, of) => {
    const e = Object.entries(o || {});
    if (!keep) e.sort((a, b) => b[1] - a[1]);
    const m = of || Math.max(1, ...e.map(x => x[1]));
    return e.length
      ? e
          .map(
            ([k, v]) =>
              `<div class="ub"><span>${esc(k)}</span><b>${v}${of ? ` <small>${pct(v, of)}</small>` : ''}</b><i><u style="width:${Math.min(100, Math.round((v / m) * 100))}%"></u></i></div>`
          )
          .join('')
      : '<p class="hint">Nothing yet.</p>';
  };
  const pct = (a, b) => (b ? Math.round((a / b) * 100) + '%' : '–');
  const popsHTML = P => {
    const N = {
        gear: 'Add equipment',
        home: 'Add to home screen',
        save: 'Save a brew',
        acct: 'Make an account',
        rate: 'Feedback',
        share: 'Share with a friend',
        try: 'Something new to try'
      },
      O = P.pops || {},
      R = P.rate || {};
    return `<table class="stbl pops"><tr><th></th><th>Saw it</th><th>Tapped yes</th><th>Did it</th></tr>${Object.keys(N)
      .map(k => {
        const x = O[k] || {};
        return `<tr><td>${N[k]}</td><td>${x.seen || 0}</td><td>${x.tap || 0} <small>${pct(x.tap || 0, x.seen)}</small></td><td>${x.done || 0}${k === 'share' ? '' : ` <small>${pct(x.done || 0, x.seen)}</small>`}</td></tr>`;
      })
      .join('')}</table>
    <p class="hint sx">Share: “did it” counts phones that opened a shared link. Home screen: iPhones can’t tell us, so only Android is counted. ${P.pwa || 0} of ${P.phones || 0} phones opened Cupgrade from the home screen. Something new to try: ${O.try?.close || 0} of ${O.try?.seen || 0} phones closed it${O.try?.seen ? ` (${pct(O.try.close || 0, O.try.seen)})` : ''}.</p>
    <p class="sx"><b>Average rating: ${R.n ? (+R.avg).toFixed(1) + ' of 5' : '–'}</b> (${R.n || 0} ${R.n === 1 ? 'person' : 'people'})</p>`;
  };
  const tasteHTML = t => {
    t = t || {};
    const all = (t.good || 0) + (t.off || 0);
    return all
      ? `<div class="kpis"><div><b>${pct(t.good || 0, all)}</b><span>Just right (${t.good || 0} of ${all} rated brews)</span></div><div><b>${t.after_off ? pct(t.fixed || 0, t.after_off) : '–'}</b><span>Next brew was just right after one that wasn't (${t.fixed || 0} of ${t.after_off || 0})</span></div></div>`
      : '<p class="hint">No rated brews yet.</p>';
  };
  /* Erwin, 23 Dec: the total per method, under it every recipe with how many opened and finished it, and who went no further. All in phones. 24 Dec: without the recipes nobody opened; methods nobody opened are one line */
  const pathHTML = Q => {
    if (!Q) return '<p class="hint">Could not load this. Open the page again to retry.</p>';
    const M = Q.methods || {},
      R = Q.recipes || {},
      G = Q.guides || {},
      by = {},
      tot = m => M[m]?.total || 0,
      add = (m, n, x) => (by[m] = by[m] || []).push({ n, open: x?.open || 0, done: x?.done || 0 });
    Object.keys(RECIPES).forEach(k => {
      if (easyKey(RECIPES[k].method) === k || G[k]) add(rmap[k], 'Beginner’s guide', G[k]);
    });
    [...Object.keys(RECIPES), ...Object.keys(MATCHA)].forEach(k => add(rmap[k], (RECIPES[k] || MATCHA[k]).short, R[k]));
    [...new Set([...Object.keys(R), ...Object.keys(G)])]
      .filter(k => !rmap[k])
      .forEach(k => {
        if (R[k]) add('other', k, R[k]);
        if (G[k]) add('other', k + ' guide', G[k]);
      });
    const ms = [...new Set([...DEVICES, 'matcha', ...Object.keys(by), ...Object.keys(M)])]
      .filter(m => tot(m) || (by[m] && !HIDDEN_M.includes(m) && !MORE_M.includes(m)))
      .sort((a, b) => tot(b) - tot(a));
    const of = (a, b) => a + (b ? ` <small>${pct(a, b)}</small>` : '');
    const none = ms.filter(m => !tot(m)).map(m => METHODS[m]?.name || m);
    return (
      (ms
        .filter(tot)
        .map(
          m =>
            `<div class="gsd"><table class="stbl pops"><tr><th></th><th>Opened</th><th>Finished</th></tr><tr class="mt"><td>${esc(METHODS[m]?.name || 'Other')}</td><td>${tot(m)}</td><td></td></tr>${(
              by[m] || []
            )
              .filter(x => x.open)
              .sort((a, b) => b.open - a.open)
              .map(x => `<tr><td>${esc(x.n)}</td><td>${of(x.open, tot(m))}</td><td>${of(x.done, x.open)}</td></tr>`)
              .join(
                ''
              )}<tr class="nf"><td>Went no further</td><td>${of(M[m]?.only || 0, tot(m))}</td><td></td></tr></table></div>`
        )
        .join('') || '<p class="hint">Nothing opened yet.</p>') +
      (none.length ? `<p class="hint" id="notyet">Not opened yet: ${esc(none.join(', '))}</p>` : '')
    );
  };
  const bysHTML = d => {
    const V = d.recipe_view || {},
      B = d.bys || {},
      ks = Object.keys(V).sort((a, b) => V[b] - V[a]);
    return ks.length
      ? `<table class="stbl">${ks.map(k => `<tr><td>${esc(rname(k))}</td><td>${B[k] || 0} of ${V[k]}</td><td>${pct(B[k] || 0, V[k])}</td></tr>`).join('')}</table>`
      : '<p class="hint">Nothing yet.</p>';
  };
  const guideHTML = d => {
    const G = d.guide || {},
      ks = Object.keys(G);
    return ks.length
      ? ks
          .map(k => {
            const st = G[k],
              n = Math.max(...Object.keys(st).map(Number));
            return `<div class="gsd"><b>${esc(rname(k))}</b><span class="hint">${(d.guide_open || {})[k] || 0} opened · ${(d.guide_done || {})[k] || 0} finished</span>${bars(Object.fromEntries(Array.from({ length: n }, (_, i) => ['Step ' + (i + 1), st[i + 1] || 0])), 1)}</div>`;
          })
          .join('')
      : '<p class="hint">No guide use yet.</p>';
  };
  const fbi = f =>
      `<div class="fbi ${f.status}" data-id="${f.id}"><div class="fbh"><b>${esc(f.name || 'Someone')}</b><span>${esc(fmtDate(f.at))} · ${esc(f.page || '')}</span></div>${f.context?.rating ? `<p><b>Rating: ${+f.context.rating} of 5</b></p>` : ''}<p>${esc(f.note)}</p><p class="hint">${esc(
        (f.context?.trail || [])
          .map(t => t.h)
          .slice(-6)
          .join(' › ')
      )}${f.context?.ua ? ' · ' + esc(/iPhone|iPad|Android|Mac|Windows/.exec(f.context.ua)?.[0] || '') : ''}${f.context?.w ? ' · ' + f.context.w + '×' + f.context.h : ''}</p><div class="row" style="gap:6px">${f.has_shot ? '<button type="button" class="btn alt sm" data-shot>Screenshot</button>' : ''}<button type="button" class="btn ghost sm" data-done>${f.status === 'done' ? 'Reopen' : 'Mark done'}</button></div></div>`,
    sgt = l =>
      `<table class="stbl">${l.map(x => `<tr><td>${esc(x.kind)}</td><td>${esc(x.text)}${x.extra && x.extra.roaster ? ' <span class="hint">(' + esc(x.extra.roaster) + ')</span>' : ''}${x.extra && x.extra.machine ? ' <span class="hint">(espresso machine)</span>' : ''}${x.extra && x.extra.from ? ' <span class="hint">· ' + esc(x.extra.from) + '</span>' : ''}${x.note ? '<br><span class="hint">' + esc(x.note) + '</span>' : ''}</td><td>${esc(x.status)}</td></tr>`).join('')}</table>`;
  const fbN = fb.filter(f => f.status !== 'done'),
    fbD = fb.filter(f => f.status === 'done'),
    sgs = (d.suggestions || []).filter(x => x.text !== 'Oma <b>Tea'),
    /* made up by our own test, before tests were cut off from the database (hidden for Erwin, 24 Dec) */ sgN =
      sgs.filter(x => x.status === 'new'),
    sgD = sgs.filter(x => x.status !== 'new');
  /* conclusions (Erwin, 24 Dec): what the numbers say in plain sentences, and "too few" instead of a guess. MINP people or rated brews before a percentage means something */
  const MINP = 10,
    N = H?.people || 0,
    s1 = H?.steps || {},
    T = d.taste || {},
    rated = (T.good || 0) + (T.off || 0),
    ppl = k => k + (k === 1 ? ' person' : ' people'),
    only = (H?.looked || 0) + (H?.gone || 0);
  const steps = [
    ['Did something in the app', N],
    ['Finished the setup', s1.setup || 0],
    ['Started a brew', s1.start || 0],
    ['Finished a brew', s1.finish || 0],
    ['Saved a brew', s1.save || 0],
    ['Rated a brew', s1.rate || 0]
  ];
  const conclude = () => {
    if (!H) return ['Could not load the numbers about people. Open the page again to retry.'];
    const L = [];
    L.push(
      `<b>${ppl(N)}</b> used Cupgrade.${only ? ` ${only} more ${only === 1 ? 'phone' : 'phones'} only opened it.` : ''}`
    );
    if (N < MINP) L.push('That is too few to draw conclusions. Read the numbers below as single visits.');
    else {
      L.push(`<b>${s1.setup || 0} of ${N}</b> finished the setup.`);
      let w = null;
      steps.slice(1).forEach(([k, v], i) => {
        const a = steps[i];
        if (a[1] - v > (w ? w.d : 0)) w = { d: a[1] - v, a, b: [k, v] };
      });
      if (w) L.push(`The biggest drop is between “${w.a[0]}” (${w.a[1]}) and “${w.b[0]}” (${w.b[1]}).`);
      L.push(`<b>${H.days2 || 0} of ${N}</b> came back on another day.`);
    }
    L.push(
      rated < MINP
        ? rated
          ? `Only ${rated} rated ${rated === 1 ? 'brew' : 'brews'}, too few to say something about taste.`
          : 'No rated brews yet, so nothing to say about taste.'
        : `<b>${pct(T.good || 0, rated)}</b> of ${rated} rated brews were just right.`
    );
    if (H.error_phones) L.push(`${ppl(H.error_phones)} ran into an error. See Errors below.`);
    return L;
  };
  const dayHTML = () => {
    const D = H?.by_day || {},
      ks = Object.keys(D).sort();
    if (!ks.length) return '<p class="hint">No visits yet.</p>';
    const l = [];
    for (let t = Date.parse(ks[0] + 'T00:00:00Z'), e = Date.parse(ks.at(-1) + 'T00:00:00Z'); t <= e; t += 864e5) {
      const k = new Date(t).toISOString().slice(0, 10);
      l.push([k, D[k] || 0]);
    }
    const m = Math.max(...l.map(x => x[1]));
    return `<h4>People per day</h4><div class="spark">${l.map(x => `<i style="height:${x[1] ? Math.max(4, Math.round((x[1] / m) * 100)) : 0}%"></i>`).join('')}</div><div class="spl"><span>${esc(fmtShort(l[0][0]))}</span><span>Most on one day: ${m}</span><span>${l.length > 1 ? esc(fmtShort(l.at(-1)[0])) : ''}</span></div>`;
  };
  const DN = {
      iphone: 'iPhone',
      ipad: 'iPad',
      android: 'Android phone',
      android_tablet: 'Android tablet',
      computer: 'Computer'
    },
    named = (o, f) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [f(k), v])),
    sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
  const kpi = l =>
      `<div class="kpis">${l.map(([t, v]) => `<div><b>${esc(v)}</b><span>${esc(t)}</span></div>`).join('')}</div>`,
    fold = (k, t, h) =>
      `<details class="ufold" data-k="${k}"${statsOpen.has(k) ? ' open' : ''}><summary>${t}</summary><div>${h}</div></details>`,
    hint = t => `<p class="hint sx">${t}</p>`;
  const devN = sum(H?.devices);
  box.innerHTML = `<div class="concl"><h3>What the numbers say</h3><ul>${conclude()
    .map(x => `<li>${x}</li>`)
    .join('')}</ul></div>
   <div class="stset"><span>${d.start_date ? 'Counting from ' + esc(fmtShort(d.start_date)) : 'Counting the last ' + statsDays + ' days'}${d.excluded ? ', without your own ' + (d.excluded > 1 ? d.excluded + ' devices' : 'device') : ''}</span><button type="button" class="lnk" id="ststart">${d.start_date ? 'Start again from today' : 'Start counting from today'}</button></div>
   ${fbN.length ? `<h3>New feedback</h3><div class="fbl" data-raw>${fbN.map(fbi).join('')}</div>` : ''}${sgN.length ? `<h3>New suggestions</h3>${sgt(sgN)}` : ''}
   <h3>People</h3>${kpi([
     ['People who used it', N],
     ['Accounts', d.accounts ?? 0],
     ['Left without a tap', H?.looked || 0],
     ['Bots, link previews or gone at once', H?.gone || 0]
   ])}${hint('Before version 0.22.4 we could not see who only looked, so older visits without a tap are all in the last box.')}${dayHTML()}
   <h3>Where people stop</h3>${hint('How many people got to each step at least once. Someone can save a brew by hand without starting one.')}${bars(Object.fromEntries(steps), 1, Math.max(1, N))}
   <h3>Coming back</h3>${bars({ 'Came back on another day': H?.days2 || 0, 'Saved brews on 2 or more days': H?.brew2 || 0, 'Used Brew again': H?.again || 0 }, 1, Math.max(1, N))}
   <h3>How the coffee tasted</h3>${tasteHTML(d.taste)}
   <h3>Methods and recipes</h3>${hint('Counted in phones. Finished means the timer ran to the end, the shot was timed or the matcha was made.')}${pathHTML(Q)}
   <h3>More</h3>${hint('Times people opened the More list, and what they tapped there. Every tap counts, also twice on one phone.')}${bars(
     {
       'Opened More': n('more_open'),
       ...Object.fromEntries(
         Object.keys(E)
           .filter(k => k.startsWith('more_pick_'))
           .sort((a, b) => E[b] - E[a])
           .map(k => {
             const x = k.slice(10);
             return [
               METHODS[x]?.name ||
                 DRINKS.find(y => y.k === x)?.n ||
                 (x.startsWith('r_') && RECIPES[x.slice(2)]?.title) ||
                 up1(x.replace(/^m_/, '')),
               +E[k]
             ];
           })
       ),
       'Searches without a result': n('more_miss')
     },
     1
   )}
   <h3>Devices and where people come from</h3><h4>Devices</h4>${bars(named(H?.devices, k => DN[k] || k))}${N > devN ? `<p class="hint">${ppl(N - devN)} came before we recorded this.</p>` : ''}<h4>Came from</h4>${hint('Many apps and typed addresses don’t tell us, so this is only a part.')}${bars(named(H?.from, k => k.replace('café', 'cafe')))}
   ${Z ? `<h3>Sharing</h3>${hint('Times people shared the app. “Handed over” means the phone passed the link to an app such as WhatsApp; we can’t see which app, or whether the message was sent.')}${bars({ 'Opened Share Cupgrade': Z.page || 0, 'Tapped Share': Z.tap || 0, 'Handed over': Z.sent || 0, 'Copied the link': Z.copy || 0 }, 1)}<h4>Phones that came in</h4>${bars({ 'Through a shared link': Z.link || 0, 'QR code on Share Cupgrade': Z.qr || 0, 'QR code in a cafe': Z.cafe || 0 }, 1)}` : ''}
   <h3>More details</h3>
   ${fold('errors', 'Errors', (H?.errors || []).length ? `<table class="stbl">${H.errors.map(x => `<tr><td>${esc(ppl(x.people))}</td><td style="overflow-wrap:anywhere">${esc(x.m)}</td><td>${esc(x.v || '')}</td></tr>`).join('')}</table>` : '<p class="hint">None recorded.</p>')}
   ${fold('pops', 'Pop-ups', hint('Phones that saw each one, tapped yes, and really did it within 7 days.') + popsHTML(P))}
   ${fold('guides', 'Beginner’s guides, step by step', hint('Phones that reached each step. Where the number falls, the step may be unclear.') + guideHTML(d))}
   ${fold('bys', '“Before you start” opened', hint('Per recipe: phones that unfolded it, out of phones that opened the recipe.') + bysHTML(d))}
   ${fold('countries', 'Countries', hint('People per country, guessed from their time zone or picked in the menu.') + bars(named(H?.countries, coName)))}
   ${fold('gear', 'Saved brews and grinders', '<h4>Saved brews by method</h4>' + bars(named(d.methods, k => METHODS[k]?.name || k)) + '<h4>Phones per grinder</h4>' + bars(d.grinders))}
   ${fold(
     'find',
     'Find coffee and roasters',
     hint('Phones that did each thing at least once.') +
       bars(
         Object.fromEntries(
           [
             ['Opened Find coffee', (X.find || {}).open],
             ['Searched', (X.find || {}).search],
             ['Used the filter', (X.find || {}).filter],
             ['Opened a roaster', (X.find || {}).roaster_view],
             ['Opened a coffee', (X.find || {}).coffee_view],
             ['Tapped Brew this coffee', (X.find || {}).brew_this]
           ].map(([k, n]) => [k, +n || 0])
         ),
         1
       ) +
       '<h4>Recipes and grinder settings, opened from Settings</h4>' +
       bars({ 'Times tapped': n('settings_pages') }, 1) +
       '<h4>Roaster links tapped</h4>' +
       bars(
         Object.fromEntries(
           Object.entries(X.links || {}).map(([k, v]) => [
             {
               addr: 'Cafe address (Maps)',
               hours: 'Opening hours',
               web: 'Website',
               ig: 'Instagram',
               webshop: 'Webshop',
               buy: 'Buy at roaster'
             }[k] || k,
             v
           ])
         )
       ) +
       `${(X.link_roasters || []).length ? `<p class="hint sx" style="margin-top:8px">Roasters whose links were tapped most</p>${bars(Object.fromEntries(X.link_roasters.map(x => [x.r, x.n])))}` : ''}` +
       '<h4>Roasters opened</h4>' +
       bars(Object.fromEntries((X.roasters || []).map(x => [x.r, x.n]))) +
       '<h4>Searched for</h4>' +
       bars(Object.fromEntries((X.searches || []).map(x => [x.q, x.n])))
   )}
   ${fold('adds', 'Added by people', hint('Things the app didn’t have, by kind and by the place in the app.') + ((X.adds || []).length ? `<table class="stbl">${X.adds.map(x => `<tr><td>${esc(x.kind)}</td><td>${esc({ welcome: 'Welcome pop-up', log: 'Log a brew', profile: 'My equipment', recipe: 'Recipe', coffees: 'Find coffee', roaster: 'Roaster page', coffee: 'Coffee page', suggestions: 'Recipe suggestions', method: 'Method page', find: 'Find coffee', school: 'Brew school' }[x.from] || x.from)}</td><td>${x.n}</td></tr>`).join('')}</table>` : '<p class="hint">Nothing yet.</p>'))}
   ${fold('done', 'Handled feedback and suggestions', (fbD.length ? `<div class="fbl" data-raw>${fbD.map(fbi).join('')}</div>` : '') + (sgD.length ? sgt(sgD) : '') || '<p class="hint">Nothing yet.</p>')}
   ${fold('all', 'All actions', hint('Every action the app counts, how many times.') + bars(E))}`;
  box
    .querySelectorAll('.ufold')
    .forEach(x =>
      x.addEventListener('toggle', () => (x.open ? statsOpen.add(x.dataset.k) : statsOpen.delete(x.dataset.k)))
    );
  box.querySelectorAll('[data-shot]').forEach(
    b =>
      (b.onclick = async () => {
        const it = b.closest('.fbi');
        b.disabled = true;
        try {
          const d = await sbFetch('/rest/v1/rpc/admin_feedback_shot', {
            method: 'POST',
            body: JSON.stringify({ fid: +it.dataset.id })
          });
          if (d) {
            const im = document.createElement('img');
            im.src = d;
            im.className = 'fbimg';
            im.alt = 'Screenshot';
            b.replaceWith(im);
          }
        } catch (e) {
          b.disabled = false;
          toast('Could not load the screenshot.');
        }
      })
  );
  {
    const b = box.querySelector('#ststart');
    if (b)
      b.onclick = async () => {
        const t = new Date(),
          ds =
            t.getFullYear() +
            '-' +
            String(t.getMonth() + 1).padStart(2, '0') +
            '-' +
            String(t.getDate()).padStart(2, '0');
        if (
          !(await askConfirm(
            'Start counting from today?',
            'Earlier visits are kept but no longer counted.',
            'Start from today',
            'Cancel'
          ))
        )
          return;
        try {
          await sbFetch('/rest/v1/rpc/admin_stats_settings', {
            method: 'POST',
            body: JSON.stringify({ start_date: ds, set_start: true })
          });
          renderStats();
        } catch (e) {
          toast('Could not save.');
        }
      };
  }
  box.querySelectorAll('[data-done]').forEach(
    b =>
      (b.onclick = async () => {
        const it = b.closest('.fbi'),
          st = it.classList.contains('done') ? 'seen' : 'done';
        try {
          await sbFetch('/rest/v1/rpc/admin_feedback_status', {
            method: 'POST',
            body: JSON.stringify({ fid: +it.dataset.id, st })
          });
          it.className = 'fbi ' + st;
          b.textContent = st === 'done' ? 'Reopen' : 'Mark done';
        } catch (e) {
          toast('Could not update.');
        }
      })
  );
}
