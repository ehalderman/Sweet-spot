// The browser every test uses. It can only reach this computer: nothing a test does arrives in the real database (Supabase) or on any other site.
// (direct:// skips a proxy, which would look up addresses itself.) Answers a test makes up itself with route() still work.
import { createRequire } from 'module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
export const launch = () => chromium.launch({ args: ['--font-render-hinting=none', '--proxy-server=direct://', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] });
