// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Cupgrade Cafe: a team keeps its espressos on recipe and dials in new coffees together. Tables and access rules: sql/cafe-v1.sql and cafe-v2.sql.
// The owner can "View as" owner, manager or barista to try things; everyone else only has their own role, which the database checks.
(function(){
const SB={url:'https://gjpvibbsuyjriwpzpejz.supabase.co',key:'sb_publishable_xoek-GZvshDhY0LWvHAmbg_xA9l4nCH'};// the same public key as in index.html
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{const t=String(v??'').trim().replace(',','.');return t===''||isNaN(+t)?null:+t},rnd=x=>Math.round(x*100)/100;
const dayOf=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},today=()=>dayOf(Date.now());
const when=t=>{const d=new Date(t),h=d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),n=dayOf(t);return(n===today()?'Today':d.toLocaleDateString('en-GB',{day:'numeric',month:'short'}))+', '+h};
const TASTE=['Very sour','A bit sour','Just right','A bit bitter','Very bitter'],tw=t=>TASTE[t+2];
const ROASTS=[['','Not sure'],['light','Light'],['omni','Omni'],['medium','Medium'],['dark','Dark']];
/* ---------- machines and grinders we know: cafe/machines.js (cafe) and cafe/gear.js (the app at home) ---------- */
const plain=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9µ]+/g,' ').trim(),same=(a,b)=>plain(a)===plain(b);
const EQ=(()=>{const c=window.CAFE||{machines:[],grinders:[],brewers:[]},g=window.GEAR||{machines:[],grinders:[]},x=L=>L.sort((a,b)=>a.n.localeCompare(b.n));
  return{brewers:x([...c.brewers]),machines:x([...c.machines,...g.machines.filter(n=>!c.machines.some(m=>same(m.n,n))).map(n=>({n}))]),grinders:x([...c.grinders,...g.grinders.filter(([n])=>!c.grinders.some(m=>same(m.n,n))).map(([n,s,low])=>({n,s,high:s&&!low?1:0}))])}})();
/* the saved text is the name plus the version ("La Marzocco Linea PB ABR") */
const machOf=(t,L=EQ.machines)=>{if(!t)return null;for(const m of L){if(same(m.n,t))return{m,v:null};const v=(m.v||[]).find(v=>same(m.n+' '+v[0],t));if(v)return{m,v}}return null};
const grOf=t=>EQ.grinders.find(g=>same(g.n,t))||null;
/* can we say "from 2.4 to 2.3"? Yes for a scale we know, or one the manager described */
const hasScale=g=>{const k=grOf(g.name);return !k||k.s>0};
const link=(m,c)=>m?`<p><a class="ml" href="${esc(m)}" target="_blank" rel="noopener">${c?'See the maker’s page':'Open the manual'} ›</a></p>`:'';
const machInfo=(t,L)=>{const k=machOf(t,L);if(!k)return '';const{m,v}=k,how=v?v[1]:m.d||'',do_=[v&&v[2],m.b].filter(Boolean).join(' ');return(how?`<p>${esc(how)}.</p>`:'')+(do_?`<p>${esc(do_)}</p>`:'')+link(v&&v[3]||m.m,m.c&&!(v&&v[3]))};
const turn=(g,finer)=>{const f=grOf(g.name)?.f;return f?((f==='cw')===finer?'clockwise':'counterclockwise'):''};
const grInfo=g=>{const k=grOf(g.name);if(!k)return `<p>A ${g.low_fine?'lower':'higher'} number is finer.</p>`;return `<p>${[k.s?`A ${k.high?'higher':'lower'} number is finer`:k.f?`Finer is ${turn(g,true)}`:'',k.by?`Doses ${k.by}`:''].filter(Boolean).join('. ')}${k.s||k.f||k.by?'.':''}</p>${link(k.m)}`};
/* ---------- espresso, batch brew and hand filter (Erwin, 25 Dec). In the database "yield" is the water when it is filter ---------- */
const KIND={espresso:'Espresso',batch:'Batch brew',hand:'Hand filter'},filt=r=>r.kind==='batch'||r.kind==='hand',kindOf=r=>r.kind==='hand'?r.method||KIND.hand:KIND[r.kind]||KIND.espresso;
/* name: [page in Brew school, first guess: coffee, water, seconds] */
const HAND={'V60':['v60',15,250,200],'Kalita Wave':['kalita',15,250,200],'Origami':['',15,250,200],'Chemex':['chemex',30,500,270],'AeroPress':['aeropress',13,235,190],'Clever Dripper':['b-clever',15,250,210],'French press':['frenchpress',30,500,590],'Siphon':['b-siphon',20,300,180],'Marco SP9':['',15,250,200],'Poursteady':['',15,250,200]};
const mmss=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0'),secsT=(r,s)=>filt(r)?mmss(s):s+' s',outT=(r,y)=>r.kind==='batch'?(y>=1000?y/1000+' l':y+' ml'):y+' g';
/* what the team does with it. Empty in the database = by itself; only a manager may choose something else */
const TASKS=[['taste','Taste every day'],['find','Find the recipe'],['off','Not on Today']],taskOf=r=>r.task||(r.set_at?'taste':'find');
/* a grinder moves further for filter than for espresso: the step of the app at home, or three small espresso steps */
const fStep=g=>{const h=(window.GEAR?.grinders||[]).find(x=>same(x[0],g.name)),k=grOf(g.name);return h&&h[1]||(k&&k.s?rnd(k.s*3):g.step)},stepOf=(r,g)=>!g?1:filt(r)?fStep(g):g.step;
const word=r=>filt(r)?'brew':'shot',tasteT=s=>[(s.taste||!s.strength)&&tw(s.taste),s.strength&&(s.strength<0?'Too weak':'Too strong')].filter(Boolean).map((t,i)=>i?t.toLowerCase():t).join(', '),good=s=>!s.taste&&!s.strength;

/* ---------- login, shared with the app ---------- */
let SESS=null;const readSess=()=>{try{SESS=JSON.parse(localStorage.getItem('mygrind.sess')||'null')}catch(e){SESS=null}};readSess();
const store=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let busy=null;
async function fresh(){readSess();if(!SESS||SESS.expires_at*1000-Date.now()>60000)return;
  busy=busy||(async()=>{const r=await fetch(SB.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:SESS.refresh_token})});
    if(r.ok){const j=await r.json();SESS={...SESS,access_token:j.access_token,refresh_token:j.refresh_token,expires_at:j.expires_at||Math.floor(Date.now()/1000)+(+j.expires_in||3600)};store('mygrind.sess',SESS)}
    else if(r.status>=400&&r.status<500){SESS=null;store('mygrind.sess',null)}})().finally(()=>{busy=null});
  return busy}
async function api(path,method='GET',body){
  await fresh();if(!SESS){const e=new Error('Log in again.');e.status=401;throw e}
  const r=await fetch(SB.url+'/rest/v1/'+path,{method,headers:{apikey:SB.key,Authorization:'Bearer '+SESS.access_token,'Content-Type':'application/json',Prefer:'return=representation'},body:body===undefined?undefined:JSON.stringify(body)});
  const j=await r.json().catch(()=>null);if(!r.ok){const e=new Error(j&&j.message||'Error '+r.status);e.status=r.status;throw e}return j}
const add=(t,o)=>api('cafe_'+t,'POST',o).then(r=>r&&r[0]),upd=(t,id,o)=>api(`cafe_${t}?id=eq.${id}`,'PATCH',o),del=(t,q)=>api(`cafe_${t}?${q}`,'DELETE');
const nice=e=>e.status===401?'Log in again to go on.':e.status===403||/row-level|permission/i.test(e.message)?'You can’t change this.':e.status===400||e.status===409?'That didn’t fit. Check the numbers and names.':'Not saved: no connection. Try again.';

/* ---------- data ---------- */
let ADMIN=false,D=null,V={};try{V=JSON.parse(localStorage.getItem('ss.cafe.view')||'{}')||{}}catch(e){}
const setV=o=>{Object.assign(V,o);store('ss.cafe.view',V)};
const by=(t,id)=>D[t].find(x=>x.id===id),of=(t,k,v)=>D[t].filter(x=>x[k]===v);
async function load(){
  const ago=n=>new Date(Date.now()-n*864e5).toISOString(),T={orgs:'order=created_at',stores:'order=created_at',bars:'order=created_at',grinders:'order=created_at',members:'order=name',member_stores:'',coffees:'order=name',stock:'',recipes:'order=created_at',shots:'order=ts.desc&limit=1000&ts=gte.'+ago(90)};
  const k=Object.keys(T),r=await Promise.all(k.map(t=>api(`cafe_${t}?select=*${T[t]&&'&'+T[t]}`)));D=Object.fromEntries(k.map((t,i)=>[t,(r[i]||[]).map(x=>t==='recipes'||t==='shots'?{...x,dose:+x.dose,yield:+x.yield,secs:x.secs==null?null:+x.secs,grind:x.grind==null?null:+x.grind}:t==='grinders'?{...x,step:+x.step}:x)]))}
/* who am I now, and which cafe, store and bar am I looking at? Always ends on something that exists */
function me(){
  const mine=D.members.find(m=>m.user_id&&m.user_id===SESS?.uid);let role=ADMIN?(V.role||'owner'):mine?mine.role:null;
  const org=ADMIN?by('orgs',V.org)||D.orgs[0]:by('orgs',mine?.org_id);if(ADMIN&&!org)role='owner';
  let who=mine;if(ADMIN){const L=role==='owner'?[]:D.members.filter(m=>m.org_id===org.id&&m.role===role);who=L.find(m=>m.id===V.who)||L[0]||null}
  const all=org?of('stores','org_id',org.id):[],stores=role==='barista'?all.filter(s=>D.member_stores.some(x=>x.store_id===s.id&&x.member_id===who?.id)):all;
  const st=stores.find(s=>s.id===V.store)||stores[0]||null,bars=st?of('bars','store_id',st.id):[],bar=bars.find(b=>b.id===V.bar)||bars[0]||null;
  return{role,org,who,stores,st,bars,bar,boss:role==='manager'}}
