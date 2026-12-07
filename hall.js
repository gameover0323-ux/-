'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const base='https://rependcvbsqttqfbflxq.supabase.co',key='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1';
 let reader=null,writer=null,enabled=false,widget=null,token='',session=null,busy=false,submitted=false,blob=null,preview=null,fileJob=0,epoch=0,offset=0,loading=false,urls=[];
 const pageSize=8;
 let reportId=null,reportReady=false,authStarting=false;
 const rulesVersion='2026-12-03-hall-v1';
 const visits=window.hallRecords.records(), chosen=$('hall-visit');
 try{$('display-name').value=localStorage.getItem('izumi_yoshinoya_username_v1')||'';}catch{}
 const pre=new URLSearchParams(location.search).get('visit');
 for(const v of visits)chosen.append(new Option(v.date+' ／ '+v.proposalItems.map(p=>v.items.find(i=>i.menuId===p.menuId)?.name||p.menuId).join('＋'),v.id));
 if(pre&&visits.some(v=>v.id===pre))chosen.value=pre;
 const selection=()=>window.hallRecords.snapshot(visits.find(v=>v.id===chosen.value));
 function courseText(root,row){root.replaceChildren();const title=document.createElement('p');title.textContent='注文日：'+(row.visit_date||row.date||'不明')+' ／ '+({dinein:'店内',takeout:'持ち帰り'}[row.service]||'未記録');root.append(title);const ul=document.createElement('ul');for(const m of (Array.isArray(row.course)?row.course:[])){const li=document.createElement('li');li.textContent=m.name+' × '+m.qty+(m.actual>m.qty?'（実注文 '+m.actual+'）':'');ul.append(li);}root.append(ul);const total=document.createElement('p'),n=row.reference_total??row.total;total.textContent=n==null?'提案時価格：記録なし':'提案時参考合計：'+Number(n).toLocaleString('ja-JP')+'円';root.append(total);}
 function showSelection(){const row=selection();if(row)courseText($('hall-course'),row);else $('hall-course').textContent='対象のフルコース記録がありません。';controls();}
 chosen.addEventListener('change',showSelection);
 let detailRow=null;
 const note=s=>{$('post-status').textContent=s;};
 const pathOK=(id,path)=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)&&path===id+'.jpg';
 function controls(){
  $('form-fields').disabled=!enabled||busy||submitted;
  $('send').disabled=!enabled||busy||submitted||!blob||!selection()||!$('consent').checked||(!session&&!token);
  $('retry').disabled=busy||!!session||widget===null;
  $('report-send').disabled=!reportReady||!reportId||busy||!$('report-reason').value||(!session&&!token);
  $('report-cancel').disabled=busy;
  $('more').disabled=loading;
 }
 function clearGallery(){if($('photo-detail').open)$('photo-detail').close();detailRow=null;$('detail-img').removeAttribute('src');reportId=null;$('report-panel').hidden=true;epoch++;offset=0;loading=false;for(const u of urls)URL.revokeObjectURL(u);urls=[];$('gallery').replaceChildren();$('more').hidden=true;}
 async function gallery(reset=true){
  if(reset)clearGallery();
  if(loading||!reader)return;
  const job=epoch;
  loading=true;controls();$('gallery-status').textContent='公開写真を読み込み中…';
  try{
   let result=await reader.rpc('hall_public_v035',{p_offset:offset});
   if(result.error&&['PGRST202','42883'].includes(result.error.code))result=await reader.rpc('hall_public_v033',{p_offset:offset});
   if(result.error&&['PGRST202','42883'].includes(result.error.code))result=await reader.rpc('hall_public_v032',{p_offset:offset});
   if(job!==epoch)return;
   if(result.error)throw result.error;
   const rows=result.data||[],batch=rows.slice(0,pageSize);
   for(const row of batch){
    if(job!==epoch)return;
    if(!row.published_at||!pathOK(row.photo_id,row.storage_path))continue;
    const article=document.createElement('article');article.className='hall-entry';const picture=document.createElement('button');picture.type='button';picture.className='hall-picture';picture.setAttribute('aria-label','作品を拡大：'+String(row.display_name||'名無し'));article.append(picture);
    try{
     const d=await reader.storage.from('hall-approved-v032').download(row.storage_path,{}, {cache:'no-store'});
     if(job!==epoch)return;
     if(d.error||!d.data||!d.data.size||d.data.size>1048576)continue;
     const bytes=new Uint8Array(await d.data.arrayBuffer());if(job!==epoch)return;
     if(bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)continue;
     window.gamePhotoSafety.inspect(bytes);const u=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));urls.push(u);
     const img=document.createElement('img');img.alt='公開された料理写真';img.style.maxWidth='100%';img.style.height='auto';img.src=u;await img.decode();
     if(job!==epoch)return;
     img.alt='公開された作品';img.className='hall-photo';picture.append(img);
     const badge=document.createElement('p');badge.className='hall-recognition';badge.textContent='◆ 猛者認定';const author=document.createElement('div');author.className='hall-author';window.gamePlayerCard.mount(author,row.profile,row.display_name,{report:()=>openReport(row)});const summary=document.createElement('p');summary.className='hall-summary';summary.textContent=(Array.isArray(row.course)?row.course.map(m=>m.name).join(' ＋ '):'泉おまかせフルコース');article.append(badge,author,summary);
     picture.addEventListener('click',()=>{detailRow=row;$('detail-img').src=u;window.gamePlayerCard.mount($('detail-author'),row.profile,row.display_name,{report:()=>{$('photo-detail').close();openReport(row);}});$('detail-caption').textContent=row.caption||'説明文なし';$('detail-date').textContent='公開日：'+new Date(row.published_at).toLocaleDateString('ja-JP',{timeZone:'Asia/Tokyo'});courseText($('detail-course'),row);$('detail-comment').textContent='管理者の認定コメント：'+(row.admin_comment||'なし');$('photo-detail').showModal();});
     window.gameSocial073?.mount(article,'hall',row.photo_id,reader,()=>session?writer:null);$('gallery').append(article);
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
 $('close-detail').addEventListener('click',()=>$('photo-detail').close());
 $('detail-report').addEventListener('click',()=>{if(detailRow){$('photo-detail').close();openReport(detailRow);}});
 $('more').addEventListener('click',()=>gallery(false));
 $('retry').addEventListener('click',()=>{token='';if(widget!==null)window.turnstile.reset(widget);controls();});
 function setupCaptcha(){
  if(!window.turnstile)throw Error('captcha unavailable');
  widget=window.turnstile.render('#captcha',{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',language:'ja',size:'flexible',callback:t=>{token=t;controls();},'expired-callback':()=>{token='';controls();},'error-callback':()=>{token='';note('認証に失敗しました。やり直してください。');controls();},'timeout-callback':()=>{token='';controls();}});
 }
 async function initWriter(){
  if(writer)return;
  if(authStarting)throw Error('auth busy');
  authStarting=true;
  try{
   const candidate=window.supabase.createClient(base,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'izumi-community-guest-v1'}});
   const s=await candidate.auth.getSession();if(s.error)throw s.error;
   if(s.data.session){const u=await candidate.auth.getUser();if(u.error||u.data.user?.is_anonymous!==true||u.data.user.id!==s.data.session.user.id)throw Error('invalid session');session=s.data.session;}
   if(!session&&widget===null)setupCaptcha();
   writer=candidate;
  }finally{authStarting=false;}
 }
 async function authenticate(){
  if(session)return;
  if(!writer||!token)throw Error('captcha required');
  const t=token;token='';const r=await writer.auth.signInAnonymously({options:{captchaToken:t}});if(r.error)throw r.error;
  if(!r.data.session||r.data.user?.is_anonymous!==true)throw Error('anonymous auth');session=r.data.session;
 }
 async function enablePosting(){
  try{
   const g=await reader.rpc('hall_enabled_v032'),v=await reader.rpc('hall_public_v032',{p_offset:0});
   if(v.error||!Array.isArray(v.data))throw Error('setup');
   reportReady=true;
   if(g.error||g.data!==true)throw Error('closed');
   await initWriter();enabled=true;$('gate').textContent='写真の投稿を受け付けています（公開β版）。';
  }catch{enabled=false;$('gate').textContent='猛者展示室の応募は現在準備中・受付停止中です。公開作品は閲覧できます。';}
  finally{controls();}
 }
 async function openReport(row){
  if(busy)return;
  reportId=row.photo_id;$('report-panel').hidden=false;$('report-target').textContent='対象：'+$('title').textContent+'／'+String(row.display_name||'名無し');
  $('report-reason').value='';$('report-status').textContent='通報の準備中…';busy=true;controls();
  try{
   const v=await reader.rpc('hall_public_v032',{p_offset:0});if(v.error||!Array.isArray(v.data))throw Error('setup');
   reportReady=true;await initWriter();$('report-status').textContent='理由を選び、必要に応じて上のBOT対策認証を済ませてください。';
  }catch{$('report-status').textContent='通報受付の準備ができていません。';reportReady=false;}
  finally{busy=false;controls();$('report-panel').scrollIntoView({block:'nearest'});}
 }
 $('report-reason').addEventListener('change',controls);
 $('report-cancel').addEventListener('click',()=>{if(busy)return;reportId=null;$('report-panel').hidden=true;controls();});
 $('report-send').addEventListener('click',async()=>{
  if(!reportReady||!reportId||busy||!$('report-reason').value||(!session&&!token))return;
  const id=reportId,reason=$('report-reason').value;busy=true;controls();
  try{await authenticate();const r=await writer.rpc('hall_report_v032',{p_id:id,p_reason:reason});if(r.error||r.data!==true)throw r.error||Error('report');
   reportId=null;$('report-status').textContent='通報を受け付けました。管理者が確認します。';
  }catch{$('report-status').textContent='通報できませんでした。受付上限・認証・写真の公開状態をご確認ください。';if(!session&&widget!==null)window.turnstile.reset(widget);}
  finally{busy=false;controls();}
 });
 $('send').addEventListener('click',async()=>{
  if(!enabled||busy||submitted||!blob||!$('consent').checked||(!session&&!token))return;
  const name=$('display-name').value.trim(),caption=$('caption').value;
  if(!name||Array.from(name).length>30||Array.from(caption).length>300){note('投稿者名・説明文を確認してください。');return;}
  if(!window.confirm('この写真を審査に送信しますか？'))return;
  const record=selection();if(!record)return;
  const image=blob;busy=true;controls();let reservation=false;
  try{
   await authenticate();
   const gate=await writer.rpc('hall_enabled_v032');if(gate.error||gate.data!==true){enabled=false;note('現在、投稿受付は停止しています。');return;}
   note('投稿を予約しています…');
   reservation=true;
   const r=await writer.rpc('hall_reserve_v032',{p_visit:record.visit,p_date:record.date,p_service:record.service,p_course:record.course,p_proposed_at:record.proposedAt,p_total:record.total,p_display_name:name,p_caption:caption,p_rules:rulesVersion});if(r.error)throw r.error;
   const id=r.data?.photo_id,path=r.data?.storage_path;
   const uid=session.user.id;
   if(!pathOK(id,id+'.jpg')||path!==uid+'/'+id+'.jpg')throw Error('invalid reservation');
   note('写真を送信しています…');
   const u=await writer.storage.from('hall-pending-v032').upload(path,image,{contentType:'image/jpeg',upsert:false,cacheControl:'0'});if(u.error)throw u.error;
   const f=await writer.rpc('hall_finish_v032',{p_id:id});if(f.error||f.data!==true)throw f.error||Error('confirmation');
   void writer.rpc('mochi_reward_self_v055').then(()=>{},()=>{});
   submitted=true;resetFile();note('投稿を受け付けました。管理者の審査をお待ちください。まだ一般公開されていません。');
  }catch(e){if(reservation){submitted=true;note('受付を確認できませんでした。予約や写真が残っている場合があるので連続投稿はせず、管理者へお知らせください。');}else{note('認証に失敗しました。やり直してください。');if(widget!==null)window.turnstile.reset(widget);}}
  finally{busy=false;controls();}
 });
 async function init(){
  try{
   if(!window.supabase?.createClient)throw Error('SDK');
   reader=window.supabase.createClient(base,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'izumi-community-reader-v1'}});
   controls();await Promise.all([gallery(),enablePosting()]);
  }catch{$('gallery-status').textContent='通信の準備に失敗しました。';$('gate').textContent='投稿受付停止中。';enabled=false;controls();}
 }
 showSelection();init();
})();
