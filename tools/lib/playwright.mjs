// The browser the tools and the tests open: Playwright from "npm install", or else an installation elsewhere (PW_MODULES, or the folder on Claude's machine and in the weekly stock job).
import { createRequire } from 'module';
const find = () => { for (const from of [import.meta.url, process.env.PW_MODULES, '/opt/node22/lib/node_modules/']) if (from) try { return createRequire(from)('playwright') } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e }
  throw new Error('Playwright is missing. Run: npm install') };
export const { chromium } = find();
