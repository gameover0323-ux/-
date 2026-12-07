'use strict';
(()=>{
 const api=window.gameNotify074,$=id=>document.getElementById('notify-'+id),el=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=String(s);return e;};
 const icons={like:'❤️',cute:'😍',yum:'😋',wow:'👏',fun:'😂'};
 let client=null,busy=false,rows=[],cursor=null,more=false;
 const note=s=>$('status').textContent=s;
 function controls(){for(const b of document.querySelectorAll('main button'))b.disabled=busy;$('read-page').disabled=busy||!rows.some(r=>r.unread);$('more').hidden=!more;}
 function clear(){rows=[];cursor=null;more=false;$('list').replaceChildren();$('social-panel').hidden=true;$('contact-panel').hidden=true;}
 function counts(d){$('social-count').textContent='未読 '+(d?.social||0)+'件';$('contact-count').textContent='未読の返信 '+(d?.contact||0)+'件';}
 function target(r){return './social-thread.html?v=074&kind='+encodeURIComponent(r.kind)+'&id='+encodeURIComponent(r.post);}
 function draw(){const root=$('list');root.replaceChildren();for(const r of rows){const item=el('article');item.className='notify-item';item.dataset.unread=String(r.unread);
 const who=r.actor_name||'ゲスト',message=r.type==='reaction'?(icons[r.reaction]||'❤️')+' '+who+' さんがリアクションしました':r.type==='reply'?'💬 '+who+' さんがあなたのコメントに返信しました':'💬 '+who+' さんがあなたの投稿にコメントしました';
 if(r.unread){const unread=el('small','未読');unread.className='notify-new';item.append(unread);}
 item.append(el('p',message),el('small',(r.title||'公開投稿')+' ／ '+new Date(r.created_at).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})));
 const actions=el('div');actions.className='notify-actions';const a=el('a','投稿・スレッドを開く');a.href=target(r);
 a.onclick=async e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||busy||!r.unread)return;e.preventDefault();busy=true;controls();try{await api.rpc(client,'notify_read_v074',{p_ids:[r.id]});}catch{}location.href=a.href;};
 actions.append(a);if(r.unread){const b=el('button','既読にする');b.type='button';b.className='quiet';b.onclick=()=>mark([r.id]);actions.append(b);}item.append(actions);root.append(item);}
 if(!rows.length)root.append(el('p','表示できる交流通知はありません。'));controls();}
 async function mark(ids){if(busy||!client||!ids.length)return;busy=true;controls();try{for(let i=0;i<ids.length;i+=100)await api.rpc(client,'notify_read_v074',{p_ids:ids.slice(i,i+100)});const read=new Set(ids);for(const r of rows)if(read.has(r.id))r.unread=false;counts(await api.rpc(client,'notify_counts_v074'));draw();note('既読にしました。');}catch{note('既読の更新結果を確認できません。通知を更新してください。');}finally{busy=false;controls();}}
 async function load(reset=true){if(busy)return;busy=true;controls();note('通知を取得中…');try{client=await api.account();if(!client){clear();$('register').hidden=false;note('通知を確認するには、投稿などに使う匿名アカウントが必要です。');return;}$('register').hidden=true;
 const args=!reset&&cursor?{p_before_time:cursor.created_at,p_before_id:cursor.id}:{p_before_time:null,p_before_id:null};
 const data=await api.rpc(client,'notify_list_v074',args);if(!Array.isArray(data?.rows))throw Error('response');const page=data.rows.slice(0,30);if(reset)rows=[];const seen=new Set(rows.map(r=>r.id));rows.push(...page.filter(r=>!seen.has(r.id)));cursor=page.at(-1)||null;more=data.rows.length>30;counts(data.counts);$('contact-panel').hidden=false;$('social-panel').hidden=false;draw();note('通知を取得しました。');
 }catch(e){if(reset)clear();note(e?.code==='PGRST202'?'通知機能は設定準備中です。':'通知を取得できません。通信・匿名アカウントを確認して再試行してください。');}finally{busy=false;controls();}}
 $('refresh').onclick=()=>load(true);$('more').onclick=()=>load(false);$('read-page').onclick=()=>mark(rows.filter(r=>r.unread).map(r=>r.id));
 window.addEventListener('pageshow',e=>{if(e.persisted)load(true);});void load(true);
})();