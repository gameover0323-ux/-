'use strict';
(() => {
 const $=id=>document.getElementById(id),base='https://rependcvbsqttqfbflxq.supabase.co',key='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1';
 let client,widget,token='',admin=false,busy=false,gate=false,rows=[],row=null,photo=null,url=null,epoch=0;
 const note=s=>$('status').textContent=s;
 const call=async(name,args={})=>{const r=await client.rpc(name,args);if(r.error)throw r.error;return r.data;};
 function controls(){ $('sign-in').disabled=busy||!token||admin;$('logout').hidden=!admin;$('logout').disabled=busy;$('admin-panel').hidden=!admin;$('login').hidden=admin;for(const k of ['toggle','refresh','entries'])$(k).disabled=busy||!admin;
  $('approve').disabled=busy||!photo||row?.state!=='pending'||!row?.submitted_at;
  $('publish').disabled=busy||!photo||row?.state!=='approved'||!!row?.published_at;
  $('hide').disabled=busy||!row?.published_at;
  $('reject').disabled=busy||!row||!!row.published_at||row.state==='rejected';
  $('purge').disabled=busy||row?.state!=='rejected';
 }
 function clear(){epoch++;row=null;photo=null;if(url)URL.revokeObjectURL(url);url=null;$('photo').hidden=true;$('photo').removeAttribute('src');$('detail').hidden=true;controls();}
 const label=r=>r.published_at?'公開済み':r.state==='approved'?'承認・非公開':r.state==='rejected'?'却下':r.submitted_at?'審査待ち':'送信未確認';
 async function show(){clear();const t=epoch;row=rows.find(x=>x.id===$('entries').value);if(!row)return;const r=row;$('detail').hidden=false;$('summary').textContent=label(r)+' ／ '+r.display_name+' ／ '+r.visit_date+' ／ '+(r.reference_total==null?'参考価格なし':r.reference_total+'円');$('course').replaceChildren();for(const m of r.course){const li=document.createElement('li');li.textContent=m.name+' ['+m.menuId+'] × '+m.qty+' ／ 自己申告注文 '+m.actual;$('course').append(li);}$('caption').textContent=r.caption;$('comment').value=r.admin_comment||'';$('image-status').textContent='画像確認中…';try{const d=await client.storage.from('hall-pending-v032').download(r.user_id+'/'+r.id+'.jpg');if(d.error)throw d.error;const safe=await window.gamePhotoSafety.normalize(d.data);if(t!==epoch)return;photo=safe.blob;url=URL.createObjectURL(photo);$('photo').src=url;$('photo').hidden=false;$('image-status').textContent='JPEG形式・寸法確認済み。実際の料理内容は目視で確認してください。';}catch{if(t===epoch)$('image-status').textContent='画像なし、または安全確認失敗。公開できません。';}finally{if(t===epoch)controls();}}
 async function list(){const keep=row?.id;clear();rows=await call('hall_list_admin_v032');gate=await call('hall_enabled_v032');$('gate').textContent=gate?'応募受付中':'応募受付停止中';$('count').textContent=rows.length+' 件';$('entries').replaceChildren(new Option('応募を選択',''));for(const r of rows)$('entries').append(new Option(label(r)+' ／ '+r.display_name+' ／ '+r.visit_date,r.id));if(keep&&rows.some(r=>r.id===keep))$('entries').value=keep;const reports=await call('hall_reports_admin_v032');$('reports').replaceChildren();for(const r of reports){const div=document.createElement('div');div.className='panel';const p=document.createElement('p');p.textContent=(rows.find(x=>x.id===r.photo_id)?.display_name||r.photo_id)+' ／ '+r.reason;const open=document.createElement('button');open.textContent='対象を確認';open.onclick=()=>{if(busy)return;$('entries').value=r.photo_id;show();};const done=document.createElement('button');done.textContent='対応済み';done.onclick=()=>run(async()=>{if(!confirm('通報を対応済みにしますか？'))return;await call('hall_resolve_v032',{p_id:r.id});await list();});div.append(p,open,done);$('reports').append(div);}if(!reports.length)$('reports').textContent='未対応通報なし';await show();}
 async function run(fn){if(busy||!admin)return;busy=true;controls();try{await fn();note('処理完了。');}catch(e){note('処理失敗：'+String(e?.message||'通信エラー').slice(0,140));}finally{busy=false;controls();}}
 $('entries').onchange=show;$('refresh').onclick=()=>run(list);$('toggle').onclick=()=>run(async()=>{if(!confirm(gate?'受付を停止しますか？':'実機試験用の受付を開始しますか？'))return;await call('hall_set_gate_v032',{p_enabled:!gate});await list();});
 for(const action of ['approve','publish','hide','reject','purge'])$(action).onclick=()=>run(async()=>{
  const r=row;if(!r||!confirm(action==='purge'?'写真・応募・通報を完全削除しますか？':$(''+action).textContent+'を実行しますか？'))return;
  if(action==='publish'){
   if(!photo||r.state!=='approved'||r.published_at)throw Error('画像未確認');
   const path=r.id+'.jpg',bucket=client.storage.from('hall-approved-v032');
   const existing=await bucket.download(path);
   if(!existing.error&&existing.data){const safe=await window.gamePhotoSafety.normalize(existing.data);if(!safe.blob)throw Error('公開用画像不正');}
   else{const d=await bucket.upload(path,photo,{contentType:'image/jpeg',upsert:false,cacheControl:'0'});if(d.error)throw d.error;}
  }
  if(action==='purge'){for(const [bucket,path] of [['hall-pending-v032',r.user_id+'/'+r.id+'.jpg'],['hall-approved-v032',r.id+'.jpg']]){const d=await client.storage.from(bucket).remove([path]);if(d.error)throw d.error;}}
  await call('hall_decide_v032',{p_id:r.id,p_action:action,p_comment:$('comment').value});await list();
 });
 function reset(){token='';if(widget!==undefined)window.turnstile.reset(widget);controls();}
 $('retry').onclick=reset;$('login').onsubmit=async e=>{e.preventDefault();if(busy||!token)return;busy=true;controls();const t=token;token='';const password=$('password').value;$('password').value='';try{const r=await client.auth.signInWithPassword({email:$('email').value.trim(),password,options:{captchaToken:t}});if(r.error)throw r.error;if(await call('hall_admin_v032')!==true)throw Error('管理者権限なし');admin=true;await list();note('管理者認証成功。');}catch(e){admin=false;clear();await client.auth.signOut({scope:'local'}).catch(()=>{});note('管理者認証・SQL確認失敗：'+String(e?.message||'不明').slice(0,100));reset();}finally{busy=false;controls();}};
 $('logout').onclick=()=>run(async()=>{const r=await client.auth.signOut({scope:'local'});if(r.error)throw r.error;admin=false;clear();$('entries').replaceChildren();$('reports').replaceChildren();reset();});
 try{client=window.supabase.createClient(base,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'izumi-hall-admin-v032'}});widget=window.turnstile.render('#captcha',{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',language:'ja',size:'flexible',callback:t=>{token=t;controls();},'expired-callback':()=>{token='';controls();},'error-callback':()=>{token='';controls();}});note('管理者としてログインしてください。');}catch{note('認証の準備に失敗しました。');}controls();
})();