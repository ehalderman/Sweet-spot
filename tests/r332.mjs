// 0.33.2: the championships list has the year and the winner on one line, and the city below it.
// Run: node tests/r332.mjs   (exit code 1 on any failed check). SHOT=file.png also saves a picture.
import { launch } from './lib/browser.mjs';
const b = await launch(); let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
for (const w of [375, 393, 820]) {
  const p = await (await b.newContext({ viewport: { width: w, height: 1000 } })).newPage(); await p.goto(new URL('../index.html', import.meta.url).href + '#championships'); await p.waitForTimeout(700);
  const r = await p.$$eval('.champs .item', a => a.map(e => { const t = e.querySelector('.t'), g = document.createRange(); g.selectNodeContents(t); return { t: t.textContent, s: e.querySelector('.s').textContent, lines: new Set([...g.getClientRects()].map(q => Math.round(q.top))).size } }));
  ok(r.length === 20 && r.every(x => x.lines === 1), `${w}: every name on one line`); if (w === 393) { ok(r[1].t === '2026 Derlin Roa' && r[1].s === 'Held in Mexico City, Mexico', r[1].t + ' / ' + r[1].s); ok(!/undefined/.test(JSON.stringify(r)), 'no empty values'); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT }) }
}
await b.close(); process.exit(fail ? 1 : 0);
