# Guide to the code

For a developer who is new to Cupgrade. It describes version 0.38.1 (1 January 2027). Code is named by function or constant, not by line number, so search for the name.

The [README](../README.md) has the rules for each feature, the words we use on screen and the text sizes. Read those before you change a screen.

## In short

- Cupgrade is a website of plain HTML, CSS and JavaScript. There is no framework, no package to install for the app itself, and no build step: the files in this repository are what people download.
- The app is one file, `index.html` (about 5,100 lines, 750 KB, 241 KB compressed). It holds the styles, all coffee data and all code.
- GitHub Pages serves the `main` branch at cupgrade.app. **Merging into `main` puts it live** a few minutes later. There is no test site.
- Without an account, brews live only in the visitor's browser. With an account, they are also copied to Supabase, the database service.

## Start on your own computer

You need Git and Node 22.

```
git clone https://github.com/ehalderman/sweet-spot.git
cd sweet-spot
python3 -m http.server 8123
```

Open `http://localhost:8123`. Any other simple web server works too. Opening `index.html` as a file also works, but without offline mode.

**Your own computer talks to the real database.** Opening the app on localhost counts as a visit in the usage stats, and a test suggestion or feedback message really arrives. Block `*.supabase.co` in the Network tab of your browser's developer tools while you work, unless you are testing accounts. Automated tests are blocked already.

The browser keeps an offline copy (`sw.js`). If you still see old code after a change, tick "Update on reload" for the service worker, or "Bypass for network", in the developer tools.

### Tests

The tests use Playwright from a fixed folder, `/opt/node22/lib`. On a Mac or Linux, install it there, as `.github/workflows/tests.yml` does:

```
sudo mkdir -p /opt/node22/lib/node_modules && sudo chown -R "$USER" /opt/node22
npm install --prefix /opt/node22/lib --no-save playwright@1.63.0
node /opt/node22/lib/node_modules/playwright/cli.js install chromium

node tests/all.mjs              # everything, takes a few minutes
node tests/all.mjs smoke r15    # only these two
```

Port 8766 must be free for the full run. Some tests measure the layout with the Inter font, so a few can fail on your computer and pass on GitHub. GitHub runs all of them on every pull request, and that result counts.

## What is where

| Folder or file | What it is | Edit by hand? |
| --- | --- | --- |
| `index.html` | The app for people at home | Yes |
| `login.html`, `signup.html`, `auth.js`, `auth.css` | Logging in and creating an account, as separate pages so password managers recognise them | Yes |
| `sw.js` | Offline copy of the app | Yes, with care |
| `cafe.html`, `cafe/` | Cupgrade Cafe, a separate and hidden app for barista teams | Yes, except `cafe/gear.js` |
| `school/` | Brew school, used by both apps | Yes, except `school/recipes.js` |
| `recipes/`, `grinders/`, `machines/`, `brew-school/`, `roasters/`, `drawings/`, `sitemap.xml` | Web pages for Google, made from the app. Only `recipes/recipes.css` and `recipes/menu.js` are written by hand | **No** |
| `champions.html` | Short link to the championship recipes | Yes |
| `data/stock.json` | Which coffees are in stock. A GitHub job rewrites it every Sunday | **No** |
| `data/links.json` | Shop links that were looked up by hand | Yes |
| `data/espresso-machines.json`, `data/filter-machines.json` | The sources behind the machine facts. The web pages for Google use them, the app doesn't load them | Yes |
| `tools/` | Scripts that make the generated files | Yes |
| `tests/` | One script per subject or release | Yes |
| `sql/` | Database changes, in the order they were made | Add new files |
| `vendor/` | html2canvas, for the screenshot with a feedback message | No |

`CNAME`, `.nojekyll` and the `google….html` file connect the domain, GitHub Pages and Google. Leave them in place.

### Files that are made by a script

