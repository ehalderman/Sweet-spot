// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Website, Instagram, shops and opening hours of roasters

/* Roaster details for Find coffee (21 Dec 2026): website, Instagram and shops.
   Shop addresses and opening hours come from European Coffee Trip cafe listings, checked 21 Dec 2026. Hours change, so the page links each address to Maps.
   Hours: "Mo-Fr 8-16; Sa-Su 9-17"; days left out are closed. */
const RINFO_D = '21 Dec 2026';
const H = t => {
  const D = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    o = Array(7).fill('-'),
    f = x => {
      const [h, m] = String(x).split(':');
      return h.padStart(2, '0') + ':' + (m || '00');
    };
  String(t || '')
    .split(';')
    .map(x => x.trim())
    .filter(Boolean)
    .forEach(seg => {
      const [d, r] = seg.split(' '),
        [a, b] = d.split('-'),
        i = D.indexOf(a),
        j = b ? D.indexOf(b) : i,
        [s, e] = r.split('-');
      for (let k = i; k <= j; k++) o[k] = f(s) + '-' + f(e);
    });
  return o;
};
const S_ = (n, a, c, h) => ({ n, a, c, h: h ? H(h) : null });
const RINFO = {
  '19grams': { web: 'https://19grams.coffee', ig: '19grams.coffee' },
  'Five Elephant': { web: 'https://fiveelephant.com' },
  'Fjord Coffee Roasters': { web: 'https://fjord-coffee.de', ig: 'fjord.coffee' },
  'Father Carpenter': { web: 'https://fathercarpenter.com', ig: 'father.carpenter' },
  Röststätte: { web: 'https://www.roeststaette.com', ig: 'roeststaetteberlin' },
  Elbgold: { web: 'https://www.elbgold.com' },
  'Public Coffee Roasters': { web: 'https://www.publiccoffeeroasters.com' },
  'Nord Coast Coffee Roastery': { web: 'https://www.nordcoast-coffee.de', shop: 'https://nordcoast-coffee.shop' },
  'Playground Coffee': { web: 'https://www.playground-coffee.com', ig: 'playgroundcoffee' },
  Heilandt: { web: 'https://www.heilandt.de', ig: 'heilandt' },
  'Ernst Kaffeeröster': { web: 'https://www.ernst-kaffee.de', ig: 'ernstkaffeeroester' },
  'Hoppenworth & Ploch': { web: 'https://hoppenworth-ploch.de', ig: 'hoppenworthundploch' },
  'Man Versus Machine': { web: 'https://mvsm.coffee', ig: 'manversusmachine' },
  Wildkaffee: { web: 'https://wild-kaffee.com', ig: 'wildkaffee' },
  'Günter Coffee Roasters': { web: 'https://guentercoffee.com', ig: 'guenter.coffee' },
  Mókuska: { web: 'https://mokuska-caffe.de', ig: 'mokuskacaffe' },
  'Franz Morish': { web: 'https://www.franzmorish.de' },
  'Deppe & Co': { web: 'https://deppeundco.de', ig: 'deppeundco' },
  'Naft Coffee Roasters': { web: 'https://www.naft.coffee', ig: 'naft_coffeeroasters' },
  'Boo Coffee Roasters': { web: 'https://boocoffeeroasters.com', ig: 'boocoffeeroasters' },
  'Jolicoeur Coffee Roasters': { web: 'https://jolicoeurcoffee.be', ig: 'jolicoeurcoffee' },
  'Drip Coffee': { web: 'https://www.dripcoffee.be', ig: 'dripcoffee.be' },
  'Gust Coffee Roasters': { web: 'https://gust.coffee', ig: 'gustcoffeeroasters' },
  'Dees Koffie': { web: 'https://deeskoffie.be', ig: 'dees.koffie' },
  'Kolonel Coffee': { web: 'https://kolonelcoffee.be', ig: 'kolonelcoffee' },
  'NAGA Coffee': { web: 'https://naga.coffee', ig: 'nagaspecialtycoffee' },
  'MOK Coffee': { web: 'https://mokcoffee.be', ig: 'mok_coffee' },
  'Café Velvet': { web: 'https://www.cafevelvet.co', ig: 'cafevelvetcoffee' },
  'Andy Roasters': { web: 'https://andy-roasters.be', ig: 'andyroasters' },
  'Parlor Coffee Roasters': { web: 'https://www.parlor.coffee', ig: 'parlor.coffee' },
  'Black Potion Coffee': { web: 'https://blackpotioncoffee.com', ig: 'blackpotion_coffee' },
  'Madmum Coffee Roasters': { web: 'https://www.madmumcoffee.be', ig: 'madmumcoffee' },
  'Matubu Coffee Roastery': { web: 'https://matubucoffee.be', ig: 'matubucoffee' },
  '2:AM Coffee': { web: 'https://www.2amcoffee.be', ig: '2.am.coffee' },
  Cuperus: { web: 'https://www.cuperuskoffie.be', ig: 'cuperuscoffee' },
  'OR Coffee Roasters': {
    web: 'https://www.orcoffee.be',
    shop: 'https://www.orcoffee.be/collections/specialty-coffee',
    ig: 'orcoffeeroasters'
  },
  Torrefactory: {
    web: 'https://torrefactory.coffee',
    shop: 'https://torrefactory.coffee/collections/meilleur-cafe-en-grain',
    ig: 'torrefactory'
  },
  'Rush Rush': {
    web: 'https://www.rushrush.be',
    shop: 'https://www.rushrush.be/collections/coffee',
    ig: 'rushrushcoffee',
    shops: [S_('Rush Rush', 'Lange Altaarstraat 29', 'Antwerp', 'Mo-Fr 8-16; Sa-Su 9-16')]
  },
  Caffènation: {
    web: 'https://caffenation.be',
    ig: 'caffenation_coffee',
    shops: [S_('Caffènation Amsterdam', 'Warmondstraat 120', 'Amsterdam', 'Mo-Fr 8-17; Sa-Su 9-17')]
  },
  'Bonanza Coffee Roasters': {
    web: 'https://www.bonanzacoffee.de',
    ig: 'bonanzacoffee',
    shops: [
      S_('Bonanza', 'Adalbertstraße 70', 'Berlin', 'Mo-Fr 9-18; Sa-Su 10-18'),
      S_('Bonanza', 'Oderberger Straße 35', 'Berlin', 'Mo-Fr 9-18; Sa-Su 10-18'),
      S_('Bonanza', 'Alte Schönhauser Straße 15', 'Berlin', 'Mo-Fr 9-18; Sa-Su 10-18'),
      S_('Bonanza', 'Jägerstraße 58-60', 'Berlin', 'Mo-Fr 9-18; Sa-Su 10-18')
    ]
  },
  Koppi: { web: 'https://koppi.se', ig: 'koppi_roasters' },
  'Drop Coffee': { web: 'https://dropcoffee.com', ig: 'dropcoffeeroasters' },
  Wakuli: {
    web: 'https://www.wakuli.com',
    shop: 'https://www.wakuli.com/collections/koffiebonen',
    ig: 'wakulicoffee',
    shops: [S_('Wakuli Linnaeusstraat', 'Linnaeusstraat 237a', 'Amsterdam', 'Mo-Fr 7-18; Sa-Su 8-18')]
  },
  'Five Ways Coffee Roasters': {
    web: 'https://fivewayscoffee.com',
    shop: 'https://fivewayscoffee.com/collections/coffee',
    ig: 'fivewayscoffee',
    shops: [
      S_('Five Ways Boerhaaveplein', 'Boerhaaveplein 3', 'Amsterdam', 'Mo-Fr 8-17; Sa-Su 9-18'),
      S_('Five Ways Kinkerstraat', 'Kinkerstraat 186', 'Amsterdam', 'Mo-Fr 7:30-16:30; Sa-Su 8:30-17:30')
    ]
  },
  'Chatwick Coffee Roasters': {
    web: 'https://www.chatwickcoffee.nl/coffee-offering',
    cafeOnly: 1,
    ig: 'chatwickcoffee',
    shops: [
      S_('Chatwick Breda', 'Nieuwe Ginnekenstraat 22', 'Breda', 'Mo-Su 8:30-16'),
      S_('Chatwick Den Bosch', 'Achter het Stadhuis 16-A', 'Den Bosch', 'Mo 8:30-16; We-Th 8:30-16; Fr-Su 8:30-16:30')
    ]
  },
  'Sprout Coffee Roasters': {
    web: 'https://sproutcoffeeroasters.art',
    shops: [S_('Sprout', 'Gasfabriek 5', 'Eindhoven', 'Mo-Su 10-16')]
  },
  'Moyee Coffee': { web: 'https://www.moyeecoffee.com', shop: 'https://www.moyeecoffee.com/nl/shop' },
  'Boot Koffie': {
    web: 'https://www.bootkoffie.nl',
    ig: 'bootkoffie',
    shops: [S_('Boot Koffie', 'Laanstraat 49', 'Baarn', 'Mo 11-17:30; Tu-Fr 8:30-17:30; Sa 9-17')]
  },
  'La Cabra': { web: 'https://www.lacabra.com', ig: 'lacabracoffee' },
  'The Barn': { web: 'https://thebarn.de', ig: 'thebarnberlin' },
  'Coffee Collective': { web: 'https://coffeecollective.dk', ig: 'coffeecollectif' },
  'Tim Wendelboe': { web: 'https://timwendelboe.no', ig: 'timwendelboe' },
  Friedhats: {
    web: 'https://friedhats.com',
    ig: 'friedhats',
    shops: [S_('Friedhats FUKU Café', 'Bos en Lommerweg 136 HS', 'Amsterdam', 'Mo-Fr 8-16; Sa-Su 9-17')]
  },
  'Manhattan Coffee Roasters': { web: 'https://www.manhattancoffeeroasters.com', ig: 'manhattancoffeeroasters' },
  Bocca: {
    web: 'https://bocca.nl',
    shop: 'https://bocca.nl/shop/coffee',
    ig: 'bocca.espressobar',
    shops: [S_('Bocca Coffee', 'Kerkstraat 96-98', 'Amsterdam', 'Mo-Fr 8-18; Sa-Su 9-18')]
  },
  Lot61: {
    web: 'https://lot61.com',
    shop: 'https://lot61.com/collections/all',
    ig: 'lot61coffee',
    shops: [S_('LOT61', 'Kinkerstraat 112', 'Amsterdam', 'Mo-Fr 8-18; Sa-Su 9-18')]
  },
  'Rum Baba': {
    web: 'https://www.rumbaba.nl',
    ig: 'rumbaba33',
    shops: [S_('Rum Baba', 'Pretoriusstraat 15', 'Amsterdam', 'Mo-Th 7:30-16:30; Fr 7:30-17; Sa 8-17; Su 8:30-17')]
  },
  'White Label Coffee': {
    web: 'https://whitelabelcoffee.nl',
    shop: 'https://whitelabelcoffee.nl/shop',
    ig: 'whitelabelcoffee',
    shops: [S_('White Label Coffee West', 'Jan Evertsenstraat 136 H', 'Amsterdam', 'Mo-Fr 7:30-17:30; Sa-Su 8-17:30')]
  },
  'DAK Coffee Roasters': {
    web: 'https://www.dakcoffeeroasters.com',
    ig: 'dakcoffeeroasters',
    shops: [S_('DAK Showroom', 'Bellamyplein 16H', 'Amsterdam', 'Mo-Su 8:30-17')]
  },
  'Badeta Coffee Roasters': {
    web: 'https://badeta.nl',
    ig: 'badetacoffee',
    shops: [
      S_('Badeta De Pijp', 'Tweede van der Helststraat 18H', 'Amsterdam', 'Mo-Fr 7:30-16; Sa-Su 7:30-18'),
      S_('Badeta VanWou', 'Van Woustraat 14', 'Amsterdam', 'Mo-Su 7:30-17'),
      S_('Badeta Watergraafsmeer', 'Helmholtzstraat 37', 'Amsterdam', 'Mo-Fr 7:30-16; Sa-Su 8-16')
    ]
  },
  'Giraffe Coffee Roasters': {
    web: 'https://giraffecoffee.com',
    ig: 'giraffecoffeeroasters',
    shops: [S_('Giraffe coffee bar & academy', 'Hoogstraat 46A', 'Rotterdam', 'Mo-Su 8-17')]
  },
  'Keen Coffee': {
    web: 'https://keencoffee.com',
    ig: 'keen_coffee',
    shops: [
      S_('Keen Coffee Bar', 'Ganzenmarkt 30', 'Utrecht', 'Mo-Sa 8:30-18; Su 9-18'),
      S_('Keen Roastery Café', 'Tractieweg 93', 'Utrecht', 'Mo-Fr 8:30-17; Sa 9-15')
    ]
  },
  'Shokunin Coffee Collective': { web: 'https://shokunin.coffee', ig: 'shokunin.coffee' },
  'Ukiyo Koffie': {
    web: 'https://ukiyokoffie.com',
    ig: 'ukiyokoffie',
    cafeOnly: 1,
    shops: [S_('Ukiyo Koffie', 'Prins Hendriklaan 50A', 'Utrecht', 'Tu 11-16; Th-Fr 11-16; Su 11-16')]
  },
  SIJL: {
    web: 'https://sijl.nl',
    ig: 'sijl.nl',
    shops: [S_('SIJL', 'Gedempte Singel 15', 'Assen', 'Mo-Sa 10-17; Su 12-16')]
  },
  'Dutch Barista': { web: 'https://dutchbarista.nl', ig: 'dutchbaristacoffee' },
  Uncommon: {
    web: 'https://uncommonams.com',
    ig: 'uncommonams',
    shops: [S_('Uncommon', 'Eerste Constantijn Huygensstraat 63-H', 'Amsterdam', 'Mo-Fr 8-17; Sa-Su 9-18')]
  },
  'A Matter of Concrete': { web: 'https://amatterofconcrete.com' },
  'Black & Bloom': {
    web: 'https://blackandbloom.nl',
    ig: 'blackandbloomgroningen',
    shops: [S_('Black & Bloom', 'Oude Kijk in ’t Jatstraat 32', 'Groningen', 'Mo-Sa 9:30-17; Su 10-17')]
  },
  'Roast Factory': {
    web: 'https://www.roastfactory.nl',
    shop: 'https://www.roastfactory.nl/shop/coffee',
    ig: 'roast_factory'
  },
  'Beans&Dreams': { web: 'https://beans-dreams.com', ig: 'beans.dreams' },
  'TUKA Coffee Roasters': { web: 'https://tukacoffee.nl', ig: 'tukacoffeeroasters' },
  'Gosling Coffee': {
    web: 'https://www.goslingcoffee.com',
    shop: 'https://webshop.goslingcoffee.com',
    ig: 'gosling_coffee'
  },
  'TAS Specialty Coffee': {
    web: 'https://tascoffee.nl',
    ig: 'tasspecialtycoffee',
    shops: [S_('TAS Specialty Coffee', 'Ridderplein 33', 'Gemert', 'Mo 9-12; Tu 9-16; Sa 9-12:30')]
  },
  'Schot Coffee Roasters': {
    web: 'https://schotcoffeeroasters.nl',
    ig: 'schotcoffeeroasters',
    shops: [S_('Schot Coffee Roasters', 'Pelgrimsstraat 5C', 'Rotterdam', 'We-Sa 9-17; Su 10-17')]
  },
  'Baobab Coffee': {
    web: 'https://baobabcoffee.nl',
    ig: 'baobab.coffeeroasters',
    shops: [S_('Baobab roastery (botanical garden)', 'Poortlandplein 6', 'Delft')]
  },
  'Fancy Beans Roastery': {
    web: 'https://fancybeans.nl',
    ig: 'fancybeansnl',
    shops: [
      S_('Fancy Beans Specialty Coffee', 'Zuiderhagen 28', 'Enschede', 'Mo-Fr 8:30-16; Sa-Su 9:30-17'),
      S_('Fancy Beans Roastery', 'De Coöperatie 17a', 'Enschede', 'Th-Su 8:30-17')
    ]
  },
  'Locals Coffee Roasters': {
    web: 'https://www.locals-coffee.com',
    ig: 'localskoffie',
    shops: [
      S_('Locals Tilburg', 'Heuvelstraat 128', 'Tilburg', 'Mo-Su 9:30-17'),
      S_('Locals Breda', 'Ginnekenstraat 133', 'Breda', 'Mo-Su 9:30-17')
    ]
  },
  'Koffiebranderij de Koepoort': { web: 'https://koffiebranderijdekoepoort.nl', ig: 'koepoortkoffie' },
  'Kaf Amsterdam': {
    web: 'https://kafamsterdam.nl',
    shop: 'https://kafamsterdam.nl/pages/shop-branderij',
    ig: 'kaf_amsterdam',
    shops: [S_('KAF Amsterdam', 'Prinsengracht 158H', 'Amsterdam', 'We-Su 8-16')]
  },
  Espressofabriek: {
    web: 'https://espressofabriek.nl',
    shop: 'https://espressofabriek.nl/collections/our',
    ig: 'espressofabriek',
    shops: [
      S_('Espressofabriek Westergas', 'Pazzanistraat 5', 'Amsterdam', 'Mo-Fr 8-16; Sa-Su 9-17'),
      S_('Espressofabriek IJburg', 'IJburglaan 1489', 'Amsterdam', 'Mo-Fr 8-16; Sa-Su 9-17')
    ]
  },
  'Single Estate Coffee Roasters': {
    web: 'https://singleestatecoffee.nl',
    ig: 'singleestatecoffeeroasters',
    shops: [S_('Single Estate Coffee Roasters', 'Piet Heinstraat 15', 'The Hague', 'Mo-Su 8:30-16')]
  },
  'Stooker Specialty Coffee': { web: 'https://stookerspecialtycoffee.com' },
  'Coffee Goddess': { web: 'https://coffeegoddess.nl', ig: 'coffeegoddess.nl' },
  'Back To Black': {
    web: 'https://backtoblackcoffee.nl/en/',
    shop: 'https://backtoblackcoffee.nl/en/product-categorie/coffee-beans/',
    ig: 'backtoblackcoffee',
    shops: [
      S_('Back to Black Weteringstraat', 'Weteringstraat 48', 'Amsterdam', 'Mo-Fr 8-18; Sa-Su 9-18'),
      S_('Back to Black Van Hallstraat', 'Van Hallstraat 268', 'Amsterdam', 'Mo-Fr 8-17:30; Sa-Su 9-18')
    ]
  },
  'Miss Morrison Koffiebranderij': { web: 'https://www.missmorrison.nl', ig: '_missmorrison' },
  'Untitled Coffee': { web: 'https://www.untitledcoffee.com', ig: 'untitledcoffee_' },
  'Coffee Company': {
    web: 'https://coffeecompany.nl',
    ig: 'coffeecompany',
    about: 'Cafes all over the Netherlands',
    cafeOnly: 1
  },
  'Koffie Academie': {
    web: 'https://koffie-academie.nl',
    ig: 'koffieacademie',
    cafeOnly: 1,
    shops: [S_('Koffie Academie', 'Overtoom 95', 'Amsterdam')]
  },
  'Flying Frog': {
    web: 'https://flyingfrogcoffee.com',
    shop: 'https://flyingfrogcoffee.com/coffee',
    ig: 'flyingfrog.coffee'
  },
  'Mellow Coffee Roasters': {
    web: 'https://mellowcoffeeroasters.com',
    shop: 'https://mellowcoffeeroasters.com/collections/all',
    ig: 'mellowcoffeeroasters'
  },
  'Monks Coffee Roasters': {
    web: 'https://monkscoffee.nl',
    shop: 'https://monkscoffee.nl/collections/medium-and-dark-roast-coffees',
    ig: 'monks_coffee_roasters',
    about: 'Their café has closed',
    shops: [S_('Monks roastery', 'Westhavenweg 63D', 'Amsterdam', 'We 10-13')]
  },
  'BRYG Coffee': {
    web: 'https://brygcoffee.com',
    shop: 'https://brygcoffee.com/store-2/',
    about: 'Formerly Ikigai Coffee'
  },
  'Grounded Coffee': {
    web: 'https://www.groundedcoffee.nl',
    shop: 'https://www.groundedcoffee.nl/collections/coffee',
    ig: 'grounded.coffee',
    shops: [S_('Grounded', 'Proveniersstraat 46b', 'Rotterdam', 'Mo-Fr 8:30-16; Sa-Su 9-17')]
  },
  '30ml Coffee Roasters': {
    web: 'https://shop.30ml.nl',
    ig: '30mlcoffeeroasters',
    shops: [
      S_('30ML Nachtegaalstraat', 'Nachtegaalstraat 61', 'Utrecht', 'Mo-Fr 8-17; Sa 9-17; Su 10-17'),
      S_('30ML Leidsche Rijn', 'Grauwaartsingel 370', 'Utrecht', 'Mo-Sa 9-17; Su 10-17'),
      S_('30ML Tilburg', 'Oude Markt 5', 'Tilburg', 'Mo-Sa 8-17; Su 10-17')
    ]
  },
  'MOTO Coffee': { web: 'https://motocoffee.nl', ig: 'motocoffeeshots' },
  'Independent Coffee Roasters': {
    web: 'https://www.independentcoffee.nl',
    ig: 'independentcoffeeroasters',
    shops: [S_('Independent Coffee Roasters', 'Steenweg 53', 'Sittard', 'Sa 10-16')]
  },
  Ripsnorter: {
    web: 'https://ripsnorter.nl',
    ig: 'ripsnortercoffee',
    shops: [S_('Ripsnorter', 'Mariniersweg 65', 'Rotterdam', 'Mo-Su 8-16')]
  },
  'Screaming Beans': {
    web: 'https://www.screamingbeans.nl',
    shop: 'https://www.screamingbeans.nl/collections/coffee',
    ig: 'screamingbeans',
    shops: [
      S_('Screaming Beans Waterlooplein', 'Waterlooplein 129', 'Amsterdam', 'Mo-Sa 8-18; Su 9-18'),
      S_('Screaming Beans Runstraat', 'Runstraat 6', 'Amsterdam', 'Mo-Fr 8-18; Sa-Su 9-18')
    ]
  },
  'Branderij Luijendijk': { web: 'https://www.branderij-luijendijk.nl', ig: 'branderijluijendijk' },
  Koffiestation: { web: 'https://www.koffiestation.nl', ig: 'koffiestation' },
  'Morning Glory Coffee Roasters': { web: 'https://www.morningglorycoffee.nl', ig: 'morningglorycoffeeroasters' },
  'Kolibri Coffee Roasters': { web: 'https://kolibricoffee.com' },
  'Man Met Bril Koffie': {
    web: 'https://shop.manmetbrilkoffie.com',
    ig: 'manmetbrilkoffie',
    shops: [
      S_('Man Met Bril Koffie', 'Vijverhofstraat 70', 'Rotterdam', 'Mo-Su 8-17'),
      S_('Man Met Bril Koffie Hotel', 'Linker Rottekade 12', 'Rotterdam', 'Mo-Fr 7-17; Sa-Su 8-18')
    ]
  },
  'Brandmeester’s': {
    web: 'https://www.brandmeesters.nl',
    shop: 'https://shop.brandmeesters.nl/koffie/',
    about: 'Roastery in Boesingheliede',
    ig: 'brandmeesters',
    shops: [S_('Brandmeesters', 'Maasstraat 84', 'Amsterdam', 'Mo-Su 8-17')]
  }
};
