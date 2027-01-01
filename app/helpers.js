// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Small helpers used everywhere: escaping, rounding, dates

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s =>
  String(s ?? '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const r1 = x => Math.round(x * 10) / 10,
  r5 = x => Math.round(x * 2) / 2;
const mmss = s => {
  s = Math.max(0, Math.round(s));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
const uid = () => 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const brewTitle = b => {
  if (b.method === 'matcha') return b.mat || (MATCHA[b.rk] || MATCHA.matcha).title;
  const mn = mName(b);
  return b.coffee || (b.roaster ? b.roaster + ' ' + mn : mn + ', ' + fmtShort(b.ts));
};
const fmtShort = ts => {
  try {
    return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  } catch (e) {
    return '';
  }
};
const fmtDate = ts => {
  try {
    return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch (e) {
    return '';
  }
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
