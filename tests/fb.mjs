import { launch } from './lib/browser.mjs';
import {createRequire} from 'module';const require=createRequire(import.meta.url);
const b=await launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text())});
const U='http://localhost:8766/index.html#';let sent=null;
await c.route('https://gjpvibbsuyjriwpzpejz.supabase.co/**',async r=>{const u=new URL(r.request().url());const J=o=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o)});
 if(u.pathname==='/rest/v1/feedback'){sent=JSON.parse(r.request().postData());return r.fulfill({status:201,body:''})}
 if(u.pathname==='/auth/v1/token')return J({access_token:'at',refresh_token:'rt',expires_in:3600,user:{id:'u1',email:'a@b.nl'}});
 if(u.pathname==='/rest/v1/rpc/is_admin')return J(true);
 if(u.pathname==='/rest/v1/rpc/admin_feedback')return J([{id:1,at:'2026-12-18T10:00:00Z',name:'Sam',note:'The ratio slider confused me',page:'recipe-v60 › 1 Setup',context:{trail:[{h:'home'},{h:'suggestions'},{h:'recipe-v60'}],ua:'iPhone',w:390,h:844},has_shot:true,status:'new'}]);
 if(u.pathname==='/rest/v1/rpc/admin_feedback_shot')return J(sent?sent.shot:null);
 if(u.pathname==='/rest/v1/rpc/admin_stats')return J({devices:2,accounts:1,by_day:[],events:{},recipes:[],methods:{},grinders:{},suggestions:[]});
 if(u.pathname==='/rest/v1/user_data'&&r.request().method()==='GET')return J([]);
 return r.fulfill({status:201,body:''})});
await c.route('https://appleid.cdn-apple.com/**',r=>r.fulfill({contentType:'text/javascript',body:'window.AppleID={auth:{init(){}}}'}));// login.html loads Apple's script for Continue with Apple
await p.goto(U+'home');await p.evaluate(()=>localStorage.setItem('mygrind.v1',JSON.stringify({brews:[],gear:[],rs:{},prof:{methods:['v60'],grinders:['Wilfa Svart'],done:1,ts:1}})));
await p.goto(U+'suggestions');await p.reload();await p.waitForTimeout(400);await p.click('a[href="#recipe-v60"], a[href="#method-v60"]');await p.waitForTimeout(300);await p.goto(U+'recipe-v60');await p.waitForTimeout(400);
console.log('font:',await p.evaluate(()=>document.fonts.check('900 20px "Inter Tight"')),'fbk:',await p.isVisible('#fbk'));
await p.click('#fbk');await p.waitForSelector('.fbo',{timeout:15000});await p.waitForTimeout(300);await p.screenshot({path:'/tmp/t/fb-sheet.png'});
await p.fill('#fbt','The ratio slider confused me');await p.fill('#fbn','Sam');await p.click('#fbgo');await p.waitForTimeout(400);
console.log('sent:',sent&&{page:sent.page,note:sent.note,name:sent.name,shotKB:sent.shot?Math.round(sent.shot.length/1024):0,trail:sent.context.trail.map(t=>t.h).join('>')});
console.log('toast',await p.evaluate(()=>document.querySelector('#toast').innerText));
if(sent&&sent.shot){const buf=Buffer.from(sent.shot.split(',')[1],'base64');require('fs').writeFileSync('/tmp/t/fb-shot.jpg',buf)}
await p.goto('http://localhost:8766/login.html');console.log('form:',await p.evaluate(()=>[!!document.querySelector('form#login'),document.querySelector('#username').getAttribute('autocomplete'),document.querySelector('#password').name]));
await p.fill('#username','a@b.nl');await p.fill('#password','pw123456');await p.press('#password','Enter');await p.waitForTimeout(600);console.log('after enter:',await p.evaluate(()=>document.querySelector('#app').innerText.slice(0,120).replace(/\n+/g,' | ')));
await p.click('#mnb');await p.click('#menu a[href="#stats"]');await p.waitForTimeout(600);await p.click('[data-shot]');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/t/fb-stats.png'});
await p.goto(U+'privacy');await p.waitForTimeout(200);console.log('privacy H',await p.evaluate(()=>document.querySelector('#app').scrollHeight));
console.log('errs',errs);await b.close();
