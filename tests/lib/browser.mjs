// The browser every test uses. It can only reach this computer: nothing a test does arrives in the real database (Supabase) or on any other site.
// (direct:// skips a proxy, which would look up addresses itself.) Answers a test makes up itself with route() still work.
import { createRequire } from 'module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
export const launch = () => chromium.launch({ args: ['--font-render-hinting=none', '--proxy-server=direct://', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] });
// Taps an answer to a taste question: k is flavor, strength, finish, sweet, coffee or tex, v runs from -2 to 2 (questions with three words take -1 to 1).
export const rate = (p, k, v) => p.evaluate(([k, v]) => { const g = document.querySelector('#sl-' + k); (g.querySelector(`[data-v="${v}"]`) || g.querySelector(`[data-v="${Math.sign(v)}"]`)).click() }, [k, v]);
