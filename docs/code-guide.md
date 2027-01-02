# Guide to the code

For a developer who is new to Cupgrade. It describes version 0.41.0 (1 January 2027). Code is named by function or constant, not by line number, so search for the name.

The [README](../README.md) has the rules for each feature, the words we use on screen and the text sizes. Read those before you change a screen.

## In short

- Cupgrade is a website of plain HTML, CSS and JavaScript. There is no framework, no package that the app needs, and no build step: the files in this repository are what people download.
- The app is `index.html`, a small page that loads the files in `app/`: styles, coffee data, and code per subject.
- GitHub Pages serves the `main` branch at cupgrade.app. **Merging into `main` puts it live** a few minutes later. There is no test site.
- Without an account, brews live only in the visitor's browser. With an account, they are also copied to Supabase, the database service.

## Start on your own computer

You need Git and Node 22 or newer.

```
git clone https://github.com/ehalderman/sweet-spot.git
cd sweet-spot
npm install        # only the browser for the tests
npm start          # then open http://localhost:8123
```

With `npm start`, nothing leaves your computer: your visits don't count in the usage stats, and no suggestion or feedback is sent. Logging in doesn't work either. `npm start -- --live` uses the **real database**, with real accounts. `npm start -- --offline` switches on the offline copy (`sw.js`), which is off by default so that a refresh shows your last change.

### Tests

```
npm test                 # everything, takes a few minutes
npm test smoke r15       # only these two
```

Port 8766 must be free for the full run. Some tests measure the layout with the Inter font, so a few can fail on your computer and pass on GitHub. GitHub runs all of them on every pull request, and that result counts.

## What is where

| Folder or file | What it is | Edit by hand? |
| --- | --- | --- |
| `index.html` | The page of the app for people at home: it loads the files in `app/` | Yes, except the version numbers |
| `app/` | The app itself: data in `app/data/`, styles in `app/styles/`, code per subject | Yes |
| `login.html`, `signup.html`, `auth.js`, `auth.css` | Logging in and creating an account, as separate pages so password managers recognise them | Yes |
| `sw.js` | Offline copy of the app | Yes, with care |
| `cafe.html`, `cafe/` | Cupgrade Cafe, a separate and hidden app for barista teams | Yes, except `cafe/gear.js` |
| `school/` | Brew school, used by both apps | Yes, except `school/recipes.js` |
| `recipes/`, `grinders/`, `machines/`, `brew-school/`, `roasters/`, `drawings/`, `sitemap.xml`, `404.html` | Web pages for Google, made from the app. Only `recipes/recipes.css` and `recipes/menu.js` are written by hand | **No** |
| `champions.html` | Short link to the championship recipes | Yes |
| `data/stock.json` | Which coffees are in stock. A GitHub job rewrites it every Sunday, and publishes it if all tests pass | **No** |
| `data/links.json` | Shop links that were looked up by hand | Yes |
| `data/espresso-machines.json`, `data/filter-machines.json` | The sources behind the machine facts. The web pages for Google use them, the app doesn't load them | Yes |
| `tools/` | Scripts that make the generated files | Yes |
| `tests/` | One script per subject or release | Yes |
| `sql/` | The database, see `sql/README.md` | Add new files |
| `supabase/functions/` | Code that runs on Supabase, not on the phone: `read-coffee-bag` reads a photo with Claude. Merging doesn't put it live, it is deployed to Supabase by hand | Yes |
| `package.json` | Commands and the test browser, only for working on the code | Yes |
| `vendor/` | html2canvas, for the screenshot with a feedback message | No |

`CNAME`, `.nojekyll` and the `google….html` file connect the domain, GitHub Pages and Google. Leave them in place.

### Files that are made by a script

After you change anything in `app/`, a lesson in `school/`, or `recipes/recipes.css`, run:

```
npm run make
```

It runs `tools/versions.mjs`, `tools/cafe-gear.mjs`, `tools/school.mjs`, `tools/recipe-pages.mjs` and `tools/share-pictures.mjs`. You can also run one of them by itself.