const team=st=>D.members.filter(m=>D.member_stores.some(x=>x.store_id===st.id&&x.member_id===m.id));
const shotsOf=r=>of('shots','recipe_id',r.id),coffee=r=>by('coffees',r.coffee_id)?.name||'Coffee',person=id=>by('members',id)?.name||'Someone';
const line=(r,x=r)=>[filt(r)?`${x.dose} g / ${outT(r,x.yield)}`:`${x.dose} g in, ${x.yield} g out`,x.secs&&secsT(r,x.secs),x.grind!=null&&'grind '+x.grind].filter(Boolean).join(' · ');

/* ---------- advice: one change per shot, the same thinking as espAdvise() in the app ---------- */
/* filter: sour = finer, bitter = coarser. Weak or strong alone = more or less coffee, and so are sour with strong and bitter with weak, because the amount helps both */
function adviseF(r,s){
  const g=by('grinders',r.grinder_id),n={dose:s.dose,yield:s.yield,secs:r.secs||s.secs,grind:s.grind},st=s.strength||0;if(!s.taste&&!st)return{keep:1,next:{...n,secs:s.secs||r.secs},text:'Just right. Brew the next one the same way.'};
  if(st&&(!s.taste||s.taste*st<0)){const big=r.kind==='batch',d=Math.max(big?1:.5,Math.round(s.dose*.07*(big?1:2))/(big?1:2));n.dose=rnd(Math.max(1,s.dose-st*d));return{next:n,k:'dose',text:st<0?'Use a bit more coffee, with the same water.':'Use a bit less coffee, with the same water.'}}
  const sour=s.taste<0,d=sour?'finer':'coarser',off=r.set_at&&r.secs&&s.secs?s.secs/r.secs:1,why=sour&&off<.88?`it ran fast (${mmss(s.secs)})`:!sour&&off>1.12?`it ran slow (${mmss(s.secs)})`:sour?'sour often means too little was extracted':'bitter often means too much was extracted';
  if(g&&hasScale(g)&&s.grind!=null){n.grind=rnd(s.grind+(sour===g.low_fine?-1:1)*fStep(g)*(Math.abs(s.taste)>1?2:1));return{next:n,k:'grind',text:`Grind ${d}: ${why}.`}}
  if(!g)return{next:n,text:`Grind a little ${d}: ${why}.`};n.grind=null;const w=turn(g,sour);return{next:n,k:'turn',say:`grind a little ${d}`,text:`${w?`Turn it ${w}: `:''}${w?why:why[0].toUpperCase()+why.slice(1)}.`}}
function advise(r,s){
  if(filt(r))return adviseF(r,s);
  const g=by('grinders',r.grinder_id),n={dose:s.dose,yield:s.yield,secs:r.secs,grind:s.grind};st=s.strength||0;if(!s.taste&&!st)return{keep:1,next:{...n,secs:s.secs||r.secs},text:'Just right. Pull the next one the same way.'};
  /* only weak or strong: less or more water through the same coffee */
  if(!s.taste){n.yield=Math.round(s.yield*(st<0?.9:1.1));return{next:n,k:'yield',text:st<0?'Stop a little sooner, for a stronger shot.':'Let it run a little longer, for a lighter shot.'}}
  const [lo,hi]=r.set_at&&r.secs?[r.secs-2,r.secs+2]:[25,30],sour=s.taste<0,off=!s.secs||(sour?s.secs<lo:s.secs>hi),both=s.taste*st>0;
  /* sour and weak ask for opposite yields, and so do bitter and strong: the grind helps both */
  if(off||both){const d=sour?'finer':'coarser',why=!off?`that makes it ${sour?'sweeter and fuller':'smoother and lighter'}`:s.secs?`it ran ${sour?'fast':'slow'} (${s.secs} s)`:sour?'sour often means too little was extracted':'bitter often means too much was extracted';
    if(g&&hasScale(g)&&s.grind!=null){n.grind=rnd(s.grind+(sour===g.low_fine?-1:1)*g.step*(Math.abs(s.taste)>1?2:1));return{next:n,k:'grind',text:`Grind ${d}: ${why}.`}}
    if(!g)return{next:n,text:`Grind a little ${d}: ${why}.`};
    /* no clear numbers on this grinder: say which way to turn. The old number no longer fits, so it is not filled in again */
    n.grind=null;const w=turn(g,sour);return{next:n,k:'turn',say:`grind a little ${d}`,text:`${w?`Turn it ${w}: `:''}${w?why:why[0].toUpperCase()+why.slice(1)}.`}}
  n.yield=Math.round(s.yield*(sour?(s.taste<-1?1.15:1.1):(s.taste>1?.85:.9)));
  return{next:n,k:'yield',text:sour?'The time is fine, so let it run longer.':'The time is fine, so stop sooner.'}}
const nextOf=r=>{const s=shotsOf(r)[0];return s?{...advise(r,s),last:s}:{next:r,keep:1}};
const change=(r,a)=>a.say?a.say:a.k&&a.last?`${a.k==='dose'?'coffee':a.k} ${a.last[a.k]} > ${a.next[a.k]}${a.k==='grind'?'':' g'}`:'';

/* ---------- small parts ---------- */
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('in');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('in'),3200)};
const CH='<svg viewBox="0 0 28 44" width="11" height="18" aria-hidden="true"><path d="M4 5l17 17L4 39" fill="none" stroke="#c5540f" stroke-width="9"/></svg>';
const back=(h,t)=>`<a class="back" href="#${h}">‹ ${esc(t)}</a>`;
const ask=(t,x,yes)=>new Promise(done=>{const d=document.createElement('dialog');d.innerHTML=`<h2>${esc(t)}</h2><p>${esc(x)}</p><button class="btn" value="1">${esc(yes)}</button><button class="btn alt">Cancel</button>`;document.body.append(d);d.onclick=e=>{const b=e.target.closest('button');if(b)d.close(b.value)};d.onclose=()=>{d.remove();done(d.returnValue==='1')};d.showModal()});
/* run a change, load the cafe again, draw. A failed change keeps the screen as it is */
let working=false;
async function act(f,done,to){if(working)return;working=true;$$('main .btn').forEach(b=>b.disabled=true);
  try{const r=await f();await load();if(done)toast(done);const h=typeof to==='function'?to(r):to;if(h&&location.hash!=='#'+h)location.hash=h;else draw()}
  catch(e){toast(nice(e));$$('main .btn').forEach(b=>b.disabled=false)}finally{working=false}}
const need=(id,what)=>{const v=$(id).value.trim();if(!v){toast(what);$(id).focus();return null}return v};
const on=(sel,f)=>$$(sel).forEach(b=>b.onclick=()=>f(b.dataset,b));

/* ---------- frame: View as, menu, store ---------- */
function frame(m,h){
  const a=$('#as');
  if(!ADMIN)a.innerHTML='';else{
    const L=m.role==='owner'||!m.org?[]:D.members.filter(x=>x.org_id===m.org.id&&x.role===m.role);
    a.innerHTML=`<div class="wrap"><span id="asl">View as</span><div class="seg" role="group" aria-labelledby="asl">${[['owner','Owner'],['manager','Manager'],['barista','Barista']].map(([k,n])=>`<button type="button" data-role="${k}" aria-pressed="${m.role===k}"${m.org||k==='owner'?'':' disabled'}>${n}</button>`).join('')}</div>${L.length?`<select id="aswho" aria-label="Who are you?">${L.map(x=>`<option value="${x.id}"${x.id===m.who?.id?' selected':''}>${esc(x.name)}, ${esc(m.org.name)}</option>`).join('')}</select>`:''}</div>`;
    on('#as [data-role]',d=>{setV({role:d.role,who:null});go(d.role==='owner'?'cafes':'today')});const w=$('#aswho');if(w)w.onchange=()=>{setV({who:w.value});go('today')}}
  PAGES=m.role==='owner'?[['cafes','Cafes'],['cupping','Cupping'],['school','Brew school']]:[['today','Today'],['overview','Overview'],['coffees','Coffees'],['cupping','Cupping'],['school','Brew school'],m.boss?['store','Store']:['equipment','Equipment']];HERE=/^(cupping|school)/.exec(h)?.[1]||(m.role==='owner'?'cafes':/^(overview|store|coffees|equipment)/.exec(h)?.[1]||'today')}
/* ☰ like the app at home: every page lives in the menu (Erwin, 25 Dec) */
let PAGES=[],HERE='';const MNB=$('#mnb');
function closeMenu(){const m=$('#menu');if(!m)return;m.remove();MNB.setAttribute('aria-expanded','false');MNB.focus({preventScroll:true})}
function openMenu(){
  if($('#menu'))return closeMenu();const li=(h,n,c)=>`<li><a href="${h}"${c?' aria-current="page"':''}><span>${n}</span>${CH}</a></li>`,d=document.createElement('div');d.id='menu';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Menu');
  d.innerHTML=`<nav><div class="mh"><b>Menu</b><button type="button" id="mnx" aria-label="Close menu"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg></button></div><ul>${PAGES.map(([k,n])=>li('#'+k,n,k===HERE)).join('')}<li class="gap" aria-hidden="true"></li>${li('./#home','Go to Cupgrade')}</ul></nav>`;
  document.body.append(d);MNB.setAttribute('aria-expanded','true');$('#mnx').focus({preventScroll:true});
  d.onclick=e=>{const a=e.target.closest('a');if(e.target===d||e.target.closest('#mnx')||a)closeMenu();if(a&&a.getAttribute('href')===location.hash)e.preventDefault()};
  d.onkeydown=e=>{if(e.key==='Escape')return closeMenu();if(e.key!=='Tab')return;const F=[...d.querySelectorAll('a,button')],i=F.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===F.length-1){e.preventDefault();F[e.shiftKey?F.length-1:0].focus()}}}
