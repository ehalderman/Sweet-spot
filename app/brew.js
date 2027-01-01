// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// The page of one saved brew

const ezTaste = k => ({ strength: k === 'weak' ? -1 : 0, flavor: k === 'bitter' ? 1 : 0, finish: 0 });
const ezNextDose = (dose, k, m) => {
  if (m === 'moka') return dose;
  /* its basket is always full */ const step = Math.max(1, Math.round(dose * 0.08));
  return k === 'weak' ? Math.round(dose + step) : k === 'bitter' ? Math.round(Math.max(1, dose - step)) : dose;
};
const ezHowMuch = dd => (dd < 1.5 ? 'a little' : dd <= 3.5 ? 'about half a tablespoon' : spoons(dd));
function ezTip(dose, k, m) {
  if (k === 'good') return 'Great. We’ll start from the same recipe next time.';
  if (m === 'moka')
    return k === 'weak'
      ? 'Weak often means the basket wasn’t full. Fill it to the top next time, without pressing. Still weak after that? Grind a little finer.'
      : 'Bitter often means the pot got too hot. Use lower heat next time, and take it off as soon as it sputters. Still bitter after that? Grind a little coarser.';
  const d = ezNextDose(dose, k),
    dd = Math.abs(d - dose);
  return k === 'weak'
    ? `Weak often means too little coffee. Use ${d} g of coffee next time (${ezHowMuch(dd)} more). Still weak after that? Grind a little finer.`
    : `Bitter is often just too strong. Use ${d} g of coffee next time (${ezHowMuch(dd)} less). Still bitter after that? Grind a little coarser.`;
}
/* Erwin 22 Dec: Edit, Delete and Done are icons on the top line of a saved brew; e = edit link, or '' for a button that opens the panel */
const SVI = {
  edit: '<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z"/><path d="M13.5 7l3.5 3.5"/>',
  del: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  done: '<path d="M5 5l14 14M19 5L5 19"/>'
};
const svIcon = k =>
  `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${SVI[k]}</svg>`;
const svTop = (b, e) => {
  const just = JUST === b.id;
  return `<div class="svt">${just ? (lost() ? '<p class="savedok">Not kept on this device</p>' : '<p class="savedok">✓ Saved in My Brews</p>') : '<a class="back" href="#my-brews" id="bdone">‹ My Brews</a>'}<span class="svi">${e ? `<a href="${e}" id="bedit" aria-label="Edit this brew">${svIcon('edit')}</a>` : `<button type="button" id="bedit" aria-label="Edit this brew">${svIcon('edit')}</button>`}<button type="button" id="del" aria-label="Delete this brew">${svIcon('del')}</button>${just ? `<a href="#home" id="bdone" aria-label="Done">${svIcon('done')}</a>` : ''}</span></div>`;
};
/* did this brew use the change from the one before? (a change we have no number for, like "a bit coarser", counts as used) Then one question, right after saving (Erwin, 23 Dec) */
const tgtOf = b => (isEsp(b) ? espTarget(b) : +b.water);
function usedTip(b) {
  const p = S.brews
      .filter(
        x =>
          x.id !== b.id &&
          x.ts < b.ts &&
          x.method === b.method &&
          ((x.rk || '') === (b.rk || '') || (isAuto(x) && isAuto(b)))
      )
      .sort((a, c) => c.ts - a.ts)[0],
    n = p && p.rated && p.useNext && p.next;
  if (!n) return false;
  const F = [
    [+p.dose, n.dose, +b.dose],
    [tgtOf(p), n.water, tgtOf(b)],
    [p.temp, n.temp, b.temp],
    [p.grind, n.grind, b.grind],
    [p.str, n.str, b.str],
    ...(n.ex || []).map((v, i) => [(p.ex || [])[i], v, (b.ex || [])[i]])
  ]
    .map(r => r.map(v => (v == null ? '' : typeof v === 'number' ? r1(v) : String(v))))
    .filter(([w, x]) => x !== '' && String(x) !== String(w));
  return F.every(([, x, y]) => String(x) === String(y));
}
const BTR = {
  yes: ['Yes', 'Good, that change helped.'],
  same: ['Same', 'Good to know: that change made no difference.'],
  no: ['No', 'Good to know: that change didn’t help.']
};
const HERE =
  /iPad/.test(navigator.userAgent) || (IOS && !/iP(hone|od)/.test(navigator.userAgent))
    ? 'tablet'
    : /iP(hone|od)|Android.*Mobile/.test(navigator.userAgent)
      ? 'phone'
      : /Android/.test(navigator.userAgent)
        ? 'tablet'
        : 'computer';