If you forget one, `tests/files.mjs`, `tests/pages.mjs` or `tests/cafe2.mjs` fails.

The tools and many tests open the whole app as one page in a test browser. `appHtml()` in `tools/lib/app.mjs` makes that page. To look inside the app, give it code: `appHtml('window.T={S,RECIPES}')`.

### Version numbers

`index.html` loads every file with a number behind it, such as `app/home.js?v=1a2b3c4d`. `tools/versions.mjs` makes the number from what is in the file, so never write one yourself. Phones keep each file and only fetch the ones whose number changed. `sw.js` saves a new version for offline use only when all its files are in, so old and new files don't mix.

## Inside app/

These are plain scripts, not modules: they share all names, so a name at the top level can be used only once in the whole app. `index.html` loads them in this order. A function may call one from a later file, but code that runs while the page is loading can only use files above it. What starts the app is in `app/start.js`, the last file.

| File | What is in it | Look for |
| --- | --- | --- |
| `app/helpers.js` | Small helpers used everywhere: escaping, rounding, dates | `$`, `esc`, `clamp`, `mmss` |
| `app/data/grinders.js` | Brew methods, grinders with their scales, and espresso machines with a built-in grinder | `METHODS`, `GRINDERS`, `MACHINES` |
| `app/data/roasters.js` | Roasters and their coffees | `ROASTERS`, `EXTRA` |
| `app/data/recipes.js` | All coffee recipes | `RECIPES` |
| `app/championships.js` | World AeroPress Championship: the winning recipes and their pages | `WAC` |
| `app/methods.js` | Order of recipes and methods, grind ranges per method, roast levels | `ORDER`, `DEVICES`, `ROAST` |
| `app/storage.js` | What is kept on the phone, the account and sync, usage counting, country and °C/°F | `S`, `putBrew`, `delBrew`, `syncNow`, `mergeState`, `track`, `CO`, `inF` |
| `app/fields.js` | Lists and input fields: coffees, grinders, the search field, the grinder dial, the scroll wheel | `combo`, `gauge`, `wheel` |
| `app/photo.js` | Add a coffee from a photo of the bag, from the photo to the recipe. A test for a few accounts | `photoBtn`, `bagFlow`, `readBag`, `matchBag` |
| `app/my-coffees.js` | My coffees: the shelf with your bags, their roast date and their brews. Only for the same accounts | `shelf`, `addBag`, `fresh`, `renderBags` |
| `app/advice.js` | The advice after tasting a filter brew | `advise`, `learnFrom`, `triedBefore` |
| `app/drawings.js` | Drawings of the methods and brewers | `SVG`, `ICON` |
| `app/animation.js` | The drawing that fills up during a brew | `model`, `draw` |
| `app/router.js` | Which page shows (route), the steps and the bottom bar, going back, the toast | `route`, `swapTo`, `backLink`, `setSteps`, `bbar`, `toast` |
| `app/data/espresso-machines.js` | Espresso machines and what we know of each | `MACHDB`, `MACHX` |
| `app/data/filter-machines.js` | Filter machines and what we know of each | `FMX` |
| `app/equipment.js` | My equipment: choosing and adding machines, grinders and methods, and the smart search | `smartAdd`, `gearFind` |
| `app/welcome.js` | The welcome pop-up, and the question about a missing grinder or machine after a brew | `showWelcome` |
| `app/popups.js` | Pop-ups for returning visitors, sharing, Brew school loading, "Something new to try" | `POPS`, `shareApp`, `loadSchool` |
| `app/account.js` | My account: sign in, sign out, password | `renderAccount` |
| `app/stats.js` | Usage stats (only for admins) | `renderStats` |
| `app/release-notes.js` | The version number and the release notes | `APPV`, `APPD`, `RELNOTES` |
| `app/feedback.js` | Privacy page and the Feedback button | `openFeedback`, `renderPrivacy` |
| `app/home.js` | Home, Recipe suggestions, More and the page of one method | `renderHome`, `renderSuggestions`, `renderMore`, `renderMethod` |
| `app/guide.js` | The beginner's guide | `renderEasy` |
| `app/profile.js` | Backup file, the confirm pop-up, My equipment page | `renderProfile`, `askConfirm` |
| `app/recipe.js` | A recipe: Setup, Brew with the timer, Result | `renderRecipe` |
| `app/espresso.js` | Espresso: advice, machines that brew by the cup, the three steps, dialling in | `renderEspresso`, `renderCup`, `espAdvise`, `cupAdvise` |
| `app/taste.js` | The taste questions and how advice is shown | `tasteUI`, `advHTML` |
| `app/drinks.js` | Iced tea, mate and cacao | `renderTea`, `renderMate`, `renderCacao` |
| `app/matcha.js` | Matcha: brands, recipes and brewing | `renderMatcha`, `matTip` |
| `app/my-brews.js` | My Brews | `renderMy`, `renderMine` |
| `app/log.js` | Log a brew | `renderLog` |
| `app/brew.js` | The page of one saved brew | `renderBrew`, `ezTip` |
| `app/menu.js` | Fast taps, links from emails, the menu, the search bar with filters | `MENU`, `openMenu`, `filterSheet` |
| `app/find-coffee.js` | Find coffee, roaster pages and coffee pages | `renderCoffees`, `renderRoaster`, `renderCoffee` |
| `app/data/roaster-details.js` | Website, Instagram, shops and opening hours of roasters | `RINFO` |
| `app/start.js` | Starts the app. Always the last file |  |

