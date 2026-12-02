'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const projectUrl='https://rependcvbsqttqfbflxq.supabase.co',publishableKey='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1';
 let client=null,widget=null,token='',busy=false,signedIn=false,admin=false,working=false,rows=[],menus=new Map(),selected=null,url=null,serial=0,imageOK=false,safePhoto=null,publicationReady=false,purgeReady=false,publications=new Map(),representatives=new Map();
 const status=s=>$('test-status').textContent=s;
 const note=s=>$('review-status').textContent=s;
 const err=e=>String(e?.code||e?.statusCode||e?.message||'unknown').slice(0,180);
 const labels={pending:'審査待ち',approved:'承認済み（非公開）',rejected:'却下済み'};
 const isPublic=r=>!!publications.get(r?.id)?.published_at;
 const isMain=r=>!!r&&representatives.get(r.menu_id)===r.id;
 const stateLabel=r=>r.status==='approved'?(isPublic(r)?'公開済み':'承認済み（非公開）'):(labels[r.status]||r.status);
 const title=r=>r.photo_type==='mochi'?'もちフォト広場':(menus.get(r.menu_id)||r.menu_id||'商品指定なし');
 function controls(){
  $('admin').disabled=!client||!token||busy||signedIn;
  $('retry').disabled=widget===null||busy||signedIn;
  $('logout').disabled=!client||busy||working||!signedIn;
  $('review-panel').hidden=!admin;
  for(const k of ['refresh','filter','submissions','photo-kind'])$(k).disabled=!admin||working;
  $('enlarge').disabled=!admin||!imageOK||working;
  $('approve').disabled=!admin||working||!imageOK||selected?.status!=='pending';
  $('reject').disabled=!admin||working||!publicationReady||publications.has(selected?.id)||!['pending','approved'].includes(selected?.status);
  $('reject').textContent=selected?.status==='approved'?'承認を取り消す（却下）':'却下する';
  $('purge').hidden=selected?.status!=='rejected';
  $('purge').disabled=!admin||working||!publicationReady||!purgeReady||publications.has(selected?.id)||selected?.status!=='rejected';
  $('prepare-purge').hidden=!admin||selected?.status!=='approved'||!publications.has(selected?.id);
  $('prepare-purge').disabled=!admin||working||!publicationReady||!purgeReady||selected?.status!=='approved'||!publications.has(selected?.id);
  $('purge-status').textContent=purgeReady?'削除機能：準備完了':'削除機能：サーバー設定未確認';
  const eligible=admin&&publicationReady&&selected?.status==='approved'&&['menu','mochi'].includes(selected?.photo_type);
  $('publication-panel').hidden=!eligible;
  $('publish').disabled=!eligible||working||!imageOK||isPublic(selected);
  $('unpublish').disabled=!eligible||working||!isPublic(selected);
  $('make-main').hidden=selected?.photo_type==='mochi';$('clear-main').hidden=selected?.photo_type==='mochi';
  $('make-main').disabled=selected?.photo_type!=='menu'||!eligible||working||!isPublic(selected)||isMain(selected)||!imageOK;
  $('clear-main').disabled=selected?.photo_type!=='menu'||!eligible||working||!isMain(selected);
  $('verify-public').disabled=!eligible||working;
  $('publication-state').textContent=eligible?(isPublic(selected)?(isMain(selected)?'公開済み・代表画像':'公開済み・一般投稿写真'):'非公開')+(publications.has(selected.id)?'（公開用登録あり）':''):'';
 }
 function reset(){token='';$('captcha-status').textContent='BOT対策認証を確認中…';if(widget!==null)window.turnstile.reset(widget);controls();}
 function clearImage(){
  serial++;imageOK=false;safePhoto=null;
  if($('zoom').open)$('zoom').close();
  for(const k of ['photo','large-photo'])$(k).removeAttribute('src');
  $('photo').hidden=true;$('photo').style.display='none';
  if(url)URL.revokeObjectURL(url);url=null;
 }
 function clearAll(){$('report-list').replaceChildren();$('report-admin-status').textContent='';clearImage();rows=[];selected=null;publicationReady=false;purgeReady=false;publications.clear();representatives.clear();$('public-check').textContent='';$('submissions').replaceChildren();$('detail').hidden=true;$('counts').textContent='';$('image-status').textContent='';note('');}
 async function loadReports(){
  $('report-list').replaceChildren();
  try{
   const r=await client.rpc('list_menu_photo_reports_v029');if(r.error)throw r.error;
   const entries=r.data||[];$('report-admin-status').textContent=entries.length+'件の未対応通報（最大100件表示）';
   for(const x of entries){
    const item=document.createElement('div');item.className='panel';
    const row=rows.find(y=>y.id===x.photo_id);
    const p=document.createElement('p');p.textContent=(row?title(row)+'／'+String(row.display_name||'名無し'):'削除済み・対象なし')+'：'+({rights:'権利・個人情報',removal:'削除希望',inappropriate:'不適切・迷惑行為',other:'その他'}[x.reason]||'その他');item.append(p);
    if(row){const open=document.createElement('button');open.className='quiet';open.textContent='対象写真を確認';open.addEventListener('click',async()=>{if(!admin||working)return;$('filter').value='all';$('photo-kind').value='all';renderOptions();$('submissions').value=row.id;await show();$('detail').scrollIntoView({block:'start'});});item.append(open);}
    const resolve=document.createElement('button');resolve.className='quiet';resolve.textContent='対応済みにする';resolve.addEventListener('click',async()=>{if(!admin||working||!window.confirm('通報を対応済みにしますか？ 写真は自動削除されません。'))return;working=true;controls();try{const a=await client.rpc('resolve_menu_photo_report_v029',{p_id:x.id});if(a.error||a.data!==true)throw a.error||Error('resolve');await loadReports();}catch{$('report-admin-status').textContent='通報の更新に失敗しました。';}finally{working=false;controls();}});item.append(resolve);$('report-list').append(item);
   }
  }catch{$('report-admin-status').textContent='通報機能：サーバー設定未確認・取得失敗';}
 }
 async function list(){
  if(!admin||working)return;
  working=true;clearAll();controls();note('投稿一覧を取得中…');
  try{
   try{const res=await fetch('./data/menus.json?v=023',{cache:'no-cache'});if(res.ok){const d=await res.json();menus=new Map(d.menus.map(m=>[m.id,window.gameMenuPresentation.label(m)]));}}catch{}
   const r=await client.from('photo_submissions').select('id,menu_id,storage_path,caption,status,display_name,photo_type,created_at').order('created_at',{ascending:false}).limit(300);
   if(r.error)throw r.error;rows=r.data||[];
   const [p,m]=await Promise.all([client.from('published_menu_photos').select('photo_id,menu_id,storage_path,published_at').limit(300),client.rpc('get_menu_photo_representatives')]);
   if(p.error||m.error)throw p.error||m.error;
   publications=new Map((p.data||[]).map(x=>[x.photo_id,x]));representatives=new Map((m.data||[]).map(x=>[x.menu_id,x.photo_id]));publicationReady=true;const ready=await client.rpc('menu_photo_purge_ready');purgeReady=!ready.error&&ready.data===true;await loadReports();note('一覧を取得しました。');
  }catch(e){note('一覧・公開設定の取得失敗（'+err(e)+'）。SQL設定を確認してください。公開・却下・削除操作は停止しています。');}
  finally{working=false;renderOptions();controls();}
 }
 function renderOptions(){
  clearImage();selected=null;$('detail').hidden=true;
  const counts='全投稿：審査待ち '+rows.filter(r=>r.status==='pending').length+'件 / 承認済み（非公開） '+rows.filter(r=>r.status==='approved'&&!isPublic(r)).length+'件 / 公開済み '+rows.filter(isPublic).length+'件 / 却下済み '+rows.filter(r=>r.status==='rejected').length+'件';
  $('counts').textContent=counts;
  const f=$('filter').value,k=$('photo-kind').value,visible=rows.filter(r=>(f==='all'||r.status===f)&&(k==='all'||r.photo_type===k));
  $('submissions').replaceChildren(new Option('投稿を選択してください',''),...visible.map(r=>new Option(title(r)+' / '+(r.display_name||'名前なし')+' / '+stateLabel(r),r.id)));
  $('submissions').value='';controls();
 }
 async function show(){
  if(!admin||working)return;
  clearImage();$('public-check').textContent='';selected=rows.find(r=>r.id===$('submissions').value)||null;
  $('detail').hidden=!selected;controls();if(!selected)return;
  const row=selected,job=serial;
  $('menu-name').textContent=title(row)+' / '+stateLabel(row);
  $('author').textContent='投稿者：'+(row.display_name||'名前なし');
  $('date').textContent='投稿日時：'+new Date(row.created_at).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'});
  $('caption-text').textContent=row.caption||'説明文なし';
  $('image-status').textContent='画像を読み込み中…';
  try{
   const result=await client.storage.from('menu-photos-pending').download(row.storage_path,{}, {cache:'no-store'});
   if(job!==serial||!admin)return;
   if(result.error)throw result.error;
   if(!window.gamePhotoSafety)throw Error('画像検査の準備に失敗しました');
   const checked=await window.gamePhotoSafety.normalize(result.data);
   if(job!==serial||!admin)return;
   url=URL.createObjectURL(checked.blob);
   $('photo').src=url;await $('photo').decode();
   if(job!==serial||!admin)return;
   safePhoto={id:row.id,blob:checked.blob};
   imageOK=true;$('photo').hidden=false;$('photo').style.display='block';
   $('image-status').textContent='画像検査・JPEG再変換済み：'+checked.width+' × '+checked.height+' px / '+Math.ceil(checked.blob.size/1024)+' KB。公開時はこの再変換画像を使用します。';
  }catch(e){if(job===serial){clearImage();$('image-status').textContent='画像取得失敗・未送信の可能性（'+err(e)+'）。承認はできません。';}}
  finally{controls();}
 }
 async function decide(action){
  if(!admin||working||!selected)return;
  if(action==='approved'&&(selected.status!=='pending'||!imageOK))return;
  if(action==='rejected'&&(!publicationReady||publications.has(selected.id)||!['pending','approved'].includes(selected.status)))return;
  if(!['approved','rejected'].includes(action))return;
  const row=selected;if(!window.confirm(action==='approved'?'作品内容・個人情報・投稿者名・説明文を確認しましたか？ 承認だけでは一般公開されません。':row.status==='approved'?'承認を取り消して却下しますか？（画像はまだ削除しません）':'この投稿を却下しますか？（画像はまだ削除しません）'))return;
  working=true;controls();note('審査結果を保存中…');
  try{
   const r=await client.rpc('review_menu_photo_admin',{p_id:row.id,p_decision:action});
   if(r.error)throw r.error;if(r.data!==action)throw Error('unexpected result');
   row.status=action;renderOptions();note('成功：'+labels[action]+'として保存しました。');
  }catch(e){note('審査保存失敗（'+err(e)+'）。一覧を更新して確認してください。');}
  finally{working=false;controls();}
 }
 async function preparePurge(){
  if(!admin||working||!publicationReady||!purgeReady||selected?.status!=='approved'||!publications.has(selected.id))return;
  const row=selected;
  if(!window.confirm('「'+title(row)+'」の公開（料理写真は代表画像も）を取り消し、却下済みに変更しますか？ この操作だけでは画像ファイルは削除されません。'))return;
  working=true;controls();let success=false;
  try{
   if(await rpc('prepare_menu_photo_purge_admin',{p_id:row.id})!==true)throw Error('unexpected result');
   success=true;
  }catch(e){note('削除準備に失敗（'+err(e)+'）。一覧を更新して確認してください。');}
  finally{working=false;controls();}
  if(success){await list();if(publicationReady){$('filter').value='rejected';renderOptions();$('submissions').value=row.id;await show();note('成功：公開・代表画像を解除し、却下済みにしました。必要な場合は完全削除へ進んでください。');}}
 }
 async function purge(){
  if(!admin||working||!publicationReady||!purgeReady||publications.has(selected?.id)||selected?.status!=='rejected')return;
  const row=selected;
  if(!window.confirm('「'+title(row)+'」の却下済み写真と投稿記録を両方の保管庫から削除しますか？ 元に戻せません。'))return;
  working=true;controls();note('削除中…');
  let stage='画像の削除';
  try{
   const gone=await client.storage.from('menu-photos-pending').remove([row.storage_path]);
   if(gone.error)throw gone.error;
   stage='公開用画像の削除';
   const approved=await client.storage.from('menu-photos-approved').remove([row.id+'.jpg']);
   if(approved.error)throw approved.error;
   stage='両保管庫の確認・投稿記録の削除';
   const r=await client.rpc('purge_rejected_menu_photo_admin',{p_id:row.id});
   if(r.error)throw r.error;if(r.data!==true)throw Error('unexpected result');
   rows=rows.filter(x=>x.id!==row.id);renderOptions();note('成功：写真と投稿記録を削除しました。');
  }catch(e){note(stage+'に失敗（'+err(e)+'）。一覧を更新し、却下済みの同じ投稿を確認してください。画像だけ削除済みの場合もあります。');}
  finally{working=false;controls();}
 }

 async function read(bucket,path){
  const r=await client.storage.from(bucket).download(path,{}, {cache:'no-store'});
  if(r.error)throw r.error;
  if(!r.data||!r.data.size||r.data.size>1048576)throw Error('invalid image');
  return r.data;
 }
 async function rpc(name,args){
  const r=await client.rpc(name,args);if(r.error)throw r.error;return r.data;
 }
 async function publication(action){
  if(!admin||working||!publicationReady||selected?.status!=='approved'||!['menu','mochi'].includes(selected.photo_type))return;
  const row=selected;
  if(row.photo_type==='mochi'&&['main','clear'].includes(action))return;
  if(action==='publish'&&(!imageOK||isPublic(row)))return;
  if(action==='unpublish'&&!isPublic(row))return;
  if(action==='main'&&(!imageOK||!isPublic(row)||isMain(row)))return;
  if(action==='clear'&&!isMain(row))return;
  const prompts={publish:'再変換済みの写真と投稿者名・説明文を一般公開しますか？',unpublish:'非公開に戻し、代表画像への採用も解除しますか？',main:'「'+title(row)+'」の代表画像に採用しますか？ 既存の代表画像があれば差し替えます。',clear:'代表画像の採用を解除しますか？ 写真の一般公開は継続します。'};
  if(!prompts[action]||!window.confirm(prompts[action]))return;
  working=true;controls();note('処理中…');
  let success=false;
  try{
   if(action==='publish'){
    const path=await rpc(row.photo_type==='mochi'?'prepare_mochi_photo_publication':'prepare_menu_photo_publication',{p_id:row.id});
    if(path!==row.id+'.jpg')throw Error('unexpected publication path');
    if(!safePhoto||safePhoto.id!==row.id)throw Error('画像を再選択して検査してください');
    const source=safePhoto.blob;
    const bucket=client.storage.from('menu-photos-approved');
    let copy;
    try{copy=await read('menu-photos-approved',path);}catch{
     const upload=await bucket.upload(path,source,{contentType:'image/jpeg',upsert:false,cacheControl:'0'});
     try{copy=await read('menu-photos-approved',path);}catch(e){throw upload.error||e;}
    }
    const a=new Uint8Array(await source.arrayBuffer()),b=new Uint8Array(await copy.arrayBuffer());
    if(a.length!==b.length||!a.every((v,i)=>v===b[i]))throw Error('公開用画像が今回の変換画像と一致しません。公開せず管理者に確認してください');
    if(await rpc(row.photo_type==='mochi'?'set_mochi_photo_publication':'set_menu_photo_publication',{p_id:row.id,p_publish:true})!==true)throw Error('unexpected result');
   }else if(action==='unpublish'){
    if(await rpc(row.photo_type==='mochi'?'set_mochi_photo_publication':'set_menu_photo_publication',{p_id:row.id,p_publish:false})!==false)throw Error('unexpected result');
   }else{
    if(await rpc('set_menu_photo_representative',{p_id:row.id,p_select:action==='main'})!==(action==='main'))throw Error('unexpected result');
   }
   success=true;
  }catch(e){note('処理失敗（'+err(e)+'）。公開準備だけ残っている可能性があります。');}
  finally{working=false;controls();}
  const message=$('review-status').textContent;
  await list();
  if(publicationReady){const found=rows.find(x=>x.id===row.id);if(found){$('filter').value='approved';renderOptions();$('submissions').value=row.id;await show();}}
  if(success&&publicationReady)note('成功：'+({publish:'一般公開しました。',unpublish:'非公開に戻しました。',main:'代表画像に採用しました。',clear:'代表画像の採用を解除しました。'}[action]));
  else if(publicationReady)note(message);
 }
 async function verifyPublic(){
  if(!admin||working||!publicationReady||selected?.status!=='approved')return;
  const row=selected,expected=isPublic(row),main=isMain(row);
  working=true;controls();$('public-check').textContent='未ログイン状態で確認中…';
  try{
   const guest=window.supabase.createClient(projectUrl,publishableKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'photo-public-verification'}});
   const s=await guest.auth.getSession();if(s.error||s.data.session)throw Error('未ログイン状態ではありません');
   const p=await guest.from('published_menu_photos').select('photo_id').eq('photo_id',row.id).maybeSingle();
   if(p.error)throw p.error;
   if(!!p.data!==expected)throw Error('公開情報の閲覧結果が一致しません');
   const m=await guest.rpc('get_menu_photo_representatives');if(m.error)throw m.error;
   if((m.data||[]).some(x=>x.photo_id===row.id)!==main)throw Error('代表画像の閲覧結果が一致しません');
   const d=await guest.storage.from('menu-photos-approved').download(row.id+'.jpg',{}, {cache:'no-store'});
   if(expected){if(d.error||!d.data?.size)throw d.error||Error('公開画像を取得できません');}
   else if(!d.error)throw Error('非公開画像にアクセスできました');
   const hidden=await guest.storage.from('menu-photos-pending').download(row.storage_path,{}, {cache:'no-store'});
   if(!hidden.error)throw Error('審査用画像にアクセスできました');
   $('public-check').textContent='成功：公開情報・代表画像・公開画像の閲覧状態を確認。審査用画像の取得は拒否されました。';
  }catch(e){$('public-check').textContent='検証失敗（'+err(e)+'）';}
  finally{working=false;controls();}
 }
 $('publish').addEventListener('click',()=>publication('publish'));
 $('unpublish').addEventListener('click',()=>publication('unpublish'));
 $('make-main').addEventListener('click',()=>publication('main'));
 $('clear-main').addEventListener('click',()=>publication('clear'));
 $('verify-public').addEventListener('click',verifyPublic);
 $('prepare-purge').addEventListener('click',preparePurge);
 $('purge').addEventListener('click',purge);
 $('refresh').addEventListener('click',list);
 $('filter').addEventListener('change',renderOptions);
 $('photo-kind').addEventListener('change',renderOptions);
 $('submissions').addEventListener('change',show);
 $('approve').addEventListener('click',()=>decide('approved'));
 $('reject').addEventListener('click',()=>decide('rejected'));
 $('enlarge').addEventListener('click',()=>{if(admin&&imageOK&&url){$('large-photo').src=url;$('zoom').showModal();}});
 $('close-zoom').addEventListener('click',()=>$('zoom').close());
 $('admin-form').addEventListener('submit',async e=>{
  e.preventDefault();if(!client||!token||busy||signedIn)return;
  busy=true;const captchaToken=token;token='';controls();
  const email=$('email').value.trim(),password=$('password').value;$('password').value='';
  try{
   const r=await client.auth.signInWithPassword({email,password,options:{captchaToken}});if(r.error)throw r.error;
   signedIn=!!r.data.session;if(!signedIn)throw Error('no session');
   const v=await client.auth.getUser();if(v.error)throw v.error;const user=v.data.user;
   const a=await client.from('admins').select('user_id').eq('user_id',user.id).maybeSingle();if(a.error)throw a.error;
   admin=user.is_anonymous===false&&a.data?.user_id===user.id;
   status(admin?'管理者認証成功。':'管理者権限がありません。');
   if(admin)await list();
  }catch(e){status('ログイン失敗（'+err(e)+'）');}
  finally{busy=false;if(!signedIn)reset();else $('captcha-status').textContent='認証処理終了';controls();}
 });
 $('retry').addEventListener('click',reset);
 $('logout').addEventListener('click',async()=>{
  if(!client||!signedIn||busy||working)return;busy=true;admin=false;clearAll();controls();
  try{const r=await client.auth.signOut({scope:'local'});if(r.error)throw r.error;signedIn=false;status('ログアウトしました。');reset();}
  catch(e){status('ログアウト失敗。再試行してください。');}finally{busy=false;controls();}
 });
 try{
  if(!window.supabase?.createClient||!window.turnstile)throw Error('SDK unavailable');
  client=window.supabase.createClient(projectUrl,publishableKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  widget=window.turnstile.render('#captcha',{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',language:'ja',size:'flexible',callback:t=>{token=t;$('captcha-status').textContent='BOT対策認証完了。';controls();},'expired-callback':()=>{token='';$('captcha-status').textContent='認証期限切れ。';controls();},'error-callback':()=>{token='';$('captcha-status').textContent='認証失敗。';controls();},'timeout-callback':()=>{token='';$('captcha-status').textContent='認証タイムアウト。';controls();}});
  status('準備完了。管理者としてログインしてください。');
 }catch(e){client=null;status('準備に失敗しました。ページを再読み込みしてください。');}
 controls();
})();