const justLines = b =>
  JUST !== b.id
    ? ''
    : `${
        b.better
          ? `<p class="btr" role="status">${BTR[b.better][1]}</p>`
          : usedTip(b)
            ? `<div class="btr" role="group" aria-labelledby="btrq"><span id="btrq">Better than last time?</span>${Object.keys(
                BTR
              )
                .map(k => `<button type="button" data-better="${k}">${BTR[k][0]}</button>`)
                .join('')}</div>`
            : ''
      }${SB_ON && !DB && !SESS ? `<p class="keep">${lost() ? lostTxt() : `Saved only on this ${HERE}.`} <a href="signup.html" data-keep>Keep it safe ›</a></p>` : ''}`;
app.addEventListener('click', async e => {
  const k = e.target.closest('[data-better]')?.dataset.better;
  if (e.target.closest('[data-keep]')) return track('keep_tap', {});
  if (!k) return;
  const b = S.brews.find(x => x.id === JUST);
  if (!b || b.better) return;
  track('tip_better', { a: k, m: b.method, rk: b.rk || '' });
  await putBrew({ ...b, better: k });
  const w = app.querySelector('.btr');
  if (w) w.outerHTML = `<p class="btr" role="status">${BTR[k][1]}</p>`;
});
let JUST = ''; /* id of the brew just saved: its page has no Brew again, and × goes home (Erwin, 20 Dec) */
function renderBrew(b) {
  const just = JUST === b.id,
    ez = b.easy && b.rated && !b.mtaste;
  const m = METHODS[b.method] || METHODS.other;
  const mrc = b.mtaste && RECIPES[b.rk]?.mix ? RECIPES[b.rk] : null,
    mSL = mrc ? mixSL(mrc) : null;
  const mex = mrc ? (mrc.extras || []).map((e, i) => +(b.ex || [])[i] || 1) : null,
    ma = mrc ? mixAdvise(mrc, b.mtaste, +b.dose, +b.water, mex) : null;
  const a = ma
    ? { good: ma.good }
    : b.easy && b.next && b.rated
      ? { out: b.advice || [], next: b.next, good: !(+b.taste?.strength || +b.taste?.flavor || +b.taste?.finish) }
      : b.rated
        ? (() => {
            const r = advise(b, b.taste || {});
            return b.next && !r.good ? { ...r, next: b.next, out: b.advice || r.out } : r;
          })()
        : null;
  const mixSec = () => {
    const MXL = {
      sweet: 'Sweetness',
      coffee: 'Coffee',
      tex: { foam: 'Foam', cream: 'Cream', coconut: 'Coconut mix' }[mrc.tex] || 'Texture'
    };
    const mm = k => {
      const v = +b.mtaste[k] || 0;
      return `<div class="meter"><span><small>${MXL[k]}</small>${esc(mSL[k].l[v + 2])}</span><span class="tr"><i style="left:${(v + 2) * 25}%"></i></span></div>`;
    };
    const tips = ma.out.filter(o => ma.good || !/^(More|Less) coffee$|^(Less sweet|Sweeter|Softer)$/.test(o.k));
    return `<div style="margin-top:8px">${Object.keys(mSL).map(mm).join('')}</div>${ma.good ? '' : nextHTML([{ l: 'Coffee', was: r1(+b.dose) + ' g', now: r1(ma.next.dose) + ' g' }, { l: 'Water', was: Math.round(+b.water) + ' ' + WU(b.method), now: Math.round(ma.next.water) + ' ' + WU(b.method) }, ...(mrc.extras || []).map((e, i) => (e.n ? null : { l: e.k, was: extraAmt(mrc, i, +b.water, mex[i]), now: extraAmt(mrc, i, ma.next.water, ma.next.ex[i]) })).filter(Boolean)], '')}${tips.length ? `<div class="adv${ma.good ? '' : ' tips'}">${tips.map(o => `<div><b>${esc(o.k)}</b><span>${esc(o.x)}</span></div>`).join('')}</div>` : ''}`;
  };
  const MLB = isEsp(b)
      ? { flavor: 'Taste', strength: 'Body' }
      : { strength: 'Strength', flavor: 'Taste', finish: 'Finish' },
    BSL = slFor(b.method);
  const meter = k => {
    const v = +b.taste?.[k] || 0;
    return `<div class="meter"><span><small>${MLB[k] || ''}</small>${esc(BSL[k].l[v + 2])}</span><span class="tr"><i style="left:${(v + 2) * 25}%"></i></span></div>`;
  };
  /* beginner brews: say in words what they picked and the tip, same look as the guide's last screen (Erwin 20 Dec: the slider overview confused a tester) */
  const easySaid = () => {
    const t = b.taste || {},
      k = +t.strength < 0 ? 'weak' : +t.flavor > 0 ? 'bitter' : 'good',
      L = { weak: 'Too weak', good: 'Just right', bitter: 'Too bitter' }[k];
    const tip =
      k === 'good' ? 'Great. We’ll start from the same recipe next time.' : ((b.advice || [])[0] || {}).x || '';
    return `<h2>How it tasted</h2><p class="ezsaid ${k}"><em>${EZI[k]}</em><span><small>You said</small>${L}</span></p>${tip ? `<div class="eztip ${k}">${esc(tip)}</div>` : ''}`;
  };
  app.innerHTML = `<section class="band rhead"><div class="wrap">${svTop(b, ez ? '' : '#edit-' + esc(b.id))}
   <div class="row" style="gap:14px;margin-top:4px;flex-wrap:nowrap"><span class="ic" style="flex:none;width:60px;height:60px;background:#eef3ef;display:grid;place-items:center">${icon(b.method).replace('viewBox', 'width="46" height="46" viewBox')}</span><div><h1>${esc(brewTitle(b))}</h1><p class="by">${esc([b.coffee ? b.roaster : '', mName(b), fmtDate(b.ts)].filter(Boolean).join(' · '))}</p></div></div>${just ? '' : `<button class="btn svag" type="button" id="again">Brew again${b.useNext ? ' with changes' : ''} ›</button>`}<div id="ezx"></div>${justLines(b)}</div></section>
  <section class="band"><div class="wrap">
   <div class="sec taste">${b.easy && b.rated && !mrc ? easySaid() : mrc ? `<h2>${a.good ? 'A keeper' : 'Next time'}</h2>${mixSec()}` : b.rated ? `<h2>${a.good ? 'A keeper' : 'Next time'}</h2><div style="margin-top:8px">${Object.keys(BSL).map(meter).join('')}</div>${advHTML(a, b.method, 3, '', b)}` : `<h2>Not rated yet</h2><p class="mut" style="margin-top:6px">Tasted it? Rate it to get tips for the next cup.</p><a class="btn" style="margin-top:12px" href="#edit-${esc(b.id)}">Rate this brew ›</a>`}</div>
   ${isEsp(b) && b.rated && a?.good ? saveTip(b) : ''}
   <h2 class="wyb">What you brewed</h2>
   <div class="dl">${isAuto(b) ? `<div><span>Drink</span><b>${esc(cupS(b.mach).s[+b.str || 0])}</b></div>` : b.cup ? `<div><span>Strength</span><b>${esc(cupS(b.mach).s[+b.str || 0])}</b></div><div><span>In the cup</span><b>${esc(b.water)} ml</b></div>` : isEsp(b) ? `<div><span>Dose in</span><b>${esc(b.dose)} g</b></div><div><span>Yield out</span><b>${esc(b.water)} g</b></div>${b.shot ? `<div><span>Time</span><b>${esc(b.shot)} s</b></div>` : ''}` : `<div><span>Coffee</span><b>${esc(b.dose)} g</b></div><div><span>Water</span><b>${esc(b.water)} ${WU(b.method)}</b></div>`}${b.cup ? '' : `<div><span>Ratio</span><b>1:${esc(RT(b.water / b.dose))}</b></div>`}${b.cup && cupS(b.mach).fix ? '' : `<div><span>Grind</span><b>${esc(b.grind || '–')}</b></div>`}<div><span>Grinder</span><b style="font-size:16px">${esc(b.grinder || '–')}</b></div>${ROAST[b.roast] ? `<div><span>Roast</span><b>${ROAST[b.roast].n}</b></div>` : ''}${b.temp !== '' && b.temp != null ? `<div><span>Temperature</span><b>${esc(b.temp)} °C</b></div>` : ''}${b.btime ? `<div><span>Brew time</span><b>${mmss(b.btime)}</b></div>` : ''}${b.stars ? `<div><span>Rating</span><b>${esc(b.stars)}/5</b></div>` : ''}</div>
   ${b.notes ? `<p data-raw style="margin-top:14px">${esc(b.notes)}</p>` : ''}
   ${isEsp(b) && !b.cup ? `<a class="esdial" href="#dial-${esc(b.id)}" style="margin-top:18px"><span><b>${shotsOf(b).some(x => x.sweet) ? 'Dialled in!' : 'Dialling in this coffee'}</b><small>${shotsOf(b).length} shot${shotsOf(b).length > 1 ? 's' : ''} on this grinder</small></span><svg class="chev" viewBox="0 0 28 44" aria-hidden="true"><path d="M4 5l17 17L4 39" fill="none" stroke="#c5540f" stroke-width="9"/></svg></a>` : ''}
  </div></section>`;
  $('#again') && ($('#again').onclick = () => brewAgain(b));
  if (ez)
    $('#bedit').onclick = () => {
      const x = $('#ezx');
      if (x.innerHTML) {
        x.innerHTML = '';
        return;
      }
      const t = b.taste || {},
        was = +t.strength < 0 ? 'weak' : +t.flavor > 0 ? 'bitter' : 'good';
      let k = was;
      x.innerHTML = `<h3 style="margin:18px 0 8px">How was it?</h3><div class="tw ezf">${EZW.map(([k, l]) => `<button type="button" data-k="${k}">${l}</button>`).join('')}</div>
     <label class="fl" style="margin-top:16px">Note<textarea id="eznt" rows="3" placeholder="The coffee you used, or anything you noticed">${esc(b.notes || '')}</textarea></label><div class="row" style="margin-top:8px"><button class="btn sm" type="button" id="eznok">Save changes</button><button class="btn ghost sm" type="button" id="eznx">Cancel</button></div>`;
      const bs = x.querySelectorAll('.ezf button'),
        sel = () => bs.forEach(y => y.setAttribute('aria-pressed', y.dataset.k === k));
      sel();
      bs.forEach(
        y =>
          (y.onclick = () => {
            k = y.dataset.k;
            sel();
          })
      );
      $('#eznx').onclick = () => (x.innerHTML = '');
      $('#eznok').onclick = async () => {
        let nb = { ...b, notes: $('#eznt').value.trim() };
        if (k !== was) {
          const d = +b.dose,
            nd = ezNextDose(d, k, b.method),
            moka = b.method === 'moka';
          nb = {
            ...nb,
            taste: ezTaste(k),
            next: { ...(b.next || { water: +b.water }), dose: nd },
            advice:
              k === 'good'
                ? []
                : [{ k: moka ? 'Technique' : k === 'weak' ? 'More coffee' : 'Less coffee', x: ezTip(d, k, b.method) }],
            useNext: k !== 'good' && !moka
          };
          if (b.rk && S.brews.find(y => y.rk === b.rk && y.easy)?.id === b.id)
            easySet(b.rk, { dose: nd, water: +b.water });
          track('taste_change', { rk: b.rk || '', t: k === 'good' ? 'good' : 'off' });
        }
        if (nb.notes !== (b.notes || '')) track('brew_note', { rk: b.rk || '' });
        await putBrew(nb);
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
