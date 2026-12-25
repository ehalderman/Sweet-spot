// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Cupping in Cupgrade Cafe: an intro page and a guide with a timer. Nothing goes to the database; the phone only remembers the set-up and a cupping that is going on.
// Rules: SCA Standard 102-2024 (sample preparation and tasting mechanics), told in our own words. It gives no minutes for tasting: 8 to 10 minutes is from the older (2004) rules.
(function(){
const RULES='https://sca.coffee/research/coffee-standards',KEY='ss.cafe.cup';
const BREAK=240,EARLY=180,TASTE=480,WARM=900,COLD=2700,OLD=2*36e5;// seconds since the first pour. WARM and COLD are calculated for a 200 to 250 ml ceramic bowl in a room of 21 °C (55 °C after about 18 min, 37 °C after 45 to 60) and checked against Barista Hustle (70 °C after 4.5 min, then passes 5 min apart at 65, 55 and 45 °C) and a measured porcelain cup. OLD: a cupping of more than two hours ago is over
const $=s=>document.querySelector(s);
const BOWLS=[200,220,250];// ml
let S={n:2,ml:200,own:0,full:0,step:null,t0:null};try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x)S={...S,...x}}catch(e){}
S.n=Math.min(6,Math.max(1,Math.round(+S.n)||2));S.ml=Math.min(350,Math.max(150,Math.round(+S.ml)||200));S.full=S.full?1:0;if(!BOWLS.includes(S.ml))S.own=1;
const keep=o=>{Object.assign(S,o);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const each=()=>S.full?5:2,cups=()=>S.n*each(),dose=()=>Math.round(S.ml*8.25/15)/10,going=()=>S.step!=null&&Date.now()-(S.t0||S.at||0)<OLD;
const secs=()=>S.t0?Math.max(0,(Date.now()-S.t0)/1000):0,mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const cp=n=>n+(n===1?' cup':' cups'),cf=n=>n+(n===1?' coffee':' coffees');

/* one bowl, cut open: dry coffee, the crust, a spoon through it, clean, and tasting */
const spoon=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-4" y="-92" width="8" height="78" fill="#111"/><ellipse rx="15" ry="20" fill="#111"/></g>`;
const pic=k=>{const wet=k!=='dry',c='#6b3f22',d='#3a2114';return`<svg class="cpic" viewBox="0 -22 240 192" aria-hidden="true"><defs><clipPath id="cpc"><path d="M42 50h156v12c0 52-32 88-78 88s-78-36-78-88z"/></clipPath></defs><path d="M30 50h180c0 66-38 110-90 110S30 116 30 50z" fill="#cf5a12"/><path d="M42 50h156v12c0 52-32 88-78 88s-78-36-78-88z" fill="#fff"/><g clip-path="url(#cpc)">${wet?`<rect x="30" y="50" width="180" height="112" fill="${c}"/>`:''}<path d="M30 ${wet&&k!=='crust'?132:wet?144:112}h180v60H30z" fill="${d}"/>${k==='crust'?`<rect x="30" y="50" width="180" height="22" fill="${d}"/>`:k==='break'?`<path d="M30 50h62l-14 22H30zM150 50h60v22h-46z" fill="${d}"/>`:k==='skim'?`<rect x="30" y="50" width="70" height="8" fill="#d9a566"/>`:''}</g>${k==='break'?spoon(120,76,18):k==='skim'?spoon(110,62,40):k==='taste'?spoon(136,74,28):''}</svg>`};

const STEPS=()=>{const N=cups(),many=S.n>1;return[
  {h:'Weigh the coffee',p:'dry',big:`${dose()} g for each cup`,L:[`Weigh every cup on its own: ${cp(each())} of ${many?'each coffee':'your coffee'}, ${N} in total.`,`Heat the water to 93 °C (200 °F). You need ${(N*S.ml/1000).toFixed(1)} litres, and some more to rinse the spoons.`,many?'Want to taste blind? Let someone else put the cups down, with the names under them.':'']},
  {h:'Grind each cup',p:'dry',big:'A bit coarser than for filter coffee',L:[many?'First run a little of the next coffee through the grinder and throw it away. That clears out the coffee before it.':'First run a little of the coffee through the grinder and throw it away.','Then grind cup by cup, straight into its own cup. Don’t wait long before the next steps: ground coffee loses its smell.']},
  {h:'Smell the dry coffee',p:'dry',big:'Nose close to the cup',L:['Give the cup a small shake and smell. Go past all cups.','What does it remind you of: nuts, chocolate, fruit, flowers?',each()>1?`Do the ${each()} cups of one coffee smell the same?`:'']},
  {h:'Pour the water',p:'crust',big:`Up to the rim, ${S.ml} ml at 93 °C`,L:['Tap the button when you start on the first cup.','Keep the same pace and remember the order: you go past the cups in this order each time.','Pour over all the coffee, so it all gets wet. Don’t stir.'],go:'I’m pouring now'},
  {h:'Leave the crust alone',p:'crust',big:'',wait:BREAK,next:'until you break the crust',L:['The coffee floats up and makes a crust. Don’t touch the cups.','You can already smell the wet coffee above the crust.'],early:'Break the crust now'},
  {h:'Break the crust',p:'break',big:'Stir about three times and smell',L:['Start with the first cup you poured. Put your nose just above it while you push the crust open with the back of the spoon.','This is when the smell is strongest.','Rinse the spoon in hot water before each next cup.','Try to do all cups before 5 minutes.'],clock:1},
  {h:'Take off the foam',p:'skim',big:'Only when every crust is broken',L:['Scoop off the foam and the coffee that still floats, with one or two spoons. Throw it away.','Stay at the surface, so the coffee at the bottom stays there.','Rinse the spoons between cups.'],clock:1},
  {h:'Let it cool',p:'clean',big:'',wait:TASTE,next:'until you taste, at 70 °C',L:['Check it with a thermometer: start at <b>70 °C</b>. Estimate: 8 to 10 minutes after pouring.','Hotter than that burns your tongue, and you taste less.'],early:'Taste now'},
  {h:'Taste while it’s hot',p:'taste',big:'Round 1 of 3: flavour',temp:'70 °C',nt:'55 °C',min:'8 to 10 minutes after pouring',at:TASTE,nx:WARM,L:['Take a little coffee on the spoon and slurp it hard, so it spreads over your whole mouth. Loud is good.','What do you taste? And what stays after you swallow or spit?','Spitting it out is normal: it saves you a lot of caffeine.','Rinse the spoon before every cup.'],clock:1},
  {h:'Taste while it’s warm',p:'taste',big:'Round 2 of 3: acidity, sweetness and body',temp:'55 °C',nt:'below 37 °C',ok:'Anything from 60 to 50 °C is fine.',min:'15 to 20 minutes after pouring',at:WARM,nx:COLD,L:['Is it fresh like fruit, or sharp? Is it sweet?','How does it feel: light like tea, or thick like milk?',many?'Go back and forth between the coffees. Differences are easier to taste than one coffee alone.':'Compare it with the first round: what changed?'],clock:1},
  {h:'Taste when it’s nearly cold',p:'taste',big:'Round 3 of 3: is it still good?',temp:'Below 37 °C',ok:'It feels cool in your mouth.',min:'45 to 60 minutes after pouring',at:COLD,L:['Good coffee stays nice and sweet. Mistakes now stand out.',`Do the ${each()} cups of one coffee taste the same? If one is off, a single bad bean can be the reason. That’s why you make more than one.`,'Want to be sure? Go round once more.'],clock:1},
  {h:'Compare',p:'clean',big:many?'Which one did you like best, and why?':'What would you tell a guest about it?',L:['First let everyone choose in silence, then talk. Otherwise you all follow the first one who speaks.',many?'Name one thing that makes each coffee different.':'Pick two or three words that fit.',many?'Tasted blind? Now look at the names.':'','There’s no wrong answer. Tasting together often makes you better at it.'],go:'Finish'}
].map(s=>({...s,L:s.L.filter(Boolean)}))};

/* ---------- sound, and a screen that stays on ---------- */
let ac=null,wl=null,tick=null;
const sound=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume?.()}catch(e){}};
const beep=()=>{try{navigator.vibrate?.(200)}catch(e){}try{if(!ac)return;[0,.3].forEach(d=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+d;o.frequency.value=880;g.gain.value=.1;o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.18)})}catch(e){}};
const onGuide=()=>location.hash==='#cupping-guide'&&!!$('#cpg');
const awake=()=>{if(wl||document.hidden)return;try{navigator.wakeLock?.request('screen').then(x=>{if(!onGuide())return x.release();wl=x;x.addEventListener('release',()=>{wl=null})}).catch(()=>{})}catch(e){}};
const stop=()=>{clearInterval(tick);tick=null;try{wl?.release()}catch(e){}wl=null};
document.addEventListener('visibilitychange',()=>{if(onGuide()&&!document.hidden){awake();run()}});
addEventListener('hashchange',()=>{if(location.hash!=='#cupping-guide')stop()});

