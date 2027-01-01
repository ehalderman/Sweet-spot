// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Espresso machines and what we know of each

/* Erwin 22 Dec: "Your espresso machine" is one search field over a list of popular machines (pump, dual boiler, lever, bean-to-cup).
   Machines with a grinder say "(built-in grinder)"; picking one adds that grinder. Full details per machine (grinder, temperature, shot volume)
   and their sources are in data/espresso-machines.json; what the espresso screens use is in MACHX below. [name, built-in grinder, type, also known as] */
const MACHDB = [
  ['Sage Barista Express', 1, 'pump', 'Breville Barista Express (BES870)'],
  ['Sage Barista Express Impress', 1, 'pump', 'Breville Barista Express Impress'],
  ['Sage Barista Pro', 1, 'pump', 'Breville Barista Pro'],
  ['Sage Barista Touch', 1, 'pump', 'Breville Barista Touch'],
  ['Sage Barista Touch Impress', 1, 'pump', 'Breville Barista Touch Impress'],
  ['Sage Oracle Touch', 1, 'dual', 'Breville Oracle Touch'],
  ['Sage Oracle Jet', 1, 'pump', 'Breville Oracle Jet'],
  ['De’Longhi La Specialista Arte', 1, 'pump', 'EC9155'],
  ['De’Longhi La Specialista Arte Evo', 1, 'pump', 'EC9255'],
  ['De’Longhi La Specialista Prestigio', 1, 'pump', 'EC9355'],
  ['De’Longhi La Specialista Maestro', 1, 'pump', 'EC9665'],
  ['De’Longhi La Specialista Opera', 1, 'pump', 'EC9555'],
  ['De’Longhi La Specialista Touch', 1, 'pump', 'EC9455'],
  ['Fellow Espresso Series 1', 0, 'pump', ''],
  ['Ninja Luxe Café', 1, 'pump', 'Ninja Luxe Café ES601'],
  ['Smeg EGF03', 1, 'pump', 'Smeg Espresso Machine with grinder'],
  ['Gaggia Magenta / Cadorna', 1, 'super', ''],
  ['De’Longhi Magnifica S / Evo', 1, 'super', 'ECAM 22 / ECAM 290'],
  ['Philips 3200 / 5400 LatteGo', 1, 'super', ''],
  ['Philips 2200 / 3300 LatteGo', 1, 'super', 'EP22 / EP33'],
  ['Philips 4400 / 5500 LatteGo', 1, 'super', 'EP44 / EP55'],
  ['De’Longhi Rivelia', 1, 'super', 'EXAM440'],
  ['De’Longhi Eletta Explore', 1, 'super', 'ECAM450'],
  ['Melitta Barista T / TS Smart', 1, 'super', ''],
  ['KitchenAid KF6 / KF7 / KF8', 1, 'super', 'KES8556 / KES8557 / KES8558'],
  ['Philips Baristina', 1, 'super', 'BAR300'],
  ['nunc.', 2, 'pump', 'nunc. espresso machine'],
  ['Jura E8', 1, 'super', ''],
  ['Siemens EQ.6 / EQ.700', 1, 'super', ''],
  ['Siemens EQ900', 1, 'super', 'TQ903 / TQ905 / TQ907'],
  ['Sage Bambino', 0, 'pump', 'Breville Bambino'],
  ['Sage Bambino Plus', 0, 'pump', 'Breville Bambino Plus'],
  ['Sage Dual Boiler', 0, 'dual', 'Breville Dual Boiler BES920'],
  ['De’Longhi Dedica EC685 / EC885', 0, 'pump', 'Dedica Style / Dedica Arte'],
  ['De’Longhi Stilosa', 0, 'pump', ''],
  ['Gaggia Classic Evo Pro', 0, 'pump', 'Gaggia Classic'],
  ['Rancilio Silvia', 0, 'pump', ''],
  ['Rancilio Silvia Pro X', 0, 'dual', ''],
  ['Lelit Bianca', 0, 'dual', 'PL162T'],
  ['Lelit Mara X', 0, 'dual', 'PL62X'],
  ['Lelit Elizabeth', 0, 'dual', 'PL92T'],
  ['Profitec Go', 0, 'pump', ''],
  ['Profitec Pro 300', 0, 'dual', ''],
  ['Profitec Pro 600 / Pro 700', 0, 'dual', ''],
  ['ECM Synchronika', 0, 'dual', ''],
  ['ECM Mechanika V Slim', 0, 'dual', ''],
  ['Rocket Appartamento', 0, 'dual', ''],
  ['Rocket Mozzafiato / Giotto Timer Evoluzione', 0, 'dual', ''],
  ['La Marzocco Linea Micra', 0, 'dual', ''],
  ['La Marzocco Linea Mini', 0, 'dual', ''],
  ['La Marzocco GS3', 0, 'dual', ''],
  ['Decent DE1', 0, 'pump', ''],
  ['Ascaso Steel Duo PID', 0, 'pump', ''],
  ['Ascaso Dream PID', 0, 'pump', ''],
  ['Ascaso Baby T Plus', 0, 'dual', ''],
  ['Meticulous Meticulous', 0, 'pump', ''],
  ['Flair 58', 0, 'lever', 'Flair 58 / 58+ / 58X'],
  ['Flair Pro 3', 0, 'lever', ''],
  ['Flair Neo Flex', 0, 'lever', ''],
  ['Flair Signature', 0, 'lever', ''],
  ['Cafelat Robot', 0, 'lever', ''],
  ['La Pavoni Europiccola', 0, 'lever', ''],
  ['ROK Espresso GC', 0, 'lever', ''],
  ['Wacaco Picopresso', 0, 'lever', ''],
  /* cafe brands with one group (Erwin, 25 Dec): also used at home. Without an entry in MACHX they get the general advice */
  ['La Marzocco Linea Classic S (1 group)', 0, 'dual', 'Linea Classic S AV / EE'],
  ['La Marzocco Strada X (1 group)', 0, 'dual', 'Strada X1'],
  ['La Marzocco Leva X', 0, 'lever', ''],
  ['Slayer Espresso Single Group', 0, 'dual', 'Slayer Single Group'],
  ['Slayer Steam Single', 0, 'dual', ''],
  ['Synesso ES.1', 0, 'dual', 'Synesso ES1'],
  ['Synesso MVP Hydra (1 group)', 0, 'dual', 'MVP Hydra'],
  ['Victoria Arduino Eagle One Prima', 0, 'dual', 'E1 Prima'],
  ['Nuova Simonelli Appia Life (1 group)', 0, 'dual', 'Appia Life Compact'],
  ['Nuova Simonelli Oscar II', 0, 'dual', ''],
  ['Nuova Simonelli Musica', 0, 'dual', ''],
  ['Sanremo YOU', 0, 'dual', ''],
  ['Sanremo Cube', 0, 'dual', ''],
  ['Sanremo D8 One', 0, 'dual', ''],
  ['Sanremo Zoe (1 group)', 0, 'dual', ''],
  ['Rancilio Classe 5 (1 group)', 0, 'dual', 'Classe 5 S / USB / Crono'],
  ['Rocket Boxer (1 group)', 0, 'dual', 'Boxer Timer / Boxer Tank'],
  ['Dalla Corte Mina', 0, 'dual', ''],
  ['Dalla Corte Studio', 0, 'dual', ''],
  ['Kees van der Westen Speedster', 0, 'dual', ''],
  ['Kees van der Westen Spiritello', 0, 'lever', '']
];
const MSUF = ' (built-in grinder)',
  MSUF2 = ' (with its grinder)';
