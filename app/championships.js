// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// World AeroPress Championship: the winning recipes and their pages

/* World AeroPress Championship winners (Erwin, 22 Dec). Facts from worldaeropresschampionship.com and the links in src; steps in our own words.
   c = grind as clicks on a Comandante C40, our estimate where the winner used something else. own = winner's grinder when we have it: [id, setting].
   ig = the winner's public Instagram, only where an official or own page links to it. sim = what makes a coffee in our list similar, closest first: [test on name + origin, reason, 1 = any processing].
   Where a winner gave no time for a step, or amounts fall between wheel steps, we filled in or rounded. */
const WP = 'https://worldaeropresschampionship.com/pages/';
const FLIP = 'Flip onto your cup, holding brewer and plunger together.';
const INV = [
  'Rinse a paper filter in the cap and keep the cap within reach.',
  'Set the plunger in about 1 cm and stand the AeroPress upside down.',
  'Add the coffee and shake it level.'
];
const UPR = [
  'Rinse a paper filter in the cap and lock it on.',
  'Stand the AeroPress on a sturdy cup and add the coffee.'
];
const WAC = [
  { y: 2027, soon: 'Not announced yet' },
  {
    y: 2026,
    n: 'Derlin Roa',
    co: 'Colombia',
    ig: 'derlinroa',
    sim: [
      [/gesha washed|washed gei?sha/, 'Also a washed Gesha'],
      [/\bgei?sha\b/, 'Also a Gesha']
    ],
    city: 'Mexico City, Mexico',
    coffee: 'Washed Gesha from Finca Pocitos in Veracruz, Mexico, grown by Carlos Cadena and roasted by Constela Café',
    story: 'A coffee grower and barista who co-owns a farm in Huila. The first world title for Colombia.',
    brew: 'A standard, upright brew. Two small pours, a gentle ten-second press and a little cooler water added at the end.',
    look: 'A light, washed Gesha. Notes like jasmine and yellow stone fruit.',
    grind: 'Comandante C40, 35 clicks',
    own: ['comandante', '35'],
    c: 35,
    gw: 'Coarse',
    src: [
      WP + 'wac-2026-championship-coffee',
      'https://dailycoffeenews.com/2026/12/18/weekly-coffee-news-the-world-aeropress-champion-supporting-public-broadcasting/'
    ],
    r: {
      dose: 19,
      water: 120,
      temp: 90,
      add: { k: 'Top up', f: 0.5 },
      wat: '56 ppm, which is very soft. A soft bottled water comes close.',
      prep: [
        'Grind the coffee and blow off the papery flakes.',
        'Lock a paper filter in the cap. The winner used a Sibarist FAST filter and a no-drip (Flow Control) cap.',
        UPR[1],
        'Put a Hario Drip Assist on top. Don’t have one? Pour slowly and gently.',
        'Let {A} of water cool to about 70 °C for the end.'
      ],
      steps: [
        [0, 15, 'pour', 'Pour {P50} through the Drip Assist, from the centre outward.', 0.5],
        [15, 30, 'wait', 'Let it bloom.'],
        [30, 45, 'pour', 'Pour the same way up to {W}.', 1],
        [45, 90, 'wait', 'Take the Drip Assist off and leave it to steep.'],
        [90, 95, 'swirl', 'Swirl gently.'],
        [95, 105, 'wait', 'Let it settle.'],
        [105, 115, 'press', 'Set the plunger in and press gently for 10 sec.']
      ],
      finish: 'Done. Add {A} of water at about 70 °C.'
    }
  },
  {
    y: 2025,
    n: 'Némo Pop',
    co: 'Australia',
    ig: 'nemo.pop',
    sim: [
      [/fausto romo/, 'Same farmer as the winning coffee'],
      [/\bsidra\b/, 'Also a Sidra'],
      [/ecuador/, 'Also from Ecuador', 1]
    ],
    city: 'Seoul, South Korea',
    coffee: 'Washed Sidra from Finca la Carolina, Ecuador, roasted by Stereoscope',
    story: 'Won against 65 other national champions after only two years in coffee.',
    brew: 'Upright and quick. The water for diluting goes into the jug first, so the coffee is pressed straight into it. The finest coffee dust was sifted out.',
    look: 'A light, washed coffee from Ecuador. Sidra if you can find it, otherwise a floral washed coffee.',
    grind: 'Comandante Trailmaster X25 with Tigershark burrs, 31 clicks',
    c: 28,
    gw: 'Medium-coarse',
    src: [WP + '1st-nemo-pop-australia-2025', WP + '2025-world-aeropress-championship'],
    r: {
      dose: 18,
      water: 100,
      temp: 84,
      add: { k: 'Water in the cup', f: 0.7 },
      wat: '125 ppm.',
      prep: [
        'Grind the coffee and blow off the papery flakes.',
        'Put {A} of water at about 50 °C in your cup or jug.',
        'Rinse two paper filters in the cap and lock it on. The winner used a no-drip (Flow Control) cap.',
        'Stand the AeroPress on the cup and add the coffee.'
      ],
      steps: [
        [0, 10, 'pour', 'Pour {W}, wetting all the coffee.', 1],
        [10, 25, 'wait', 'Leave it to steep.'],
        [25, 35, 'stir', 'Stir up and down, then left and right.'],
        [35, 50, 'seal', 'Set the plunger in and wait.'],
        [50, 70, 'press', 'Press gently for 20 sec into the water.']
      ],
      finish: 'Done. Swirl and serve.'
    }
  },
  {
    y: 2024,
    n: 'George Stanica',
    co: 'Romania',
    sim: [
      [/washed.*guji/, 'Also a washed coffee from Guji'],
      [/guji/, 'Also from Guji, Ethiopia'],
      [/yirgacheffe/, 'Another Ethiopian, from Yirgacheffe']
    ],
    city: 'Lisbon, Portugal',
    coffee: 'Washed Ethiopian from Guji (Arsosala), roasted by Olisipo',
    story: 'A home brewer who works in IT, not in coffee. Won against 59 other national champions.',
    brew: 'A strong, hot, upside-down brew, topped up first with hot water and then with a little at room temperature.',
    look: 'A light, washed Ethiopian. Guji or Yirgacheffe are good names to look for.',
    grind: 'Comandante C40 with Red Clix, 58 clicks (29 on a normal C40)',
    own: ['comandante', '29'],
    c: 29,
    gw: 'Medium-coarse',
    src: [
      WP + '1st-george-stanica-romania-2024',
      'https://www.beanscenemag.com.au/world-aeropress-champion-2024-crowned-in-portugal/'
    ],
    r: {
      dose: 18,
      water: 100,
      temp: 96,
      add: { k: 'Top up', f: 0.8 },
      wat: '85 to 90 ppm, fairly soft.',
      prep: [
        'Rinse a paper filter in the cap and keep the cap within reach. The winner used an Aesir filter.',
        INV[1],
        INV[2],
        'Pour gently in this recipe. The winner used a Melodrip.'
      ],
      steps: [
        [0, 6, 'pour', 'Pour {P50}.', 0.5],
        [6, 36, 'wait', 'Let it bloom.'],
        [36, 42, 'pour', 'Pour up to {W}.', 1],
        [42, 52, 'stir', 'Stir gently for 10 sec.'],
        [52, 80, 'wait', 'Leave it to steep.'],
        [80, 95, 'seal', 'Lock the cap on, push out the air. ' + FLIP],
        [95, 130, 'press', 'Press gently for 30 to 40 sec.']
      ],
      finish: 'Done. Add {A} of water: two thirds hot, the rest at room temperature.'
    }
  },
  {
    y: 2023,
    n: 'Tay Wipvasutt',
    co: 'Thailand',
    ig: 'ekameth',
    sim: [
      [/nyeri/, 'Also from Nyeri, Kenya'],
      [/washed.*kenya/, 'Also a washed Kenyan'],
      [/kenya/, 'Also from Kenya']
    ],
    city: 'Melbourne, Australia',
    coffee: 'Washed Kenya AB from Karindundu, Nyeri, roasted by Fieldwork',
    story:
      'Co-founder of Brave Roasters in Bangkok. The recipe was only final at 1 am on the morning of the competition.',
    brew: 'The coffee goes in twice: most of it at the start, and a small spoon halfway for extra sweetness and juiciness.',
    look: 'A light, washed Kenyan. Nyeri is a good region to look for.',
    grind: '1Zpresso ZP6, 65 clicks (6.5 on the dial)',
    own: ['1z-zp6', '6.5'],
    c: 30,
    gw: 'Coarse',
    src: [
      WP + '1st-tay-wipvasutt-thailand-2023',
      'https://www.beanscenemag.com.au/ekameth-wipvasutti-wins-2023-world-aeropress-championship/'
    ],
    r: {
      dose: 18,
      water: 100,
      temp: 89,
      add: { k: 'Top up', f: 0.8 },
      wat: 'Perfect Coffee Water minerals, mixed a little weaker than on the pack (81.5%).',
      prep: [INV[0], INV[1], 'Add {D89} of the coffee and keep {D11} aside.'],
      steps: [
        [0, 10, 'pour', 'Pour {W}.', 1],
        [10, 30, 'wait', 'Leave it to steep.'],
        [30, 35, 'stir', 'Stir for 5 sec. The winner used a chopstick.'],
        [35, 45, 'wait', 'Get the last {D11} of coffee ready.'],
        [45, 55, 'scoop', 'Add the last {D11} of coffee.'],
        [55, 60, 'stir', 'Stir for 5 sec.'],
        [60, 95, 'seal', 'Push out the air and lock the cap on. ' + FLIP],
        [95, 125, 'press', 'Press for about 30 sec.']
      ],
      finish: 'Done. Add {A} of water: half at room temperature, then half hot.'
    }
  },
  {
    y: 2022,
    n: 'Jibbi Little',
    co: 'Australia',
    ig: 'jibbi.the.littles',
    sim: [
      [/^(?!.*pink).*colombia.*\bbourbon\b/, 'Also a Bourbon from Colombia'],
      [/, colombia/, 'Also from Colombia']
    ],
    city: 'Vancouver, Canada',
    coffee: 'Striped Red Bourbon from Finca Juan Martin, Colombia, roasted by Quietly',
    story: 'Practised in the hotel the night before, and looked into what Canadians like in their coffee.',
    brew: 'A small, strong brew stirred 35 times, then topped up with hot water. The coffee was ground twice and the dust sifted out.',
    look: 'A light Colombian. The rounds used a washed one, the semifinal a natural one from the same farm.',
    grind: 'Timemore (very coarse), then Kinu M47 at 4',
    c: 28,
    gw: 'Medium-coarse',
    src: [
      'https://baristamagazine.com/jibbi-little-presses-on-to-find-world-aeropress-glory',
      'https://europeancoffeetrip.com/word-aeropress-championship-2022/'
    ],
    r: {
      dose: 18,
      water: 95,
      temp: 90,
      add: { k: 'Top up', f: 0.95 },
      wat: 'Made with Perfect Coffee Water minerals.',
      prep: INV,
      steps: [
        [0, 10, 'pour', 'Pour {W}.', 1],
        [10, 45, 'stir', 'Stir gently, about 35 times.'],
        [45, 80, 'wait', 'Leave it to steep.'],
        [80, 90, 'seal', 'Lock the cap on and push out the air.'],
        [90, 100, 'wait', FLIP],
        [100, 130, 'press', 'Press for 30 sec.']
      ],
      finish: 'Done. Top up with {A} of hot water.'
    }
  },
  {
    y: 2021,
    n: 'Tuomas Merikanto',
    co: 'Finland',
    sim: [
      [/washed.*guatemala/, 'Also a washed Guatemalan'],
      [/guatemala/, 'Also from Guatemala']
    ],
    city: 'Melbourne, Australia (online)',
    coffee: 'Washed Guatemalan from Finca Nohelia, San Marcos, grown by Pablo Bamaca',
    story:
      'New to competing and about a year into coffee. Everyone competed from home: baristas in Melbourne brewed the recipes, with the final in March 2022.',
    brew: 'One of the simplest winning recipes, with cooler water and very gentle stirring. Nothing added at the end.',
    look: 'A light, washed Guatemalan.',
    grind: 'Macap Labo 70D at 7.0',
    c: 25,
    gw: 'Medium',
    src: [
      'https://dailycoffeenews.com/2022/03/14/here-are-the-winners-of-the-2021-world-aeropress-championship',
      'https://www.beanscenemag.com.au/how-finlands-tuomas-merikanto-won-the-first-and-hopefully-last-virtual-world-aeropress-championship/'
    ],
    r: {
      dose: 18,
      water: 200,
      temp: 80,
      wat: 'Made with Third Wave Water minerals, the espresso version.',
      prep: ['Rinse two paper filters in the cap and keep the cap within reach.', INV[1], INV[2]],
      steps: [
        [0, 10, 'pour', 'Pour {P25}.', 0.25],
        [10, 15, 'stir', 'Stir gently 3 times.'],
        [15, 30, 'pour', 'Pour up to {W}.', 1],
        [30, 50, 'wait', 'Leave it to steep.'],
        [50, 60, 'stir', 'Stir gently 3 more times.'],
        [60, 95, 'seal', 'Push out the air and lock the cap on.'],
        [95, 100, 'wait', FLIP],
        [100, 120, 'press', 'Press for 20 sec.'],
        [120, 150, 'swirl', 'Swirl the jug to cool the coffee.']
      ],
      finish: 'Done. Pour from a little height and serve.'
    }
  },
  { y: 2020 },
  {
    y: 2019,
    n: 'Wendelien van Bunnik',
    co: 'Netherlands',
    ig: 'wendeliendrinkscoffee',
    sim: [[/el salvador/, 'Also from El Salvador', 1]],
    city: 'London, England',
    coffee: 'Pacas from El Salvador, grown by Orlando Aguilar and roasted by Ozone',
    story:
      'The Dutch Barista Champion that year. The coffee stayed secret until the day, with three hours to adjust the recipe.',
    brew: 'Lots of coffee, little water and a fast, firm stir. Done in a minute, then topped up and cooled before serving.',
    look: 'A light coffee from El Salvador. Pacas or Bourbon are the varieties to look for.',
    grind: 'Mahlkönig EK43S at 7 out of 10',
    c: 25,
    gw: 'Medium',
    src: ['https://europeancoffeetrip.com/winning-aeropress-recipe-2019/', WP + '2019-world-final'],
    r: {
      dose: 30,
      water: 100,
      temp: 92,
      add: { k: 'Top up', f: 1 },
      wat: 'Spa Blauw, 30 ppm. That is very soft.',
      prep: [
        'Rinse a paper filter in the cap and keep the cap within reach. The winner used an Aesir filter.',
        INV[1],
        INV[2]
      ],
      steps: [
        [0, 10, 'pour', 'Pour {W}.', 1],
        [10, 20, 'stir', 'Stir firmly, 20 times in 10 sec.'],
        [20, 40, 'seal', 'Lock the cap on and push out the air. ' + FLIP],
        [40, 60, 'press', 'Press all the coffee out.']
      ],
      finish: 'Done. Add {A} of water, taste, and add a little more if you like. Stir until it cools to about 60 °C.'
    }
  },
  {
    y: 2018,
    n: 'Carolina Ibarra Garay',
    co: 'USA',
    sim: [
      [/kenya.*\baa\b/, 'Also a Kenya AA'],
      [/kenya/, 'Also from Kenya']
    ],
    city: 'Sydney, Australia',
    coffee: 'Kenya Mugaya AA',
    story: 'A barista from California. The judges praised the citrus, the sweetness and the syrupy texture.',
    brew: 'A strong brew with a slow pour and 30 seconds of stirring, topped up with hot and room-temperature water.',
    look: 'A light Kenyan with citrus or berry notes. AA is a bean size, so any good Kenyan works.',
    grind: 'Mahlkönig EK43S at 8 out of 10',
    c: 32,
    gw: 'Coarse',
    src: [WP + '2018-world-final'],
    r: {
      dose: 35,
      water: 100,
      temp: 85,
      add: { k: 'Top up', f: 1 },
      wat: 'Tap water through a Brita filter.',
      prep: INV,
      steps: [
        [0, 30, 'pour', 'Pour {W} slowly over 30 sec.', 1],
        [30, 60, 'stir', 'Stir well for 30 sec.'],
        [60, 70, 'seal', 'Lock the cap on. ' + FLIP],
        [70, 100, 'press', 'Press for 30 sec.']
      ],
      finish: 'Done. Add {A} of water: a bit more than half hot, the rest at room temperature.'
    }
  },
  {
    y: 2017,
    n: 'Paulina Miczka',
    co: 'England',
    ig: 'panda_brews',
    sim: [
      [/kamwangi/, 'Also from Kamwangi, Kenya'],
      [/kirinyaga/, 'Same region, Kirinyaga in Kenya'],
      [/kenya/, 'Also from Kenya']
    ],
    city: 'Seoul, South Korea',
    coffee: 'Kenya Kamwangi AA, roasted by Fritz',
    story: 'Knocked out early, then drawn as a wildcard, and won the whole thing.',
    brew: 'Inspired by the 2016 winner: a very strong brew, topped up to a full cup.',
    look: 'A light Kenyan with berry or blackcurrant notes.',
    grind: '8 out of 10 (grinder not published)',
    c: 32,
    gw: 'Coarse',
    src: ['https://europeancoffeetrip.com/paulina-miczka-world-aeropress-champion-2017/'],
    r: {
      dose: 35,
      water: 150,
      temp: 84,
      add: { k: 'Top up', f: 1.2 },
      prep: INV,
      steps: [
        [0, 15, 'pour', 'Pour {W}.', 1],
        [15, 35, 'stir', 'Keep stirring.'],
        [35, 60, 'seal', 'Lock the cap on and wait.'],
        [60, 65, 'wait', FLIP],
        [65, 95, 'press', 'Press for 30 sec.']
      ],
      finish: 'Done. Top up with {A} of hot water, to taste.'
    }
  },
  {
    y: 2016,
    n: 'Filip Kucharczyk',
    co: 'Poland',
    sim: [
      [/huila/, 'Also from Huila, Colombia'],
      [/colombia/, 'Also from Colombia']
    ],
    city: 'Dublin, Ireland',
    coffee: 'Rio Negro from Huila, Colombia, roasted by Workshop',
    story: 'Had opened a coffee shop about four years earlier, knowing little about brewing.',
    brew: 'A lot of coffee, ground coarse, in a one-minute brew that is topped up afterwards. It inspired the 2017 winner.',
    look: 'A light to medium Colombian. Huila is a good region to look for.',
    grind: 'Coarse (no setting published)',
    c: 33,
    gw: 'Coarse',
    src: [
      'https://europeancoffeetrip.com/world-aeropress-championship-2016/',
      'https://sprudge.com/the-world-aeropress-championship-recipe-and-a-very-special-interview-113610.html'
    ],
    r: {
      dose: 35,
      water: 150,
      temp: 81,
      add: { k: 'Top up', f: 0.73 },
      prep: INV,
      steps: [
        [0, 15, 'pour', 'Pour {W}.', 1],
        [15, 30, 'stir', 'Stir for 15 sec.'],
        [30, 60, 'seal', 'Lock the cap on and wait.'],
        [60, 70, 'swirl', FLIP + ' Swirl.'],
        [70, 100, 'press', 'Press down.']
      ],
      finish: 'Done. Top up with {A} of water, to taste.'
    }
  },
  {
    y: 2015,
    n: 'Lukas Zahradnik',
    co: 'Slovakia',
    sim: [
      [/\bsl-?28\b/, 'Same variety, SL28'],
      [/costa rica/, 'Also from Costa Rica']
    ],
    city: 'Seattle, USA',
    coffee: 'SL28 from Costa Rica, according to a Slovak newspaper',
    story: 'The first Slovak winner, one year after another Slovak came second.',
    brew: 'A small bloom, a quick second pour and a long, slow press. No water added afterwards.',
    look: 'A light coffee from Costa Rica. SL28 is a Kenyan variety, so a fruity Kenyan also comes close.',
    grind: 'Mahlkönig EK43 at 7.3',
    c: 21,
    gw: 'Medium-fine',
    src: [
      'https://spectator.sme.sk/culture-and-lifestyle/c/slovak-barista-won-world-aeropress-championship-in-seattle',
      WP + '2015-world-final'
    ],
    r: {
      dose: 20,
      water: 230,
      temp: 79,
      prep: INV,
      steps: [
        [0, 5, 'pour', 'Pour {P26}.', 0.26],
        [5, 15, 'stir', 'Stir or wiggle the brewer.'],
        [15, 45, 'wait', 'Let it bloom.'],
        [45, 55, 'pour', 'Pour up to {W}.', 1],
        [55, 65, 'seal', 'Lock the cap on. ' + FLIP],
        [65, 110, 'press', 'Press slowly for 45 sec.']
      ],
      finish: 'Done. Swirl and serve.'
    }
  },
  {
    y: 2014,
    n: 'Shuichi Sasaki',
    co: 'Japan',
    sim: [[/ecuador/, 'Also from Ecuador', 1]],
    city: 'Rimini, Italy',
    coffee: 'Perla Chiquita from Ecuador',
    story: 'A final on the beach. The judges were tied, so the host made the last call.',
    brew: 'Upright, closer to a pour-over, with a very slow press that stops before the end.',
    look: 'A light, clean coffee from Ecuador.',
    grind: 'Mahlkönig EK43 at 9.5',
    c: 26,
    gw: 'Medium',
    src: ['https://sprudgelive.com/2014-world-aeropress-championship/', WP + '2014-world-final'],
    r: {
      dose: 16.5,
      water: 250,
      temp: 78,
      wat: 'Soft mineral water.',
      prep: UPR,
      steps: [
        [0, 5, 'pour', 'Pour {P16}.', 0.16],
        [5, 25, 'wait', 'Let it bloom.'],
        [25, 30, 'stir', 'Stir 5 times.'],
        [30, 42, 'pour', 'Pour up to {W}.', 1],
        [42, 45, 'stir', 'Stir once.'],
        [45, 120, 'press', 'Press very slowly for 75 sec. Leave the last bit (about 45 g) in the brewer.']
      ],
      finish: 'Done. Swirl and serve.'
    }
  },
  {
    y: 2013,
    n: 'Jeff Verellen',
    co: 'Belgium',
    sim: [[/washed/, 'A washed coffee, which suits this recipe']],
    city: 'Melbourne, Australia',
    story: 'The second title for Verellen, after 2011. Nobody else has won twice.',
    brew: 'A long bloom, then slightly cooler water and a slow press that leaves the last bit behind.',
    look: 'We couldn’t find which coffee was used. A light, washed coffee suits this recipe.',
    c: 21,
    gw: 'Medium-fine',
    src: [WP + '2013-world-final'],
    r: {
      dose: 17,
      water: 270,
      temp: 83,
      prep: UPR,
      steps: [
        [0, 8, 'pour', 'Pour {P18.5}.', 0.185],
        [8, 40, 'wait', 'Let it bloom. Let the kettle cool to about 79 °C.'],
        [40, 60, 'pour', 'Pour up to {W}.', 1],
        [60, 70, 'seal', 'Set the plunger in.'],
        [70, 100, 'press', 'Press slowly for 30 sec. Leave the last 50 g in the brewer.']
      ],
      finish: 'Done. Swirl and serve.'
    }
  },
  {
    y: 2012,
    n: 'Charlene de Buysere',
    co: 'Belgium',
    sim: [
      [/sidam[oa]/, 'Also from Sidamo, Ethiopia'],
      [/ethiopia/, 'Also from Ethiopia']
    ],
    city: 'Portland, USA',
    coffee: 'Washed Ethiopian from Sidamo, roasted by Heart',
    story: 'Worked at OR Coffee Roasters in Belgium. Won against 17 others at a coffee trade show.',
    brew: 'A plain, upright brew with a bloom. The press stops before the end.',
    look: 'A light, washed Ethiopian. Sidamo is still easy to find.',
    grind: 'Coarse (no setting published)',
    c: 33,
    gw: 'Coarse',
    src: [WP + '2012-world-final'],
    r: {
      dose: 18.5,
      water: 250,
      temp: 85,
      prep: UPR,
      steps: [
        [0, 8, 'pour', 'Pour {P16}.', 0.16],
        [8, 30, 'wait', 'Let it bloom.'],
        [30, 45, 'pour', 'Pour up to {W}.', 1],
        [45, 50, 'seal', 'Set the plunger in.'],
        [50, 100, 'press', 'Press slowly, but not all the way down.']
      ],
      finish: 'Done. Swirl and serve.'
    }
  },
  {
    y: 2011,
    n: 'Jeff Verellen',
    co: 'Belgium',
    sim: [[/kenya/, 'A Kenyan']],
    city: 'Milan, Italy',
    coffee: 'A Kenyan of their own choice. Every competitor had to bring one.',
    story: 'A barista at Caffenation. This was the first of two world titles.',
    brew: 'Upright and gentle: a bloom, a minute of steeping and only half a press. The rest is thrown away.',
    look: 'A light Kenyan, any one you like.',
    grind: 'A little coarser than for filter coffee (no setting published)',
    c: 28,
    gw: 'Medium-coarse',
    src: [WP + '2011-world-final'],
    r: {
      dose: 17,
      water: 270,
      temp: 80,
      prep: UPR,
      steps: [
        [0, 10, 'pour', 'Pour {P14.8} slowly.', 0.148],
        [10, 40, 'wait', 'Let it bloom.'],
        [40, 55, 'pour', 'Pour slowly up to {W}.', 1],
        [55, 115, 'wait', 'Leave it for a minute. It drips through.'],
        [115, 135, 'press', 'Press gently about halfway and stop. Throw the rest away.']
      ],
      finish: 'Done. Swirl and serve.'
    }
  },
  {
    y: 2010,
    n: 'Marie Hagemeister',
    co: 'Denmark',
    city: 'London, England',
    story: 'Worked at Cafe Europe in Denmark. Beat 23 others, with Jeff Verellen in third.',
    brew: '20 g of coffee, a little finer than for filter, with 80 °C water in an upside-down AeroPress and a slow press. The amount of water was never published, so we can’t give you the full recipe.',
    src: [WP + '2010-world-final']
  },
  {
    y: 2009,
    n: 'Lukasz Jura',
    co: 'Poland',
    city: 'Oslo, Norway',
    story: 'A barista at Stockfleths in Oslo. The prize was a one-off bronze AeroPress from its inventor, Alan Adler.',
    brew: 'Very short: a few stirs, flip and press. The water touches the coffee for only about 15 seconds before the press.',
    look: 'We couldn’t find which coffee was used. Try a medium roast, because the brew is short and cool.',
    grind: 'A little coarser than for filter coffee (no setting published)',
    c: 28,
    gw: 'Medium-coarse',
    src: [WP + '2009-world-final'],
    r: {
      dose: 20,
      water: 200,
      temp: 75,
      prep: INV,
      steps: [
        [0, 6, 'pour', 'Pour {W} quickly.', 1],
        [6, 10, 'stir', 'Stir 4 times.'],
        [10, 20, 'seal', 'Lock the cap on. ' + FLIP],
        [20, 50, 'press', 'Press down.']
      ],
      finish: 'Done. Swirl and serve.'
    }
  },
  {
    y: 2008,
    n: 'Anders Valde',
    co: 'Norway',
    city: 'Oslo, Norway',
    story:
      'The very first one, with three competitors in a small Oslo cupping room. Valde, a home brewer, beat two coffee professionals. Afterwards there was cake.',
    brew: 'The winning recipe was never published.',
    src: [WP + '2008-world-final']
  }
];
WAC.forEach(w => {
  if (!w.r) return;
  const r = w.r;
  RECIPES['wac' + w.y] = {
    method: 'aeropress',
    wy: w.y,
    grind: w.gw,
    short: w.y + ' champion',
    desc: 'Inspired by ' + w.n,
    title: w.y + ' winning AeroPress',
    by: 'Inspired by ' + w.n + ', ' + w.co,
    dose: r.dose,
    water: r.water,
    temp: r.temp,
    ...(r.add ? { add: r.add } : {}),
    prep: r.prep,
    steps: r.steps.map(([at, end, type, text, to]) => ({ at, end, type, text, ...(to ? { to } : {}) })),
    finish: r.finish
  };
});
const wacOf = y => WAC.find(w => w.y === +y && w.n);
const isWac = b => !!(b && RECIPES[b.rk]?.wy);
/* our estimate of a winner's grind on another grinder: find its place between the C40's start ranges and take the same place on yours */
const GPTS = [
  ['aeropress', 0],
  ['aeropress', 1],
  ['v60', 1],
  ['moccamaster', 1],
  ['frenchpress', 0],
  ['frenchpress', 1]
];
function wacGrind(g, rc) {
  const w = rc && rc.wy && wacOf(rc.wy);
  if (!w || !g) return null;
  const sc = scaleOf(g);
  if (w.own && w.own[0] === g.id) {
    const i = sc.find(w.own[1]);
    return i < 0 ? null : { l: sc.pos[i].l, t: sc.say(i), exact: true };
  }
  const pts = x => {
      const s = scaleOf(x);
      return GPTS.map(([m, k]) => (x.start?.[m] ? s.find(x.start[m][k]) : -1));
    },
    a = pts(GRINDERS[0]),
    b = pts(g);
  if (b.some(x => x < 0)) return null;
  for (let k = 1; k < b.length; k++) b[k] = Math.max(b[k], b[k - 1]);
  let k = 1;
  while (k < a.length - 1 && w.c > a[k]) k++;
  const i = clamp(
    Math.round(b[k - 1] + ((b[k] - b[k - 1]) * (w.c - a[k - 1])) / (a[k] - a[k - 1])),
    0,
    sc.pos.length - 1
  );
  return { l: sc.pos[i].l, t: sc.say(i), exact: false };
}
const wacStart = (g, rc) => {
  const s = wacGrind(g, rc);
  return s ? (s.exact ? '' : 'about ') + s.t : '';
};
function renderChamps() {
  app.innerHTML = `<section class="band rhead"><div class="wrap"><h1>Championships</h1><p class="by">Winners of the World AeroPress Championship</p></div></section>
  <section class="band"><div class="wrap"><div class="list champs">${WAC.map(w => (w.n ? `<a class="item opt" href="#champion-${w.y}"><span><span class="t"><span class="cy">${w.y}</span> ${esc(w.n)}</span><br><span class="s">Held in ${esc(w.city)}${w.r ? '' : ' · story only'}</span></span><span class="r">${CHEV}</span></a>` : `<div class="item opt off"><span><span class="t">${w.y}</span><br><span class="s">${w.soon || 'Not held because of Covid'}</span></span></div>`)).join('')}</div>
  <p class="hint" style="margin-top:14px">Cupgrade is not connected to the championship. The recipes are written in our own words, based on what the winners published on <a href="${WP}recipes" target="_blank" rel="noopener">worldaeropresschampionship.com</a>.</p></div></section>`;
}
/* "Find a similar coffee" (Erwin 22 Dec): up to 5 coffees in stock, each from another roaster, roasters you already brewed first.
   Works on whatever coffeeRows() holds, so it follows along when roasters from other countries are added. */
