// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// Log in and Create account: checks the login with Supabase, stores the session where the app reads it, then really leaves the page.
(function(){
  const SB={url:'https://gjpvibbsuyjriwpzpejz.supabase.co',key:'sb_publishable_xoek-GZvshDhY0LWvHAmbg_xA9l4nCH'};// the same public key as in index.html
  const $=id=>document.getElementById(id),form=document.forms[0],up=form.id==='signup',user=$('username'),pass=$('password'),eye=$('pweye'),go=$('go'),msg=t=>{$('msg').textContent=t};
  const loggedIn=()=>{try{return !!localStorage.getItem('mygrind.sess')}catch(e){return false}};
  // already logged in (also after going back to this page): on to the account
  const skip=()=>{if(loggedIn())location.replace('./#account')};skip();addEventListener('pageshow',e=>{if(e.persisted)skip()});

  const show=on=>{pass.type=on?'text':'password';eye.setAttribute('aria-pressed',on);eye.setAttribute('aria-label',on?'Hide password':'Show password')};
  eye.onpointerdown=e=>e.preventDefault();// keeps the keyboard open
  eye.onclick=()=>show(pass.type==='password');

  const nice=m=>/invalid login/i.test(m)?'Email or password is wrong.':/already registered|already exists/i.test(m)?'That email already has an account. Log in instead.':/not confirmed/i.test(m)?'Confirm your email first. Check your inbox.':/password/i.test(m)&&/(6|8|short|weak)/i.test(m)?'Choose a longer password (8 characters or more).':/fetch|network|load failed/i.test(m)?'No connection. Try again when you are online.':m;
  async function post(path,body){
    const r=await fetch(SB.url+path,{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify(body)}),j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(j.error_description||j.msg||j.message||'Something went wrong. Try again.');return j}
  const keep=j=>localStorage.setItem('mygrind.sess',JSON.stringify({access_token:j.access_token,refresh_token:j.refresh_token,expires_at:j.expires_at||Math.floor(Date.now()/1000)+(+j.expires_in||3600),email:j.user?.email||'',uid:j.user?.id||''}));
  // The app reads this once and says what happened
  const after=x=>{try{sessionStorage.setItem('ss.after',JSON.stringify(x))}catch(e){}};
  // A real form submit with both boxes still filled in, so the phone saves the whole login. What was typed is taken out of the request first,
  // so nothing ends up in the address; a browser that cannot do that just gets a normal page change.
  function leave(){
    if(!('onformdata' in window)){location.assign('./#account');return}
    form.addEventListener('formdata',e=>{[...e.formData.keys()].forEach(k=>e.formData.delete(k))});
    form.method='get';form.submit()}

  form.addEventListener('submit',async e=>{e.preventDefault();if(go.disabled)return;show(false);msg('');
    const email=user.value.trim(),password=pass.value;
    if(!/^\S+@\S+\.\S+$/.test(email)){msg('Fill in your email address.');user.focus();return}
    if(up&&password.length<8){msg('Choose a longer password (8 characters or more).');pass.focus();return}
    go.disabled=true;
    try{
      if(up){const j=await post('/auth/v1/signup?redirect_to='+encodeURIComponent(new URL('./',location.href).href),{email,password});
        if(j.access_token){keep(j);after({t:'new'})}else after({t:'confirm',email})}
      else{keep(await post('/auth/v1/token?grant_type=password',{email,password}));after({t:'in'})}
      leave();setTimeout(()=>{go.disabled=false},4000)
    }catch(x){msg(nice(x.message||String(x)));go.disabled=false}});

  /* ---------- Continue with Apple, Continue with Google (Erwin, 2 Jan 2027) ----------
     Apple or Google gives a signed note (id token) with the email address, Supabase checks it and answers with the same session as a password login.
     The same email address is the same account. These ids are public. Empty = that button is not shown. They must also be in Supabase (Authentication > Sign In / Providers).
     Nothing here needs a secret or a key that runs out. */
  const ID={apple:'app.cupgrade.web',google:'971684598979-n0gbb4j40d0laeagdsec2stq9fgrsbhj.apps.googleusercontent.com',appleApp:true,googleApp:'971684598979-pg2merd5mfod5pusk2d7se82ionpnq8o.apps.googleusercontent.com'};// website: Apple Services ID, Google web client. iPhone app: Apple on or off, Google iOS client
  const APP=window.CUPSIGN,native=!!window.CUPAPP,HERE=new URL('login.html',location.href).href,KEY='ss.social',soc=$('soc'),bA=$('apple'),bG=$('google');
  const rnd=()=>[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(16).padStart(2,'0')).join('');
  // Apple and Google get the scrambled number, Supabase the real one: a stolen note can't be used by somebody else. In the iPhone app SignIn.swift scrambles it
  const scram=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('');
  const busy=on=>{go.disabled=bA.disabled=bG.disabled=on};
  const oops=x=>{const m=String(x&&(x.error||x.message)||x);busy(false);msg(/cancel|closed|access_denied|new_signin/i.test(m)?'':nice(m))};
  async function enter(provider,id_token,nonce){
    const j=await post('/auth/v1/token?grant_type=id_token',{provider,id_token,nonce});keep(j);
    after({t:Date.now()-Date.parse(j.user?.created_at||0)<12e4?'new':'in'});location.replace('./#account')}

  // back from Google: the note is in the part of the address that is never sent to a server
  const back=/^#.*(id_token|error)=/.test(location.hash)&&new URLSearchParams(location.hash.slice(1));
  if(back){let w={};try{w=JSON.parse(localStorage.getItem(KEY)||'{}');localStorage.removeItem(KEY)}catch(e){}
    history.replaceState(null,'',location.pathname);
    if(back.get('error'))oops(back.get('error'));
    else if(!w.state||w.state!==back.get('state'))msg('That took too long. Try again.');
    else{busy(true);enter('google',back.get('id_token'),w.nonce).catch(oops)}}

  if(native?APP&&ID.appleApp:ID.apple){soc.hidden=bA.hidden=$('applehint').hidden=false;
    if(native)bA.onclick=async()=>{busy(true);msg('');try{const n=rnd(),r=await APP.apple({nonce:n});await enter('apple',r.token,n)}catch(x){oops(x)}};
    else{// Apple's own script has to be ready before the tap, otherwise the browser blocks its window
      const n=rnd();let ready=null;const load=()=>new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('network'))};document.head.append(s)})
        .then(async()=>{AppleID.auth.init({clientId:ID.apple,scope:'email',redirectURI:HERE,usePopup:true,nonce:await scram(n)});ready=true});
      load().catch(()=>{});
      bA.onclick=()=>{msg('');busy(true);if(!ready){load().then(()=>{busy(false);msg('Tap once more.')}).catch(oops);return}
        AppleID.auth.signIn().then(r=>enter('apple',r.authorization.id_token,n)).catch(oops)}}}
  if(native?APP&&ID.googleApp:ID.google){soc.hidden=bG.hidden=false;
    bG.onclick=async()=>{busy(true);msg('');try{const nonce=rnd(),state=rnd();
      if(native){const r=await APP.google({client:ID.googleApp,nonce,state});await enter('google',r.token,nonce);return}
      localStorage.setItem(KEY,JSON.stringify({nonce,state}));
      location.assign('https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:ID.google,redirect_uri:HERE,response_type:'id_token',scope:'openid email',nonce:await scram(nonce),state,prompt:'select_account'}))}catch(x){oops(x)}}}
  addEventListener('pageshow',e=>{if(e.persisted)busy(false)});// back from Google without choosing
})();
