'use strict';
window.contactAdmin072={mount(doc,rpc,onCount){
 const $=id=>doc.getElementById('contact-admin-'+id),el=(t,s)=>{const n=doc.createElement(t);if(s!==undefined)n.textContent=String(s);return n;};
 const categories={bug:'不具合報告',request:'機能追加の要望',improve:'既存機能の改善',menu:'メニュー情報の訂正',praise:'感想・応援',other:'その他'},states={new:'未対応',working:'対応中',done:'対応済み'};
 let active=false,epoch=0,offset=0,busy=false;const drafts=new Map(),ui=window.contactThread072;
 const note=s=>$('status').textContent=s;
 function controls(){for(const b of $('panel').querySelectorAll('button,select,textarea'))b.disabled=busy;}
 function hide(){active=false;epoch++;offset=0;busy=false;$('list').replaceChildren();drafts.clear();note('');$('prev').hidden=true;$('next').hidden=true;}
 async function load(){if(!active)return;const job=++epoch;busy=true;controls();note('取得中…');$('list').replaceChildren();
 try{const data=await rpc('contact_admin_list_v072',{p_state:$('filter').value,p_offset:offset});if(job!==epoch||!active)return;if(!Array.isArray(data?.rows))throw Error('Invalid response');
 onCount(data.new_count);$('prev').hidden=offset===0;$('next').hidden=data.rows.length<=30;
 for(const r of data.rows.slice(0,30)){const card=ui.card(r);if(r.unread_reply)card.append(el('p','利用者側で未読の返信あり'));
 if((r.messages||[]).length<40)card.append(ui.composer(r,async(row,id,body)=>{if(busy||!active)return;const j=++epoch;busy=true;controls();try{if(await rpc('contact_message_v072',{p_id:id,p_contact:row.id,p_body:body})!==id)throw Error('Unexpected response');drafts.delete(row.id);if(j===epoch&&active){$('filter').value='all';offset=0;await load();}}catch(e){if(j===epoch&&active)note(ui.error(e));}finally{if(j===epoch&&active){busy=false;controls();}}},drafts,'利用者へ返信する'));else card.append(el('p','返信上限に達しました。'));
 for(const [action,label] of [['working','対応中にする'],['done','対応済みにする'],['new','未対応に戻す'],['delete','完全削除']]){if(action===r.state||(action==='delete'&&r.state!=='done'))continue;const b=el('button',label);b.type='button';b.className='quiet';b.onclick=async()=>{if(busy||!active||!confirm(label+'：よろしいですか？'))return;const j=++epoch;busy=true;controls();try{if(await rpc('contact_admin_decide_v071',{p_id:r.id,p_expected:r.updated_at,p_action:action})!==true)throw Error('Changed');if(j===epoch&&active){offset=0;await load();}}catch{if(j===epoch&&active)note('処理できませんでした。一覧を更新してください。');}finally{if(j===epoch&&active){busy=false;controls();}}};card.append(b);}
 $('list').append(card);}
 note(data.rows.length?'未対応 '+data.new_count+'件 ／ '+(offset+1)+'件目から表示':'対象はありません。未対応 '+data.new_count+'件');
 }catch{if(job===epoch&&active)note('取得できません。問い合わせ用SQLの適用と管理者認証を確認してください。');}finally{if(job===epoch&&active){busy=false;controls();}}}
 $('filter').onchange=()=>{offset=0;load();};$('refresh').onclick=()=>load();$('prev').onclick=()=>{offset=Math.max(0,offset-30);load();};$('next').onclick=()=>{offset+=30;load();};
 return {show(){active=true;load();},hide};
}};