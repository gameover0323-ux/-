'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const status=s=>{$('test-status').textContent=s;};
 const captchaStatus=s=>{$('captcha-status').textContent=s;};
 let client=null, widget=null, token='', busy=false, signedIn=false, guestAttempted=false, adminVerified=false, photoBusy=false, attempted=false, blob=null, previewUrl=null, readUrl=null, fileJob=0, menuReady=false, menuList=[];
 function controls(){
  $('guest').disabled=!client||!token||busy||signedIn||guestAttempted;
  $('admin').disabled=!client||!token||busy||signedIn;
  $('retry').disabled=widget===null||busy||signedIn;
  $('logout').disabled=!client||busy||photoBusy||!signedIn;
  $('photo-panel').hidden=!adminVerified;
  $('send').disabled=!adminVerified||!menuReady||!$('menu').value||!blob||photoBusy||attempted;
  $('menu-category').disabled=$('menu').disabled=!adminVerified||!menuReady||photoBusy||attempted;
  $('file').disabled=!adminVerified||photoBusy||attempted;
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
   adminVerified=kind==='admin'&&isAdmin;if(adminVerified)loadMenus();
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
  if(!client||busy||photoBusy||!signedIn)return;busy=true;controls();
  try{const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;signedIn=false;adminVerified=false;fileJob++;blob=null;clearImages();$('file').value='';status('ログアウトしました。');reset();}
  catch(e){status(errorText(e));}finally{busy=false;controls();}
 });

 const photoStatus=s=>$('photo-status').textContent=s;
 function clearImages(){for(const [id,url] of [['preview',previewUrl],['readback',readUrl]]){if(url)URL.revokeObjectURL(url);$(id).hidden=true;$(id).removeAttribute('src');}previewUrl=readUrl=null;}
 async function loadMenus(){
  try{const r=await fetch('./data/menus.json?v=023',{cache:'no-cache'});if(!r.ok)throw Error('menu');const d=await r.json();if(!Array.isArray(d.menus)||!d.menus.length)throw Error('menu');menuList=d.menus;window.gameMenuPresentation.populateCategories($('menu-category'),menuList);window.gameMenuPresentation.populateMenus($('menu'),menuList);menuReady=true;controls();}
  catch(e){menuReady=false;photoStatus('メニュー読み込み失敗。');controls();}
 }
 $('menu-category').addEventListener('change',()=>{window.gameMenuPresentation.populateMenus($('menu'),menuList,$('menu-category').value,$('menu').value);controls();});
 $('menu').addEventListener('change',controls);
 const encode=(c,q)=>new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('encode')),'image/jpeg',q));
 async function compress(file){
  if(file.size>20*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('file');
  const url=URL.createObjectURL(file);
  try{const img=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=url;});
   if(!img.naturalWidth||!img.naturalHeight)throw Error('image');
   const c=document.createElement('canvas'),ratio=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight));
   c.width=Math.max(1,Math.round(img.naturalWidth*ratio));c.height=Math.max(1,Math.round(img.naturalHeight*ratio));
   const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);
   let b;for(const q of [.85,.7,.55,.4]){b=await encode(c,q);if(b.size<=200*1024)break;}
   if(b.size>1048576||b.type!=='image/jpeg')throw Error('size');return b;
  }finally{URL.revokeObjectURL(url);}
 }
 $('file').addEventListener('change',async()=>{
  if(!adminVerified||photoBusy||attempted)return;const job=++fileJob;blob=null;clearImages();controls();const f=$('file').files?.[0];if(!f)return;
  photoStatus('画像を圧縮しています…');
  try{const b=await compress(f);if(job!==fileJob||!adminVerified)return;blob=b;previewUrl=URL.createObjectURL(b);$('preview').src=previewUrl;$('preview').hidden=false;photoStatus('送信前：'+Math.ceil(b.size/1024)+' KB');}
  catch(e){if(job===fileJob)photoStatus('画像を処理できません。JPEG・PNG・WebP（20MB以下）を選んでください。');}
  finally{controls();}
 });
 $('send').addEventListener('click',async()=>{
  if(!adminVerified||!blob||!menuReady||photoBusy||attempted)return;
  const name=$('display-name').value.trim(),caption=$('caption').value,menu=$('menu').value;
  if(!name||Array.from(name).length>30||Array.from(caption).length>300||!menu){photoStatus('投稿者名・説明文・商品を確認してください。');return;}
  if(!window.confirm('この写真を非公開サーバーに1枚送信しますか？'))return;
  attempted=true;photoBusy=true;controls();let stage='投稿予約';
  try{photoStatus('投稿予約中…');
   const r=await client.rpc('reserve_menu_photo_admin_test',{p_menu_id:menu,p_display_name:name,p_caption:caption});if(r.error)throw r.error;
   const path=r.data?.storage_path;if(typeof path!=='string'||!path.endsWith('.jpg'))throw Error('reservation');
   stage='画像送信';photoStatus('画像を送信しています…');
   const bucket=client.storage.from('menu-photos-pending');
   const u=await bucket.upload(path,blob,{contentType:'image/jpeg',upsert:false,cacheControl:'0'});if(u.error)throw u.error;
   stage='管理者読み戻し';photoStatus('送信完了。管理者として読み戻しています…');
   const d=await bucket.download(path,{}, {cache:'no-store'});if(d.error)throw d.error;
   if(!d.data||d.data.size!==blob.size)throw Error('size mismatch');
   const a=new Uint8Array(await blob.arrayBuffer()),b=new Uint8Array(await d.data.arrayBuffer());if(!a.every((v,i)=>v===b[i]))throw Error('data mismatch');
   readUrl=URL.createObjectURL(d.data);$('readback').src=readUrl;$('readback').hidden=false;
   photoStatus('成功：投稿予約・非公開アップロード・管理者読み戻し・画像データ一致を確認。一般公開はしていません。');
  }catch(e){photoStatus(stage+'で失敗（'+String(e?.code||e?.statusCode||e?.message||'unknown').slice(0,180)+'）。予約や画像が残っている可能性があるため、繰り返さず結果を確認してください。');}
  finally{photoBusy=false;controls();}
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