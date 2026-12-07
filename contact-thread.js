'use strict';
window.contactThread072=(()=>{
 const categories={bug:'不具合報告',request:'機能追加の要望',improve:'既存機能の改善',menu:'メニュー情報の訂正',praise:'感想・応援',other:'その他'},states={new:'返信待ち',working:'対応中',done:'対応済み'};
 const el=(tag,s)=>{const x=document.createElement(tag);if(s!==undefined)x.textContent=String(s);return x;};
 const date=s=>new Date(s).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'});
 function bubble(sender,body,time){const b=el('div');b.className='contact-bubble '+(sender==='admin'?'contact-developer':'contact-guest');b.append(el('strong',sender==='admin'?'開発者':'利用者'),el('small',date(time)),el('p',body));return b;}
 function card(r){const c=el('article');c.className='panel contact-thread';c.append(el('strong',(states[r.state]||r.state)+' ／ '+(categories[r.category]||r.category)),el('h3',r.subject),el('small','受付番号：'+r.id+' ／ '+r.app_version),bubble('guest',r.body,r.created_at));for(const m of r.messages||[])c.append(bubble(m.sender,m.body,m.created_at));return c;}
 function error(e){const m=String(e?.message||'');return /Submission limit/.test(m)?'送信上限に達しました。時間を空けて再試行してください。':/Thread limit/.test(m)?'この問い合わせの返信上限に達しました。必要なら新しい問い合わせを作成してください。':/Thread unavailable/.test(m)?'この問い合わせは利用できません。':e?.code==='PGRST202'?'返信機能の設定がまだ完了していません。':'処理結果を確認できませんでした。入力内容を変えず再試行してください。';}
 function composer(r,onSend,drafts,label){const form=el('form'),area=el('textarea'),b=el('button',label);area.maxLength=2000;area.rows=4;area.required=true;area.setAttribute('aria-label','返信内容');area.placeholder='返信内容（2000文字以内・個人情報は入力しないでください）';area.value=drafts.get(r.id)?.body||'';b.type='submit';b.className='primary';
 area.oninput=()=>{const body=area.value,prev=drafts.get(r.id);drafts.set(r.id,{body,id:prev?.body===body?prev.id:null});};
 form.onsubmit=async e=>{e.preventDefault();const body=area.value.trim();if(!body||!confirm('この内容を相手に送信しますか？'))return;const prev=drafts.get(r.id),id=prev?.body===area.value&&prev.id?prev.id:crypto.randomUUID();drafts.set(r.id,{body:area.value,id});await onSend(r,id,body);};
 form.append(area,b);return form;}
 return {el,card,error,composer};
})();