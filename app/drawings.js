// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Drawings of the methods and brewers

/* ---------- drawings (style B: flat green and orange, no outlines) ---------- */
const DG = '#1f4d3a',
  DGD = '#123327',
  DGL = '#d9e6dd',
  DO = '#c5540f',
  DC = '#5a3420',
  DCD = '#3d2214',
  DW = '#a9d3e6',
  DK_ = '#f1e3cc',
  DDK = '#2b2b2b';
const LIQ = DC;
const defs = '';
const fx = `<g id="fx" opacity="0"><circle cx="170" cy="30" r="18" fill="var(--acc)"/><g class="spin"><path d="M160 30a10 10 0 1 1 10 10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M166 36l4 4-4 4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>`;
const kettle = `<g id="kt" opacity="0"><rect id="strm" x="98" y="0" width="4" height="40" rx="2" fill="${DW}"/></g>`;
const nokettle = `<g id="kt" opacity="0" style="display:none"><rect id="strm" x="0" y="0" width="0" height="0"/></g>`;
const drp = (x, y) => `<circle id="dp" class="drip" cx="${x}" cy="${y}" r="3.5" fill="${DC}" opacity="0"/>`;
const srvB = top => `<clipPath id="srv"><path d="M58 ${top} Q54 230 100 232 Q146 230 142 ${top} Z"/></clipPath>
<path d="M144 ${top + 12} q22 2 20 22 q-2 14 -22 14" fill="none" stroke="${DG}" stroke-width="8" stroke-linecap="round"/>
<path d="M58 ${top} Q54 230 100 232 Q146 230 142 ${top} Z" fill="${DGL}"/>
<rect id="cup" x="40" y="230" width="120" height="0" fill="${DC}" clip-path="url(#srv)"/>
<rect x="74" y="${top + 10}" width="6" height="30" rx="3" fill="#fff" opacity=".5"/>`;
const hid = `<rect id="lv" x="0" y="0" width="0" height="0" fill="none"/><rect id="bed" x="0" y="0" width="0" height="0" fill="none"/>`;
const SVG = {
  v60: () => `<svg viewBox="0 0 200 240" role="img" aria-label="V60 dripper on a glass server">${srvB(166)}${hid}
  <rect x="58" y="146" width="84" height="12" rx="6" fill="${DG}"/>
  <path d="M40 54 h120 l-42 86 q-2 4 -6 4 h-24 q-4 0 -6 -4z" fill="${DG}"/>
  <path d="M58 62 l28 66 M142 62 l-28 66 M100 62 v70" stroke="${DGD}" stroke-width="3" stroke-linecap="round" opacity=".5"/>
  <path d="M46 46 h108 l-4 10 h-100z" fill="${DK_}"/>
  <rect x="34" y="50" width="132" height="8" rx="4" fill="${DG}"/>
  ${drp(100, 162)}${nokettle}${fx}</svg>`,
  chemex: () => `<svg viewBox="0 0 200 240" role="img" aria-label="Chemex with a paper filter">
  <clipPath id="srv"><path d="M90 128 Q42 168 52 212 Q58 232 100 232 Q142 232 148 212 Q158 168 110 128Z"/></clipPath>
  <clipPath id="cone"><path d="M48 30 h104 l-40 86 h-24z"/></clipPath>
  <path d="M90 128 Q42 168 52 212 Q58 232 100 232 Q142 232 148 212 Q158 168 110 128Z" fill="${DGL}"/>
  <rect id="cup" x="40" y="230" width="120" height="0" fill="${DC}" clip-path="url(#srv)"/>
  <path d="M44 36 h112 l-46 92 h-20z" fill="${DGL}"/>
  <path d="M48 30 h104 l-40 86 h-24z" fill="${DK_}"/>
  <rect id="bed" x="40" y="112" width="120" height="30" fill="${DCD}" clip-path="url(#cone)"/>
  <rect id="lv" x="40" y="138" width="120" height="0" fill="${DC}" clip-path="url(#cone)"/>
  <path d="M82 112 h36 l6 26 h-48z" fill="${DO}"/>
  <circle cx="100" cy="125" r="5" fill="${DGD}"/><path d="M100 130 l-6 16 M100 130 l6 16" stroke="${DGD}" stroke-width="3" stroke-linecap="round"/>
  <rect x="66" y="150" width="6" height="40" rx="3" fill="#fff" opacity=".5"/>
  ${drp(100, 150)}${nokettle}${fx}</svg>`,
  kalita:
    () => `<svg viewBox="0 0 200 240" role="img" aria-label="Kalita Wave dripper on a glass server">${srvB(172)}${hid}
  <rect x="54" y="150" width="92" height="12" rx="6" fill="${DG}"/>
  <path d="M44 62 h112 l-16 82 q-1 6 -7 6 h-66 q-6 0 -7 -6z" fill="${DG}"/>
  <clipPath id="kb"><path d="M44 62 h112 l-16 82 h-80z"/></clipPath><g clip-path="url(#kb)" stroke="${DGD}" stroke-width="3" opacity=".5" fill="none">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<path d="M${44 + i * 11.2} 66 L${60 + i * 8} 144"/>`).join('')}</g>
  <path d="M48 54 h104 l-2 10 h-100z" fill="${DK_}"/>
  <rect x="38" y="58" width="124" height="8" rx="4" fill="${DG}"/>
  ${drp(100, 166)}${nokettle}${fx}</svg>`,
  phin: () => `<svg viewBox="0 0 200 240" role="img" aria-label="Vietnamese phin filter on a glass">
  <clipPath id="gls"><path d="M62 134 h76 l-6 92 q-1 6 -7 6 h-50 q-6 0 -7 -6z"/></clipPath>
  <clipPath id="chb"><rect x="78" y="70" width="44" height="50"/></clipPath>
  <path d="M62 134 h76 l-6 92 q-1 6 -7 6 h-50 q-6 0 -7 -6z" fill="${DGL}"/>
  <rect id="cm" x="50" y="218" width="100" height="16" fill="#f3e3c3" clip-path="url(#gls)" opacity="0"/>
  <rect id="cup" x="50" y="228" width="100" height="0" fill="${DC}" clip-path="url(#gls)"/>
  <rect x="70" y="140" width="6" height="40" rx="3" fill="#fff" opacity=".5"/>
  <rect x="48" y="122" width="104" height="10" rx="5" fill="${DG}"/>
  <path d="M70 66 h60 l-4 56 h-52z" fill="${DG}"/>
  <rect x="78" y="70" width="44" height="50" fill="${DGL}"/>
  <rect id="bed" x="78" y="110" width="44" height="10" fill="${DCD}" clip-path="url(#chb)"/>
  <rect id="lv" x="78" y="120" width="44" height="0" fill="${DC}" clip-path="url(#chb)"/>
  ${drp(100, 140)}
  <g id="lid"><rect x="66" y="50" width="68" height="12" rx="6" fill="${DO}"/><rect x="92" y="40" width="16" height="12" rx="4" fill="${DO}"/></g>
  ${kettle}${fx}</svg>`,
  moka: () => `<svg viewBox="0 0 200 240" role="img" aria-label="Moka pot">
  <clipPath id="ch"><path d="M84 148 l-4 -52 h40 l-4 52z"/></clipPath>
  <clipPath id="bo"><path d="M84 158 h32 l6 75 h-44z"/></clipPath>
  <g id="fl" opacity="0"></g>
  <path d="M52 230 L68 158 h64 l16 72 q0 3 -3 3 h-90 q-3 0 -3 -3z" fill="${DG}"/>
  <path d="M84 158 h32 l6 75 h-44z" fill="#2a6049"/>
  <rect id="tk" x="70" y="233" width="60" height="0" fill="${DW}" opacity=".55" clip-path="url(#bo)"/>
  <rect x="62" y="148" width="76" height="12" rx="3" fill="${DGD}"/>
  <path d="M68 148 L56 96 h88 l-12 52z" fill="${DG}"/>
  <path d="M84 148 l-4 -52 h40 l-4 52z" fill="#2a6049"/>
  <rect id="cup" x="70" y="148" width="60" height="0" fill="${DC}" clip-path="url(#ch)"/>
  <path d="M56 96 L38 88 l20 -2z" fill="${DG}"/>
  <path d="M50 92 q4 -10 14 -12 h72 q10 2 14 12z" fill="${DG}"/>
  <rect x="92" y="70" width="16" height="12" rx="5" fill="${DGD}"/>
  <path d="M144 100 h14 q10 0 8 12 l-6 30 q-2 6 -8 6 h-6" fill="none" stroke="${DDK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
  <g id="dp" opacity="0" fill="none" stroke="${DG}" stroke-width="3" stroke-linecap="round"><path d="M36 80 q-8 -10 0 -18 t0 -14" opacity=".4"/><path d="M48 76 q-8 -10 0 -16" opacity=".4"/></g>
  ${fx}</svg>`,
  aeropress: () => `<svg viewBox="0 0 200 240" role="img" aria-label="AeroPress on a mug">
  <clipPath id="ch"><rect x="72" y="40" width="56" height="112"/></clipPath>
  <clipPath id="mug"><path d="M56 178 h88 l-5 46 q-2 4 -6 4 h-66 q-4 0 -6 -4z"/></clipPath>
  <path d="M146 184 q26 0 26 18 t-28 18" fill="none" stroke="${DO}" stroke-width="10" stroke-linecap="round"/>
  <path d="M50 172 h100 l-6 54 q-2 6 -8 6 h-72 q-6 0 -8 -6z" fill="${DO}"/>
  <rect id="cup" x="40" y="230" width="120" height="0" fill="${DC}" clip-path="url(#mug)"/>
  <rect x="68" y="38" width="64" height="122" rx="10" fill="${DGL}"/>
  <rect id="bed" x="72" y="138" width="56" height="14" fill="${DCD}" clip-path="url(#ch)"/>
  <rect id="lv" x="72" y="152" width="56" height="0" fill="${DC}" clip-path="url(#ch)"/>
  <g id="plg" transform="translate(0,-120)"><rect x="76" y="-80" width="48" height="112" rx="8" fill="${DG}"/><rect x="60" y="-88" width="80" height="12" rx="6" fill="${DG}"/><rect x="72" y="30" width="56" height="10" rx="5" fill="${DGD}"/></g>
  <rect x="82" y="44" width="6" height="50" rx="3" fill="#fff" opacity=".35"/>
  <rect x="54" y="156" width="92" height="12" rx="6" fill="${DG}"/>
  ${kettle}${fx}</svg>`,
  moccamaster: () => `<svg viewBox="0 0 200 240" role="img" aria-label="Filter coffee machine">
  <clipPath id="tank"><rect x="20" y="66" width="56" height="52" rx="4"/></clipPath>
  <clipPath id="jug"><path d="M106 152 h64 l6 42 q1 4 -4 4 h-68 q-5 0 -4 -4z"/></clipPath>
  <rect x="12" y="204" width="176" height="26" rx="8" fill="${DG}"/>
  <rect x="22" y="212" width="14" height="9" rx="4.5" fill="${DO}"/><rect x="40" y="212" width="14" height="9" rx="4.5" fill="#fff" opacity=".7"/>
  <rect x="16" y="120" width="64" height="86" rx="4" fill="${DG}"/>
  <rect x="26" y="126" width="8" height="74" rx="4" fill="#fff" opacity=".18"/>
  <rect x="16" y="62" width="64" height="60" rx="6" fill="${DGL}"/>
  <rect id="tk" x="20" y="118" width="56" height="0" fill="${DW}" clip-path="url(#tank)"/>
  <rect x="22" y="66" width="6" height="30" rx="3" fill="#fff" opacity=".6"/>
  <rect x="14" y="54" width="68" height="10" rx="5" fill="${DGD}"/>
  <path d="M78 58 h64 v10" fill="none" stroke="${DG}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
  <rect x="78" y="100" width="24" height="7" fill="${DG}"/>
  <rect id="lv" x="0" y="0" width="0" height="0" fill="none"/>
  <path d="M94 74 h92 l-28 46 q-2 3 -6 3 h-24 q-4 0 -6 -3z" fill="${DG}"/>
  <rect x="90" y="70" width="100" height="8" rx="4" fill="${DG}"/>
  ${drp(140, 128)}
  <rect x="98" y="198" width="80" height="8" rx="4" fill="${DGD}"/>
  <path d="M106 152 h64 l6 42 q1 4 -4 4 h-68 q-5 0 -4 -4z" fill="${DGL}"/>
  <rect id="cup" x="98" y="198" width="84" height="0" fill="${DC}" clip-path="url(#jug)"/>
  <rect x="102" y="142" width="72" height="12" rx="6" fill="${DGD}"/>
  <path d="M174 160 q16 2 14 16 q-2 10 -12 10" fill="none" stroke="${DGD}" stroke-width="7" stroke-linecap="round"/>
  ${fx}</svg>`,
  frenchpress: () => `<svg viewBox="0 0 200 240" role="img" aria-label="French press and a cup">
  <clipPath id="fp"><rect x="66" y="80" width="68" height="140" rx="8"/></clipPath>
  <clipPath id="mug"><path d="M152 200 h32 l-3 26 h-26z"/></clipPath>
  <path d="M136 92 q28 2 26 34 q-2 26 -26 28" fill="none" stroke="${DG}" stroke-width="10" stroke-linecap="round"/>
  <rect x="66" y="80" width="68" height="140" rx="8" fill="${DGL}"/>
  <rect id="lv" x="60" y="220" width="80" height="0" fill="${DC}" clip-path="url(#fp)"/>
  <rect id="bed" x="60" y="204" width="80" height="16" fill="${DCD}" clip-path="url(#fp)"/>
  <rect x="70" y="86" width="6" height="40" rx="3" fill="#fff" opacity=".5"/>
  <g id="plg"><rect id="rod" x="97" y="30" width="6" height="56" rx="3" fill="${DGD}"/><circle cx="100" cy="26" r="10" fill="${DO}"/><rect x="68" y="84" width="64" height="8" rx="4" fill="${DGD}"/></g>
  <rect x="62" y="68" width="76" height="14" rx="7" fill="${DG}"/>
  <rect x="60" y="214" width="80" height="14" rx="7" fill="${DG}"/>
  <path d="M184 206 q12 0 12 9 t-12 9" fill="none" stroke="${DO}" stroke-width="5" stroke-linecap="round"/>
  <path d="M148 196 h40 l-4 32 q-1 4 -5 4 h-26 q-4 0 -5 -4z" fill="${DO}"/>
  <rect id="cup" x="140" y="228" width="52" height="0" fill="${DC}" clip-path="url(#mug)"/>
  ${kettle}${fx}</svg>`
};
/* method list icons: the same drawings, static, mid-brew */
const ICS = body => `<svg viewBox="0 0 200 240">${body}</svg>`;
const ICON = {
  v60: ICS(
    `<clipPath id="iv"><path d="M58 166 Q54 230 100 232 Q146 230 142 166 Z"/></clipPath><path d="M144 178 q22 2 20 22 q-2 14 -22 14" fill="none" stroke="${DG}" stroke-width="10" stroke-linecap="round"/><path d="M58 166 Q54 230 100 232 Q146 230 142 166 Z" fill="${DGL}"/><rect x="50" y="204" width="100" height="40" fill="${DC}" clip-path="url(#iv)"/><rect x="58" y="146" width="84" height="12" rx="6" fill="${DG}"/><path d="M40 54 h120 l-42 86 q-2 4 -6 4 h-24 q-4 0 -6 -4z" fill="${DG}"/><path d="M46 46 h108 l-4 10 h-100z" fill="${DK_}"/><rect x="34" y="50" width="132" height="8" rx="4" fill="${DG}"/>`
  ),
  aeropress: ICS(
    `<path d="M146 184 q26 0 26 18 t-28 18" fill="none" stroke="${DO}" stroke-width="12" stroke-linecap="round"/><path d="M50 172 h100 l-6 54 q-2 6 -8 6 h-72 q-6 0 -8 -6z" fill="${DO}"/><rect x="68" y="38" width="64" height="122" rx="10" fill="${DGL}"/><rect x="72" y="108" width="56" height="48" rx="6" fill="${DC}"/><rect x="76" y="14" width="48" height="90" rx="8" fill="${DG}"/><rect x="60" y="6" width="80" height="12" rx="6" fill="${DG}"/><rect x="72" y="98" width="56" height="10" rx="5" fill="${DGD}"/><rect x="54" y="156" width="92" height="12" rx="6" fill="${DG}"/>`
  ),
  moccamaster: ICS(
    `<rect x="12" y="204" width="176" height="26" rx="8" fill="${DG}"/><rect x="16" y="120" width="64" height="86" rx="4" fill="${DG}"/><rect x="16" y="62" width="64" height="60" rx="6" fill="${DGL}"/><rect x="20" y="84" width="56" height="34" rx="4" fill="${DW}"/><rect x="14" y="54" width="68" height="10" rx="5" fill="${DGD}"/><path d="M78 58 h64 v10" fill="none" stroke="${DG}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M94 74 h92 l-28 46 q-2 3 -6 3 h-24 q-4 0 -6 -3z" fill="${DG}"/><rect x="90" y="70" width="100" height="8" rx="4" fill="${DG}"/><clipPath id="im"><path d="M106 152 h64 l6 42 q1 4 -4 4 h-68 q-5 0 -4 -4z"/></clipPath><path d="M106 152 h64 l6 42 q1 4 -4 4 h-68 q-5 0 -4 -4z" fill="${DGL}"/><rect x="98" y="174" width="84" height="30" fill="${DC}" clip-path="url(#im)"/><rect x="102" y="142" width="72" height="12" rx="6" fill="${DGD}"/>`
  ),
  frenchpress: ICS(
    `<path d="M136 92 q28 2 26 34 q-2 26 -26 28" fill="none" stroke="${DG}" stroke-width="12" stroke-linecap="round"/><rect x="66" y="80" width="68" height="140" rx="8" fill="${DGL}"/><rect x="66" y="124" width="68" height="92" fill="${DC}"/><rect x="68" y="118" width="64" height="8" rx="4" fill="${DGD}"/><rect x="97" y="34" width="6" height="84" rx="3" fill="${DGD}"/><rect x="62" y="68" width="76" height="14" rx="7" fill="${DG}"/><circle cx="100" cy="30" r="12" fill="${DO}"/><rect x="60" y="214" width="80" height="14" rx="7" fill="${DG}"/>`
  ),
  chemex: ICS(
    `<clipPath id="ic"><path d="M90 128 Q42 168 52 212 Q58 232 100 232 Q142 232 148 212 Q158 168 110 128Z"/></clipPath><path d="M90 128 Q42 168 52 212 Q58 232 100 232 Q142 232 148 212 Q158 168 110 128Z" fill="${DGL}"/><rect x="40" y="196" width="120" height="40" fill="${DC}" clip-path="url(#ic)"/><path d="M44 36 h112 l-46 92 h-20z" fill="${DGL}"/><path d="M48 30 h104 l-40 86 h-24z" fill="${DK_}"/><path d="M60 42 h80 l-6 12 h-68z" fill="${DC}"/><path d="M82 112 h36 l6 26 h-48z" fill="${DO}"/>`
  ),
  kalita: ICS(
    `<clipPath id="ik"><path d="M58 172 Q54 230 100 232 Q146 230 142 172 Z"/></clipPath><path d="M144 184 q22 2 20 22 q-2 14 -22 14" fill="none" stroke="${DG}" stroke-width="10" stroke-linecap="round"/><path d="M58 172 Q54 230 100 232 Q146 230 142 172 Z" fill="${DGL}"/><rect x="50" y="208" width="100" height="40" fill="${DC}" clip-path="url(#ik)"/><rect x="54" y="150" width="92" height="12" rx="6" fill="${DG}"/><path d="M44 62 h112 l-16 82 q-1 6 -7 6 h-66 q-6 0 -7 -6z" fill="${DG}"/><path d="M48 54 h104 l-2 10 h-100z" fill="${DK_}"/><rect x="38" y="58" width="124" height="8" rx="4" fill="${DG}"/>`
  ),
  moka: ICS(
    `<path d="M52 230 L68 158 h64 l16 72 q0 3 -3 3 h-90 q-3 0 -3 -3z" fill="${DG}"/><path d="M84 158 h32 l6 75 h-44z" fill="#2a6049"/><rect x="62" y="148" width="76" height="12" rx="3" fill="${DGD}"/><path d="M68 148 L56 96 h88 l-12 52z" fill="${DG}"/><path d="M84 148 l-4 -52 h40 l-4 52z" fill="#2a6049"/><path d="M56 96 L38 88 l20 -2z" fill="${DG}"/><path d="M50 92 q4 -10 14 -12 h72 q10 2 14 12z" fill="${DG}"/><rect x="92" y="70" width="16" height="12" rx="5" fill="${DGD}"/><path d="M144 100 h14 q10 0 8 12 l-6 30 q-2 6 -8 6 h-6" fill="none" stroke="${DDK}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>`
  ),
  phin: ICS(
    `<clipPath id="ip"><path d="M62 134 h76 l-6 92 q-1 6 -7 6 h-50 q-6 0 -7 -6z"/></clipPath><path d="M62 134 h76 l-6 92 q-1 6 -7 6 h-50 q-6 0 -7 -6z" fill="${DGL}"/><g clip-path="url(#ip)"><rect x="50" y="200" width="100" height="40" fill="#f3e3c3"/><rect x="50" y="176" width="100" height="24" fill="${DC}"/></g><rect x="48" y="122" width="104" height="10" rx="5" fill="${DG}"/><path d="M70 66 h60 l-4 56 h-52z" fill="${DG}"/><rect x="66" y="50" width="68" height="12" rx="6" fill="${DO}"/><rect x="92" y="40" width="16" height="12" rx="4" fill="${DO}"/>`
  ),
  matcha: ICS(
    `<path d="M14 118 h172 q0 84 -58 96 h-56 q-58 -12 -58 -96z" fill="${DG}"/><ellipse cx="100" cy="118" rx="86" ry="19" fill="${DGD}"/><ellipse cx="100" cy="121" rx="73" ry="13" fill="#8fb84a"/><g transform="translate(149 4) rotate(24) scale(1)"><path d="M-17 60 h34 l13 62 q1 6 -5 6 h-50 q-6 0 -5 -6z" fill="#f1e3cc"/><path d="M-8 64 L-14 126 M0 64 V126 M8 64 L14 126" stroke="#e2b98a" stroke-width="4" stroke-linecap="round"/><rect x="-16" y="0" width="32" height="54" rx="7" fill="#e2b98a"/><rect x="-20" y="50" width="40" height="13" rx="6" fill="${DO}"/></g><path d="M32 116 H168 Q180 134 100 134 Q20 134 32 116z" fill="#8fb84a"/><rect x="66" y="210" width="68" height="14" rx="5" fill="${DGD}"/>`
  ),
  other: ICS(
    `<g fill="none" stroke="${DG}" stroke-width="7" stroke-linecap="round" opacity=".5"><path d="M86 100 q-10 -14 0 -28 t0 -26"/><path d="M110 100 q-10 -14 0 -28 t0 -24"/></g><path d="M146 136 q30 0 30 24 t-32 24" fill="none" stroke="${DO}" stroke-width="14" stroke-linecap="round"/><path d="M46 116 h104 v50 q0 50 -52 50 q-52 0 -52 -50z" fill="${DO}"/><rect x="56" y="122" width="84" height="12" rx="6" fill="${DC}"/>`
  )
};
/* The methods under More: one drawing for the list (coffee halfway) and for the timer (levels move). XLV = [bottom of the cup, height, bottom of the brewer, height] in the drawing.
   Switch, Clever, Orea, siphon, OXO and cezve are the drawings of Brew school (school/icons.js), made from the makers' photos */
