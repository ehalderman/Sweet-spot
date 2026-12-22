# Sweet Spot

A mobile web app that helps coffee lovers dial in and get guided through great recipes for every kind of coffee.

- **Add a brew**: brew your last one again, or set up a new one in three steps (Coffee, Setup, Result) and get advice for next time.
- **My Brews**: every brew you saved.
- **Recipes**: guided brews with a timer, animation and scaling, for V60, AeroPress, Moccamaster, French press, Chemex, Kalita Wave and Moka pot.
- **Profile**: your methods and grinders, so choices are pre-selected. First visit asks for them in one welcome pop-up (Brew now or Save to my profile).

The whole app is one file, `index.html`. Outside Claude, brews are saved in the browser on each device (localStorage key `mygrind.v1`).

## Tests

Playwright scripts in `tests/` open the app at a 390×844 phone size and check that each screen fits and works. Start with `node tests/smoke.mjs` (main flows, exits 1 on a failure), or run one with `node tests/fit.mjs`. Some scripts open `http://localhost:8766/`, so run `python3 -m http.server 8766` in the repo first. Screenshots go to `/tmp/t/`, never into the repo (they expect Playwright to be installed; adjust the `createRequire` path at the top of each script to your setup).

## Grinder data

Grind starting ranges combine the makers' guides with Honest Coffee Guide's per-grinder charts. The sources are listed in `GSRC` in `index.html` and linked in the app.

## Words we use

Use these words in every screen, button and message, so the app says one thing one way.

| Say | Not | Meaning |
|---|---|---|
| Save brew | Log, store, keep | The button that adds a brew to My Brews. |
| Add a brew | Log a brew | Adding a brew by hand, without a guided recipe. |
| Next time | Apply, go-to, Use next time | The box of suggested changes. Saving always uses them, so there is no checkbox. |
| g, ml | | Water in grams for everything you weigh; ml only for the Moccamaster and moka pot, which you fill by volume. |
| Beginner’s guide | Easy mode, simple mode | The orange card at the top of each method page: amounts in grams with tablespoons behind, one step at a time, one taste question. |
| Championships, champion | WAC, winners | The World AeroPress Championship pages at the bottom of the AeroPress list. A recipe there is “2024 winning AeroPress”, “inspired by” the winner. |
| More recipes | Advanced | The list of a method’s other recipes, under the Beginner’s guide. |
| Standard AeroPress, Iced V60… | Simple AeroPress, Hot, One-cup | A recipe's name. The method page shows the short word (Standard, Iced, Diluted…); the recipe itself shows that word plus the method. Each method's main hot recipe is “Standard”. |
| Brew again | Repeat | Open a guided brew with the settings of an earlier brew. |
| How was it? | Rate your cup, Rate your drink | Title of every taste screen. |
| method | device, brewer | V60, AeroPress, phin and so on. |
| Recipe suggestions | Recipes, Brew suggestions | The menu item for the recipe list (the home band still says Suggested recipes). |
| My equipment | Profile, My profile | Your methods and grinders. |
| Find coffee | Coffees, Shop | Searching coffees and roasters, with roaster and coffee pages. |
| ☰ menu | Tabs | Every page is in the menu; the top bar only has the logo, Feedback and ☰. |
| brew | cup, drink (as the thing you save) | One saved entry in My Brews. |
| recipe | | The amounts (dose, water, ratio, temperature) and the guided recipes in Recipes. |
| My account | Backup & sync, My data, Back up | The Profile card and page with sign-in, sync and the backup file. Signed out, the card says so and shows a Sign in button. |
| My methods, My grinders | How I brew | Profile headings. |
| Clicks, Dots, Dial | (a bare number range) | Unit before a grind range, from the grinder's own scale. |
| Dose in, Yield out | Coffee, Water (for espresso) | Grams of ground coffee in the basket, grams of espresso in the cup. |
| shot, Next shot, Finish | Pull another shot, brew (for one espresso) | One espresso; Next shot saves it and sets up the next one, Finish saves and stops. |
| Dialling in, Sweet spot | Calibrating | Changing one thing per shot until a coffee tastes right; the shot where it does. |

There are no favourites: Brew again and the Next time changes cover repeating a brew.

Buttons: the one main action on a screen is orange, everything else is a black outline.
