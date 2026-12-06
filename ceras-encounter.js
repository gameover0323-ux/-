'use strict';
window.cerasEncounter=(function encounterFactory(){
 const KEY='izumi_ceras_event_v056',url='./ceras-event.html?v=061-banter',base='https://rependcvbsqttqfbflxq.supabase.co',key='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1';
 let enabled=false;
 function marker(){try{return JSON.parse(localStorage.getItem(KEY)||'null')||{};}catch{return {};}}
 function eligible(c,kind,watching,m,now,r){return enabled&&kind==='talk'&&!c.night&&!c.sleeping&&!watching&&(!m.cleared||window.cerasBanter?.ready)&&!m.waiting&&!(m.until>now)&&r()<.01;}
 function maybeInvite(c,kind,watching,r=Math.random){
  if(!eligible(c,kind,watching,marker(),Date.now(),r)||document.querySelector('dialog[open]'))return false;
  const d=document.getElementById('ceras-invite');if(!d||!d.showModal)return false;
  d.showModal();return true;
 }
 function init(){
  const d=document.getElementById('ceras-invite');if(!d)return;
  document.getElementById('ceras-yes').onclick=()=>{try{localStorage.setItem(KEY,JSON.stringify({...marker(),until:Date.now()+600000,invite:true}));}catch{}location.href=url+'&invite=1';};
  document.getElementById('ceras-no').onclick=()=>d.close();
  d.addEventListener('close',()=>window.edelMind?.navigate());
  const signal=typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(7000):undefined;
  fetch(base+'/rest/v1/rpc/ceras_ready_v056',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:'{}',signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'}).then(async r=>{enabled=r.ok&&(await r.json())===true;}).catch(()=>{enabled=false;});
 }
 document.addEventListener('DOMContentLoaded',init);
 return {maybeInvite};
})();