const XLV = {
  switch: [232, 46, 118, 75],
  clever: [0, 0, 162, 96],
  cone: [232, 58, 0, 0],
  origami: [232, 58, 0, 0],
  orea: [232, 64, 0, 0],
  siphon: [184, 44, 100, 56],
  oxo: [0, 0, 186, 54],
  cezve: [0, 0, 0, 0]
};
const XDRAW = (k, cu, le, id) => {
  const [cb, ch, lb, lh] = XLV[k],
    G2 = '#2f6d53',
    SL = '#b3c3b9',
    SH = '#d0dcd4',
    HI = '#eef4f0',
    O2 = '#e5793a',
    ln = (d, c, w) =>
      `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
    p = (d, c) => `<path d="${d}" fill="${c}"/>`,
    r = (x, y, w, h, c, rx = 0) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${rx ? ` rx="${rx}"` : ''}/>`;
  const clip = (n, d) => `<clipPath id="${id + n}"><path d="${d}"/></clipPath>`,
    lvl = (i, n, b, h, f) =>
      `<rect${id === 'x' ? ` id="${i}"` : ''} x="0" y="${b - h * f}" width="200" height="${h * f}" fill="${DC}" clip-path="url(#${id + n})"/>`,
    cup = () => lvl('cup', 'c', cb, ch, cu),
    lv = () => lvl('lv', 'l', lb, lh, le),
    dp = (x, y) => (id === 'x' ? drp(x, y) : '');
  const jug =
    `<path d="M144 184 q22 2 20 22 q-2 14 -22 14" fill="none" stroke="${DG}" stroke-width="9" stroke-linecap="round"/>` +
    clip('c', 'M58 172 Q54 230 100 232 Q146 230 142 172 Z') +
    p('M58 172 Q54 230 100 232 Q146 230 142 172 Z', DGL) +
    cup();
  return {
    switch: () => {
      const mg = 'M62 172h76v50q0 10 -10 10h-56q-10 0 -10 -10z',
        cn = 'M35 43h130l-39 75h-52z';
      return (
        clip('c', mg) +
        clip('l', cn) +
        ln('M136 184h12q8 0 8 8v12q0 8 -8 8h-12', DGL, 7) +
        p(mg, DGL) +
        cup() +
        dp(100, 190) +
        r(84, 160, 32, 22, DGD, 3) +
        p('M22 18h156l-52 100h-52z', DGL) +
        lv() +
        [
          [40, 84],
          [66, 92],
          [92, 100],
          [118, 109],
          [144, 117]
        ]
          .map(a => ln(`M${a[0]} 24Q${a[0] + (a[0] < 92 ? 26 : 14)} 66 ${a[1]} 114`, HI, 3))
          .join('') +
        r(16, 12, 168, 9, SH, 4.5) +
        ln('M134 146L172 134', O2, 9) +
        p('M70 112h60v12q0 20 26 28q6 2 6 8v2h-124v-2q0 -6 6 -8q26 -8 26 -28z', DG) +
        r(34, 156, 132, 10, DGD, 5)
      );
    },
    clever: () => {
      const w = 'M95 60q34 0 44 82l-5 20h-78l-5 -20q10 -82 44 -82z';
      return (
        clip('l', w) +
        ln('M154 48q38 0 38 42q0 42 -52 42', DG, 9) +
        r(58, 14, 72, 16, DGD, 7) +
        p('M22 34h146l-34 128h-78z', DG) +
        p(w, G2) +
        lv() +
        r(14, 26, 162, 11, DGD, 5.5) +
        p('M28 194q0 -30 38 -36h58q38 6 38 36v12h-134z', DG) +
        p('M66 158q0 -36 29 -36q29 0 29 36z', DG) +
        r(38, 190, 24, 28, DGD, 11) +
        r(128, 190, 24, 28, DGD, 11) +
        r(14, 214, 162, 13, DO, 6.5)
      );
    },
    cone: () =>
      jug +
      dp(100, 178) +
      ln('M150 74q30 -2 28 22q-4 24 -38 24', DG, 10) +
      p('M40 48h120l-4 12h-112z', DK_) +
      p('M34 58h132l-38 88h-56z', DG) +
      [54, 77, 100, 123, 146].map(x => ln(`M${x} 70L${100 + (x - 100) * 0.42} 138`, DGD, 3)).join('') +
      r(28, 54, 144, 9, DGD, 4.5) +
      r(46, 146, 108, 13, DG, 6) +
      r(66, 157, 68, 9, DGD, 4),
    origami: () => {
      const n = 10,
        w = 148 / n;
      return (
        jug +
        dp(100, 176) +
        Array.from({ length: n }, (_, i) => {
          const x = 26 + i * w,
            y = k => (k % 2 ? 52 : 60),
            b = u => 100 + (u - 100) * 0.4;
          return p(`M${x} ${y(i)}L${x + w} ${y(i + 1)}L${b(x + w)} 140L${b(x)} 140z`, i % 2 ? G2 : DG);
        }).join('') +
        p('M70 146h60l-3 14h-54z', O2) +
        r(38, 136, 124, 13, DO, 6.5)
      );
    },
    orea: () => {
      const j = 'M44 136h112v84q0 12 -12 12h-88q-12 0 -12 -12z';
      return (
        clip('c', j) +
        ln('M156 154h10q9 0 9 9v22q0 9 -9 9h-10', DGL, 8) +
        p(j, DGL) +
        cup() +
        dp(100, 168) +
        p('M14 20h172l-32 108h-108z', DG) +
        p('M30 20h15l28 108h-14z', G2) +
        p('M52 134h96l-6 26h-84z', DGD) +
        r(22, 126, 156, 11, O2, 5.5)
      );
    },
    siphon: () => {
      const u = 'M52 26h80v58q0 16 -16 16h-48q-16 0 -16 -16z',
        d = 'M54 146a38 38 0 1 0 76 0a38 38 0 1 0 -76 0z';
      return (
        clip('c', d) +
        clip('l', u) +
        ln('M100 122h52q14 0 14 14v84', SL, 8) +
        r(156, 140, 20, 72, DGD, 8) +
        r(156, 166, 20, 6, SL) +
        r(26, 216, 150, 14, DGD, 7) +
        p('M62 184h60l-6 32h-48z', SL) +
        [74, 86, 98, 109].map(x => r(x, 192, 5, 16, '#8a9f94', 2)).join('') +
        r(56, 178, 72, 9, SH, 4.5) +
        p(d, DGL) +
        cup() +
        r(88, 112, 8, 62, HI, 2) +
        r(78, 98, 28, 18, DGD, 4) +
        r(74, 116, 36, 9, SL, 4) +
        p(u, DGL) +
        lv() +
        r(60, 32, 6, 54, HI, 3) +
        r(46, 10, 92, 20, DG, 7)
      );
    },
    oxo: () =>
      clip('l', 'M56 126h88v60h-88z') +
      r(88, 20, 24, 40, DGD) +
      r(62, 8, 76, 16, SL, 8) +
      r(68, 8, 56, 7, SH, 3.5) +
      p('M64 50q0 -6 6 -6h60q6 0 6 6v48q12 4 12 14v14h-96v-14q0 -10 12 -14z', DG) +
      r(74, 52, 8, 42, G2, 4) +
      r(56, 126, 88, 60, DGL) +
      lv() +
      r(64, 132, 6, 48, HI, 3) +
      r(52, 122, 96, 9, DGD, 3) +
      r(54, 182, 92, 8, DGD, 3) +
      r(56, 192, 88, 5, G2, 2) +
      r(52, 198, 96, 30, DGD, 7),
    cezve: () =>
      ln('M128 92L188 44', O2, 15) +
      p('M64 96h66l-4 28q32 24 30 74q-1 32 -30 32h-58q-29 0 -30 -32q-2 -50 30 -74z', DG) +
      p('M66 132q-18 24 -16 66q1 16 12 20q-6 -46 14 -86z', G2) +
      p('M46 82h96q6 0 4 6l-8 12h-82l-14 -10q-4 -8 4 -8z', G2) +
      `<ellipse cx="98" cy="82" rx="47" ry="11" fill="${DGD}"/><ellipse cx="98" cy="82" rx="40" ry="8" fill="${DC}"/><ellipse cx="90" cy="81" rx="14" ry="3" fill="#a9713f"/>`
  }[k]();
};
Object.keys(XLV).forEach(k => {
  ICON[k] = ICS(XDRAW(k, 0.6, 0.6, 'i' + k));
  SVG[k] = () =>
    `<svg viewBox="0 0 200 240" role="img" aria-label="${METHODS[k].name}">${XDRAW(k, 0, 0, 'x')}${fx}</svg>`;
});
const icon = m => ICON[m] || ICON.other;
