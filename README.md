# Cupgrade

Better cups, one brew at a time.

A mobile web app that helps coffee lovers dial in and get guided through great recipes for every kind of coffee.

- **Log a brew**: set up a new one in three steps (Setup, Brew, Result), or brew one of your last three again, and get advice for next time.
- **My Brews**: every brew you saved, by coffee (with what to brew today) or by date.
- **Recipes**: guided brews with a timer, animation and scaling, for V60, AeroPress, filter machines, French press, Vietnamese phin, Hario Switch, Clever Dripper, filter cone, Chemex, Kalita Wave, moka pot, cezve, Origami, Orea, siphon and OXO Rapid Brewer. The less common ones are behind More.
- **My equipment**: your methods and grinders, so choices are pre-selected. New people get one short welcome that leads to the recipes; after a brew the app asks for the one thing it misses, a grinder or a machine (`?welcome`, `?pop=grinder`, `?pop=machine` and `?pop=filter` show them).

New to the code? Start with the [guide to the code](docs/code-guide.md).

The app is `index.html` plus the files in `app/`: data, styles and one file per subject (see the [guide to the code](docs/code-guide.md)). Brews are saved in the browser on each device (localStorage key `mygrind.v1`).

## Tests

`npm install` once, then `npm test` runs every script in `tests/` (a few minutes) and lists what failed. `npm test smoke r15` runs only those. Each script opens the app with Playwright, mostly at a 390×844 phone size. Pictures go to `/tmp/t/`, never into the repo.

Rules (Erwin, 22 Dec 2026):

- Every test passes before a pull request is opened. There is no list of known failures.
- When a change makes a test outdated, the same pull request updates or removes that test.
- After a failure, fix it and run only the tests that failed.
- New behaviour gets a check that prints `ok` or `FAIL` and ends with exit code 1 on a failure. Older scripts that only print values still catch crashes and page errors; give them real checks when you touch them.

Start the browser with `launch()` from `tests/lib/browser.mjs`, as every script does; `tests/net.mjs` fails otherwise. That browser can't reach the internet, so a test never writes to the real database. It also turns off font hinting, which makes text a few pixels wider and which phones don't do.

Every pull request runs all tests on GitHub (`.github/workflows/tests.yml`).

## Text sizes

The standard for the whole project (Erwin, 26 Dec 2026), in px on an iPhone and an iPad. Give a new text one of these; only make an exception when there really is no space.

| What | iPhone | iPad | Variable |
| --- | --- | --- | --- |
| Page title | 31 | 46 | `--t-title` |
| Title on a brewing screen (Setup, Brew, Result, guides) | 22 | 28 | `--t-step` |
| Heading on a page | 22 | 28 | `--t-head` |
| Big choice | 24 | 28 | `--t-big` |
| Name in a list | 20 | 22 | `--t-name` |
| Name in the long coffee list | 16 | 20 | `--t-row` |
| Small text under a name or title | 14 | 17 | `--t-small` |
| Normal text | 16 | 18 | `--t-text` |
| Label above a number | 12 | 15 | `--t-label` |
| Button, small button, button in the bottom bar | 16, 15, 17 | 19, 17, 20 | `--t-btn`, `--t-btn2`, `--t-bar` |

They are variables in `app/styles/text-sizes.css`, and the same list is in `cafe/cafe.css`, `auth.css` and `recipes/recipes.css`. Exceptions: amounts, timers, signs such as × and +, the blocks on the home page, the logo, and buttons on phones under 360 px wide. `tests/sizes.mjs` measures every page and fails on any other size, and on a heading bigger than the title.

## Recipe pages and roaster stock

