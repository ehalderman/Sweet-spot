// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// The taste questions and how advice is shown

const q2 = s => app.querySelector(s);

ICON.espresso = ESPIC;

/* mixed drinks: taste is about the balance of coffee, sweetness and texture, not the brew */
const TEX = {
  foam: {
    q: 'How was the egg foam?',
    l: ['Runny', 'Too thin', 'Light and creamy', 'Too heavy', 'Far too thick'],
    lo: 'Whip the foam longer, until it is pale and holds a soft peak. A cold, fresh yolk whips best.',
    hi: 'Whip a little less, or loosen the foam with a spoon of coffee.'
  },
  cream: {
    q: 'How was the salted cream?',
    l: ['Runny', 'Too thin', 'Silky', 'Too stiff', 'Far too stiff'],
    lo: 'Whip the cream a little longer, until it just holds its shape.',
    hi: 'Stop whipping earlier: it should still pour slowly, like melted ice cream.'
  },
  coconut: {
    q: 'How was the coconut mix?',
    l: ['Watery', 'Too thin', 'Creamy', 'Too heavy', 'Far too thick'],
    lo: 'Use colder, crushed ice and blend a little shorter, or use coconut cream instead of milk.',
    hi: 'Add a little more ice, or blend a bit longer.'
  }
};
function mixSL(rc) {
  const o = {
    sweet: {
      q: 'How sweet was it?',
      l: ['Not sweet at all', 'Not sweet enough', 'Just right', 'Too sweet', 'Far too sweet']
    },
    coffee: {
      q: 'How much coffee came through?',
      l: ['Hardly any', 'Too milky', 'Just right', 'Too strong', 'Far too strong']
    }
  };
  if (rc.tex) o.tex = TEX[rc.tex];
  return o;
}
function mixAdvise(rc, t, dose, water, ex) {
  const out = [],
    nx = { dose, water, ex: ex.slice() };
  const E = rc.extras || [];
  /* always a step you can measure: small amounts are rounded, so go on until the amount really changes */
  const amt = (i, v) => extraAmt(rc, i, water, v),
    step = (i, f) => {
      let v = ex[i] * f;
      for (let n = 0; n < 12 && amt(i, v) === amt(i, ex[i]); n++) v *= f < 1 ? 0.9 : 1.1;
      return amt(i, v) === amt(i, ex[i]) ? ex[i] : v;
    };
  const sw = E.map((e, i) => (/condensed|honey/i.test(e.k) ? i : -1)).filter(i => i >= 0),
    milk = E.map((e, i) => (/coconut|cream/i.test(e.k) ? i : -1)).filter(i => i >= 0);
  if (t.sweet) {
    const f = 1 - 0.25 * t.sweet;
    sw.forEach(i => (nx.ex[i] = step(i, Math.max(0.2, f))));
    const i = sw[0];
    out.push({
      k: t.sweet > 0 ? 'Less sweet' : 'Sweeter',
      x:
        i == null
          ? ''
          : nx.ex[i] === ex[i]
            ? `Leave out the ${E[i].k.toLowerCase()}.`
            : `Use ${extraAmt(rc, i, water, nx.ex[i])} of ${E[i].k.toLowerCase()} instead of ${extraAmt(rc, i, water, ex[i])}.`
    });
  }
  if (t.coffee < 0) {
    nx.dose = r1(dose + 2 * -t.coffee);
    nx.water = Math.round((nx.dose * water) / dose);
    out.push({
      k: 'More coffee',
      x: `Make a bigger shot: ${nx.dose} g of coffee with ${nx.water} ${WU(rc.method)} of water. Keep the rest the same.`
    });
  } else if (t.coffee > 0) {
    if (milk.length) {
      milk.forEach(i => (nx.ex[i] = step(i, 1 + 0.25 * t.coffee)));
      out.push({
        k: 'Softer',
        x: `Use ${extraAmt(rc, milk[0], water, nx.ex[milk[0]])} of ${E[milk[0]].k.toLowerCase()} to round off the coffee.`
      });
    } else {
      nx.dose = r1(Math.max(6, dose - 2 * t.coffee));
      nx.water = Math.round((nx.dose * water) / dose);
      out.push({
        k: 'Less coffee',
        x: `Make a smaller shot: ${nx.dose} g of coffee with ${nx.water} ${WU(rc.method)} of water.`
      });
    }
  }
  if (t.tex && TEX[rc.tex])
    out.push({
      k: rc.tex === 'foam' ? 'The foam' : rc.tex === 'cream' ? 'The cream' : 'The coconut mix',
      x: t.tex < 0 ? TEX[rc.tex].lo : TEX[rc.tex].hi
    });
  if (nx.water !== water) nx.ex = nx.ex.map(v => (v * water) / nx.water);
  const good = !out.length;
  if (good) out.push({ k: 'Keep it', x: 'That sounds like a lovely drink. Brew it the same way next time.' });
  return { out, next: nx, good };
}
/* Nothing is chosen in advance, so "Just right" is only saved when somebody taps it or another answer (Erwin, 1 Jan 2027). rated: the answers are already given, show them all */
function tasteUI(box, taste, onch, SL = window.SL_, rated = false) {
  const told = new Set(rated ? Object.keys(SL) : Object.keys(SL).filter(k => +taste[k]));
  box.innerHTML = Object.entries(SL)
    .map(
      ([k, s]) =>
        `<div class="sl"><b id="lb-${k}">${esc(s.q)}</b><div class="tw" id="sl-${k}" role="group" aria-labelledby="lb-${k}">${(s.all ? [-2, -1, 0, 1, 2] : [-1, 0, 1]).map(v => `<button type="button" data-v="${v}">${esc(s.l[v + 2])}</button>`).join('')}</div></div>`
    )
    .join('');
  Object.entries(SL).forEach(([k, s]) => {
    const bs = box.querySelectorAll(`#sl-${k} button`),
      up = () => {
        const v = +taste[k] || 0,
          w = s.all ? v : Math.sign(v);
        bs.forEach(b => b.setAttribute('aria-pressed', told.has(k) && +b.dataset.v === w));
      };
    up();
    bs.forEach(
      b =>
        (b.onclick = () => {
          taste[k] = +b.dataset.v;
          told.add(k);
          up();
          onch();
        })
    );
  });
}
/* the button that saves says so when nothing was tapped */
const saveTxt = tasted => (tasted ? 'Save to My Brews ›' : 'Save without taste ›');
function nextHTML(rows, btn, title = 'Next time', after = '') {
  const ch = rows.filter(r => r.was != null && String(r.was) !== String(r.now)),
    same = rows.filter(r => !(r.was != null && String(r.was) !== String(r.now)));
  if (!ch.length && !after && rows.every(r => r.was != null)) return '';
  return `<div class="nextbox"><div class="nh">${title}${ch.length ? ', change ' + (ch.length === 1 ? 'this' : 'these') : ''}</div><table class="nt">${ch.map(r => `<tr class="ch"><th>${esc(r.l)}</th><td class="was">${esc(r.was)}</td><td class="to">→</td><td class="now">${esc(r.now)}</td></tr>`).join('')}${same.length ? `<tr class="sm"><td colspan="4">Keep the same: ${same.map(r => `${esc(r.l.toLowerCase())} <b>${esc(r.now)}</b>`).join(', ')}</td></tr>` : ''}</table>${after}${btn}</div>`;
}
/* the reason and the second change, inside the green box (one change at a time, Erwin 23 Dec) */
const whyHTML = o => {
  const w = (o || []).find(x => x.why),
    n = (o || []).find(x => x.then);
  return (
    (w ? `<p class="nwhy">${esc(w.why)}</p>` : '') +
    (n ? `<p class="nthen"><b>If that isn’t enough:</b> ${esc(n.x)}</p>` : '')
  );
};
function advHTML(a, method, max = 3, btn = '', cur = null) {
  if (cur?.cup && !a.good) return cupBox(cur, a) + btn;
  const n = a.next,
    m = METHODS[method] || METHODS.other;
  if (!a.good) {
    const E = method === 'espresso';
    const rows = [
      { l: E ? 'Dose in' : 'Coffee', was: cur ? r1(+cur.dose) + ' g' : null, now: r1(+n.dose) + ' g' },
      {
        l: E ? 'Yield out' : 'Water',
        was: cur ? Math.round(E ? espTarget(cur) : +cur.water) + (E ? ' g' : ' ' + WU(method)) : null,
        now: Math.round(+n.water) + (E ? ' g' : ' ' + WU(method))
      }
    ];
    if (n.grind || cur?.grind)
      rows.push({ l: 'Grind', was: cur && cur.grind ? String(cur.grind) : null, now: String(n.grind || cur.grind) });
    if (n.temp != null && n.temp !== '' && m.temp != null)
      rows.push({
        l: 'Temperature',
        was: cur && cur.temp != null && cur.temp !== '' ? cur.temp + ' °C' : null,
        now: n.temp + ' °C'
      });
    if (cur && !cur.grind && !n.grind && a.out.some(o => /grind/i.test(o.k) && !o.then)) {
      const gx = a.out.find(o => /grind/i.test(o.k)).x;
      rows.push({
        l: 'Grind',
        was: '',
        now: /finer/i.test(gx) ? 'a bit finer' : /coarser/i.test(gx) ? 'a bit coarser' : 'adjust'
      });
    }
    {
      const o = a.out[0];
      if (o && /^(Technique|Time|Small tweak|Machine)$/.test(o.k) && o.why)
        rows.push({ l: o.k === 'Time' ? 'Time' : 'Do this', was: '', now: o.x });
    }
    return nextHTML(rows, btn, 'Next time', whyHTML(a.out));
  }
  return `<div class="adv">${a.out
    .slice(0, max)
    .map(
      (o, i) =>
        `<div class="${i === 0 && !a.good ? 'first' : ''}"><b>${i === 0 && !a.good ? 'Try first: ' : ''}${esc(o.k)}</b><span>${esc(o.x)}</span></div>`
    )
    .join('')}</div>
  ${a.good ? '' : `<div class="nextbox">Next time: <b>${esc(n.dose)} g</b> coffee · <b>${esc(n.water)} ${WU(method)}</b> water${n.grind ? ` · grind <b>${esc(n.grind)}</b>` : ''}${n.temp != null && m.temp != null ? ` · <b>${esc(n.temp)} °C</b>` : ''}${btn}</div>`}`;
}
