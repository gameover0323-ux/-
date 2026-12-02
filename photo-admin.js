'use strict';
(() => {
 const $=id=>document.getElementById(id);
 let client=null,widget=null,token='',busy=false,signedIn=false,admin=false,working=false,rows=[],menus=new Map(),selected=null,url=null,serial=0,imageOK=false;
 const status=s=>$('test-status').textContent=s;
 const note=s=>$('review-status').textContent=s;
 const err=e=>String(e?.code||e?.statusCode||e?.message||'unknown').slice(0,180);
 const labels={pending:'審査待ち',approved:'承認済み（非公開）',rejected:'却下済み'};
 const title=r=>menus.get(r.menu_id)||r.menu_id||'商品指定なし';
 function controls(){
  $('admin').disabled=!client||!token||busy||signedIn;
  $('retry').disabled=widget===null||busy||signedIn;
  $('logout').disabled=!client||busy||working||!signedIn;
  $('review-panel').hidden=!admin;
  for(const k of ['refresh','filter','submissions'])$(k).disabled=!admin||working;
  $('enlarge').disabled=!admin||!imageOK||working;
  $('approve').disabled=!admin||working||!imageOK||selected?.status!=='pending';
  $('reject').disabled=!admin||working||!['pending','approved'].includes(selected?.status);
  $('reject').textContent=selected?.status==='approved'?'承認を取り消す（却下）':'却下する';
  $('purge').hidden=selected?.status!=='rejected';
  $('purge').disabled=!admin||working||selected?.status!=='rejected';
 }
 function reset(){token='';$('captcha-status').textContent='BOT対策認証を確認中…';if(widget!==null)window.turnstile.reset(widget);controls();}
 function clearImage(){
  serial++;imageOK=false;
  if($('zoom').open)$('zoom').close();
  for(const k of ['photo','large-photo'])$(k).removeAttribute('src');
  $('photo').hidden=true;$('photo').style.display='none';
  if(url)URL.revokeObjectURL(url);url=null;
 }
 function clearAll(){clearImage();rows=[];selected=null;$('submissions').replaceChildren();$('detail').hidden=true;$('counts').textContent='';$('image-status').textContent='';note('');}
 async function list(){
  if(!admin||working)return;
  working=true;clearAll();controls();note('投稿一覧を取得中…');
  try{
   try{const res=await fetch('./data/menus.json',{cache:'no-cache'});if(res.ok){const d=await res.json();menus=new Map(d.menus.map(m=>[m.id,m.name+(m.priceUnit?'（'+m.priceUnit+'）':'')]));}}catch{}
   const r=await client.from('photo_submissions').select('id,menu_id,storage_path,caption,status,display_name,photo_type,created_at').order('created_at',{ascending:false}).limit(300);
   if(r.error)throw r.error;rows=r.data||[];note('一覧を取得しました。');
  }catch(e){note('一覧取得失敗（'+err(e)+'）');}
  finally{working=false;renderOptions();controls();}
 }
 function renderOptions(){
  clearImage();selected=null;$('detail').hidden=true;
  const counts=['pending','approved','rejected'].map(k=>labels[k]+' '+rows.filter(r=>r.status===k).length+'件').join(' / ');
  $('counts').textContent=counts;
  const f=$('filter').value,visible=rows.filter(r=>f==='all'||r.status===f);
  $('submissions').replaceChildren(new Option('投稿を選択してください',''),...visible.map(r=>new Option(title(r)+' / '+(r.display_name||'名前なし')+' / '+(labels[r.status]||r.status),r.id)));
  $('submissions').value='';controls();
 }
 async function show(){
  if(!admin||working)return;
  clearImage();selected=rows.find(r=>r.id===$('submissions').value)||null;
  $('detail').hidden=!selected;controls();if(!selected)return;
  const row=selected,job=serial;
  $('menu-name').textContent=title(row)+' / '+(labels[row.status]||row.status);
  $('author').textContent='投稿者：'+(row.display_name||'名前なし');
  $('date').textContent='投稿日時：'+new Date(row.created_at).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'});
  $('caption-text').textContent=row.caption||'説明文なし';
  $('image-status').textContent='画像を読み込み中…';
  try{
   const result=await client.storage.from('menu-photos-pending').download(row.storage_path,{}, {cache:'no-store'});
   if(job!==serial||!admin)return;
   if(result.error)throw result.error;
   if(!result.data||result.data.size>1048576||result.data.size===0)throw Error('invalid image size');
   const bytes=new Uint8Array(await result.data.arrayBuffer());
   if(job!==serial||!admin)return;
   if(bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)throw Error('not JPEG');
   url=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
   $('photo').src=url;await $('photo').decode();
   if(job!==serial||!admin)return;
   imageOK=true;$('photo').hidden=false;$('photo').style.display='block';
   $('image-status').textContent='画像を取得しました。';
  }catch(e){if(job===serial){clearImage();$('image-status').textContent='画像取得失敗・未送信の可能性（'+err(e)+'）。承認はできません。';}}
  finally{controls();}
 }
 async function decide(action){
  if(!admin||working||!selected)return;
  if(action==='approved'&&(selected.status!=='pending'||!imageOK))return;
  if(action==='rejected'&&!['pending','approved'].includes(selected.status))return;
  if(!['approved','rejected'].includes(action))return;
  const row=selected;if(!window.confirm(action==='approved'?'この写真を承認しますか？（まだ一般公開されません）':row.status==='approved'?'承認を取り消して却下しますか？（画像はまだ削除しません）':'この投稿を却下しますか？（画像はまだ削除しません）'))return;
  working=true;controls();note('審査結果を保存中…');
  try{
   const r=await client.rpc('review_menu_photo_admin',{p_id:row.id,p_decision:action});
   if(r.error)throw r.error;if(r.data!==action)throw Error('unexpected result');
   row.status=action;renderOptions();note('成功：'+labels[action]+'として保存しました。');
  }catch(e){note('審査保存失敗（'+err(e)+'）。一覧を更新して確認してください。');}
  finally{working=false;controls();}
 }
 async function purge(){
  if(!admin||working||selected?.status!=='rejected')return;
  const row=selected;
  if(!window.confirm('「'+title(row)+'」の却下済み写真と投稿記録を削除しますか？ 元に戻せません。'))return;
  working=true;controls();note('削除中…');
  let stage='画像の削除';
  try{
   const gone=await client.storage.from('menu-photos-pending').remove([row.storage_path]);
   if(gone.error)throw gone.error;
   stage='投稿記録の削除';
   const r=await client.rpc('purge_rejected_menu_photo_admin',{p_id:row.id});
   if(r.error)throw r.error;if(r.data!==true)throw Error('unexpected result');
   rows=rows.filter(x=>x.id!==row.id);renderOptions();note('成功：写真と投稿記録を削除しました。');
  }catch(e){note(stage+'に失敗（'+err(e)+'）。一覧を更新し、却下済みの同じ投稿を確認してください。画像だけ削除済みの場合もあります。');}
  finally{working=false;controls();}
 }
 $('purge').addEventListener('click',purge);
 $('refresh').addEventListener('click',list);
 $('filter').addEventListener('change',renderOptions);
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
  client=window.supabase.createClient('https://rependcvbsqttqfbflxq.supabase.co','sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1',{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  widget=window.turnstile.render('#captcha',{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',language:'ja',size:'flexible',callback:t=>{token=t;$('captcha-status').textContent='BOT対策認証完了。';controls();},'expired-callback':()=>{token='';$('captcha-status').textContent='認証期限切れ。';controls();},'error-callback':()=>{token='';$('captcha-status').textContent='認証失敗。';controls();},'timeout-callback':()=>{token='';$('captcha-status').textContent='認証タイムアウト。';controls();}});
  status('準備完了。管理者としてログインしてください。');
 }catch(e){client=null;status('準備に失敗しました。ページを再読み込みしてください。');}
 controls();
})();