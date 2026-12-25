// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Café espresso machines and grinders for Cupgrade Café, on top of the ones the app at home knows (cafe/gear.js).
// Rules (Erwin, 25 Dec 2026): baristas only see the basics; programming doses or temperature stays out, the manual link covers that. Facts come from the linked manual or catalogue.
// Nothing found = leave it out, never guess. After a change, raise ?v= in cafe.html.
(function(){
const A='Stops by itself at the set amount of water',W='Has scales: stops by itself at the set weight in the cup',M='You start and stop the shot yourself',P='You start and stop the shot yourself, with a paddle',L='Lever machine: you pull every shot by hand';
const S='https://cdn.shopify.com/s/files/1/',CAT='https://lamarzoccousa.com/wp-content/uploads/2025/03/Productcatalog2025.pdf',SAN='https://partners.procoffeegear.com/cdn/shop/files/GENERAL_BOOK_2025_EN.pdf',ROC='https://rocket-espresso.com/pdf/ROCKET_Commercial_Catalog.pdf',DC='https://www.dallacorte.com/uploads/14.06.23-PO-EN.pdf';
const TB='Three buttons per group: single, double, and one that runs until you press it again.',DOSE='Press a dose button. To stop sooner, press it again.';
/* n name · v versions [name, how it differs, basics of its own] · d how it works when there are no versions · b basics for every version · m manual · c 1 = the link is a catalogue, not a manual · a also known as */
const machines=[
 {n:'La Marzocco Linea Classic S',m:S+'2222/6103/files/LineaClassicS_Manual.pdf',v:[['AV',A,TB+' Any button also stops a shot.'],['EE',M,'One brew switch per group: press to start, press again to stop.']]},
 {n:'La Marzocco Linea Classic',v:[['AV',A],['EE',M],['MP',P]]},
 {n:'La Marzocco Linea PB',m:S+'2222/6103/files/LineaPB_Manual.pdf',v:[['AV',A,TB],['ABR',W,'Put the cup on the scale before you start, or its weight counts as coffee.'],['MP',P,'Move the paddle to start the shot.']]},
 {n:'La Marzocco KB90',m:'https://lamarzoccousa.com/wp-content/uploads/2025/07/MAN.22.1.02_KB90_EN_V3.1_ONLINE-min.pdf',v:[['AV',A],['ABR',W]],b:'Three buttons per group: single, double and continuous. Careful: with the steam flush on, hot steam comes out 2 seconds after you take the portafilter out.'},
 {n:'La Marzocco GB5 S',m:CAT,c:1,v:[['AV',A],['ABR',W],['EE',M]]},
 {n:'La Marzocco GB5',m:'https://au.lamarzocco.com/wp-content/uploads/2023/09/MAN.3.1.02_GB5-FB80_EN_V3.0_ONLINE.pdf',v:[['AV',A,'Press one of the brew buttons to start.'],['EE',M],['MP',P,'Move the paddle to start the shot.']]},
 {n:'La Marzocco Strada S',m:CAT,c:1,v:[['AV',A],['ABR',W]]},
 {n:'La Marzocco Strada X',m:CAT,c:1,d:'By hand with the paddle, with a saved pressure profile, or stopping at a set weight'},
 {n:'La Marzocco Leva S',m:CAT,c:1,d:L},{n:'La Marzocco Leva X',m:CAT,c:1,d:L},
 {n:'La Marzocco Modbar',m:CAT,c:1,v:[['AV',A],['ABR',W]]},
 {n:'La Marzocco GS3',m:CAT,c:1,v:[['AV',A],['MP',P]]},
 {n:'Victoria Arduino Eagle One',m:'https://www.manualslib.fr/manual/109724/Victoria-Arduino-Eagle-One.html',d:A,b:'Press one of the dose buttons on the group.'},
 {n:'Victoria Arduino Eagle One Prima',a:'E1 Prima',m:S+'0014/0584/5577/files/E1PrimaManual.pdf',d:'Stops by itself at the set dose',b:'Press one of the three dose buttons. Run some water through the group for 2 seconds before you put the portafilter in.'},
 {n:'Victoria Arduino Black Eagle Maverick',m:'https://argo.webstaurantstore.com/documents/pdf/black_eagle_maverick_user_manual.pdf',v:[['Gravimetric',W],['Volumetric',A]],b:'Per group: single, double and continuous.'},
 {n:'Victoria Arduino Black Eagle',a:'VA388',v:[['Gravimetric',W],['Volumetric',A]]},
 {n:'Nuova Simonelli Aurelia Wave',v:[['Digit T3','Touch screen; the dose per button is set there','Five buttons per group: 1 or 2 short, 1 or 2 long, and continuous. Run some water through the group for 2 seconds before you put the portafilter in.',S+'0014/0584/5577/files/Aurelia-Wave-Manual-All.pdf'],['Volumetric',A],['Semiautomatic',M]]},
 {n:'Nuova Simonelli Appia Life',m:'https://argo.webstaurantstore.com/documents/pdf/brochure/appia_life_brochure.pdf',c:1,v:[['Volumetric',A],['Semiautomatic',M],['XT',A+', with a small display and five buttons per group']]},
 {n:'Synesso MVP',m:S+'0567/8563/3459/files/synesso-mvp.pdf',d:'One pump for all groups. Works by hand, or with a program that stops by itself',b:'Handle to the left starts the shot or goes to the next stage. A short move to the right stops it.'},
 {n:'Synesso MVP Hydra',m:S+'0567/8563/3459/files/synesso-mvp.pdf',d:'Each group has its own pump. Works by hand, or with a program that stops by itself',b:'Handle to the left starts the shot or goes to the next stage. A short move to the right stops it.'},
 {n:'Synesso S200',m:'https://www.barneo.ru/instructions/1557748592701_Owners-Manual-S200-2018.pdf',d:A,b:'Handle to the left pulls one set shot, to the right the other. Move it again to stop sooner.'},
 {n:'Synesso ES.1',a:'ES1',m:'https://es1synesso.zendesk.com/hc/en-us/article_attachments/18200247284123',d:'Works by hand, or with a saved program',b:'Paddle to the left starts the shot, to the right stops it.'},
 {n:'Slayer Espresso V3',m:S+'1566/4409/files/manual-espressoV3-v52.pdf',d:M+', with a lever per group',b:'Lever in the middle wets the coffee slowly, all the way left is full pressure, all the way right stops the shot.'},
 {n:'Slayer Espresso Single Group',m:S+'1566/4409/files/manual-espressoSG-v71.pdf',d:M+', with a lever',b:'Lever in the middle wets the coffee slowly, all the way left is full pressure, all the way right stops the shot.'},
 {n:'Slayer Steam LP',m:S+'1566/4409/files/manual-steamLP-v2-0.pdf',d:'Two saved shots per group that stop by themselves, or by hand',b:'Move the paddle to shot 1 or shot 2. Move it back to stop.'},
 {n:'Slayer Steam EP',m:S+'1566/4409/files/manual-steamEP-v2-0.pdf',d:A,b:'Press a brew button to start. Press it again to stop a shot by hand.'},
 {n:'Slayer Steam Single',m:'https://slayerespresso.com/product/steam-single/',c:1,d:'By hand with a 3-position lever; it can record a shot and play it back'},
 {n:'Sanremo Café Racer',m:'https://www.manualslib.com/manual/1267128/Sanremo-Cafe-Racer.html',d:'Measures the water per shot; the display shows ml, seconds, temperature and pressure'},
 {n:'Sanremo F18',m:'https://www.manualslib.com/manual/2187749/Sanremo-F18.html',v:[['SB',A],['MB',A]],b:'Buttons: espresso, long coffee, double espresso, double long coffee, and continuous.'},
 {n:'Sanremo Opera 2.0',m:SAN,c:1},
 {n:'Sanremo D8',m:SAN,c:1,v:[['Standard','Dose buttons, with a shot timer'],['Pro','Dose buttons, with a shot timer and adjustable pre-infusion']]},
 {n:'Sanremo Verona',m:SAN,c:1,v:[['SED','Set doses, chosen with buttons'],['SAP','Semi-automatic'],['RS','Pre-infusion can be started and stopped per group']]},
 {n:'Sanremo Torino',m:SAN,c:1,v:[['SED','Set doses, chosen with buttons'],['SAP','Semi-automatic']]},
 {n:'Sanremo Zoe',m:SAN,c:1,v:[['SED','Set doses, chosen with buttons'],['SAP','Semi-automatic'],['Competition','With a shot timer']]},
 {n:'Sanremo YOU',m:SAN,c:1,d:'By hand with a paddle, or with a saved profile'},{n:'Sanremo Cube',m:SAN,c:1},
 {n:'LaCimbali M26',a:'La Cimbali',m:S+'2222/6103/files/M26_Manual.pdf',v:[['DT',A,'Press a dose button. The continuous button stops a shot at any time.'],['C',M,'Press the coffee button to start, press it again to stop.']]},
 {n:'LaCimbali M100',a:'La Cimbali'},
 {n:'Faema E71E',m:S+'2222/6103/files/E71E_USER_MANUAL.pdf',d:A,b:DOSE},{n:'Faema E71'},{n:'Faema E61 Legend'},
 {n:'Faema President',m:S+'2222/6103/files/PresidentGTi_Manual.pdf',v:[['GTI',A],['A',A+', with a temperature dial per group']],b:DOSE},
 ...[['Classe 5','https://res.katom.com/products/019/019-CLASSE5S1W/019-CLASSE5S1W_manual.pdf'],['Classe 7','https://www.seattlecoffeegear.com/cdn/shop/files/rancilio-classe-7-usb-user-manual.pdf'],['Classe 9','https://www.seattlecoffeegear.com/cdn/shop/files/rancilio-classe9-user-manual.pdf']].map(([n,m])=>({n:'Rancilio '+n,m,v:[['S',M,'Press the start/stop button, and press it again to stop.'],['USB',A,'Press the button of the drink you want.']]})),
 {n:'Rancilio Classe 5 Crono',a:'C5 Crono',d:A},
 {n:'Rocket Boxer',m:ROC,c:1,v:[['Standard',A],['Timer',A+', with a shot timer'],['Tank',A+', with its own water tank']]},
 {n:'Rocket Boxer Evo',m:ROC,c:1,d:A},{n:'Rocket RE A Timer',m:ROC,c:1,d:A},{n:'Rocket RE Doppia',m:ROC,c:1,d:A},
 {n:'Rocket R 9',m:ROC,c:1,d:'Stops by itself at the set dose'},{n:'Rocket R 9V',m:ROC,c:1,d:'Works with a paddle'},
 {n:'Kees van der Westen Mirage',m:'https://www.coffeeparts.com.au//media/documents/mirage-installation-and-user-manual.pdf',v:[['Touchpad',A,'Press one of the lower buttons. Any button on the pad stops the shot. The upper button is on and off by hand.'],['Bastone','A stick switch with two set amounts','Press briefly to start, press again to stop. The small switch under it picks amount 1 or 2.']]},
 {n:'Kees van der Westen Spirit',d:'Set doses, with a shot timer above each group'},{n:'Kees van der Westen Speedster'},{n:'Kees van der Westen Spiritello',d:L},
 {n:'Astoria Tempesta',a:'Astoria Storm SAEP',m:S+'0567/8563/3459/files/tempesta.pdf',v:[['Standard',A],['F.R.C.',A+', and a lever per group for shots by hand']],b:DOSE},
 {n:'Wega Polaris',m:S+'0275/9324/4787/files/polaris-epu.pdf',v:[['EVD',A,DOSE],['EPU',M,'Press the switch to start, press it again to stop.']]},
 {n:'Dalla Corte EVO2',m:DC,c:1},{n:'Dalla Corte ICON',m:DC,c:1},
 {n:'Dalla Corte XT',m:DC,c:1,v:[['Classic','Six buttons per group, each with its own set dose'],['Barista','A lever to change the water flow by hand']]},
 {n:'Dalla Corte Zero',m:DC,c:1,v:[['Classic','Without changing the water flow by hand'],['Barista','A lever with four steps of water flow']]},
 {n:'Dalla Corte Mina',m:DC,c:1,d:'Stops by itself at the set dose, or works by hand'},{n:'Dalla Corte Studio',m:DC,c:1,d:'Stops after a set time'},
];
/* n name · by how it doses · s small step on its scale, only when a lower number is finer · u unit · f which way is finer, for grinders without a clear scale: cw = clockwise, ccw = counterclockwise · m manual */
const T='by time',G='by weight',ME='https://lamarzoccousa.com/wp-content/uploads/2021/02/qsg-mazzer-majorV-roburS-konyS-020821.pdf',MO=S+'0275/9324/4787/files/Mazzer-All-E-Grinders-User-Manual-1.pdf',MY='https://www.manualslib.fr/manual/671177/Victoria-Arduino-Mythos-My-75.html',M2=S+'1351/8819/files/VA_Mythos_2.pdf',CO=S+'1201/3604/files/E8_OD_M_EN.pdf',LU='https://res.katom.com/products/651/651-LUNA/651-LUNA_manual.pdf',PG='https://partners.procoffeegear.com/cdn/shop/files/',AT='https://support.clivecoffee.com/eureka-atom-65-user-manual',AW='https://support.clivecoffee.com/en/eureka-atom-w-65-/-w-75-espresso-grinder-setup-guide',CE='https://www.manualslib.com/manual/1471571/Ceado-E37j.html',all=(L,o)=>L.map(n=>({n,...o}));
const grinders=[
 {n:'Mahlkönig E65S',by:T,s:.1},{n:'Mahlkönig E65S GbW',by:G,s:.1,m:S+'0879/4007/1753/files/Mahlkoenig_Instruction_Manual_E65S_GbW.pdf'},
 {n:'Mahlkönig E65W GbS',by:G,s:5,u:'µm',m:'https://argo.webstaurantstore.com/documents/pdf/10ae65wgbsb_mahlkonig_e65w_gbs_original_instructions_en_web_1_.pdf'},
 {n:'Mahlkönig E80 Supreme',by:T,s:.1,m:S+'0883/1926/files/Mahlkoenig_Instruction_Manual_E80_Supreme.pdf'},{n:'Mahlkönig E80S GbW',by:G,s:.1,m:PG+'E80S_GBW_Operating_Manual.pdf'},{n:'Mahlkönig E80W GbS',by:G,s:5,u:'µm',m:PG+'e80w-gbsinstruction.pdf'},
 {n:'Mahlkönig EK43',s:.1,m:PG+'mahlkonig-EK-user-manual.pdf'},{n:'Mahlkönig EK43 S',s:.1,m:PG+'mahlkonig-EK-user-manual.pdf'},{n:'Mahlkönig EK Omnia',by:T,s:5,u:'µm',m:'https://artizancoffee.com/s/Mahlkoenig_EK-OMNIA_Allround_Grinder_Original_instruction_manual_EN_WEB.pdf'},{n:'Mahlkönig Peak'},
 ...all(['Mazzer Major V','Mazzer Kony S','Mazzer Robur S'],{by:T,f:'ccw',m:ME}),{n:'Mazzer Super Jolly V Up',by:T,f:'ccw',m:S+'0079/0665/6292/files/SUPER_JOLLY_V_up_Instruction_manual.pdf'},{n:'Mazzer Super Jolly V Pro',by:T},...all(['Mazzer Super Jolly','Mazzer Major','Mazzer Kony','Mazzer Robur','Mazzer Royal','Mazzer Stark'],{f:'ccw',m:MO}),
 {n:'Victoria Arduino Mythos One',by:T,f:'cw',m:'https://manualmachine.com/victoriaarduino/mythos1/22127590-user-handbook-manual'},{n:'Victoria Arduino Mythos 2',by:T,m:M2},{n:'Victoria Arduino Mythos 2 Gravimetric',by:G,m:M2},...all(['Victoria Arduino Mythos MY75','Victoria Arduino Mythos MY85'],{by:T,f:'cw',m:MY}),...all(['Victoria Arduino Mythos MYG75','Victoria Arduino Mythos MYG85'],{by:G,f:'cw',m:MY}),
 {n:'Nuova Simonelli MDXS On Demand',by:T,f:'cw',m:'https://manualmachine.com/nuovasimonelli/mdxsondemand/20689544-user-handbook-manual'},
 ...all(['Eureka Atom 65','Eureka Atom 75'],{by:T,f:'cw',m:AT}),...all(['Eureka Atom W 65','Eureka Atom W 75'],{by:G,f:'cw',m:AW}),...all(['Eureka Helios 65','Eureka Helios 80'],{by:T,f:'cw',m:'https://www.rigtigkaffe.dk/themes/rigtigkaffev2/manualer/Eureka_Helios-EN.pdf'}),
 ...all(['Fiorenzato F64 EVO','Fiorenzato F83 E'],{by:T}),{n:'Fiorenzato F4 EVO',by:T,f:'ccw',m:'https://manualslib.mx/manual/713193/Fiorenzato-F4-Evo.html?page=76'},{n:'Fiorenzato F64 EVO XGi',by:G,f:'ccw',m:'https://mcgrp.ru/files/viewer/996050/23'},
 ...all(['Compak E5 OD','Compak E6 OD','Compak E8 OD','Compak E10 Conic OD'],{by:T,f:'ccw',m:CO}),{n:'Compak F8'},
 {n:'Anfim SP II',by:T,f:'cw',m:S+'0576/9619/0631/files/User_Manual_SP_II.pdf'},...all(['Anfim Luna','Anfim Alba'],{by:T,f:'ccw',m:LU}),
 ...all(['Ceado E37J','Ceado E37S','Ceado E37T'],{by:T,m:CE}),{n:'Rancilio Kryo 65 OD',by:T,f:'ccw',m:'https://manualmachine.com/rancilio/kryo65od/5995428-owners-manual/'},
 ...all(['Sanremo SR 64 OD','Sanremo SR 83 OD'],{by:T}),{n:'Sanremo X-One',by:G},...all(['Dalla Corte DC One','Dalla Corte DC Two','Dalla Corte Max'],{}),{n:'La Marzocco Swan'},
];
/* batch brewers. l = a full batch in litres, only when the maker says so; the rest as with machines */
const ONE=l=>`One batch at a time, up to ${l} litres`,TWO=l=>`Two batches at a time, up to ${l} litres each`,TB3='Thermos under the brewer, paper filter and coffee in the basket, and make the coffee level. Put the basket back, choose the recipe and start.';
const FB='Paper filter and coffee in the basket, slide it all the way in, and an empty thermos under it. Touch the batch you want, then START. Leave the basket in until it stops dripping.',WS='https://argo.webstaurantstore.com/documents/pdf/',FE=[WS+'fetco_22312_user_guide.pdf',WS+'e2241us-1a115-ma011_manual.pdf',S+'0895/0582/5064/files/USER_GUIDE_2251.pdf'];
const MB='Fill the water tank, put a paper filter with coffee in the basket and the jug or thermos under it, then switch it on.',CB='Paper filter and coffee in the container, water arm over it. Check that the container is empty, choose the amount and press OK. The stop button stops it.';
const brewers=[
 {n:'3TEMP Hipster',a:'3 temp',b:TB3,l:2.5,v:[['1 group',ONE(3.8),'','https://3temp.online/documents/ManualHispter1Grp.pdf',3.8],['2 group',TWO(2.5),'','',2.5],['UC','Under the counter, up to 3.8 litres','','',3.8],['Wall','On the wall','','https://manuals.online/3temp/brewing-system/hipster-wall/user-manual/14j8t'],['PULS','Up to 3.8 litres','','https://manuals.online/3temp/coffee-maker/hipster-puls/user-manual/1cmdw',3.8],['KOBRA','','','https://manuals.online/3temp/coffee-maker/hipster-kobra/user-manual/1bbao']]},
 ...[['2231',0,ONE,3.8],['2232',0,TWO,3.8],['2241',1,ONE,3.8],['2242',1,TWO,3.8],['2251',2,ONE,6],['2252',2,TWO,6]].map(([k,i,w,l])=>({n:'Fetco CBS-'+k,d:w(l),b:FB,m:FE[i],l})),
 {n:'Fetco CBS-1221',m:S+'1566/4409/files/CBS-1221_P194_Oct_23.pdf'},{n:'Fetco CBS-2130 XTS',a:'2131 2132'},{n:'Fetco CBS-2140 XTS',a:'2141 2142',m:S+'1204/5544/files/P130_CBS-2140_XTS_UG.pdf'},{n:'Fetco CBS-2150 XTS',a:'2151 2152',m:S+'1204/5544/files/XTS_2150_User_Guide.pdf'},
 {n:'Marco Jet 6',d:ONE(6),l:6,m:'https://assets.catering-appliance.com/content/product-docs/20/00/jet-6-1000850-manual.pdf'},{n:'Marco Jet Twin',d:'Two batches at a time'},{n:'Marco Bru F45M'},{n:'Marco Bru F60M'},
 {n:'Moccamaster CDT Grand',a:'Technivorm',d:'1.8 litres, into a thermos',l:1.8,b:MB},{n:'Moccamaster CD Grand',a:'Technivorm',d:'1.8 litres',l:1.8,b:MB},{n:'Moccamaster KBG',a:'Technivorm',d:'1.25 litres, into a glass jug',l:1.25,b:MB},{n:'Moccamaster KBGT',a:'Technivorm',d:'1.25 litres, into a thermos',l:1.25,b:MB},
 {n:'Bunn Infusion ICB',m:'https://www.webstaurantstore.com/documents/pdf/bunn_icb_manual.pdf',v:[['Single','One batch at a time'],['Twin','Two batches at a time']],b:'Paper filter and coffee in the funnel, slide it in, and an empty thermos under it. Switch that side on, choose the size and press BREW. After you stop it, water keeps running until the funnel is empty.'},
 {n:'Bunn Single SH DBC',d:ONE(5.7),l:3.8},{n:'Bunn Dual SH DBC',d:'Two batches at a time'},{n:'Bunn Axiom'},
 {n:'Curtis G4',v:[['Single','One batch at a time'],['Twin','Two batches at a time']]},{n:'Curtis G3',v:[['Single','One batch at a time'],['Twin','Two batches at a time']]},
 {n:'Bravilor Bonamat Mondo',d:'1.7 litres per jug',l:1.7},{n:'Bravilor Bonamat Matic',d:'1.7 litres per jug',l:1.7},...['Novo','TH','B5','B10','B20','B40'].map(k=>({n:'Bravilor Bonamat '+k})),
 ...[5,10,20,40].map(l=>({n:'Animo ComBi-line CB'+l,a:'CB '+l,d:`Up to ${l} litres in a container`,l:Math.min(l,20),b:CB})),{n:'Animo Excelso'},{n:'Animo M-line'},
];
window.CAFE={machines,grinders,brewers}})();