/* ---------- the intro page ---------- */
function intro(app){
  stop();const seg=(id,L,v)=>`<div class="seg" id="${id}">${L.map(([k,n])=>`<button type="button" data-k="${k}" aria-pressed="${k===v}">${n}</button>`).join('')}</div>`;
  app.innerHTML=`<h1>Cupping</h1><p class="hint">Taste coffees side by side, all made in the same simple way: ground coffee, hot water and a spoon.</p>
   ${going()?`<div class="box"><b class="k">You have a cupping going</b><div class="big">${STEPS()[S.step].h}</div><a class="btn" href="#cupping-guide">Go on</a></div>`:''}
   <div class="two"><section><h2>Why do it?</h2><ul class="dots"><li>No machine and no barista skill in between, so you taste the coffee itself.</li><li>Roasters use it to choose coffees and check their roasts.</li><li>In a cafe it helps you get to know a new coffee, tell guests about it, and learn to taste together.</li></ul>
    <h2>What you need</h2><ul class="dots"><li><b>Bowls, all the same.</b> Officially: glass or ceramic, 200 to 350 ml, and 75 to 90 mm wide at the top. Cupping bowls are made for this and usually hold 200 to 220 ml, for example from Loveramics or Rhino.</li><li>No cupping bowls? For practice, any cups will do, if they’re all the same.</li><li>Scale, grinder and kettle</li><li><b>A thermometer.</b> You taste three times: at 70 °C, at 55 °C and below 37 °C.</li><li>A spoon for each person, and a glass of hot water to rinse it</li><li>A cup to spit in</li></ul>
    <p class="hint">Tasting with others? The cleanest way is to spoon some coffee into your own small cup and taste from that.</p></section>
   <section><h2>Set up</h2><span class="lb" id="cnl">How many coffees?</span>${seg('cn',[1,2,3,4,5,6].map(x=>[x,x]),S.n)}
    <span class="lb">Which way?</span>${seg('cm',[[0,'Practice'],[1,'Official']],S.full)}<p class="hint" id="cmh"></p>
    <span class="lb">How big are the bowls?</span>${seg('cb',[...BOWLS.map(x=>[x,x+' ml']),[0,'Other']],S.own?0:S.ml)}
    <div id="cown"${S.own?'':' hidden'}><label for="cml">How much fits in it, up to the rim (ml)</label><div class="stp"><button type="button" data-by="-10" aria-label="Less">−</button><input id="cml" inputmode="numeric" value="${S.ml}"><button type="button" data-by="10" aria-label="More">+</button></div><p class="hint">Not sure? Put a cup on the scale and fill it with water: 1 g is 1 ml.</p></div>
    <div class="box" aria-live="polite" id="csum"></div><button class="btn${going()?' alt':''}" id="cgo">${going()?'Start a new one':'Start'}</button><p class="hint">Takes about an hour. Nothing is saved, so write down what you want to remember.</p></section></div>
   <p class="hint src">Follows the cupping standard of the Specialty Coffee Association (SCA 102, 2024), in our own words. The SCA didn’t make or check this guide. <a class="ml" href="${RULES}" target="_blank" rel="noopener">See the official rules ›</a></p>`;
  const sum=()=>{const N=cups();$('#cmh').textContent=S.full?'5 cups of each coffee. Officially the coffee is roasted light to medium, and rested for 8 to 24 hours.':'2 cups of each coffee, and any coffee will do. All the steps are the same.';
    $('#csum').innerHTML=`<b class="k">${cf(S.n)}, ${cp(N)}</b><div class="big">${dose()} g coffee and ${S.ml} ml water per cup</div><p>In total ${Math.ceil(dose()*N)} g coffee and ${(S.ml*N/1000).toFixed(1)} litres of water.</p>${S.full&&S.ml<200?'<p>Officially a cup holds 200 to 350 ml.</p>':''}${N>12?'<p>That’s a lot of cups for one person. Do it with a colleague.</p>':''}`};
  const pick=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;[...$(id).children].forEach(x=>x.setAttribute('aria-pressed',x===b));f(+b.dataset.k);sum()};
  const i=$('#cml'),ml=v=>{const x=Math.min(350,Math.max(150,Math.round(+String(v).replace(',','.'))||S.ml));S.ml=x;i.value=x;sum()};
  /* the numbers of a cupping that is going on stay as they are until a new one starts */
  const old={n:S.n,ml:S.ml,own:S.own,full:S.full},now=going();if(now)addEventListener('hashchange',()=>{if(!started)Object.assign(S,old)},{once:true});let started=0;
  pick('#cn',v=>S.n=v);pick('#cb',v=>{S.own=v?0:1;$('#cown').hidden=!!v;if(v){S.ml=v;i.value=v}});pick('#cm',v=>S.full=v);i.onchange=()=>ml(i.value);app.querySelectorAll('[data-by]').forEach(b=>b.onclick=()=>ml(+(+i.value||S.ml)+ +b.dataset.by));
  $('#cgo').onclick=()=>{started=1;ml(i.value);keep({step:0,t0:null,at:Date.now()});location.hash='cupping-guide'};sum()}