The styles are in `app/styles/`, also in a fixed order: a later file wins. `base.css` is the first design and `theme.css` lies over it. `side-strip.css` keeps everything clear of the strip with the clock and camera on an iPhone Duo (test: `tests/strip.mjs`); anything new with `position: fixed` belongs in its list. `text-sizes.css` comes last and sets the text sizes.

To add a file, start it with the copyright line, load it in `index.html` and run `npm run make`. `npm run format` gives all files in `app/` the same layout.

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

All tables, rules and functions are in `sql/`; [sql/README.md](../sql/README.md) lists the files in order. Nothing runs them for you: they are run by hand in Supabase.

## Making a change

1. Make a branch from `main`.
2. Change the code, and run `npm run format` and `npm run make`.
3. Add or change a test. Run the tests for your part, then all of them.
4. For a release: raise `APPV` and `APPD`, and add an entry on top of `RELNOTES`.
5. If you changed a file in `cafe/` or `school/`, `auth.css`, `auth.js` or `recipes/menu.js`, raise its `?v=` number everywhere it is loaded. Search the whole repository for the file name, including `sw.js` and `tools/`, and run `npm run make` if a tool changed. Otherwise phones keep the old one.
6. Open a pull request. Merge when the tests pass and the owner agrees, because merging puts it live.

Keep pull requests small and merge them quickly. Two people can work side by side in different files. Every change does touch a few lines with version numbers in `index.html`: if those conflict, keep either side and run `npm run make`.

### Common changes

| You want to | Where |
| --- | --- |
| Change a recipe | `RECIPES` in `app/data/recipes.js`. `at` and `end` are seconds, `to` is the share of all water poured by then. `{W}` becomes the amount of water, `{P60}` 60% of it, `{B}` the bloom |
| Add a grinder | `GRINDERS`, with its real scale and a source. `ESP_START` if it can grind for espresso |
| Add a method | The list under "More" in the README's table of words |
| Add a roaster or coffee | `ROASTERS` or `EXTRA`, and `RINFO` for the website and cafes |
| Change a tip | `advise` for filter, `espAdvise` for espresso, `cupAdvise` for bean-to-cup, `matTip` for matcha |
| Add a page | A line in `route()`, a `render…` function, and usually a line in `MENU` |

Coffee facts need a source: the maker, or a well-known brewer. Write them in your own words.

### Test names

Names such as `r23.mjs` belong to a release: 0.23.0. The first lines of each test say what it checks. Good ones to read first: `smoke.mjs` (the main screens), `flows.mjs` (from start to saved brew) and `r34.mjs` (tips that learn from earlier brews).
