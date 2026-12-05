'use strict';
/* EM-05: explicit consent; local favorites remain independent. */
window.edelFeedback=(function feedbackFactory(){
 const KEY='izumi_edel_feedback_optin_v1',base='https://rependcvbsqttqfbflxq.supabase.co',key='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1';
 const reasons={voice:'口調・語尾',personality:'性格・解釈',fact:'設定・事実',context:'状況との矛盾',other:'その他'};
 function payload(item,kind,reason=''){
  if(!item||typeof item.text!=='string'||!item.text.trim()||item.text.length>3000||!['favorite','report'].includes(kind)||kind==='report'&&!Object.hasOwn(reasons,reason))return null;
  const str=(x,n)=>typeof x==='string'?x.slice(0,n):'';
  // Strict allowlist. Do not send local IDs, date, GPS, friendship, history, nickname or photos.
  return {p_body:item.text,p_mode:['solo','talk','greeting'].includes(item.mode)?item.mode:'written',p_engine:str(item.engine,40),p_rule:str(item.rule,160),p_topic:str(item.topic,80),p_fragments:Array.isArray(item.fragments)?item.fragments.filter(x=>typeof x==='string').slice(0,12).map(x=>x.slice(0,180)):[],p_kind:kind,p_reason:kind==='report'?reason:''};
 }
 function createUI(doc,win,store){
  const $=id=>doc.getElementById(id);
  let enabled=false,client=null,session=null,token='',widget=null,pending=null,busy=false,epoch=0,initializing=null;
  try{enabled=store.getItem(KEY)==='yes';}catch{}
  const status=t=>{$('mind-feedback-status').textContent=t;};
  const controls=()=>{$('mind-feedback-send').disabled=busy||!pending||(!session&&!token);$('mind-feedback-auth').disabled=busy;$('mind-feedback-cancel').disabled=false;};
  function setEnabled(v){
   enabled=!!v;try{store.setItem(KEY,enabled?'yes':'no');}catch{}
   if(pending?.kind==='favorite'){epoch++;if(!enabled)pending=null;}
   if(!enabled&&!pending){$('mind-feedback-preview').textContent='';$('mind-feedback-work').hidden=true;}
   status(enabled?'新しく登録するお気に入りだけを共有します。':'お気に入りは端末内にだけ保存します。');controls();
  }
  function loadScript(url,check){
   if(check())return Promise.resolve();
   return new Promise((resolve,reject)=>{
    const s=doc.createElement('script');let done=false;
    const end=ok=>{if(done)return;done=true;clearTimeout(timer);ok?resolve():reject(Error('SDK unavailable'));};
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
    const s=await client.auth.getSession();if(s.error)throw s.error;
    session=null;
    if(s.data.session){const u=await client.auth.getUser();if(u.error||u.data.user?.is_anonymous!==true||u.data.user.id!==s.data.session.user.id)throw Error('Guest required');session=s.data.session;}
    if(!session&&widget===null){
     await loadScript('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit',()=>!!win.turnstile?.render);
     widget=win.turnstile.render('#mind-feedback-captcha',{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',language:'ja',size:'flexible',callback:t=>{token=t;controls();},'expired-callback':()=>{token='';controls();},'error-callback':()=>{token='';status('認証に失敗しました。再度確認してください。');controls();},'timeout-callback':()=>{token='';controls();}});
    }
    controls();
   })();
   try{await initializing;}finally{initializing=null;}
  }
  function open(item,kind,reason){
   if(busy)return false;
   const body=payload(item,kind,reason);if(!body){status('このセリフは共有できません。');return false;}
   pending={body,kind};$('mind-feedback-work').hidden=false;$('mind-feedback-panel').open=true;
   $('mind-feedback-preview').textContent=item.text;
   status(kind==='report'?'報告内容を確認し、認証後に送信してください。':'お気に入りの共有を準備しています。');
   controls();return true;
  }
  async function send(){
   if(busy||!pending)return;
   const job=epoch,entry=pending;
   if(entry.kind==='favorite'&&!enabled)return;
   busy=true;controls();
   try{
    await prepare();
    if(job!==epoch||pending!==entry||entry.kind==='favorite'&&!enabled)return;
    if(!session){
     if(!token){status('認証を完了してから送信してください。');return;}
     const t=token;token='';const r=await client.auth.signInAnonymously({options:{captchaToken:t}});
     if(r.error||r.data.user?.is_anonymous!==true||!r.data.session)throw Error('Guest authentication');
     session=r.data.session;
    }
    if(job!==epoch||pending!==entry||entry.kind==='favorite'&&!enabled)return;
    const r=await client.rpc('edel_feedback_submit_v045',entry.body);
    if(r.error||!['accepted','duplicate'].includes(r.data))throw Error('Feedback unavailable');
    if(pending===entry){pending=null;$('mind-feedback-work').hidden=true;$('mind-feedback-preview').textContent='';}
    status(r.data==='duplicate'?'この評価はすでに送信済みです。':'AI泉育成室に評価を送信しました。');
   }catch{if(job===epoch){status('送信を確認できませんでした。受付上限・認証・通信・管理者のSQL設定をご確認ください。端末内のお気に入りは残ります。');if(!session&&widget!==null)win.turnstile?.reset(widget);}}
   finally{busy=false;controls();}
  }
  async function favorite(item){
   if(!enabled||busy||pending)return;
   $('mind-feedback-reason-wrap').hidden=true;
   if(!open(item,'favorite',''))return;
   const entry=pending,job=epoch;busy=true;controls();
   try{await prepare();if(job!==epoch||entry!==pending||!enabled)return;if(session){busy=false;await send();}else status('初回のみ匿名認証が必要です。認証後に送信してください。');}
   catch{if(job===epoch)status('オンライン共有の準備ができませんでした。端末内保存は完了しています。');}
   finally{busy=false;controls();}
  }
  function report(item){
   if(!item||busy)return;
   if(pending){$('mind-feedback-panel').open=true;status('送信待ちの評価を送信するか、取り消してから次の報告を選んでください。');return;}
   // Do not submit automatically; the displayed text and reason require an explicit final click.
   const select=$('mind-feedback-reason');select.value='personality';
   if(!open(item,'report',select.value))return;
   $('mind-feedback-reason-wrap').hidden=false;
   select.onchange=()=>{if(pending?.kind==='report')pending.body.p_reason=select.value;};
   status('解釈違いの理由を選び、内容を確認して送信してください。');
  }
  function init(){
   $('mind-feedback-enabled').checked=enabled;
   $('mind-feedback-enabled').onchange=()=>setEnabled($('mind-feedback-enabled').checked);
   $('mind-feedback-auth').onclick=async()=>{if(busy||!pending)return;busy=true;controls();try{await prepare();status(session?'認証済みです。内容を確認して送信してください。':'認証を完了してから送信してください。');}catch{status('認証を準備できませんでした。');}finally{busy=false;controls();}};
   $('mind-feedback-send').onclick=()=>void send();
   $('mind-feedback-cancel').onclick=()=>{epoch++;pending=null;$('mind-feedback-work').hidden=true;$('mind-feedback-preview').textContent='';status('送信待ちを取り消しました。送信済みの評価は残ります。');controls();};
   status(enabled?'新しいお気に入りの共有がONです。':'お気に入りの共有はOFFです。');controls();
  }
  return {init,favorite,report,setEnabled};
 }
 return {payload,createUI,reasons};
})();