/* What the espresso screens say per machine (Erwin, 24 Dec). Only facts from the maker's manual; a machine without an entry gets the general advice.
   heat: first step · dose: grams the machine doses by itself, or the maker's dose for a smaller basket · time, from: the maker's shot time for a double and where it starts, when it isn't ours · weigh: line under the amounts · tamp, pull: steps · gr: maker's grind for a roast ('' = any)
   t: temperature control: o = its positions from cool to hot, r = position per roast ('' = not sure), n = what to set, b/how = which button, w = set in degrees there (d = the maker's degrees per roast), f = fixed text
   save: how to store the shot on the machine ({Y} grams or ml, {T} seconds) · scale: 1 = stops by weight itself · cup: bean-to-cup: s = strength positions, after = when a new grind shows, ml = other amounts than CUPML · modes: has Dynamic and Manual · fix: the grind can't be changed: no grind setting anywhere, rg = ml it can be set to */
const T3 = (o, n) => ({ o, n, r: { '': 1, light: 2, omni: 2, medium: 1, espresso: 1, dark: 0 } }),
  STEP5 = ['2 steps cooler', '1 step cooler', 'the standard setting', '1 step warmer', '2 steps warmer'],
  SR = { '': 2, light: 3, omni: 2, medium: 2, espresso: 2, dark: 0 },
  LINE = 'Fill the basket up to the line inside. Weigh that once and set it here as your dose.',
  BAMB =
    'Hold 1 CUP and 2 CUP for 2 seconds until they flash. Press the cup button you use to start, and again at {Y} g to stop.',
  MIN3 = T3(['MIN', 'MED', 'MAX'], 'the temperature'),
  LMH = T3(['low', 'medium', 'high'], 'the coffee temperature'),
  MMS = ['Mild', 'Medium', 'Strong'],
  N1 = n => Array.from({ length: n }, (_, i) => String(i + 1));
