// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// The drawing that fills up during a brew

/* ---------- animation state ---------- */
function model(rc, dose, water) {
  const steps = rc.steps.map(s => ({ ...s, toF: s.to === 'bloom' ? Math.min(0.35, (dose * 2.5) / water) : s.to }));
  const T = steps[steps.length - 1].end;
  const pour = t => {
    let p = 0;
    for (const s of steps) {
      if (s.toF == null) continue;
      if (t >= s.end) p = s.toF;
      else if (t > s.at) {
        p = p + ((s.toF - p) * (t - s.at)) / (s.end - s.at);
        break;
      } else break;
    }
    return p;
  };
  const stepAt = t => steps.find(s => t >= s.at && t < s.end) || (t >= T ? null : steps[0]);
  const cup = t => {
    const m = DRAWAS[rc.method] || rc.method;
    if (rc.shut) {
      const [a, b] = rc.shut,
        k = pour(a) * 0.92;
      return t < a
        ? Math.min(pour(t) * 0.92, k * clamp((t - 8) / (a - 8)))
        : t < b
          ? k
          : k + (0.92 - k) * clamp((t - b) / (T - b));
    }
    if (m === 'moka') {
      const s = steps.find(x => x.type === 'brew');
      return t < s.at ? 0 : clamp((t - s.at) / (s.end - s.at));
    }
    if (m === 'aeropress') {
      const s = steps.find(x => x.type === 'press');
      return t < s.at ? 0 : clamp((t - s.at) / (s.end - s.at));
    }
    if (m === 'frenchpress') {
      const s = steps.find(x => x.type === 'serve');
      return t < s.at ? 0 : clamp((t - s.at) / (s.end - s.at)) * 0.92;
    }
    if (m === 'moccamaster') return Math.max(0, pour(t - 40)) * 0.95;
    return Math.min(pour(t) * 0.92, clamp((t - 25) / (T - 30)) * 0.92);
  };
  return { steps, T, pour, cup, stepAt };
}
function setRect(el, bottom, h) {
  if (!el) return;
  el.setAttribute('y', bottom - h);
  el.setAttribute('height', Math.max(0, h));
}
function draw(box, rc, M, t) {
  if (!box) return;
  const q = s => box.querySelector(s);
  const st = M.stepAt(t),
    p = M.pour(t),
    c = M.cup(t),
    L = Math.max(0, p - c);
  const pouring = st && st.type === 'pour' && t > st.at;
  const fxOn = st && ['swirl', 'stir', 'scoop'].includes(st.type);
  q('#fx')?.setAttribute('opacity', fxOn ? 1 : 0);
  const m = DRAWAS[rc.method] || rc.method;
  if (m === 'phin') {
    const top = 120 - clamp(L) * 52;
    setRect(q('#lv'), 120, 120 - top);
    const cm = (rc.extras || []).some(e => /condensed/i.test(e.k));
    q('#cm').setAttribute('opacity', cm ? 1 : 0);
    setRect(q('#cup'), cm ? 218 : 228, c * (cm ? 58 : 68));
    q('#dp').setAttribute('opacity', c > 0.01 && L > 0.01 ? 1 : 0);
    q('#lid').setAttribute('opacity', p < 0.99 || pouring ? 0 : 1);
    q('#kt').setAttribute('opacity', pouring ? 1 : 0);
    q('#strm').setAttribute('height', Math.max(0, top - 6));
  }
  if (m === 'moka') {
    setRect(q('#cup'), 148, c * 52);
    setRect(q('#tk'), 233, (1 - c) * 70);
    q('#fl').setAttribute('opacity', st && ['heat', 'brew'].includes(st.type) ? 1 : 0);
    q('#dp').setAttribute('opacity', st && st.type === 'brew' ? 1 : 0);
  }
  if (XLV[m]) {
    const [cb, ch, lb, lh] = XLV[m];
    setRect(q('#cup'), cb, c * ch);
    setRect(q('#lv'), lb, clamp(L) * lh);
    q('#dp')?.setAttribute('opacity', c > 0.01 && L > 0.01 && !(rc.shut && t >= rc.shut[0] && t < rc.shut[1]) ? 1 : 0);
  }
  if (m === 'v60') {
    const top = 138 - clamp(L / 0.55) * 86;
    setRect(q('#lv'), 138, 138 - top);
    setRect(q('#cup'), 230, c * 58);
    q('#bed').setAttribute('y', p > 0 ? 112 - Math.min(6, p * 20) : 112);
    q('#dp').setAttribute('opacity', c > 0.01 && L > 0.01 ? 1 : 0);
    q('#kt').setAttribute('opacity', pouring ? 1 : 0);
    q('#strm').setAttribute('height', Math.max(0, top - 6));
  }
  if (m === 'aeropress') {
    const top = 152 - clamp(L * 1.0) * 96;
    setRect(q('#lv'), 152, 152 - top);
    setRect(q('#cup'), 230, c * 50);
    const pressing = (st && st.type === 'press') || t >= M.T;
    let py = -130;
    if (t >= 10) py = 40 - 30;
    if (pressing || c > 0) py = Math.min(top - 40, 138 - 40);
    q('#plg').setAttribute('transform', `translate(0,${py})`);
    q('#bed').setAttribute('height', c > 0.95 ? 8 : 14);
    q('#bed').setAttribute('y', c > 0.95 ? 144 : 138);
    q('#kt').setAttribute('opacity', pouring ? 1 : 0);
    q('#strm').setAttribute('height', Math.max(0, top - 6));
  }
  if (m === 'moccamaster') {
    setRect(q('#tk'), 118, (1 - p) * 50);
    setRect(q('#lv'), 112, clamp(L * 3) * 30);
    setRect(q('#cup'), 198, c * 44);
    q('#dp').setAttribute('opacity', c > 0.01 && t < M.T - 30 ? 1 : 0);
  }
  if (m === 'frenchpress') {
    const fill = clamp(p - c) * 150;
    const top = 220 - fill;
    setRect(q('#lv'), 220, fill);
    setRect(q('#cup'), 228, (c * 30) / 0.92);
    const stirred = t >= 240;
    q('#bed').setAttribute('y', stirred || p < 0.05 ? 204 : top);
    const pr = steps(M, 'press');
    let mesh = 84;
    if (t >= pr.at) {
      mesh = 84 + (Math.max(84, top - 6) - 84) * clamp((t - pr.at) / (pr.end - pr.at));
    }
    q('#plg').setAttribute('transform', `translate(0,${mesh - 84})`);
    q('#kt').setAttribute('opacity', pouring ? 1 : 0);
    q('#strm').setAttribute('height', Math.max(0, top - 6));
  }
}
const steps = (M, type) => M.steps.find(s => s.type === type);
