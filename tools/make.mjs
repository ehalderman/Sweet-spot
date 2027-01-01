// Makes every file that comes from the app again, in the right order: the version numbers in index.html, cafe/gear.js, school/recipes.js, the web pages for Google, the privacy and delete-account pages, and the pictures. Run: npm run make
import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';
for (const t of ['versions', 'cafe-gear', 'school', 'recipe-pages', 'store-pages', 'share-pictures']) { console.log('\n' + t); const s = spawnSync(process.execPath, [fileURLToPath(new URL(t + '.mjs', import.meta.url))], { stdio: 'inherit' }).status; if (s) process.exit(s) }
