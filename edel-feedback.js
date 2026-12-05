'use strict';
/* EM-05: explicit consent; local favorites remain independent. */
window.edelFeedback=(function feedbackFactory(){
 const KEY='izumi_edel_feedback_optin_v1',base='https://rependcvbsqttqfbflxq.supabase.co',key='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1';
 const reasons={voice:'口調・語尾',personality:'性格・解釈',fact:'設定・事実',context:'状況との矛盾',other:'その他'};
 function payload(item,kind,reason=''){
  if(!item||item.privateLine||typeof item.text!=='string'||!item.text.trim()||item.text.length>3000||!['favorite','report'].includes(kind)||kind==='report'&&!Object.hasOwn(reasons,reason))return null;
  const str=(x,n)=>typeof x==='string'?x.slice(0,n):'';
  // Strict allowlist. Do not send local IDs, date, GPS, friendship, history, nickname or photos.
  return {p_body:item.text,p_mode:['solo','talk','greeting'].includes(item.mode)?item.mode:'written',p_engine:str(item.engine,40),p_rule:str(item.rule,160),p_topic:str(item.topic,80),p_fragments:Array.isArray(item.fragments)?item.fragments.filter(x=>typeof x==='string').slice(0,12).map(x=>x.slice(0,180)):[],p_kind:kind,p_reason:kind==='report'?reason:''};
 }
 function createUI(doc,win,store){
 const $=id=>doc.getElementById(id),dialog=$('mind-feedback-dialog');
 let enabled=false,client=null,session=null,token='',widget=null,pending=null,busy=false,epoch=0,initializing=null;
 try{enabled=store.getItem(KEY)==='yes';}catch{}
 const status=t=>{$('mind-feedback-status').textContent=t;$('mind-feedback-result').textContent=t;};
 function controls(){
  $('mind-feedback-send').disabled=busy||!pending||(!session&&!token);
  $('mind-feedback-auth').disabled=busy||!pending;
  $('mind-feedback-cancel').textContent=pending?'送信せず閉じる':'閉じる';
  $('mind-feedback-cancel').disabled=busy;
  $('mind-feedback-reason').disabled=busy;
  $('mind-feedback-auth').hidden=!pending||!!session;
  $('mind-feedback-send').hidden=!pending;
  $('mind-feedback-captcha').hidden=!pending||!!session;
 }
 function show(){
  if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');}
  controls();
 }
 function close(){
  if(busy)return;
  epoch++;pending=null;$('mind-feedback-preview').textContent='';$('mind-feedback-work').hidden=true;
  if(dialog.open){if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');}
  controls();
 }
 function setEnabled(v){
  enabled=!!v;try{store.setItem(KEY,enabled?'yes':'no');}catch{}
  if(!enabled&&pending?.kind==='favorite'){epoch++;pending=null;$('mind-feedback-work').hidden=true;}
  if(!pending)status(enabled?'新しく登録するお気に入りだけを共有します。':'お気に入りは端末内にだけ保存します。');
  controls();
 }
 function loadScript(url,check){
  if(check())return Promise.resolve();
  return new Promise((resolve,reject)=>{
   const s=doc.createElement('script');let done=false;
   const end=ok=>{if(done)return;done=true;clearTimeout(timer);if(!ok)s.remove();ok?resolve():reject(Error('SDK unavailable'));};
   const timer=setTimeout(()=>end(false),15000);s.src=url;s.async=true;s.onload=()=>end(check());s.onerror=()=>end(false);doc.head.append(s);
  });
 }
 async function prepare(){
  if(initializing)return initializing;
  initializing=(async()=>{
   if(!client){
    await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',()=>!!win.supabase?.createClient);
    client=win.supabase.createClient(base,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'izumi-community-guest-v1'}});
   }
   session=null;
   const s=await client.auth.getSession();if(s.error)throw s.error;
   if(s.data.session){const u=await client.auth.getUser();if(u.error||u.data.user?.is_anonymous!==true||u.data.user.id!==s.data.session.user.id)throw Error('Guest required');session=s.data.session;}
   if(!session){
    $('mind-feedback-captcha').hidden=false;
    if(pending?.kind==='favorite'&&!dialog.open){$('mind-feedback-title').textContent='お気に入りを共有';$('mind-feedback-preview').textContent=pending.body.p_body;$('mind-feedback-work').hidden=false;$('mind-feedback-reason-wrap').hidden=true;show();}
    if(widget===null){
     await loadScript('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit',()=>!!win.turnstile?.render);
     widget=win.turnstile.render('#mind-feedback-captcha',{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',language:'ja',size:'flexible',callback:t=>{token=t;status('認証が完了しました。確認して送信してください。');controls();},'expired-callback':()=>{token='';status('認証期限が切れました。認証をやり直してください。');controls();},'error-callback':()=>{token='';status('認証に失敗しました。認証をやり直してください。');controls();},'timeout-callback':()=>{token='';status('認証がタイムアウトしました。');controls();}});
    }
   }
   controls();
  })();
  try{await initializing;}finally{initializing=null;}
 }
 function open(item,kind,reason){
  const body=payload(item,kind,reason);
  if(!body){status('このセリフは共有できません。');show();return false;}
  epoch++;pending={body,kind};
  $('mind-feedback-title').textContent=kind==='report'?'解釈違いを報告':'お気に入りを共有';
  $('mind-feedback-preview').textContent=item.text;$('mind-feedback-work').hidden=false;
  $('mind-feedback-reason-wrap').hidden=kind!=='report';
  if(kind==='report')$('mind-feedback-reason').value=reason;
  show();status('匿名認証を確認しています…');return true;
 }
 async function auth(retry=false){
  if(busy||!pending)return;
  const job=epoch;busy=true;controls();status('匿名認証を確認しています…');
  try{await prepare();if(job!==epoch)return;if(!session&&retry&&widget!==null&&!token)win.turnstile?.reset(widget);status(session?'匿名認証済みです。内容を確認して送信してください。':token?'認証が完了しました。確認して送信してください。':'認証を完了してから送信してください。');}
  catch(e){if(job===epoch)status('認証を準備できませんでした。通信を確認して認証をやり直してください。');}
  finally{busy=false;controls();}
 }
 async function send(){
  if(busy||!pending||(!session&&!token))return;
  const job=epoch,entry=pending;if(entry.kind==='favorite'&&!enabled)return;
  busy=true;controls();status('育成室へ送信しています…');
  try{
   if(!session){
    const t=token;token='';const r=await client.auth.signInAnonymously({options:{captchaToken:t}});
    if(r.error||r.data.user?.is_anonymous!==true||!r.data.session)throw r.error||Error('Guest authentication');session=r.data.session;
   }
   if(job!==epoch||pending!==entry||entry.kind==='favorite'&&!enabled)return;
   const r=await client.rpc('edel_feedback_submit_v045',entry.body);
   if(r.error)throw r.error;if(!['accepted','duplicate'].includes(r.data))throw Error('Unexpected response');
   if(job!==epoch)return;
   pending=null;
   status(r.data==='duplicate'?'この評価はすでに送信済みです。':'AI泉育成室に送信しました。管理室で一覧を更新してください。');
   $('mind-feedback-reason-wrap').hidden=true;
  }catch(e){
   if(job===epoch){
    const code=String(e?.code||'').replace(/[^A-Za-z0-9_]/g,'').slice(0,20);
    status('送信できませんでした。'+(code?'（'+code+'）':'')+' 通信・認証・受付上限・SQL設定を確認してください。再試行できます。');
    if(!session&&widget!==null){token='';win.turnstile?.reset(widget);}
   }
  }finally{busy=false;controls();}
 }
 async function favorite(item){
  if(!enabled||busy||pending||item?.privateLine)return;
  // No dialog for a previously authenticated, explicitly opted-in favorite.
  const body=payload(item,'favorite');if(!body)return;
  epoch++;const job=epoch;pending={body,kind:'favorite'};busy=true;controls();
  try{
   await prepare();if(job!==epoch||!enabled)return;
   if(session){busy=false;await send();if(pending){$('mind-feedback-title').textContent='お気に入りを共有';$('mind-feedback-preview').textContent=item.text;$('mind-feedback-work').hidden=false;$('mind-feedback-reason-wrap').hidden=true;show();}return;}
   $('mind-feedback-title').textContent='お気に入りを共有';$('mind-feedback-preview').textContent=item.text;$('mind-feedback-work').hidden=false;$('mind-feedback-reason-wrap').hidden=true;show();status('初回のみ匿名認証が必要です。認証後に送信してください。');
  }catch{if(job===epoch){pending=null;status('お気に入りは端末に保存しました。オンライン共有はできませんでした。');}}
  finally{busy=false;controls();}
 }
 function report(item){
  if(!item)return;
  if(item.privateLine){if(pending){show();return;}status('個人の来店記録を含むため、このセリフはオンラインに送信できません。');$('mind-feedback-title').textContent='解釈違いを報告';$('mind-feedback-work').hidden=true;show();return;}
  if(busy){show();status('現在、別の評価を処理しています。完了後に報告してください。');return;}
  if(pending&&pending.kind==='report'&&pending.body.p_body===item.text){show();return;}
  // Explicitly replace the unsent item; never silently send it.
  if(pending&&!win.confirm('送信待ちの評価を取り消して、このセリフを報告しますか？')){show();return;}
  if(!open(item,'report','voice'))return;
  void auth();
 }
 function init(){
  $('mind-feedback-enabled').checked=enabled;$('mind-feedback-enabled').onchange=()=>setEnabled($('mind-feedback-enabled').checked);
  $('mind-feedback-reason').onchange=()=>{if(pending?.kind==='report')pending.body.p_reason=$('mind-feedback-reason').value;};
  $('mind-feedback-auth').onclick=()=>void auth(true);
  $('mind-feedback-send').onclick=()=>void send();
  $('mind-feedback-cancel').onclick=close;
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  status(enabled?'新しいお気に入りの共有がONです。':'お気に入りの共有はOFFです。');controls();
 }
 return {init,favorite,report,setEnabled};
}
 return {payload,createUI,reasons};
})();