- `recipes/`, `grinders/`, `machines/`, `brew-school/`, `drawings/`, `roasters/` and `sitemap.xml` are made from the app and `school/school.js`, so Google can find them. The pages about one taste (“Why is my coffee sour?”) are written in `tools/school-pages.mjs`. A roaster gets a page from 3 coffees on (`tools/roaster-pages.mjs`). After changing a recipe, grinder, machine, drawing, lesson, roaster or coffee run `node tools/recipe-pages.mjs`; never edit the pages by hand. `tests/pages.mjs` fails when they are out of date.
- `sitemap.xml` has the date each page’s own text last changed; the tool keeps the old date when only the shared top or bottom changed. `.github/workflows/indexnow.yml` uses those dates to tell Bing (not Google) what changed, each time the site is published.
- `drawings/*.png` are the pictures for sharing and for Google, made from the `.svg` ones. After a drawing changed, run `node tools/share-pictures.mjs` too.
- The look of these pages is in `recipes/recipes.css`, which the tool puts inside every page. That way a visitor from Google sees the page after one download.
- `404.html` is the page for an address that doesn’t exist, made by the same tool.
- `data/stock.json` is written every Sunday by `.github/workflows/stock.yml` (`tools/stock.mjs`). It marks the coffees we list as in or out of stock, and adds new ones by itself when the shop clearly sells them as coffee (`tools/coffee.mjs`: category, bag weight, country of origin, translated to English). Doubtful names, and coffees sold out for more than 3 months, are only printed in the run's summary. It never removes one. The app lays it over `ROASTERS`. It also keeps the page of each coffee in the shop, for “Buy at”.
- `data/links.json`: the same pages for the shops the tool can't read, looked up by hand. No page known: the button opens the shop.
- The recipe, grinder and machine pages have the app's menu in `recipes/menu.js`; keep it the same as `MENU` in `app/menu.js`.
- `sql/backup-v1.sql`: a weekly private copy of the database, and how to restore from it (not switched on yet, see the top of the file).
- `sql/limits-v1.sql`: how many suggestions, feedback messages and usage events the database accepts per hour and per day, against bots.

## Sharing

Links tell us where people come from: `?s=share` is a shared link, `?s=qr` the QR code on Share Cupgrade (`node tools/share-qr.mjs` prints it for `SHAREQR`), `?s=cafe` a QR code in Cupgrade Cafe. Usage stats shows them under Sharing once `sql/stats-v10-share.sql` has run.

## Advice

One change per brew, so people learn what helped. `advise()` returns that change first, with a short reason (`why`), and the next best one marked `then`, shown as “If that isn’t enough”. `next` only holds the first change.

Tips look at your earlier brews too (`triedBefore()`, `learnFrom()` in `app/advice.js`): same coffee, grinder and method, about the same amounts, last 60 days. Sour at one setting and bitter at another: try in between. A setting that was just right wins. Nothing left in between: keep the grind and change something else. Then `advice[0].lr` is 1 and `why` says which brews it comes from.

Which change comes first: sour and weak, or bitter and strong, is the grind, because that helps both. Sour and strong, or bitter and weak, is the amount of coffee, because the grind would make one of the two worse. Sour and dry, or bitter and thin, is an uneven brew: `EVEN` has the tip per brewer. A moka pot keeps its dose, because the basket must be full. An espresso that runs fast but tastes bitter, or slow but sour, has a channel. Test: `tests/r410.mjs`.

The amount of coffee and the temperature learn the same way. Exactly this recipe was just right at least twice, also the last time, and now one cup is off: brew it once more first (`proven()`, `same:true`). Never save a time nobody measured: a shot time or brew time is only saved when someone set it, because the tips trust it.

## A brew you left

`ACT` (`ss.act` on the phone) keeps the brew that is running or not rated yet, for three hours. After a reload the recipe or beginner’s guide goes on where you would be now; on other pages a line under the logo bar brings you back. Clocks use `Date.now()`, not `performance.now()`, because that one can stand still while a phone sleeps. Tests: `tests/r34.mjs`.

Log a brew keeps what you fill in the same way, and an espresso shot once it has a time or a taste. If you start another brew while one isn’t rated yet, `actFile()` puts the first in My Brews as Not rated. Two tabs: `takeIn()` reads what the other tab saved before anything is written.

## Grinder data

Grind starting ranges combine the makers' guides with Honest Coffee Guide's per-grinder charts. The sources are listed in `GSRC` in `app/data/grinders.js` and linked in the app. `start.frenchpress` is the coarse range, for cold brew and the Clever. The French press recipe is medium (Hoffmann), so `gRange()` gives it the filter machine's range. A recipe that needs another range than its method says so with `gk`.

## Espresso machines

`MACHX` in `app/data/espresso-machines.js` holds what the espresso screens say per machine: heating up, temperature per roast, dose, how to save a shot. Only put in facts from the maker's manual, with the source in `data/espresso-machines.json`; a machine without an entry gets the general advice. Bean-to-cup machines (`super` in `MACHDB`) use `renderCup()` and `cupAdvise()`, and their brews have `cup: 1`, `mach`, `str` and ml in `water`.

The nunc. is sold with its own grinder, so choosing either adds both (`nunc. grinder` works like a built-in one). It has two modes, `S.prof.nmode`: Manual is a normal espresso machine; in Dynamic (`cup.auto`) the machine sets everything, so a brew only has the drink (`str`: ristretto, espresso, lungo) and the taste, and no amounts are ever shown or saved. Its tips are in `autoAdvise()`: brew the same once more first, then another drink, then Manual.