const PID1 = 'the display: press + and − together, then t1';
const MACHX = {
  /* two modes (Erwin, 28 Dec): Dynamic sets everything itself (cup.auto: s = the drinks, no amounts anywhere), Manual works like any espresso machine */
  'nunc.': {
    modes: 1,
    heat: 'Choose Manual in the nunc. app and set your recipe, with {D} of coffee.',
    weigh: 'Your grinder weighs the coffee by itself.',
    t: { w: 'your nunc. app' },
    cup: {
      s: ['Ristretto', 'Espresso', 'Lungo'],
      fix: 1,
      auto: 1,
      note: 'Dynamic sets the grind, the dose and the temperature for you. Want to set them yourself? Choose Manual.'
    }
  },
  'Slayer Espresso Single Group': {
    t: { w: 'the menu' },
    pull: 'Move the lever to the left to start, and back to the right to stop. The middle position wets the coffee slowly first.'
  },
  'Synesso ES.1': {
    heat: 'Let the machine heat up for about 30 minutes.',
    t: { w: 'the shot settings of your program' },
    pull: 'Move the paddle to the left to start, and to the right to stop.'
  },
  'Victoria Arduino Eagle One Prima': {
    heat: 'Run water through the group for at least 2 seconds before you put the filter holder in.',
    t: { w: 'the display: hold the left and right buttons for 5 seconds' }
  },
  'De’Longhi La Specialista Maestro': {
    weigh: LINE,
    tamp: 'Pull the lever on the left down fully to tamp.',
    gr: { '': '4', light: '3', omni: '4', medium: '4', espresso: '4', dark: '5' },
    t: { o: N1(5), n: 'the coffee temperature', r: { '': 3, light: 4, omni: 3, medium: 3, espresso: 2, dark: 1 } },
    save: 'Press My, then OK to start. Press OK at {Y} g to stop, then My again to save.'
  },
  'Rocket Appartamento': { heat: 'Let the machine heat up: 15 to 18 minutes.' },
  'Profitec Pro 600 / Pro 700': {
    heat: 'Let the machine heat up for about 15 minutes, with the filter holder in place.',
    t: { w: PID1 }
  },
  'ECM Synchronika': {
    heat: 'Let the machine heat up for about 15 minutes. Then run some hot water through the empty filter holder to warm it.',
    t: { w: PID1 }
  },
  'La Marzocco GS3': {
    heat: 'Wait until all button lights are on, then run hot water through the empty filter holder for a few seconds.',
    t: { w: 'the programming menu' },
    save: 'On the AV: hold the Continuous button for 5 seconds. Press the button you use to start, and again at {Y} g to stop.'
  },
  'Decent DE1': { heat: 'Wait until the tablet says Ready.', t: { w: 'the profile settings on the tablet' } },
  'Meticulous Meticulous': {
    heat: 'When the screen says Push to brew, wait another 3 to 5 minutes.',
    scale: 1,
    t: { w: 'the profile', d: { '': 87, light: 91, omni: 87, medium: 87, espresso: 87, dark: 84 } },
    save: 'Set the target weight in your profile to {Y} g and choose Save.'
  },
  'Ascaso Steel Duo PID': {
    heat: 'Let the machine heat up until the display shows your temperature.',
    t: { w: 'the display, in the PrG menu' },
    save: 'Hold the coffee switch while the coffee runs, and let go at {Y} g.'
  },
  'Ascaso Baby T Plus': {
    heat: 'Switch it on early: it takes 20 to 22 minutes to heat up.',
    save: 'Hold XL for 5 seconds until it flashes. Press the cup button you use to start, and again at {Y} g to stop. Then press XL to save.'
  },
  'Flair Neo Flex': {
    dose: 15,
    time: [20, 25],
    from: 'the gauge reaching the Espresso Zone',
    heat: 'Boil the kettle. To preheat, fill the cylinder with boiling water for 30 seconds, then pour it out.',
    t: { f: 'Water just off the boil' },
    pull: 'Fill the cylinder with water up to the line. Press the lever down until the gauge is in the Espresso Zone, and hold it there.'
  },
  'Flair Pro 3': {
    dose: 16,
    time: [35, 45],
    from: 'the gauge reaching 6 bar',
    heat: 'Boil the kettle. For a light roast, warm the cylinder in the preheat funnel on the kettle.',
    t: { f: 'Water just off the boil' },
    pull: 'Pour in the water and press the lever down at 6 to 9 bar.'
  },
  'Flair Signature': {
    time: [35, 45],
    from: 'the gauge reaching 6 bar',
    heat: 'Boil the kettle. Fill the cylinder with boiling water for at least 30 seconds, then pour it out.',
    t: { f: 'Water just off the boil' },
    pull: 'Pour in the water. Press gently to 2 bar and hold for 5 to 10 seconds, then press at 6 to 9 bar.'
  },
  'ROK Espresso GC': {
    heat: 'Boil the kettle. Hold the filter holder in the hot water for 15 seconds.',
    t: { f: 'Freshly boiled water' },
    pull: 'Pour in the water, lift the arms, then press them down. Too little pressure? Wait 20 seconds between lifting and pressing.'
  },
  'Sage Barista Express': {
    t: {
      o: STEP5,
      r: SR,
      n: 'the temperature',
      b: ['POWER', 'FILTER SIZE', 'PROGRAMME', '1 CUP', '2 CUP'],
      how: 'Machine off, hold PROGRAMME and press POWER. Then press'
    },
    save: 'Press PROGRAMME once. Press the cup button you use to start, and again at {Y} g to stop.'
  },
  'Sage Barista Express Impress': {
    weigh: 'Weigh your first dose once, then set it here as your dose.',
    tamp: 'Push the lever down to tamp.',
    t: {
      o: STEP5,
      r: SR,
      n: 'the temperature',
      b: ['DOSE', 'MANUAL DOSE', '1 CUP', '2 CUP', 'POWER'],
      how: 'Machine off, hold FILTER, 1 CUP and 2 CUP, then hold POWER too. Then press'
    },
    save: 'Hold 1 CUP and 2 CUP for 3 seconds until they flash. Press the cup button you use to start, and again at {Y} g to stop.'
  },
  'Sage Barista Pro': {
    t: { w: 'MENU, then SHOT TEMP' },
    save: 'Press MENU, turn the dial to the custom shot for your cup size and press it. Hold the cup button for the slow start, let go, and press again at {Y} g to stop.'
  },
  'Sage Barista Touch': {
    t: { w: 'Settings, then Brew Temperature' },
    save: 'Choose Custom for the shot, then save it as your own drink.'
  },
  'Sage Barista Touch Impress': {
    weigh: 'Weigh your first dose once, then set it here as your dose.',
    tamp: 'Push the lever down to tamp.',
    save: 'Choose Custom for the coffee, then tap the disk icon at the top right to name and save the drink.'
  },
  'Sage Oracle Touch': {
    auto: 1,
    weigh: 'Your machine doses by itself. Weigh that dose once and set it here.',
    t: { w: 'Settings, then Brew Temperature' },
    save: 'Choose Custom for the shot, then touch the small save icon.'
  },
  'Sage Oracle Jet': {
    auto: 1,
    dose: 22,
    weigh: 'Your machine doses 22 g by itself.',
    t: { w: 'Settings, Drink Settings, Temperature settings' }
  },
  'Sage Bambino': { t: { f: 'Set by the machine' }, save: BAMB },
  'Sage Bambino Plus': { t: { f: 'Set by the machine' }, save: BAMB },
  'Sage Dual Boiler': {
    t: { w: 'MENU, then SHOT TEMP' },
    save: 'By time: press MENU until SHOT VOL flashes. Without the filter holder, press the cup button you use to start, and again at {T} seconds. Then press EXIT.'
  },
  'De’Longhi La Specialista Arte': {
    weigh: LINE,
    gr: { '': '5', light: '3 to 4', omni: '4 to 5', medium: '4 to 5', espresso: '5', dark: '5 to 6' },
    t: MIN3,
    save: 'Hold OK while the coffee runs and let go at {Y} g.'
  },
  'De’Longhi La Specialista Arte Evo': {
    weigh: LINE,
    gr: { '': '9' },
    t: MIN3,
    save: 'Hold OK for 3 seconds until the light of your drink blinks, then press OK again at {Y} g.'
  },
  'De’Longhi La Specialista Prestigio': {
    weigh: LINE,
    gr: { '': '5' },
    t: MIN3,
    save: 'Press My, then OK to start. Press OK at {Y} g to stop, then My again to save.'
  },
  'De’Longhi La Specialista Opera': {
    weigh: LINE,
    tamp: 'Push the lever down fully, twice, to tamp.',
    gr: { '': '9' },
    t: MIN3,
    save: 'Hold 1x or 2x for 3 seconds until the light of your drink blinks. Press OK to start, and again at {Y} g to stop.'
  },
  'De’Longhi La Specialista Touch': {
    weigh: LINE,
    gr: { '': '9' },
    save: 'Press My, then Start. Press stop at {Y} g, then save it as a new drink.'
  },
  'Fellow Espresso Series 1': {
    heat: 'Let the machine heat up: about 2 minutes.',
    t: { w: 'the profile' },
    save: 'In Settings, Customization, Brew Stop, choose Volume and set it so the shot stops at {Y} g. Or choose Off and stop it yourself with a scale.'
  },
  'Ninja Luxe Café': { weigh: 'Your machine weighs the coffee for you. Set that amount here as your dose.' },
  'Smeg EGF03': {
    weigh: 'Weigh your first dose once, then set it here as your dose.',
    t: {
      o: ['low', 'medium', 'excellent', 'high'],
      n: 'the coffee temperature',
      r: { '': 1, light: 3, omni: 2, medium: 1, espresso: 1, dark: 0 }
    },
    save: 'Hold the cup button for 3 seconds to start, and press it again at {Y} g to stop.'
  },
  'De’Longhi Dedica EC685 / EC885': {
    heat: 'Lock in the empty filter holder and press the 1-cup button, so the hot water warms it and your cup.',
    t: LMH,
    save: 'Hold the cup button you use while the coffee runs, and let go at {Y} g.'
  },
  'De’Longhi Stilosa': { heat: 'Run hot water through the empty filter holder into your cup, twice, to warm them.' },
  'Gaggia Classic Evo Pro': {
    heat: 'Lock in the empty filter holder and let the machine heat for a few minutes, until the temperature light is on.',
    t: { f: 'Set by the machine' }
  },
  'Rancilio Silvia': {
    heat: 'Let the machine heat up until the orange light goes off.',
    t: { f: 'Set by the machine' }
  },
  'Rancilio Silvia Pro X': {
    heat: 'Let the machine heat up until the display shows your temperature.',
    t: { w: 'the display, with + and −' }
  },
  'Lelit Bianca': {
    heat: 'Switch it on early: it can take up to 24 minutes to heat up.',
    pull: 'Turn the paddle fully to the right, so the water flows freely.'
  },
  'Lelit Mara X': {
    heat: 'Switch it on early: it can take up to 24 minutes to heat up.',
    t: T3(['0 (warm)', 'I (hot)', 'II (extra hot)'], 'the temperature switch')
  },
  'Lelit Elizabeth': {
    heat: 'Let the machine heat up until the display says OK.',
    save: 'It saves time, not weight: set the button you use to {T} seconds in the menu.'
  },
  'Profitec Go': {
    heat: 'Let the machine heat up: about 7 to 9 minutes.',
    t: { w: 'the display: press + and − together, then t1' }
  },
  'Profitec Pro 300': { heat: 'Let the machine heat up: about 12 minutes.' },
  'ECM Mechanika V Slim': {
    heat: 'Let the machine heat up for about 15 minutes. Then run some hot water through the empty filter holder to warm it.'
  },
  'Rocket Mozzafiato / Giotto Timer Evoluzione': { heat: 'Let the machine heat up: 15 to 18 minutes.' },
  'La Marzocco Linea Micra': {
    heat: 'Wait until the light stops flashing, then run hot water through the empty filter holder for a few seconds.',
    t: { w: 'the La Marzocco app' }
  },
  'La Marzocco Linea Mini': {
    heat: 'Wait until the light stops flashing, then run hot water through the empty filter holder for a few seconds.',
    t: { w: 'the ring on the machine' }
  },
  'Ascaso Dream PID': {
    heat: 'Let the machine heat up until the light stays on: about 2 minutes.',
    save: 'Hold the coffee switch while the coffee runs, and let go at {Y} g.'
  },
  'Flair 58': {
    heat: 'Boil the kettle and switch on the preheating.',
    t: T3(['low', 'medium', 'high'], 'the preheating'),
    pull: 'Pour in the water and press the lever down at 6 to 9 bar.'
  },
  'Cafelat Robot': {
    heat: 'Boil the kettle. For a light roast, warm the basket in hot water first.',
    t: { f: 'Water just off the boil' },
    pull: 'Pour in the water. Press gently for 5 to 10 seconds until the first drops come, then press harder, up to 8 bar.'
  },
  'La Pavoni Europiccola': {
    heat: 'Let the machine heat up for about 15 minutes. Don’t leave it on much longer, or the water gets too hot.',
    pull: 'Lift the lever and wait for the first drops, then press it down slowly.'
  },
  'Wacaco Picopresso': {
    heat: 'Boil the kettle.',
    t: { f: 'Boiling water' },
    pull: 'Pour in the water. Pump a little, wait 8 seconds, then pump steadily.'
  },
  'Gaggia Magenta / Cadorna': {
    cup: { s: N1(5) },
    t: LMH,
    save: 'Change the amount to {Y} ml. When the machine asks to save the recipe, say yes.'
  },
  'De’Longhi Magnifica S / Evo': {
    cup: { s: MMS, after: '2 more coffees', run: 1 },
    t: LMH,
    save: 'On the Evo: hold the espresso button until its light flashes fast, then press it again at {Y} ml.'
  },
  'Philips 3200 / 5400 LatteGo': {
    cup: {
      s: MMS,
      after: '2 to 3 coffees',
      run: 1,
      note: 'New machine? Philips advises leaving the grind alone for the first 100 to 150 cups.'
    },
    t: T3(['the lowest setting', 'the middle setting', 'the highest setting'], 'the coffee temperature'),
    save: 'On the 5400: pick your profile colour before you brew. The machine keeps the amount by itself.'
  },
  'Philips 2200 / 3300 LatteGo': {
    cup: { s: MMS, after: '2 to 3 coffees', run: 1, note: 'New machine? Make 5 coffees first, so it can adjust.' },
    t: T3(['the lowest setting', 'the middle setting', 'the highest setting'], 'the coffee temperature'),
    save: 'Hold the button of your drink for 3 seconds until the lights pulse. Press start to begin, and again at {Y} ml. The machine uses this for the largest size of that drink.'
  },
  'Philips 4400 / 5500 LatteGo': {
    cup: {
      s: N1(5),
      after: '2 to 3 coffees',
      run: 1,
      note: 'New machine? Philips advises leaving the grind alone for the first 100 to 150 cups.'
    },
    t: T3(['the lowest setting', 'the middle setting', 'the highest setting'], 'the coffee temperature'),
    save: 'Pick your profile colour before you brew. The machine keeps the amount by itself.'
  },
  'De’Longhi Rivelia': {
    cup: { s: N1(5), after: '3 coffees', run: 1 },
    save: 'Use My for your drink. Press Save after the coffee, and the machine keeps the amount in your profile.'
  },
  'De’Longhi Eletta Explore': {
    cup: { s: N1(5), after: '3 coffees', run: 1 },
    save: 'Tap the symbol below your drink, then My and Start. Press Stop at {Y} ml, then Save.'
  },
  'Melitta Barista T / TS Smart': {
    cup: {
      s: N1(5),
      note: 'Melitta sets the grind in the factory and advises leaving it alone for about the first 1,000 cups.'
    },
    save: 'Hold menu/ok for 2 seconds, choose Direct keys and your drink, and set the amount there.'
  },
  'KitchenAid KF6 / KF7 / KF8': {
    cup: { s: ['Low', 'Medium', 'High'], run: 1 },
    t: LMH,
    save: 'Change the amount of your drink, then press + and confirm. It is kept in your profile.'
  },
  'Siemens EQ900': {
    cup: { s: MMS, after: 'the second cup', note: 'To change the grind, switch on baristaMode first.' },
    save: 'Set your drink, then hold the save symbol for 3 seconds. The machine keeps it as your favourite.'
  },
  'Philips Baristina': {
    cup: {
      s: ['Standard', 'Boost'],
      fix: 1,
      ml: { ristretto: 30, lungo: 110 },
      rg: { espresso: [30, 70], lungo: [70, 200] },
      note: 'The grind is fixed on this machine. New beans? Make one or two cups first, so it can adjust.'
    },
    save: 'Hold the button of your drink for 5 seconds until it blinks. Start the machine, and press the button again at {Y} ml.'
  },
  'Jura E8': {
    cup: { s: N1(8), run: 1 },
    t: {
      o: ['normal', 'high'],
      n: 'the coffee temperature',
      r: { '': 0, light: 1, omni: 0, medium: 0, espresso: 0, dark: 0 }
    },
    save: 'Hold the coffee button until the display asks if there is enough coffee, let go, and press any button at {Y} ml.'
  },
  'Siemens EQ.6 / EQ.700': {
    cup: { s: MMS, after: 'the second cup', run: 1 },
    save: 'On the EQ.700: set {Y} ml for espresso. The machine keeps it by itself.'
  }
};
