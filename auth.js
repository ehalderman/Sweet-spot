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
})();
