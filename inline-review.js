'use strict';
// Optional submission from a local-save screen. Never sends unless explicitly opted in.
// Existing anonymous account, moderation RPCs and storage policies remain authoritative.
window.inlineReview=(()=>{
 const base='https://rependcvbsqttqfbflxq.supabase.co',key='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1';
 let client;
 const rpc=async(c,n,p={})=>{const x=await c.rpc(n,p);if(x.error)throw x.error;return x.data;};
 async function auth(){
  if(!window.supabase?.createClient)throw Error('公開機能に接続できません。');
  client ||= window.supabase.createClient(base,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'izumi-community-guest-v1'}});
  const s=await client.auth.getSession();if(s.error)throw s.error;
  if(!s.data.session)throw Error('匿名アカウントの登録が必要です。');
  const u=await client.auth.getUser();
  if(u.error||u.data.user?.is_anonymous!==true||u.data.user.id!==s.data.session.user.id)throw Error('匿名認証を確認できません。');
  return {c:client,uid:u.data.user.id};
 }
 function read(id){
  const root=document.getElementById(id),check=root?.querySelector('[data-review-check]');
  if(!check?.checked)return null;
  return {name:root.querySelector('[data-review-name]').value.trim(),caption:root.querySelector('[data-review-caption]')?.value||''};
 }
 function reset(id){const root=document.getElementById(id);if(!root)return;root.querySelector('[data-review-check]').checked=false;root.querySelector('[data-review-fields]').hidden=true;for(const el of root.querySelectorAll('input[type=text],textarea'))el.value='';}
 function bind(id){const root=document.getElementById(id);if(!root)return;const check=root.querySelector('[data-review-check]');check.addEventListener('change',()=>{root.querySelector('[data-review-fields]').hidden=!check.checked;});}
 async function extra(record,blob,options){
  if(!options||!blob)throw Error('公開申請には写真が必要です。');
  const {c}=await auth();
  if(await rpc(c,'extra_meal_ready_v070')!==true)throw Error('公開受付は準備中です。');
  const old=await rpc(c,'extra_meal_mine_v070',{p_local_id:record.id});
  if(old)return {existing:true};
  const bytes=new Uint8Array(await blob.arrayBuffer());let raw='';for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
  const data={mode:record.mode,store:record.store,category:record.category,name:record.name,price:record.price,location:record.location,ingredients:record.ingredients,recipe:record.recipe,review:record.review,displayName:options.name};
  try{await rpc(c,'extra_meal_post_v070',{p_local_id:record.id,p_data:data,p_image:btoa(raw),p_consent:true});
   const mine=await rpc(c,'extra_meal_mine_v070',{p_local_id:record.id});if(!mine)throw Error('unconfirmed');
  }catch{throw Error('審査受付を確認できません。履歴から投稿状況を確認してください。');}
  return {existing:false};
 }
 async function publicImage(blob){
  if(blob.type!=='image/jpeg'||!blob.size||blob.size>1048576)throw Error('公開用写真の形式・サイズを確認してください。');
  const u=URL.createObjectURL(blob);
  try{
   const img=new Image();img.src=u;await img.decode();
   const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h||w*h>80000000)throw Error('画像寸法を確認してください。');
   const canvas=document.createElement('canvas'),ratio=Math.min(1,1200/Math.max(w,h));
   canvas.width=Math.max(1,Math.round(w*ratio));canvas.height=Math.max(1,Math.round(h*ratio));
   const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   let b;for(const q of [.85,.7,.55,.4]){b=await new Promise(r=>canvas.toBlob(r,'image/jpeg',q));if(b&&b.size<=200*1024)break;}
   if(!b||b.size>1048576||b.type!=='image/jpeg')throw Error('公開用画像を圧縮できません。');return b;
  }finally{URL.revokeObjectURL(u);}
 }
 async function photo(kind,menuId,blob,options){
  if(!options||!blob)throw Error('公開申請には写真が必要です。');
  const {c,uid}=await auth(),meal=kind==='meal';
  if(!meal&&kind!=='mochi')throw Error('投稿先を確認できません。');
  if(meal&&!menuId)throw Error('商品が未選択です。');
  const gate=meal?'menu_photo_guest_enabled':'mochi_photo_guest_enabled',ready=meal?'community_photo_beta_ready':'mochi_photo_beta_ready';
  if(await rpc(c,gate)!==true||await rpc(c,ready)!==true)throw Error('現在、公開投稿は受付停止中です。');
  if(blob.type!=='image/jpeg'||!blob.size||blob.size>1048576)throw Error('公開用写真の形式・サイズを確認してください。');
  const image=await publicImage(blob);
  const name=options.name||'名無し',caption=options.caption;
  if(Array.from(name).length>30||Array.from(caption).length>300)throw Error('ペンネーム・説明文が長すぎます。');
  const params={p_display_name:name,p_caption:caption,p_rules_version:meal?'2026-12-02-v1':'2026-12-02-mochi-v1'};
  if(meal)params.p_menu_id=menuId;
  try{
   const r=await rpc(c,meal?'reserve_menu_photo_guest_v029':'reserve_mochi_photo_guest',params);
   const id=r?.photo_id,path=r?.storage_path;
   if(typeof id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)||path!==uid+'/'+id+'.jpg')throw Error('reservation');
   const u=await c.storage.from('menu-photos-pending').upload(path,image,{contentType:'image/jpeg',upsert:false,cacheControl:'0'});if(u.error)throw u.error;
   if(await rpc(c,meal?'finish_menu_photo_guest':'finish_mochi_photo_guest',{p_id:id})!==true)throw Error('confirmation');
   void c.rpc('mochi_reward_self_v055').then(()=>{},()=>{});
  }catch{throw Error('審査受付を確認できません。二重投稿を避けるため再送前に管理者へご確認ください。');}
 }
 return {bind,read,reset,extra,photo};
})();
