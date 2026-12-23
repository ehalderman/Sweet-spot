import {createRequire} from 'module';const require=createRequire('/opt/node22/lib/node_modules/');
const {chromium}=require('playwright');const b=await chromium.launch({ args: ['--font-render-hinting=none'] });const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));const U='http://localhost:8766/#';
const log=[];let remote={brews:[{id:'r1',ts:5,method:'v60',coffee:'Remote coffee',dose:15,water:250}],del:{},prof:{methods:['v60'],grinders:['Niche Zero'],ts:1}};
await c.route('https://gjpvibbsuyjriwpzpejz.supabase.co/**',async r=>{const u=new URL(r.request().url()),m=r.request().method(),body=r.request().postData();log.push(m+' '+u.pathname+u.search.slice(0,40));
 const J=(o,st=200)=>r.fulfill({status:st,contentType:'application/json',body:JSON.stringify(o)});
 if(u.pathname==='/auth/v1/token'){const j=JSON.parse(body);if(j.password==='wrong')return J({error_code:'invalid_credentials',msg:'Invalid login credentials'},400);return J({access_token:'at',refresh_token:'rt',expires_in:3600,user:{id:'u1',email:j.email}})}
 if(u.pathname==='/auth/v1/signup')return J({id:'u2',email:'x@y.z'});
 if(u.pathname==='/rest/v1/user_data'&&m==='GET')return J([{data:remote}]);
 if(u.pathname==='/rest/v1/user_data'&&m==='POST'){remote=JSON.parse(body).data;return r.fulfill({status:201,body:''})}
 if(u.pathname==='/rest/v1/rpc/is_admin')return J(true);
 if(u.pathname==='/rest/v1/rpc/admin_stats')return J({devices:12,accounts:3,by_day:[{d:'2026-12-16',devices:3},{d:'2026-12-17',devices:7},{d:'2026-12-18',devices:5}],events:{recipe_start:20,recipe_done:14,brew_saved:9,brew_again:4,setup_done:6},recipes:[{k:'v60',starts:8,done:6},{k:'phinegg',starts:5,done:3}],methods:{v60:5,phin:4},grinders:{'Wilfa Svart':3,'Comandante C40 MK4':2},suggestions:[{kind:'grinder',text:'Kingrinder K6',status:'new'},{kind:'recipe',text:'Turkish coffee please',status:'new'}]});
 return r.fulfill({status:201,body:''})});
await p.goto(U+'home');await p.evaluate(()=>localStorage.setItem('mygrind.v1',JSON.stringify({brews:[{id:'l1',ts:9,method:'aeropress',coffee:'Local coffee',dose:11,water:200}],gear:[],rs:{},prof:{methods:['aeropress'],grinders:['Wilfa Svart'],done:1,ts:2}})));
await p.goto(U+'profile');await p.reload();await p.waitForTimeout(300);console.log('no account row in My equipment (0.15.0):',await p.evaluate(()=>!document.querySelector('.acct')));await p.screenshot({path:'/tmp/t/ac-prof.png'});
await p.goto(U+'account');await p.waitForTimeout(200);await p.screenshot({path:'/tmp/t/ac-in.png'});
await p.click('#alogin');await p.waitForURL(/login/);await p.fill('#username','me@test.nl');await p.fill('#password','wrong');await p.click('#go');await p.waitForTimeout(300);console.log('wrong pw:',await p.evaluate(()=>document.querySelector('#msg').innerText));
await p.fill('#password','secret123');await p.click('#go');await p.waitForTimeout(800);
console.log('signed in:',await p.evaluate(()=>document.querySelector('#app').innerText.replace(/\n+/g,' | ').slice(0,200)));
console.log('local brews after sync:',await p.evaluate(()=>JSON.parse(localStorage.getItem('mygrind.v1')).brews.map(b=>b.coffee).join()),'remote now:',remote.brews.map(b=>b.coffee).join());
await p.screenshot({path:'/tmp/t/ac-signed.png'});
await p.click('#mnb');await p.click('#menu a[href="#stats"]');await p.waitForTimeout(500);await p.screenshot({path:'/tmp/t/ac-stats.png',fullPage:true});console.log('stats:',(await p.evaluate(()=>document.querySelector('#stb').innerText)).replace(/\n+/g,' | ').slice(0,300));
await p.goto(U+'my-brews');await p.waitForTimeout(200);await p.evaluate(async()=>{});
// delete a brew -> tombstone synced
await p.goto(U+'brew-r1');await p.waitForTimeout(200);await p.click('#del');await p.click('.modal [data-a="1"]');await p.waitForTimeout(3200);console.log('remote after delete:',remote.brews.map(b=>b.coffee).join(),'del:',Object.keys(remote.del||{}).join());
await p.goto(U+'suggestions');await p.waitForTimeout(200);const H=await p.evaluate(()=>document.querySelector('header').offsetHeight+document.querySelector('#app').scrollHeight);console.log('sugg H',H);
await p.click('#askb');await p.fill('#askt','Turkish coffee');await p.click('#asks');await p.waitForTimeout(300);console.log('ask:',await p.evaluate(()=>document.querySelector('#ask').innerText));await p.screenshot({path:'/tmp/t/ac-ask.png'});
await p.goto(U+'account');await p.click('#aout');await p.waitForTimeout(200);console.log('signed out:',await p.evaluate(()=>[!!localStorage.getItem('mygrind.sess'),JSON.parse(localStorage.getItem('mygrind.v1')).brews.length]));
await p.goto(new URL('../index.html',import.meta.url).href+'#access_token=at2&refresh_token=rt2&expires_in=3600&type=recovery');await p.reload();await p.waitForTimeout(600);console.log('recovery:',await p.evaluate(()=>location.hash+' '+document.querySelector('#app h2')?.innerText));
console.log('calls',log.filter(x=>!/events/.test(x)).join(' ; '));console.log('errs',errs);await b.close();
