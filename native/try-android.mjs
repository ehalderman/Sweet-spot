// Tries the real Android app on the pretend phone that .github/workflows/apps.yml has started: does the phone really do what bridge.js asks? Run: node try-android.mjs
import { execFileSync } from 'child_process'; import { chromium } from '../tools/lib/playwright.mjs';
const A = process.env.ANDROID_HOME + '/platform-tools/adb', adb = (...a) => execFileSync(A, a, { encoding: 'utf8' }), wait = ms => new Promise(r => setTimeout(r, ms)), ID = 'app.cupgrade';
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ };
const notes = () => adb('shell', 'dumpsys', 'notification', '--noredact').split('NotificationRecord').slice(1).filter(x => x.includes('pkg=' + ID)).map(x => (/android\.text=\S+ \((.*?)\)/.exec(x) || [])[1]);
adb('shell', 'pm', 'grant', ID, 'android.permission.POST_NOTIFICATIONS');
const pid = adb('shell', 'pidof', ID).trim(); adb('forward', 'tcp:9333', 'localabstract:webview_devtools_remote_' + pid);
const b = await chromium.connectOverCDP('http://127.0.0.1:9333'), p = b.contexts()[0].pages()[0]; console.log(p.url(), await p.evaluate(() => navigator.userAgent));
ok(await p.evaluate(() => window.CUPAPP) === 'android-app', 'the bridge runs in the app');
ok(!(await p.evaluate(() => document.body.innerText.match(/\bbeta\b/i))), 'no Beta on the first screen');
console.log('       space for the status bar:', await p.evaluate(() => { const d = document.createElement('div'); d.style.paddingTop = 'env(safe-area-inset-top)'; document.body.append(d); const v = getComputedStyle(d).paddingTop; d.remove(); return v }));
ok(await p.evaluate(() => Promise.all([navigator.wakeLock.request('screen').then(l => l.release()), navigator.vibrate(1)]).then(() => true, e => String(e))) === true, 'screen stays on and buzz');
const KEY = 'mygrind.v1', brew = JSON.stringify({ gear: [], rs: {}, prof: { methods: ['v60'], grinders: ['Comandante C40'], done: 1, ts: 2 }, brews: [{ id: 'a1', ts: 1, method: 'v60', rk: 'v60', dose: 15, water: 250 }] });
// a brew whose next step starts in about 12 seconds, and the person goes to the home screen
await p.evaluate(([k, v]) => { localStorage.setItem(k, v); const s = 45; localStorage.setItem('ss.act', JSON.stringify({ k: 'r', key: 'v60', at: Date.now() - (s - 12) * 1000, T: s + 200, done: 0, dose: 15, water: 250, ts: Date.now() })) }, [KEY, brew]);
adb('shell', 'input', 'keyevent', 'KEYCODE_HOME'); await wait(4000);
const alarms = adb('shell', 'dumpsys', 'alarm').split('\n').filter(l => l.includes(ID)).length; ok(alarms > 1, 'leaving the app during a brew plans messages (' + alarms + ' lines about it in the phone’s alarm list)');
let n = []; for (let i = 0; i < 20 && !n.length; i++) { await wait(2000); n = notes() } console.log('       on the phone after the step started:', n.length ? n.join(' | ') : 'nothing within 40 seconds (Android may be late)');
adb('shell', 'am', 'start', '-n', ID + '/.MainActivity'); await wait(3000); ok(!notes().length, 'no old messages left after coming back');
// the phone clears what the page stored
await p.evaluate(k => { localStorage.removeItem(k); localStorage.removeItem('ss.act') }, KEY); await p.reload(); await wait(4000); ok(await p.evaluate(k => /"a1"/.test(localStorage.getItem(k) || ''), KEY), 'the second copy of the brews comes back');
await p.evaluate(() => { location.hash = 'suggestions' }); await wait(800); adb('shell', 'input', 'keyevent', 'KEYCODE_BACK'); await wait(1500); ok(/#home$|\/$/.test(await p.evaluate(() => location.href)), 'the real back button goes back a page');
process.exit(fail ? 1 : 0);