MNB.onclick=openMenu;
const go=h=>{if(location.hash==='#'+h)draw();else location.hash=h};
/* how a machine or grinder works: only the basics, with the manual one tap away. On Equipment (baristas) and Store (managers), not while logging (Erwin, 25 Dec) */
const how=(t,info)=>`<details class="help"><summary>${t}</summary>${info||'<p>We don’t know this one yet. Ask your manager for the manual.</p>'}</details>`;
const pick=m=>{const o=(L,c)=>L.map(x=>`<option value="${x.id}"${x.id===c?.id?' selected':''}>${esc(x.name)}</option>`).join('');
  return(m.stores.length>1?`<label for="pst">Store</label><select id="pst">${o(m.stores,m.st)}</select>`:m.st?`<p class="hint">${esc(m.st.name)}</p>`:'')+(m.bars.length>1?`<label for="pbar">Bar</label><select id="pbar">${o(m.bars,m.bar)}</select>`:'')};
const wirePick=()=>{const s=$('#pst'),b=$('#pbar');if(s)s.onchange=()=>{setV({store:s.value,bar:null});draw()};if(b)b.onchange=()=>{setV({bar:b.value});draw()}};
/* ---------- search box, as in the app at home: the list under it fills while you type. Phones must not "correct" product names here ---------- */
const NOFIX='autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false"';
const box=(id,label,ph,x='')=>`<label for="${id}">${label}</label><div class="cb"><input id="${id}" ${x||NOFIX} role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-l" placeholder="${ph}"><div class="cl" id="${id}-l" role="listbox" aria-label="${label}" hidden></div></div>`;
const near=(a,b)=>{if(a.length<5||Math.abs(a.length-b.length)>1||/\d/.test(a+b))return false;let i=0,j=0,n=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++n>1)return false;if(a.length>=b.length)i++;if(b.length>=a.length)j++}return n+(a.length-i)+(b.length-j)<2};
const hits=(q,L)=>{const Q=plain(q).split(' '),z=Q.join(''),f=L.filter(i=>{const s=plain(i.n+' '+(i.a||''));return Q.every(w=>s.includes(w))||z.length>2&&s.replace(/ /g,'').includes(z)});return f.length?f:L.filter(i=>{const s=plain(i.n+' '+(i.a||'')).split(' ');return Q.every(w=>s.some(x=>x.startsWith(w)||near(w,x)))})};
/* items(q) gives [{n,sub}]. add: what an unknown name is called. free: the typed text itself counts too (names of coffees) */
function combo(id,items,pickIt,{add,free}={}){
  const i=$('#'+id),l=$(`#${id}-l`);let L=[],act=-1;const shutL=()=>{l.hidden=true;act=-1;i.setAttribute('aria-expanded','false');i.removeAttribute('aria-activedescendant')};
  const show=()=>{const q=i.value.trim();L=items(q).slice(0,120);const known=L.some(x=>same(x.n,q));if(free&&!L.length)return shutL();
    l.innerHTML=L.map((x,k)=>`<button type="button" role="option" tabindex="-1" id="${id}-${k}" data-i="${k}" aria-selected="${k===act}"><b>${esc(x.n)}</b>${x.sub?`<span>${esc(x.sub)}</span>`:''}</button>`).join('')+(add&&q&&!known?`<button type="button" role="option" tabindex="-1" class="ad" data-i="-1">+ Add “${esc(q)}” as a new ${add}</button>`:'')+(add&&!q?'<p>Not in the list? Type its name to add it.</p>':'');
    l.hidden=false;i.setAttribute('aria-expanded','true');if(act>=0){i.setAttribute('aria-activedescendant',`${id}-${act}`);l.children[act]?.scrollIntoView({block:'nearest'})}else i.removeAttribute('aria-activedescendant')};
  const take=k=>{const q=i.value.trim(),x=k<0?{n:q,isNew:1}:L[k];if(!x||!x.n)return;i.value=free?x.n:'';shutL();i.blur();pickIt(x)};
  i.onfocus=()=>{act=-1;show();if(matchMedia('(pointer:coarse)').matches)setTimeout(()=>{if(document.activeElement===i)i.closest('.cb').previousElementSibling.scrollIntoView({block:'start',behavior:'smooth'})},300)};i.oninput=()=>{act=-1;show()};
  i.onblur=()=>setTimeout(()=>{if(document.activeElement===i)return;shutL();if(!free&&i.isConnected)i.value=''},150);
  l.onmousedown=e=>e.preventDefault();l.onclick=e=>{const b=e.target.closest('button');if(b)take(+b.dataset.i)};
  i.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(L.length){act=Math.max(0,Math.min(L.length-1,act+(e.key==='ArrowDown'?1:-1)));show()}}else if(e.key==='Escape')shutL();
    else if(e.key==='Enter'){e.preventDefault();const q=i.value.trim(),k=L.findIndex(x=>same(x.n,q));if(act>=0)take(act);else if(k>=0)take(k);else if(free)i.blur();else if(L.length===1)take(0);else if(q&&add&&!L.length)take(-1)}}}
/* machines: typing shows the versions too, so "linea pb abr" is one tap */
const machItems=(q,L=EQ.machines)=>{if(!q)return L.map(m=>({n:m.n,sub:m.v?m.v.map(v=>v[0]).join(', '):''}));
  return hits(q,L.flatMap(m=>m.v?[...m.v.map(v=>({n:m.n+' '+v[0],a:m.a,sub:v[1]})),{n:m.n,a:m.a,sub:'Not sure which version'}]:[{n:m.n,a:m.a,sub:m.d||''}]))};
const grItems=q=>{const L=EQ.grinders.map(g=>({n:g.n,sub:g.by?`Doses ${g.by}`:''}));return q?hits(q,L):L};

const NOTE='<p class="hint">The whole team sees this. Names disappear from shots after 3 months.</p>';

/* ---------- Today ---------- */
const noStore=(m,h)=>{app.innerHTML=`<h1>${h}</h1><p class="hint">${m.boss?'Add your store first.':'You are not in a store yet. Ask your manager to add you.'}</p>${m.boss?'<a class="btn" href="#today">Add your store</a>':''}`};
/* a new manager starts here. Every store gets one bar by itself: most cafes have one, so nobody has to think about it (Erwin, 25 Dec) */
const storeForm=(b='btn')=>`<label for="ns">Name or street</label><input id="ns" maxlength="80" autocomplete="off"><button class="${b}" id="nsb">Add store</button>`;
const addBar=st=>add('bars',{store_id:st,name:'Main bar'});
const wireStore=m=>{const f=()=>{const n=need('#ns','Fill in a name for the store.');if(n)act(async()=>{const s=await add('stores',{org_id:m.org.id,name:n});if(m.who)await api('cafe_member_stores','POST',{member_id:m.who.id,store_id:s.id,org_id:m.org.id});await addBar(s.id);setV({store:s.id,bar:null})},'Store added','store')};$('#nsb').onclick=f;$('#ns').onkeydown=e=>{if(e.key==='Enter')f()}};
function vToday(m){
  if(!m.st){if(!m.boss)return noStore(m,'Today');app.innerHTML=`<h1>Add your store</h1><p class="hint">Then you set up its machine, grinders and team.</p>${storeForm()}`;return wireStore(m)}
  if(!m.bar){app.innerHTML=`<h1>Today</h1>${pick(m)}<p class="hint">${m.boss?'Set up the espresso machine and grinders first.':'Your manager still has to set up the machine and grinders.'}</p>${m.boss?'<a class="btn" href="#store">Set up the store</a>':''}`;return wirePick()}
  const R=of('recipes','bar_id',m.bar.id).filter(r=>r.on_bar),set=R.filter(r=>taskOf(r)==='taste'),dial=R.filter(r=>taskOf(r)==='find');
  /* only what was logged. Never who didn't taste or who is working: we trust the team (Erwin, 25 Dec) */
  const row=r=>{const a=nextOf(r),N=shotsOf(r).length,n=shotsOf(r).filter(s=>dayOf(s.ts)===today()).length;
    return`<div class="item"><a class="go" href="#coffee-${r.id}"><span class="t">${esc(coffee(r))}</span>${filt(r)?`<span class="s"><b>${esc(kindOf(r))}</b></span>`:''}<span class="s">${line(r,r.set_at?{...r,grind:a.last?a.last.grind:r.grind}:a.last||r)}</span>${a.k?`<span class="s no">Try next: ${change(r,a)}</span>`:''}<span class="s">${taskOf(r)==='taste'?tastings(n)+' today':N+' '+word(r)+(N===1?'':'s')}</span></a>${mayLog(m,r)?`<a class="btn sm log" href="#log-${r.id}" aria-label="Log a ${word(r)} of ${esc(coffee(r))}">Log</a>`:`<a href="#coffee-${r.id}" tabindex="-1" aria-hidden="true">${CH}</a>`}</div>`};
  app.innerHTML=`<h1>Today</h1>${pick(m)}
   ${m.boss&&!m.bar.machine?'<a class="btn alt" href="#store">Set up your machine and grinders</a>':''}
   <div class="two"><section><h2>Taste every day</h2>${set.length?`<div class="list">${set.map(row).join('')}</div>`:'<p class="hint">No recipes yet. Dial in a coffee, then set its recipe.</p>'}</section>
   <section><h2>Find the recipe</h2>${dial.length?`<div class="list">${dial.map(row).join('')}</div>`:'<p class="hint">Got a new coffee? Add it and find the recipe together.</p>'}
   <a class="btn alt" href="#add">Add a coffee</a></section></div>`;
  wirePick()}
