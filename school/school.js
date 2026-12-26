// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Brew school: how each method works and how to fix the taste. In Cupgrade Cafe it trains baristas and helps them advise guests; people at home get the same lessons (Erwin, 25 Dec 2026).
// The texts are ours; keep the advice the same as advise() in index.html. Special brewers: school/brewers.js, their drawings: school/icons.js.
// The recipes, drawings and QR codes come from the app at home: school/recipes.js, made by tools/school.mjs.
(function(){
const $=s=>document.querySelector(s),CH='<svg viewBox="0 0 28 44" width="11" height="18" aria-hidden="true"><path d="M4 5l17 17L4 39" fill="none" stroke="#cf5a12" stroke-width="9"/></svg>';
/* n name, s one line, i what it is, h how it works, t the taste, w who it suits, a tips, f what to change: [how it tastes, what helps]; b the recipe in BREW when it isn't its own */
const SOUR='It’s sour',BIT='It’s bitter',WEAK='It’s watery',STRONG='It’s too strong';
const G={
v60:{n:'V60',s:'Pour-over, light and clean',i:'A cone with a paper filter. You pour the water over the coffee by hand.',
 h:['The cone sends all the water to one hole, so how you pour changes the taste.','The first bit of water lets gas out of the coffee. After that, the rest of the water reaches all of it evenly.','The paper keeps back oils and fine grounds. That makes the cup clean and light.'],
 t:'Clean and light, with clear flavours.',w:'People who like light, fruity coffee and enjoy taking a few minutes for it.',
 a:['Rinse the paper filter with hot water first. That takes away the paper taste and warms the cone.','Use a scale for the coffee and the water. It makes more difference than a special kettle.','Pour calmly, and swirl at the end so the coffee lies flat.'],
 f:[[SOUR,'Grind a little finer, or use hotter water.'],[BIT,'Grind a little coarser, or use slightly cooler water.'],[WEAK,'Use a bit more coffee: 16 g instead of 15.'],[STRONG,'Use a bit less coffee, or add hot water to the cup.'],['The water hardly runs through','Grind coarser and pour more gently. Very fine coffee blocks the paper.']]},
aeropress:{n:'AeroPress',s:'Quick, easy and hard to break',i:'A plastic tube with a plunger. The coffee steeps, then you press it through a filter.',
 h:['All the coffee sits in the water, so it brews evenly. That’s why it forgives mistakes.','The coffee is ground fairly fine, so a short steep is enough.','Pressing only separates the coffee from the grounds. Pressing harder doesn’t make it better.'],
 t:'Round and clean, somewhere between filter and French press.',w:'People who make one cup at a time, travel, or are just starting out.',
 a:['Press gently, for about 30 seconds. If it takes all your strength, the grind is too fine.','Set the plunger in right after pouring. That stops the dripping.','There are hundreds of recipes. Start with one and change one thing at a time.'],
 f:[[SOUR,'Grind a little finer, or steep 30 to 60 seconds longer.'],[BIT,'Grind a little coarser, or steep 30 seconds less.'],[WEAK,'Use a bit more coffee: 14 g instead of 13.'],[STRONG,'Add hot water to the cup.'],['It’s hard to press','Grind coarser.']]},
chemex:{n:'Chemex',s:'Pour-over for two or more',i:'A glass jug and cone in one, with a thick paper filter.',
 h:['The paper is thicker than other filters. It holds back more oils, and it slows the water down.','That’s why you grind coarser: otherwise the water stays with the coffee for too long.','More coffee means a deeper layer, and that also slows it down.'],
 t:'Very clean and bright, with little body.',w:'People who make coffee for two or more and like it light.',
 a:['Put the side of the filter with three layers against the spout. Otherwise the paper closes the spout and the water stops.','Rinse the paper well: it’s thick, so you taste it more.','Grind coarser than for a V60.'],
 f:[[SOUR,'Grind a little finer, or use hotter water.'],[BIT,'Grind a little coarser. Also check the time: much longer than 4:30 is too slow.'],[WEAK,'Use a bit more coffee: 32 g instead of 30.'],[STRONG,'Use a bit less coffee, or add hot water.'],['The water hardly runs through','Grind coarser, and check that the spout is open.']]},
kalita:{n:'Kalita Wave',s:'Pour-over that forgives a lot',i:'A pour-over with a flat bottom and a filter with folds.',
 h:['The flat bottom keeps the coffee in an even layer, so the water passes all of it in the same way.','It has three small holes. They hold the water back a little, so pouring matters less than with a V60.','The folds keep the paper off the wall, which keeps the heat in.'],
 t:'Clean and sweet, a bit rounder than a V60.',w:'People who want pour-over, but without having to pour perfectly.',
 a:['Rinse the filter without flattening the folds.','Pour in a few small steps instead of all at once.','Pour on the coffee, not on the paper.'],
 f:[[SOUR,'Grind a little finer, or use hotter water.'],[BIT,'Grind a little coarser.'],[WEAK,'Use a bit more coffee: 16 g instead of 15.'],[STRONG,'Use a bit less coffee, or add hot water to the cup.'],['The water hardly runs through','Grind coarser, and check that the folds still stand up.']]},
frenchpress:{n:'French press',s:'Full and easy, no paper',i:'Coffee and water steep together in a jug. A metal mesh keeps the coffee back.',
 h:['All the coffee sits in all the water. The longer it stands, the slower it goes, so a few extra minutes do little harm.','The mesh lets oils and fine grounds through. That gives the full, heavy cup.','Waiting lets the fine grounds sink. That does more for a clean cup than pressing.'],
 t:'Full and heavy, because no paper holds back the oils.',w:'People who like a full cup, and don’t want to buy filters.',
 a:['Be patient: after 4 minutes, stir, scoop off the foam and wait another 5.','Don’t press down to the bottom. Stop just on the coffee, or you stir up the fine grounds.','Pour it all out at once, so it doesn’t keep steeping.'],
 f:[[SOUR,'Steep it longer, or grind a little finer.'],[BIT,'Grind a little coarser, or steep a bit shorter.'],[WEAK,'Use a bit more coffee: 32 g instead of 30.'],[STRONG,'Use a bit less coffee, or add hot water.'],['There’s sludge in my cup','Wait longer before you pour, press less deep, and leave the last bit in the jug.']]},
moka:{n:'Moka pot',s:'Strong coffee from the stove',i:'A pot for the stove. Steam pushes hot water up through the coffee.',
 h:['The heat builds pressure in the base, and that pushes the water up through the coffee.','The pressure is much lower than in an espresso machine. That’s why you grind a bit coarser and don’t press the coffee down.','Sputtering means the water is nearly gone and steam comes through. That steam makes it bitter.'],
 t:'Strong and heavy. Not an espresso, but it comes closest without a machine.',w:'People who like strong coffee, or coffee with milk, without buying a machine.',
 a:['Start with hot water in the base. The coffee then spends less time on the heat. Hold the pot with a towel.','Don’t press the coffee down. Only level it.','Use low heat, and take it off as soon as it starts to sputter.'],
 f:[[SOUR,'Grind a little finer.'],[BIT,'Lower the heat, start with hot water, and stop when it sputters. Still bitter? Grind coarser.'],[WEAK,'Fill the basket all the way, without pressing.'],[STRONG,'Add hot water or milk.'],['Hardly any coffee comes up','Take it off the heat and let it cool first. Then grind coarser, and check the rubber ring and the valve.']]},
moccamaster:{n:'Filter machine',s:'A pot for several people',i:'A machine that heats the water and drips it over the coffee, such as a Moccamaster.',
 h:['The machine takes care of the heat and the pouring. You decide the rest: how much coffee, and how fine.','With a small amount the layer of coffee is thin. The water runs through too fast, so it tastes weak.','On a hot plate the coffee keeps cooking and turns bitter.'],
 t:'Balanced and familiar.',w:'People who drink more than one cup, or have no time in the morning.',
 a:['Weigh the coffee: 60 g for each litre of water. A scoop is different for every coffee.','Make at least half a pot. Very small amounts often taste weak.','Don’t leave it on the hot plate. A thermos keeps it good for longer.'],
 f:[[SOUR,'Grind a little finer.'],[BIT,'Grind a little coarser, and don’t keep it on the hot plate. Clean the machine if that was a while ago.'],[WEAK,'Use more coffee. Often there simply is too little in it.'],[STRONG,'Use a bit less coffee.'],['It tastes different every day','Weigh the coffee and measure the water. The cups on the tank are smaller than your mug.']]},
espresso:{n:'Espresso machine',s:'Small, strong and a hobby',i:'A machine that pushes hot water through finely ground coffee under pressure.',
 h:['The machine presses the water through at about 9 bar. That’s why half a minute is enough.','The grind decides how fast it runs. Finer is slower and takes more out of the coffee.','Water takes the easy way. If the coffee is uneven, it shoots through one spot and tastes sour and bitter at once.'],
 t:'Small, strong and full.',w:'People who like espresso or milk drinks, and enjoy trying things out.',
 a:['A good grinder matters at least as much as the machine.','Use a scale: 18 g in and 36 g out, in 25 to 30 seconds. Check how much fits in the basket.','Change one thing at a time. The first shots of a new bag are often off, also in a cafe.'],
 f:[[SOUR,'Grind finer if it ran faster than 25 seconds. If the time was fine, let a bit more run out.'],[BIT,'Grind coarser if it took longer than 30 seconds. If the time was fine, stop a bit sooner.'],[WEAK,'Stop sooner, or grind finer.'],[STRONG,'Let a bit more run out, or add hot water for an Americano.'],['It sprays or runs unevenly','Break up the clumps, level the coffee and press it down flat.']]},
manual:{n:'Manual espresso',s:'Espresso with your own strength',b:'espresso',i:'An espresso maker without a pump, such as the Flair or the Cafelat Robot. You press the water through the coffee yourself.',
 h:['It works like an espresso machine, but you are the pump and the kettle brings the heat.','You feel the coffee push back. Hardly any resistance means the grind is too coarse.','The metal parts take heat out of the water. Warming them first matters most with a light roast.'],
 t:'As full as from a machine, often a bit softer.',w:'People who want good espresso without a big machine, and enjoy doing it by hand.',
 r:{facts:[['Coffee','16 g'],['Out','32 g'],['Ratio','1:2'],['Time','25 to 35 s']],grind:'Fine, as for an espresso machine.',temp:'Just off the boil.',steps:['Boil the kettle and warm up the parts the water runs through.','Put 16 g of coffee in the basket, level it and press it down flat.','Pour in the water. Press gently for 5 to 10 seconds, until the first drops come.','Press harder, to 6 to 8 bar if there’s a gauge, and keep it steady.','Stop at 32 g in the cup.']},
 a:['Check the manual for the dose: some take less than 16 g, others more.','Press evenly. Letting go and pushing again makes the water find one path.','A good hand grinder that goes fine enough is worth more than the press itself.'],
 f:[[SOUR,'Warm the parts better, or grind finer.'],[BIT,'Grind coarser, or stop a bit sooner.'],[WEAK,'Stop sooner, or grind finer.'],[STRONG,'Let a bit more run out, or add hot water for an Americano.'],['It’s too heavy to press','Grind coarser. Never hang on the handles with your full weight.']]},
phin:{n:'Vietnamese phin',s:'Strong, drop by drop',i:'A small metal filter that stands on your glass. The coffee drips through slowly.',
 h:['The water drips through by its own weight, through small holes in the metal.','It takes minutes and uses little water, so the coffee gets strong.','The plate on top keeps the coffee flat. How firmly you press it also sets the speed.'],
 t:'Strong and bold. In Vietnam often with condensed milk and ice.',w:'People who like dark, strong coffee, or iced coffee with condensed milk.',
 a:['Let it bloom first: a little water, then wait 30 seconds.','It should drip, not run. About 5 minutes is normal.','Try it with condensed milk over ice.'],
 f:[[SOUR,'Grind a little finer, or use hotter water.'],[BIT,'Grind a little coarser. For very dark coffee, let the water cool a bit first.'],[WEAK,'Use more coffee, or press the plate a bit more firmly.'],[STRONG,'Add ice, water or condensed milk.'],['It stops dripping','The grind is too fine, or the plate is pressed too hard. Lift the plate a little.']]},
coldbrew:{n:'Cold brew',s:'Overnight in the fridge',i:'Coffee that steeps in cold water for a night. You can make it in a French press or a jar.',
 h:['Cold water takes the taste out much more slowly than hot water. That’s why it needs a night.','Cold water also brings out less acidity, so it tastes soft and sweet.','It’s made strong on purpose. You add the water or milk later.'],
 t:'Soft and sweet, with little acidity.',w:'People who find coffee sour or sharp, and for warm days.',
 a:['Grind it coarse, and let it steep for 12 to 16 hours in the fridge.','It gets strong. Mix it half and half with water or milk.','Keep it in the fridge, without the grounds, and drink it within a few days.'],
 f:[[SOUR,'Leave it in the fridge a few hours longer.'],[BIT,'Take it out a few hours sooner, or grind coarser.'],[WEAK,'Mix it with less water, or steep it longer.'],[STRONG,'Mix it with more water or milk.'],['It’s cloudy','Pour it through a paper filter.']]}};
const SAY=[[SOUR,'Grind a little finer.'],[BIT,'Grind a little coarser.'],[WEAK,'Use a bit more coffee.'],[STRONG,'Use a bit less coffee, or add hot water.']];
const BASIC='Water takes the taste out of coffee step by step: first sour, then sweet, then bitter. You’re looking for the point where they’re in balance.',BASICS=['<b>Grind:</b> finer coffee gives its taste faster.','<b>Time:</b> longer takes more out.','<b>Heat:</b> hotter water takes more out. Light roasts need it, dark roasts don’t.','<b>Amount:</b> more coffee makes it stronger. Strong isn’t the same as bitter.'];
const PRACTISE=['Make the same coffee three times: fine, normal and coarse. Taste them side by side, and you’ll know sour and bitter for good.','Change one thing at a time, and taste again.','Weigh the coffee and the water.','Hard tap water makes coffee dull. A water filter helps.'];
/* the lever of a hand-pressed espresso maker, in the style of the other drawings */
const PRESS='<svg viewBox="0 0 200 240"><rect x="30" y="218" width="140" height="14" rx="6" fill="#1f4d3a"/><rect x="142" y="70" width="14" height="152" fill="#1f4d3a"/><path d="M26 34L150 78" stroke="#cf5a12" stroke-width="16" stroke-linecap="round"/><rect x="82" y="58" width="12" height="40" fill="#1f4d3a"/><rect x="60" y="92" width="96" height="40" rx="4" fill="#1f4d3a"/><path d="M68 132h40l-6 16h-28z" fill="#cf5a12"/><path d="M62 172h52v22a20 20 0 0 1-20 20h-12a20 20 0 0 1-20-20z" fill="#d9e6dd"/><path d="M62 186h52v8a20 20 0 0 1-20 20h-12a20 20 0 0 1-20-20z" fill="#5a3420"/></svg>';
const plain=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const dl=L=>`<dl class="fix">${L.map(([q,x])=>`<div><dt>“${q}”</dt><dd>${x}</dd></div>`).join('')}</dl>`,ul=L=>`<ul class="dots">${L.map(x=>`<li>${x}</li>`).join('')}</ul>`,facts=L=>L.length?`<div class="facts">${L.map(([a,x])=>`<div><small>${a}</small><b>${x}</b></div>`).join('')}</div>`:'';
const icon=k=>k==='manual'?PRESS:BREW[k].icon,brew=k=>({...BREW[G[k].b||k],...G[k].r});
/* O = where we are: {cafe} in Cupgrade Cafe; send(text) sends a suggestion to Erwin and says if that worked; seen(page) counts a visit; found(name) says someone looked for a hidden brewer */
let O={};
const row=(h,pic,t,s)=>O.cafe?`<a class="item" href="#${h}">${pic?`<span class="mi" aria-hidden="true">${pic}</span>`:''}<span class="mt"><span class="t">${t}</span><span class="s">${s}</span></span>${CH}</a>`:`<a class="item dev" href="#${h}">${pic?`<span class="ic" aria-hidden="true">${pic}</span>`:''}<span><span class="t">${t}</span><br><span class="s">${s}</span></span><span class="r">${CH}</span></a>`;
/* the title sits in its own band in the app at home, and on the page in the cafe */
const page=(app,{back,title,pic,sub},body)=>{const b=back?`<a class="back" href="#${back[0]}">‹ ${back[1]}</a>`:'',h=(pic?`<div class="gh"><span class="mi" aria-hidden="true">${pic}</span><h1>${title}</h1></div>`:`<h1>${title}</h1>`)+(sub?`<p class="hint">${sub}</p>`:'');
  app.innerHTML=O.cafe?b+h+body:`<section class="band rhead"><div class="wrap sch">${b}${h}</div></section><section class="band"><div class="wrap sch">${body}</div></section>`};
const suggestBox=t=>`<form class="sug" id="sug"><label for="sugt">${t}</label><textarea id="sugt" rows="3" maxlength="500"></textarea><button class="btn">Send</button></form>`;
function wireSug(){const f=$('#sug');if(!f)return;f.onsubmit=async e=>{e.preventDefault();const t=$('#sugt'),v=t.value.trim(),b=f.querySelector('button');if(!v)return t.focus();b.disabled=true;f.querySelector('.err')?.remove();
  if(await O.send(v)){f.innerHTML='<p role="status"><b>Thanks!</b> We read every suggestion.</p>'}else{b.disabled=false;b.insertAdjacentHTML('beforebegin','<p class="err" role="alert">Could not send. Try again when you are online.</p>')}}}
function list(app){
  page(app,{title:'Brew school',sub:O.cafe?'Learn how each method works and how to fix the taste. Also handy when a guest asks about brewing at home.':'Learn how each method works, and how to fix the taste.'},
  `<div class="two les"><section><h2>Methods</h2><div class="list">${Object.entries(G).map(([k,g])=>row('school-'+k,icon(k),g.n,g.s)).join('')}${row('school-special',BICON.siphon,'Special brewers','Siphon, 9Barista, interesting projects and more')}</div>${suggestBox('Something missing, unclear or wrong? Tell us')}</section>
   <section><h2>The basics</h2><p>${BASIC}</p>${ul(BASICS)}
   <h2>How does it taste?</h2>${dl(SAY)}
   <h2>Practise</h2>${ul(PRACTISE)}
   ${O.cafe?`<h2>Tell your guests</h2>${ul(['Buy whole beans and grind them just before brewing.','No grinder at home? Grind the bag here, for their method.','Every method has a QR code with the recipe for their phone.'])}`:''}</section></div>`);wireSug()}
function one(app,k){
  const g=G[k],b=brew(k);
  page(app,{back:['school','Brew school'],title:g.n,pic:icon(k)},`<div class="two les"><section><p>${g.i}</p><p><b>Taste:</b> ${g.t}</p>${O.cafe?'':`<p><b>Good for:</b> ${g.w}</p>`}
    <h2>How it works</h2>${ul(g.h)}
    <h2>Start with this</h2>${facts(b.facts)}<p><b>Grind:</b> ${b.grind}</p>${b.temp?`<p><b>Water:</b> ${b.temp}</p>`:''}
    <details class="help"><summary>All the steps</summary><ol>${b.steps.map(x=>`<li>${x}</li>`).join('')}</ol></details>${O.cafe?'':`<a class="btn" href="#recipe-${b.key}">Brew it with a timer ›</a>`}</section>
   <section><h2>Tips</h2>${ul(g.a)}<h2>How to fix the taste</h2>${dl(g.f)}<p class="hint">Change one thing at a time.</p>
    ${O.cafe?`<h2>What to tell a guest</h2><p><b>Good for:</b> ${g.w}</p><button class="btn" id="qr">Show QR code</button><p class="hint">The guest scans it and gets ${g.b?'the espresso':'this'} recipe on their own phone, step by step. It’s free, without an account.</p>`:''}</section></div>`);
  if(O.cafe)$('#qr').onclick=()=>{const d=document.createElement('dialog');d.className='qr';d.setAttribute('aria-label','QR code: '+g.n);
    d.innerHTML=`<h2>${g.n}</h2><p>Point your camera at the code to get this recipe on your phone.</p><svg viewBox="0 0 ${b.qr[0]} ${b.qr[0]}" role="img" aria-label="QR code" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${b.qr[0]}v${b.qr[0]}H0z"/><path fill="#000" d="${b.qr[1]}"/></svg><p><b>cupgrade.app</b></p><button class="btn">Close</button>`;
    document.body.append(d);d.querySelector('button').onclick=()=>d.close();const off=()=>d.close();addEventListener('hashchange',off,{once:true});d.onclose=()=>{removeEventListener('hashchange',off);d.remove()};d.showModal()}}
/* special brewers: a search box and the most popular first. The search is kept, so going back shows the same list */
let Q='';
const match=q=>{const w=plain(q).split(' ').filter(Boolean);return BREWERS.filter(x=>{if(!w.length)return !x.hide;const t=' '+plain([x.n,x.a,x.s].join(' '));return w.every(y=>t.includes(x.hide?' '+y:y))&&(!x.hide||w.join('').length>3)})};
function special(app){
  page(app,{back:['school','Brew school'],title:'Special brewers',sub:'Less common ways to make coffee, most popular first. The projects at the end just came out, or are still on their way.'},
  `<input class="search" id="bq" type="search" placeholder="Search a brewer" aria-label="Search a brewer" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false"><div class="list" id="bl"></div><p class="hint" id="bn" role="status"></p>${suggestBox('Know one that should be here? Tell us')}`);
  const i=$('#bq'),draw=()=>{Q=i.value;const L=match(Q);$('#bl').innerHTML=L.map(x=>row('school-b-'+x.id,BICON[x.id],x.n+(x.st?' <span class="new">Project</span>':''),x.s)).join('');$('#bl').hidden=!L.length;$('#bn').textContent=L.length?'':'We don’t have this one yet. Tell us below, and we’ll look at it.';
    /* nothing found: put the name in the box below, unless they typed something there themselves */const t=$('#sugt');if(t&&(!t.value||t.dataset.auto)){t.value=L.length?'':Q.trim();t.dataset.auto=t.value?'1':''}};
  i.value=Q;i.oninput=draw;$('#sugt').oninput=e=>{e.target.dataset.auto=''};draw();wireSug()}
function brewer(app,x){if(x.hide)O.found(x.n);
  const host=u=>new URL(u).hostname.replace(/^(www|global)\./,''),link=(u,c,t)=>`<a class="${c}" href="${esc(u)}" target="_blank" rel="noopener">${t+host(u)} ›</a>`;
  page(app,{back:['school-special','Special brewers'],title:x.n,pic:BICON[x.id]},`<div class="two les"><section>${x.st?`<p><span class="new">Project</span> ${x.st}.</p>`:''}<p>${x.i}</p>${x.m?link(x.m,'btn site '+(O.cafe?'alt':'ghost'),'Go to '):''}<h2>How it works</h2>${ul(x.h)}</section>
   <section>${x.f.length?`<h2>Start with this</h2>${facts(x.f)}`:''}<h2>Tips</h2>${ul(x.t)}${x.src?`<p class="hint">Read more: ${link(x.src,'ml','')}</p>`:''}</section></div>`)}
/* h = the part of the address after #: school, school-v60, school-special, school-b-siphon */
function open(app,h,o){O={cafe:false,send:async()=>false,seen(){},found(){},...o};const k=h.slice(7),x=h.startsWith('school-b-')&&BREWERS.find(b=>b.id===h.slice(9));
  if(k&&k!=='special'&&!x&&!Object.hasOwn(G,k)){location.replace('#school');return}
  if(k!=='special'&&!x)Q='';O.seen(k||'list');x?brewer(app,x):k==='special'?special(app):k?one(app,k):list(app)}
/* pages: the lessons for the web pages in brew-school/, made by tools/recipe-pages.mjs */
window.SCHOOL={open,keys:Object.keys(G),pages:()=>({SAY,BASIC,BASICS,PRACTISE,L:Object.keys(G).map(k=>({k,...G[k],icon:icon(k),brew:brew(k)}))})};
})();
