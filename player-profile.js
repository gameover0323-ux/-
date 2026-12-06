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
 async function load(){
  const state=await rpc('title_self_v035'),p=state.draft||state.approved||{};
  const rewards=await window.gameMochiRewards.read(client);owned=new Set(rewards.owned);for(const radio of document.querySelectorAll('input[name=mochi]')){radio.disabled=!owned.has(radio.value);radio.parentElement.classList.toggle('mochi-locked',radio.disabled);}
  $('mochi-reward-status').textContent=rewards.ready?'解放済み素材を選べます。':'報酬もちの確認は準備中、または通信に失敗しました。';
  let local='';try{local=localStorage.getItem('izumi_yoshinoya_username_v1')||'';}catch{}
  $('name').value=p.name||local;$('bio').value=p.bio||'';
  const id=Object.hasOwn(card.mochi,p.mochi)&&owned.has(p.mochi)?p.mochi:'izumi_smile';for(const r of document.querySelectorAll('input[name=mochi]'))r.checked=r.value===id;
  let localTitles={owned:[],progress:{}};try{localTitles=await window.gameTitles.read();}catch{note('個人写真の読み込みに失敗しました。端末称号を確認してください。');}
  picker.set([...new Set([...(state.titles||[]),...localTitles.owned])],localTitles.progress,card.slots(p));
  $('state').textContent=({new:'未設定',pending:'審査待ち（以前の承認済みプロフィールがあれば引き続き公開）',approved:'承認済み',rejected:'変更申請が見送られました',hidden:'非公開'}[state.state]||'未設定')+(state.approved?' ／ 公開中のプロフィールあり':'');
  loaded=true;$('profile-form').hidden=false;preview();controls();
 }
 $('retry').onclick=reset;
 $('connect').onclick=async()=>{if(busy||!client||(!session&&!token))return;busy=true;controls();try{
  if(!session){const t=token;token='';const r=await client.auth.signInAnonymously({options:{captchaToken:t}});if(r.error||!r.data.session||r.data.user?.is_anonymous!==true)throw r.error||Error('認証失敗');session=r.data.session;}
  await load();note('設定を読み込みました。');
 }catch(e){note('設定を開けません。SQL設定・認証・通信を確認してください。');if(!session)reset();}finally{busy=false;controls();}};
 $('profile-form').onsubmit=async e=>{e.preventDefault();if(busy||!loaded||!$('consent').checked)return;const p=draft();if(!owned.has(p.mochi)||!p.name||Array.from(p.name).length>20||Array.from(p.bio).length>200)return;busy=true;controls();try{await rpc('player_save_v035',{p_name:p.name,p_bio:p.bio,p_mochi:p.mochi,p_titles:p.titles});await load();$('consent').checked=false;note('審査申請を受け付けました。');}catch(e){note(String(e?.message||'').includes('Title locked')?'称号を保存できません。友好度称号のサーバー設定または獲得状況を確認してください。':'保存できませんでした。少し間隔を空けて再試行してください。');}finally{busy=false;controls();}};
 $('hide').onclick=async()=>{if(busy||!loaded||!confirm('公開プロフィールと審査待ちの変更を取り下げますか？'))return;busy=true;controls();try{await rpc('player_hide_v033');await load();note('公開プロフィールを取り下げました。');}catch{note('取り下げに失敗しました。');}finally{busy=false;controls();}};
 async function init(){try{
  client=window.supabase.createClient(base,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'izumi-community-guest-v1'}});
  const r=await client.auth.getSession();if(r.error)throw r.error;
  if(r.data.session){const u=await client.auth.getUser();if(u.error||u.data.user?.is_anonymous!==true||u.data.user.id!==r.data.session.user.id)throw Error('invalid session');session=r.data.session;await load();note('設定を読み込みました。');}
  else{widget=window.turnstile.render('#captcha',{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',language:'ja',size:'flexible',callback:t=>{token=t;controls();},'expired-callback':()=>{token='';controls();},'error-callback':()=>{token='';controls();note('BOT対策認証に失敗しました。');},'timeout-callback':()=>{token='';controls();}});note('認証を済ませ、設定を始めてください。');}
 }catch{note('プロフィール機能は準備中、または認証・通信に失敗しました。');}finally{controls();}}
 controls();init();
})();