## Filter machines

The method key is still `moccamaster`, because saved brews use it; people see “Filter machine”. `FMX` in `app/data/filter-machines.js` holds the prep, steps and second tip per machine, and `fmRec()` puts them into the recipe. Sources go in `data/filter-machines.json`. The user's machine is `S.prof.fmach`, a brew's own machine is `fmach`; brews without it are from before 0.22.0 and were made with a Moccamaster. `node tests/fm.mjs` checks every machine.

## Countries and °F

- A roaster in `ROASTERS` has `co`, its country code; left out means NL. New country: add the roasters with `coffees:[]` and their website in `RINFO`, run `node tools/stock.mjs --dry --co=BE` where the shops can be reached (GitHub does it on a pull request that changes the tool), and copy the coffees it prints. From 5 roasters on, people there no longer get the hello from the Netherlands. A cafe outside Amsterdam's time zone needs its city in `SHOPTZ`.
- Always write and store temperatures in °C, as “94 °C” or “90 to 96 °C”. The app turns that text into °F on screen for people who use it. Put `data-raw` on anything people typed themselves.

## Cupgrade Cafe

The cafe part (`cafe.html`, `cafe/`) is a page of its own, so people at home never download it. It shares only the login and the names of grinders and machines: after adding one of those, run `node tools/cafe-gear.mjs`. It is hidden: the owner switches it on in Settings.

- Tables and access rules are in `sql/cafe-v1.sql`, then `sql/cafe-v2.sql` (filter coffee, what the team does). The page only hides buttons; the database decides who may see and change what. After changing a rule, run `sql/cafe-test.sql` on an empty Postgres of your own.
- Colours are swapped: orange bar, green buttons. No green on orange, except “up” in the logo.
- Machines and grinders: `cafe/machines.js` has the cafe ones, with versions, how a shot stops, the basics and a link to the manual; `gear.js` adds those of the app at home. Only facts from the maker, and nothing advanced: programming stays behind the manual link. The bar’s machine is saved as name plus version (“La Marzocco Linea PB ABR”). A grinder without a clear scale gets “a little finer” and which way to turn, never a made-up number.
- Only `#pg` scrolls, under the logo bar. Keep `body` without a background: Safari paints around its bars with the orange of `html`.
- Every store gets one bar by itself; the screens don’t mention bars unless a store has more than one.
- All pages are in the ☰ menu. From 1000 px wide (iPad in landscape) `.two` puts a page in two columns.
- Coffees: On the bar, In stock and Coming up are the store’s own list (`cafe_stock`), only for the team; it has nothing to do with Find coffee. Every shot names its bag: roast date, batch or both.
- Cupping (`cafe/cupping.js`): an intro and a guide with a timer, for everyone, also without a store. It follows SCA Standard 102-2024 in our own words (the text is copyrighted, so never copy it). Practice is our own: 2 cups per coffee instead of 5. The minutes for rounds 2 and 3 are calculated (see the note at the top of the file); SCA gives only temperatures. Nothing goes to the database; the phone remembers a cupping that is going on for two hours.
- Brew school (`school/`): how each method works and how to fix the taste, for baristas and for people at home (`#school`, loaded when they open it). The first page stays short (Erwin): an intro, six lessons in a fixed order (`LES`) and Extras (syrup and cold foam). Each lesson ends with a button to the next. The texts are in `school/school.js`, those about beans, water and so on in `K` there: 3 to 5 points, the rest behind Read more, no prices; recipes, drawings and QR codes come from `index.html` through `node tools/school.mjs`, so run that after changing one of those recipes. Special brewers are in `school/brewers.js`: only ones Erwin approved, facts from the maker, no prices. Each has a drawing in `school/icons.js`, made from the maker's photos. Suggestions arrive in Usage stats. After a change in `school/`, raise its `?v=` in `cafe.html` and in `SCHOOLJS` in `index.html`. A QR code opens `cupgrade.app/?s=cafe#recipe-…`, which skips the message for testers and counts as “a cafe (QR code)” in Usage stats.
- How a machine or grinder works is on Equipment (baristas, read only) and Store (managers), not between the shots.
- Log a shot: as soon as there is a taste, the box under it says what to change next (`tip` in `vLog`), and follows the numbers.
- Shots are a table like My Brews, always with In and Out; a row opens the shot, where you set the recipe or delete it.
- Never show who didn’t taste or who is working (Erwin). `cafe_shifts` is gone since `cafe-v2.sql`.
- Espresso, batch brew and hand filter: `kind` (and `method`) on a recipe. For filter, `yield` is the water. The store fills in its batch brewer (`brewers` in `cafe/machines.js`) and hand filter methods (`HAND` in `cafe.js`); only what it has can be chosen when adding a coffee.
- Filter tips (`adviseF`): sour = finer, bitter = coarser, only weak or strong = more or less coffee. Sour with strong or bitter with weak also changes the coffee, because that helps both. One change at a time.
- Espresso tips (`advise`): the time is off = the grind; the time is fine = more or less yield. Only weak = less yield, only strong = more. Sour with weak, or bitter with strong, always changes the grind.
- What the team does with a coffee (`task`): “Taste every day”, “Find the recipe” or “Not on Today”. Empty = by itself: find it until there is a recipe, then taste it. Only a manager may change it; the database checks that.
- Privacy: everyone on the team sees the same things. No totals, scores or rankings per person. Names disappear from shots after 90 days.
- After changing `cafe.js`, `cafe.css`, `cupping.js`, `machines.js` or `gear.js`, raise its `?v=` number in `cafe.html`, or phones keep the old one.

