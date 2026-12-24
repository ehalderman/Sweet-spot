// 0.22.1: the Next bar never covers the last line and leaves the guided steps alone, "Brew with guidance" keeps its place, the machine search opens by itself.
// Run: node tests/r22.mjs   (exit code 1 on any failed check)
import { launch } from './lib/browser.mjs';
import fs from 'fs';
const HTML = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), HOOK = "track('app_open',{...(CO?", b = await launch(), F = 'http://sweet.test/';
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
async function open(prof, w = 390, h = 700) {
  const x = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true }), p = await x.newPage(); p.setDefaultTimeout(4000); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => { const u = r.request().url(); if (u.startsWith(F) && !/\.json/.test(u)) return r.fulfill({ contentType: 'text/html', body: HTML.replace(HOOK, 'window.T={S,RECIPES};' + HOOK) }); return r.abort() });
  await p.addInitScript(prof => { if (localStorage.getItem('t')) return; localStorage.setItem('t', 1); localStorage.setItem('ss.beta', '1'); localStorage.setItem('mygrind.v1', JSON.stringify({ gear: [], rs: {}, brews: [], prof: { done: 1, ts: 1, grinders: ['Niche Zero'], methods: [], ...prof } })) }, prof);
  await p.goto(F + '#home'); await p.waitForTimeout(300); p.c = await x.newCDPSession(p); return p }
const go = async (p, h) => { await p.evaluate(h => { location.hash = h }, h); await p.waitForTimeout(200) };
const bottom = p => p.evaluate(() => { const a = document.querySelector('#app'); a.scrollTop = a.scrollHeight });
const pull = async p => { const { width: w, height: h } = p.viewportSize(), y = h - 170; const t = (type, y) => p.c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: w - 12, y }] }); await t('touchStart', y); for (let i = 1; i <= 6; i++) await t('touchMove', y - i * 25); await t('touchEnd'); await p.waitForTimeout(150) };
const bar = p => p.evaluate(() => { const h = document.querySelector('#pullhint'); return !!h && !h.hidden });

for (const [w, h] of [[390, 700], [320, 568], [820, 1180], [1180, 820]]) { const p = await open({ fmach: 'Moccamaster', methods: ['moccamaster'] }, w, h), bad = [], moved = []; let bars = 0;
  for (const k of ['moccamaster', 'v60', 'v60iced', 'aeropress', 'frenchpress', 'phin', 'phinegg', 'espresso']) { await go(p, 'recipe-' + k);
    for (const tab of (await p.$$eval('.stages button', a => a.map(x => x.dataset.p))).slice(0, -1)) { await p.click(`.stages [data-p=${tab}]`); await p.waitForTimeout(60);
      if (tab === 'brew' && await p.isVisible('#gdgo')) { const at = () => p.evaluate(() => ['#rtitle h1', '#gdgo'].map(s => Math.round(document.querySelector(s).getBoundingClientRect().top)).join()), a = await at(); await bottom(p); if (await at() !== a) moved.push(k + ' ' + a + ' → ' + await at());
        if (!await p.evaluate(() => { const r = document.querySelector('#gdgo').getBoundingClientRect(); return document.elementFromPoint(r.left + 30, r.top + r.height / 2).closest('#gdgo') && document.elementFromPoint(r.left + 30, r.top - 3).closest('#rtitle,#gdgo,#p-brew>section') })) moved.push(k + ' not on top') }
      await bottom(p); await pull(p); if (!await bar(p)) { await bottom(p); await pull(p) } if (!await bar(p)) { bad.push(k + ' ' + tab + ': no bar'); continue } bars++;
      const gap = await p.evaluate(tab => { const e = document.querySelector('#p-' + tab), top = document.querySelector('#pullhint').getBoundingClientRect().top; const last = Math.max(...[...e.querySelectorAll('*')].filter(x => x.offsetHeight && !x.children.length && !x.closest('.wheel')).map(x => x.getBoundingClientRect().bottom)); return top - last }, tab); if (gap < 0) bad.push(`${k} ${tab}: ${Math.round(gap)} px under the bar`) } }
  ok(!bad.length && bars > 12, `${w}×${h}: last line above the Next bar on ${bars} tabs ${bad.join(', ')}`); ok(!moved.length, `${w}×${h}: title and Brew with guidance stay put ${moved.join(', ')}`);
  await go(p, 'recipe-moccamaster'); await p.click('.stages [data-p=brew]'); await bottom(p); await pull(p); const was = await bar(p); await p.click('#gdgo'); ok(was && !await bar(p) && !await p.isVisible('#gdgo'), `${w}×${h}: guidance takes the Next bar away`);
  await bottom(p); await pull(p); await pull(p); ok(!await bar(p) && await p.isVisible('#bw-g'), `${w}×${h}: pulling up in the guided steps does nothing`);
  await p.click('#gx'); await p.waitForTimeout(100); await bottom(p); await pull(p); ok(await p.isVisible('#gdgo') && await bar(p), `${w}×${h}: back in the instructions both work again`); await pull(p); if (await p.isHidden('#p-result')) { await bottom(p); await pull(p) } ok(await p.isVisible('#p-result'), `${w}×${h}: and the second pull goes on`); await p.context().close() }

