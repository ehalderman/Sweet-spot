// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// The version number and the release notes

/* water unit (review item 12): grams when you weigh it, ml for machines you fill by volume */
const WU = m => (m === 'moccamaster' || m === 'moka' ? 'ml' : 'g');
const APPV = '0.43.1';
/* bump on every release; shown in Profile and sent with feedback */ const APPD = '2 Jan 2027';
try {
  localStorage.removeItem('ss.logo');
  localStorage.removeItem('ss.logovote');
} catch (e) {}
/* Release notes (Erwin 22 Dec). One list feeds both the page and the "New since your last visit" pop-up.
   With every APPV bump, add an entry on top. big = the changes worth a pop-up (0 to 4); leave it out for small fixes, then no pop-up shows. */
const RELNOTES = [
  {
    v: '0.43.1',
    d: '2 Jan 2027',
    list: [
      'Home in the iPhone app: My Brews no longer sits against the bottom of the screen',
      'iPhone Duo: buttons and text stay clear of the strip with the clock and camera'
    ]
  },
  {
    v: '0.43.0',
    d: '2 Jan 2027',
    list: ['Log in or create an account with Apple or Google, next to email and password']
  },
  {
    v: '0.42.1',
    d: '1 Jan 2027',
    list: [
      'After a brew we only ask for the one thing we miss, like the grinder you used for your V60',
      'A new version now loads by itself when you open another page, without a message',
      'The welcome stays closed once you close it'
    ]
  },
  {
    v: '0.42.0',
    d: '1 Jan 2027',
    list: [
      'One short welcome: pick a recipe first, we ask about your equipment after your first brew',
      'How was it? Nothing is chosen for you any more, and you can save without taste',
      'Your last brew in a recipe now says how it tasted',
      'Log a brew: the first button says Next'
    ]
  },
  {
    v: '0.41.0',
    d: '1 Jan 2027',
    big: [
      '8 more grinders, like the Fellow Opus 2, Encore ESP Pro and Comandante C60, each with its settings',
      '10 more espresso machines, like the De’Longhi Rivelia, Philips 5500 and Fellow Series 1'
    ],
    list: [
      'Eureka Mignon Specialita: a dial with settings for each method',
      'All recipes checked against their sources',
      'French press: the grind setting for your grinder is now medium, as in the recipe. It used to be too coarse',
      'Too sour and too strong, or bitter and weak? The tip now changes the amount of coffee first',
      'Tips for uneven brews now fit your brewer',
      'Moka pot: tips keep the basket full',
      'Espresso: a better tip for a shot that runs fast but tastes bitter, or slow but sour',
      'Too sweet egg coffee: the tip now really uses less',
      'Moka pot: a slightly coarser start on 22 grinders, after checking all grinders against their guides'
    ]
  },
  { v: '0.40.0', d: '1 Jan 2027', big: ['18 more roasters from Germany, with their coffees'] },
  {
    v: '0.39.1',
    d: '1 Jan 2027',
    list: [
      'Search finds more: small typing mistakes, Dutch names like “Kenia”, recipes like iced coffee, milk drinks like cappuccino, and how a brew tasted',
      'A tip from a brew you logged by hand now also shows when you open the recipe',
      'Each method starts with the grinder you use for it',
      'The beginner’s guides and matcha make a sound at the next step, also on iPhone',
      'Reading the instructions while the timer runs? Brew with guidance takes you back to the step you’re at, and Back asks before it stops your brew',
      'Cupgrade opens when your browser blocks storage, and tells you when a brew can’t be kept'
    ]
  },
  {
    v: '0.39.0',
    d: '1 Jan 2027',
    big: [
      '17 more roasters from Belgium, with their coffees',
      'New coffees from roasters now appear in the app by themselves every week'
    ],
    list: ['Find coffee: every country has its own heading, tap it to see its roasters']
  },
  {
    v: '0.38.1',
    d: '31 Dec 2026',
    list: [
      'The link back on top of a page goes to the page you came from',
      'Tapping twice by accident no longer takes you two pages back',
      'Brewers with one recipe open it straight away',
      'The Origami drawing looks like the real one'
    ]
  },
  {
    v: '0.38.0',
    d: '31 Dec 2026',
    big: [
      'New: More, with recipes for the Hario Switch, Clever Dripper, siphon and other brewers',
      'Iced tea, cacao, mate and your own syrup are easy to find now'
    ],
    list: [
      'Search all methods and drinks in one place',
      'Also new: filter cone, Origami, Orea, OXO Rapid Brewer and cezve',
      'Chemex, Kalita Wave and moka pot are back, and Vietnamese phin moved to More. It stays on your first list if it’s in My equipment',
      'Brew school: a lesson about the Hario Switch'
    ]
  },
  {
    v: '0.37.0',
    d: '28 Dec 2026',
    big: ['New espresso machine: nunc., together with its grinder'],
    list: [
      'Choose Dynamic or Manual on the nunc., each with its own tips',
      'AeroPress championships: the winner’s gear and water, where we know them'
    ]
  },
  {
    v: '0.36.0',
    d: '28 Dec 2026',
    big: ['Say how it tasted by tapping words. No more sliders'],
    list: ['The same for coffee, espresso, mixed drinks and the beginner’s guides']
  },
  {
    v: '0.35.0',
    d: '28 Dec 2026',
    big: [
      'A saved brew starts with what to do next time. The amounts are below it',
      'My Brews, by date: just the coffee, the method and how it tasted, per month'
    ],
    list: [
      'After you choose your equipment, start your first brew right away',
      'Buttons are a bit darker orange, so they’re easier to read',
      'My Brews is calmer: only “Log a brew” is orange',
      'Bigger buttons for your equipment',
      'Coffee search: the origin is below the name',
      'Delete is red now'
    ]
  },
  {
    v: '0.34.2',
    d: '27 Dec 2026',
    list: [
      'Pick a coffee and you get your own last settings for it, also the grind',
      'Tips: one cup that is off no longer changes a recipe that was just right before. The amount of coffee and the temperature learn from earlier brews too',
      'A shot time or brew time is only saved when you set it',
      'What you fill in under Log a brew, and an espresso shot you timed, stay when the app closes',
      'Start another brew before you rated the last one? The last one goes to My Brews',
      'Cupgrade open twice: both save their brews'
    ]
  },
  {
    v: '0.34.1',
    d: '27 Dec 2026',
    list: ['AeroPress championships: the winner’s name is next to the year, with the city below it']
  },
  {
    v: '0.34.0',
    d: '27 Dec 2026',
    big: [
      'Smarter tips: they now look at all your brews of a coffee. Sour at 24 and bitter at 20? Then we suggest 22',
      'Your brew is safe: close the app or take a call, and a line at the top brings you back to the timer or the rating',
      'Log a brew: “Just log it” takes the amounts from last time, so you only rate it'
    ],
    list: [
      'My Brews, by date: see how each brew tasted',
      'The timer stays right when your phone locks or you switch apps',
      'Works better with a screen reader'
    ]
  },
  {
    v: '0.33.1',
    d: '27 Dec 2026',
    list: ['Fixed: the home page looked broken when you opened Cupgrade inside Instagram']
  },
  {
    v: '0.33.0',
    d: '27 Dec 2026',
    big: ['New espresso machine: Philips Baristina, with its own advice'],
    list: ['Type your espresso machine in the grinder search and it’s added as a machine', 'Brew school opens faster']
  },
  {
    v: '0.32.0',
    d: '27 Dec 2026',
    list: [
      'Headings, buttons and spacing now look the same on every page',
      'A saved brew has a way back to My Brews at the top',
      'Matcha: Megami Ceremonial Chocolate, and the recipe Megami suggests',
      'Make your own syrup: clearer names for the two methods',
      'Fixed: a stray comma after your last espresso shot'
    ]
  },
  { v: '0.31.1', d: '27 Dec 2026', list: ['Small text improvements'] },
  {
    v: '0.31.0',
    d: '27 Dec 2026',
    big: [
      'Brew school: beans stay good longer than we said, at least 3 months in a closed bag',
      'New in Special brewers: Orea'
    ],
    list: ['Less empty space under the page titles', 'Brew school opens with only the lessons and Extras']
  },
  {
    v: '0.30.0',
    d: '27 Dec 2026',
    big: ['My Brews: one card per coffee, with every method you used for it below the name'],
    list: ['Tap a method to see all your brews with it, or Brew to start it right away']
  },
  {
    v: '0.29.0',
    d: '27 Dec 2026',
    big: [
      'Brew school is now six short lessons, from your first cup to fixing the taste',
      'New in Brew school: make your own syrup and cold foam'
    ],
    list: ['Iced matcha latte: a link to the cold foam', '“Coffee tastes off?” takes you straight to what to change']
  },
  {
    v: '0.28.0',
    d: '27 Dec 2026',
    big: [
      'Brew school: seven short pages about beans, grinding, water, tasting and what to buy first',
      'Brew school opens with three clear choices: Methods, Good to know and Fix the taste'
    ],
    list: [
      'Grinding shows where to start on your own grinder',
      'Setup: no grinder yet? “Set yours” opens the grinder search',
      'Setup: the grind setting opens right below Grind'
    ]
  },
  {
    v: '0.27.3',
    d: '26 Dec 2026',
    list: ['Find coffee outside the Netherlands: our hello stays until you tap “Got it”']
  },
  {
    v: '0.27.2',
    d: '26 Dec 2026',
    list: [
      '64 coffee roasters have their own web page with their coffees, cafes and recipes, so people can find them with Google',
      'Morning Glory: the right Instagram account'
    ]
  },
  {
    v: '0.27.1',
    d: '26 Dec 2026',
    list: ['Brew school and the recipes have web pages with our drawings, so people can find them with Google']
  },
  {
    v: '0.27.0',
    d: '26 Dec 2026',
    big: [
      'Clearer text: one set of sizes on every page, and bigger titles',
      'Searching with the keyboard open: the search moves to the top, so you see more results',
      '“Buy at” opens the page of that coffee in the roaster’s shop'
    ],
    list: [
      'My equipment: your machines are small buttons too, with + Add behind them',
      'Find coffee: the number of coffees sits right under the search',
      'iPad: pages use more of the screen',
      'Recipe, grinder and machine pages: the menu is there too',
      'Brew school: a line under every heading'
    ]
  },
  {
    v: '0.26.4',
    d: '26 Dec 2026',
    list: ['Brew school: a drawing for every special brewer', 'Special brewers: a button to the maker’s website']
  },
  {
    v: '0.26.3',
    d: '26 Dec 2026',
    list: [
      'Up-to-date coffees, websites and webshops for Brandmeester’s, Espressofabriek, Grounded, Kaf, Mellow, Monks and Screaming Beans',
      'Chatwick: their coffees, sold in their cafés'
    ]
  },
  {
    v: '0.26.2',
    d: '26 Dec 2026',
    list: [
      'Log a brew tells where the amounts come from, and that changing them leaves your earlier brews alone',
      'Log a brew: go to the standard ratio with one tap'
    ]
  },
  {
    v: '0.26.1',
    d: '25 Dec 2026',
    list: [
      'Log a brew: Reset under the ratio takes coffee and water back to where they started',
      'Log a brew: the suggested temperature is easier to read',
      'iPad: the steps on top are closer together'
    ]
  },
  {
    v: '0.26.0',
    d: '25 Dec 2026',
    big: [
      'Brew school, in the menu: how each method works, and how to fix the taste',
      'Special brewers: from the siphon and the 9Barista to new inventions like muq.'
    ],
    list: ['Brew school has a box for your suggestions']
  },
  {
    v: '0.25.1',
    d: '25 Dec 2026',
    list: [
      'Seven more matcha brands to pick from: Chun, Matcha Next Door, MICHI, MOMO, Namacha, SHIN and Unmatched',
      'New contact address: hello@cupgrade.app'
    ]
  },
  {
    v: '0.25.0',
    d: '25 Dec 2026',
    big: [
      'Brewing is clearer: the steps are on top, and the button to go on is always at the bottom right',
      'Share Cupgrade, in the menu: show a QR code or send the link to a friend'
    ],
    list: [
      'Beginner’s guides and Brew with guidance have Back and Next in the same place',
      'Pulling the page up no longer opens the next step; use the button or swipe sideways'
    ]
  },
  {
    v: '0.24.3',
    d: '25 Dec 2026',
    list: [
      'The area above the logo bar is green in Safari, no longer white',
      'The logo bar stays in place when you pull the page down'
    ]
  },
  {
    v: '0.24.2',
    d: '25 Dec 2026',
    list: [
      'The cup in the app icon is a bit larger and better centred. To see it on your home screen, add the app again'
    ]
  },
  {
    v: '0.24.1',
    d: '25 Dec 2026',
    list: [
      'Beginner’s guides: coffee is always in whole grams',
      'My equipment: the machine you chose is black, like your methods'
    ]
  },
  {
    v: '0.24.0',
    d: '25 Dec 2026',
    list: [
      '21 more espresso machines with one group, such as Slayer, Synesso, Sanremo and Victoria Arduino',
      'Your phone no longer “corrects” names of coffees, grinders and machines while you search'
    ]
  },
  {
    v: '0.23.0',
    d: '24 Dec 2026',
    big: [
      'My Brews by coffee: see what to brew today, with the suggested change, and start it with one tap',
      'Tap a coffee to see all your brews of it, what you changed and how it tasted',
      'More than one espresso or filter machine? Add them all in My equipment and pick one in Setup'
    ],
    list: ['My equipment: an × clears your filter machine', 'The old list is still there under “By date”']
  },
  {
    v: '0.22.5',
    d: '24 Dec 2026',
    list: ['A calmer home screen: the link to all recipes and grinder settings is now under Menu › Settings']
  },
  {
    v: '0.22.4',
    d: '24 Dec 2026',
    list: [
      'Removing a machine now really forgets it: add it again and you start with an empty search',
      'Privacy: we now also count the type of device, the website you came from and errors in the app, still without names'
    ]
  },
  { v: '0.22.3', d: '24 Dec 2026', list: ['Pages with starting settings for each grinder and coffee machine'] },
  {
    v: '0.22.2',
    d: '24 Dec 2026',
    list: [
      'Espresso machine and Filter machine: the search opens straight away, so you can start typing',
      'Brew: “Brew with guidance” stays in view while you scroll the instructions',
      'Fixed: the “Next” bar covered the last line of the instructions, and stayed on screen during the guided steps'
    ]
  },
  {
    v: '0.22.0',
    d: '24 Dec 2026',
    big: [
      'Filter machines: pick yours, like a Moccamaster, Fellow Aiden, Sage or Wilfa, and get steps and tips that fit it',
      'A basic filter machine? Choose “Generic filter machine” to get more out of it'
    ],
    list: [
      'Moccamaster is now called Filter machine. Your saved brews stay the same',
      'A copyright notice under Menu › Settings'
    ]
  },
  {
    v: '0.21.1',
    d: '24 Dec 2026',
    list: ['Advice for 13 more espresso machines, such as Flair, ROK, Ascaso, Profitec and Meticulous']
  },
  {
    v: '0.21.0',
    d: '24 Dec 2026',
    big: [
      'Espresso advice that fits your machine: how to heat it up, where to set the temperature and how to save your shot',
      'Bean-to-cup machines have their own simple steps: strength, amount and grind'
    ],
    list: [
      'Starting grinds for built-in Sage grinders now follow the maker',
      'Set your machine in My equipment to see its advice',
      'Your espresso machine is now remembered after you close the app'
    ]
  },
  {
    v: '0.20.1',
    d: '24 Dec 2026',
    list: [
      'The orange button now says “Start brew ›”, and the tabs stay in the same place',
      'Log a brew has the same orange button to go from Setup to Brew'
    ]
  },
  {
    v: '0.20.0',
    d: '23 Dec 2026',
    big: ['Tips now suggest one change at a time, and say why', '28 more grinders, each with settings for your method'],
    list: [
      'Used the tip from last time? One tap tells us if the cup was better',
      '“Start brewing ›” shows the way from Setup to the brew',
      'A quiet reminder when a brew is saved only on this phone',
      'Coffees in stock are checked every week, where the shop allows it',
      'Small orange text is easier to read, and pop-ups look calmer',
      'Every recipe has its own web page, easy to share or find'
    ]
  },
  {
    v: '0.19.6',
    d: '23 Dec 2026',
    list: ['Recipe suggestions: you can close the “Something new?” line, and it shows up less often']
  },
  {
    v: '0.19.5',
    d: '23 Dec 2026',
    list: [
      'A shorter menu: country and units, release notes and privacy are now under Settings',
      'Settings: add Cupgrade to your home screen',
      'The cup in the app icon and the opening animation sits a little more to the left'
    ]
  },
  {
    v: '0.19.4',
    d: '23 Dec 2026',
    list: [
      'Cupgrade feels faster: buttons react at once, and it opens sooner on slow internet',
      'Going back returns to where you were on the page',
      'Smoother swipe back in the home-screen app on iPhone and iPad'
    ]
  },
  {
    v: '0.19.3',
    d: '23 Dec 2026',
    list: ['Log in and Create account each have their own page, so your phone can fill in and save your login']
  },
  {
    v: '0.19.2',
    d: '23 Dec 2026',
    list: [
      'Cold brew is no longer in the list of methods. The cold recipes are still under AeroPress and French press',
      'Usage stats show which methods and recipes are opened, started and finished'
    ]
  },
  { v: '0.19.1', d: '23 Dec 2026', list: ['The cup in the app icon and the opening animation is better centred'] },
  {
    v: '0.19.0',
    d: '23 Dec 2026',
    list: [
      'Roasters from your own country now come first',
      'Add to home screen: the steps now match your iPhone',
      'Menu › Settings › Country and units: change your country, or switch between °C and °F',
      'Find coffee: filter by the country of the roaster'
    ]
  },
  {
    v: '0.18.0',
    d: '23 Dec 2026',
    list: [
      'Now and then a short question or tip on the home screen, never more than one per visit',
      'Recipe suggestions: something new to try once you have made a few brews',
      'Rate Cupgrade and share it with a friend'
    ]
  },
  {
    v: '0.17.4',
    d: '23 Dec 2026',
    list: [
      'The app opens without internet again, once you have opened it online',
      'Espresso: a shot that is just right now says “Dialled in!”',
      'Back to Black: a link to their website and up-to-date coffees',
      'Backup files are now called cupgrade-backup'
    ]
  },
  {
    v: '0.17.3',
    d: '23 Dec 2026',
    list: [
      'Signing in: the email box now works with the login saved on your phone',
      'An eye in the password box shows or hides your password',
      'Espresso recipes: the ratio and the arrow are on the same level'
    ]
  },
  { v: '0.17.2', d: '23 Dec 2026', list: ['The cup in the logo and the app icon is now white'] },
  {
    v: '0.17.1',
    d: '23 Dec 2026',
    list: [
      'A bigger logo',
      'The opening animation is smoother: the arrow fills the screen, then the app opens',
      'All arrows in the app now have the shape of the arrow in the cup'
    ]
  },
  {
    v: '0.17.0',
    d: '23 Dec 2026',
    big: ['Sweet Spot is now called Cupgrade: same app, new name', 'A new logo and a new opening animation'],
    list: [
      'The vote for the app icon is closed, thanks for helping',
      'New address: cupgrade.app. Sign in there (Menu › My account) to see your saved brews, and add the app to your home screen again'
    ]
  },
  {
    v: '0.16.0',
    d: '23 Dec 2026',
    big: ['Made for iPad: bigger text, bigger timers, and two columns when you turn it sideways'],
    list: [
      'Brew with guidance on an iPad: the buttons keep their place from the first step to the last',
      'Fixed: Log a brew could show a different amount than the one it saved',
      'Fixed: egg and coconut coffee showed a loose ratio box'
    ]
  },
  {
    v: '0.15.1',
    d: '22 Dec 2026',
    list: [
      'Search boxes glide up smoothly, and only as far as needed',
      'My equipment: “+ Add” sits behind your last method again once you have added one'
    ]
  },
  {
    v: '0.15.0',
    d: '22 Dec 2026',
    big: [
      '11 more roasters, like Rush Rush, Caffènation and Wakuli',
      '16 more matcha brands, also from the supermarket',
      'Search lists: tap outside to cancel, and the list stays clear of the keyboard'
    ],
    list: [
      'Coffees added for La Cabra, The Barn, Coffee Collective, Tim Wendelboe, Flying Frog, Untitled Coffee and BRYG',
      'The roast now comes from each coffee, not from the roaster',
      'Matcha: better suggestions when yours tastes bitter, grassy or dull',
      'A new matcha icon',
      'My account is now only in the menu'
    ]
  },
  {
    v: '0.14.1',
    d: '22 Dec 2026',
    list: [
      'Search lists stay above the keyboard, so you can reach the last option',
      'Tapping twice no longer zooms in',
      'Matcha: a more compact setup screen, and “Start the timer” is now a step',
      'Brew with guidance: the buttons stay in the same place when you finish',
      'Fixed: the menu could open twice'
    ]
  },
  {
    v: '0.14.0',
    d: '22 Dec 2026',
    big: [
      'Matcha: make 1, 1.5 or 2 cups, see all steps at once, and get the recipe your brand suggests',
      'Log a brew: start new, or repeat one of your last 3 brews with one tap',
      'AeroPress champions: find similar coffees you can buy now',
      'My equipment: just type, we fix spelling and put it in the right place'
    ],
    list: [
      'Saved brews: edit, delete and close are icons at the top, and Brew again is up there too',
      'Log a brew: tips sit next to the wheel they belong to',
      'Home: a short line under each title',
      'Championships: 2027 is on the list, with the Instagram of some winners',
      'Fixed: swiping back on an iPhone could go back two pages',
      'New: this page with release notes'
    ]
  },
  {
    v: '0.13.0',
    d: '22 Dec 2026',
    big: [
      'Matcha: three recipes with a whisk timer',
      'AeroPress champions: the winners since 2008 and how to brew something similar'
    ],
    list: [
      'Log a brew: tabs Setup, Brew and Result',
      'Search your espresso machine in My equipment',
      'Find coffee scrolls faster'
    ]
  },
  {
    v: '0.12.0',
    d: '21 Dec 2026',
    big: ['Log a brew now works like a recipe, with scroll wheels'],
    list: ['Find coffee is tidier']
  },
  {
    v: '0.11.0',
    d: '21 Dec 2026',
    list: ['New order on the home screen', 'Clearer recipe names', 'Recipes in three steps: Setup, Brew, Result']
  },
  {
    v: '0.10.0',
    d: '21 Dec 2026',
    big: [
      'Find coffee: search hundreds of coffees from Dutch roasters',
      'A page for every roaster, with cafes and opening hours'
    ],
    list: ['A menu at the top right for every page']
  },
  {
    v: '0.9.20 to 0.9.23',
    d: '21 Dec 2026',
    list: [
      'Espresso machines with a built-in grinder',
      'The water wheel no longer changes your coffee amount',
      'Better starting amounts for AeroPress'
    ]
  },
  {
    v: '0.9.2 to 0.9.19',
    d: '21 Dec 2026',
    list: [
      'Brew with guidance: all steps in one list with a timer',
      'Pick your coffee first, and the roast follows',
      'Use the amounts of your last brew with one tap',
      'Add brew methods that are not in our list'
    ]
  },
  { v: '0.9.1', d: '20 Dec 2026', list: ['A shorter welcome', 'A reminder to back up your brews with a free account'] },
  {
    v: '0.9.0',
    d: '20 Dec 2026',
    list: [
      'First beta version',
      'Recipes for espresso, V60, AeroPress, Moccamaster, French press and phin',
      'Beginner’s guides',
      'Dial in espresso shot by shot',
      'New drawings for every method'
    ]
  }
];
function renderNotes() {
  track('notes_open', {});
  app.innerHTML = `<section class="band rhead"><div class="wrap"><h1>Release notes</h1><p class="by">What changed in Cupgrade, newest first</p></div></section>
  <section class="band"><div class="wrap rnp" data-raw>${RELNOTES.map(r => `<h2>${esc(r.v)} <small>${esc(r.d)}</small></h2><ul>${[...(r.big || []), ...(r.list || [])].map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</div></section>`;
}
const vcmp = (a, b) => {
  const x = String(a).split('.'),
    y = String(b).split('.');
  for (let i = 0; i < 3; i++) {
    const d = (+x[i] || 0) - (+y[i] || 0);
    if (d) return d;
  }
  return 0;
};
/* pop-up for people who come back after an update: the biggest changes since their last visit, 4 at most. True when it shows */
function whatsNew() {
  const K = 'ss.rel',
    force = /[?&]news\b/.test(location.search),
    set = () => {
      try {
        localStorage.setItem(K, APPV);
      } catch (e) {}
    };
  let seen = '';
  try {
    seen = localStorage.getItem(K) || '';
  } catch (e) {
    return false;
  }
  if (!force) {
    if (navigator.webdriver || view !== 'home') return false;
    if (sessionStorage.getItem('ss.upd')) return false; /* updated during this visit: tell them next time */
    if (needsSetup() || (!seen && visitCount() < 2 && !S.brews.length)) {
      set();
      return false;
    } /* new here: nothing to catch up on */
    if (seen === APPV || welcomeOpen() || document.querySelector('.modal')) return false;
  }
  const from = force ? '0.13.0' : seen || '0.13.0',
    L = RELNOTES.filter(r => r.big && vcmp(r.v, from) > 0)
      .flatMap(r => r.big)
      .slice(0, 4);
  if (!L.length) {
    set();
    return false;
  }
  const m = document.createElement('div');
  m.className = 'modal';
  m.id = 'news';
  m.setAttribute('role', 'dialog');
  m.setAttribute('aria-modal', 'true');
  m.setAttribute('aria-labelledby', 'newsh');
  m.innerHTML = `<div class="mbox news"><p id="newsh">New since your last visit</p><ul>${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul><button type="button" class="btn" id="newsok">Got it</button><button type="button" class="btn alt" id="newsall">See full list of changes</button></div>`;
  const done = a => {
      set();
      m.remove();
      document.removeEventListener('keydown', key);
      removeEventListener('hashchange', gone);
      track('news_close', { a });
      if (a === 'all') location.hash = 'release-notes';
    },
    key = e => {
      if (e.key === 'Escape') done('ok');
    },
    gone = () => done('nav');
  m.addEventListener('click', e => {
    if (e.target === m || e.target.closest('#newsok')) done('ok');
    else if (e.target.closest('#newsall')) done('all');
  });
  document.addEventListener('keydown', key);
  addEventListener('hashchange', gone);
  document.body.appendChild(m);
  focusBox(m);
  track('news_seen', { n: L.length });
  return true;
}
