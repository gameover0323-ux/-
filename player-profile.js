'use strict';
(() => {
 const $=id=>document.getElementById(id), card=window.gamePlayerCard;
 const base='https://rependcvbsqttqfbflxq.supabase.co',key='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1';
 let client,session=null,widget=null,token='',busy=false,loaded=false,owned=new Set(['izumi_smile','izumi_sleepy']);
 const note=s=>$('status').textContent=s;
 const rpc=async(n,p={})=>{const r=await client.rpc(n,p);if(r.error)throw r.error;return r.data;};
 function controls(){$('connect').disabled=busy||!client||(!session&&!token)||loaded;$('retry').disabled=busy||!!session||widget===null;$('save').disabled=busy||!loaded;$('hide').disabled=busy||!loaded;}
 function reset(){token='';if(widget!==null)window.turnstile.reset(widget);controls();}
 for(const [id,m] of Object.entries(card.mochi)){const label=document.createElement('label');label.className='player-choice';const radio=document.createElement('input');radio.type='radio';radio.name='mochi';radio.value=id;radio.checked=id==='izumi_smile';radio.disabled=!owned.has(id);label.append(card.image(id),document.createTextNode(m.name),radio);if(m.unlock){const tip=document.createElement('small');tip.textContent=m.unlock;label.append(tip);}$('choices').append(label);}
 const picker=window.gameTitlePicker.create($('title-slots'),$('title-book'),$('title-preview'),()=>preview());
 const selected=()=>document.querySelector('input[name=mochi]:checked')?.value||'izumi_smile';
 const draft=()=>({name:$('name').value.trim(),bio:$('bio').value,mochi:selected(),titles:picker.get()});
 function preview(){card.mount($('preview'),draft(),'ペンネーム');}
 $('profile-form').addEventListener('input',preview);$('profile-form').addEventListener('change',preview);
 const X=window.Christmas26;
 let expiry;
 function monitorExpiry(){
  clearTimeout(expiry);
  const editor=$('x26-editor');
  if(!editor.querySelector('canvas[data-key=stage]'))return;
  expiry=setTimeout(async()=>{
   try{
    const event=await X.rpc(client,'self');
    if(!event.day){
     editor.textContent='2026クリスマスもちの編集は終了しました。保存済みのアイコンは引き続き選べます。';
     return;
    }
   }catch{}
   monitorExpiry();
  },60000);
 }
 function putIcon(code,select){
  const old=$('x26-choice');
  if(old){owned.delete(old.querySelector('input').value);old.remove();}
  if(!X.parse(code))return;
  const label=document.createElement('label'),radio=document.createElement('input');
  label.className='player-choice';label.id='x26-choice';
  radio.type='radio';radio.name='mochi';radio.value=code;
  label.append(card.image(code),document.createTextNode(X.name),radio);
  $('choices').prepend(label);owned.add(code);
  if(select){radio.checked=true;preview();}
 }
 async function load(){
  const state=await rpc('title_self_v035'),p=state.draft||state.approved||{};
  const rewards=await window.gameMochiRewards.read(client);owned=new Set(rewards.owned);for(const radio of document.querySelectorAll('input[name=mochi]')){radio.disabled=!owned.has(radio.value);radio.parentElement.classList.toggle('mochi-locked',radio.disabled);}
  $('mochi-reward-status').textContent=rewards.ready?'解放済み素材を選べます。':'報酬もちの確認は準備中、または通信に失敗しました。';
  const editor=$('x26-editor');editor.hidden=true;editor.replaceChildren();
  let event;
  try{event=await X.rpc(client,'self');X.remember(session.user.id,event);}catch{}
  if(!event){
   try{const cached=JSON.parse(localStorage.getItem('edel_xmas26_'+session.user.id));if(X.parse(cached?.icon))event={icon:cached.icon,cached:true};}catch{}
  }
  putIcon(event?.icon,false);
  if(event?.received && event.day){
   editor.hidden=false;
   window.christmasEditor(editor,{owned,value:event.icon,selectIcon:code=>putIcon(code,true),
    save:async code=>{const result=await X.rpc(client,'save',{p_icon:code});X.remember(session.user.id,result);return result;}});
  }else if(event?.icon){
   editor.hidden=false;editor.textContent=event.cached?'通信の確認ができないため端末の保存版を表示中です。再読み込みしてください。':'🎄 編集期間は終了しました。保存した2026クリスマスもちを選べます。';
  }else if(!event && X.parse(p.mochi)){
   putIcon(p.mochi,false);
  }
  let local='';try{local=localStorage.getItem('izumi_yoshinoya_username_v1')||'';}catch{}
  $('name').value=p.name||local;$('bio').value=p.bio||'';
  const id=X.parse(p.mochi)&&event?.icon?event.icon:owned.has(p.mochi)?p.mochi:'izumi_smile';for(const r of document.querySelectorAll('input[name=mochi]'))r.checked=r.value===id;
  let localTitles={owned:[],progress:{}};try{localTitles=await window.gameTitles.read();}catch{note('個人写真の読み込みに失敗しました。端末称号を確認してください。');}
  picker.set([...new Set([...(state.titles||[]),...localTitles.owned])],localTitles.progress,card.slots(p));
  $('state').textContent=({new:'未設定',pending:'審査待ち（以前の承認済みプロフィールがあれば引き続き公開）',approved:'承認済み',rejected:'変更申請が見送られました',hidden:'非公開'}[state.state]||'未設定')+(state.approved?' ／ 公開中のプロフィールあり':'');
  loaded=true;$('profile-form').hidden=false;preview();controls();
  monitorExpiry();
  if(location.hash==='#x26-editor'&&!editor.hidden)editor.scrollIntoView({block:'start'});
 }
 $('retry').onclick=reset;
 $('connect').onclick=async()=>{if(busy||!client||(!session&&!token))return;busy=true;controls();try{
  if(!session){const t=token;token='';const r=await client.auth.signInAnonymously({options:{captchaToken:t}});if(r.error||!r.data.session||r.data.user?.is_anonymous!==true)throw r.error||Error('認証失敗');session=r.data.session;}
  await load();note('設定を読み込みました。');
 }catch(e){note('設定を開けません。SQL設定・認証・通信を確認してください。');if(!session)reset();}finally{busy=false;controls();}};
 $('profile-form').onsubmit=async e=>{e.preventDefault();if(busy||!loaded||!$('consent').checked)return;const p=draft();if(!owned.has(p.mochi)||!p.name||Array.from(p.name).length>20||Array.from(p.bio).length>200)return;busy=true;controls();try{await rpc(X.parse(p.mochi)?'xmas26_profile':'player_save_v035',{p_name:p.name,p_bio:p.bio,p_mochi:p.mochi,p_titles:p.titles});await load();$('consent').checked=false;note('審査申請を受け付けました。');}catch(e){note(String(e?.message||'').includes('Title locked')?'称号を保存できません。友好度称号のサーバー設定または獲得状況を確認してください。':'保存できませんでした。少し間隔を空けて再試行してください。');}finally{busy=false;controls();}};
 $('hide').onclick=async()=>{if(busy||!loaded||!confirm('公開プロフィールと審査待ちの変更を取り下げますか？'))return;busy=true;controls();try{await rpc('player_hide_v033');await load();note('公開プロフィールを取り下げました。');}catch{note('取り下げに失敗しました。');}finally{busy=false;controls();}};
 async function init(){try{
  client=window.supabase.createClient(base,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'izumi-community-guest-v1'}});
  const r=await client.auth.getSession();if(r.error)throw r.error;
  if(r.data.session){const u=await client.auth.getUser();if(u.error||u.data.user?.is_anonymous!==true||u.data.user.id!==r.data.session.user.id)throw Error('invalid session');session=r.data.session;await load();note('設定を読み込みました。');}
  else{widget=window.turnstile.render('#captcha',{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',language:'ja',size:'flexible',callback:t=>{token=t;controls();},'expired-callback':()=>{token='';controls();},'error-callback':()=>{token='';controls();note('BOT対策認証に失敗しました。');},'timeout-callback':()=>{token='';controls();}});note('認証を済ませ、設定を始めてください。');}
 }catch{note('プロフィール機能は準備中、または認証・通信に失敗しました。');}finally{controls();}}
 controls();init();
})();