// machine search
const foc = p => p.evaluate(() => { const i = document.activeElement; return [i.id, i.value, !!i.parentNode.querySelector('.cbx:not([hidden]) [data-k]')].join() }), prof = p => p.evaluate(() => T.S.prof);
let p = await open({}); await go(p, 'profile'); const add = async t => { if (await p.isVisible('#pmadd')) await p.click('#pmadd'); await p.fill('#pmi', t); await p.keyboard.press('Enter'); await p.waitForTimeout(300) };
await add('filter machine'); ok(await foc(p) === 'fmi,,true', 'Filter machine added: its search is open and empty'); await p.keyboard.type('aiden'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); ok((await prof(p)).fmach === 'Fellow Aiden' && await p.inputValue('#fmi') === 'Fellow Aiden', 'typing straight away picks a machine');
await add('espresso machine'); ok(await foc(p) === 'mchi,,true', 'Espresso machine added: the same'); await p.keyboard.type('gaggia classic'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); const m = (await prof(p)).mach; ok(/Gaggia/.test(m), 'picked ' + m);
for (const [i, v] of [['#fmi', 'Fellow Aiden'], ['#mchi', await p.inputValue('#mchi')]]) { await p.click(i); await p.waitForTimeout(60); ok(await foc(p) === i.slice(1) + ',,true', i + ': tapping starts empty'); await p.keyboard.type('xyz'); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(250); ok(await p.inputValue(i) === v, i + ': leaving keeps ' + v) }
await p.click('#mchi'); await p.keyboard.type('xyz'); await p.click('#mchi ~ .cx'); await p.waitForTimeout(60); ok(await foc(p) === 'mchi,,true', '× while searching only wipes the typed text'); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(250);
ok((await prof(p)).fmach === 'Fellow Aiden' && (await prof(p)).mach === m, 'nothing changed');
for (const [k, i, name, was] of [['moccamaster', 'fmi', 'filter machine', 'Fellow Aiden'], ['espresso', 'mchi', 'espresso machine', m]]) { await p.click(`#pm [data-m=${k}]`); await p.waitForTimeout(100); await add(name); ok(await foc(p) === i + ',,true', name + ' removed and added again: an empty search, not ' + was);
  await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(250); ok(await p.inputValue('#' + i) !== was, name + ': the old machine is forgotten') }
p = await open({ done: 0, methods: [], grinders: [] }); await p.goto(F + '?welcome#home'); await p.waitForTimeout(400); if (!await p.$('#welp')) await go(p, 'welcome'); for (const [k, i] of [['moccamaster', 'fmi'], ['espresso', 'mchi']]) { await p.click(`#welp #pm [data-m=${k}]`); await p.waitForTimeout(100); ok(await foc(p) === i + ',,true', 'welcome: ' + k + ' opens its search'); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(250) }

// one line under every method on an iPhone (375 and wider)
for (const w of [390, 375]) { const q = await open({}, w); await go(q, 'suggestions'); const two = await q.$$eval('.item.dev', a => a.filter(e => { const s = e.querySelector('.s'), r = document.createRange(); r.selectNodeContents(s); return new Set([...r.getClientRects()].map(x => Math.round(x.top))).size > 1 }).map(e => e.innerText.replace(/\n/g, ' / '))); ok(!two.length, `one line per method at ${w} ${two.join(' | ')}`); await q.context().close() }
ok(!errs.length, 'no page errors ' + errs.slice(0, 3)); await b.close(); process.exit(fail ? 1 : 0);
