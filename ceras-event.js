'use strict';
(function eventApp(){
 const $=id=>document.getElementById(id),data=window.cerasFirstEvent,KEY='izumi_ceras_event_v056';
 let client,session=null,widget=null,token='',busy=false,state=null,scene=null,step=0,invited=false,pending=null;
 const INTENT='izumi_ceras_visit_v061';
 try{const x=JSON.parse(sessionStorage.getItem(INTENT)||'null');if(x&&x.expires>Date.now()&&['ticket','first','summon'].includes(x.type)&&new URLSearchParams(location.search).get('invite')==='1')pending=x;}catch{}
 let banter=null,banterTimer=null;
 const clearBanterTimer=()=>{clearTimeout(banterTimer);banterTimer=null;};
 try{const m=JSON.parse(localStorage.getItem(KEY)||'null');if(m?.invite&&m.until>Date.now())invited=true;}catch{}
 const status=s=>$('event-status').textContent=s;
 function marker(m){try{localStorage.setItem(KEY,JSON.stringify(m));}catch{}}
 const rpc=async(n,p={})=>{const r=await client.rpc(n,p);if(r.error)throw r.error;return r.data;};
 function buttons(){$('event-connect').disabled=busy||!client||!!session||!token;$('event-refresh').disabled=busy||!session||!!banter||!!scene;$('event-start').disabled=busy||!session;$('event-clear').disabled=busy||state?.state!=='ready';}
 function hideScene(){clearBanterTimer();banter?.stop();banter=null;$('event-banter-controls').hidden=true;scene=null;$('event-scene').hidden=true;$('event-next').hidden=false;}
 function show(){
  if(!state)return;
  const s=state.state,menu=data.targets[state.menu];
  $('event-invite').hidden=!(invited&&['new','expired'].includes(s));
  $('event-challenge').hidden=!['active','waiting','ready'].includes(s);
  $('event-gallery').hidden=s!=='cleared';
  if(s==='cleared'){marker({cleared:true});status('初回イベント達成済み。');}
  else if(['active','waiting','ready'].includes(s)&&menu){
   marker({until:Date.parse(state.expires_at),waiting:s!=='active'});
   $('event-menu').textContent='今回のお題：'+menu;
   $('event-deadline').textContent='写真投稿期限：'+new Date(state.expires_at).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})+'（日本時間）';
   $('event-progress').textContent=s==='active'?'期限内に対象料理の写真を投稿してください。':s==='waiting'?'写真は受付済み。管理者の承認をお待ちください。':'承認されました！ イベント達成ボタンを押してください。';
   $('event-upload').href='./community-photos.html?v=060-ceras&ceras=1&menu='+encodeURIComponent(state.menu);
   $('event-upload').hidden=s!=='active';$('event-clear').hidden=s!=='ready';status('チャレンジを確認しました。');
  }else{if(!invited)marker({});status(s==='expired'?'チャレンジの投稿期限が終了しました。次の遭遇をお待ちください。':'まだ初回イベントは発生していません。');}
  buttons();
 }
 function endBanter(){hideScene();show();status('セラスとの掛け合いが終了しました。');}
 function nextBanter(){clearBanterTimer();if(!banter)return;if(!banter.active()){endBanter();return;}if(document.hidden)return;const line=banter.next();if(!line){endBanter();return;}$('event-speaker').hidden=false;$('event-speaker').textContent=line.speaker;$('event-line').textContent=line.text;$('event-bubble').className='event-bubble'+(line.speaker==='セラス'?' left':'');$('event-guest').hidden=false;$('event-banter-remaining').textContent='残り約 '+Math.ceil(banter.remaining()/60000)+' 分';banterTimer=setTimeout(nextBanter,Math.min(line.delay,banter.remaining()));}
 function startBanter(){if(state?.state!=='cleared'||!window.cerasBanter?.ready)return false;hideScene();banter=window.cerasBanter.create();if(!banter.start()){banter=null;return false;}$('event-gallery').hidden=true;$('event-scene').hidden=false;$('event-next').hidden=true;$('event-banter-controls').hidden=false;status('セラスが遊びに来ています。');buttons();nextBanter();return true;}
 $('event-banter-end').onclick=endBanter;
 document.addEventListener('visibilitychange',()=>{if(!banter)return;if(document.hidden)clearBanterTimer();else nextBanter();});
 window.addEventListener('pagehide',()=>{clearBanterTimer();banter?.stop();});
 function play(lines){if(!data.targets[state?.menu])return;scene=lines;step=0;$('event-scene').hidden=false;$('event-challenge').hidden=true;$('event-gallery').hidden=true;$('event-invite').hidden=true;paint();}
 function paint(){const [who,t]=scene[step];const left=who==='セラス',system=who==='システム'||who==='退場';$('event-speaker').textContent=system?'':who;$('event-speaker').hidden=system;$('event-line').textContent=t.replace('{menu}',data.targets[state.menu]);$('event-bubble').className='event-bubble'+(left?' left':system?' center':'');$('event-guest').hidden=who==='退場'||scene.slice(0,step).some(x=>x[0]==='退場');$('event-next').textContent=step===scene.length-1?'閉じる':'次へ';}
 $('event-next').onclick=()=>{if(!scene)return;if(++step>=scene.length){hideScene();show();}else paint();};
 $('event-intro').onclick=()=>play(data.intro);
 $('event-replay').onclick=()=>play([...data.intro,...data.ending]);
 async function refresh(){
  state=await rpc('ceras_self_v056');if(!state||!['new','active','waiting','ready','expired','cleared'].includes(state.state))throw Error('status');hideScene();
  if(pending){
   const x=pending,before=state.state;
   if(x.expires<=Date.now()){pending=null;try{sessionStorage.removeItem(INTENT);}catch{}invited=false;show();status('遭遇の有効期限が切れました。');return;}
   if(x.type==='first'&&before!=='new'){pending=null;try{sessionStorage.removeItem(INTENT);}catch{}invited=false;show();return;}
   if(x.type==='ticket')state=await rpc('ceras_accept_v061',{p_ticket:x.ticket});
   else if(x.type==='first')state=await rpc('ceras_first_v061',{p_boost:x.boost===true});
   else if(x.type==='summon')state=await rpc('ceras_summon_v061',{p_mode:x.mode});
   pending=null;try{sessionStorage.removeItem(INTENT);}catch{}invited=false;show();
   if(state.state==='cleared'&&x.type!=='first')startBanter();
   else if(state.state==='active'&&['new','expired'].includes(before))play(data.intro);
   else if(['active','waiting','ready'].includes(state.state))status('セラスと再会しました！ 今回のお題はそのまま継続します。');
   return;
  }
  if(invited&&['new','expired'].includes(state.state)){await start();return;}const repeat=invited&&state.state==='cleared';invited=false;show();if(repeat)startBanter();
 }
 async function action(fn){if(busy)return;busy=true;buttons();try{await fn();}catch(e){status('イベントを確認できません。SQL設定・認証・通信を確認して再試行してください。');}finally{busy=false;buttons();}}
 $('event-refresh').onclick=()=>action(refresh);
 async function start(){if(!invited)return;state=await rpc('ceras_start_v056');invited=false;show();if(state.state==='active')play(data.intro);}
 $('event-start').onclick=()=>action(start);
 $('event-clear').onclick=()=>action(async()=>{if(state?.state!=='ready')return;state=await rpc('ceras_clear_v056',{p_event:state.id});if(state.state!=='cleared')throw Error('clear');show();play(data.ending);});
 $('event-connect').onclick=()=>action(async()=>{if(!token)return;const t=token;token='';const r=await client.auth.signInAnonymously({options:{captchaToken:t}});if(r.error||r.data.user?.is_anonymous!==true||!r.data.session){if(widget!==null)window.turnstile.reset(widget);throw Error('login');}session=r.data.session;$('event-captcha').hidden=true;await refresh();});
 async function init(){await action(async()=>{client=window.supabase.createClient('https://rependcvbsqttqfbflxq.supabase.co','sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'izumi-community-guest-v1'}});const r=await client.auth.getSession();if(r.error)throw r.error;if(r.data.session){const u=await client.auth.getUser();if(u.error||u.data.user?.is_anonymous!==true||u.data.user.id!==r.data.session.user.id)throw Error('session');session=r.data.session;$('event-captcha').hidden=true;await refresh();}else{widget=window.turnstile.render('#event-captcha',{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',language:'ja',size:'flexible',callback:t=>{token=t;buttons();},'expired-callback':()=>{token='';buttons();},'error-callback':()=>{token='';buttons();status('認証に失敗しました。ページを再読み込みしてください。');}});status('認証してイベントの状態を確認してください。');}});}
 void init();
})();
