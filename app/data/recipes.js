// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// All coffee recipes

/* Recipes. Pour targets are fractions of total water, so they scale. Written in our own words, inspired by James Hoffmann's techniques. */
const RECIPES = {
  aeropress: {
    method: 'aeropress',
    desc: 'A quick, simple 3-minute steep',
    short: 'Standard',
    title: 'Standard AeroPress',
    by: 'Inspired by James Hoffmann’s AeroPress technique',
    dose: 13,
    water: 235,
    tempNote: 'Just off the boil for light roasts. Set your roast above and the temperature follows.',
    grindNote: 'Medium-fine. Go coarser (and use a bit more coffee) as roasts get darker.',
    prep: [
      'Put a paper filter in the cap. No need to rinse it.',
      'Lock the cap on, stand the AeroPress on a mug, and put both on your scale.',
      'Add the coffee and give it a little shake so the bed is level.'
    ],
    steps: [
      { at: 0, end: 10, type: 'pour', to: 1, text: 'Pour all {W}, wetting all the coffee.' },
      { at: 10, end: 15, type: 'seal', text: 'Set the plunger in 1 cm to stop drips.' },
      { at: 15, end: 120, type: 'wait', text: 'Leave it to steep.' },
      { at: 120, end: 130, type: 'swirl', text: 'Hold brewer and plunger, swirl gently.' },
      { at: 130, end: 160, type: 'wait', text: 'Let the grounds settle.' },
      { at: 160, end: 190, type: 'press', text: 'Press gently all the way down in 30 sec.' }
    ],
    finish: 'Done. Add hot water if you like a longer cup.'
  },
  v60: {
    method: 'v60',
    desc: 'Classic one-cup pour-over',
    short: 'Standard',
    title: 'Standard V60',
    by: 'Inspired by James Hoffmann’s V60 technique',
    dose: 15,
    water: 250,
    tempNote: 'As hot as you can for light roasts. Set your roast above and the temperature follows.',
    grindNote: 'Medium-fine, a little finer than sea salt.',
    prep: [
      'Rinse the paper filter with hot water, then tip that water away.',
      'Add the coffee, shake it level and poke a small well in the middle.'
    ],
    steps: [
      { at: 0, end: 10, type: 'pour', to: 'bloom', text: 'Bloom: pour {B} to wet all the coffee.' },
      { at: 10, end: 15, type: 'swirl', text: 'Swirl the cone so there are no dry clumps.' },
      { at: 15, end: 45, type: 'wait', text: 'Let it bloom.' },
      { at: 45, end: 75, type: 'pour', to: 0.6, text: 'Pour steadily up to {P60} in total.' },
      { at: 75, end: 105, type: 'pour', to: 1, text: 'Pour a little more gently up to {W}.' },
      { at: 105, end: 112, type: 'stir', text: 'Stir once each way to clear the walls.' },
      { at: 112, end: 125, type: 'wait', text: 'Let it drain a little.' },
      { at: 125, end: 130, type: 'swirl', text: 'One gentle swirl to flatten the bed.' },
      { at: 130, end: 200, type: 'drain', text: 'Let it drain, done by 3:00 to 3:30.' }
    ],
    finish: 'Done. A flat bed means an even brew.'
  },
  /* filter machines: this is the generic one; fmRec() puts in the prep, steps and texts of the user's own machine. The key stays 'moccamaster', saved brews use it */
  moccamaster: {
    method: 'moccamaster',
    desc: 'A better pot for 2 to 4 cups',
    short: 'Standard',
    title: 'Standard filter coffee',
    by: 'Inspired by James Hoffmann’s batch brew tips',
    dose: 30,
    water: 500,
    tempNote: 'The machine heats the water for you.',
    grindNote: 'Medium. Slightly coarser than for a V60.',
    prep: [
      'Fill the tank with {W} of fresh cold water. Go by ml: a “cup” on the machine is often only 125 to 150 ml.',
      'Put a paper filter in the basket. Rinse it if you like.',
      'Add the coffee and shake the basket level.'
    ],
    steps: [
      { at: 0, end: 30, type: 'machine', text: 'Switch it on and wait for the first water.' },
      {
        at: 30,
        end: 60,
        type: 'stir',
        to: 0.1,
        text: 'If you can safely reach the coffee, stir gently once so nothing stays dry.'
      },
      { at: 60, end: 270, type: 'machine', to: 1, free: 1, text: 'Let the machine do its thing.' },
      { at: 270, end: 300, type: 'swirl', text: 'When it stops dripping, swirl and pour.' }
    ],
    finish: 'Done. Switch off the hot plate, or pour the rest into a thermos: it turns bitter on the heat.'
  },
  frenchpress: {
    method: 'frenchpress',
    desc: 'Clean and sludge-free, no rush',
    short: 'Standard',
    title: 'Standard French press',
    by: 'Inspired by James Hoffmann’s French press technique',
    dose: 30,
    water: 500,
    tempNote: 'Just off the boil.',
    grindNote: 'Medium, about the same as for a V60. No need to go coarse.',
    prep: ['Boil the kettle.', 'Put the coffee in the empty press.'],
    steps: [
      { at: 0, end: 15, type: 'pour', to: 1, text: 'Quickly pour all {W} to wet everything.' },
      { at: 15, end: 240, type: 'wait', text: 'Leave it alone to steep.' },
      { at: 240, end: 265, type: 'stir', text: 'Stir the crust on top so the grounds sink.' },
      { at: 265, end: 300, type: 'scoop', text: 'Scoop off the foam with two spoons.' },
      { at: 300, end: 540, type: 'wait', text: 'Wait: the longer, the clearer the cup.' },
      { at: 540, end: 560, type: 'press', text: 'Lower the mesh just onto the coffee.' },
      { at: 560, end: 590, type: 'serve', text: 'Pour slowly; leave the last bit behind.' }
    ],
    finish: 'Done. Clean, sweet and no sludge.'
  },
  v60iced: {
    method: 'v60',
    grind: 'Medium-fine',
    desc: 'Brewed straight onto ice',
    short: 'Iced',
    title: 'Iced V60',
    by: 'Inspired by James Hoffmann’s iced pour-over method',
    dose: 20,
    water: 180,
    add: { k: 'Ice', f: 0.67 },
    tempNote: 'Hot water as usual. The ice in the server cools it straight away.',
    grindNote: 'A little finer than your normal V60, as you pour less hot water.',
    prep: [
      'Put {A} of ice in the server under the cone.',
      'Rinse the paper filter and tip that water away, keeping it off the ice.',
      'Add the coffee and poke a small well in the middle.'
    ],
    steps: [
      { at: 0, end: 10, type: 'pour', to: 'bloom', text: 'Bloom: pour {B} hot water to wet it all.' },
      { at: 10, end: 15, type: 'swirl', text: 'Swirl the cone so there are no dry clumps.' },
      { at: 15, end: 45, type: 'wait', text: 'Let it bloom.' },
      { at: 45, end: 80, type: 'pour', to: 1, text: 'Pour steadily up to {W} in total.' },
      { at: 80, end: 85, type: 'swirl', text: 'One gentle swirl to flatten the bed.' },
      { at: 85, end: 150, type: 'drain', text: 'Drain onto the ice, done around 2:30.' }
    ],
    finish: 'Done. Swirl to melt the ice, pour on ice.'
  },
  apiced: {
    method: 'aeropress',
    desc: 'Strong and hot, pressed onto ice',
    short: 'Iced',
    title: 'Iced AeroPress',
    by: 'Our take on a classic iced AeroPress',
    dose: 15,
    water: 120,
    add: { k: 'Ice', f: 0.85 },
    tempNote: 'Just off the boil. You brew strong and hot, then press onto ice.',
    grindNote: 'Medium-fine, the same as the Standard AeroPress.',
    prep: [
      'Put {A} of ice in a sturdy glass.',
      'Put a paper filter in the cap and lock it on.',
      'Stand the AeroPress on the glass and add the coffee.'
    ],
    steps: [
      { at: 0, end: 10, type: 'pour', to: 1, text: 'Pour all {W} of hot water, wet it all.' },
      { at: 10, end: 15, type: 'seal', text: 'Set the plunger in 1 cm to stop drips.' },
      { at: 15, end: 105, type: 'wait', text: 'Leave it to steep.' },
      { at: 105, end: 115, type: 'swirl', text: 'Swirl the brewer gently.' },
      { at: 115, end: 135, type: 'wait', text: 'Let the grounds settle.' },
      { at: 135, end: 165, type: 'press', text: 'Press slowly onto the ice in 30 sec.' }
    ],
    finish: 'Done. Stir, and add more ice if you like.'
  },
  apconc: {
    method: 'aeropress',
    gk: 'fineap',
    grind: 'Fine',
    desc: 'A strong shot topped up with hot water',
    short: 'Diluted',
    title: 'Diluted AeroPress',
    by: 'A strong shot, topped up with hot water',
    dose: 18,
    water: 90,
    add: { k: 'Top up', f: 1.5 },
    tempNote: 'Just off the boil for light roasts. Set your roast above and the temperature follows.',
    grindNote: 'Fine. Finer than for a V60, so the short brew still extracts well.',
    prep: [
      'Put a paper filter in the cap and lock it on.',
      'Stand the AeroPress on a large mug and add the coffee.',
      'Keep {A} of hot water ready for topping up.'
    ],
    steps: [
      { at: 0, end: 10, type: 'pour', to: 1, text: 'Pour {W} of water.' },
      { at: 10, end: 20, type: 'stir', text: 'Stir about five times so all the coffee is wet.' },
      { at: 20, end: 25, type: 'seal', text: 'Set the plunger in to stop the dripping.' },
      { at: 25, end: 75, type: 'wait', text: 'Leave it to steep.' },
      { at: 75, end: 105, type: 'press', text: 'Press firmly but slowly.' }
    ],
    finish: 'Done. Top up with {A} hot water to taste.'
  },
  apcold: {
    method: 'aeropress',
    gk: 'fineap',
    grind: 'Fine',
    desc: 'Cold water and a one-minute stir',
    short: 'Cold press',
    cold: true,
    title: 'AeroPress cold press',
    by: 'Cold water and a long stir instead of heat',
    dose: 18,
    water: 100,
    add: { k: 'Cold water or ice', f: 1 },
    tempNote: 'Cold or room-temperature water. No kettle needed.',
    grindNote: 'Fine, like table salt. Cold water extracts slowly.',
    prep: ['Put a paper filter in the cap and lock it on.', 'Stand the AeroPress on a glass and add the coffee.'],
    steps: [
      { at: 0, end: 10, type: 'pour', to: 1, text: 'Pour {W} of cold water.' },
      { at: 10, end: 70, type: 'stir', text: 'Stir briskly for a full minute.' },
      { at: 70, end: 75, type: 'seal', text: 'Set the plunger in to stop the dripping.' },
      { at: 75, end: 120, type: 'wait', text: 'Let it settle.' },
      { at: 120, end: 150, type: 'press', text: 'Press slowly into the glass.' }
    ],
    finish: 'Done. Add {A} of cold water or ice, to taste.'
  },
  fpcold: {
    method: 'frenchpress',
    gk: 'coldbrew',
    grind: 'Coarse',
    desc: 'Overnight in the fridge, mixed 1:1',
    short: 'Cold brew',
    cold: true,
    title: 'French press cold brew',
    by: 'Steep overnight in the fridge, dilute to drink',
    dose: 60,
    water: 500,
    add: { k: 'Dilute with', f: 1 },
    tempNote: 'Cold water, straight from the tap.',
    grindNote: 'Coarse, like breadcrumbs.',
    prep: ['Put the coffee in the empty press.'],
    steps: [
      { at: 0, end: 20, type: 'pour', to: 1, text: 'Pour in all {W} of cold water.' },
      { at: 20, end: 45, type: 'stir', text: 'Stir until there are no dry clumps.' },
      { at: 45, end: 60, type: 'wait', text: 'Lid on, plunger up, into the fridge.' },
      { at: 60, end: 75, type: 'press', text: 'After 12 to 16 hours, lower the mesh.' },
      { at: 75, end: 100, type: 'serve', text: 'Pour it all off the grounds into a bottle or jug.' }
    ],
    finish: 'Mix 1:1 with {A} of water or milk.'
  },
  chemex: {
    method: 'chemex',
    desc: 'Bright and clean, for two',
    short: 'Standard',
    title: 'Standard Chemex',
    by: 'Inspired by James Hoffmann’s Chemex technique',
    dose: 30,
    water: 500,
    tempNote: 'Just off the boil for light roasts. Set your roast above and the temperature follows.',
    grindNote: 'Medium-coarse. The thick paper slows the flow, so go coarser than for a V60.',
    prep: [
      'Open the thick filter with three layers on the spout side.',
      'Rinse it well with hot water, then pour that water out through the spout.',
      'Add the coffee, shake it level and make a small well in the middle.'
    ],
    steps: [
      { at: 0, end: 15, type: 'pour', to: 'bloom', text: 'Bloom: pour {B} to wet all the coffee.' },
      { at: 15, end: 20, type: 'swirl', text: 'Swirl the Chemex so nothing stays dry.' },
      { at: 20, end: 45, type: 'wait', text: 'Let it bloom.' },
      { at: 45, end: 90, type: 'pour', to: 0.6, text: 'Pour steadily up to {P60} in total.' },
      { at: 90, end: 135, type: 'pour', to: 1, text: 'Pour a little more gently up to {W}.' },
      { at: 135, end: 140, type: 'swirl', text: 'One gentle swirl to flatten the bed.' },
      { at: 140, end: 270, type: 'drain', text: 'Let it drain. Aim to finish around 4:00 to 4:30.' }
    ],
    finish: 'Done. Remove the filter, swirl and pour.'
  },
  kalita: {
    method: 'kalita',
    desc: 'Three gentle pours, very forgiving',
    short: 'Standard',
    title: 'Standard Kalita Wave',
    by: 'Our take on the classic pulse pour',
    dose: 15,
    water: 250,
    tempNote: 'Just off the boil for light roasts. Set your roast above and the temperature follows.',
    grindNote: 'Medium-fine, about the same as for a V60.',
    prep: [
      'Rinse the wave filter with hot water without flattening its folds, then tip the water away.',
      'Add the coffee and shake it level.'
    ],
    steps: [
      { at: 0, end: 10, type: 'pour', to: 'bloom', text: 'Bloom: pour {B} to wet all the coffee.' },
      { at: 10, end: 40, type: 'wait', text: 'Let it bloom.' },
      { at: 40, end: 55, type: 'pour', to: 0.4, text: 'Pour slow circles up to {P40}.' },
      { at: 55, end: 70, type: 'wait', text: 'Pause and let it drop a little.' },
      { at: 70, end: 85, type: 'pour', to: 0.7, text: 'Pour again up to {P70}.' },
      { at: 85, end: 100, type: 'wait', text: 'Pause again.' },
      { at: 100, end: 115, type: 'pour', to: 1, text: 'Last pour up to {W}.' },
      { at: 115, end: 120, type: 'swirl', text: 'One gentle swirl.' },
      { at: 120, end: 200, type: 'drain', text: 'Let it drain. Aim to finish around 3:00 to 3:20.' }
    ],
    finish: 'Done. A flat bed means an even brew.'
  },
  moka: {
    method: 'moka',
    desc: 'Strong stovetop coffee, done gently',
    short: 'Standard',
    title: 'Standard moka pot',
    by: 'Inspired by James Hoffmann’s moka pot tips',
    dose: 15,
    water: 150,
    tempText: 'just boiled, in the base',
    tempNote: 'Start with just-boiled water in the base, so the coffee does not cook while the pot heats up.',
    grindNote: 'Fine, but a little coarser than for espresso.',
    prep: [
      'Fill the base with {W} of just-boiled water, up to just under the valve.',
      'Fill the basket with the coffee and level it. Do not press it down.',
      'Screw the top on using a tea towel, as the base is hot.'
    ],
    steps: [
      { at: 0, end: 60, type: 'heat', text: 'Put it on a medium-low heat with the lid open.' },
      { at: 60, end: 120, type: 'brew', text: 'Keep the flow slow, like runny honey.' },
      { at: 120, end: 130, type: 'cool', text: 'Sputtering? Cool the base under a cold tap.' },
      { at: 130, end: 140, type: 'serve', text: 'Stir the coffee in the pot, then pour.' }
    ],
    finish: 'Done. Too strong? Add a splash of hot water.'
  },
  /* Methods under More (Erwin, 31 Dec 2026). Sources: switch = Hario's own recipe, quoted on kurasu.kyoto/blogs/kurasu-journal/switch; switchhy = honestcoffeeguide.com and outpostcoffee.com (pour times); clever and cezve = europeancoffeetrip.com;
    cone = our own, inside the times of revelatorcoffee.com; origami = stumptowncoffee.com; orea = the brew guide on slowpoursupply.co; siphon = bluebottlecoffee.com; oxo = OXO's own how-to page.
    shut = seconds in which nothing can run into the cup (valve closed, or still steeping). fixT = the recipe sets the temperature, not the roast. ezw = the water line in the beginner's guide */
  switch: {
    method: 'switch',
    shut: [0, 120],
    desc: 'Steep 2 minutes, then open. Start here.',
    short: 'Standard',
    title: 'Standard Hario Switch',
    by: 'Hario’s own recipe',
    dose: 20,
    water: 240,
    tempNote: 'Just off the boil for light roasts. Set your roast above and the temperature follows.',
    grindNote: 'Medium-fine, about the same as for a V60.',
    prep: [
      'Put the paper filter in and open the switch. Rinse with hot water and tip that water away.',
      'Close the switch, add the coffee and shake it level.'
    ],
    steps: [
      { at: 0, end: 20, type: 'pour', to: 1, text: 'Pour in all {W}, wetting all the coffee.' },
      { at: 20, end: 120, type: 'wait', text: 'Leave it to steep, with the switch closed.' },
      { at: 120, end: 125, type: 'open', text: 'Open the switch.' },
      { at: 125, end: 190, type: 'drain', text: 'Let it all run through.' }
    ],
    finish: 'Done. Take the cone off, swirl and pour.'
  },
  switchhy: {
    method: 'switch',
    shut: [75, 105],
    fixT: 1,
    desc: 'First a pour-over, then a cooler steep',
    short: 'Hybrid',
    title: 'Hybrid Hario Switch',
    by: 'Inspired by Tetsu Kasuya’s hybrid method',
    dose: 20,
    water: 280,
    tempText: '93 °C, then 70 °C',
    tempNote: 'Start at 93 °C. For the last pour the water is 70 °C, which keeps the cup soft and sweet.',
    grindNote: 'Medium-fine, a little finer than for a V60.',
    prep: [
      'Put the paper filter in and open the switch. Rinse with hot water and tip that water away.',
      'Leave the switch open. Add the coffee and shake it level.',
      'Heat the water to 93 °C, and keep some cold water next to you.'
    ],
    steps: [
      {
        at: 0,
        end: 15,
        type: 'pour',
        to: 60 / 280,
        text: 'With the switch open, pour {P21.43} to wet all the coffee.'
      },
      { at: 15, end: 30, type: 'wait', text: 'Let it run through.' },
      { at: 30, end: 45, type: 'pour', to: 120 / 280, text: 'Pour up to {P42.86}.' },
      { at: 45, end: 75, type: 'wait', text: 'Add cold water to your kettle until it’s at 70 °C.' },
      { at: 75, end: 80, type: 'close', text: 'Close the switch.' },
      { at: 80, end: 95, type: 'pour', to: 1, text: 'Pour the cooler water, up to {W}.' },
      { at: 95, end: 105, type: 'wait', text: 'Let it steep.' },
      { at: 105, end: 110, type: 'open', text: 'Open the switch.' },
      { at: 110, end: 180, type: 'drain', text: 'Let it drain. Aim to finish around 3:00.' }
    ],
    finish: 'Done. Too strong? Add a little hot water.'
  },
  clever: {
    method: 'clever',
    shut: [0, 375],
    desc: 'Steep, then set it on your cup',
    short: 'Standard',
    title: 'Standard Clever Dripper',
    by: 'After European Coffee Trip',
    dose: 20,
    water: 300,
    tempNote: 'Just off the boil for light roasts. Set your roast above and the temperature follows.',
    grindNote: 'Coarse, like for a French press. Runs too slowly? Go coarser.',
    prep: [
      'Fold the paper filter along its seams and put it in.',
      'Rinse it with hot water, then set the Clever on a cup to let that water out. Empty the cup.',
      'Set the Clever on your scale, add the coffee and shake it level.'
    ],
    steps: [
      { at: 0, end: 20, type: 'pour', to: 1, text: 'Pour in all {W}, wetting all the coffee.' },
      { at: 20, end: 120, type: 'wait', text: 'Put the lid on and let it steep.' },
      { at: 120, end: 130, type: 'stir', text: 'Take the lid off and stir gently.' },
      { at: 130, end: 370, type: 'wait', text: 'Put the lid back on and wait.' },
      { at: 370, end: 375, type: 'open', text: 'Set it on your cup or jug. It opens by itself.' },
      { at: 375, end: 435, type: 'drain', text: 'Let it all run through.' }
    ],
    finish: 'Done. Lift it off the cup and it closes again.'
  },
  cone: {
    method: 'cone',
    desc: 'The classic cone, with Melitta-style paper',
    short: 'Standard',
    title: 'Standard filter cone',
    by: 'Our take on the classic hand pour',
    dose: 15,
    water: 250,
    tempNote: 'Just off the boil for light roasts. Set your roast above and the temperature follows.',
    grindNote: 'Medium-fine, about the same as for a V60.',
    prep: [
      'Fold the paper filter along its seams, so it sits well in the cone.',
      'Rinse it with hot water, then tip that water away.',
      'Add the coffee and shake it level.'
    ],
    steps: [
      { at: 0, end: 10, type: 'pour', to: 'bloom', text: 'Bloom: pour {B} to wet all the coffee.' },
      { at: 10, end: 40, type: 'wait', text: 'Let it bloom.' },
      { at: 40, end: 70, type: 'pour', to: 0.6, text: 'Pour slow circles up to {P60}.' },
      { at: 70, end: 90, type: 'wait', text: 'Pause and let it drop a little.' },
      { at: 90, end: 115, type: 'pour', to: 1, text: 'Pour gently up to {W}. Stay off the paper.' },
      { at: 115, end: 210, type: 'drain', text: 'Let it drain. Aim to finish around 3:30.' }
    ],
    finish: 'Done. Remove the filter, swirl and pour.'
  },
  origami: {
    method: 'origami',
    desc: 'Fast and clean, for a big mug',
    short: 'Standard',
    title: 'Standard Origami',
    by: 'After Stumptown’s Origami guide',
    dose: 21,
    water: 340,
    tempNote: 'Just off the boil for light roasts. Set your roast above and the temperature follows.',
    grindNote: 'Medium-fine, about the same as for a V60.',
    prep: [
      'Set the Origami in its holder and put a paper filter in. Cone and wavy filters both fit.',
      'Rinse it with hot water, then tip that water away.',
      'Add the coffee and shake it level.'
    ],
    steps: [
      { at: 0, end: 10, type: 'pour', to: 50 / 340, text: 'Bloom: pour {P14.71} to wet all the coffee.' },
      { at: 10, end: 20, type: 'stir', text: 'Stir gently, so nothing stays dry.' },
      { at: 20, end: 45, type: 'wait', text: 'Let it bloom.' },
      { at: 45, end: 60, type: 'pour', to: 200 / 340, text: 'Pour a spiral up to {P58.82}.' },
      { at: 60, end: 90, type: 'wait', text: 'Let it drop a little.' },
      { at: 90, end: 105, type: 'pour', to: 280 / 340, text: 'Pour up to {P82.35}.' },
      { at: 105, end: 120, type: 'wait', text: 'Pause again.' },
      { at: 120, end: 135, type: 'pour', to: 1, text: 'Last pour up to {W}.' },
      { at: 135, end: 190, type: 'drain', text: 'Let it drain. Aim to finish around 3:00 to 3:15.' }
    ],
    finish: 'Done. Remove the filter, swirl and pour.'
  },
  orea: {
    method: 'orea',
    desc: 'Three calm pours on a flat bottom',
    short: 'Standard',
    title: 'Standard Orea',
    by: 'After the Orea brew guide',
    dose: 12,
    water: 200,
    tempNote: 'Just off the boil for light roasts. Set your roast above and the temperature follows.',
    grindNote: 'Medium-fine, about the same as for a V60.',
    prep: [
      'Put in the paper that fits your Orea: wavy or flat.',
      'Rinse it with hot water, then tip that water away.',
      'Add the coffee and shake it level.'
    ],
    steps: [
      { at: 0, end: 35, type: 'pour', to: 0.3, text: 'Slowly pour {P30}, in small circles from the middle.' },
      { at: 35, end: 55, type: 'wait', text: 'Let it bloom.' },
      { at: 55, end: 75, type: 'pour', to: 0.7, text: 'Pour small circles up to {P70}.' },
      { at: 75, end: 105, type: 'wait', text: 'Let it drop a little.' },
      { at: 105, end: 120, type: 'pour', to: 1, text: 'Last pour up to {W}.' },
      { at: 120, end: 155, type: 'drain', text: 'Let it drain. Aim to finish around 2:35.' }
    ],
    finish: 'Done. Remove the filter, swirl and pour.'
  },
  siphon: {
    method: 'siphon',
    shut: [0, 90],
    desc: 'Coffee with a show, clean and aromatic',
    short: 'Standard',
    title: 'Standard siphon',
    by: 'After Blue Bottle’s siphon guide',
    dose: 20,
    water: 300,
    tempText: '85 to 90 °C',
    ezw: 'Hot from the kettle, into the lower bowl',
    tempNote: '85 to 90 °C in the upper bowl. Turn the heat low once the water has gone up.',
    grindNote: 'Medium, a little finer than for a filter machine.',
    prep: [
      'Soak the filter in warm water for 5 minutes, then hook it into the upper bowl.',
      'Fill the lower bowl with {W} of hot water and dry the outside.',
      'Set the upper bowl on top and light the burner.',
      'Wait until the water has gone up, then turn the heat low.'
    ],
    steps: [
      { at: 0, end: 10, type: 'stir', to: 1, text: 'Add the coffee and gently push it under the water.' },
      { at: 10, end: 80, type: 'wait', text: 'Let it steep.' },
      { at: 80, end: 90, type: 'stir', text: 'Take the heat away and stir ten times.' },
      { at: 90, end: 150, type: 'drain', text: 'Wait until the coffee has run back down.' }
    ],
    finish: 'Done. The glass is very hot: only hold the handle.'
  },
  oxo: {
    method: 'oxo',
    shut: [0, 120],
    desc: 'A strong concentrate in under 3 minutes',
    short: 'Standard',
    title: 'Standard OXO Rapid Brewer',
    by: 'After OXO’s own guide',
    dose: 20,
    water: 160,
    tempNote: 'Hot water, up to boiling. Set your roast above and the temperature follows.',
    grindNote: 'Fine: coarser than for espresso, finer than for a pour-over.',
    prep: [
      'Put the coffee in the basket and press it down firmly and evenly.',
      'Screw the basket under the water chamber and set both on the jug.'
    ],
    steps: [
      { at: 0, end: 15, type: 'pour', to: 1, text: 'Pour {W} of hot water into the chamber.' },
      { at: 15, end: 25, type: 'seal', text: 'Screw the pump on top.' },
      { at: 25, end: 120, type: 'wait', text: 'Leave it to steep.' },
      { at: 120, end: 150, type: 'press', text: 'Unlock the pump and press it 4 to 5 times, until it stops dripping.' }
    ],
    finish: 'Done. It’s strong: add two to three times as much hot water or milk.'
  },
  cezve: {
    method: 'cezve',
    shut: [0, 160],
    desc: 'Turkish coffee, without a filter',
    short: 'Standard',
    title: 'Standard cezve coffee',
    by: 'After European Coffee Trip',
    dose: 7,
    water: 70,
    tempText: '60 °C to start',
    ezw: 'Warm, about 60 °C',
    gnote: 'Finer than for espresso, almost powder. Not every grinder can do this',
    tempNote: 'Start with water of 60 °C. It heats up further on the stove.',
    grindNote: 'Very fine, finer than for espresso.',
    prep: ['Heat the water to about 60 °C.', 'Put the coffee in the cezve.'],
    steps: [
      { at: 0, end: 10, type: 'pour', to: 1, text: 'Slowly pour {W} of water over the coffee.' },
      { at: 10, end: 25, type: 'stir', text: 'Stir well, until there are no lumps.' },
      { at: 25, end: 150, type: 'heat', text: 'Put it on the heat, and don’t stir any more.' },
      { at: 150, end: 160, type: 'cool', text: 'Foam almost at the rim? Take it off, before it boils.' },
      { at: 160, end: 170, type: 'serve', text: 'Slowly pour it into a small cup.' },
      { at: 170, end: 260, type: 'wait', text: 'Let the grounds sink to the bottom.' }
    ],
    finish: 'Done. Leave the last sip: that’s where the grounds are.'
  },
  phin: {
    method: 'phin',
    rev: 2,
    desc: 'Strong and bold, drop by drop',
    short: 'Black',
    title: 'Black phin coffee (cà phê đen)',
    by: 'After Sử Quán Roastery, Hanoi',
    dose: 20,
    water: 120,
    tempNote: '90 to 96 °C, just off the boil. For very dark robusta, stay at the low end.',
    grindNote: 'Medium-fine: too fine and the phin stalls.',
    prep: ['Warm the phin and your cup with hot water.', 'Add the coffee to the phin and shake it level.'],
    steps: [
      { at: 0, end: 10, type: 'pour', to: 0.15, text: 'Bloom: pour {P15} of water over the coffee.' },
      { at: 10, end: 40, type: 'wait', text: 'Cover with the lid and let it bloom.' },
      { at: 40, end: 50, type: 'tamp', text: 'Lift the lid and gently press the plate.' },
      { at: 50, end: 60, type: 'pour', to: 0.5, text: 'First stage: pour up to {P50}.' },
      { at: 60, end: 120, type: 'drip', text: 'Let it drip.' },
      { at: 120, end: 130, type: 'pour', to: 1, text: 'Pour up to {W} and put the lid on.' },
      { at: 130, end: 330, type: 'drip', text: 'Let it drip: drops, not a stream.' }
    ],
    finish: 'Done. Enjoy black, or on ice (cà phê đá).'
  },
  phinshot: {
    method: 'phin',
    rev: 2,
    desc: 'Small and strong: the base for brown, egg, coconut and salt coffee',
    short: 'Phin shot',
    title: 'Phin shot',
    by: 'After Sử Quán Roastery, Hanoi',
    dose: 10,
    water: 40,
    tempNote: '90 to 96 °C, just off the boil. For very dark robusta, stay at the low end.',
    grindNote: 'Medium-fine: too fine and the phin stalls.',
    prep: ['Warm the phin and your cup with hot water.', 'Add the coffee to the phin and shake it level.'],
    steps: [
      { at: 0, end: 8, type: 'pour', to: 0.25, text: 'Bloom: pour {P25} of water over the coffee.' },
      { at: 8, end: 30, type: 'wait', text: 'Cover with the lid and let it bloom.' },
      { at: 30, end: 40, type: 'tamp', text: 'Lift the lid and gently press the plate.' },
      { at: 40, end: 50, type: 'pour', to: 1, text: 'Pour the rest, up to {W}, and put the lid on.' },
      { at: 50, end: 200, type: 'drip', text: 'Let it drip through. You get a small, strong shot.' }
    ],
    finish: 'Done: a small, strong shot for your drink.'
  },
  phinsua: {
    method: 'phin',
    rev: 2,
    base: 'phinshot',
    desc: 'Iced, shaken with condensed milk',
    short: 'Milk',
    title: 'Milk coffee (cà phê sữa đá)',
    by: 'After Sử Quán Roastery, Hanoi',
    dose: 10,
    water: 40,
    add: { k: 'Ice', f: 2.5 },
    extras: [{ k: 'Condensed milk', q: 15, u: 'ml' }],
    tempNote: '90 to 96 °C, just off the boil. For very dark robusta, stay at the low end.',
    grindNote: 'Medium-fine: too fine and the phin stalls.',
    prep: ['Warm the phin and your cup with hot water.', 'Add the coffee to the phin and shake it level.'],
    steps: [
      { at: 0, end: 8, type: 'pour', to: 0.25, text: 'Bloom: pour {P25} of water over the coffee.' },
      { at: 8, end: 30, type: 'wait', text: 'Cover with the lid and let it bloom.' },
      { at: 30, end: 40, type: 'tamp', text: 'Lift the lid and gently press the plate.' },
      { at: 40, end: 50, type: 'pour', to: 1, text: 'Pour the rest, up to {W}, and put the lid on.' },
      { at: 50, end: 200, type: 'drip', text: 'Let it drip through: about 20 ml.' }
    ],
    mix: [
      { t: 'Shake', x: 'Shake half the coffee with {E0} of condensed milk until creamy.' },
      {
        t: 'Assemble',
        x: 'Fill a glass with {A} of ice, pour in the milky coffee, then gently add the rest of the coffee on top.'
      },
      { t: 'Serve', x: 'Stir before drinking if you like. Vietnamese people take up to an hour over one glass.' }
    ],
    finish: 'The shot is ready. Go to Prepare.'
  },
  phinegg: {
    method: 'phin',
    rev: 2,
    base: 'phinshot',
    desc: 'Hanoi’s whipped egg and coffee dessert',
    short: 'Egg',
    title: 'Egg coffee (cà phê trứng)',
    by: 'After Sử Quán Roastery, Hanoi',
    dose: 10,
    water: 40,
    extras: [
      { k: 'Egg yolk', q: 1, n: 1 },
      { k: 'Condensed milk', q: 0.5, u: 'tsp' },
      { k: 'Honey', q: 0.5, u: 'tsp' }
    ],
    tex: 'foam',
    tempNote: '90 to 96 °C, just off the boil. For very dark robusta, stay at the low end.',
    grindNote: 'Medium-fine: too fine and the phin stalls.',
    prep: ['Warm the phin and your cup with hot water.', 'Add the coffee to the phin and shake it level.'],
    steps: [
      { at: 0, end: 8, type: 'pour', to: 0.25, text: 'Bloom: pour {P25} of water over the coffee.' },
      { at: 8, end: 30, type: 'wait', text: 'Cover with the lid and let it bloom.' },
      { at: 30, end: 40, type: 'tamp', text: 'Lift the lid and gently press the plate.' },
      { at: 40, end: 50, type: 'pour', to: 1, text: 'Pour the rest, up to {W}, and put the lid on.' },
      { at: 50, end: 200, type: 'drip', text: 'Let it drip through: about 20 ml.' }
    ],
    mix: [
      {
        t: 'Make the egg foam',
        x: 'Put {E0}, {E1} of condensed milk, {E2} of honey and a pinch of salt in a bowl. Whip with a mixer until light, foamy and pale.'
      },
      {
        t: 'Serve',
        x: 'Pour the hot coffee into a small cup and carefully spoon the foam on top. Dust with a little cocoa or cinnamon if you like.'
      }
    ],
    finish: 'The shot is ready. Go to Prepare.'
  },
  phincoco: {
    method: 'phin',
    rev: 2,
    base: 'phinshot',
    desc: 'Blended coconut with strong coffee on top',
    short: 'Coconut',
    title: 'Coconut coffee (cà phê cốt dừa)',
    by: 'After Sử Quán Roastery, Hanoi',
    dose: 12,
    water: 50,
    add: { k: 'Crushed ice', f: 2 },
    extras: [
      { k: 'Coconut milk', q: 50, u: 'ml' },
      { k: 'Condensed milk', q: 50, u: 'ml' }
    ],
    tex: 'coconut',
    tempNote: '90 to 96 °C, just off the boil. For very dark robusta, stay at the low end.',
    grindNote: 'Medium-fine: too fine and the phin stalls.',
    prep: ['Warm the phin and your cup with hot water.', 'Add the coffee to the phin and shake it level.'],
    steps: [
      { at: 0, end: 8, type: 'pour', to: 0.25, text: 'Bloom: pour {P25} of water over the coffee.' },
      { at: 8, end: 30, type: 'wait', text: 'Cover with the lid and let it bloom.' },
      { at: 30, end: 40, type: 'tamp', text: 'Lift the lid and gently press the plate.' },
      { at: 40, end: 50, type: 'pour', to: 1, text: 'Pour the rest, up to {W}, and put the lid on.' },
      { at: 50, end: 200, type: 'drip', text: 'Let it drip through: about 25 ml.' }
    ],
    mix: [
      {
        t: 'Blend the coconut',
        x: 'Blend {E0} of coconut milk, {E1} of condensed milk and {A} of crushed ice until creamy and foamy.'
      },
      { t: 'Assemble', x: 'Pour the coconut mix into a glass, then gently pour the coffee on top.' },
      { t: 'Garnish', x: 'Sprinkle dried coconut chips on top.' }
    ],
    finish: 'The shot is ready. Go to Prepare.'
  },
  phinsalt: {
    method: 'phin',
    rev: 2,
    base: 'phinshot',
    desc: 'Sweet coffee under salty whipped cream',
    short: 'Salt',
    title: 'Salt coffee (cà phê muối)',
    by: 'In the style of Huế’s salt coffee',
    dose: 12,
    water: 50,
    add: { k: 'Ice', f: 1.6 },
    extras: [
      { k: 'Condensed milk', q: 20, u: 'ml' },
      { k: 'Cream', q: 40, u: 'ml' }
    ],
    tex: 'cream',
    tempNote: '90 to 96 °C, just off the boil. For very dark robusta, stay at the low end.',
    grindNote: 'Medium-fine: too fine and the phin stalls.',
    prep: ['Warm the phin and your cup with hot water.', 'Add the coffee to the phin and shake it level.'],
    steps: [
      { at: 0, end: 8, type: 'pour', to: 0.25, text: 'Bloom: pour {P25} of water over the coffee.' },
      { at: 8, end: 30, type: 'wait', text: 'Cover with the lid and let it bloom.' },
      { at: 30, end: 40, type: 'tamp', text: 'Lift the lid and gently press the plate.' },
      { at: 40, end: 50, type: 'pour', to: 1, text: 'Pour the rest, up to {W}, and put the lid on.' },
      { at: 50, end: 200, type: 'drip', text: 'Let it drip through: about 25 ml.' }
    ],
    mix: [
      {
        t: 'Whip the salted cream',
        x: 'Whip {E1} of cream with a pinch of salt until just thick, like melted ice cream.'
      },
      { t: 'Assemble', x: 'Stir the coffee into {E0} of condensed milk and add {A} of ice.' },
      { t: 'Top', x: 'Spoon the salted cream on top. Don’t stir: sip through the cream.' }
    ],
    finish: 'The shot is ready. Go to Prepare.'
  },
  espresso: {
    method: 'espresso',
    short: 'Double',
    desc: '18 g in, 36 g out, 25 to 30 s. Start here.',
    title: 'Double espresso',
    by: 'The 1:2 starting point most baristas use',
    dose: 18,
    water: 36,
    tmin: 25,
    tmax: 30,
    grind: 'Fine',
    prep: [
      'Let the machine heat up fully: about 20 minutes for most home machines.',
      'Grind {D} into the basket.',
      'Break up any clumps and level the bed.',
      'Tamp flat and firm. No need to push hard.',
      'Lock in, put your cup on the scale and tare it to 0.'
    ],
    note: 'Change one thing at a time, then pull another shot. Taste matters more than the clock.'
  },
  ristretto: {
    method: 'espresso',
    short: 'Ristretto',
    desc: 'Shorter and sweeter, more syrupy.',
    title: 'Ristretto',
    by: 'A short 1:1.5 shot',
    dose: 18,
    water: 27,
    tmin: 20,
    tmax: 25,
    grind: 'Fine',
    prep: [
      'Let the machine heat up fully.',
      'Grind {D} into the basket, a little finer than for a double.',
      'Break up any clumps and level the bed.',
      'Tamp flat and firm.',
      'Lock in, put your cup on the scale and tare it to 0.'
    ],
    note: 'A ristretto stops early, so it is thicker and sweeter, with less bitterness.'
  },
  lungo: {
    method: 'espresso',
    short: 'Lungo',
    desc: 'Longer and lighter, more clarity.',
    title: 'Lungo',
    by: 'A long 1:3 shot',
    dose: 18,
    water: 54,
    tmin: 30,
    tmax: 40,
    grind: 'Fine',
    prep: [
      'Let the machine heat up fully.',
      'Grind {D} into the basket, a little coarser than for a double.',
      'Break up any clumps and level the bed.',
      'Tamp flat and firm.',
      'Lock in, put your cup on the scale and tare it to 0.'
    ],
    note: 'A lungo runs longer and lighter. Lighter roasts often shine this way.'
  }
};
const extraAmt = (rc, i, water, f = 1) => {
  const e = (rc.extras || [])[i];
  if (!e) return '';
  const v = ((e.q * water) / rc.water) * f;
  if (e.n) {
    const n = Math.max(1, Math.round(v));
    return n + ' ' + e.k.toLowerCase() + (n > 1 ? 's' : '');
  }
  if (e.u === 'tsp') {
    const h = Math.max(0.25, Math.round(v * 4) / 4),
      w = Math.floor(h),
      r = h - w;
    return (w ? w : '') + (r === 0.25 ? '¼' : r === 0.5 ? '½' : r === 0.75 ? '¾' : '') + ' tsp';
  }
  return Math.max(5, Math.round(v / 5) * 5) + ' ' + e.u;
};