const tastings=n=>n===0?'No tastings':n+(n===1?' tasting':' tastings');

/* ---------- one coffee on this bar ---------- */
const mayLogAt=m=>D.member_stores.some(x=>x.store_id===m.st.id&&x.member_id===m.who.id);
const mayLog=(m,r)=>m.who&&D.member_stores.some(x=>x.store_id===r.store_id&&x.member_id===m.who.id);
function vCoffee(m,id){
  const r=by('recipes',id);if(!r||!m.stores.some(s=>s.id===r.store_id))return go('today');const L=shotsOf(r),a=nextOf(r),g=by('grinders',r.grinder_id),B=by('bars',r.bar_id);
  app.innerHTML=`${back('today','Today')}<h1>${esc(coffee(r))}</h1><p class="hint">${[of('bars','store_id',r.store_id).length>1?B?.name:'',r.kind==='batch'?[KIND.batch,B?.batch].filter(Boolean).join(', '):filt(r)?kindOf(r):B?.machine,g?.name].filter(Boolean).map(esc).join(' · ')}</p>
   <div class="two"><section><div class="box"><b class="k">${r.set_at?'Our recipe':filt(r)?'No recipe yet':'Dialling in, no recipe yet'}</b><div class="big">${line(r,r.set_at?r:a.last||r)}</div>${r.set_at?'':`<p>${a.last?`This was the last ${word(r)}.`:'This is the first guess.'}</p>`}</div>
   ${a.last?`<div class="box" id="nxt"><b class="k">${a.keep?'Same as last time':'Suggested change'}</b>${a.k?`<div class="big">${change(r,a).replace(/^./,c=>c.toUpperCase())}</div>`:''}<p>${esc(a.text)}</p></div>`:''}
   ${mayLog(m,r)?`<a class="btn" href="#log-${r.id}">Log a ${word(r)}</a>`:''}
   ${m.boss?`<span class="lb" id="tkl">What should the team do?</span><div class="seg tk" role="group" aria-labelledby="tkl">${TASKS.map(([k,n])=>`<button type="button" data-tk="${k}" aria-pressed="${taskOf(r)===k}">${n}</button>`).join('')}</div>`:''}</section><section><h2>${filt(r)?'Brews':'Shots'}</h2>${L.length?shotTable(r,L):`<p class="hint">No ${word(r)}s yet.</p>`}
   ${NOTE}${m.who?`<button class="btn alt" id="off">Take off the bar</button>`:''}</section></div>`;
  $$('.stab tr[data-id]').forEach(x=>x.onclick=e=>{if(!e.target.closest('a'))go('shot-'+x.dataset.id)});
  on('[data-tk]',d=>{if(d.tk!==taskOf(r))act(()=>upd('recipes',r.id,{task:d.tk}),{taste:'The team tastes it every day',find:'The team looks for the recipe',off:'Not on Today any more'}[d.tk])});
  const o=$('#off');if(o)o.onclick=async()=>{if(await ask('Take it off the bar?',`The recipe and its ${word(r)}s are kept. Put the coffee on the bar again to bring it back.`,'Take off'))act(()=>upd('recipes',r.id,{on_bar:false}),'Off the bar','today')}}

/* the shots as a table, like My Brews at home: orange is what was changed since the shot before, and a grind or time that was always the same goes under the table. In and out always show (Erwin, 26 Dec) */
const isR=(r,s)=>r.set_at&&s.dose===r.dose&&s.yield===r.yield&&s.grind===r.grind;
const words=r=>filt(r)?{grind:'Grind',dose:'Coffee',yield:'Water',secs:'Brew time'}:{grind:'Grind',dose:'Dose in',yield:'Yield out',secs:'Shot time'};
function shotTable(r,L){
  const V={grind:s=>s.grind==null?'–':String(s.grind),dose:s=>s.dose+' g',yield:s=>outT(r,s.yield),secs:s=>s.secs?secsT(r,s.secs):'–'},FL=filt(r),H={grind:'Grind',dose:FL?'Coffee':'In',yield:FL?'Water':'Out',secs:'Time'},W=words(r);
  const all=L.slice(0,40),vary=k=>new Set(all.map(V[k])).size>1,cols=['grind','dose','yield','secs'].filter(k=>all.length===1||k==='dose'||k==='yield'||vary(k)),same=['grind','dose','yield','secs'].filter(k=>!cols.includes(k)&&V[k](all[0])!=='–');
  /* a gram more or less in the cup is not a choice somebody made, and time is a result */
  const chg=(k,i)=>{const a=L[i],b=L[i+1];if(!b||k==='secs'||a[k]==null||b[k]==null)return false;return k==='yield'?Math.abs(a.yield-b.yield)>b.yield*.05:a[k]!==b[k]},any=all.some((s,i)=>cols.some(k=>chg(k,i)));
  const at=t=>{const [a,b]=when(t).split(', ');return`${a} <small>${b}</small>`},say=same.map(k=>`${W[k]} (${V[k](all[0])})`).map((t,i)=>i?t[0].toLowerCase()+t.slice(1):t);
  return`<div class="tw"><table class="stab"><thead><tr><th scope="col">When</th>${cols.map(k=>`<th scope="col">${H[k]}</th>`).join('')}<th scope="col">Taste</th><th><span class="vh">Details</span></th></tr></thead><tbody>${all.map((s,i)=>`<tr data-id="${s.id}"${isR(r,s)?' class="our"':''}><th scope="row">${at(s.ts)}${isR(r,s)?'<small class="ok">Our recipe</small>':''}</th>${cols.map(k=>`<td${chg(k,i)?' class="chg"':''}>${V[k](s)}</td>`).join('')}<td class="tc${good(s)?' ok':''}">${tasteT(s)}</td><td class="op"><a href="#shot-${s.id}" aria-label="Open this ${word(r)}">${CH}</a></td></tr>`).join('')}</tbody></table></div>
   ${all.some(s=>isR(r,s))?'<p class="hint ourk">The green line at the left is our recipe.</p>':''}${any||say.length&&all.length>1?`<p class="hint">${any?'<b class="no">Orange</b> is what was changed. ':''}${say.length&&all.length>1?`${say.length>1?say.slice(0,-1).join(', ')+' and '+say.at(-1):say[0]} ${say.length>1?'were':'was'} the same every time.`:''}</p>`:''}`}
/* one shot, with everything about it */
function vShot(m,id){
  const s=by('shots',id),r=s&&by('recipes',s.recipe_id);if(!r||!m.stores.some(x=>x.id===r.store_id))return go('today');const g=by('grinders',r.grinder_id),B=bag(s),W=words(r),row=(k,v)=>v?`<div class="item"><span class="s">${k}</span><span class="r">${v}</span></div>`:'';
  app.innerHTML=`${back('coffee-'+r.id,coffee(r))}<h1>${tasteT(s)}</h1><p class="hint">${when(s.ts)}, ${esc(person(s.member_id))}</p>${isR(r,s)?'<p class="ok"><b>This is our recipe.</b></p>':''}
   <div class="two"><section><div class="list">${filt(r)?row('Made with',esc(kindOf(r))):''}${row(W.dose,s.dose+' g')}${row(W.yield,outT(r,s.yield))}${row(W.secs,s.secs&&secsT(r,s.secs))}${row('Grind',s.grind!=null&&String(s.grind))}${row('Grinder',esc(g?.name||''))}${row('Bag',esc(B.replace(/^./,c=>c.toUpperCase())))}</div>${s.note?`<div class="box"><b class="k">Note</b><p>${esc(s.note)}</p></div>`:''}</section>
   <section>${!isR(r,s)&&m.who?'<button class="btn" id="setr">Set as our recipe</button>':''}${m.who&&s.member_id===m.who.id&&dayOf(s.ts)===today()?'<button class="btn alt" id="dels">Delete this '+word(r)+'</button>':''}</section></div>`;
  const a=$('#setr'),d=$('#dels');if(a)a.onclick=async()=>{if(await ask('Set as our recipe?',`${coffee(r)}: ${line(r,s)}. Everyone on this bar will see it.`,'Set as recipe'))act(()=>upd('recipes',r.id,{dose:s.dose,yield:s.yield,secs:s.secs,grind:s.grind,set_at:new Date().toISOString()}),'This is our recipe now','coffee-'+r.id)};
  if(d)d.onclick=async()=>{if(await ask(`Delete this ${word(r)}?`,'Only do this when you typed something wrong.','Delete'))act(()=>del('shots','id=eq.'+s.id),filt(r)?'Brew deleted':'Shot deleted','coffee-'+r.id)}}

