# Sweet Spot

A mobile web app that helps coffee lovers dial in and get guided through their favourite recipes for every kind of coffee.

- **My Brews**: log a coffee, grinder setting, recipe and taste, and get advice for next time.
- **Recipes**: guided brews with a timer, animation and scaling, for V60, AeroPress, Moccamaster, French press, Chemex, Kalita Wave and Moka pot.
- **Profile**: your brew methods and grinders, so choices are pre-selected.

The whole app is one file, `index.html`. Outside Claude, brews are saved in the browser on each device (localStorage key `mygrind.v1`).

## Tests

Playwright scripts in `tests/` open the app at a 390×844 phone size and check that each screen fits and works. Run one with `node tests/fit.mjs` (they expect Playwright to be installed; adjust the `createRequire` path at the top of each script to your setup).

## Grinder data

Grind starting ranges combine the makers' guides with Honest Coffee Guide's per-grinder charts. The sources are listed in `GSRC` in `index.html` and linked in the app.
