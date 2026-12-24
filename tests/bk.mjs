// Backup file (signed out): save it, restore it on another phone, refuse a wrong file. Run: node tests/bk.mjs
import { createRequire } from 'module';
const require = createRequire('/opt/node22/lib/node_modules/');
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path');
const b = await chromium.launch({ args: ['--font-render-hinting=none'] }), U = new URL('../index.html', import.meta.url).href + '#', dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bk-'));
let fail = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const phone = async d => { const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true })).newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(U + 'account'); await p.evaluate(d => localStorage.setItem('mygrind.v1', JSON.stringify(d)), d); await p.reload(); await p.waitForTimeout(300); return p };
const brew = i => ({ id: 't' + i, ts: i, method: 'v60', coffee: 'Kii ' + i, roaster: 'Friedhats', dose: 15, water: 250 });
const read = p => p.evaluate(() => JSON.parse(localStorage.getItem('mygrind.v1')));
const p = await phone({ brews: [1, 2, 3].map(brew), gear: [], rs: {}, prof: { methods: ['v60'], grinders: ['Wilfa Svart'], done: 1, ts: Date.now() } });
ok(/Not backed up yet/.test(await p.textContent('#bkh')), 'says there is no backup yet');
const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#bks')]), file = path.join(dir, dl.suggestedFilename()); await dl.saveAs(file); await p.waitForTimeout(200);
ok(/^cupgrade-backup-.*\.json$/.test(dl.suggestedFilename()) && /Last backup/.test(await p.textContent('#bkh')), 'backup file saved: ' + dl.suggestedFilename());
const q = await phone({ brews: [brew(1)], gear: [], rs: {}, prof: { methods: [], grinders: [], ts: 0 } }); await q.setInputFiles('#bkf', file); await q.waitForTimeout(400); let d = await read(q);
ok(d.brews.length === 3 && d.prof.grinders.join() === 'Wilfa Svart' && /Restored 2/.test(await q.textContent('#toast')), 'restored on another phone, nothing twice');
fs.writeFileSync(path.join(dir, 'wrong.json'), 'not a backup'); await q.setInputFiles('#bkf', path.join(dir, 'wrong.json')); await q.waitForTimeout(300); d = await read(q);
ok(d.brews.length === 3 && !/Restored/.test(await q.textContent('#toast')), 'a wrong file changes nothing: ' + await q.textContent('#toast'));
ok(!errs.length, 'no page errors ' + errs.join(' | ')); fs.rmSync(dir, { recursive: true }); await b.close(); process.exit(fail ? 1 : 0);
