// Text sizes (Erwin, 26 Dec 2026): every text in the app, Cupgrade Cafe and the Google pages has one of the standard sizes in S. README "Text sizes" says which is for what.
// Measured on an iPhone and an iPad and compared as a pair, so a text that doesn't grow on an iPad fails too. Only what SKIP names has a size of its own. Run: node tests/sizes.mjs
import { open, seed as cafe, wait, b, U, ok, finish } from './lib/cafe.mjs';
const S = { title: [31, 46], heading: [22, 28], big: [24, 28], name: [20, 22], row: [16, 20], small: [14, 17], text: [16, 18], label: [12, 15], button: [16, 19], smallButton: [15, 17], bar: [17, 20] };
const SKIP = [
  '.hb', '.logo', 'header a', // the big blocks on the home page, the logo
  '.dl b', '.ft b', '.rside b', '.sch .facts b', '.facts > div > b', '.btemp b', '.ezv', '.mtn', '.gtl b', '.tnums b', '.ing b', '.need .st b', '#gv', '.stp input', '#in-c', // amounts
  '.clock', '.ezclk', '#cleft', '.gstart', // timers and their Start button
  '.cx', '.actx', '.wx', '.st button', '.ezc button', '.stp button', '.gdgo > i', '.strip', // × + − › and the grinder dial
].join();
const D=864e5,now=Date.now(),B=(id,d,o)=>({id,ts:now-d*D,method:'v60',dose:15,water:250,temp:96,coffee:'Kii',roaster:'Friedhats',grinder:'Wilfa Svart',grind:'18',roast:'light',rated:true,rk:'v60',taste:{strength:0,flavor:1,finish:0},...o});
const seed={gear:[{id:'g1',kind:'coffee',name:'My own',roaster:'Friedhats'}],rs:{},prof:{methods:['v60','espresso','phin','moccamaster','matcha'],grinders:['Wilfa Svart'],mach:'Sage Barista Express',fmach:'Moccamaster',done:1,ts:2},brews:[B('a',1),B('b',2,{coffee:'Bombe'}),B('c',3),B('m',2,{method:'matcha',rk:'matcha',mq:'bitter',per:{g:2,t:80,wh:30},dose:2,water:60}),B('e',4,{method:'espresso',rk:'espresso',dose:18,water:36,time:24,coffee:'Shot'})]};
const home=['home','log','suggestions','more','recipe-switchhy','method-v60','method-espresso','method-phin','recipe-v60','recipe-moccamaster','recipe-phinegg','recipe-espresso','easy-v60','matcha','matcha-matcha','matcha-matchaiced','icedtea','icedtea-quick','icedtea-overnight','mate-for-Ana','cacao','championships','champion-2024','my-brews','brew-a','brew-e','brew-m','mine-a','coffees','roaster-Friedhats','coffee-Friedhats~Friedhats Blend','school','school-methods','school-start','school-beans','school-grind','school-taste','school-extras','school-syrup','school-foam','school-v60','school-special','school-b-siphon','school-b-orea','profile','account','settings','country','share','privacy','release-notes'];
const W={iPhone:[390,844],iPad:[1180,820]},M={iPhone:{},iPad:{}};
const read=skip=>{const o=[],w=document.createTreeWalker(document.body,4);let t;const n=x=>x.tagName.toLowerCase()+(x.id?'#'+x.id:'')+(typeof x.className==='string'&&x.className.trim()?'.'+x.className.trim().split(/\s+/).join('.'):''),px=e=>Math.round(parseFloat(getComputedStyle(e).fontSize)*10)/10;
 while(t=w.nextNode()){const s=t.data.trim(),e=t.parentElement;if(!s||e.closest('svg,script,style,noscript,.wheel,[hidden]')||e.closest(skip)||!e.checkVisibility({visibilityProperty:true}))continue;o.push([s.slice(0,40),px(e),[e.parentElement?.parentElement,e.parentElement,e].filter(x=>x&&x.id!=='app').map(n).join(' > ')])}
 document.querySelectorAll('input,textarea,select').forEach(e=>{if(e.checkVisibility()&&!e.closest('[hidden]')&&!e.closest(skip)&&!/range|checkbox/.test(e.type))o.push(['field '+(e.placeholder||e.id||''),px(e),'field '+n(e)])});
 /* no heading bigger than the title of the page */const h=document.querySelector('#app h1, #pg h1, main h1'),T=h?px(h):99,big=h?[...document.querySelectorAll('#app h2,#app h3,#pg h2,#pg h3,main h2')].find(e=>e.checkVisibility()&&px(e)>T):0;if(big)o.push([big.textContent.slice(0,40),-px(big),'heading bigger than the title']);return o};