/* which bag: roast date and batch */
const bag=s=>[s.roasted&&`roasted ${new Date(s.roasted+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})} (${Math.max(0,Math.round((new Date(dayOf(s.ts)+'T12:00')-new Date(s.roasted+'T12:00'))/864e5))} days before)`,s.batch&&'batch '+s.batch].filter(Boolean).join(', ');
/* the bag used last for this coffee in this store, on any bar */
const lastBag=r=>D.shots.find(s=>s.store_id===r.store_id&&(s.roasted||s.batch)&&by('recipes',s.recipe_id)?.coffee_id===r.coffee_id);

/* ---------- log a shot: everything is filled in, so it takes a time and a taste ---------- */
const stepper=(id,t,v,st)=>`<div><label for="${id}">${t}</label><div class="stp"><button type="button" data-for="${id}" data-by="${-st}" aria-label="${t}: less">−</button><input id="${id}" inputmode="decimal" autocomplete="off" value="${v??''}"><button type="button" data-for="${id}" data-by="${st}" aria-label="${t}: more">+</button></div></div>`;
/* minutes and seconds apart: the number keyboard of a phone has no colon */
const tstep=(id,t,v,st)=>`<div><span class="lb" id="${id}l">${t}</span><div class="stp tst" role="group" aria-labelledby="${id}l"><button type="button" data-tby="${-st}" data-for="${id}" aria-label="${t}: less">−</button><input id="${id}m" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="Minutes" value="${v?Math.floor(v/60):''}"><b>:</b><input id="${id}s" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="Seconds" value="${v?mmss(v).split(':')[1]:''}"><button type="button" data-tby="${st}" data-for="${id}" aria-label="${t}: more">+</button></div></div>`;
const readT=id=>$('#'+id)?num($('#'+id).value)||null:Math.round((num($('#'+id+'m').value)||0)*60+(num($('#'+id+'s').value)||0))||null;
/* the four numbers of a shot or a brew */
const four=(r,n,g)=>{const u=g&&grOf(g.name)?.u,F=filt(r),big=r.kind==='batch',W=words(r);return`<div class="four">${F?tstep('st',W.secs,n.secs,big?10:5):stepper('st','Shot time, s',n.secs,1)}${stepper('sg','Grind'+(u?', '+u:''),n.grind,stepOf(r,g))}${stepper('sd',W.dose+', g',n.dose,F?(big?1:.5):.1)}${stepper('sy',W.yield+(big?', ml':', g'),n.yield,big?100:F?10:1)}</div>`};
const readFour=()=>({dose:num($('#sd').value),yield:num($('#sy').value),secs:readT('st'),grind:num($('#sg').value)}),fillIn=r=>toast(filt(r)?'Fill in the coffee and the water.':'Fill in the dose and the yield.');
const STR=[[-1,'Too weak'],[0,'Just right'],[1,'Too strong']];
const wireStep=()=>{on('[data-tby]',d=>{const v=Math.max(0,(readT(d.for)||0)+ +d.tby);$('#'+d.for+'m').value=Math.floor(v/60);$('#'+d.for+'s').value=mmss(v).split(':')[1]});on('[data-by]',d=>{const i=$('#'+d.for);i.value=Math.max(0,rnd((num(i.value)||0)+ +d.by))})};
function vLog(m,id){
  const r=by('recipes',id);if(!r||!mayLog(m,r))return go('today');const a=nextOf(r),n=a.next,g=by('grinders',r.grinder_id),B=lastBag(r),F=filt(r);let taste=null,strength=0;
  const head=a.k?change(r,a).replace(/^./,c=>c.toUpperCase()):'';
  app.innerHTML=`${back('coffee-'+r.id,coffee(r))}<h1>Log a ${word(r)}</h1><p class="hint">${F?`<b>${esc(kindOf(r))}</b><br>`:''}${a.k?`<b class="no">${head}</b>. ${esc(a.text)}`:'Filled in with the '+(a.last?'last '+word(r):'recipe')+'. Change what was different.'}</p>
   <div class="two"><section>${four(r,n,g)}</section>
   <section><span class="lb" id="tl">How did it taste?</span><div class="taste" role="group" aria-labelledby="tl">${TASTE.map((t,i)=>`<button type="button" data-t="${i-2}" aria-pressed="false">${t}</button>`).join('')}</div>
   <span class="lb" id="sl">How strong was it?</span><div class="seg" role="group" aria-labelledby="sl">${STR.map(([k,t])=>`<button type="button" data-s="${k}" aria-pressed="${!k}">${t}</button>`).join('')}</div>
   <div class="box" id="adv" aria-live="polite" hidden></div>
   ${B?`<div class="bagl" id="bgl"><span>Same bag: ${esc(bag({...B,ts:Date.now()}).replace(/ days before/,' days ago'))}</span><button type="button" class="lnk" id="bgc">New bag</button></div>`:''}
   <div id="bgf"${B?' hidden':''}><div class="four"><div><label for="srd">Roast date</label><input id="srd" type="date" max="${today()}" value="${B?.roasted||''}"></div><div><label for="sba">Batch</label><input id="sba" maxlength="40" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="characters" value="${esc(B?.batch||'')}"></div></div>
   <p class="hint">One of the two is enough. We fill it in for you next time.</p></div>
   <button type="button" class="lnk" id="snb" style="padding-left:0">+ Add a note</button><div id="snf" hidden><label for="sn">Note for the team</label><input id="sn" maxlength="200" autocomplete="off"></div>
   <div class="save"><button class="btn" id="save" disabled>Save ${word(r)}</button></div></section></div>`;
  if(B)$('#bgc').onclick=()=>{$('#bgl').hidden=true;$('#bgf').hidden=false;$('#srd').value=$('#sba').value='';$('#srd').focus()};$('#snb').onclick=()=>{$('#snb').hidden=true;$('#snf').hidden=false;$('#sn').focus()};
  wireStep();on('[data-t]',(d,b)=>{taste=+d.t;$$('[data-t]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#save').disabled=false});
  on('[data-s]',(d,b)=>{strength=+d.s;$$('[data-s]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  /* what to change next, as soon as there is a taste, and again when a number changes (Erwin, 26 Dec) */
  const tip=()=>{const s={...readFour(),taste,strength},x=$('#adv');x.hidden=taste===null||!s.dose||!s.yield;if(x.hidden)return;const v={...advise(r,s),last:s},h=`<b class="k">Next ${word(r)}</b>${v.k?`<div class="big">${change(r,v).replace(/^./,c=>c.toUpperCase())}</div>`:''}<p>${esc(v.text)}</p>`;if(x.innerHTML!==h)x.innerHTML=h};
  $('.two').addEventListener('click',tip);$('.two').addEventListener('input',tip);
  $('#save').onclick=()=>{const o={recipe_id:r.id,store_id:r.store_id,member_id:m.who.id,...readFour(),taste,strength,note:$('#sn').value.trim()||null,roasted:$('#srd').value||null,batch:$('#sba').value.trim()||null};
    if(!o.dose||!o.yield)return fillIn(r);if(!o.roasted&&!o.batch){toast('Fill in the roast date or the batch, see the bag.');return $('#srd').focus()}if(o.roasted&&o.roasted>today())return toast('That roast date is in the future.');act(()=>add('shots',o),F?'Brew saved':'Shot saved','coffee-'+r.id)}}

/* ---------- add a coffee to this bar ---------- */
function vAdd(m,cid){
  if(!m.bar||!m.who)return go('today');const pre=cid&&by('coffees',cid),GR=of('grinders','bar_id',m.bar.id),C=of('coffees','org_id',m.org.id),HM=m.bar.hand||[];
  /* only what this store has: without filter equipment nobody is asked anything */
  const KS=['espresso',m.bar.batch&&'batch',HM.length&&'hand'].filter(Boolean),K={kind:!m.bar.machine&&KS[1]||'espresso',method:null},litre=(()=>{const k=machOf(m.bar.batch,EQ.brewers);return Math.min(k?.v?.[4]||k?.m.l||1.8,3.8)})();
  const guess=()=>{if(K.kind==='espresso')return{dose:18,yield:36,secs:28};if(K.kind==='batch')return{dose:Math.round(litre*60),yield:litre*1000,secs:330};const h=HAND[K.method]||HAND.V60;return{dose:h[1],yield:h[2],secs:h[3]}},same_=x=>(x.kind||'espresso')===K.kind&&(K.kind!=='hand'||x.method===K.method);
  app.innerHTML=`${back('today','Today')}<h1>Add a coffee</h1><p class="hint">To ${esc(m.st.name)}${m.bars.length>1?', '+esc(m.bar.name):''}</p>
   <div class="two"><section>${box('cn','Coffee','Name of the coffee',NOFIX.replace('none','sentences')+' maxlength="100"')}
   ${KS.length>1?`<span class="lb" id="ckl">What do you make with it?</span><div class="seg" role="group" aria-labelledby="ckl">${KS.map(k=>`<button type="button" data-ck="${k}">${KIND[k]}</button>`).join('')}</div>
   ${HM.length>1?`<div id="cmw" hidden><label for="cme">Method</label><select id="cme">${HM.map(h=>`<option>${esc(h)}</option>`).join('')}</select></div>`:''}`:''}
   <label for="cr">Roast</label><select id="cr">${ROASTS.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select>
   ${GR.length?`<label for="cg">Grinder</label><select id="cg">${GR.map(g=>`<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select>`:''}</section>
   <section><div id="cf"></div><p class="hint" id="cfrom" hidden></p>
   <p class="hint" id="cfh"></p><button class="btn" id="save">Add coffee</button></section></div>`;
  const known=()=>C.find(c=>c.name.toLowerCase()===$('#cn').value.trim().toLowerCase());
  /* known in another store: start from that recipe, but find your own grind (another grinder has other numbers) */
  const from=()=>{const c=known();return c&&D.recipes.find(x=>x.coffee_id===c.id&&x.set_at&&x.bar_id!==m.bar.id&&same_(x))};
  /* fills in place: drawing the fields again would take the keyboard away from whoever just tapped one */
  const copy=()=>{const r=from(),f=$('#cfrom');f.hidden=!r;if(!r)return;$('#sd').value=r.dose;$('#sy').value=r.yield;$('#sg').value='';if($('#st'))$('#st').value=r.secs??'';else{$('#stm').value=r.secs?Math.floor(r.secs/60):'';$('#sts').value=r.secs?mmss(r.secs).split(':')[1]:''}
    f.textContent=`${filt(K)?'Coffee, water':'Dose, yield'} and time come from ${by('stores',r.store_id)?.name}. Find your own grind.`};
  const fill=()=>{K.method=K.kind==='hand'?($('#cme')?.value||HM[0]):null;$('#cf').innerHTML=four(K,{...guess(),grind:''},by('grinders',$('#cg')?.value));wireStep();copy();
    $('#cfh').textContent=`A first guess is fine. You find the recipe ${word(K)} by ${word(K)}.`;$$('[data-ck]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ck===K.kind));if($('#cmw'))$('#cmw').hidden=K.kind!=='hand'};
  on('[data-ck]',d=>{K.kind=d.ck;fill()});if($('#cme'))$('#cme').onchange=fill;
  if($('#cg'))$('#cg').onchange=e=>{const s=stepOf(K,by('grinders',e.target.value));$$('[data-for=sg]').forEach((b,i)=>b.dataset.by=i?s:-s);$('#sg').value=''};
  let was='';const seen=()=>{const c=known();if(c)$('#cr').value=c.roast||'';const now=c?.id||'';if(now!==was){was=now;copy()}};$('#cn').onchange=seen;
  combo('cn',q=>(q?hits(q,C.map(c=>({n:c.name}))):C.map(c=>({n:c.name}))).filter(c=>c.n!==q),seen,{free:1});if(pre)$('#cn').value=pre.name;fill();if(pre)seen();
  $('#save').onclick=()=>{const n=need('#cn','Fill in the name of the coffee.');if(!n)return;const v=readFour();if(!v.dose||!v.yield)return fillIn(K);
    act(async()=>{const c=known()||await add('coffees',{org_id:m.org.id,name:n,roast:$('#cr').value||null}),old=D.recipes.find(x=>x.coffee_id===c.id&&x.bar_id===m.bar.id&&same_(x));
      if(old){await upd('recipes',old.id,{on_bar:true});return old}return add('recipes',{org_id:m.org.id,store_id:m.st.id,bar_id:m.bar.id,coffee_id:c.id,grinder_id:$('#cg')?.value||null,...v,...(filt(K)?{kind:K.kind,method:K.method}:{})})},'Coffee added',r=>'coffee-'+r.id)}}

/* ---------- Coffees: the store's own list, only for the team (Erwin, 25 Dec). On the bar comes from the recipes; the manager keeps the rest ---------- */
function vCoffees(m){
  if(!m.st)return noStore(m,'Coffees');const RS=D.recipes.filter(r=>r.store_id===m.st.id&&r.on_bar),onBar=new Set(RS.map(r=>r.coffee_id)),K=of('stock','store_id',m.st.id),C=of('coffees','org_id',m.org.id),is=s=>C.filter(c=>!onBar.has(c.id)&&K.some(k=>k.coffee_id===c.id&&k.status===s)),rest=C.filter(c=>!onBar.has(c.id)&&!K.some(k=>k.coffee_id===c.id)),rn=c=>ROASTS.find(x=>x[0]===c.roast&&x[0])?.[1];
  const li=(c,b)=>`<div class="item"><span><span class="t">${esc(c.name)}</span>${rn(c)?`<span class="s">${rn(c)} roast</span>`:''}</span><span class="r">${b.filter(Boolean).join('<br>')}</span></div>`,bt=(k,c,t)=>`<button class="lnk" data-k="${k}" data-c="${c.id}">${t}</button>`,bar=c=>m.bar&&m.who&&mayLogAt(m)?bt('bar',c,'Put on the bar'):'',sec=(t,L,f,none)=>`<h2>${t}</h2>${L.length?`<div class="list">${L.map(f).join('')}</div>`:`<p class="hint">${none}</p>`}`;
  app.innerHTML=`<h1>Coffees</h1>${pick(m)}<p class="hint">Only your team sees this list, not customers.</p>
   <div class="two"><section>${sec('On the bar',C.flatMap(c=>RS.filter(r=>r.coffee_id===c.id)),r=>`<a class="item" href="#coffee-${r.id}"><span><span class="t">${esc(coffee(r))}</span><span class="s">${[filt(r)&&esc(kindOf(r)),r.set_at?'Has a recipe':'No recipe yet',taskOf(r)==='off'&&'Not on Today'].filter(Boolean).join(' · ')}</span></span>${CH}</a>`,'Nothing yet.')}
   ${sec('In stock',is('stock'),c=>li(c,[bar(c),m.boss&&bt('out',c,'Not in stock')]),'No other coffees in stock.')}
   </section><section>${sec('Coming up',is('soon'),c=>li(c,m.boss?[bt('stock',c,'It’s here'),bt('out',c,'Remove')]:[]),'Nothing planned.')}
   ${m.boss?`<h2>Add a coffee</h2><label for="kn" style="margin-top:0">Coffee</label><input id="kn" maxlength="100" ${NOFIX.replace('none','sentences')} placeholder="Name of the coffee"><label for="kr">Roast</label><select id="kr">${ROASTS.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select><div class="chips"><button class="btn alt sm" data-new="stock">Add to In stock</button><button class="btn alt sm" data-new="soon">Add to Coming up</button></div>
    ${rest.length?sec('Not in this store',rest,c=>li(c,[bt('stock',c,'In stock'),bt('soon',c,'Coming up')]),''):''}`:''}</section></div>`;
  wirePick();const put=async(c,s)=>{if(D.stock.some(k=>k.store_id===m.st.id&&k.coffee_id===c))await api(`cafe_stock?store_id=eq.${m.st.id}&coffee_id=eq.${c}`,'PATCH',{status:s});else await api('cafe_stock','POST',{store_id:m.st.id,coffee_id:c,org_id:m.org.id,status:s})};
  on('[data-k]',d=>d.k==='bar'?go('add-'+d.c):act(()=>d.k==='out'?del('stock',`store_id=eq.${m.st.id}&coffee_id=eq.${d.c}`):put(d.c,d.k),'Saved'));
  on('[data-new]',d=>{const n=need('#kn','Fill in the name of the coffee.');if(!n)return;const c=C.find(x=>x.name.toLowerCase()===n.toLowerCase());if(c&&onBar.has(c.id))return toast('That coffee is already on the bar.');
    act(async()=>put((c||await add('coffees',{org_id:m.org.id,name:n,roast:$('#kr').value||null})).id,d.new),'Coffee added')})}

/* ---------- Overview: per coffee, never per person. No totals or scores of people (privacy rules for staff) ---------- */
let OD=0;
function vOver(m){
  if(!m.st)return noStore(m,'Overview');const d=dayOf(Date.now()-OD*864e5),name=OD===0?'Today':OD===1?'Yesterday':new Date(Date.now()-OD*864e5).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'});
  const sum=st=>{const R=D.recipes.filter(r=>r.store_id===st.id&&r.on_bar&&(taskOf(r)==='taste'||r.set_at&&shotsOf(r).some(x=>dayOf(x.ts)===d)));return{R,n:R.reduce((n,r)=>n+shotsOf(r).filter(x=>dayOf(x.ts)===d).length,0)}};
  const s=sum(m.st),bars=of('bars','store_id',m.st.id);
  const card=r=>{const S=shotsOf(r).filter(x=>dayOf(x.ts)===d),L=shotsOf(r).filter(x=>dayOf(x.ts)<=d).slice(0,3),drift=L.length===3&&(L.every(x=>x.taste<0)?'sour':L.every(x=>x.taste>0)?'bitter':'');
    return`<div class="box"><div class="t">${esc(coffee(r))}</div><p class="s">${bars.length>1?esc(by('bars',r.bar_id)?.name)+' · ':''}${filt(r)?esc(kindOf(r))+' · ':''}${line(r)}</p>${S.map(x=>`<p>${esc(person(x.member_id))}: <b class="${good(x)?'ok':'no'}">${tasteT(x)}</b> <span class="s" style="display:inline">${when(x.ts)}</span></p>`).join('')||'<p class="s">No tastings.</p>'}${drift?`<p class="no"><b>Getting ${drift}: the last 3 all were. <a class="no" href="#coffee-${r.id}">See what to change</a></b></p>`:''}</div>`};
  app.innerHTML=`<h1>Overview</h1>${pick(m)}
   <div class="seg" style="margin-top:16px"><button type="button" id="od1"${OD>6?' disabled':''}>‹ Day before</button><button type="button" id="od0"${OD?'':' disabled'}>Day after ›</button></div>
   <h2>${name}</h2><p class="hint">${s.R.length?tastings(s.n):'No coffees to taste every day yet.'}</p>
   <div class="cards">${s.R.map(card).join('')}</div>
   ${m.stores.length>1?`<h2>All stores</h2><div class="list">${m.stores.map(st=>{const x=sum(st);return`<button type="button" class="item" data-st="${st.id}" style="background:none;border-width:0 0 2px;font:inherit;text-align:left"><span class="t">${esc(st.name)}</span><span class="r">${tastings(x.n)}</span></button>`}).join('')}</div>`:''}${NOTE}`;
  wirePick();$('#od1').onclick=()=>{OD++;draw()};$('#od0').onclick=()=>{OD--;draw()};on('[data-st]',x=>{setV({store:x.st,bar:null});draw();$('#pg').scrollTo(0,0)})}

/* ---------- Store: the manager's page ---------- */
let EDIT=null;/* the bar whose machine is being changed */
function vStore(m){
  if(!m.boss)return go('today');if(!m.st){app.innerHTML=`<h1>Store</h1>${storeForm()}`;return wireStore(m)}
  const P=of('members','org_id',m.org.id),many=m.bars.length>1,B=m.bars.length?m.bars:[{id:'new',name:''}];
  const mach=b=>{const k=machOf(b.machine);if(!b.machine||EDIT===b.id)return box('m-'+b.id,'Espresso machine','Search your machine')+(b.machine?`<button type="button" class="lnk" data-keep="1" style="padding-left:0">Keep ${esc(b.machine)}</button>`:'');
    return`<span class="lb">Espresso machine</span><div class="item"><span><b>${esc(b.machine)}</b>${k&&k.v?`<span class="s">${esc(k.v[1])}</span>`:k&&k.m.d?`<span class="s">${esc(k.m.d)}</span>`:''}</span><button class="lnk" data-em="${b.id}">Change</button></div>${how('How it works',machInfo(b.machine))}
     ${k&&k.m.v&&!k.v?`<span class="lb">Which version?</span><div class="vers">${k.m.v.map(v=>`<button type="button" data-ver="${esc(k.m.n+' '+v[0])}" data-b="${b.id}"><b>${esc(v[0])}</b><span>${esc(v[1])}</span></button>`).join('')}</div><p class="hint">Not sure? Leave it open. It’s often on the plate with the serial number.</p>`:''}`};
  const brewer=b=>{if(!b.batch||EDIT==='batch-'+b.id)return box('b-'+b.id,'Batch brewer','Search your brewer')+(b.batch?`<button type="button" class="lnk" data-keep="1" style="padding-left:0">Keep ${esc(b.batch)}</button><button type="button" class="lnk" data-nob="${b.id}">Remove it</button>`:'<p class="hint">Only if you make filter coffee in batches.</p>');
    const k=machOf(b.batch,EQ.brewers),d=k&&(k.v?k.v[1]:k.m.d);return`<span class="lb">Batch brewer</span><div class="item"><span><b>${esc(b.batch)}</b>${d?`<span class="s">${esc(d)}</span>`:''}</span><button class="lnk" data-eb="${b.id}">Change</button></div>${how('How it works',machInfo(b.batch,EQ.brewers))}
     ${k&&k.m.v&&!k.v?`<span class="lb">Which version?</span><div class="vers">${k.m.v.map(v=>`<button type="button" data-bver="${esc(k.m.n+' '+v[0])}" data-b="${b.id}"><b>${esc(v[0])}</b><span>${esc(v[1])}</span></button>`).join('')}</div>`:''}`};
  const hand=b=>`<span class="lb" id="h-${b.id}">Hand filter</span><div class="chips" role="group" aria-labelledby="h-${b.id}" style="margin-top:0">${Object.keys(HAND).map(h=>`<button type="button" class="chip" data-h="${esc(h)}" data-b="${b.id}" aria-pressed="${(b.hand||[]).includes(h)}">${esc(h)}</button>`).join('')}</div>`;
  const bar=b=>`<div class="box">${many?`<div class="t">${esc(b.name)}</div>`:''}${mach(b)}
    <span class="lb">Grinders</span>${of('grinders','bar_id',b.id).map(g=>{const k=grOf(g.name);return`<div class="item"><span><b>${esc(g.name)}</b><span class="s">${esc([k?.by&&'Doses '+k.by,hasScale(g)?`${g.low_fine?'lower':'higher'} number is finer`:turn(g,true)&&'finer is '+turn(g,true)].filter(Boolean).join(', ').replace(/^./,c=>c.toUpperCase()))}</span></span><button class="lnk" data-dg="${g.id}">Remove</button></div>${how('How it works',grInfo(g))}`}).join('')}
    ${box('g-'+b.id,'Add a grinder','Search your grinder')}${brewer(b)}${hand(b)}${many?`<button class="lnk" data-db="${b.id}" style="padding-left:0">Remove bar</button>`:''}</div>`;
  app.innerHTML=`<h1>Store</h1>${pick({...m,bars:[]})}<div class="two"><section><h2>Equipment</h2>${B.map(bar).join('')}</section>
   <section><h2>People</h2><p class="hint">Who works in ${esc(m.st.name)}?</p><div class="list">${P.map(p=>`<div class="item"><label class="chk"><input type="checkbox" data-ps="${p.id}"${team(m.st).some(x=>x.id===p.id)?' checked':''}>${esc(p.name)}${p.role==='manager'?' (manager)':''}</label>${p.role==='barista'?`<button class="lnk" data-dp="${p.id}">Remove</button>`:''}</div>`).join('')}</div>
   <label for="np">First name</label><input id="np" maxlength="60" autocomplete="off" autocorrect="off" spellcheck="false"><button class="btn alt sm" id="npb">Add barista</button><p class="hint">Inviting people by email comes later.</p>
   <h2>Another store</h2>${storeForm('btn alt sm')}</section></div>`;
  wirePick();wireStore(m);/* a store from before bars were made by themselves gets one now */const barId=async b=>b.id==='new'?(await addBar(m.st.id)).id:b.id;
  B.forEach(b=>{if($('#b-'+b.id))combo('b-'+b.id,q=>machItems(q,EQ.brewers),x=>act(async()=>{await upd('bars',await barId(b),{batch:x.n.slice(0,80)});EDIT=null},'Brewer saved'),{add:'batch brewer'});if($('#m-'+b.id))combo('m-'+b.id,machItems,x=>act(async()=>{await upd('bars',await barId(b),{machine:x.n.slice(0,80)});EDIT=null},'Machine saved'),{add:'machine'});
    combo('g-'+b.id,grItems,x=>{const k=grOf(x.n);if(!k){NEWG=x.n.slice(0,80);return act(async()=>barId(b),'',id=>'store-grinder-'+id)}act(async()=>add('grinders',{bar_id:await barId(b),name:k.n,step:k.s||1,low_fine:!k.high}),'Grinder added')},{add:'grinder'})});
  on('[data-eb]',d=>{EDIT='batch-'+d.eb;draw();$('#b-'+d.eb).focus()});on('[data-bver]',d=>act(()=>upd('bars',d.b,{batch:d.bver}),'Version saved'));on('[data-nob]',d=>act(async()=>{await upd('bars',d.nob,{batch:null});EDIT=null},'Brewer removed'));
  on('[data-h]',d=>act(async()=>{const b=B.find(x=>x.id===d.b),L=b.hand||[];await upd('bars',await barId(b),{hand:L.includes(d.h)?L.filter(x=>x!==d.h):[...L,d.h]})},'Saved'));
  on('[data-em]',d=>{EDIT=d.em;draw();$('#m-'+d.em).focus()});on('[data-keep]',()=>{EDIT=null;draw()});on('[data-ver]',d=>act(()=>upd('bars',d.b,{machine:d.ver}),'Version saved'));
  on('[data-dg]',async d=>{if(await ask('Remove this grinder?','Its coffees stay on the bar, without a grinder.','Remove'))act(()=>del('grinders','id=eq.'+d.dg),'Grinder removed')});
  on('[data-db]',async d=>{if(await ask('Remove this bar?','Its recipes and shots are deleted too.','Remove'))act(()=>del('bars','id=eq.'+d.db),'Bar removed')});
  on('[data-dp]',async d=>{if(await ask(`Remove ${person(d.dp)}?`,'Their shots stay, without a name.','Remove'))act(()=>del('members','id=eq.'+d.dp),'Removed')});
  $$('[data-ps]').forEach(c=>c.onchange=()=>act(()=>c.checked?api('cafe_member_stores','POST',{member_id:c.dataset.ps,store_id:m.st.id,org_id:m.org.id}):del('member_stores',`member_id=eq.${c.dataset.ps}&store_id=eq.${m.st.id}`),'Saved'));
  $('#npb').onclick=()=>{const n=need('#np','Fill in a name.');if(n)act(async()=>{const p=await add('members',{org_id:m.org.id,name:n,role:'barista'});await api('cafe_member_stores','POST',{member_id:p.id,store_id:m.st.id,org_id:m.org.id})},n+' added')}}
/* what a barista sees of it: nothing to change */
function vEquip(m){
  if(!m.st)return noStore(m,'Equipment');if(m.boss)return go('store');const many=m.bars.length>1,any=m.bars.some(b=>b.machine||b.batch||(b.hand||[]).length||of('grinders','bar_id',b.id).length);
  app.innerHTML=`<h1>Equipment</h1>${pick({...m,bars:[]})}${any?`<p class="hint">Tap one to see how it works.</p><div class="two">${m.bars.map(b=>{const L=of('grinders','bar_id',b.id);return`<section>${many?`<h2>${esc(b.name)}</h2>`:''}${b.machine?`<span class="lb">Espresso machine</span>${how(esc(b.machine),machInfo(b.machine))}`:''}${L.length?`<span class="lb">${L.length>1?'Grinders':'Grinder'}</span>${L.map(g=>how(esc(g.name),grInfo(g))).join('')}`:''}${b.batch?`<span class="lb">Batch brewer</span>${how(esc(b.batch),machInfo(b.batch,EQ.brewers))}`:''}${(b.hand||[]).length?`<span class="lb">Hand filter</span><div class="list" style="margin-top:0">${b.hand.map(h=>HAND[h]?.[0]?`<a class="item" href="#school-${HAND[h][0]}"><span class="t">${esc(h)}</span>${CH}</a>`:`<div class="item"><span class="t">${esc(h)}</span></div>`).join('')}</div>`:''}</section>`}).join('')}</div>`:'<p class="hint">Your manager still has to add the machine and grinders.</p>'}
   <p class="hint">Does a guest ask about brewing at home? See <a class="ml" href="#school">Brew school ›</a></p>`;wirePick()}
/* only for a grinder we don't know: how its dial works (Erwin, 25 Dec) */
let NEWG='';
function vGrinder(m,id){
  const b=by('bars',id);if(!m.boss||!b||!NEWG)return go('store');let step=.1,low=true;const seg=(id,L,v)=>`<div class="seg" id="${id}">${L.map(([k,n])=>`<button type="button" data-k="${k}" aria-pressed="${k===v}">${n}</button>`).join('')}</div>`;
  app.innerHTML=`${back('store','Store')}<h1>${esc(NEWG)}</h1><p class="hint">We don’t know this grinder yet. How does its dial work?</p>
   <span class="lb">One small step on the dial</span>${seg('gs',[[.1,'0.1'],[.25,'0.25'],[.5,'0.5'],[1,'1']],.1)}<p class="hint">The suggestions move the grind by this much.</p>
   <span class="lb">Finer is</span>${seg('gd',[['1','A lower number'],['0','A higher number']],'1')}<button class="btn" id="save">Add grinder</button>`;
  [['#gs',k=>step=+k],['#gd',k=>low=k==='1']].forEach(([s,f])=>on(s+' button',(d,x)=>{f(d.k);$$(s+' button').forEach(y=>y.setAttribute('aria-pressed',y===x))}));
  $('#save').onclick=()=>act(()=>add('grinders',{bar_id:b.id,name:NEWG,step,low_fine:low}),'Grinder added','store')}

/* ---------- the owner's pages: cafes and their managers ---------- */
function vCafes(){
  const test=D.orgs.some(o=>o.is_test);
  app.innerHTML=`<h1>Cafes</h1><p class="hint">Only you see this page.</p>${D.orgs.length?`<div class="list">${D.orgs.map(o=>{const S=of('stores','org_id',o.id).length,M=D.members.filter(x=>x.org_id===o.id&&x.role==='manager').map(x=>x.name);return`<a class="item" href="#org-${o.id}"><span><span class="t">${esc(o.name)}</span><span class="s">${S} ${S===1?'store':'stores'} · ${M.length?'Manager: '+esc(M.join(', ')):'No manager yet'}</span></span>${CH}</a>`}).join('')}</div>`:''}
   <label for="no">Add a cafe or roaster</label><input id="no" maxlength="80" autocomplete="off" placeholder="Name"><button class="btn sm" id="nob">Add cafe</button>
   <h2>Test cafe</h2><p class="hint">A made-up cafe with two stores, a manager, four baristas and some shots.</p><button class="btn alt" id="mk">${test?'Start the test cafe again':'Make the test cafe'}</button>`;
  $('#nob').onclick=()=>{const n=need('#no','Fill in a name.');if(n)act(()=>add('orgs',{name:n}),'Cafe added',o=>'org-'+o.id)};
  $('#mk').onclick=async()=>{if(!test||await ask('Start again?','Everything in the test cafe goes back to how it began. Real cafes stay as they are.','Start again'))act(async()=>{const id=await api('rpc/cafe_make_test','POST',{});await upd('orgs',id,{name:'Test Cafe'});return id},'The test cafe is ready',id=>{setV({org:id,who:null,store:null,bar:null});return'org-'+id})}}
function vOrg(m,id){
  const o=by('orgs',id);if(!o||m.role!=='owner')return go('cafes');const M=D.members.filter(x=>x.org_id===id&&x.role==='manager'),S=of('stores','org_id',id);
  app.innerHTML=`${back('cafes','Cafes')}<h1>${esc(o.name)}</h1>${M.length?`<button class="btn" id="asm">Open as manager</button>`:''}
   <h2>Managers</h2>${M.length?`<div class="list">${M.map(x=>`<div class="item"><span class="t">${esc(x.name)}</span><button class="lnk" data-dp="${x.id}">Remove</button></div>`).join('')}</div>`:'<p class="hint">Add a manager. They set up the stores and add the baristas.</p>'}
   <label for="nm">Add a manager</label><input id="nm" maxlength="60" autocomplete="off" placeholder="First name"><button class="btn alt sm" id="nmb">Add manager</button>
   <h2>Stores</h2>${S.length?`<div class="list">${S.map(s=>`<div class="item"><span class="t">${esc(s.name)}</span><span class="r">${team(s).length} ${team(s).length===1?'person':'people'}</span></div>`).join('')}</div>`:'<p class="hint">None yet. The manager adds them.</p>'}
   <button class="btn alt" id="rm" style="margin-top:40px">Delete this cafe</button>`;
  const a=$('#asm');if(a)a.onclick=()=>{setV({role:'manager',org:id,who:M[0].id,store:null,bar:null});go('today')};
  $('#nmb').onclick=()=>{const n=need('#nm','Fill in a name.');if(n)act(async()=>{const p=await add('members',{org_id:id,name:n,role:'manager'});for(const s of S)await api('cafe_member_stores','POST',{member_id:p.id,store_id:s.id,org_id:id})},n+' added')};
  on('[data-dp]',async d=>{if(await ask(`Remove ${person(d.dp)}?`,'Their shots stay, without a name.','Remove'))act(()=>del('members','id=eq.'+d.dp),'Removed')});
  $('#rm').onclick=async()=>{if(await ask(`Delete ${o.name}?`,'All its stores, people, recipes and shots are deleted. This can’t be undone.','Delete'))act(()=>del('orgs','id=eq.'+id),'Deleted','cafes')}}

/* a suggestion from Brew school goes to the same list as those of the app at home (Usage stats), without a name. The same text is sent once */
async function tellErwin(text){let seen=[],dev='x';try{seen=JSON.parse(localStorage.getItem('ss.schoolsg')||'[]');dev=localStorage.getItem('mygrind.dev')||dev}catch(e){}if(seen.includes(plain(text)))return true;
  try{const r=await fetch(SB.url+'/rest/v1/suggestions',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({kind:'other',text:text.slice(0,500),extra:{from:'school',what:'Brew school',cafe:1},device:dev})});if(!r.ok)return false;try{localStorage.setItem('ss.schoolsg',JSON.stringify([...seen,plain(text)].slice(-50)))}catch(e){}return true}catch(e){return false}}

/* ---------- router ---------- */
let last='';
function draw(){
  if(!D)return;const m=me(),h=location.hash.slice(1)||(m.role==='owner'?'cafes':'today');if(!m.role)return shut();if(h!==last){EDIT=null;closeMenu();if(!h.startsWith('overview'))OD=0;last=h;$('#pg').scrollTo(0,0)}
  frame(m,h);const x=/^(coffee|shot|log|org|add|store-grinder)-(.+)$/.exec(h);
  /* cupping is for everyone, also without a store */if(h==='cupping')return CUPPING.intro(app);if(h==='cupping-guide')return CUPPING.guide(app);if(/^guide\b/.test(h))return location.replace('#'+h.replace('guide','school'));/* its first name */if(/^school(-|$)/.test(h))return SCHOOL.open(app,h,{cafe:true,send:tellErwin,found:n=>tellErwin(n)});
  if(m.role==='owner')return x&&x[1]==='org'?vOrg(m,x[2]):vCafes();
  if(x)return({coffee:vCoffee,shot:vShot,log:vLog,add:vAdd,'store-grinder':vGrinder}[x[1]]||vToday)(m,x[2]);
  ({overview:vOver,store:vStore,equipment:vEquip,coffees:vCoffees,add:vAdd}[h]||vToday)(m)}
const shut=()=>{$('#as').innerHTML='';PAGES=[];app.innerHTML=SESS?'<h1>Not open yet</h1><p class="hint">Cupgrade Cafe is still being tested, and your account isn’t part of it.</p><a class="btn" href="./#home">Go to Cupgrade</a>':'<h1>Log in first</h1><p class="hint">Cupgrade Cafe uses your normal Cupgrade login.</p><a class="btn" href="login.html">Log in</a>'};
addEventListener('hashchange',draw);
/* the team's shots come in by themselves: every 30 s and when you come back, but never while someone is filling in a form */
const calm=()=>/^#?(|today|overview|coffees|coffee-.*)$/.test(location.hash)&&!working&&!document.querySelector('dialog,#menu,details[open]')&&!document.hidden&&D&&!/^(INPUT|SELECT)$/.test(document.activeElement?.tagName||'');
const again=()=>{if(calm())load().then(()=>{if(calm())draw()}).catch(()=>{})};setInterval(again,30000);document.addEventListener('visibilitychange',again);
async function start(){if(!SESS)return shut();
  try{ADMIN=await api('rpc/is_admin','POST',{})===true;await load();draw()}
  catch(e){if(!SESS||e.status===401)return shut();if(e.status===404)app.innerHTML='<h1>Not ready yet</h1><p class="hint">The cafe tables are not in the database yet. Run sql/cafe-v1.sql in Supabase first.</p>';
    else{app.innerHTML='<h1>No connection</h1><p class="hint">Cupgrade Cafe needs the internet.</p><button class="btn" id="re">Try again</button>';$('#re').onclick=start}}}
start();
})();