/* ---------- the guide, one step per screen ---------- */
function run(){if(!onGuide())return stop();const s=STEPS()[S.step],t=secs(),c=$('#cclk');if(c)c.textContent=mmss(t);
  const x=$('#crnd');if(x){const go=t<s.at?s.at:s.nx&&t<s.nx?s.nx:0,k=go===s.at?'a':go?'n':'z';if(x.dataset.k&&x.dataset.k!==k)beep();x.dataset.k=k;
    x.innerHTML=k==='a'?`Start in <b>${mmss(Math.ceil(go-t))}</b>, or sooner if it’s cool enough`:k==='n'?`Next round in <b>${mmss(Math.ceil(go-t))}</b>`:s.nx?`<b>Time for the next round</b>, at ${s.nt}`:'<b>Cool enough to taste</b>'}
  if(s.wait){const left=s.wait-t;if(left<=0){beep();return to(S.step+1)}$('#cleft').textContent=mmss(Math.ceil(left));const e=$('#ce');if(e)e.disabled=s.wait===BREAK&&t<EARLY}}
function to(n){if(n<0){keep({step:null,t0:null});return location.hash='cupping'}keep({step:n});guide($('#app'),true)}
/* Back never lands on a wait that is already over */
const prev=()=>{const L=STEPS();let n=S.step-1;while(n>=0&&L[n].wait&&secs()>=L[n].wait)n--;to(n)};
function guide(app,moved){
  if(!going()){keep({step:null,t0:null});location.replace('#cupping');return}
  const L=STEPS(),s=L[S.step],last=S.step===L.length-1,again=s.go&&!last&&S.t0;
  app.innerHTML=`<div id="cpg"><a class="back" href="#cupping">‹ Cupping</a><p class="cst">Step ${S.step+1} of ${L.length}</p><div class="cbar" aria-hidden="true"><i style="width:${(S.step+1)/L.length*100}%"></i></div><h1 tabindex="-1">${s.h}</h1>
   <div class="two"><section>${pic(s.p)}</section><section>${s.wait?`<div class="cbig"><b id="cleft" role="timer"></b> ${s.next}</div>`:`<div class="cbig">${s.big}</div>`}${s.temp?`<div class="box crnd"><small>${/^B/.test(s.temp)?'Taste when it’s':'Taste at'}</small><div class="deg">${/^B/.test(s.temp)?'b'+s.temp.slice(1):s.temp}</div>${s.ok?`<p>${s.ok}</p>`:''}<p><b>Time estimate:</b> ${s.min}</p><p id="crnd"></p></div>`:''}<ul class="dots">${s.L.map(x=>`<li>${x}</li>`).join('')}</ul>${s.clock||again?`<p class="hint">Since the first pour: <b id="cclk"></b></p>`:''}${s.temp?'<p class="hint">The minutes are for a ceramic bowl in a room of 21 °C. In a warm room it takes longer. No thermometer? Then go by the time.</p>':''}${again?'<button class="btn alt sm" id="cre">Start the timer again</button>':''}</section></div>
   <div class="cnav"><div><button class="btn alt" id="cb">‹ Back</button>${s.wait?`<button class="btn" id="ce">${s.early}</button>`:`<button class="btn" id="cx">${again?'Next ›':s.go||'Next ›'}</button>`}</div></div></div>`;
  $('#cb').onclick=prev;const x=$('#cx'),e=$('#ce'),pour=()=>{sound();keep({t0:Date.now()});to(S.step+1)};
  if(x)x.onclick=()=>{sound();if(last){keep({step:null,t0:null});location.hash='cupping'}else if(s.go&&!S.t0)pour();else{let n=S.step+1;while(L[n].wait&&S.t0&&secs()>=L[n].wait)n++;to(n)}};
  if(e)e.onclick=()=>to(S.step+1);const r=$('#cre');if(r)r.onclick=pour;
  document.querySelector('#pg').scrollTo(0,0);if(moved)$('h1').focus({preventScroll:true});clearInterval(tick);tick=setInterval(run,250);awake();run()}
window.CUPPING={intro,guide};
})();
