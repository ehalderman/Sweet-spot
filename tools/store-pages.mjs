// Makes privacy.html and delete-account.html: the App Store and Google Play ask for both as web pages of their own, that open without the app. Run: node tools/store-pages.mjs (--check only says if they are up to date)
// The privacy text is the one in the app (renderPrivacy in app/feedback.js), so there is one text to change.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const src = read('app/feedback.js'), body = (/function renderPrivacy[\s\S]*?<div class="wrap prose">([\s\S]*?)<\/div><\/section>`/.exec(src) || [])[1], date = (/(Last updated [^<]+)</.exec(src) || [])[1];
if (!body || !date || body.includes('${')) throw new Error('The privacy text in app/feedback.js was not found');
// head, top bar and footer are those of the recipe pages, without what belongs to that one page
const ex = read('recipes/index.html'), style = /<style[\s\S]*?<\/style>/.exec(ex)[0], header = /<header>[\s\S]*?<\/header>/.exec(ex)[0], footer = /<footer>[\s\S]*?<\/footer>\n(<script src="\/recipes\/menu\.js[^\n]*)/.exec(ex)[0];
const page = (file, title, desc, main) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#1f4d3a">
<title>${title} | Cupgrade</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="https://cupgrade.app/${file}">
<link rel="icon" type="image/png" href="/icons/icon-64.png">
${style}
</head>
<body>
${header}
<main>
<h1>${title}</h1>
${main}
</main>
${footer}
</body>
</html>
`;
const out = {
  'privacy.html': page('privacy.html', 'Privacy', 'What Cupgrade stores, why, and what you can do about it.', `<p class="lead">${date}</p>\n${body.trim().replaceAll('<h3>', '<h2>').replaceAll('</h3>', '</h2>')}`),
  'delete-account.html': page('delete-account.html', 'Delete your Cupgrade account', 'How to delete your Cupgrade account and everything stored with it.', `<p class="lead">You can do it yourself in a minute, or send us an email.</p>
<h2>Do it yourself</h2>
<ol><li>Open <a href="/#account">My account</a> and log in.</li><li>Tap Delete my account.</li><li>Tap Delete account to confirm.</li></ol>
<p>In the iPhone and Android apps you find it under Menu › My account.</p>
<p>Did you use Continue with Apple or Google? They keep their own list of apps. At Apple: Settings on your iPhone, your name, Sign in with Apple. At Google: <a href="https://myaccount.google.com/connections">your connections</a>.</p>
<h2>By email</h2>
<p>Don’t have the app any more, or can’t log in? Email <a href="mailto:hello@cupgrade.app?subject=Delete%20my%20Cupgrade%20account">hello@cupgrade.app</a> from the address of your account.</p>
<h2>What is deleted</h2>
<p>Your email address, your password, and the copy of your brews and settings that is stored online. This can’t be undone.</p>
<h2>What stays</h2>
<p>The brews on your own phone stay until you remove the app or clear your browser data. Anonymous counts, which can’t be traced back to you, are deleted after 12 months. More on the <a href="/privacy.html">privacy page</a>.</p>`) };
let old = 0; for (const [f, h] of Object.entries(out)) { const p = path.join(root, f); if (fs.existsSync(p) && fs.readFileSync(p, 'utf8') === h) continue; old++; if (!process.argv.includes('--check')) fs.writeFileSync(p, h) }
if (process.argv.includes('--check') && old) { console.error('privacy.html or delete-account.html is out of date: run node tools/store-pages.mjs'); process.exit(1) }
console.log(old ? old + ' made' : 'up to date');
