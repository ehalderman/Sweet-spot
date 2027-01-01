// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Roasters and their coffees

/* Roasters. Dutch coffees were read straight from each roaster's own webshop on 19 Dec 2026 (in-stock coffees only).
   co is the roaster's country; left out = NL. Coffees are [name, origin]. Line-ups change often: people can add their own, and the shared `catalog` in the database adds more. */
const NL = '19 Dec 2026',
  NL3 = '22 Dec 2026';
const EXTRA = {
  'Flying Frog': {
    city: 'Amsterdam',
    d: '22 Dec 2026',
    c: [
      ['Apple Explosion', 'Huila, Colombia', 1, 'light'],
      ['Abordage', 'Caldas, Colombia', 1, 'light'],
      ['Papáyo', 'Huila, Colombia', 1, 'light'],
      ['Zenafina Decaf', 'Risaralda, Colombia, decaf', 1, 'light'],
      ['Shyira', 'Rwanda', 1, 'light'],
      ['Lauriniña', 'Guatemala', 1, 'light'],
      ["Bourbon a l'Ecluse", 'Huila, Colombia', 1, 'light'],
      ['Mystery Toad', '', 1, 'light'],
      ['Nomen Nescio', 'Santa Ana, El Salvador', 1, 'light'],
      ["Maragogype's Child", 'Santa Ana, El Salvador', 1, 'light'],
      ['OJ 96', 'Santa Ana, El Salvador', 1, 'light'],
      ['Moonshine', 'Santa Ana, El Salvador', 1, 'light']
    ]
  },
  'Untitled Coffee': { city: 'Groningen', d: '22 Dec 2026', c: [['Dream Purpose Juan Jimenez', 'Huila, Colombia', 1]] },
  'BRYG Coffee': {
    city: 'Deventer',
    d: '22 Dec 2026',
    c: [
      ['Flow Blend', 'espresso blend', 1, 'espresso'],
      ['Lagom Blend', 'espresso blend', 1, 'espresso'],
      ['Ethiopia Washed Decaf', 'Ethiopia, decaf', 1],
      ['Ethiopia Limu Kottaa Co-op Washed', 'Limu, Ethiopia', 1],
      ['Ethiopia Tigist Abyot Natural', 'Ethiopia', 1],
      ['Nicaragua Finca Santa Isabel Washed', 'Jinotega, Nicaragua', 1]
    ]
  },
  'Keen Coffee': {
    city: 'Utrecht',
    c: [
      ['Bella Vista', 'Huila, Colombia'],
      ['Mahembe', 'Rwanda'],
      ['Delmar Salas', 'West Valley, Costa Rica'],
      ['Zarcero', 'Costa Rica'],
      ['Bombe', 'Sidama, Ethiopia'],
      ['Cañafistol', 'Santa Bárbara, Colombia'],
      ['Byron Rodriguez', 'Nicaragua'],
      ['Halo', 'Gedeb, Ethiopia'],
      ['Gakuyu', 'Nyeri, Kenya'],
      ['El Jardín', 'Antioquia, Colombia'],
      ['Bensa Bombe', 'Sidamo, Ethiopia'],
      ['Utrg Koffie', 'West Java, Indonesia'],
      ['Mooleh Manay', 'Coorg, India'],
      ['Roasters Choice', ''],
      ['Jaguara', 'Brazil'],
      ['Frinsa', 'Indonesia'],
      ['Blend du Mondial', 'blend'],
      ['Nueva Florida', 'Satipo, Peru'],
      ['Jukia Park', 'Uganda'],
      ['Popayán Decaf', 'Colombia, decaf']
    ]
  },
  'Screaming Beans': {
    city: 'Amsterdam',
    d: '26 Dec 2026',
    c: [
      ['Haru Wachu', 'Guji, Ethiopia', 0],
      ['Hidardo', 'Ocotepeque, Honduras', 0, 'light'],
      ['Jaguarundi', 'Colombia', 0, 'light'],
      ['Chelbessa', 'Ethiopia', 0, 'light'],
      ['Suke Q', 'Ethiopia', 0, 'light'],
      ['Whisper Blend', 'Ethiopia & Colombia, blend', 1, 'espresso'],
      ['Decaf Mexico', 'Mexico, decaf', 0, 'espresso'],
      ['El Mandarino', 'Honduras', 0, 'light']
    ]
  },
  Espressofabriek: {
    city: 'Amsterdam',
    d: '26 Dec 2026',
    c: [
      ['Espresso Roast Brazil Fazenda Salto', 'Brazil', 1, 'espresso'],
      ['Espresso Roast Guatemala Las Flores', 'Guatemala', 1, 'espresso'],
      ['Espresso Roast Colombia El Bombo Mujeres', 'Colombia', 0, 'espresso'],
      ['Filter Roast Burundi Masha', 'Burundi', 1, 'light'],
      ['Decaf Espresso Roast Colombia Santander', 'Santander, Colombia, decaf', 1, 'espresso'],
      ['Espresso Roast Uganda Various', 'Uganda', 1, 'espresso']
    ]
  },
  'Schot Coffee Roasters': {
    city: 'Rotterdam',
    c: [
      ['Christmas Special Liberica', 'Indonesia'],
      ['Peru San Ignacio Decaf', 'San Ignacio, Peru, decaf'],
      ['Peru Oscar Vilchez Geisha', 'Cusco, Peru'],
      ['Bolivia Lucía Núñez Geisha', 'Muñecas, Bolivia'],
      ['Kenya Sakami SL28 Washed', 'Trans Nzoia, Kenya'],
      ['Ethiopia Dimtu Natural', 'Guji, Ethiopia'],
      ['Ethiopia Sasaba Washed', 'Guji, Ethiopia'],
      ['Tanzania Acacia Hills Kent', 'Ngorongoro, Tanzania'],
      ['Ecuador El Dorado Wush Wush Natural', 'Loja, Ecuador'],
      ['Colombia La Macarena Decaf', 'Colombia, decaf'],
      ['Peru Blanca Padilla Geisha', 'San Ignacio, Peru'],
      ['Peru Hugo Pareja SL09', 'Cusco, Peru'],
      ['Colombia Jesús Cerón', 'Nariño, Colombia'],
      ['Colombia Marcel Ordoñez Pink Bourbon', 'Nariño, Colombia'],
      ['Brazil Dulce', 'Paraná, Brazil']
    ]
  },
  'Monks Coffee Roasters': {
    city: 'Amsterdam',
    d: '26 Dec 2026',
    c: [
      ['Christmas Blend', 'blend', 1],
      ['The Black Sheep', 'Peru', 1],
      ['Brazil', 'Brazil', 1],
      ['Colombia', 'Colombia', 1],
      ['Java', 'East Java, Indonesia', 1],
      ['Dark Horse', 'Minas Gerais, Brazil', 1],
      ['Costa Rica', 'Tarrazú, Costa Rica', 1],
      ['Sidama', 'Sidama, Ethiopia', 1],
      ['Decaf', 'Honduras, decaf', 1],
      ['Diablo', 'Colombia', 1],
      ['Saints + Sinners', 'blend', 1],
      ['Cafe Blend', 'blend', 1]
    ]
  },
  'Single Estate Coffee Roasters': {
    city: 'The Hague',
    c: [
      ['Campo Alegre', 'Sul de Minas, Brazil'],
      ['Gakenke', 'Kayanza, Burundi'],
      ['Reserva Cafe Femenino', 'Cauca, Colombia'],
      ['Finca Los Angeles', 'Apaneca, El Salvador'],
      ['Himalaya Maragogype', 'Apaneca, El Salvador'],
      ['Himalaya Pineapple', 'Apaneca, El Salvador'],
      ['Los Pirineos', 'Usulután, El Salvador'],
      ['Ethiopia Sasaba', 'Guji, Ethiopia'],
      ['Buena Vista', 'Fraijanes, Guatemala'],
      ['Puerta Verde', 'Antigua, Guatemala'],
      ['Ricardo Zelaya', 'Antigua, Guatemala'],
      ['Kiamutuira', 'Kenya'],
      ['Aprocassi Decaf', 'San Ignacio, Peru'],
      ['Canaris', 'Cañaris, Peru']
    ]
  },
  '30ml Coffee Roasters': {
    city: 'Utrecht',
    c: [
      ['Brazil Santos', 'Minas Gerais, Brazil'],
      ['Colombia Tulipa Antioquia', 'Antioquia, Colombia'],
      ['Colombia Tulipa Antioquia Filter', 'Antioquia, Colombia'],
      ['Ethiopia Sidamo', 'Sidamo, Ethiopia'],
      ['Ethiopia Sidamo Filter', 'Sidamo, Ethiopia'],
      ['Ethiopia Sidamo Decaf', 'Sidamo, Ethiopia, decaf']
    ]
  },
  Ripsnorter: {
    city: 'Rotterdam',
    c: [
      ['Laayyoo', 'Guji, Ethiopia'],
      ['Cafe Granja la Esperanza', 'Valle del Cauca, Colombia'],
      ['El Dragon Decaf', 'Huila, Colombia'],
      ['Marlon Bolaños SL-28', 'Huila, Colombia'],
      ['Alexander Vargas', 'Huila, Colombia'],
      ['Los Lajones Geisha', 'Panama'],
      ['BOKU', 'Guji, Ethiopia'],
      ['RARO', 'Guji, Ethiopia'],
      ['Nogales', 'Huila, Colombia'],
      ['Delirious', '']
    ]
  },
  'TUKA Coffee Roasters': {
    city: 'Nijmegen',
    c: [
      ['Casa Padilla', 'Costa Rica'],
      ['Come Back To Earth', 'Colombia, Honduras & Costa Rica, blend'],
      ['El Dragón Decaf', 'Huila, Colombia'],
      ['El Lopez', 'Copán, Honduras'],
      ['El Mielero', 'Jinotega, Nicaragua'],
      ['Forest Blend Medium Roast', 'blend'],
      ['Forest Blend Dark Roast', 'blend'],
      ['La Lenca', 'Lempira, Honduras'],
      ['Las Selvas', 'Tatama, Colombia'],
      ['Pura Vida', 'Tarrazú, Costa Rica'],
      ['Self Care', 'Colombia, Honduras & Costa Rica, blend'],
      ['Torra', 'Colombia'],
      ['Office Blend', 'blend']
    ]
  },
  'Mellow Coffee Roasters': {
    city: 'Utrecht',
    d: '26 Dec 2026',
    c: [
      ['Gem Forest Double Ferment', 'Nan, Thailand', 1],
      ['Las Delicias', 'Nariño, Colombia', 1],
      ['Finca La Milán', 'Quindío, Colombia', 1],
      ['TianYu Estate Anaerobic Natural', 'Yunnan, China', 1],
      ['Danche', 'Yirgacheffe, Ethiopia', 1],
      ['Chelbesa', 'Yirgacheffe, Ethiopia', 1],
      ['ALO Sky Project Shaded Dry', 'Sidama, Ethiopia', 1],
      ['El Jardín', 'Antioquia, Colombia', 1],
      ['El Jardín Geisha', 'Antioquia, Colombia', 0],
      ['El Diviso Advanced Natural', 'Huila, Colombia', 1],
      ['Ruera Estate Natural', 'Kiambu, Kenya', 1],
      ['Royal Bean Geisha Estate', 'Alishan, Taiwan', 1],
      ['Mellow Signature Blend', 'blend', 1],
      ['La Dinastía', 'Huila, Colombia', 1],
      ['Buku Abel China Beauty Natural', 'Ethiopia', 1],
      ['El Diamante Washed Pink Bourbon', 'Colombia', 1],
      ['Lomaverde Sugarcane Decaf', 'Colombia, decaf', 1],
      ['El Jardín Chiroso', 'Antioquia, Colombia', 1],
      ['La Dinastía Anaerobic Marageisha', 'Huila, Colombia', 1],
      ['Tierra Blanca Geisha', '', 0]
    ]
  },
  'Morning Glory Coffee Roasters': {
    city: 'Haarlem',
    c: [
      ['Kabuuka Immaculate', 'Rwenzori, Uganda'],
      ['Fredi & Jaimie Ortega', 'Huila, Colombia'],
      ['Carlos Nuñez', 'Comayagua, Honduras'],
      ['Half Light Blend Low Caf', 'Cajamarca, Peru'],
      ['Decaf Rwenzori', 'Rwenzori, Uganda, decaf'],
      ['Fazenda Santa Cruz', 'South of Minas, Brazil'],
      ['Dawn Patrol Blend', 'natural blend'],
      ['First Light Blend', 'washed blend']
    ]
  },
  'Kolibri Coffee Roasters': {
    city: 'Tynaarlo',
    c: [
      ['El Diviso', 'Huila, Colombia'],
      ['Crème Brûlée', ''],
      ['Nectar Drops', 'Antioquia, Colombia'],
      ['Floral Pop', 'Gedicho, Ethiopia'],
      ['Kamwangi Peak', 'Kirinyaga, Kenya'],
      ['Wild Castillo', 'Nariño, Colombia'],
      ['Geisha Gardens', ''],
      ['Mbilima', 'Rwanda'],
      ['Blueberry Pie', ''],
      ['Caldas Decaf', 'Caldas, Colombia'],
      ['Botón de Oro Natural', 'Costa Rica'],
      ['Botón de Oro Honey', 'Costa Rica'],
      ['El Conjuro', 'Peru']
    ]
  },
  Koffiestation: {
    city: 'Groningen',
    c: [
      ['Fazenda Matão', 'Mococa, Brazil'],
      ['El Caney', 'Risaralda, Colombia'],
      ['El Caney Decaf', 'Risaralda, Colombia'],
      ['Porfidio Rojas', 'Huila, Colombia'],
      ['Rafael Rojas', 'Huila, Colombia'],
      ['Bookkisa', 'Guji, Ethiopia'],
      ['Finca Palestina Gesha', 'Acatenango, Guatemala'],
      ['Kenya Kiamutuira', 'Kirinyaga, Kenya'],
      ['Puente Solaya', 'Cajamarca, Peru']
    ]
  },
  'Roast Factory': {
    city: 'The Hague',
    c: [
      ['Capricornio', 'Paraná, Brazil'],
      ['Tocto', 'Peru'],
      ['Haro Wachu', 'Sidama, Ethiopia'],
      ['RF Blend', 'Colombia & Brazil'],
      ['Classic Blend', 'Costa Rica & Brazil'],
      ['Decaf Ethiopia', 'Ethiopia, decaf'],
      ['Don Alexis', 'Costa Rica'],
      ['Marcelino', 'Nariño, Colombia'],
      ['El Guayabo', 'Nariño, Colombia'],
      ['Adiela', 'Nariño, Colombia']
    ]
  },
  'A Matter of Concrete': {
    city: 'Rotterdam',
    c: [
      ['/000 Houseblend', 'blend'],
      ['/001 São Domingos', 'Brazil'],
      ['/004 El Girasol', 'Quindío, Colombia'],
      ['/025 Ashenafi Getaneh', 'Ethiopia'],
      ['/042 Julián Calderón', 'Huila, Colombia'],
      ['/052 Julián Calderón', 'Huila, Colombia'],
      ['/054.1 Yellow Catuaí, Fazenda Guariroba', 'Minas Gerais, Brazil'],
      ['/054.2 Pink Bourbon, Fazenda Guariroba', 'Minas Gerais, Brazil'],
      ['/056 Rung’eto Kiangoi', 'Kirinyaga, Kenya'],
      ['/057 Arsenio Sandoval', 'Tolima, Colombia'],
      ['/058 Don Héctor Díaz', 'Huila, Colombia'],
      ['/060 Yoiner Mosquera', 'Huila, Colombia'],
      ['Rosado x Rosado', 'Colombia'],
      ['Gesha Las Virginias COE #4', 'La Paz, Honduras'],
      ['La Quebraditas', 'Colombia'],
      ['Sidra Wush Wush La Reserva', 'Zamora Chinchipe, Ecuador'],
      ['Maragesha', 'Huila, Colombia'],
      ['Caturra Decaf Nogales', 'Huila, Colombia'],
      ['Typica Decaf Nogales', 'Huila, Colombia'],
      ['Decaf El Trebol', 'Santander, Colombia'],
      ['Laurina Supriyanto', 'Ijen, Indonesia'],
      ['Gesha Las Marias', 'Quindío, Colombia'],
      ['Finca El Jaragual', 'Antioquia, Colombia'],
      ['Inter Scaldes Blend', 'blend'],
      ['Windkracht 4', 'blend'],
      ['Windstil', 'blend']
    ]
  },
  'Stooker Specialty Coffee': {
    city: 'Amsterdam',
    c: [
      ['Peru Los Tulipanes', 'Peru'],
      ['Lamplighter', 'Ethiopia & Colombia, blend'],
      ['Kenya Giakanja AA', 'Nyeri, Kenya'],
      ['Honey Mountain', 'Nariño, Colombia'],
      ['Idido', 'Yirgacheffe, Ethiopia'],
      ['Gerse', 'Yirgacheffe, Ethiopia'],
      ['Daterra Sunset', 'Minas Gerais, Brazil'],
      ['Santa Lucía & Anonos Gesha Cascara', 'Costa Rica'],
      ['Ecotripper Organic', ''],
      ['Pachamama', 'Minas Gerais, Brazil'],
      ['Popayán Sugar Cane Decaf', 'Cauca, Colombia'],
      ['Haven Blend', 'blend'],
      ['Motto Blend', 'blend']
    ]
  },
  'TAS Specialty Coffee': {
    city: 'Gemert',
    c: [
      ['Argote', 'Colombia'],
      ['Capricornio', 'Brazil'],
      ['Hopong', 'Myanmar'],
      ['Praal', 'blend'],
      ['Pracht', 'blend'],
      ['Pronk', 'blend'],
      ['Van wôr ik Blend', 'blend'],
      ['Samwa', 'Kenya'],
      ['Finca Santa Isabel', 'Nicaragua'],
      ['Uganda Culamuk', 'Uganda'],
      ['Wanza', 'Tanzania']
    ]
  },
  'Shokunin Coffee Collective': {
    city: 'Rotterdam',
    c: [
      ['Suke Quto Special', 'Ethiopia'],
      ['Suke Quto Natural', 'Ethiopia'],
      ['Suke Quto Washed', 'Ethiopia'],
      ['Gogogu', 'Ethiopia'],
      ['Karimikui', 'Kenya'],
      ['Akililu Gobena', 'Ethiopia'],
      ['Dimtu', 'Ethiopia'],
      ['Cultivares', 'Colombia'],
      ['Passeio', 'Brazil'],
      ['Los Chelazos', 'El Salvador'],
      ['La Villa', 'Colombia'],
      ['Kianamui', 'Kenya'],
      ['Amkeni', 'Tanzania'],
      ['Mae Chedi', 'Thailand'],
      ['Mooleh Manay Excelsa', 'India'],
      ['Gonzalo Castillo', 'Nicaragua'],
      ['Fausto Romo', 'Ecuador'],
      ['Sheka Decaf', 'Ethiopia, decaf'],
      ['Marumi', 'Kenya'],
      ['Fontana', 'Brazil'],
      ['Sironko', 'Uganda'],
      ['Argote Anaerobic', 'Colombia'],
      ['Argote Juan Pablo Super Special', 'Colombia'],
      ['Argote Lactic Anaerobic', 'Colombia'],
      ['Argote Washed', 'Colombia'],
      ['Gloria Ruby Washed', 'Kenya'],
      ['Ana Restrepo', 'Colombia'],
      ['Keramo Natural', 'Ethiopia'],
      ['Keramo Washed', 'Ethiopia'],
      ['Limmu Kossa', 'Ethiopia'],
      ['Churupampa', 'Peru']
    ]
  },
  SIJL: {
    city: 'Assen',
    c: [
      ['Honduras COMSA', 'Honduras'],
      ['Ethiopia Banko Gotiti', 'Yirgacheffe, Ethiopia'],
      ['Kenya Kamwangi AB', 'Kirinyaga, Kenya'],
      ['Peru Kovachii', 'Peru'],
      ['Rwanda Ruli', 'Rwanda'],
      ['Kenya Kiamutuira', 'Kirinyaga, Kenya'],
      ['Ethiopia Nekemte', 'Ethiopia'],
      ['Indonesia Rende Nao', 'Indonesia']
    ]
  },
  'Dutch Barista': {
    city: 'Maastricht',
    c: [
      ['Masterblend 01', 'espresso blend'],
      ['Qahwa Mukha', ''],
      ['Rollercoaster', ''],
      ['Brazil Janaina do Lago', 'Brazil'],
      ['Brazil Fazenda IP', 'Brazil'],
      ['Ethiopia Ocholo Bedecho', 'Ethiopia'],
      ['Costa Rica Cafetalera Zamorana', 'Costa Rica'],
      ['Guatemala Santa Ana Pacamara', 'Guatemala'],
      ['Guatemala Santa Ana Double Fermented Gesha', 'Guatemala'],
      ['Ethiopia Nigat Seyoum', 'Ethiopia'],
      ['Guatemala Sublime SL', 'Guatemala'],
      ["Colombia La Esperanza's Garden", 'Colombia'],
      ["Nicaragua Ben's Exclusive Yellow Pacamara", 'Nicaragua'],
      ['Guatemala Bioreactor Bomb', 'Guatemala'],
      ["Fernando's Natural Gesha", ''],
      ['Guatemala Magic Maracaturra', 'Guatemala'],
      ['Nicaragua Decaf Elixir', 'Nicaragua, decaf'],
      ['Mexico Quetzal Mountain Water Decaf', 'Mexico, decaf'],
      ['Nicaragua The Brix Breaker', 'Nicaragua'],
      ['Nicaragua Santa Adela', 'Nicaragua']
    ]
  },
  Uncommon: {
    city: 'Amsterdam',
    c: [
      ['Wilton Benitez', 'Colombia'],
      ['Kiangai', 'Kenya'],
      ['Negele Gorbitu', 'Ethiopia'],
      ['Karimikui', 'Kenya'],
      ['La Piragua', ''],
      ['Los Rodriguez', 'Bolivia'],
      ['Aquiares Estate', 'Costa Rica'],
      ['Shantawene', 'Ethiopia'],
      ['Bill Klinton', 'Peru'],
      ['Sugarcane Decaf', 'Brazil, decaf'],
      ['Flores de Minas', 'Brazil'],
      ['San Ignacio', '']
    ]
  },
  'Black & Bloom': {
    city: 'Groningen',
    c: [
      ['Ethiopia Telila Genji Challa Washed', 'Ethiopia'],
      ['Colombia Yulieth Mora Yeast Inoculated Ombligon', 'Colombia'],
      ['Colombia Jose Gregorio Washed Geisha', 'Colombia'],
      ['Brazil Caixa de Fruta Natural', 'Brazil'],
      ['Ethiopia Limu-2 Wolemso Washed', 'Limu, Ethiopia']
    ]
  },
  'Beans&Dreams': {
    city: 'The Hague',
    c: [
      ['Colombia Light Roast', 'Colombia'],
      ['Colombia Medium Dark', 'Colombia'],
      ['Brazil Medium Dark', 'Brazil'],
      ['Cameroon Medium Dark', 'Cameroon'],
      ['LOFT Blend', 'blend'],
      ['Colombia Decaf', 'Colombia, decaf']
    ]
  },
  'Gosling Coffee': {
    city: 'Weesp',
    c: [
      ['Rwanda Nyakizu', 'Rwanda'],
      ['Rwanda Kayonza', 'Rwanda'],
      ['Peru Anaerobic', 'Peru'],
      ['Peru Querocoto', 'Peru'],
      ['Colombia Cauca', 'Cauca, Colombia'],
      ['Uganda Rubirizi', 'Uganda'],
      ['Uganda Kyarumba Peaberry Special', 'Uganda'],
      ['Uganda Kyarumba', 'Uganda'],
      ['Muhindu Koffie', 'Peru & Uganda, blend'],
      ['Tembo Espresso Blend', 'Peru & Uganda, blend'],
      ['Decaf', 'Peru, decaf']
    ]
  },
  'Baobab Coffee': {
    city: 'Delft',
    c: [
      ['Colombia Huila', 'Huila, Colombia'],
      ['Guatemala Huehuetenango', 'Huehuetenango, Guatemala'],
      ['Kenya Kirinyaga', 'Kirinyaga, Kenya'],
      ['Brazil Sul de Minas', 'Sul de Minas, Brazil'],
      ['Costa Rica Finca Las Torres', 'Costa Rica'],
      ['Ethiopia Yirgacheffe', 'Yirgacheffe, Ethiopia'],
      ['Colombia Decaf', 'Colombia, decaf']
    ]
  },
  'Fancy Beans Roastery': {
    city: 'Enschede',
    c: [
      ['Bourbon Sidra', ''],
      ['Cinnamon Hug', ''],
      ['Strawberry Gold', ''],
      ['The Colombian Jaguar', 'Colombia'],
      ['African Beauty', 'Kenya'],
      ['Golden Standard', 'Colombia'],
      ['Dark Desire', '']
    ]
  },
  'Locals Coffee Roasters': {
    city: 'Tilburg',
    c: [
      ['Golden Roots', 'Ethiopia'],
      ['Locals Kerstblend', 'Brazil & Honduras, blend'],
      ['Honduras Velvet Roast', 'Honduras'],
      ['Brazil Casa Blend', 'Brazil'],
      ['India Karadykan Estate', 'India'],
      ['Calma Roja', 'Colombia, decaf'],
      ['Locals Coffee Blend', 'Honduras & India, blend'],
      ['Guatemala Huehuetenango', 'Huehuetenango, Guatemala']
    ]
  },
  'Koffiebranderij de Koepoort': {
    city: 'Middelburg',
    c: [
      ['Brazil Capricornio Timbo', 'Brazil'],
      ['Brazil Capricornio Pionero', 'Brazil'],
      ['Brazil Yellow Bourbon', 'Brazil'],
      ['Centro Americano Dark Roast', 'Central America, blend'],
      ['Colombia Supremo', 'Colombia'],
      ['Colombia Tumbaga Sugarcane Decaf', 'Colombia, decaf'],
      ['Costa Rica Tarrazú', 'Tarrazú, Costa Rica'],
      ['Ethiopia Sheka Forest Reserve', 'Sheka, Ethiopia'],
      ['Ethiopia Sidamo', 'Sidamo, Ethiopia'],
      ['Guatemala Huehuetenango', 'Huehuetenango, Guatemala'],
      ['India Monsooned Malabar', 'India'],
      ['Indonesia Sumatra Mandheling', 'Sumatra, Indonesia'],
      ['Mexico Premium', 'Mexico'],
      ['Michiel de Ruijter', 'blend'],
      ['Myanmar Hopong', 'Myanmar'],
      ['Nicaragua Santa Lucia Rojo', 'Nicaragua'],
      ['Papua New Guinea', 'Papua New Guinea'],
      ['Peru', 'Peru'],
      ['Rwanda Rushashi', 'Rwanda'],
      ['Tanzania Marangu Kilimanjaro', 'Kilimanjaro, Tanzania']
    ]
  },
  'Kaf Amsterdam': {
    city: 'Amsterdam',
    d: '26 Dec 2026',
    c: [
      ['Kaf Kerst Blend', 'Uganda & Sumatra, blend', 1],
      ['Indonesia Aulia Kahpi Sesongot', 'Sumatra, Indonesia', 1],
      ['Geisha Los Santos', 'Peru', 1],
      ['Ethiopia Shoondhisa Natural', 'Guji, Ethiopia', 1],
      ['Costa Rica Hermosa Honey', 'Costa Rica', 1],
      ['Brazil Daterra Grutta', 'Brazil', 1],
      ['DeKaf Mensur Abahika EA Washed', 'Jimma, Ethiopia, decaf', 1],
      ['Kaf Blend Natural Brazil', 'Brazil', 1]
    ]
  },
  'Coffee Goddess': {
    city: 'Hilversum',
    c: [
      ['Guatemala', 'Guatemala'],
      ['Panama', 'Panama'],
      ['Costa Rica', 'Costa Rica'],
      ['Brazil Tropical Bahia', 'Bahia, Brazil'],
      ['Ethiopia Yirgacheffe', 'Yirgacheffe, Ethiopia'],
      ['Vietnam Dalat Lam Dong', 'Lam Dong, Vietnam'],
      ['Peru Selva Central', 'Peru'],
      ['Honduras Marcala', 'Marcala, Honduras'],
      ['Colombia Supremo', 'Colombia'],
      ['Brazil Yellow Bourbon', 'Brazil'],
      ['Indonesia Kalossi', 'Sulawesi, Indonesia'],
      ['Silver Moon', 'Brazil & Vietnam, blend'],
      ['Green Earth', 'Colombia & Peru, blend'],
      ['Black Universe', 'Vietnam'],
      ['Golden Sun', 'Colombia, Brazil & Honduras, blend'],
      ['Blue Heaven', 'Brazil, decaf'],
      ['Red Horizon', 'Brazil, Peru & Vietnam, blend']
    ]
  },
  'Back To Black': {
    city: 'Amsterdam',
    d: '23 Dec 2026',
    c: [
      ['Burundi Heza Hills Washed', 'Burundi', 1],
      ['Indonesia Reza Nurullah Double Mosto', 'Indonesia', 0],
      ['Indonesia Reza Nurullah Lactic Natural', 'Indonesia', 0],
      ['El Salvador Rodolfo Ruffatti 72h Maceration', 'El Salvador', 1],
      ['India Kerehaklu Estate Anoxic Fermented', 'India', 0],
      ['Uganda Rwenzori Natural', 'Rwenzori, Uganda', 1],
      ['Brazil Diamond Natural', 'Brazil', 1],
      ['Peace Blend Decaf', 'Ethiopia & Colombia, decaf', 1],
      ['Colombia Excelso EP Washed', 'Colombia', 1]
    ]
  },
  'Miss Morrison Koffiebranderij': {
    city: 'Delft',
    c: [
      ['Kerstkoffie Nicaragua Maragogype', 'Nicaragua'],
      ['Horeca Blend', 'blend'],
      ['Morning Blend', 'Brazil, Sumatra & Ethiopia, blend'],
      ['Marinero Blend', 'Brazil, Guatemala & Honduras, blend'],
      ['Miss Morrison Favorite Blend', 'blend'],
      ['Staphorster Blend', 'blend'],
      ['Delftse Blend', 'blend'],
      ['Happiness Blend', 'Colombia & Brazil, blend'],
      ['Straffe Sjaak India', 'India'],
      ['Ethiopia Yirgacheffe', 'Yirgacheffe, Ethiopia'],
      ['Indonesia Sumatra Mandheling', 'Sumatra, Indonesia'],
      ['Brazil Santos', 'Brazil'],
      ['Guatemala Santa Rosa', 'Guatemala'],
      ['Honduras Copán', 'Copán, Honduras'],
      ['Colombia Excelso', 'Colombia']
    ]
  },
  'Grounded Coffee': {
    city: 'Rotterdam',
    d: '26 Dec 2026',
    c: [
      ['Guji Lion', 'Guji, Ethiopia', 1, 'omni'],
      ['Cherry Papa', 'Peru', 1, 'light'],
      ['Bantu Blossom', 'Uganda', 1, 'espresso'],
      ['Kiri Kiri', '', 1, 'light'],
      ['Citrus Sanchez', 'Colombia', 1, 'light'],
      ['Gasharu', 'Rwanda', 1],
      ['Kiambu Classic', '', 0],
      ['Diamond', 'Brazil', 1, 'espresso'],
      ['Geisha Valley', 'Peru', 1, 'light'],
      ['Wild Wild Wush', 'Colombia', 1, 'light'],
      ['El Dragon Decaf', 'Colombia, decaf', 1, 'omni'],
      ['Grape Crush', 'Peru', 1, 'light']
    ]
  },
  'MOTO Coffee': {
    city: 'Amersfoort',
    c: [
      ['Colombia Gesha Washed', 'Colombia'],
      ['Colombia Gesha Natural', 'Colombia'],
      ['Ethiopia Gerba Dogo', 'Ethiopia'],
      ['Ethiopia Tesfaye', 'Ethiopia'],
      ['Ethiopia Suke Q', 'Ethiopia'],
      ['Colombia Jaguarundi', 'Colombia'],
      ['Honduras Hidardo', 'Ocotepeque, Honduras'],
      ['Mexico Santa Rosa', 'Mexico'],
      ['Brazil Dutra', 'Brazil'],
      ['Colombia El Bombo', 'Colombia'],
      ['Peru Rio Negro', 'Peru'],
      ['Pa Loa Blend', 'blend'],
      ['Moyo Blend', 'Colombia & Ethiopia, blend'],
      ['Nalu Blend', 'blend'],
      ['Decaf Mexico Chiapas', 'Chiapas, Mexico, decaf']
    ]
  },
  'Independent Coffee Roasters': {
    city: 'Sittard',
    c: [
      ['Holly Jolly Blend', 'blend'],
      ['Old School Espresso Blend', 'espresso blend'],
      ['Classic Espresso Blend', 'espresso blend'],
      ['Premium Espresso Blend', 'espresso blend'],
      ['Colombia Decaf', 'Colombia, decaf'],
      ['Brazil Fazenda das Almas', 'Brazil'],
      ['Brazil Fazenda Comtu', 'Brazil'],
      ['Brazil Fazenda Maranhão', 'Brazil'],
      ['Colombia Finca Casa Negra', 'Colombia'],
      ['Costa Rica Alto el Vapor', 'Costa Rica'],
      ['Ethiopia Konga', 'Yirgacheffe, Ethiopia'],
      ['Indonesia Karana', 'Indonesia'],
      ['Kenya Kiamaina', 'Kenya']
    ]
  },
  'Branderij Luijendijk': {
    city: 'Schiedam',
    c: [
      ['Peru Chuquibamba', 'Peru'],
      ['Brazil Fazenda Pedra Preta', 'Brazil'],
      ['Colombia Los Osos', 'Colombia'],
      ['Cameroon Oku', 'Cameroon']
    ]
  },
  'Man Met Bril Koffie': {
    city: 'Rotterdam',
    c: [
      ['Chiapas Mexico', 'Chiapas, Mexico'],
      ['Haji Bule', ''],
      ['Planadas Colombia Decaf', 'Tolima, Colombia, decaf'],
      ['Hambella', 'Guji, Ethiopia'],
      ['Peru BIO', 'Peru'],
      ['House Blend', 'blend'],
      ['Hotel Blend', 'blend']
    ]
  },
  'Brandmeester’s': {
    city: 'Amsterdam',
    d: '26 Dec 2026',
    c: [
      ['Aficionado', 'blend', 1],
      ['Magusto', 'blend', 1],
      ['Equîto', 'blend, organic', 1],
      ['Sodade', 'blend', 1],
      ['Segundo', 'blend', 1],
      ['Campionissimo', 'blend', 1],
      ['Cafeïnevrij', 'decaf blend', 1],
      ['Seizoensmelange', 'blend', 1],
      ['Guatemala Antigua', 'Antigua, Guatemala', 0],
      ['Floresta', 'blend', 0]
    ]
  }
};
const NL2 = '19 Dec 2026';
const ROASTERS = [
  {
    name: 'Friedhats',
    city: 'Amsterdam',
    checked: NL,
    coffees: [
      ['Colombia Yacuanquer Pickers Project Washed', 'Colombia'],
      ['Kenya Kimaratia Gachika #090 Washed', 'Kenya'],
      ['Colombia Supernatural No-Caf Omni', 'Colombia, decaf'],
      ['Colombia Villa Pastora Natural', 'Colombia'],
      ['Colombia La Maria Gesha Aerobic Natural', 'Colombia'],
      ['Kenya Kivanga Estate Washed', 'Kenya'],
      ['Colombia William Ome Papayo Anaerobic Natural', 'Colombia'],
      ['Ethiopia Bisrat Melaku Washed', 'Ethiopia'],
      ['Colombia Aristobulo Rayo Gesha Washed', 'Colombia'],
      ['Friedhats Blend', 'blend']
    ]
  },
  {
    name: 'Manhattan Coffee Roasters',
    city: 'Rotterdam',
    checked: NL,
    coffees: [
      ['El Paraiso', ''],
      ['Letty Bermudez', ''],
      ['Entre Montañas', ''],
      ['Feliz Navidad', 'Guji, Ethiopia'],
      ['La Cima', 'Cajamarca, Peru'],
      ['Buena Vista', ''],
      ['Haro Wachu', 'Oromia, Ethiopia'],
      ['Oswaldo Toro', 'Colombia'],
      ['Obeimar Ordóñez', 'Colombia'],
      ['Rio Dulce', ''],
      ['Las Marias', 'Pijao, Colombia'],
      ['Bombe', 'Ethiopia'],
      ['Huver Castillo', 'Colombia'],
      ['Fredy Orantes', 'Guatemala'],
      ['Sweet Valley', 'Valle del Cauca, Colombia'],
      ['Jose Jijón', ''],
      ['El Vergel Decaf', 'Fresno, Colombia'],
      ['City Limits', 'Brazil & El Salvador, blend'],
      ['Inacio Soares F2', ''],
      ['Viani', 'Cundinamarca, Colombia'],
      ['Shoondhisa', 'Guji, Ethiopia'],
      ['Brooklyn', 'Brazil & Panama, blend']
    ]
  },
  {
    name: 'Bocca',
    city: 'Amsterdam',
    checked: NL,
    coffees: [
      ['Soulmate', 'Colombia & Brazil'],
      ['Bombita', 'Brazil'],
      ['Gusto', 'Ethiopia'],
      ['The Blend', 'blend'],
      ['Easy Rider', 'Peru & Bolivia'],
      ['La Donna', 'Brazil'],
      ['Los Amigos', ''],
      ['Ethiopia', 'Ethiopia'],
      ['Back to the Future', 'Peru, Nicaragua & Ethiopia'],
      ['Back to the Beginning', 'espresso'],
      ['Daily Business Blend Dark Roast', 'blend'],
      ['House Blend', 'filter blend'],
      ['Espresso Blend', 'espresso blend'],
      ['Baristina Blend', 'espresso blend'],
      ['Decaf Brazil', 'Brazil, decaf'],
      ['Decaf Ethiopia', 'Ethiopia, decaf']
    ]
  },
  {
    name: 'Lot61',
    city: 'Amsterdam',
    checked: NL,
    coffees: [
      ['Panama Geisha Savage', 'Panama'],
      ['Bombora', 'Guatemala'],
      ['Colombia Peñas Blancas', 'Huila, Colombia'],
      ['Nice Holiday Roast Filter', ''],
      ['Naughty Holiday Blend Espresso', 'blend'],
      ['Nosegrind', ''],
      ['Zimzala', ''],
      ['Fresh Water Decaf', 'decaf'],
      ['FIVR', 'Brazil'],
      ['Ethiopia Refisa', 'Ethiopia'],
      ['Honduras Tres Cascadas', 'La Paz, Honduras'],
      ['Brazil Geisha Guariroba (COE)', 'Brazil'],
      ['Colombia Bourbon El Diviso', 'El Diviso, Colombia'],
      ['Colombia Geisha El Rincon', 'Colombia'],
      ['Ethiopia Gargari Gutity', 'Ethiopia']
    ]
  },
  {
    name: 'Rum Baba',
    city: 'Amsterdam',
    checked: NL,
    coffees: [
      ['Winter Coffee Costa Rica', 'Costa Rica'],
      ['Costa Rica Aquiares', 'Cartago, Costa Rica'],
      ['Costa Rica Aquiares Medium', 'Cartago, Costa Rica'],
      ['Kaleidoscope 7.2 Pomelo Mambo', 'Huila, Colombia'],
      ['Kaleidoscope 5.0 Gesha Lotus Cloud', 'Huila, Colombia'],
      ['Kaleidoscope 3.1 Strawberry Vanilla Sky', 'Colombia'],
      ['Kaleidoscope 4.2 Acapulco Dreams', 'Colombia'],
      ['Kenya Kirinyaga', 'Kirinyaga, Kenya'],
      ['Kenya Ndunduri', 'Embu, Kenya'],
      ['Colombia Night Owl Decaf', 'Colombia, decaf'],
      ['Rwanda Kamajumba', 'Rwanda'],
      ['Ethiopia Hambela', 'Guji, Ethiopia'],
      ['Kokobe', 'Ethiopia'],
      ['Brazil', 'Brazil'],
      ['Guatemala Light Roast', 'Guatemala'],
      ['Guatemala Medium Roast', 'Guatemala'],
      ['Yellow Blend', 'Ethiopia & Guatemala, blend'],
      ['Decaf Light Roast', 'Colombia, decaf'],
      ['Decaf Medium Roast', 'Colombia, decaf']
    ]
  },
  {
    name: 'White Label Coffee',
    city: 'Amsterdam',
    checked: NL,
    coffees: [
      ['Brazil Tristão Natural', 'Minas Gerais, Brazil'],
      ['Guatemala El Sendero Washed', 'Huehuetenango, Guatemala'],
      ['Ethiopia Uraga Washed', 'Guji, Ethiopia'],
      ['Ethiopia Banko Gotiti Natural', 'Yirgacheffe, Ethiopia'],
      ['Uganda Bukonzo Dream Natural', 'Rwenzori, Uganda'],
      ['Kenya Kahunyo AA Washed', 'Murang’a, Kenya'],
      ['Colombia El Diviso Extended Fermentation', 'Huila, Colombia'],
      ['Colombia Tres Cielos Washed Decaf', 'Huila, Colombia, decaf']
    ]
  },
  {
    name: 'DAK Coffee Roasters',
    city: 'Amsterdam',
    checked: NL,
    coffees: [
      ['Biscotti', 'Brazil'],
      ['Blackberry Dust 2.0', 'Guji, Ethiopia'],
      ['Little Orange', 'Gedeb, Ethiopia'],
      ['Honey Melon', 'Java, Indonesia'],
      ['Lady in Red', 'Bruselas, Colombia'],
      ['Pillow Talk', 'decaf'],
      ['Sticky Pudding', 'Colombia'],
      ['Cream Donut', 'Pitalito, Colombia'],
      ['Milky Cake', 'Cauca, Colombia'],
      ['Plum Butter', 'Uganda'],
      ['Berry Blues', 'Oromia, Ethiopia'],
      ['Darling', 'Gedeb, Ethiopia'],
      ['Silky Way', 'Acevedo, Colombia'],
      ['Poppy Soda', 'Colombia'],
      ['Jazz Fruits', 'Yirgacheffe, Ethiopia']
    ]
  },
  {
    name: 'Badeta Coffee Roasters',
    city: 'Amsterdam',
    checked: NL,
    coffees: [
      ['Samba Reserve', 'Carmo de Minas, Brazil'],
      ['La Victoria', 'Huila, Colombia'],
      ['Peach Geisha', 'Huila, Colombia'],
      ['Steady Eddy House Blend', 'house blend'],
      ['Koffieparadijs', 'Colombia, Brazil & Ethiopia'],
      ['Frinsa Estate', 'Indonesia'],
      ['Chelbesa', 'Ethiopia'],
      ['Corazon de Jesus', 'Costa Rica'],
      ['Bantu Blossom', 'Uganda'],
      ['Decaf Peru', 'Peru, decaf']
    ]
  },
  {
    name: 'Giraffe Coffee Roasters',
    city: 'Rotterdam',
    checked: NL,
    coffees: [
      ['Adado', 'Ethiopia'],
      ['Decaf Condor', 'Colombia, decaf'],
      ['La Pradera', 'Colombia'],
      ['La Discoteca', 'Peru'],
      ['Winterkoffie', 'Colombia'],
      ['Trenggiling', 'Sumatra, Indonesia'],
      ['El Jaguar Oropendola', 'Nicaragua'],
      ['Gogogu', ''],
      ['Don Osman', 'Nicaragua'],
      ['Bela Vista Blend', 'Brazil & Nicaragua, blend'],
      ['Fazenda Guardabaxo', 'Brazil'],
      ['Pacific Blend', 'Brazil, Indonesia, Nicaragua'],
      ['Organic Blend', 'Honduras, Peru'],
      ['Latin America Blend', 'Brazil, Nicaragua'],
      ['Original Blend', 'Brazil, Ethiopia']
    ]
  },
  ...[
    ['Keen Coffee', 'Utrecht'],
    ['Shokunin Coffee Collective', 'Rotterdam'],
    ['Ukiyo Koffie', 'Utrecht'],
    ['SIJL', 'Assen'],
    ['Dutch Barista', 'Maastricht'],
    ['Uncommon', 'Amsterdam'],
    ['A Matter of Concrete', 'Rotterdam'],
    ['Black & Bloom', 'Groningen'],
    ['Roast Factory', 'The Hague'],
    ['Beans&Dreams', 'The Hague'],
    ['TUKA Coffee Roasters', 'Nijmegen'],
    ['Gosling Coffee', 'Weesp'],
    ['TAS Specialty Coffee', 'Gemert'],
    ['Schot Coffee Roasters', 'Rotterdam'],
    ['Baobab Coffee', 'Delft'],
    ['Fancy Beans Roastery', 'Enschede'],
    ['Locals Coffee Roasters', 'Tilburg'],
    ['Koffiebranderij de Koepoort', 'Middelburg'],
    ['Kaf Amsterdam', 'Amsterdam'],
    ['Mellow Coffee Roasters', 'Rotterdam'],
    ['Monks Coffee Roasters', 'Amsterdam'],
    ['Espressofabriek', 'Amsterdam'],
    ['Single Estate Coffee Roasters', 'Maasdijk'],
    ['Stooker Specialty Coffee', 'Amsterdam'],
    ['Coffee Goddess', 'Hilversum'],
    ['Back To Black', 'Amsterdam'],
    ['Miss Morrison Koffiebranderij', 'Delft'],
    ['Untitled Coffee', 'Groningen'],
    ['BRYG Coffee', 'Deventer'],
    ['Grounded Coffee', 'Rotterdam'],
    ['30ml Coffee Roasters', 'Utrecht'],
    ['MOTO Coffee', 'Amersfoort'],
    ['Independent Coffee Roasters', 'Sittard'],
    ['Ripsnorter', 'Rotterdam'],
    ['Screaming Beans', 'Amsterdam'],
    ['Branderij Luijendijk', 'Schiedam'],
    ['Koffiestation', 'Groningen'],
    ['Coffee Company', 'Amsterdam'],
    ['Morning Glory Coffee Roasters', 'Haarlem'],
    ['Koffie Academie', 'Amsterdam'],
    ['Flying Frog', 'Amsterdam'],
    ['Kolibri Coffee Roasters', 'Tynaarlo'],
    ['Man Met Bril Koffie', 'Rotterdam'],
    ['Brandmeester’s', 'Rotterdam']
  ].map(([name, city]) => ({
    name,
    city: EXTRA[name]?.city || city,
    checked: EXTRA[name] ? EXTRA[name].d || NL2 : '',
    coffees: EXTRA[name]?.c || []
  })),
  { name: 'Square Mile Coffee', city: 'London', co: 'GB', coffees: [['Red Brick', 'espresso blend']] },
  {
    name: 'Onyx Coffee Lab',
    city: 'Arkansas',
    co: 'US',
    coffees: [
      ['Monarch', 'blend'],
      ['Geometry', 'blend']
    ]
  },
  {
    name: 'Tim Wendelboe',
    city: 'Oslo',
    co: 'NO',
    checked: NL3,
    coffees: [
      ['Karinga', 'Kenya', 1, 'light'],
      ['Ngerwe', 'Embu, Kenya', 1, 'light'],
      ['Los Pirineos Bourbon', 'El Salvador', 1, 'light'],
      ['Los Pirineos Pacamara', 'El Salvador', 1, 'light'],
      ['Los Pirineos Pacamara Espresso', 'El Salvador'],
      ['Nacimiento Pacas', '', 1, 'light'],
      ['Tatmara', 'Ethiopia', 1, 'light'],
      ['Finca El Puente Catuaí', 'Honduras', 1, 'light'],
      ['Echemo', 'Ethiopia', 1, 'light'],
      ['Echemo Espresso', 'Ethiopia']
    ]
  },
  {
    name: 'La Cabra',
    city: 'Aarhus',
    co: 'DK',
    checked: NL3,
    coffees: [
      ['La Papaya Natural Geisha', 'Ecuador'],
      ['Hermanos Aguilera', 'Costa Rica'],
      ['La Divina Natural', 'El Salvador'],
      ['Luis Aguirre', 'Tolima, Colombia'],
      ['Nazareth', 'El Salvador'],
      ['Haji Bule', 'Guji, Ethiopia'],
      ['Kii', 'Kirinyaga, Kenya'],
      ['Megadu', 'Guji, Ethiopia'],
      ['Terra', 'blend'],
      ['Luna', 'blend']
    ]
  },
  {
    name: 'The Barn',
    city: 'Berlin',
    co: 'DE',
    checked: NL3,
    coffees: [
      ['Jairo Arcila', 'Colombia', 1, 'light'],
      ['La Colina Washed', 'Guatemala'],
      ['Sundrop', 'Brazil', 1, 'light'],
      ['Shantawene Natural', 'Ethiopia', 1, 'light'],
      ['Winter Lollipop', 'Colombia'],
      ['Inku', 'Ethiopia', 1, 'espresso'],
      ['Santa Teresa', 'Costa Rica', 1, 'light'],
      ['Los Pirineos Anaerobic', 'El Salvador', 1, 'light'],
      ['Los Caserios', 'Peru', 1, 'espresso'],
      ['Himalaya Maragogype', 'El Salvador', 1, 'light'],
      ['Bekele Kechara', 'Ethiopia', 1, 'light'],
      ['La Colina Natural', 'Guatemala', 0, 'light'],
      ['Los Pirineos Pacamara', 'El Salvador', 0]
    ]
  },
  {
    name: 'Coffee Collective',
    city: 'Copenhagen',
    co: 'DK',
    checked: NL3,
    coffees: [
      ['Takesi Gesha', 'Bolivia', 1, 'light'],
      ['Kii', 'Kenya', 1, 'light'],
      ['Kalibus Gesha', 'Guatemala', 1, 'light'],
      ['Albuls', 'Ethiopia', 1, 'light'],
      ['Albuls Espresso', 'Ethiopia'],
      ['Espresso Blend', 'blend', 1, 'espresso'],
      ['Familia Lizaraso', 'Peru', 1, 'light'],
      ['Familia Lizaraso Espresso', 'Peru'],
      ['Bekele Honey', 'Ethiopia', 1, 'light'],
      ['Bekele Honey Espresso', 'Ethiopia'],
      ['Bekele Anaerobic Espresso', 'Ethiopia'],
      ['Mulugeta', 'Ethiopia', 1, 'light'],
      ['Mulugeta Espresso', 'Ethiopia'],
      ['Gichathaini', 'Kenya', 1, 'light'],
      ['Kieni', 'Kenya', 1, 'light'],
      ['Kieni Espresso', 'Kenya'],
      ['Reshad Espresso', 'Ethiopia'],
      ['Julekaffe Espresso', 'Guatemala'],
      ['Takesi Catuaí', 'Bolivia', 0, 'light'],
      ['Legesse Natural', 'Ethiopia', 0, 'light']
    ]
  },
  /* 22 Dec 2026, Erwin: roasters from abroad that Dutch cafes sell, and Dutch ones we missed. Chatwick lists its coffees online but sells them only in its cafés (26 Dec). */
  {
    name: 'Rush Rush',
    city: 'Antwerp',
    co: 'BE',
    checked: NL3,
    coffees: [
      ['El Diviso Filter', 'Colombia'],
      ['El Diviso Espresso', 'Colombia'],
      ['Cordillera De Fuego Filter', 'Costa Rica'],
      ['Motta Filter', 'Colombia'],
      ['El Encanto Filter', 'Colombia'],
      ['Bona Zuria Filter', 'Sidamo, Ethiopia'],
      ['Bona Zuria Espresso', 'Sidamo, Ethiopia'],
      ['El Gobiado Filter', 'El Salvador'],
      ['El Gobiado Espresso', 'El Salvador'],
      ['La Cristalina Filter', 'Colombia'],
      ['La Cristalina Espresso', 'Colombia'],
      ['Rush Rush Brazil Espresso', 'Brazil']
    ]
  },
  {
    name: 'Caffènation',
    city: 'Antwerp',
    co: 'BE',
    checked: NL3,
    coffees: [
      ['Chelbesa Washed', 'Yirgacheffe, Ethiopia', 1, 'light'],
      ['Kimuli Washed Filter', 'Bulambuli, Uganda'],
      ['Kimuli Washed Espresso', 'Bulambuli, Uganda'],
      ['Kiwabo Natural', 'Bulambuli, Uganda'],
      ['Gundikhan Estate Espresso', 'India'],
      ['Decaf Pink Bourbon', 'Colombia, decaf'],
      ['Linarco Rodriguez Pink Bourbon', 'Colombia'],
      ['Rafael Aya Pink Bourbon', 'Colombia'],
      ['Brazil Ian Cascavel Vermelha', 'Brazil', 1, 'espresso'],
      ['Kiangoi AA', 'Kirinyaga, Kenya', 1, 'light'],
      ['Kiangothe AA', 'Kirinyaga, Kenya', 1, 'light'],
      ['Roast ED', 'blend', 1, 'espresso'],
      ['Milk Man Flat White', 'blend', 1, 'espresso']
    ]
  },
  {
    name: 'Bonanza Coffee Roasters',
    city: 'Berlin',
    co: 'DE',
    checked: NL3,
    coffees: [
      ['La Nueva Montaña', ''],
      ['Don Eli Reposado', 'Costa Rica'],
      ['Jaguarundi', 'Colombia'],
      ['El Martillo', 'El Salvador'],
      ['The Universal Set', 'blend'],
      ['Almibar', 'Colombia'],
      ['Das Almas', 'Brazil'],
      ['Gogogu', 'Ethiopia'],
      ['Gogogu Decaf', 'Ethiopia, decaf'],
      ['Bonanza Blend', 'Brazil & Peru, blend'],
      ['Dark Roast', 'Brazil'],
      ['Velvet Dusk', 'Rwanda & Kenya, blend', 0],
      ['Winter Orchard', '', 0]
    ]
  },
  {
    name: 'Koppi',
    city: 'Helsingborg',
    co: 'SE',
    checked: NL3,
    coffees: [
      ['La Lia Piesan Natural', 'Costa Rica', 1, 'light'],
      ['Koppi Decaf', 'Colombia, decaf', 1, 'light'],
      ['Finca El Porvenir Pink Bourbon', 'Colombia', 1, 'light'],
      ['Finca La Fuente Geisha', 'Colombia', 1, 'light'],
      ['Monte Copey El Halcon', 'Costa Rica', 1, 'light'],
      ['Halo Beriti', 'Ethiopia', 1, 'light'],
      ['La Lia Red Honey SL28', 'Costa Rica', 1, 'light'],
      ['La Lia White Honey Catuai', 'Costa Rica', 1, 'espresso'],
      ['Footprints', 'Costa Rica & Brazil, blend', 1, 'espresso']
    ]
  },
  {
    name: 'Drop Coffee',
    city: 'Stockholm',
    co: 'SE',
    checked: NL3,
    coffees: [
      ['Finca Sunderland', 'Nicaragua'],
      ['Las Delicias', 'Nicaragua'],
      ['Los Altares', 'Guatemala'],
      ['Vicente Paye', 'Bolivia'],
      ['Karagoto AB', 'Kenya'],
      ['La Fany', 'El Salvador'],
      ['Las Brumas', 'El Salvador'],
      ['Los Andes', 'El Salvador']
    ]
  },
  {
    name: 'Wakuli',
    city: 'Amsterdam',
    checked: NL3,
    coffees: [
      ['Original House Blend', 'blend'],
      ['Power House Blend', 'blend'],
      ['Single Origin Filter', ''],
      ['Single Origin Espresso', ''],
      ['Discover Monthly Light Roast', '', 1, 'light'],
      ['Discover Monthly Medium Roast', ''],
      ['Decaf by Wakuli', 'decaf'],
      ['Spicy Robusta', '']
    ]
  },
  {
    name: 'Five Ways Coffee Roasters',
    city: 'Amsterdam',
    checked: NL3,
    coffees: [
      ['Five Points', 'Brazil & Colombia, blend', 1, 'espresso'],
      ['Moves Like Jagger', 'Minas Gerais, Brazil', 1, 'espresso'],
      ['Dear on the Gear', 'Brazil, Costa Rica & Ethiopia, blend', 1, 'espresso'],
      ['Sugarcane Decaf', 'Cauca, Colombia, decaf', 1, 'espresso'],
      ['San Sebastian', 'Huila, Colombia', 1, 'espresso'],
      ['Los Nogales', 'Apaneca-Ilamatepec, El Salvador', 1, 'espresso'],
      ['Da Bomb', 'Sidamo, Ethiopia', 1, 'espresso'],
      ['First Light', 'Guji, Ethiopia', 1, 'light'],
      ['Pom Fiction', 'Sidamo, Ethiopia', 1, 'light'],
      ['Yuzu Disco', 'Kiambu, Kenya', 1, 'light'],
      ['Anaya No. 57', 'Huila, Colombia', 1, 'light'],
      ['Lord Voldemort', 'Huila, Colombia', 1, 'light'],
      ['Purple Rain', 'Huila, Colombia', 1, 'light'],
      ['Las Flores', 'Huila, Colombia', 1, 'light'],
      ['Maghrib Ans XI', 'Dhamar, Yemen', 0, 'light'],
      ['Jardines del Encanto', 'Huila, Colombia', 0, 'light'],
      ['Red Currant', 'Kiambu, Kenya', 0]
    ]
  },
  {
    name: 'Chatwick Coffee Roasters',
    city: 'Breda',
    checked: '26 Dec 2026',
    coffees: [
      ['Tropical Splash', 'Tolima, Huila & Caldas, Colombia', 1],
      ['Natural Guamo', 'Caldas, Colombia', 1],
      ['Betulia', 'Huila, Colombia', 1],
      ['Pink Bourbon Cake', 'Tolima, Huila & Caldas, Colombia', 1],
      ['Brazil', 'Brazil', 1],
      ['Sweet & Fruity Blend', 'Colombia, blend', 1],
      ['Tea Like & Floral Blend', 'Rwanda', 1, 'omni'],
      ['Nuts & Chocolate Blend', 'India', 1, 'espresso']
    ]
  },
  {
    name: 'Sprout Coffee Roasters',
    city: 'Eindhoven',
    checked: NL3,
    coffees: [
      ['Co Co Co Cherry', 'Colombia', 1, 'light'],
      ['Ice Tea Green', 'Kenya', 1, 'light'],
      ['Fall Fella', 'Kenya', 1, 'espresso'],
      ['Ferrari Red', 'Costa Rica', 1, 'light'],
      ['Strawberry Daiquiri', 'Colombia', 1, 'light'],
      ['Lasso Lassi', ''],
      ['Banana Pirate Rum', 'Ethiopia'],
      ['Way Way', 'Guatemala', 1, 'espresso'],
      ['Passion Pop', 'Colombia'],
      ['Sticky Clean', 'Uganda', 0, 'light'],
      ['Vanilla Gorilla', 'Ethiopia', 0],
      ['Bananarama', 'Colombia', 0, 'light'],
      ['Banko On It', 'Ethiopia', 0],
      ['Deep In It', 'Colombia', 0, 'light']
    ]
  },
  {
    name: 'Moyee Coffee',
    city: 'Amsterdam',
    checked: NL3,
    coffees: [
      ['Single', ''],
      ['Double', 'blend'],
      ['Triple', 'blend'],
      ['Dark', ''],
      ['Microlot', '']
    ]
  },
  {
    name: 'Boot Koffie',
    city: 'Baarn',
    checked: NL3,
    coffees: [
      ['Ethiopië Organic Filter', 'Ethiopia'],
      ['Ethiopië Organic Espresso', 'Ethiopia'],
      ['Panamaria Filter', 'Panama'],
      ['Panamaria Espresso', 'Panama'],
      ['Panama Hartmann Birdsong Espresso', 'Panama'],
      ['Colombia Santander Organic Filter', 'Colombia'],
      ['Colombia Santander Organic Espresso', 'Colombia'],
      ['Java Sunda Tilu Espresso', 'Indonesia'],
      ['Sumatra Ketiara Espresso', 'Indonesia'],
      ['Brazil Santos Espresso', 'Brazil'],
      ['Boot Bio Blend Organic Espresso', 'blend']
    ]
  },
  /* 1 Jan 2027, Erwin: Belgium. Roasters from the European Coffee Trip list; the coffees were read from their webshops by tools/stock.mjs. */
  {
    name: 'Naft Coffee Roasters',
    city: 'Leuven',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['Anaya – Yellow Pacamara Advanced Washed – Colombia', 'Colombia', 1],
      ['Uraga – Anaerobic Natural – Ethiopia', 'Ethiopia', 1],
      ['Chapoleros – Pink Bourbon Washed – Colombia', 'Colombia', 1],
      ['Shakisso Hadesso Washed G1 – Ethiopia', 'Ethiopia', 1],
      ['AA Inoi Kerugoya #026 Washed – Kenya', 'Kenya', 1],
      ['La Union Natural – Venezuela', 'Venezuela', 1],
      ['Thiririka AB Washed – Kenya', 'Kenya', 1],
      ['Ngopi – Brazil/Peru', 'Brazil & Peru', 1],
      ['Tumbaga Sugarcane Decaf – Colombia', 'Colombia, decaf', 1],
      ['Timbó – Brazil', 'Brazil', 1]
    ]
  },
  {
    name: 'Boo Coffee Roasters',
    city: 'Brussels',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['Nicaragua – La Estrella – Seasonal Espresso', 'Nicaragua', 1, 'espresso'],
      ['El Salvador – El Gobiado', 'El Salvador', 1, 'light'],
      ['Naughty & Nice – Christmas Edition', 'Colombia', 1, 'light'],
      ['India – Ratnagiri Estate', 'India', 1, 'light'],
      ['Ethiopia – Boku', 'Ethiopia', 1, 'light'],
      ['Uganda – Sipi', 'Uganda', 1, 'light'],
      ['Starlight Decaf – Colombia', 'Colombia, decaf', 1],
      ['Moonlight Blend', 'Brazil & Guatemala, blend', 1],
      ['Sugar Rush – Carlos Pola', '', 1],
      ['Cloud Nine – Jorge Rojas', 'Colombia', 1],
      ['Sunlight Blend', 'Ethiopia & Brazil, blend', 1]
    ]
  },
  {
    name: 'Jolicoeur Coffee Roasters',
    city: 'Mons',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['Côte-des-Neiges', 'Honduras', 1],
      ['Joliette', '', 1],
      ['Mont Royal', 'Burundi', 1],
      ['Outremont', 'El Salvador', 1],
      ['Rosemont', 'Ethiopia', 1],
      ['Hochelaga', 'Guatemala', 1],
      ['Acadie', 'Colombia', 1],
      ['Sherbrooke', 'Brazil', 1],
      ['Villa Maria', '', 1],
      ['Little Italy', '', 1]
    ]
  },
  {
    name: 'Drip Coffee',
    city: 'Zottegem',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['Costa Rica Aquiares – espresso', 'Costa Rica', 1, 'espresso'],
      ['Colombia Diviso Chiroso – espresso', 'Colombia', 1, 'espresso'],
      ['Ethiopia Danse Mormora – espresso', 'Ethiopia', 1, 'espresso'],
      ['Kenya Kiawamururu AA – filter', 'Kenya', 1, 'light'],
      ['Brazil Yellow Catuaí – espresso', 'Brazil', 1, 'espresso'],
      ['Colombia San Antonio – filter', 'Colombia', 1, 'light'],
      ['Colombia Deca EA', 'Colombia, decaf', 1],
      ['Espresso Blend "Pull"', 'Colombia, Brazil & Indonesia, blend', 1, 'espresso'],
      ['Filter Blend "Pour"', 'Ethiopia, Colombia & Brazil, blend', 1, 'light']
    ]
  },
  {
    name: 'Gust Coffee Roasters',
    city: 'Beersel',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['Ethiopia – Halo Beriti – filter', 'Ethiopia', 1, 'light'],
      ['Nightcap Decaf – omni', 'Colombia, decaf', 1, 'omni'],
      ['OMG Masterpieces – Costa Rica – Las Lajas – filter', 'Costa Rica', 1, 'light'],
      ['Rwanda – Ngororero – filter', 'Rwanda', 1, 'light'],
      ['Cinnamood Blend – espresso', 'blend', 1, 'espresso'],
      ['Mexico – Ciprés – espresso', 'Mexico', 1, 'espresso'],
      ['Honduras – Opalaca – espresso', 'Honduras', 1, 'espresso'],
      ['Ethiopia – Uraga – espresso', 'Ethiopia', 1, 'espresso'],
      ['Ethiopia – Uraga – filter', 'Ethiopia', 1, 'light'],
      ['Kenya – Kiamabara – filter', 'Kenya', 1, 'light'],
      ['OMG Masterpieces – Colombia – Wilton Benitez Geisha – filter', 'Colombia', 1, 'light'],
      ['Peru – La Prosperidad – espresso', 'Peru', 1, 'espresso'],
      ['Soul Blend – espresso', 'Brazil & Guatemala, blend', 1, 'espresso'],
      ['Brazil – Fazenda Freitas – espresso', 'Brazil', 1, 'espresso']
    ]
  },
  {
    name: 'Dees Koffie',
    city: 'Bruges',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['De Fuego – Costa Rica', 'Costa Rica', 1, 'light'],
      ['Las Palmas – Colombia', 'Colombia', 1, 'light'],
      ['El Guayacan – Colombia', 'Colombia', 1, 'light'],
      ['Kiawamururu – Kenya', 'Kenya', 1, 'light'],
      ['Muduku – Uganda', 'Uganda', 1, 'light'],
      ['Dulces Suenos – CO2 Decaf', 'decaf', 1, 'omni'],
      ['Lalesa – Ethiopia', 'Ethiopia', 1],
      ['Yana Misi – Colombia', 'Colombia', 1],
      ['Fazenda Matao – Brazil', 'Brazil', 1]
    ]
  },
  {
    name: 'Kolonel Coffee',
    city: 'Antwerp',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['Ethiopia – Refisa', 'Ethiopia', 1, 'espresso'],
      ['Paramount Blend', 'Costa Rica & El Salvador, blend', 1, 'espresso'],
      ['Costa Rica Filter', 'Costa Rica', 1, 'light'],
      ['Costa Rica espresso', 'Costa Rica', 1, 'espresso'],
      ['Kolonel Blend', 'Guatemala & El Salvador, blend', 1, 'light']
    ]
  },
  {
    name: 'NAGA Coffee',
    city: 'Rixensart',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['Sesongot – Winey anaerobic – Light roast', 'Indonesia', 1, 'omni'],
      ['Ratnagiri – Hydro Honey – Light roast', 'India', 1, 'omni'],
      ['Pegasing – Anaerobic natural – Light roast', 'Indonesia', 1, 'omni'],
      ['Manggarai – Washed – Espresso roast', 'Indonesia', 1, 'espresso'],
      ['EaTan / Canephora – Anaerobic Honey – Medium roast', 'Vietnam', 1, 'espresso']
    ]
  },
  {
    name: 'MOK Coffee',
    city: 'Leuven',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['Colombia, Finca Betania, Papayo, Washed', 'Colombia', 1, 'omni'],
      ['Winter 26-27 – Costa Rica, Finca El Salitre, Moka, Natural', 'Costa Rica', 1],
      ['Ethiopia, Tibebu Roba, Natural', 'Ethiopia', 1, 'omni'],
      ['Kenya, Kianjogu AA, Washed', 'Kenya', 1, 'omni'],
      ['Colombia, Finca Betania, Pink Bourbon, Washed (Competition Lot)', 'Colombia', 1],
      ['Espresso C, Colombia', 'Colombia', 1, 'espresso'],
      ['Espresso A, Ethiopia', 'Ethiopia', 1, 'espresso'],
      ['Filter B, Brazil', 'Brazil', 1, 'light'],
      ['Espresso B, Brazil', 'Brazil', 1, 'espresso'],
      ['Guatemala, Decaf, Dreams', 'Guatemala, decaf', 1]
    ]
  },
  {
    name: 'Café Velvet',
    city: 'Jodoigne',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['Colombia – Q52 Sudan Rume Natural By Edison Argote', 'Colombia', 1],
      ['Colombia P-00 by Wilton Benitez', 'Colombia', 1],
      ['Midnight Blues by Diego and Jhoan Vergara', 'Ethiopia, Colombia & Indonesia, blend', 1],
      ['Black Velvet by Velvet Coffee', 'Colombia', 1],
      ['La Planta by Adrian, Nestor Lasso & family', 'Colombia', 1],
      ['La Montaña by Hernando, Stefany, Alexis and Karen', 'Colombia', 1],
      ['Red Bourbon P-00 by Wilton Benitez', 'Colombia', 1],
      ['Ombligon by Nestor Lasso', 'Colombia', 1],
      ['Chiroso P-16 by Wilton Benitez', 'Colombia', 1],
      ['Fundacion by Arley Delgado and Yudy Guaca', 'Colombia', 1],
      ['Clásico by Velvet Coffee', 'Colombia & Uganda, blend', 1]
    ]
  },
  {
    name: 'Andy Roasters',
    city: 'Antwerp',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['Kenya Gathiru-ini AB, Filter', 'Kenya', 1, 'light'],
      ['Kenya Gathiru-ini AB, Espresso', 'Kenya', 1, 'espresso'],
      ['Ethiopia Esayas Beriso, Filter', 'Ethiopia', 1, 'light'],
      ['Ethiopia Esayas Beriso, Espresso', 'Ethiopia', 1, 'espresso'],
      ['Holiday Season Blend, Espresso', 'Colombia & Brazil, blend', 1, 'espresso'],
      ['Colombia Los Patios Cherry, Filter', 'Colombia', 1, 'light'],
      ['Colombia Brayan Alvear, Filter', 'Colombia', 1, 'light'],
      ['Ethiopia chelbesa, Filter', 'Ethiopia', 1, 'light'],
      ['Brazil Fazenda Pinheiro, Filter', 'Brazil', 1, 'light'],
      ['Brazil Fazenda Pinheiro, Espresso', 'Brazil', 1, 'espresso'],
      ['Decaf', 'decaf', 1, 'espresso'],
      ['Blend', 'blend', 1, 'espresso'],
      ['Colombia, Tumbaga, Deca Espresso', 'Colombia, decaf', 1, 'espresso'],
      ['Blend Espresso', 'Colombia, Brazil & Guatemala, blend', 1, 'espresso']
    ]
  },
  {
    name: 'Parlor Coffee Roasters',
    city: 'Brussels',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['AA Murue, Kenya', 'Kenya', 1],
      ['Jose Posada, Colombia', 'Colombia', 1],
      ['Las Palmas, Colombia', 'Colombia', 1],
      ['Titus, Rwanda', 'Rwanda', 1],
      ['Giku, Burundi', 'Burundi', 1],
      ['Shantawene, Ethiopia', 'Ethiopia', 1],
      ['Danche, Ethiopia', 'Ethiopia', 1],
      ['Maliba, Uganda', 'Uganda', 1],
      ['La Chirimoya, Peru', 'Peru', 1],
      ['Frinsa Manis, Indonesia', 'Indonesia', 1],
      ['Frinsa Sarapan, Indonesia', 'Indonesia', 1],
      ['Huver Castillo, Colombia', 'Colombia', 1],
      ['Santa Luzia, Brazil', 'Brazil', 1],
      ['Buku Abel, Ethiopia', 'Ethiopia', 1],
      ['Bensa Bombe, Ethiopia', 'Ethiopia', 1],
      ['El Encanto Extended Fermentation, Colombia', 'Colombia', 1],
      ['Chapadao, Brazil', 'Brazil', 1],
      ['Sueno Decaf, Mexico', 'Mexico, decaf', 1]
    ]
  },
  {
    name: 'Black Potion Coffee',
    city: 'Brussels',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['Farm Tuang', '', 1, 'light'],
      ['Mushonyi', '', 1],
      ['Finca los Angeles', '', 1],
      ['Rocket flower', '', 1],
      ['Shady Bayter', '', 1, 'light'],
      ['Finca la bolsa', 'Costa Rica', 1, 'light'],
      ['Minimalism • Decaf', 'decaf', 1],
      ['Finca el Paraiso', 'Colombia', 1, 'light'],
      ['Finca agua tibia', 'Panama', 1, 'light'],
      ['Zarza bella vista', 'Colombia', 1, 'light'],
      ['Nestor Lasso', 'Colombia', 1, 'light'],
      ['Don Alexis', 'Costa Rica', 1, 'light'],
      ['Finca El Diviso', 'Colombia', 1],
      ['Lalesa Ephtah', '', 1, 'light'],
      ['Kibingo', '', 1, 'light'],
      ['Futurism • Costa Rica', 'Costa Rica', 1],
      ['Modernism • Colombia', 'Colombia', 1],
      ['Expressionism • Brazil', 'Brazil', 1],
      ['Carlos Pola', 'El Salvador', 1],
      ['Ngonyi AA', '', 1]
    ]
  },
  {
    name: 'Madmum Coffee Roasters',
    city: 'Leuven',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['Nicaragua Las Tres Hermanas', 'Nicaragua', 1, 'omni'],
      ['Guatemala Rio Tinto', 'Guatemala', 1, 'light'],
      ['Burundi Muyinga', 'Burundi', 1, 'espresso'],
      ['Mexico Decaf Motozintla', 'Mexico, decaf', 1, 'espresso'],
      ['Winter Blend', 'Ethiopia, Brazil & Burundi, blend', 1, 'omni'],
      ['Colombia Piendamo', 'Colombia', 1, 'light'],
      ['Colombia La Planta', 'Colombia', 1, 'espresso'],
      ['Brazil Minas Gerais', 'Brazil', 1, 'espresso']
    ]
  },
  {
    name: 'Matubu Coffee Roastery',
    city: 'Bruges',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['Matubu Houseblend', 'blend', 1],
      ['Limited Edition Costa Rica Finca Los Tonos Double Anaerobic', 'Costa Rica', 1],
      ['Italian Espresso Blend', 'Brazil, El Salvador & India, blend', 1, 'espresso'],
      ['Colombia Caldas Decaf', 'Colombia, decaf', 1],
      ['Colombia Huila Las Palmas Anaerobic', 'Colombia', 1],
      ['Ethiopia Yirgacheffe Chelchele', 'Ethiopia', 1],
      ['Decaf Delight', 'decaf', 1],
      ['Colombia Popayan', 'Colombia', 1],
      ['El Salvador Santa Ana', 'El Salvador', 1],
      ['India Kerala', 'India', 1],
      ['Honduras Las Mercedes', 'Honduras', 1],
      ['Barbu Dessert', '', 1],
      ['Castar Espresso', '', 1, 'espresso'],
      ['Black Albert Blend', 'blend', 1]
    ]
  },
  { name: '2:AM Coffee', city: 'Namur', co: 'BE', coffees: [] },
  { name: 'Cuperus', city: 'Antwerp', co: 'BE', coffees: [] },
  {
    name: 'OR Coffee Roasters',
    city: 'Westrem',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['XPL/06 Colombia Buenos Aires Gesha Washed', 'Colombia', 1],
      ['XPL/07 Costa Rica Vista Paraiso Java Natural', 'Costa Rica', 1],
      ['Christmas Blend 2026 – Seasonal Blend', 'Ethiopia, Brazil & Costa Rica, blend', 1, 'espresso'],
      ['Costa Rica Corazón de Jesús – Honey', 'Costa Rica', 1, 'espresso'],
      ['Kenya Gicherori AA – Washed', 'Kenya', 1, 'light'],
      ['Ethiopia Goro Muda – Natural', 'Ethiopia', 1, 'espresso'],
      ['Ethiopia Walichu Wachu – Washed', 'Ethiopia', 1, 'light'],
      ['Colombia Finca Medina Espejo Honey', 'Colombia', 1, 'light'],
      ['XPL/04 Rwanda Simbi Anaerobic', 'Rwanda', 1],
      ['Rwanda Abdul Rudahunga – washed', 'Rwanda', 1, 'light']
    ]
  },
  {
    name: 'Torrefactory',
    city: 'Mont-Saint-Guibert',
    co: 'BE',
    checked: '1 Jan 2027',
    coffees: [
      ['Café Jingle Blend', 'blend', 1, 'espresso'],
      ['Café Badaye – Jimma, Éthiopie', 'Ethiopia', 1],
      ['Café Daru Dayang – Sumatra, Indonésie', 'Indonesia', 1],
      ['Café Solana – Ocotepeque, Honduras', 'Honduras', 1],
      ['Café Simbi – Huye, Rwanda', 'Rwanda', 1],
      ['Café Colombia Bio – El Bombo, Colombie', 'Colombia', 1],
      ['Café Ethiopia Bio', 'Ethiopia', 1],
      ['Decafactory – Cauca, Colombie', 'Colombia, decaf', 1],
      ['Café Milamores', '', 1, 'espresso'],
      ['Café Banko Gotiti – Yirgacheffe, Éthiopie', 'Ethiopia', 1],
      ['Café Santa Fé Decaf – Chiapas, Mexique', 'Mexico, decaf', 1],
      ['Café Espresso Bio', '', 1, 'espresso'],
      ['Café Pérou Bio', 'Peru', 1],
      ['Café Moka', '', 1, 'espresso'],
      ['Café Mélange Italien', 'blend', 1, 'espresso'],
      ['Café Costa Rica', 'Costa Rica', 1, 'espresso'],
      ['Café Brésil', 'Brazil', 1]
    ]
  },
  {
    name: '19grams',
    city: 'Berlin',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Wilder Garcia – Peru Filter', 'Peru', 1, 'light'],
      ['No. 34 Natural – China Filter', 'China', 1, 'light'],
      ['No. 34 Natural – China Espresso', 'China', 1, 'espresso'],
      ['No. 31 Washed – China Filter', 'China', 1, 'light'],
      ['No. 31 Washed – China Espresso', 'China', 1, 'espresso'],
      ['No. 29 Anaerobic Natural – China Filter', 'China', 1, 'light'],
      ['No. 29 Anaerobic Natural – China Espresso', 'China', 1, 'espresso'],
      ['Gatta Anaerobic Washed – Äthiopien Filter', 'Ethiopia', 1, 'light'],
      ['Nachsendeauftrag – Special Edition Espresso', '', 1, 'espresso'],
      ['Hachi – Kolumbien Filter', 'Colombia', 1, 'light'],
      ['The Blue Line – For the Runners', '', 1, 'espresso'],
      ['Los Tres Potros Cuscatleco – El Salvador Espresso', 'El Salvador', 1, 'espresso'],
      ['Dusk – Filter Decaf', 'decaf', 1, 'light'],
      ['Fazenda Guariroba – Brasilien Filter', 'Brazil', 1, 'light'],
      ['Nussknacker – Nikolaus Kaffee', '', 1, 'espresso'],
      ['Life After The Party – Neujahrs Kaffee', 'Kenya', 1, 'espresso'],
      ['Copacabana Brasilien Espresso', 'Brazil', 1, 'espresso'],
      ['Los Tres Potros Cuscatleco – El Salvador Filter', 'El Salvador', 1, 'light'],
      ['Dawn – Espresso Decaf', 'decaf', 1, 'espresso'],
      ['Root – Espresso Decaf', 'decaf', 1, 'espresso'],
      ['Bloom – Filter Decaf', 'decaf', 1, 'light'],
      ['El Rincon Geisha – Kolumbien Filter', 'Colombia', 1, 'light'],
      ['24 Hz Espresso Winter-Edition', '', 1, 'espresso'],
      ['Roast for the Roar – Wilder Costa Rica Filter', 'Costa Rica', 1, 'light'],
      ['Roast for the Roar – Wilder Costa Rica Espresso', 'Costa Rica', 1, 'espresso'],
      ['Endless Summer – Classic Espresso', 'Colombia', 1, 'espresso'],
      ['Little Flower – Indien-Espresso ohne Säure & Bitterkeit', 'India', 1, 'espresso'],
      ['El Oasis – Kolumbien Filter', 'Colombia', 1, 'light'],
      ['144 Hz Espresso', '', 1, 'espresso'],
      ['90 Hz Filter', '', 1, 'light'],
      ['Ltpo 2.0', '', 1],
      ['Ltpo', '', 1],
      ['1 Hz Decaf Espresso', 'decaf', 1, 'espresso'],
      ['120 Hz Espresso', '', 1, 'espresso'],
      ['Spring Bloom – Filterröstung', 'Colombia', 1, 'light'],
      ['Decaf – entkoffeinierter Kolumbien Filter', 'Colombia, decaf', 1, 'light'],
      ['Pura Vida No. 1 – Espresso', '', 1, 'espresso'],
      ['Wild At Heart – perfect Espresso', 'Brazil', 1, 'espresso'],
      ['Decaf – entkoffeinierter Kolumbien Espresso', 'Colombia, decaf', 1, 'espresso'],
      ['Italo Disco – Espresso für Vollautomaten', 'Brazil', 1, 'espresso']
    ]
  },
  {
    name: 'Five Elephant',
    city: 'Berlin',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Kenya Karatu AB – Espresso', 'Kenya', 1, 'espresso'],
      ['Peru Abel Candia – Filter', 'Peru', 1, 'light'],
      ['Kenya Nginda Estate – Filter', 'Kenya', 1, 'light'],
      ['Colombia La Virginia Bourbon Aji – Espresso', 'Colombia', 1, 'espresso'],
      ['Colombia Miraflores – Filter', 'Colombia', 1, 'light'],
      ['Ethiopia Gatta Daye Bensa – Filter', 'Ethiopia', 1, 'light'],
      ['Kenya Gondo AA – Espresso', 'Kenya', 1, 'espresso'],
      ['Colombia La Violeta Sidra – Filter', 'Colombia', 1, 'light'],
      ['Guatemala Buena Vista Pacamara Natural – Filter', 'Guatemala', 1, 'light'],
      ['Colombia Manos Juntas – Holiday Espresso', 'Colombia', 1, 'espresso'],
      ['Ethiopia Tadese Teko – Holiday Filter', 'Ethiopia', 1, 'light'],
      ['Colombia Chiroso Imperial – Filter', 'Colombia', 1, 'light'],
      ['Colombia Finca El Mesón – Espresso', 'Colombia', 1, 'espresso'],
      ['Colombia Finca Pensilvania Laurina – Filter', 'Colombia', 1, 'light'],
      ['El Salvador Quebracho Pacamara Natural – Filter', 'El Salvador', 1, 'light'],
      ['El Salvador Tempisque Red Bourbon Natural – Espresso', 'El Salvador', 1, 'espresso'],
      ['Kenya Karinga AA – Filter', 'Kenya', 1, 'light'],
      ['El Salvador Finca Majahual Orange Bourbon – Filter', 'El Salvador', 1, 'light'],
      ['El Salvador El Ciprés – Espresso', 'El Salvador', 1, 'espresso'],
      ['Kenya Gatura – Filter', 'Kenya', 1, 'light'],
      ['Colombia Decaf – Omni Roast – Filter & Espresso', 'Colombia, decaf', 1, 'omni'],
      ['House – Filter Coffee', '', 1, 'light'],
      ['House – Espresso Coffee', '', 1, 'espresso']
    ]
  },
  {
    name: 'Fjord Coffee Roasters',
    city: 'Berlin',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Colombia, Aponte Honey – Filter', 'Colombia', 1, 'light'],
      ['Colombia, Aponte Honey – Espresso', 'Colombia', 1, 'espresso'],
      ['Kenya, Cianda Estate – Filter', 'Kenya', 1, 'light'],
      ['Kenya, Cianda Estate – Espresso', 'Kenya', 1, 'espresso'],
      ['Kenya, Ibonia Estate AA – Espresso', 'Kenya', 1, 'espresso'],
      ['Kenya, Ibonia Estate AA – Filter', 'Kenya', 1, 'light'],
      ['El Salvador, Finca Los Angeles – Espresso', 'El Salvador', 1, 'espresso'],
      ['El Salvador, Finca Los Angeles – Filter', 'El Salvador', 1, 'light'],
      ['Costa Rica, Finca Chayote – Espresso', 'Costa Rica', 1, 'espresso'],
      ['Costa Rica, Finca Chayote – Filter', 'Costa Rica', 1, 'light'],
      ['Ethiopia, Bishan Wate – Espresso', 'Ethiopia', 1, 'espresso'],
      ['Ethiopia, Bishan Wate – Filter', 'Ethiopia', 1, 'light'],
      ['Kenya, Ndundu PB – Espresso', 'Kenya', 1, 'espresso'],
      ['Kenya, Ndundu PB – Filter', 'Kenya', 1, 'light'],
      ['Guatemala, Antigua – Espresso', 'Guatemala', 1, 'espresso'],
      ['Guatemala, San Antonio – Espresso', 'Guatemala', 1, 'espresso'],
      ['Ethiopia, Okoluu – Espresso', 'Ethiopia', 1, 'espresso'],
      ['Ethiopia, Okoluu – Filter', 'Ethiopia', 1, 'light'],
      ['House Blend – Espresso', 'Kenya, blend', 1, 'espresso']
    ]
  },
  {
    name: 'Father Carpenter',
    city: 'Berlin',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Decaf, Tumbaga, Colombia – Espresso', 'Colombia, decaf', 1, 'espresso'],
      ['Ibonia Estate AA, Kenya – Espresso', 'Kenya', 1, 'espresso'],
      ['Kerinci Barokah, Indonesia – Espresso', 'Indonesia', 1, 'espresso'],
      ['Ibonia Estate AA, Kenya – Filter', 'Kenya', 1, 'light'],
      ['Kii PB, Kenya – Espresso', 'Kenya', 1, 'espresso'],
      ['Kii PB, Kenya – Filter', 'Kenya', 1, 'light'],
      ['Mukangu AB, Kenya – Filter', 'Kenya', 1, 'light'],
      ['Mukangu AB, Kenya – Espresso', 'Kenya', 1, 'espresso'],
      ['Okoluu, Ethiopia – Espresso', 'Ethiopia', 1, 'espresso'],
      ['Okoluu, Ethiopia – Filter', 'Ethiopia', 1, 'light'],
      ['Gatomboya AA, Kenya – Filter', 'Kenya', 1, 'light'],
      ['Victoria Atao, SL9, Peru – Espresso', 'Peru', 1, 'espresso'],
      ['Finca San Sebastian, Peru – Espresso', 'Peru', 1, 'espresso'],
      ['Feliciano Huayllas, SL9, Peru – Filter', 'Peru', 1, 'light'],
      ['Feliciano Huayllas, SL9, Peru – Espresso', 'Peru', 1, 'espresso'],
      ['Victoria Atao, SL9, Peru – Filter', 'Peru', 1, 'light']
    ]
  },
  {
    name: 'Röststätte',
    city: 'Berlin',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Abera Mengesa', 'Ethiopia', 1, 'light'],
      ['Banchayeu', 'Ethiopia', 1, 'light'],
      ['Colombia SL28', 'Colombia', 1, 'light'],
      ['Ngomano AA', 'Kenya', 1],
      ['Ayla Bombe Espresso', 'Ethiopia', 1, 'espresso'],
      ['Ayla Bombe', 'Ethiopia', 1, 'light'],
      ['Capital', '', 1],
      ['Brazil Espresso', 'Brazil', 1, 'espresso'],
      ['Sinfonia', '', 1],
      ['Novum', '', 1],
      ['Santiago', 'Brazil', 1],
      ['Decaf', 'decaf', 1],
      ['Brazil Coffee', 'Brazil', 1]
    ]
  },
  {
    name: 'Elbgold',
    city: 'Hamburg',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Quebraditas', 'Colombia', 1, 'light'],
      ['Kenia Decaf', 'Kenya, decaf', 1, 'light'],
      ['La Pradera', '', 1, 'light'],
      ['Evergreen', '', 1, 'espresso'],
      ['Kiawamururu', 'Kenya', 1, 'light'],
      ['La Maravilla', 'Guatemala', 1, 'espresso'],
      ['Scheingold', 'Brazil', 1, 'espresso'],
      ['La Dalia', 'El Salvador', 1, 'light'],
      ['Las Nubes Geisha', '', 1, 'light'],
      ['Bombe Anaerobic', 'Ethiopia', 1, 'light'],
      ['DON Mauricio', '', 1, 'light'],
      ['Denbi Uddo', '', 1, 'light'],
      ['Las Nubes', '', 1, 'light'],
      ['El Puente', '', 1, 'light'],
      ['Game Changer', '', 1, 'espresso'],
      ['Sechs A', '', 1, 'espresso'],
      ['Neunbar', '', 1, 'espresso'],
      ['Nobile', '', 1, 'espresso'],
      ['Mischgold', '', 1, 'light'],
      ['Ruronzi Anaerobic', 'Rwanda', 1, 'light'],
      ['Bombe', '', 1, 'espresso']
    ]
  },
  {
    name: 'Public Coffee Roasters',
    city: 'Hamburg',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Filterkaffee La Paz BIO', 'Honduras', 1, 'light'],
      ['Filterkaffee Yirgacheffe BIO', 'Ethiopia', 1, 'light'],
      ['Filterkaffee Orang Utan', 'Indonesia', 1, 'light'],
      ['Filterkaffee Huila', 'Colombia', 1, 'light'],
      ['Filterkaffee Flor del Rosario', 'Guatemala', 1, 'light'],
      ['Espresso Orang Utan', 'Indonesia', 1, 'espresso'],
      ['Espresso Dark Temptation', '', 1, 'espresso'],
      ['Espresso Moonlight', '', 1, 'espresso'],
      ['Espresso First Love', '', 1, 'espresso'],
      ['Espresso Starlight', '', 1, 'espresso'],
      ['Espresso Black Pearl', '', 1, 'espresso']
    ]
  },
  {
    name: 'Nord Coast Coffee Roastery',
    city: 'Hamburg',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Kenia Ol‘ Ochoy', 'Kenya', 1],
      ['Decaf Peru Loma Santa', 'Peru, decaf', 1, 'espresso'],
      ['El Salvador Finca El Cerro', 'El Salvador', 1, 'espresso'],
      ['Espresso Porto Blend Bio', 'Colombia & Brazil, blend', 1, 'espresso'],
      ['Espresso Black Opium', '', 1, 'espresso'],
      ['Kolumbien San Gabriel', 'Colombia', 1],
      ['Espresso Artesano Bio', '', 1, 'espresso'],
      ['Honduras Comsa Bio', 'Honduras', 1],
      ['Guatemala Las Capuchinas', 'Guatemala', 1],
      ['Ruanda Women ́s Coffee Project', 'Rwanda', 1]
    ]
  },
  {
    name: 'Playground Coffee',
    city: 'Hamburg',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Gayo Espresso / Filterkaffee', 'Indonesia', 1, 'omni'],
      ['Kiamabara Espresso / Filterkaffee', 'Kenya', 1, 'omni'],
      ['Zen Energy Decaf Espresso / Filterkaffee', 'Colombia, decaf', 1, 'omni'],
      ['Nightwalker Espresso', '', 1, 'espresso'],
      ['Moonwalker Espresso', '', 1, 'espresso'],
      ['Zima Espresso', '', 1, 'espresso'],
      ['Gujira Filterkaffee', '', 1, 'light']
    ]
  },
  {
    name: 'Heilandt',
    city: 'Cologne',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Fette Palette no.16', 'Guatemala', 1, 'light'],
      ['Mario Pérez Filter', 'Mexico', 1, 'light'],
      ['Shyira Filter', 'Rwanda', 1, 'light'],
      ['Benancio Espresso', '', 1, 'espresso'],
      ['Cosmo', 'Guatemala', 1, 'light'],
      ['Izuba Espresso', 'Burundi', 1, 'espresso'],
      ['Esperanza Filter', 'Colombia', 1, 'light'],
      ['Fette Palette no.13.1', 'Guatemala', 1, 'light'],
      ['Bohnenfreundin', '', 1],
      ['Komet', 'Brazil', 1],
      ['Halbstark', '', 1, 'espresso'],
      ['Kompanja Kaffee', '', 1],
      ['FE – Rakete – Espresso', '', 1, 'espresso'],
      ['Oaxaca', 'Mexico', 1, 'light'],
      ['Tor 5 – Bio', '', 1, 'espresso'],
      ['Schaumkrone – Bio', 'Peru', 1],
      ['La Laguna – Bio', '', 1, 'light'],
      ['Orang Utan', 'Indonesia', 1, 'espresso'],
      ['Enzo', 'Brazil', 1],
      ['24/Sieben Espresso', 'Colombia', 1, 'espresso'],
      ['Liebelein', '', 1, 'espresso'],
      ['Hundert – Bio', 'Mexico', 1, 'espresso'],
      ['24/Sieben Filter', 'Colombia', 1, 'light'],
      ['Espresso 1', '', 1, 'espresso']
    ]
  },
  {
    name: 'Ernst Kaffeeröster',
    city: 'Cologne',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Kuscha Rwanda Filter', 'Rwanda', 1, 'light'],
      ['Kuscha Costa Rica Filter', 'Costa Rica', 1, 'light'],
      ['Kuscha Brazil Filter', 'Brazil', 1, 'light'],
      ['Kuscha Ethiopia Espresso', 'Ethiopia', 1, 'espresso'],
      ['Kuscha Costa Rica Espresso', 'Costa Rica', 1, 'espresso'],
      ['Kuscha Brazil Espresso', 'Brazil', 1, 'espresso'],
      ['Ethiopia Kochere Filter', 'Ethiopia', 1, 'light'],
      ['Costa Rica Buena Vista Espresso', 'Costa Rica', 1, 'espresso'],
      ['Costa Rica Fatima Filter', 'Costa Rica', 1, 'light'],
      ['El Salvador Espresso', 'El Salvador', 1, 'espresso'],
      ['Enzo Coffee Espresso Blend', 'blend', 1, 'espresso'],
      ['Kuscha El Salvador Filter', 'El Salvador', 1, 'light'],
      ['Kuscha Sumatra Filter', 'Indonesia', 1, 'light'],
      ['Kuscha Ethiopia Filter', 'Ethiopia', 1, 'light'],
      ['Kuscha Colombia Decaf', 'Colombia, decaf', 1, 'espresso'],
      ['Kuscha House Blend', 'blend', 1, 'espresso'],
      ['Kuscha Espresso Blend', 'blend', 1, 'espresso'],
      ['Ethiopia Kochere Espresso', 'Ethiopia', 1, 'espresso'],
      ['Sumatra Asman Gayo Filter', 'Indonesia', 1, 'light'],
      ['Familienkaffee', '', 1, 'espresso'],
      ['Noorhaus Espresso Blend', 'blend', 1, 'espresso'],
      ['Blaupause Espresso Blend N°5', 'blend', 1, 'espresso'],
      ['Bruncherei Houseblend', 'blend', 1, 'espresso'],
      ['Yamu House Blend', 'blend', 1, 'espresso'],
      ['Fuchs Espresso Blend', 'blend', 1, 'espresso'],
      ['Freundschaftskaffee', '', 1, 'espresso'],
      ['Leuchtstoff Houseblend', 'blend', 1, 'espresso'],
      ['Gumo Blend #5', 'blend', 1, 'espresso'],
      ['19Sieben Houseblend', 'blend', 1, 'espresso'],
      ['Anguli Blend', 'Brazil & India, blend', 1, 'espresso'],
      ['Tulip Blend', 'blend', 1, 'espresso'],
      ['Noorhaus House Blend', 'blend', 1, 'espresso'],
      ['Frohnatur Blend', 'blend', 1, 'espresso'],
      ['Hase Espresso Blend', 'blend', 1, 'espresso'],
      ['Elexier Blend (60/40)', 'blend', 1, 'espresso'],
      ['Espresso N°2 Brazil Salitre Farm', 'Brazil', 1, 'espresso'],
      ['Brazil Fradiques Farm Espresso', 'Brazil', 1, 'espresso'],
      ['Espresso Blend N°5', 'blend', 1, 'espresso'],
      ['House Blend Espresso', 'blend', 1, 'espresso'],
      ['Espresso N°2 Brazil', 'Brazil', 1, 'espresso'],
      ['Colombia La Secreta Decaf Espresso', 'Colombia, decaf', 1, 'espresso'],
      ['Brazil Fradiques Farm Filter', 'Brazil', 1, 'light']
    ]
  },
  {
    name: 'Hoppenworth & Ploch',
    city: 'Frankfurt',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['El Higo – Honduras', 'Honduras', 1, 'omni'],
      ['Bombe – Äthiopien', 'Ethiopia', 1, 'omni'],
      ['Villa Betulia – Kolumbien', 'Colombia', 1, 'omni'],
      ['Winterglow – Guatemala / Brasilien', 'Brazil & Guatemala', 1, 'omni'],
      ['Gichathaini – Kenia', 'Kenya', 1, 'omni'],
      ['Pampojila – Guatemala', 'Guatemala', 1, 'omni'],
      ['Decaf Sertao – Brasilien', 'Brazil, decaf', 1, 'espresso'],
      ['Passeio – Brasilien', 'Brazil', 1, 'light'],
      ['BIO Café Crème', 'Peru', 1, 'espresso'],
      ['Sertao – Brasilien', 'Brazil', 1, 'espresso'],
      ['John Degenkolb – Paris Roubaix Signature Espresso', 'Brazil', 1, 'espresso'],
      ['BIO Espresso Blend', 'Peru, Tanzania & Papua New Guinea, blend', 1, 'espresso'],
      ['Natural Blend', 'Ethiopia & Brazil, blend', 1, 'espresso'],
      ['Espresso Blend', 'Brazil, Peru & India, blend', 1, 'espresso'],
      ['Lambari – Brasilien', 'Brazil', 1, 'espresso']
    ]
  },
  {
    name: 'Man Versus Machine',
    city: 'Munich',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Magarciy Honey, Guatemala', 'Guatemala', 1, 'omni'],
      ['Dulce Cajeta, Nicaragua, Washed', 'Nicaragua', 1],
      ['La Aya, El Salvador, Sudan Rume *Tantalum Edition', 'El Salvador', 1, 'omni'],
      ['Mvsm Roaster’s Choice', '', 1, 'omni'],
      ['Burtukaana, Ethiopia, Natural', 'Ethiopia', 1, 'espresso'],
      ['Dark Knight, Peru, Washed, Organic', 'Peru', 1, 'omni'],
      ['Supernatural, Ethiopia, Natural', 'Ethiopia', 1, 'espresso'],
      ['Decaf De Caña, Colombia, Sugarcane Decaf', 'Colombia, decaf', 1, 'omni'],
      ['Daily FIX, Brazil, Natural', 'Brazil', 1, 'espresso'],
      ['Sure Shot, Brazil, Natural', 'Brazil', 1, 'espresso'],
      ['Nudist Blend, Natural Espresso Blend', 'Ethiopia & Brazil, blend', 1, 'espresso']
    ]
  },
  {
    name: 'Wildkaffee',
    city: 'Grainau',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['India Nerle 1R', 'India', 1],
      ['Hello World Filter', '', 1, 'light'],
      ['Colombia El Paraíso – Anaerobic Natural', 'Colombia', 1],
      ['Kenya Kiandu AA', 'Kenya', 1],
      ['El Salvador – Coffee School Project', 'El Salvador', 1],
      ['Ethiopia Anaerobic Natural', 'Ethiopia', 1],
      ['Colombia El Paraíso', 'Colombia', 1],
      ['Äthiopien West Arsi', 'Ethiopia', 1],
      ['Guatemala San Lorenzo', 'Guatemala', 1],
      ['Balthasar No. 11 Espresso', '', 1, 'espresso'],
      ['Wilde Milde', '', 1],
      ['Wildsau Espresso', '', 1, 'espresso'],
      ['Hausespresso', '', 1],
      ['Entkoffeiniert', 'decaf', 1],
      ['Vienna Calling', '', 1],
      ['Out of the Dark', '', 1],
      ['Brasil Capim Branco', 'Brazil', 1],
      ['Wilderer Espresso', '', 1, 'espresso'],
      ['Bergsonne Espresso', '', 1, 'espresso']
    ]
  },
  {
    name: 'Günter Coffee Roasters',
    city: 'Freiburg',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Ecuador Finca Soledad Gesha »Curated by Champions«', 'Ecuador', 1, 'light'],
      ['Ethiopia Yaye Filterkaffee', 'Ethiopia', 1, 'light'],
      ['Costa Rica Finca Matilde Espresso', 'Costa Rica', 1, 'espresso'],
      ['Weihnachtskaffee Colombia La Sirena', 'Colombia', 1, 'omni'],
      ['Panama Kiva Omniroast', 'Panama', 1, 'omni'],
      ['El Salvador Pacas Filterkaffee', 'El Salvador', 1, 'light'],
      ['Kenya Gichathaini Filterkaffee', 'Kenya', 1, 'light'],
      ['Colombia El Yolombo Filterkaffee', 'Colombia', 1, 'light'],
      ['Decaf Mexico Natural', 'Mexico, decaf', 1, 'omni'],
      ['Ecuador Finca Soledad »Curated by Champions«', 'Ecuador', 1, 'light'],
      ['Brazil Fazenda Guariroba »Curated by Champions«', 'Brazil', 1, 'light'],
      ['Decaf Mexico entkoffeinierter Espresso & Filterkaffee', 'Mexico, decaf', 1, 'omni'],
      ['Marcello Sweet Blend Bio-Espresso', 'Brazil & India, blend', 1, 'espresso'],
      ['Toulouse Blend Bio-Espresso', 'Brazil, Guatemala & India, blend', 1, 'espresso'],
      ['Peru Moyobamba Bio-Filterkaffee', 'Peru', 1, 'light'],
      ['BOM DIA Espresso', 'Brazil', 1, 'espresso'],
      ['Günter Hausmischung Espresso', 'Ethiopia & Brazil', 1, 'espresso'],
      ['Marcello Strong Bio-Espressomischung', 'Brazil & Rwanda', 1]
    ]
  },
  {
    name: 'Mókuska',
    city: 'Stuttgart',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Filterkaffee Bomba de Canela', 'Costa Rica', 1, 'light'],
      ['Espresso Feliz Navidad', 'Mexico', 1, 'espresso'],
      ['Espresso Móki Reloaded', 'Ethiopia, Colombia & Brazil', 1, 'espresso'],
      ['Espresso Renato', 'Brazil', 1, 'espresso'],
      ['Filterkaffee Vista Paraiso', 'Costa Rica', 1, 'light'],
      ['Espresso Mr. Toi', 'Vietnam', 1, 'espresso'],
      ['Filterkaffee Sitio Pañelao', 'Brazil', 1, 'light'],
      ['Filterkaffee Good Night Decaf', 'Mexico, decaf', 1, 'light'],
      ['Espresso Napoles', 'Nicaragua', 1, 'espresso'],
      ['Espresso Brazilian Gold', 'Brazil', 1, 'espresso'],
      ['Espresso San Felipe Decaf', 'Mexico, decaf', 1, 'espresso'],
      ['Filterkaffee San Felipe', 'Mexico', 1, 'light'],
      ['Espresso Kuntu', 'Peru', 1, 'espresso']
    ]
  },
  {
    name: 'Franz Morish',
    city: 'Leipzig',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Osopén Gesha Organic Peru – Washed', 'Peru', 1, 'light'],
      ['Las Nubes El Salvador – Filterkaffee', 'El Salvador', 1, 'light'],
      ['Las Nubes El Salvador – Espresso', 'El Salvador', 1, 'espresso'],
      ['Simbu Papua-Neuguinea – Filterkaffee', 'Papua New Guinea', 1, 'light'],
      ['Jhoan Vergara – Decaf Experimental', 'decaf', 1, 'omni'],
      ['Jhoan Vergara – Washed Experimental', 'Colombia', 1, 'light'],
      ['Kolumbien San Sebastian – Filterkaffee', 'Colombia', 1, 'light'],
      ['Hazelnut Dal – Espresso', 'India', 1, 'espresso'],
      ['Soulmate Sip – Espresso', 'Brazil & Guatemala', 1, 'espresso'],
      ['Sunburst – Espresso', 'Colombia & Brazil', 1, 'espresso'],
      ['Kolumbien San Sebastian – Espresso', 'Colombia', 1, 'espresso'],
      ['Brasilien Exotic – Omni Roast', 'Brazil', 1, 'omni'],
      ['Kolumbien Decaf – Omni Roast', 'Colombia, decaf', 1, 'omni'],
      ['La Fiesta – Espresso', 'Brazil & Guatemala', 1, 'espresso']
    ]
  },
  {
    name: 'Deppe & Co',
    city: 'Bielefeld',
    co: 'DE',
    checked: '1 Jan 2027',
    coffees: [
      ['Pinheiro Redwine-Infused', '', 1, 'omni'],
      ['Blend', 'Ethiopia, Colombia & Brazil, blend', 1, 'espresso'],
      ['Muda Tatesa Guji G1', '', 1, 'light'],
      ['Tigrito', 'El Salvador', 1, 'light'],
      ['Bali Kintamani G1', 'Indonesia', 1, 'espresso'],
      ['Rwenzori Donkey', '', 1, 'espresso'],
      ['Decaf – Igarapé', 'decaf', 1, 'omni'],
      ['Yirgacheffe Grade 1', '', 1, 'espresso'],
      ['Kuntu Organico', 'Peru', 1, 'light'],
      ['Aquiares Estate', '', 1, 'light'],
      ['São Domingos', '', 1, 'light'],
      ['Unsere Burg', 'Brazil', 1, 'omni'],
      ['The Brazilian', 'Brazil', 1, 'espresso'],
      ['Kalle – unser Kaffee Houseblend', 'Colombia & Brazil, blend', 1, 'light'],
      ['Berta – unser Espresso Houseblend', 'Brazil & India, blend', 1, 'espresso']
    ]
  }
];
