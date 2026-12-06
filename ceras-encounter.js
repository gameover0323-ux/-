'use strict';
window.cerasEncounter=(function encounterFactory(){
 const STATE='izumi_ceras_event_v056',INTENT='izumi_ceras_visit_v061',GPS='izumi_ceras_gps_v061',URL='./ceras-event.html?v=066-day',BASE='https://rependcvbsqttqfbflxq.supabase.co',KEY='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1';
 const $=id=>document.getElementById(id),read=(store,k)=>{try{return JSON.parse(store.getItem(k)||'null')||{};}catch{return {};}};
 let client=null,account='loading',enabled=false,newRules=false,legacy=false,progress=null,challenge=null,busy=false,pending=null,resume=null,leaving=false,refreshing=false;
 let gpsOn=false,geo=null,cityUntil=0,gpsTimer=null,gpsEpoch=0,gpsMessage='位置情報は未使用です。';
 const home=()=>!document.hidden&&!$('home')?.hidden;
 const boost=()=>gpsOn&&!document.hidden&&Date.now()<cityUntil;
 const boostRate=()=>newRules?.30:enabled?.25:.01;
 const boostLabel=()=>`金沢補正：有効（${Math.round(boostRate()*100)}％）`+(newRules?'':'／新仕様はSQL更新後に有効');
 function marker(){return read(localStorage,STATE);}
 function saveMarker(m){try{localStorage.setItem(STATE,JSON.stringify(m));}catch{}}
 function render(){const m=marker(),cleared=progress?.cleared===true||challenge?.state==='cleared'||(!progress&&!challenge&&m.cleared===true);
  $('ceras-pending-link').hidden=cleared||!(challenge?['active','waiting','ready'].includes(challenge.state):!m.invite&&(m.waiting||m.until>Date.now()));
  $('ceras-summon').hidden=!(enabled&&account==='guest'&&progress?.cleared&&window.cerasBanter?.ready&&(boost()||progress.master_call));
  $('ceras-gps-status').textContent=boost()?boostLabel():gpsMessage;
  $('ceras-gps-toggle').checked=gpsOn;
  $('ceras-progress').textContent=progress?'遭遇 '+progress.total+' 回／通常 '+progress.normal+' 回／金沢 '+(progress.total-progress.normal)+' 回（猛者条件：'+(newRules?'合計10回':'通常10回・SQL更新待ち')+'＋初回達成）':enabled?'遭遇称号は匿名アカウント認証後に確認できます。':legacy?'新しい遭遇称号はSQL設定後に有効になります。':'セラスの状態を確認できません。';
 }
 const rpc=async(n,p={})=>{const r=await client.rpc(n,p);if(r.error)throw r.error;return r.data;};
 async function ready(name){try{const r=await fetch(BASE+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:'{}',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(5000):undefined});return r.ok&&(await r.json())===true;}catch{return false;}}
 async function refresh(){if(refreshing)return;refreshing=true;try{
  enabled=await ready('ceras_ready_v061');newRules=enabled&&await ready('ceras_ready_v068');legacy=!enabled&&await ready('ceras_ready_v056');
  if(!enabled&&!legacy){account='error';return;}
  if(!window.supabase){account='error';return;}
  if(!client)client=window.supabase.createClient(BASE,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'izumi-community-guest-v1'}});
  const s=await client.auth.getSession();if(s.error)throw s.error;
  if(!s.data.session){account='none';progress=null;challenge=null;return;}
  const u=await client.auth.getUser();if(u.error||u.data.user?.is_anonymous!==true||u.data.user.id!==s.data.session.user.id)throw Error('session');
  account='guest';challenge=await rpc('ceras_self_v056');progress=enabled?await rpc('ceras_progress_v061'):null;
  if(challenge?.state==='cleared')saveMarker({cleared:true});else if(['active','waiting','ready'].includes(challenge?.state))saveMarker({until:Date.parse(challenge.expires_at),waiting:challenge.state!=='active'});else saveMarker({});
 }catch{account='error';progress=null;challenge=null;}finally{refreshing=false;render();}}
 function stopGPS(){gpsEpoch++;clearTimeout(gpsTimer);gpsTimer=null;cityUntil=0;}
 async function checkGPS(){stopGPS();if(!gpsOn||document.hidden){render();return;}const epoch=gpsEpoch;gpsMessage='金沢市内か確認中…';render();
  try{if(!geo){const r=await fetch('./data/kanazawa-boundary.geojson?v=064',{credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error('boundary');geo=await r.json();}
   if(epoch!==gpsEpoch||!gpsOn||document.hidden)return;
   if(!navigator.geolocation)throw Error('GPS');
   const p=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:true,maximumAge:0,timeout:15000}));
   if(epoch!==gpsEpoch||!gpsOn||document.hidden)return;
   const age=Date.now()-p.timestamp,ok=age>=-5000&&age<window.cerasGeo.MAX_AGE&&window.cerasGeo.contains(geo,p.coords.longitude,p.coords.latitude,p.coords.accuracy);
   cityUntil=ok?Math.min(Date.now()+window.cerasGeo.MAX_AGE,p.timestamp+window.cerasGeo.MAX_AGE):0;
   gpsMessage=ok?boostLabel():p.coords.accuracy>window.cerasGeo.MAX_ACCURACY?'位置精度が不足しています。通常抽選です。':'金沢市内と確実に判定できません。通常抽選です。';
  }catch{if(epoch!==gpsEpoch)return;gpsMessage='位置情報を確認できません。通常抽選です。';}
  if(epoch!==gpsEpoch||!gpsOn||document.hidden)return;render();gpsTimer=setTimeout(checkGPS,45000);
 }
 function setGPS(on){gpsOn=on;try{sessionStorage.setItem(GPS,on?'1':'0');}catch{}stopGPS();gpsMessage=on?'位置情報を確認します。':'位置情報は未使用です。';render();if(on)void checkGPS();}
 function eligible(c,kind,watching){return (enabled||legacy)&&account!=='loading'&&account!=='error'&&kind==='talk'&&!c.night&&!c.sleeping&&!watching&&home()&&!document.querySelector('dialog[open]');}
 function invite(intent,done){if(!home()||document.querySelector('dialog[open]')){done();return false;}const d=$('ceras-invite');if(!d?.showModal){done();return false;}pending=intent;resume=done;try{d.showModal();return true;}catch{pending=null;resume=null;done();return false;}}
 function maybeInvite(c,kind,watching,done,r=Math.random){
  if(!eligible(c,kind,watching))return false;
  if(busy)return true;
  const m=marker();
  if(legacy){if(m.waiting||m.until>Date.now()||m.cleared&&!window.cerasBanter?.ready||r()>=.01)return false;return invite({type:'legacy'},done);}
  if(account==='none'){if(m.cleared||m.waiting||m.until>Date.now()||r()>=(boost()?boostRate():.01))return false;return invite({type:'first',boost:boost()},done);}
  if(account!=='guest'||progress?.cleared&&!window.cerasBanter?.ready)return false;
  busy=true;const boosted=boost();
  void rpc('ceras_roll_v061',{p_boost:boosted}).then(x=>{busy=false;if(x?.hit&&typeof x.ticket==='string')invite({type:'ticket',ticket:x.ticket,boost:boosted},done);else done();}).catch(()=>{busy=false;done();});
  return true;
 }
 function openEvent(intent){try{
  if(intent.type==='legacy'){saveMarker({...marker(),until:Date.now()+600000,invite:true});}
  else sessionStorage.setItem(INTENT,JSON.stringify({...intent,expires:Date.now()+(intent.type==='summon'?60000:600000)}));
  leaving=true;location.href=URL+'&invite=1';
 }catch{$('ceras-gps-status').textContent='イベント情報を保存できません。';}}
 function init(){const d=$('ceras-invite');if(!d)return;
  $('ceras-yes').onclick=()=>{if(pending)openEvent(pending);};
  $('ceras-no').onclick=()=>d.close();
  d.addEventListener('close',()=>{const cb=resume;resume=null;pending=null;if(!leaving){if(cb)cb();else window.edelMind?.navigate();}});
  $('ceras-summon').onclick=()=>{if(!enabled||account!=='guest'||!progress?.cleared)return;const mode=progress.master_call?'master':boost()?'kanazawa':null;if(mode)openEvent({type:'summon',mode});};
  $('ceras-gps-toggle').onchange=e=>setGPS(e.target.checked);
  $('ceras-refresh').onclick=()=>{void refresh();if(gpsOn)void checkGPS();};
  try{gpsOn=sessionStorage.getItem(GPS)==='1';}catch{}
  render();void refresh();if(gpsOn)void checkGPS();
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stopGPS();render();}else{leaving=false;void refresh();if(gpsOn)void checkGPS();}});
  window.addEventListener('pageshow',e=>{if(e.persisted){leaving=false;busy=false;void refresh();if(gpsOn)void checkGPS();}});
  window.addEventListener('pagehide',stopGPS);
 }
 document.addEventListener('DOMContentLoaded',init);
 return {maybeInvite};
})();
