// Prints the QR code on the page Share Cupgrade: SHAREQR in app/popups.js ([size, path], as in school/recipes.js). Run: node tools/share-qr.mjs
import { createRequire } from 'module';
const qrcode = createRequire(import.meta.url)('./lib/qrcode.cjs'), q = qrcode(0, 'M'); q.addData('https://cupgrade.app/?s=qr'); q.make();
const n = q.getModuleCount(); let d = '';
for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) { let w = 1; while (c + w < n && q.isDark(r, c + w)) w++; d += `M${c + 4} ${r + 4}h${w}v1h-${w}z`; c += w - 1 }
console.log(JSON.stringify([n + 8, d]));