function simCoffees(w) {
  if (!w.sim) return [];
  const mine = new Set(S.brews.map(b => norm(b.roaster)).filter(Boolean)),
    best = new Map(),
    RO = { light: 0, omni: 0, '': 1, medium: 2 };
  coffeeRows().forEach(x => {
    if (!x.shop || x.out || x.decaf || x.blend || !((x.roast || '') in RO)) return;
    const t = norm(x.name + ' ' + x.origin),
      i = w.sim.findIndex(s => s[0].test(t));
    if (i < 0) return;
    if (!w.sim[i][2] && /natural|ferment|anaerob|macerat|cascara/.test(t)) return;
    const c = { ...x, why: w.sim[i][1], s: (mine.has(norm(x.r)) ? 0 : 10) + i + RO[x.roast || ''] / 10 },
      o = best.get(x.r);
    if (!o || c.s < o.s) best.set(x.r, c);
  });
  return [...best.values()].sort((a, b) => a.s - b.s || a.r.localeCompare(b.r)).slice(0, 5);
}
function simSheet(w) {
  const m = document.createElement('div');
  m.className = 'modal fsh simp';
  m.setAttribute('role', 'dialog');
  m.setAttribute('aria-modal', 'true');
  m.setAttribute('aria-label', 'Coffees like this one');
  m.innerHTML = `<div class="mbox"><div class="row fsh-h"><h2>Coffees like this one</h2><button type="button" class="simx" aria-label="Close">${svIcon('done')}</button></div>
   <p class="hint">In stock at different roasters, checked ${esc(shortDate(STOCKD))}.</p>
   <div class="fsb list">${simCoffees(w)
     .map(
       x =>
         `<a class="item opt" href="#coffee-${esc(ckey(x.r, x.name))}"><span><span class="t">${esc(x.name)}</span><br><span class="s">${esc(x.r)}</span><br><span class="s why">${esc(x.why)}</span></span><span class="r">${CHEV}</span></a>`
     )
     .join('')}</div></div>`;
  const done = () => {
      m.remove();
      removeEventListener('hashchange', done);
      document.removeEventListener('keydown', key);
    },
    key = e => {
      if (e.key === 'Escape') done();
    };
  addEventListener('hashchange', done);
  document.addEventListener('keydown', key);
  m.addEventListener('click', e => {
    if (e.target === m || e.target.closest('.simx')) return done();
    const a = e.target.closest('a');
    if (a) track('champ_similar', { y: w.y, p: a.querySelector('.t').textContent.slice(0, 60) });
  });
  document.body.appendChild(m);
  focusBox(m);
  track('champ_similar_open', { y: w.y });
}
function renderChamp(w) {
  const row = (k, v) => (v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : '');
  app.innerHTML = `<section class="band rhead"><div class="wrap"><h1>${esc(w.n)}</h1><p class="by">World AeroPress Champion ${w.y}</p></div></section>
  <section class="band"><div class="wrap"><dl class="wacl">${row('From', w.co)}${row('Held in', w.city)}${row('Coffee', w.coffee || 'Not published')}${w.ig ? `<div><dt>Instagram</dt><dd><a href="https://www.instagram.com/${w.ig}/" target="_blank" rel="noopener" id="wacig">@${esc(w.ig)}</a></dd></div>` : ''}</dl>
   ${simCoffees(w).length ? '<button type="button" class="btn ghost" id="wacsim" style="margin-top:14px">Find a similar coffee</button>' : ''}
   <h2 class="wach">The winner</h2><p>${esc(w.story)}</p><h2 class="wach">The brew</h2><p>${esc(w.brew)}</p>
   ${w.r ? `<div style="margin-top:20px"><a class="btn" id="wacgo" href="#recipe-wac${w.y}">Brew something similar ›</a></div>` : ''}
   <p class="hint" style="margin-top:18px">Sources: ${[...(w.r ? [WP + 'recipes'] : []), ...w.src].map(u => `<a href="${esc(u)}" target="_blank" rel="noopener">${u === WP + 'recipes' ? 'official recipes' : esc(new URL(u).hostname.replace(/^www\./, ''))}</a>`).join(', ')}</p></div></section>`;
  $('#wacsim') && ($('#wacsim').onclick = () => simSheet(w));
  $('#wacig') && $('#wacig').addEventListener('click', () => track('champ_ig', { y: w.y }));
}
