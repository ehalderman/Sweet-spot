// The app is index.html plus the files in app/. This gives the tests and tools one page with everything in it.
// appHtml()                     the whole app as one page
// appHtml('window.T={S}')       the same, with your code added just before the app starts, so you can look inside it
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
const MARK = '/* tests and tools put their code here */';
export const FILE = /(?:src|href)="(app\/[\w/.-]+)(?:\?v=(\w*))?"/g;
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
// every file of app/ that index.html loads, in order: [name, version]
export const appFiles = () => [...read('index.html').matchAll(FILE)].map(m => [m[1], m[2]]);
export function appHtml(code = '') {
  let html = read('index.html')
    .replace(/<link rel="stylesheet" href="(app\/[^"?]+)[^"]*">/g, (_, f) => `<style>\n${read(f).replace(/url\((['"]?)\.\.\/\.\.\//g, 'url($1')}</style>`)
    .replace(/<script src="(app\/[^"?]+)[^"]*"><\/script>/g, (_, f) => `<script>\n${read(f)}</script>`);
  if (/(src|href)="app\//.test(html)) throw new Error('A file of app/ is loaded in a way tools/lib/app.mjs does not know');
  if (html.split(MARK).length !== 2) throw new Error('The line "' + MARK + '" must stand once in app/start.js');
  return html.replace(MARK, () => (code ? code + ';' : MARK));
}
