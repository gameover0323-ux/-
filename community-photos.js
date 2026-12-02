'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const base='https://rependcvbsqttqfbflxq.supabase.co',key='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1';
 let reader=null,writer=null,menus=[],enabled=false,widget=null,token='',session=null,busy=false,submitted=false,blob=null,preview=null,fileJob=0,epoch=0,offset=0,loading=false,urls=[];
 const pageSize=8;
 const trial=new URLSearchParams(location.search).get('trial')==='1';
 let trialReady=false;
 const note=s=>{$('post-status').textContent=s;};
 const pathOK=(id,path)=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)&&path===id+'.jpg';
 function controls(){
  $('form-fields').disabled=!enabled||busy||submitted||!$('menu').value;
  $('send').disabled=!enabled||busy||submitted||!blob||!$('menu').value||!$('consent').checked||(!session&&!token);
  $('retry').disabled=(!enabled&&!trialReady)||busy||submitted||!!session||widget===null;
  $('trial-panel').hidden=!trial;
  $('trial-login').disabled=!trialReady||busy||!!session||!token;
  $('trial-check').disabled=!trialReady||busy||!session||submitted;
  $('category').disabled=!menus.length||busy;
  $('menu').disabled=!menus.length||busy;
  $('more').disabled=loading;
 }
 function clearGallery(){epoch++;offset=0;loading=false;for(const u of urls)URL.revokeObjectURL(u);urls=[];$('gallery').replaceChildren();$('more').hidden=true;}
 async function gallery(reset=true){
  if(reset)clearGallery();
  if(loading||!reader)return;
  const menu=$('menu').value,m=menus.find(x=>x.id===menu),job=epoch;
  $('title').textContent=m?window.gameMenuPresentation.label(m):'商品を選択してください';
  if(!m){$('gallery-status').textContent='商品を選ぶと公開写真が表示されます。';return;}
  loading=true;controls();$('gallery-status').textContent='公開写真を読み込み中…';
  try{
   const result=await reader.from('published_menu_photos').select('photo_id,menu_id,storage_path,display_name,caption,published_at').eq('menu_id',menu).not('published_at','is',null).order('published_at',{ascending:false}).order('photo_id',{ascending:true}).range(offset,offset+pageSize);
   if(job!==epoch)return;
   if(result.error)throw result.error;
   const rows=result.data||[],batch=rows.slice(0,pageSize);
   for(const row of batch){
    if(job!==epoch)return;
    if(row.menu_id!==menu||!row.published_at||!pathOK(row.photo_id,row.storage_path))continue;
    const article=document.createElement('article');article.className='panel';
    const p=document.createElement('p');p.textContent='投稿者：'+String(row.display_name||'名無し');article.append(p);
    const caption=document.createElement('p');caption.textContent=String(row.caption||'');article.append(caption);
    try{
     const d=await reader.storage.from('menu-photos-approved').download(row.storage_path,{}, {cache:'no-store'});
     if(job!==epoch)return;
     if(d.error||!d.data||!d.data.size||d.data.size>1048576)continue;
     const bytes=new Uint8Array(await d.data.arrayBuffer());if(job!==epoch)return;
     if(bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)continue;
     const u=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));urls.push(u);
     const img=document.createElement('img');img.alt='公開された料理写真';img.style.maxWidth='100%';img.style.height='auto';img.src=u;await img.decode();
     if(job!==epoch)return;
     article.prepend(img);$('gallery').append(article);
    }catch{/* Do not display unavailable images or their captions. */}
   }
   offset+=batch.length;$('more').hidden=rows.length<=pageSize;
   $('gallery-status').textContent=$('gallery').children.length?'公開写真 '+$('gallery').children.length+' 件':'表示できる公開写真はまだありません。';
  }catch(e){if(job===epoch)$('gallery-status').textContent='写真の読み込みに失敗しました。時間をおいて開き直してください。';}
  finally{if(job===epoch){loading=false;controls();}}
 }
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

 function resetFile(){
  fileJob++;blob=null;if(preview)URL.revokeObjectURL(preview);preview=null;$('preview').removeAttribute('src');$('preview').hidden=true;$('file').value='';controls();
 }
 $('file').addEventListener('change',async()=>{
  if(!enabled||busy||submitted)return;
  const f=$('file').files?.[0],job=++fileJob;blob=null;if(preview)URL.revokeObjectURL(preview);preview=null;$('preview').hidden=true;controls();if(!f)return;
  try{const b=await compress(f);if(job!==fileJob)return;blob=b;preview=URL.createObjectURL(b);$('preview').src=preview;$('preview').hidden=false;note('送信前：'+Math.ceil(b.size/1024)+' KB');}
  catch{if(job===fileJob)note('画像を処理できません。JPEG・PNG・WebP（20MB以下）を選んでください。');}
  finally{controls();}
 });
 $('consent').addEventListener('change',controls);
 $('category').addEventListener('change',()=>{window.gameMenuPresentation.populateMenus($('menu'),menus,$('category').value,$('menu').value);resetFile();gallery();});
 $('menu').addEventListener('change',()=>{resetFile();gallery();});
 $('more').addEventListener('click',()=>gallery(false));
 $('retry').addEventListener('click',()=>{token='';if(widget!==null)window.turnstile.reset(widget);controls();});
 function setupCaptcha(){
  if(!window.turnstile)throw Error('captcha unavailable');
  widget=window.turnstile.render('#captcha',{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',language:'ja',size:'flexible',callback:t=>{token=t;controls();},'expired-callback':()=>{token='';controls();},'error-callback':()=>{token='';note('認証に失敗しました。やり直してください。');controls();},'timeout-callback':()=>{token='';controls();}});
 }
 async function checkTrial(){
  enabled=false;
  if(!session){$('gate').textContent='限定試験：先に匿名アカウントを作成してください。';return;}
  $('trial-id').textContent=session.user.id;
  try{
   const result=await writer.rpc('menu_photo_guest_enabled');
   if(result.error||result.data!==true)throw Error('closed');
   enabled=true;$('gate').textContent='限定試験：このアカウントで写真を投稿できます。';
  }catch{$('gate').textContent='限定試験：サーバーの投稿許可を待っています。';}
  controls();
 }
 $('trial-login').addEventListener('click',async()=>{
  if(!trial||!trialReady||busy||session||!token)return;
  busy=true;controls();
  try{
   const t=token;token='';const r=await writer.auth.signInAnonymously({options:{captchaToken:t}});
   if(r.error)throw r.error;
   if(!r.data.session||r.data.user?.is_anonymous!==true)throw Error('anonymous auth');
   session=r.data.session;await checkTrial();
   note('匿名認証成功。試験用IDを管理者に伝えてください。');
  }catch{note('匿名認証に失敗しました。認証をやり直してください。');if(widget!==null)window.turnstile.reset(widget);}
  finally{busy=false;controls();}
 });
 $('trial-check').addEventListener('click',async()=>{
  if(!trial||!trialReady||busy||!session||submitted)return;
  busy=true;controls();try{await checkTrial();}finally{busy=false;controls();}
 });
 async function enablePosting(){
  try{
   // The ordinary page never initializes guest auth while globally closed.
   if(!trial){const g=await reader.rpc('menu_photo_guest_enabled');if(g.error||g.data!==true)throw Error('closed');}
   writer=window.supabase.createClient(base,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:trial?'izumi-community-guest-trial-v1':'izumi-community-guest-v1'}});
   const s=await writer.auth.getSession();if(s.error)throw s.error;
   if(s.data.session){
    const u=await writer.auth.getUser();if(u.error||u.data.user?.is_anonymous!==true||u.data.user.id!==s.data.session.user.id)throw Error('invalid guest session');
    session=s.data.session;
   }
   if(!session)setupCaptcha();
   if(trial){trialReady=true;await checkTrial();}
   else{enabled=true;$('gate').textContent='写真の投稿を受け付けています。';}
  }catch{enabled=false;trialReady=false;$('gate').textContent=trial?'限定試験の準備に失敗しました。ページを開き直してください。':'一般写真投稿は現在準備中です。公開写真は閲覧できます。';}
  finally{controls();}
 }
 $('send').addEventListener('click',async()=>{
  if(!enabled||busy||submitted||!blob||!$('consent').checked||(!session&&!token))return;
  const menu=$('menu').value,name=$('display-name').value.trim(),caption=$('caption').value;
  if(!menus.some(m=>m.id===menu)||!name||Array.from(name).length>30||Array.from(caption).length>300){note('商品・投稿者名・説明文を確認してください。');return;}
  if(!window.confirm('この写真を審査に送信しますか？'))return;
  const image=blob;busy=true;controls();let reservation=false;
  try{
   if(!session){
    const t=token;token='';const r=await writer.auth.signInAnonymously({options:{captchaToken:t}});if(r.error)throw r.error;
    if(!r.data.session||r.data.user?.is_anonymous!==true)throw Error('anonymous auth');session=r.data.session;
   }
   const gate=await writer.rpc('menu_photo_guest_enabled');if(gate.error||gate.data!==true){enabled=false;note('現在、投稿受付は停止しています。');return;}
   note('投稿を予約しています…');
   reservation=true;
   const r=await writer.rpc('reserve_menu_photo_guest',{p_menu_id:menu,p_display_name:name,p_caption:caption});if(r.error)throw r.error;
   const id=r.data?.photo_id,path=r.data?.storage_path;
   const uid=session.user.id;
   if(!pathOK(id,id+'.jpg')||path!==uid+'/'+id+'.jpg')throw Error('invalid reservation');
   note('写真を送信しています…');
   const u=await writer.storage.from('menu-photos-pending').upload(path,image,{contentType:'image/jpeg',upsert:false,cacheControl:'0'});if(u.error)throw u.error;
   const f=await writer.rpc('finish_menu_photo_guest',{p_id:id});if(f.error||f.data!==true)throw f.error||Error('confirmation');
   submitted=true;resetFile();note('投稿を受け付けました。管理者の審査をお待ちください。まだ一般公開されていません。');
  }catch(e){if(reservation){submitted=true;note('受付を確認できませんでした。予約や写真が残っている場合があるので連続投稿はせず、管理者へお知らせください。');}else{note('認証に失敗しました。やり直してください。');if(widget!==null)window.turnstile.reset(widget);}}
  finally{busy=false;controls();}
 });
 async function init(){
  try{
   if(!window.supabase?.createClient)throw Error('SDK');
   reader=window.supabase.createClient(base,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'izumi-community-reader-v1'}});
   const r=await fetch('./data/menus.json?v=023',{cache:'no-cache'});if(!r.ok)throw Error('menus');const d=await r.json();menus=d.menus;if(!Array.isArray(menus))throw Error('menus');
   const requested=new URLSearchParams(location.search).get('menu')||'',m=menus.find(x=>x.id===requested);
   window.gameMenuPresentation.populateCategories($('category'),menus);
   $('category').value=m?.category||'';window.gameMenuPresentation.populateMenus($('menu'),menus,$('category').value,m?.id||'');
   controls();await Promise.all([gallery(),enablePosting()]);
  }catch{$('gallery-status').textContent='メニューまたは通信の準備に失敗しました。';$('gate').textContent='投稿受付停止中。';enabled=false;controls();}
 }
 controls();init();
})();
