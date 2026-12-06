'use strict';
(() => {
 const $=id=>document.getElementById(id),catalog=window.gameTitleCatalog,engine=window.gameTitles;
 const defaults=['default_1','default_2','default_3'];
 const base='https://rependcvbsqttqfbflxq.supabase.co',key='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1';
 let client=null,busy=false,initialized=false,touched=false,last=0;
 const picker=window.gameTitlePicker.create($('slots'),$('book'),$('preview'),()=>{touched=true;});
 const onlineIds=Object.values(catalog).filter(t=>t.source!=='default'&&!engine.localSources.has(t.source)).map(t=>t.id);
 const photoIds=Object.values(catalog).filter(t=>['photo','photo_all'].includes(t.source)).map(t=>t.id);
 const note=s=>$('status').textContent=s;
 async function local(){
  let visits=[],recordOK=true,photoOK=true,photos=[];
  try{const s=JSON.parse(localStorage.getItem('izumi_yoshinoya_v002')||'{}');if(Array.isArray(s.visits))visits=s.visits;}catch{recordOK=false;}
  try{photos=await window.privatePhotos.list();}catch{photoOK=false;}
  let extraPoints=0,extraOK=true;try{extraPoints=window.extraMeals.total(await window.extraMeals.list());}catch{extraOK=false;}const r=engine.evaluate(visits,photos,extraPoints);
  const uncertainFriends=(!photoOK||!recordOK||!extraOK)?Object.values(catalog).filter(t=>t.source==='friendship'&&!r.owned.includes(t.id)).map(t=>t.id):[];
  return {...r,unknown:[...uncertainFriends,...(!photoOK?photoIds:[]),...(!recordOK?Object.values(catalog).filter(t=>['order_count','order_all'].includes(t.source)).map(t=>t.id):[])],ok:recordOK&&photoOK&&extraOK};
 }
 async function online(){
  if(!client){if(!window.supabase)throw Error('SDK unavailable');client=window.supabase.createClient(base,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'izumi-community-guest-v1'}});}
  const r=await client.auth.getSession();if(r.error)throw r.error;
  if(!r.data.session)return {owned:[],profile:null,connected:false};
  const u=await client.auth.getUser();if(u.error||u.data.user?.is_anonymous!==true||u.data.user.id!==r.data.session.user.id)throw Error('invalid session');
  const result=await client.rpc('title_self_v035');if(result.error)throw result.error;
  const s=result.data;if(!s||!Array.isArray(s.titles))throw Error('invalid title response');
  return {owned:s.titles,profile:s.draft||s.approved||null,connected:true};
 }
 async function refresh(){
  if(busy)return;busy=true;$('refresh-titles').disabled=true;
  note('端末・オンラインの獲得状況を確認中…');
  try{
   const l=await local();
   const before=picker.get();
   if(!initialized)picker.set(l.owned,l.progress,defaults,[...l.unknown,...onlineIds]);
   let o=null;
   try{o=await online();}catch{}
   const owned=[...new Set([...l.owned,...(o?.owned||[])])];
   const initial=touched?picker.get():initialized?before:o?.profile?window.gamePlayerCard.slots(o.profile):defaults;
   picker.set(owned,l.progress,initial,[...l.unknown,...(!o||!o.connected?onlineIds:[])]);
   initialized=true;last=Date.now();
   const status=o?.connected?'オンライン称号を反映しました。':o?'オンライン未登録：端末称号のみ表示中。':'オンライン称号を確認できません。通信・認証を確認し、更新してください。';
   note((l.ok?'端末称号を反映しました。':'一部の端末記録を読み込めませんでした。')+' '+status+' ここは試着用です。');
  }catch{note('獲得状況を読み込めませんでした。更新してください。');}
  finally{busy=false;$('refresh-titles').disabled=false;}
 }
 $('refresh-titles').onclick=refresh;
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>5000)refresh();});
 refresh();
})();