| After you change | Run |
| --- | --- |
| A recipe, grinder, machine, drawing, lesson, roaster or coffee | `node tools/recipe-pages.mjs` |
| A grinder or espresso machine | also `node tools/cafe-gear.mjs` |
| A recipe or drawing that Brew school shows | also `node tools/school.mjs` |

If you forget one, `tests/pages.mjs` or `tests/cafe2.mjs` fails. These scripts open the app in a test browser and read its data. To do that they look for one exact piece of text in `index.html`: `track('app_open',{...(CO?`. Keep that line.

## Inside index.html

From top to bottom: page information and icons, the styles, a little HTML (logo bar, `#app`, message bar), then the script. The parts of the script start with a comment like `/* ---------- router ---------- */`. In order:

| Part | Look for |
| --- | --- |
| Small helpers | `$`, `esc`, `clamp`, `mmss` |
| Data: methods, grinders, roasters, recipes, champions | `METHODS`, `GRINDERS`, `ROASTERS`, `EXTRA`, `RECIPES`, `WAC`, `ORDER`, `DEVICES` |
| Roast levels and temperatures | `ROAST` |
| Saving, accounts and syncing | `S`, `putBrew`, `delBrew`, `syncNow`, `mergeState` |
| Usage counts, country, °C and °F | `track`, `CO`, `tempF`, `inF` |
| Form parts | `combo` (search field), `gauge` (grinder dial), `wheel` (scroll wheel) |
| Tips after a brew | `advise`, `learnFrom`, `triedBefore` |
| Drawings and their movement | `SVG`, `ICON`, `model`, `draw` |
| Choosing the page | `route`, `swapTo`, `backLink` |
| Steps on top and the bottom bar | `setSteps`, `bbar`, `goBtn` |
| Machines | `MACHDB`, `MACHX` (espresso), `FMX` (filter) |
| Equipment, welcome and other pop-ups | `showWelcome`, `POPS`, `askConfirm` |
| Usage stats, release notes, home, recipe lists | `renderStats`, `RELNOTES`, `renderHome`, `renderMethod` |
| Beginner's guide, guided brew | `renderEasy`, `renderRecipe` |
| Espresso and bean-to-cup machines | `renderEspresso`, `renderCup`, `espAdvise`, `cupAdvise` |
| Iced tea, mate, cacao, matcha | `renderTea`, `renderMate`, `renderCacao`, `renderMatcha` |
| My Brews and Log a brew | `renderMy`, `renderMine`, `renderLog`, `renderBrew` |
| Menu and Find coffee | `MENU`, `renderCoffees`, `renderRoaster`, `RINFO` |
| Starting the app | the last lines of the script |

### How a page appears

1. The address after `#` decides the page: `#recipe-v60`, `#my-brews`, `#brew-<id>`.
2. A change of address calls `route()`, which picks one `render…` function.
3. That function writes HTML into `#app` with `innerHTML`, then connects the buttons.

Nothing redraws by itself. A function that changes data also changes the screen, or calls its own small `paint` or `draw` function.

Three habits to keep:

- Put everything a person typed through `esc()` before it goes into HTML, or someone's coffee name could run as code.
- Replace a page with `swapTo()`, never with `location.replace`, or the back links go wrong.
- Write temperatures in °C. The app changes the text to °F on screen. Put `data-raw` on text a person typed.

### What is saved

`S` holds everything about the person. It is saved in the browser under the key `mygrind.v1` (the app's first name; changing the key would lose people's brews).

| In `S` | What |
| --- | --- |
| `S.brews` | Saved brews, newest first |
| `S.gear` | Roasters, coffees and grinders they added |
| `S.prof` | My equipment: `methods`, `grinders`, machines (`mach`, `fmach`) |
| `S.rs` | The amounts last used per recipe |
| `S.del` | Ids of deleted brews, so syncing doesn't bring them back |

A brew looks like this:

