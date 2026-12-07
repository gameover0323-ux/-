'use strict';
window.socialAdmin073={mount(doc,rpc,onCounts){
 const $=id=>doc.getElementById('social-admin-'+id),el=(t,s)=>{const x=doc.createElement(t);if(s!==undefined)x.textContent=String(s);return x;};
 let active=false,epoch=0,offset=0,busy=false;
 const note=s=>$('status').textContent=s;
 function controls(){for(const b of $('panel').querySelectorAll('button,select'))b.disabled=busy;}
 async function load(){if(!active)return;const j=++epoch;busy=true;controls();note('取得中…');$('list').replaceChildren();void onCounts?.();try{const rows=await rpc('social_admin_v073',{p_state:$('filter').value,p_offset:offset});if(j!==epoch||!active)return;if(!Array.isArray(rows))throw Error('response');$('prev').hidden=!offset;$('next').hidden=rows.length<=30;
 for(const r of rows.slice(0,30)){const c=el('article');c.className='panel social-comment';c.append(el('strong',r.name+' ／ '+r.state),el('p','対象：'+(r.target?.title||'非公開・削除済み')+' ／ '+(r.target?.name||'')),el('small',r.post+' ／ '+new Date(r.created_at).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})));if(r.target?.caption)c.append(el('p','元の投稿：'+r.target.caption));if(r.parent_body)c.append(el('p','返信先：'+r.parent_body));c.append(el('p',r.body),el('p','未対応通報：'+r.reports+'件'));
 if(r.target){const a=el('a','公開投稿・スレッドを開く');a.href=window.gameSocial073.link(r.kind,r.post);a.target='_blank';a.rel='noopener noreferrer';c.append(a);}
 for(const [action,label] of [['approve','公開を承認'],['reject','非公開・見送り'],['resolve','通報を対応済みにする']]){if(action==='approve'&&(r.state!=='pending'||!r.target)||action==='reject'&&!['pending','approved'].includes(r.state)||action==='resolve'&&!r.reports)continue;const b=el('button',label);b.type='button';b.className='quiet';b.onclick=async()=>{if(busy||!active||!confirm(label+'？'))return;const k=++epoch;busy=true;controls();try{if(await rpc('social_admin_decide_v073',{p_id:r.id,p_expected:r.updated_at,p_action:action})!==true)throw Error('changed');if(k===epoch&&active){offset=0;await load();}}catch{if(k===epoch&&active)note('処理できません。公開状況・返信先・更新状態を確認してください。');}finally{if(k===epoch&&active){busy=false;controls();}}};c.append(b);}$('list').append(c);}
 note(rows.length?'コメントを表示しています。':'対象はありません。');
 }catch{if(j===epoch&&active)note('取得できません。交流機能SQLの設定を確認してください。');}finally{if(j===epoch&&active){busy=false;controls();}}}
 $('filter').onchange=()=>{offset=0;load();};$('refresh').onclick=()=>load();$('prev').onclick=()=>{offset=Math.max(0,offset-30);load();};$('next').onclick=()=>{offset+=30;load();};
 return {show(){if(active)return;active=true;load();},hide(){active=false;epoch++;busy=false;offset=0;$('list').replaceChildren();note('');},refresh:load};
}};