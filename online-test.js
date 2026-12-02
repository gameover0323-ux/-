'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const status=s=>{$('test-status').textContent=s;};
 const captchaStatus=s=>{$('captcha-status').textContent=s;};
 let client=null, widget=null, token='', busy=false, signedIn=false, guestAttempted=false;
 function controls(){
  $('guest').disabled=!client||!token||busy||signedIn||guestAttempted;
  $('admin').disabled=!client||!token||busy||signedIn;
  $('retry').disabled=widget===null||busy||signedIn;
  $('logout').disabled=!client||busy||!signedIn;
 }
 function reset(){
  token='';captchaStatus('BOT対策認証を確認中…');
  if(widget!==null)window.turnstile.reset(widget);
  controls();
 }
 function errorText(e){
  const code=e?.code||e?.status||'unknown';
  return '失敗（'+String(code)+'）。設定・通信状況を確認してください。';
 }
 async function login(kind){
  if(!client||!token||busy||signedIn||(kind==='guest'&&guestAttempted))return;
  busy=true;const captchaToken=token;token='';controls();
  const email=$('email').value.trim(), password=$('password').value;
  $('password').value='';
  status('Supabaseに接続しています…');
  try{
   const response=kind==='guest'
    ? await client.auth.signInAnonymously({options:{captchaToken}})
    : await client.auth.signInWithPassword({email,password,options:{captchaToken}});
   if(response.error)throw response.error;
   signedIn=!!response.data.session;
   if(!signedIn)throw new Error('no session');
   if(kind==='guest')guestAttempted=true;
   const verified=await client.auth.getUser();
   if(verified.error||!verified.data.user)throw verified.error||new Error('no user');
   const user=verified.data.user;
   const result=await client.from('admins').select('user_id').eq('user_id',user.id).maybeSingle();
   if(result.error)throw result.error;
   const isAdmin=result.data?.user_id===user.id&&user.is_anonymous===false;
   if(kind==='guest'){
    status(user.is_anonymous===true&&!result.data?'成功：匿名認証・サーバー通信・一般ユーザーの管理者権限なしを確認。':'要確認：匿名認証または管理者権限の判定が想定と異なります。');
   }else{
    status(isAdmin?'成功：管理者ログイン・サーバー通信・管理者登録を確認。':'ログイン成功。ただし管理者権限が確認できません。');
   }
  }catch(e){status(errorText(e)+(signedIn?' ログアウトしてから再試行してください。':''));}
  finally{busy=false;if(!signedIn)reset();else captchaStatus('認証処理終了');controls();}
 }
 $('guest').addEventListener('click',()=>login('guest'));
 $('admin-form').addEventListener('submit',e=>{e.preventDefault();login('admin');});
 $('retry').addEventListener('click',reset);
 $('logout').addEventListener('click',async()=>{
  if(!client||busy||!signedIn)return;busy=true;controls();
  try{const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;signedIn=false;status('ログアウトしました。');reset();}
  catch(e){status(errorText(e));}finally{busy=false;controls();}
 });
 try{
  if(!window.supabase?.createClient||!window.turnstile)throw new Error('SDK unavailable');
  client=window.supabase.createClient('https://rependcvbsqttqfbflxq.supabase.co','sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1',{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  widget=window.turnstile.render('#captcha',{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',language:'ja',size:'flexible',
   callback:t=>{token=t;captchaStatus('BOT対策認証完了。');controls();},
   'expired-callback':()=>{token='';captchaStatus('認証期限切れ。やり直してください。');controls();},
   'error-callback':()=>{token='';captchaStatus('BOT対策認証に失敗しました。やり直してください。');controls();},
   'timeout-callback':()=>{token='';captchaStatus('認証がタイムアウトしました。');controls();}
  });
  status('準備完了。BOT対策認証後、テストを開始してください。');controls();
 }catch(e){client=null;status('準備に失敗しました。ページを再読み込みしてください。');controls();}
})();