## Words we use

Use these words in every screen, button and message, so the app says one thing one way.

| Say | Not | Meaning |
|---|---|---|
| Save brew | Log, store, keep | The button that adds a brew to My Brews. |
| Log a brew | Add a brew | Adding a brew by hand, without a guided recipe. Its start screen has Set up a new brew, then Brew again. |
| Better cups, one brew at a time | | The tagline: welcome pop-up and site description, not on the home screen. |
| Very sour, A bit sour, Just right, A bit bitter, Very bitter | Sliders, pictures | How it tasted is always asked with words you tap (`tasteUI`). Every other question has three words. |
| Result | Taste (as a step) | The third step of every recipe, espresso too. The second step is Shot for espresso, Brew for the rest. |
| My equipment | Profile | The page with your methods, machines and grinders. |
| Release notes, New since your last visit | Changelog, What’s new | The menu page with all changes, and the pop-up after an update (Got it / See full list of changes). |
| Not now | No, Later, Maybe later | The no-button of every pop-up that asks something. The yes-button says what it does (Create account, Share). Pop-ups for returning visitors: `POPS` in `app/popups.js`, preview with `?pop=home`, `save`, `acct`, `rate` or `share`. |
| Iced tea | | A drink like matcha, under More (`TEA` in `app/drinks.js`). |
| Ceremonial cacao | Hot chocolate from pure cacao | Erwin's own recipe, under More (`renderCacao` in `app/drinks.js`, opens with `#cacao`). |
| Mate | | For fun, under More (`renderMate` in `app/drinks.js`). `#mate-for-Name` opens it with a greeting; the name is only in the link. |
| What Hug the Tea suggests | | A matcha brand’s own recipe, in a box under ours. |
| Find a similar coffee, Coffees like this one | | The button on a champion’s page and the pop-up it opens. |
| If that isn’t enough | Also, Try too | The second tip in the Next time box. We only ever change one thing per brew. |
| Better than last time? | Did it help? | The one-tap question (Yes, Same, No) after a brew that used the tip. |
| Start brew › | Next, Go, Let’s brew | The button at the bottom right on Setup, the way on to the brew. |
| Rate it › | How was it? (as a button), How did it taste? | The button that goes from the brew to the taste questions. |
| Share Cupgrade | Invite, Tell a friend | The menu page with a QR code and Share link ›. |
| Saved only on this phone. Keep it safe › | Not backed up | The quiet line after saving without an account (or tablet, computer). |
| Next time | Apply, go-to, Use next time | The box of suggested changes. Saving always uses them, so there is no checkbox. |
| g, ml | | Water in grams for everything you weigh; ml only for filter machines and the moka pot, which you fill by volume. |
| Beginner’s guide | Easy mode, simple mode | The orange card at the top of a method page (not for the methods in `NOGUIDE`, which have one standard recipe and open it straight away): amounts in grams with tablespoons behind, one step at a time, one taste question. |
| Championships, champion | WAC, winners | The World AeroPress Championship pages at the bottom of the AeroPress list. A recipe there is “2024 winning AeroPress”, “inspired by” the winner. |
| Brew school | Brew guide, course, training | The lessons per method, in the menu of both apps. |
| Lesson 1 to 6 | Good to know, chapter, module | The numbered parts of Brew school: Start brewing at home, Beans, Grinding, Water, Methods, Taste and fix. |
| Extras | Bonus | The last part of Brew school, without a number: make your own syrup, and cold foam. |
| More | Other, Extra methods | The last row of Recipe suggestions (`renderMore`, `#more`): methods in `MORE_M`, drinks and extras in `DRINKS`, one search field. A method in My equipment also stands on the first list. A new method needs a source, and an entry in `METHODS`, `RECIPES`, `ORDER`, `DEVICES`, `MORE_M`, `MDESC`, `GLIKE`, `XLV` and `XDRAW`. |
| Filter cone | Melitta, hand filter | The classic cone that takes Melitta-style paper, whatever the brand. |
| Special brewers | Other | The part of Brew school with less common brewers. |
| More recipes | Advanced | The list of a method’s other recipes, under the Beginner’s guide. |
| Standard AeroPress, Iced V60… | Simple AeroPress, Hot, One-cup | A recipe's name. The method page shows the short word (Standard, Iced, Diluted…); the recipe itself shows that word plus the method. Each method's main hot recipe is “Standard”. |
| Just log it › | Quick log, Log again | Adds a brew with the amounts of last time and goes straight to the taste. On Log a brew and on a coffee’s page. |
| Brew again | Repeat | Open a guided brew with the settings of an earlier brew. |
| How was it? | Rate your cup, Rate your drink | Title of every taste screen. |
| Filter machine | Moccamaster (as the method), drip machine, coffee maker | The method for every electric filter coffee machine. People pick their own model; “Generic filter machine” is for all others. |
| method | device, brewer | V60, AeroPress, phin and so on. |
| Recipe suggestions | Recipes, Brew suggestions | The menu item for the recipe list and the home block. |
| My equipment | Profile, My profile | Your methods, machines and grinders. |
| Find coffee | Coffees, Shop | Searching coffees and roasters, with roaster and coffee pages. |
| Country and units | Settings, Region | The menu page to change the country (guessed once from the phone's time zone) and °C or °F. |
| Name of a country (Germany, 2 roasters) | Abroad, Foreign | The headings in Find coffee for roasters outside your own country. Tap to unfold; searching or filtering shows all. “Other countries” is only for a roaster whose country we don’t know. |
| ☰ menu | Tabs | Every page is in the menu; the top bar only has the logo, Feedback and ☰. |
| brew | cup, drink (as the thing you save) | One saved entry in My Brews. |
| recipe | | The amounts (dose, water, ratio, temperature) and the guided recipes in Recipes. |
| My account | Backup & sync, My data, Back up | The Profile card and page with sync and the backup file. Logged out, it has the buttons Log in and Create account. |
| Log in, Log out, Create account | Sign in, Sign out, Sign up | Each has its own page: `login.html` and `signup.html`, with `auth.js` and `auth.css`. |
| My methods, My grinders | How I brew | Profile headings. |
| Clicks, Dots, Dial | (a bare number range) | Unit before a grind range, from the grinder's own scale. |
| Suggested change, Same as last time | 1 dot coarser, The same again | What to brew today, above the recipe. The change itself is in the recipe line, old value first: grind 11 > 12. |
| Dose in, Yield out | Coffee, Water (for espresso) | Grams of ground coffee in the basket, grams of espresso in the cup. |
| shot, Next shot, Finish | Pull another shot, brew (for one espresso) | One espresso; Next shot saves it and sets up the next one, Finish saves and stops. |
| Strength, In the cup, Next cup | Dose, Yield (for bean-to-cup) | Espresso from a bean-to-cup machine: a strength setting and ml, without dose, tamping or shot time. |
| Save it on your machine | Program your button | The box with the steps to store a good shot under the machine's own button. |
| Dialling in, Dialled in | Calibrating, Sweet spot | Changing one thing per shot until a coffee tastes right; the shot where it does. |

There are no favourites: Brew again and the Next time changes cover repeating a brew.

Buttons: the one main action on a screen is orange, everything else is a black outline.

Screens with steps: the steps are on top under the title, with the current one green; `bbar()` makes the bar at the bottom, with ‹ back on the left and the way on at the right. Orange is only for buttons, never for “you are here”.

## Release notes

With every version bump (`APPV`), add an entry on top of `RELNOTES` in `app/release-notes.js`. Put the 0 to 4 changes worth a pop-up in `big`; a release without `big` shows no pop-up.

## Copyright

© 2026 Erwin Halderman. All rights reserved.

There is no open-source licence. Please don't copy or reuse the code, texts or drawings without permission.