```js
{ id, ts, mt,                       // id, when it was brewed, when it was last changed
  method: 'v60', rk: 'v60',         // method, and the key in RECIPES
  dose: 15, water: 250, temp: 96,   // g, g or ml, °C
  grinder, grind: '18',             // grind is the text on the dial, not always a number
  coffee, roaster, roast: 'light',
  rated: true, taste: { flavor: -1, strength: 0, finish: 0 },  // 0 is just right; flavor: minus is sour, plus is bitter
  next: { dose, water, temp, grind }, advice, useNext: true }  // the tip, and whether the next brew uses it
```

Extra fields: espresso has `target` (planned grams out) and `shot` (seconds), and its `water` is the grams that came out. Bean-to-cup brews have `cup`, `mach` and `str`. Matcha has `per`. Filter machines have `fmach`.

Old brews stay on people's phones for years. **Never rename or reuse a field or a recipe key**: add a new one and make the code work without it. That is why the filter machine is still called `moccamaster` in the code.

Small settings have their own keys, starting with `ss.` or `mygrind.`. `ss.act` keeps a brew that is still going on.

### Accounts and the database

The app calls Supabase directly with `sbFetch()`. The key in the code is the public one and is meant to be visible. Rules in the database decide who may read what, so every new table needs such rules.

- `user_data` has one row per account with a copy of `S`. `syncNow()` reads it, `mergeState()` combines both copies per brew (the last change wins), and the result is written back.
- `suggestions`, `feedback` and `events` only take new rows from visitors. Reading them is for the owner.
- Tables that start with `cafe_` belong to Cupgrade Cafe (`sql/cafe-v1.sql`, `sql/cafe-v2.sql`).

The SQL that first made `user_data`, `suggestions`, `feedback`, `events` and `admins` is not in this repository. The live database is the only place to see it. Nothing runs the files in `sql/` for you: they are run by hand in Supabase, and some say at the top that they haven't been run yet.

`index.html` also has code from when the app ran inside Claude (`window.claude`, `DB`, `UID`, `brewsCol`). On the website it does nothing.

## Making a change

1. Make a branch from `main`.
2. Change the code, and run the scripts under "Files that are made by a script" if you touched data.
3. Add or change a test. Run the tests for your part, then all of them.
4. For a release: raise `APPV` and `APPD`, and add an entry on top of `RELNOTES`.
5. If you changed a file in `cafe/` or `school/`, `auth.css`, `auth.js`, `recipes/recipes.css` or `recipes/menu.js`, raise its `?v=` number everywhere it is loaded. Search the whole repository for the file name, including `sw.js` and `tools/`, and run the scripts again if a tool changed. Otherwise phones keep the old one.
6. Open a pull request. Merge when the tests pass and the owner agrees, because merging puts it live.

Keep pull requests small and merge them quickly. Nearly every change touches `index.html`, so two people working for days on separate branches will get conflicts.

### Common changes

| You want to | Where |
| --- | --- |
| Change a recipe | `RECIPES`. `at` and `end` are seconds, `to` is the share of all water poured by then. `{W}` becomes the amount of water, `{P60}` 60% of it, `{B}` the bloom |
| Add a grinder | `GRINDERS`, with its real scale and a source. `ESP_START` if it can grind for espresso |
| Add a method | The list under "More" in the README's table of words |
| Add a roaster or coffee | `ROASTERS` or `EXTRA`, and `RINFO` for the website and cafes |
| Change a tip | `advise` for filter, `espAdvise` for espresso, `cupAdvise` for bean-to-cup, `matTip` for matcha |
| Add a page | A line in `route()`, a `render…` function, and usually a line in `MENU` |

Coffee facts need a source: the maker, or a well-known brewer. Write them in your own words.

### Test names

Names such as `r23.mjs` belong to a release: 0.23.0. The first lines of each test say what it checks. Good ones to read first: `smoke.mjs` (the main screens), `flows.mjs` (from start to saved brew) and `r34.mjs` (tips that learn from earlier brews).

Many tests read `index.html` as text and serve only that file to the test browser, so they have to change when code moves out of it.