await Promise.all(Object.entries(W).map(async([k,[w,h]])=>{
 const go1=async()=>{const p=await open({at:'index.html#privacy',sess:false,w});await p.setViewportSize({width:w,height:h});await p.evaluate(o=>localStorage.setItem('mygrind.v1',JSON.stringify(o)),seed);await p.reload();await p.waitForTimeout(300);return p};
 let p=await go1();const rd=async n=>{M[k][n]=await p.evaluate(read,SKIP)};p.setDefaultTimeout(4000);
 const at=async h=>{await p.evaluate(h=>{document.querySelectorAll('.modal').forEach(x=>x.remove());location.hash=h},h);await p.waitForTimeout(250)};
 const st=async(x)=>{await p.evaluate(x=>document.querySelector(`.stages button[data-p="${x}"]`)?.click(),x);await p.waitForTimeout(200)};
 for(const h of home){await at(h);await rd(h)}
 const T=async(n,f)=>{try{await f();await rd(n)}catch(e){ok(false,`${k}: could not open ${n}: ${e.message.slice(0,90)}`)}};
 for(const r of ['recipe-v60','recipe-phinegg','recipe-espresso','matcha-matcha','icedtea-quick','icedtea-overnight'])for(const s of ['brew','shot','prep','result']){await at(r);if(await p.$(`.stages button[data-p="${s}"]`)){await st(s);await rd(r+' '+s);if(s==='result')await T(r+' result tip',async()=>{await p.evaluate(()=>document.querySelector('.sl .tw button')?.click());await p.waitForTimeout(100)})}}
 await at('recipe-v60');await st('brew');await T('guided',async()=>{await p.click('#gdgo');await p.waitForTimeout(200)});await T('guided 2',async()=>{await p.click('#gnx');await p.waitForTimeout(200)});await T('guided timer',async()=>{await p.click('#gstart');await p.waitForTimeout(400)});
 await at('home');await at('easy-v60');await T('easy 1',async()=>{await p.click('#ez-go');await p.waitForTimeout(200)});for(let i=2;i<9;i++)await T('easy '+i,async()=>{const b=await p.$('#ez-nx:not([disabled]),#ez-st');if(b)await b.click();await p.waitForTimeout(200)});
 await at('home');await at('log');await T('log setup',async()=>{await p.click('#lg-new');await p.waitForTimeout(200)});await T('log add',async()=>{});for(const s of['brew','result']){await st(s);await rd('log '+s)}
 await at('home');await T('menu',async()=>{await p.click('#mnb');await p.waitForTimeout(300)});await p.click('#mnx').catch(()=>{});
 await at('coffees');await T('filter',async()=>{await p.click('#fq-f');await p.waitForTimeout(200)});await at('home');await at('coffees');await T('suggest roaster',async()=>{await p.click('#sg-r');await p.waitForTimeout(200)});await at('home');await at('coffees');await T('suggest coffee',async()=>{await p.click('#sg-c');await p.waitForTimeout(200)});
 await at('home');await T('feedback',async()=>{await p.click('#fbk');await p.waitForTimeout(200)});
 await at('brew-a');await T('delete',async()=>{await p.evaluate(()=>document.querySelector('#del').click());await p.waitForTimeout(200)});
 await at('recipe-v60');await T('add coffee list',async()=>{const i=await p.$('#app input[role=combobox]');await i.focus();await p.waitForTimeout(300)});
 await p.evaluate(()=>{showWelcome&&showWelcome(true)}).catch(()=>{});await at('welcome');await rd('welcome');
 for(const q of['grinder','machine']){await p.evaluate(()=>{document.querySelector('#welp')?.remove()});await p.evaluate(q=>showGear(q==='grinder'?'gear':'mach',q==='grinder'?'v60':'espresso',true),q).catch(()=>{});await rd('ask '+q)}
 await p.evaluate(()=>{document.querySelector('#welp')?.remove();document.body.classList.remove('welon')});await at('home');await p.reload();await p.waitForTimeout(400);await at('my-brews');await T('my-brews date',async()=>{await p.click('[data-by=date]');await p.waitForTimeout(200)});await T('my-brews search',async()=>{await p.click('#mfind');await p.waitForTimeout(200)});
 for(const f of['recipes/','recipes/v60.html','recipes/frenchpress.html','brew-school/','brew-school/v60.html','brew-school/why-is-my-coffee-sour.html','recipes/matcha.html','grinders/','grinders/wilfa-svart.html','machines/sage-barista-express.html','login.html','signup.html']){await p.goto(U+f+(f.endsWith('/')?'index.html':''));await p.waitForTimeout(200);await rd(f)}
 // cafe
 const C=cafe();Object.assign(C.bars[0],{batch:'3TEMP Hipster 2 group',hand:['V60']});p=await open({admin:true,w,T:C});await p.setViewportSize({width:w,height:h});p.setDefaultTimeout(4000);await p.click('[data-role=manager]');await wait(p);const r=C.recipes[0].id;
 const c2=async h=>{await p.evaluate(h=>{location.hash=h},h);await wait(p)};
 for(const h of['today','overview','coffees','store','equipment','add','coffee-'+r,'log-'+r,'shot-'+C.shots[0].id,'cupping','school','school-methods','school-start','school-beans','school-grind','school-taste','school-extras','school-syrup','school-foam','school-v60','school-special','school-b-siphon','school-b-orea']){await c2(h);await rd('CC '+h.replace(/-id\d+/,''))}
 await T('CC menu',async()=>{await p.click('#mnb');await p.waitForTimeout(300)});await p.click('#mnx');
 await c2('school-v60');await T('CC qr',async()=>{await p.click('#qr')});await p.evaluate(()=>document.querySelector('dialog')?.close());await c2('cupping');await p.click('#cgo');await wait(p);for(let i=1;i<=12;i++){await rd('CC cup '+i);if(i<12){await p.evaluate(()=>{const e=document.querySelector('#ce');if(e&&!e.disabled)return e.click();const c=document.querySelector('#cx');if(c){c.disabled=false;c.click()}});await p.waitForTimeout(150)}}
 await p.click('[data-role=owner]').catch(()=>{});await wait(p);for(const h of['cafes','overview'])await c2(h),await rd('CC owner '+h);
}));
const bad=new Map();let seen=0;for(const[n,A]of Object.entries(M.iPhone)){const P=M.iPad[n];if(!P){ok(false,'not opened on an iPad: '+n);continue}const one=new Map(P.map(x=>[x[2]+'|'+x[0],x])),any=new Map([...P].reverse().map(x=>[x[2],x]));
 for(const a of[...A,...P.filter(x=>x[1]<0)]){const q=one.get(a[2]+'|'+a[0])||any.get(a[2]);if(!q)continue;seen++;if(Object.values(S).some(s=>Math.abs(s[0]-a[1])<.1&&Math.abs(s[1]-q[1])<.1))continue;const k=`${a[1]}/${q[1]}  ${a[2]}  “${a[0]}”`;if(!bad.has(k))bad.set(k,n)}}
const N=Object.keys(M.iPhone).length;ok(N>100&&seen>1500,`measured ${seen} texts on ${N} screens`);ok(!bad.size,'every text has a standard size'+[...bad].map(([k,n])=>`\n     ${k} [${n}]`).join(''));
await finish();
