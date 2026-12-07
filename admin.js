'use strict';
(() => {
 const $=id=>document.getElementById(id), el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
 const base='https://rependcvbsqttqfbflxq.supabase.co',key='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1';
 const tabs=[['todo','要対応'],['menu','料理写真'],['mochi','もちフォト'],['hall','猛者展示室'],['profile','プロフィール'],['report','通報'],['mind','AI泉育成室'],['news','ニュース管理'],['extra','外食・自炊'],['contact','問い合わせ'],['social','コメント審査'],['settings','設定']];
 const labels={pending:'審査待ち',approved:'承認・非公開',rejected:'却下',hidden:'非公開',public:'公開中',incomplete:'送信未確認',report:'未対応通報'};
 const reason={rights:'権利・個人情報',removal:'削除希望',inappropriate:'不適切・迷惑行為',other:'その他'};
 let titleWindowReady=false,mindAdmin=null,newsAdmin=null,extraAdmin=null,contactAdmin=null,contactCount=null,socialAdmin=null,socialCounts=null,socialCountSerial=0;
 let client,widget=null,token='',admin=false,busy=false,loadingImage=false,tab='todo',limit=30,selected=null,serial=0,blob=null,url=null,all=[],errors=[],gate=null,publications=new Map(),representatives=new Map(),purgeReady=false,menus=new Map();
 const say=(s,error=false)=>{$('notice').hidden=!s;$('notice').textContent=s;$('notice').dataset.error=String(error);};
 const status=s=>$('status').textContent=s;
 const msg=e=>String(e?.message||e?.code||'不明なエラー').slice(0,170);
 async function rpc(n,a={}){const r=await client.rpc(n,a);if(r.error)throw r.error;return r.data;}
 async function refreshSocialCounts(){if(!admin)return;const j=++socialCountSerial;try{const d=await rpc('social_admin_counts_v075');if(!d||!['pending','reports','total'].every(k=>Number.isSafeInteger(d[k])&&d[k]>=0))throw Error('Invalid count');if(j!==socialCountSerial||!admin)return;socialCounts=d;}catch{if(j!==socialCountSerial||!admin)return;socialCounts=null;}if(j===socialCountSerial&&admin){const b=$('social-tab-count');if(b){b.textContent=socialCounts===null?'—':String(socialCounts.total);b.parentElement.title=socialCounts===null?'件数を取得できません':'審査待ち '+socialCounts.pending+'件／未対応通報 '+socialCounts.reports+'件';}const detail=$('social-admin-counts');if(detail)detail.textContent=socialCounts===null?'件数を取得できません。追加SQLの設定・通信を確認してください。':'審査待ち '+socialCounts.pending+'件 ／ 未対応通報 '+socialCounts.reports+'件';}}
 async function get(q){const r=await q;if(r.error)throw r.error;return r.data;}
 async function exact(n,a,want){const result=await rpc(n,a);if(result!==want)throw Error(n+' の応答が一致しません');}
 function controls(){$('sign-in').disabled=!client||!token||busy||admin;$('retry').disabled=busy||admin||widget===null;$('login-panel').hidden=admin;$('console').hidden=!admin;$('logout').disabled=busy;$('refresh').disabled=busy;$('filter').disabled=busy;$('toggle-hall').disabled=busy||gate===null;$('title-window-save').disabled=busy||!admin||!titleWindowReady;$('next').disabled=busy||loadingImage;for(const b of document.querySelectorAll('#tabs button,#queue-list button,#actions button,#advanced button,#more'))b.disabled=busy||b.dataset.blocked==='true';}
 function reset(){token='';if(widget!==null)window.turnstile.reset(widget);controls();}
 function clearDetail(){serial++;selected=null;blob=null;loadingImage=false;if($('zoom').open)$('zoom').close();if(url)URL.revokeObjectURL(url);url=null;$('image').removeAttribute('src');$('zoom-image').removeAttribute('src');$('image-button').hidden=true;$('detail').hidden=true;$('detail-content').replaceChildren();$('actions').replaceChildren();$('advanced').replaceChildren();$('comment').value='';}
 function state(r){if(r.kind==='report')return 'report';if(r.kind==='profile')return r.review_state==='approved'?'public':r.review_state;if(r.kind==='hall')return r.published_at?'public':r.state==='pending'&&!r.submitted_at?'incomplete':r.state;return r.status==='approved'&&publications.get(r.id)?.published_at?'public':r.status;}
 function todo(r){const s=state(r);return r.kind==='report'||s==='pending'||(r.kind!=='profile'&&['approved','incomplete'].includes(s));}
 function name(r){return r.kind==='profile'?(r.draft?.name||r.approved?.name||'名無し'):r.kind==='report'?(r.target?.display_name||'対象なし'):r.display_name||'名無し';}
 function title(r){return r.kind==='menu'?(menus.get(r.menu_id)||r.menu_id||'料理写真'):r.kind==='mochi'?'もちフォト':r.kind==='hall'?'猛者展示室':r.kind==='profile'?'プロフィール':'通報：'+(reason[r.reason]||r.reason);}
 const idOf=r=>r.kind+':'+(r.id||r.user_id);
 const dateOf=r=>r.updated_at||r.created_at||'';
 function sort(a,b){const rank=r=>r.kind==='report'?0:state(r)==='pending'?1:state(r)==='approved'?2:state(r)==='incomplete'?3:4;return rank(a)-rank(b)||String(dateOf(a)).localeCompare(String(dateOf(b)))||idOf(a).localeCompare(idOf(b));}
 function visible(){return all.filter(r=>tab==='todo'?todo(r):r.kind===tab).filter(r=>tab==='todo'||tab==='report'||$('filter').value==='all'||($('filter').value==='todo'?todo(r):state(r)===$('filter').value)).sort(sort);}
 function renderTabs(){$('tabs').replaceChildren();for(const [id,label] of tabs){const b=el('button');b.type='button';b.setAttribute('aria-pressed',String(tab===id));b.append(el('span',label));if(id==='contact'){b.append(el('strong',contactCount===null?' —':String(contactCount)));}else if(id==='social'){const count=el('strong',socialCounts===null?'—':String(socialCounts.total));count.id='social-tab-count';b.title=socialCounts===null?'件数未取得':'審査待ち '+socialCounts.pending+'件／未対応通報 '+socialCounts.reports+'件';b.append(count);}else if(id!=='settings'&&id!=='mind'&&id!=='news'&&id!=='extra'){const n=all.filter(r=>todo(r)&&(id==='todo'||r.kind===id)).length;b.append(el('strong',errors.length?' '+n+'*':String(n)));}b.onclick=()=>{if(busy)return;tab=id;limit=30;$('filter').value='todo';clearDetail();render();autoSelect();};$('tabs').append(b);}}
 function render(){renderTabs();$('settings').hidden=tab!=='settings';$('queue').hidden=['settings','mind','news','extra','contact','social'].includes(tab);$('social-admin-panel').hidden=tab!=='social';if(tab==='social'&&admin)socialAdmin?.show();else socialAdmin?.hide();$('contact-admin-panel').hidden=tab!=='contact';if(tab==='contact'&&admin)contactAdmin?.show();else contactAdmin?.hide();$('extra-admin').hidden=tab!=='extra';if(tab==='extra'&&admin)extraAdmin?.show();else extraAdmin?.hide();$('news-admin').hidden=tab!=='news';if(tab==='news'&&admin)newsAdmin?.show();else newsAdmin?.hide();$('mind-admin').hidden=tab!=='mind';if(tab==='mind'&&admin)mindAdmin?.show();else mindAdmin?.hide();$('filter').hidden=['todo','report'].includes(tab);$('filter').previousElementSibling.hidden=$('filter').hidden;$('queue-title').textContent=tabs.find(x=>x[0]===tab)?.[1]||'';$('hall-gate').textContent=gate===null?'受付状態：取得失敗':gate?'猛者展示室：受付中':'猛者展示室：受付停止中';const rows=visible();$('queue-count').textContent=rows.length+'件';$('queue-list').replaceChildren();if(!rows.length)$('queue-list').append(el('p',errors.length?'表示できる対象はありません（一部取得失敗）。':'対象はありません。','muted'));
  for(const r of rows.slice(0,limit)){const b=el('button',undefined,'admin-row');b.type='button';b.setAttribute('aria-current',String(selected&&idOf(selected)===idOf(r)));const txt=el('span',title(r)+' ／ '+name(r));txt.append(el('small',dateOf(r)?new Date(dateOf(r)).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'}):''));b.append(txt,el('b',labels[state(r)]||state(r),'admin-state'));b.onclick=()=>select(r,true);$('queue-list').append(b);}$('more').hidden=rows.length<=limit;controls();}
 async function load(){
  const keep=selected&&idOf(selected);clearDetail();all=[];errors=[];gate=null;purgeReady=false;publications=new Map();representatives=new Map();
  const jobs=[
   ['称号期間',async()=>{titleWindowReady=false;try{const w=await rpc('title_window_get_v035');titleWindowReady=true;const day=s=>new Date(s).toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'});$('title-window-start').value=w.start?day(w.start):'';$('title-window-end').value=w.end?day(new Date(new Date(w.end).getTime()-1).toISOString()):'';$('title-window-status').textContent=w.start?'設定済み':'未設定（期間称号は解放されません）';}catch(e){$('title-window-status').textContent='称号期間を取得できません。SQL設定を確認してください。';throw e;}return [];}],
   ['写真',async()=>{const [rows,p,m,ready]=await Promise.all([get(client.from('photo_submissions').select('id,user_id,menu_id,storage_path,caption,status,display_name,photo_type,created_at').order('created_at',{ascending:false}).limit(300)).catch(e=>{if(e?.code!=='42501')throw e;return get(client.from('photo_submissions').select('id,menu_id,storage_path,caption,status,display_name,photo_type,created_at').order('created_at',{ascending:false}).limit(300));}),get(client.from('published_menu_photos').select('photo_id,menu_id,storage_path,published_at').limit(300)),rpc('get_menu_photo_representatives'),rpc('menu_photo_purge_ready')]);publications=new Map(p.map(x=>[x.photo_id,x]));representatives=new Map(m.map(x=>[x.menu_id,x.photo_id]));purgeReady=ready===true;return rows.filter(r=>['menu','mochi'].includes(r.photo_type)).map(r=>({...r,kind:r.photo_type}));}],
   ['猛者',async()=> (await rpc('hall_list_admin_v032')).map(r=>({...r,kind:'hall'}))],
   ['プロフィール',async()=> (await rpc('player_admin_list_v033')).map(r=>({...r,kind:'profile'}))],
   ['料理・もち通報',async()=> (await rpc('list_menu_photo_reports_v029')).map(r=>({...r,kind:'report',source:'photo'}))],
   ['猛者通報',async()=> (await rpc('hall_reports_admin_v032')).map(r=>({...r,kind:'report',source:'hall'}))],
   ['受付設定',async()=>{gate=await rpc('hall_enabled_v032');return [];}]
  ];
  const socialCountJob=refreshSocialCounts();const countJob=rpc('contact_admin_count_v071').then(n=>{contactCount=n;}).catch(()=>{contactCount=null;});const results=await Promise.allSettled(jobs.map(x=>x[1]()));await Promise.all([countJob,socialCountJob]);for(let i=0;i<results.length;i++){const r=results[i];if(r.status==='fulfilled')all.push(...r.value);else errors.push(jobs[i][0]+': '+msg(r.reason));}
  for(const r of all.filter(x=>x.kind==='report'))r.target=all.find(x=>x.id===r.photo_id&&(r.source==='hall'?x.kind==='hall':['menu','mochi'].includes(x.kind)));
  $('last-refresh').textContent=new Date().toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'});render();return keep;
 }
 function addText(root,label,value){const p=el('p');p.append(el('strong',label+'：'),document.createTextNode(value==null||value===''?'なし':String(value)));root.append(p);}
 function action(root,label,fn,opts={}){const b=el('button',label,opts.primary?'primary':'quiet');b.type='button';if(opts.disabled)b.dataset.blocked='true';b.onclick=()=>run(fn);root.append(b);}
 function advanced(){const d=el('details');d.append(el('summary','詳細操作・非公開・削除'));$('advanced').append(d);return d;}
 function renderActions(){
  const r=selected,root=$('actions');root.replaceChildren();$('advanced').replaceChildren();if(!r)return;
  const s=state(r),img=!!blob&&!loadingImage;
  if(r.kind==='report'){action(root,'通報を対応済みにする',()=>resolveReport(r),{primary:true});if(r.target)action(root,'対象投稿を開く',async()=>{tab=r.target.kind;$('filter').value='all';render();await select(r.target,true);});const targetUser=r.target?.user_id||r.target?.storage_path?.split('/')[0];const p=all.find(x=>x.kind==='profile'&&x.user_id===targetUser);if(p)action(root,'投稿者プロフィールを開く',async()=>{tab='profile';$('filter').value='all';render();await select(p,true);});controls();return;}
  if(r.kind==='profile'){
   if(s==='pending'){action(root,'承認して公開・次へ',()=>profileDecision(r,'approve'),{primary:true});action(root,'見送り・次へ',()=>profileDecision(r,'reject'));}
   if(r.approved||r.draft)action(advanced(),'プロフィールを非公開にする',()=>profileDecision(r,'hide'));controls();return;
  }
  if(s==='pending'||s==='approved'){
   action(root,r.kind==='hall'?'猛者認定・公開して次へ':'承認して公開・次へ',()=>publish(r,false),{primary:true,disabled:!img});
   if(r.kind==='menu')action(root,'公開＋代表画像に採用',()=>publish(r,true),{disabled:!img});
   if(s==='pending')action(root,'承認のみ（非公開）',()=>approveOnly(r),{disabled:!img});
  }
  if(['pending','approved','incomplete'].includes(s)&&!(r.kind!=='hall'&&publications.has(r.id)))action(root,'却下・次へ',()=>reject(r));
  const d=advanced();
  if(s==='public'){
   action(d,'非公開にする',()=>hide(r));
   if(r.kind==='menu'){const isMain=representatives.get(r.menu_id)===r.id;action(d,isMain?'代表画像を解除':'代表画像に採用',()=>represent(r,!isMain),{disabled:!isMain&&!img});}
  }
  if(r.kind!=='hall'&&r.status==='approved'&&publications.has(r.id)&&purgeReady)action(d,'公開・代表画像を取り消して却下',()=>preparePurge(r));
  if(s==='rejected'&&(r.kind==='hall'||purgeReady))action(d,'完全削除（元に戻せません）',()=>purge(r));
  controls();
 }
 async function select(r,scroll=false){
  clearDetail();selected=r;const job=serial;$('detail').hidden=false;$('detail-title').textContent=title(r);$('detail-state').textContent=(labels[state(r)]||state(r))+' ／ '+name(r)+(r.kind==='profile'&&r.approved&&r.review_state!=='approved'?' ／ 以前の承認済みプロフィールは公開中':'');$('comment-box').hidden=r.kind!=='hall';$('criteria').hidden=r.kind==='report';$('image-status').textContent='';const content=$('detail-content');
  if(r.kind==='profile'){const p=r.draft||r.approved;const holder=el('div');window.gamePlayerCard.mount(holder,p,'名無し');content.append(holder);addText(content,'自己紹介',p?.bio);const line=el('p');line.append(el('strong','希望称号：'),window.gamePlayerCard.titleLine(window.gamePlayerCard.slots(p)));content.append(line);if(r.approved&&r.draft&&JSON.stringify(r.approved)!==JSON.stringify(r.draft)){const d=el('details');d.append(el('summary','以前の公開プロフィール'));addText(d,'名前',r.approved.name);addText(d,'自己紹介',r.approved.bio);content.append(d);}}
  else if(r.kind==='report'){addText(content,'理由',reason[r.reason]||r.reason);addText(content,'対象',r.target?title(r.target)+' ／ '+name(r.target):r.photo_id);addText(content,'受理日時',r.created_at);content.append(el('p','対象を確認した上で、必要に応じて非公開・削除してください。対応済み操作だけでは投稿は削除されません。','muted'));}
  else{
   addText(content,'投稿者',name(r));addText(content,'説明文',r.caption);addText(content,'投稿日時',r.created_at?new Date(r.created_at).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'}):'');
   if(r.kind==='hall'){addText(content,'来店日',r.visit_date);addText(content,'参考価格',r.reference_total==null?'記録なし':r.reference_total+'円');const ul=el('ul');for(const m of r.course||[])ul.append(el('li',m.name+' ['+m.menuId+'] × '+m.qty+' ／ 注文申告 '+m.actual));content.append(ul);$('comment').value=r.admin_comment||'';}
   loadingImage=true;$('image-status').textContent='画像を安全確認中…';
  }
  render();renderActions();if(scroll)$('detail').scrollIntoView({block:'start'});
  if(!loadingImage)return;
  try{
   const bucket=r.kind==='hall'?'hall-pending-v032':'menu-photos-pending',path=r.kind==='hall'?r.user_id+'/'+r.id+'.jpg':r.storage_path;
   const raw=await get(client.storage.from(bucket).download(path,{}, {cache:'no-store'}));const safe=await window.gamePhotoSafety.normalize(raw);if(job!==serial||!admin)return;
   blob=safe.blob;url=URL.createObjectURL(blob);$('image').src=url;await $('image').decode();if(job!==serial)return;$('image-button').hidden=false;$('image-status').textContent='JPEG検査・再変換済み：'+safe.width+' × '+safe.height+'px。内容は目視確認してください。';
  }catch(e){if(job===serial){blob=null;$('image-status').textContent='画像を確認できません。承認・公開はできません。';}}
  finally{if(job===serial){loadingImage=false;renderActions();}}
 }
 function autoSelect(){const rows=visible();if(!selected&&rows.length&&tab!=='settings')return select(rows[0]);}
 async function refreshAfter(r,stay=false){const old=idOf(r);await load();const current=all.find(x=>idOf(x)===old);if(stay&&current){await select(current);return;}const next=visible().find(x=>idOf(x)!==old&&todo(x));if(next){await select(next);$('detail').scrollIntoView({block:'start'});}else{$('queue').scrollIntoView({block:'nearest'});}}
 async function run(fn){if(busy||!admin)return;busy=true;controls();try{await fn();}catch(e){say('処理できませんでした：'+msg(e)+'。途中まで反映された可能性があります。一覧を更新して確認してください。',true);await load();}finally{busy=false;controls();}}
 async function approve(r){if(!blob||loadingImage||selected!==r)throw Error('画像確認が必要です');if(r.kind==='hall')await exact('hall_decide_v032',{p_id:r.id,p_action:'approve',p_comment:''},true);else await exact('review_menu_photo_admin',{p_id:r.id,p_decision:'approved'},'approved');}
 async function approveOnly(r){if(!confirm('作品・投稿名・説明文を確認しましたか？ 承認だけでは公開されません。'))return;await approve(r);await refreshAfter(r,true);say('承認しました。まだ非公開です。');}
 async function copyVerified(bucket,path,source){const b=client.storage.from(bucket);let copy;try{copy=await get(b.download(path,{}, {cache:'no-store'}));}catch{const upload=await b.upload(path,source,{contentType:'image/jpeg',upsert:false,cacheControl:'0'});try{copy=await get(b.download(path,{}, {cache:'no-store'}));}catch(e){throw upload.error||e;}}
  if(!copy||!copy.size||copy.size>1048576)throw Error('公開画像の容量不正');const a=new Uint8Array(await source.arrayBuffer()),c=new Uint8Array(await copy.arrayBuffer());if(a.length!==c.length||!a.every((v,i)=>v===c[i]))throw Error('公開用画像と今回の検査画像が一致しません。旧管理画面で確認してください');}
 async function publish(r,main){if(selected!==r||!blob||loadingImage||!['pending','approved'].includes(state(r)))throw Error('画像確認が必要です');if(!confirm((main?'代表画像への採用を含めて、':'')+'作品・投稿者名・説明文を確認し、一般公開しますか？'))return;const source=blob,comment=$('comment').value;
  if(state(r)==='pending')await approve(r);
  if(r.kind==='hall'){await copyVerified('hall-approved-v032',r.id+'.jpg',source);await exact('hall_decide_v032',{p_id:r.id,p_action:'publish',p_comment:comment},true);}
  else{const path=await rpc(r.kind==='mochi'?'prepare_mochi_photo_publication':'prepare_menu_photo_publication',{p_id:r.id});if(path!==r.id+'.jpg')throw Error('公開パス不正');await copyVerified('menu-photos-approved',path,source);await exact(r.kind==='mochi'?'set_mochi_photo_publication':'set_menu_photo_publication',{p_id:r.id,p_publish:true},true);if(main)await exact('set_menu_photo_representative',{p_id:r.id,p_select:true},true);}
  await refreshAfter(r);say('公開しました。'+(main?'代表画像に採用しました。':'')+' 次の対象を表示します。');
 }
 async function reject(r){if(!confirm('この投稿を却下しますか？ 写真はまだ削除されません。'))return;if(r.kind==='hall')await exact('hall_decide_v032',{p_id:r.id,p_action:'reject',p_comment:''},true);else await exact('review_menu_photo_admin',{p_id:r.id,p_decision:'rejected'},'rejected');await refreshAfter(r);say('却下しました。');}
 async function hide(r){if(!confirm('公開を取り消しますか？ 料理写真は代表画像も解除されます。'))return;if(r.kind==='hall')await exact('hall_decide_v032',{p_id:r.id,p_action:'hide',p_comment:''},true);else await exact(r.kind==='mochi'?'set_mochi_photo_publication':'set_menu_photo_publication',{p_id:r.id,p_publish:false},false);await refreshAfter(r,true);say('非公開にしました。');}
 async function represent(r,choose){if(!confirm(choose?'代表画像に採用しますか？ 既存の代表画像は差し替わります。':'代表画像の採用を解除しますか？'))return;await exact('set_menu_photo_representative',{p_id:r.id,p_select:choose},choose);await refreshAfter(r,true);say(choose?'代表画像に採用しました。':'代表画像を解除しました。');}
 async function preparePurge(r){if(!confirm('公開と代表画像を取り消し、却下に変更しますか？'))return;await exact('prepare_menu_photo_purge_admin',{p_id:r.id},true);await refreshAfter(r,true);say('却下しました。完全削除が可能です。');}
 async function purge(r){if(state(r)!=='rejected'||!confirm('写真と投稿記録を完全削除しますか？ 元に戻せません。'))return;const hall=r.kind==='hall';for(const [bucket,path] of [[hall?'hall-pending-v032':'menu-photos-pending',hall?r.user_id+'/'+r.id+'.jpg':r.storage_path],[hall?'hall-approved-v032':'menu-photos-approved',r.id+'.jpg']])await get(client.storage.from(bucket).remove([path]));if(hall)await exact('hall_decide_v032',{p_id:r.id,p_action:'purge',p_comment:''},true);else await exact('purge_rejected_menu_photo_admin',{p_id:r.id},true);await refreshAfter(r);say('完全削除しました。');}
 async function profileDecision(r,a){if(!confirm(a==='approve'?'名前・自己紹介・もち・称号を確認し、公開しますか？':a==='reject'?'変更申請を見送りますか？':'プロフィールを取り下げますか？'))return;await exact('player_admin_decide_v033',{p_user:r.user_id,p_action:a,p_expected:r.updated_at},true);await refreshAfter(r,a==='hide');say(a==='approve'?'プロフィールを承認しました。':a==='reject'?'変更申請を見送りました。':'プロフィールを非公開にしました。');}
 async function resolveReport(r){if(!confirm('この通報を対応済みにしますか？ 投稿は自動削除されません。'))return;await exact(r.source==='hall'?'hall_resolve_v032':'resolve_menu_photo_report_v029',{p_id:r.id},true);await refreshAfter(r);say('通報を対応済みにしました。');}
 $('filter').onchange=()=>{clearDetail();limit=30;render();autoSelect();};
 $('more').onclick=()=>{limit+=30;render();};
 $('next').onclick=()=>{const rows=visible(),i=rows.findIndex(r=>selected&&idOf(r)===idOf(selected));if(rows.length)select(rows[(i+1)%rows.length],true);};
 $('refresh').onclick=()=>run(async()=>{if(tab==='mind'){await mindAdmin?.refresh();return;}if(tab==='news'){await newsAdmin?.refresh();return;}if(tab==='extra'){await extraAdmin?.refresh();return;}if(tab==='social'){await socialAdmin?.refresh();return;}const keep=await load(),r=all.find(x=>idOf(x)===keep);if(r)await select(r);else await autoSelect();say(errors.length?'一部の一覧を取得できませんでした：\n'+errors.join('\n'):'一覧を更新しました。',!!errors.length);});
 $('title-window-save').onclick=()=>run(async()=>{const a=$('title-window-start').value,b=$('title-window-end').value;if(!a||!b||a>b)throw Error('開始日と終了日を確認してください');const end=new Date(b+'T00:00:00+09:00');end.setTime(end.getTime()+86400000);if(!confirm('期間限定称号の対象期間を変更しますか？'))return;await exact('title_window_set_v035',{p_start:new Date(a+'T00:00:00+09:00').toISOString(),p_end:end.toISOString()},true);await load();say('称号対象期間を設定しました。');});
 $('toggle-hall').onclick=()=>run(async()=>{if(gate===null||!confirm(gate?'受付を停止しますか？':'猛者展示室の受付を開始しますか？'))return;await exact('hall_set_gate_v032',{p_enabled:!gate},!gate);await load();say('受付設定を変更しました。');});
 $('image-button').onclick=()=>{if(url){$('zoom-image').src=url;$('zoom').showModal();}};$('close-zoom').onclick=()=>$('zoom').close();
 $('retry').onclick=reset;
 $('login').onsubmit=async e=>{e.preventDefault();if(!token||busy||!client)return;busy=true;controls();const captchaToken=token;token='';const password=$('password').value;$('password').value='';try{const r=await client.auth.signInWithPassword({email:$('email').value.trim(),password,options:{captchaToken}});if(r.error)throw r.error;if(await rpc('hall_admin_v032')!==true)throw Error('管理者権限がありません');admin=true;status('管理者認証成功。');try{const data=await fetch('./data/menus.json?v=023',{cache:'no-cache'}).then(r=>r.json());menus=new Map(data.menus.map(m=>[m.id,m.name]));}catch{}await load();await autoSelect();say(errors.length?'一部取得失敗：\n'+errors.join('\n'):'審査待ちから確認できます。',!!errors.length);}
 catch(e){admin=false;clearDetail();all=[];await client.auth.signOut({scope:'local'}).catch(()=>{});status('ログイン失敗：'+msg(e));reset();}finally{busy=false;controls();}};
 $('logout').onclick=()=>run(async()=>{const r=await client.auth.signOut({scope:'local'});if(r.error)throw r.error;admin=false;mindAdmin?.hide();newsAdmin?.hide();extraAdmin?.hide();contactAdmin?.hide();socialAdmin?.hide();contactCount=null;socialCounts=null;socialCountSerial++;$('social-admin-counts').textContent='件数未取得';clearDetail();all=[];errors=[];publications.clear();representatives.clear();$('queue-list').replaceChildren();$('tabs').replaceChildren();say('');status('ログアウトしました。');reset();});
 setInterval(()=>{if(admin&&!busy&&!document.hidden)void refreshSocialCounts();},60000);document.addEventListener('visibilitychange',()=>{if(admin&&!busy&&!document.hidden)void refreshSocialCounts();});
 try{socialAdmin=window.socialAdmin073?.mount(document,rpc,refreshSocialCounts);contactAdmin=window.contactAdmin072?.mount(document,rpc,n=>{contactCount=n;renderTabs();});extraAdmin=window.extraMealAdmin?.mount(document,rpc);newsAdmin=window.edelNewsAdmin?.mount(document,rpc);mindAdmin=window.edelFeedbackAdmin?.mount(document,rpc);client=window.supabase.createClient(base,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'izumi-admin-console-v034'}});widget=window.turnstile.render('#captcha',{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',language:'ja',size:'flexible',callback:t=>{token=t;controls();},'expired-callback':()=>{token='';controls();},'error-callback':()=>{token='';controls();status('BOT対策認証に失敗しました。');},'timeout-callback':()=>{token='';controls();}});status('管理者としてログインしてください。');}catch{status('認証の準備に失敗しました。再読み込みしてください。');}controls();
})();