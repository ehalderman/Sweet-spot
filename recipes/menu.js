// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
// The ☰ menu on the recipe, grinder and machine pages, so people can go on in the app (Erwin, 26 Dec 2026). Same items and order as MENU in index.html; tests/r27.mjs compares them.
(function(){
const b=document.getElementById('mnb');let m=null,inn=false;try{inn=!!localStorage.getItem('mygrind.sess')}catch(e){}
const L=[['/#home','Home'],['/#log','Log a brew'],['/#suggestions','Recipe suggestions'],['/#my-brews','My Brews'],0,['/#school','Brew school'],['/#coffees','Find coffee'],['/#profile','My equipment'],['/#account',inn?'My account':'Log in / Sign up'],['/?feedback#home','Send feedback'],['/#settings','Settings'],['/#share','Share Cupgrade']];
const CH='<svg viewBox="0 0 28 44" width="11" height="18" aria-hidden="true"><path d="M4 5l17 17L4 39" fill="none" stroke="#cf5a12" stroke-width="9"/></svg>';
function close(){if(!m)return;m.remove();m=null;b.setAttribute('aria-expanded','false');document.body.classList.remove('mnon');b.focus()}
b.onclick=function(){if(m)return close();
  m=document.createElement('div');m.id='menu';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Menu');
  m.innerHTML='<nav><div class="mh"><b>Menu</b><button type="button" aria-label="Close menu"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/></svg></button></div><ul>'+L.map(x=>x?'<li><a href="'+x[0]+'"><span>'+x[1]+'</span>'+CH+'</a></li>':'<li class="gap" aria-hidden="true"></li>').join('')+'</ul></nav>';
  m.onclick=e=>{if(e.target===m||e.target.closest('.mh button'))close()};
  document.body.appendChild(m);document.body.classList.add('mnon');b.setAttribute('aria-expanded','true');m.querySelector('.mh button').focus()};
addEventListener('keydown',e=>{if(e.key==='Escape')close()});
/* back from the app: the browser can show the page as it was, with the menu open */addEventListener('pageshow',e=>{if(e.persisted)close()});
})();
