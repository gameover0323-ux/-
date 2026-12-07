'use strict';
(()=>{
 const $=id=>document.getElementById('contact-'+id),note=s=>$('status').textContent=s;
 let client,session=null,token='',widget=null,busy=false,request=null,ready=false,historyBusy=false,offset=0;const drafts=new Map(),ui=window.contactThread072;
 function controls(){for(const id of ['category','subject','body','consent'])$(id).disabled=busy;
 $('send').disabled=!ready||busy||historyBusy||!$('consent').checked||!(session||token);
 $('retry').hidden=!!session;$('retry').disabled=busy||widget===null;for(const n of $('history').querySelectorAll('button,textarea'))n.disabled=busy||historyBusy||!ready;}
 function captcha(){if(widget!==null)return;widget=window.turnstile.render('#contact-captcha',{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',language:'ja',size:'flexible',callback:t=>{token=t;controls();},'expired-callback':()=>{token='';controls();},'error-callback':()=>{token='';controls();note('BOT対策認証に失敗しました。');},'timeout-callback':()=>{token='';controls();}});}
 function reset(){token='';if(widget!==null)window.turnstile.reset(widget);controls();}
 $('consent').onchange=controls;$('retry').onclick=reset;
 $('form').onsubmit=async e=>{e.preventDefault();if(busy||historyBusy||!ready||!$('consent').checked||!(session||token))return;
 const p={p_category:$('category').value,p_subject:$('subject').value.trim(),p_body:$('body').value.trim(),p_version:'0.0.72'};
 if(!p.p_category||!p.p_subject||!p.p_body){note('種類・件名・内容を入力してください。');return;}
 if(!confirm('入力内容を開発者へ非公開で送信しますか？'))return;
 const signature=JSON.stringify(p);if(!request||request.signature!==signature)request={signature,id:crypto.randomUUID()};
 busy=true;controls();note('送信中…');
 try{
 if(!session){const t=token;token='';const a=await client.auth.signInAnonymously({options:{captchaToken:t}});if(a.error||!a.data.session||a.data.user?.is_anonymous!==true)throw a.error||Error('Guest required');session=a.data.session;$('captcha').hidden=true;}
 const result=await client.rpc('contact_send_v072',{p_id:request.id,...p});if(result.error)throw result.error;if(result.data!==request.id)throw Error('Unexpected response');
 const receipt=result.data;$('form').reset();request=null;note('送信を受け付けました。ご協力ありがとうございます。受付番号：'+receipt);offset=0;await loadHistory();
 }catch(e){const m=String(e?.message||'');if(/Submission limit/.test(m))note('送信上限に達しました。時間を空けてお試しください。入力内容は残っています。');else if(/Invalid input/.test(m))note('入力内容（文字数・メール形式など）を確認してください。');else if(e?.code==='PGRST202')note('現在、受付準備中です。入力内容は残っています。');else note('送信結果を確認できませんでした。入力を変えず再試行すると重複を防げます。');if(!session)reset();}
 finally{busy=false;controls();}
 };
 async function rpc(n,p){const r=await client.rpc(n,p);if(r.error)throw r.error;return r.data;}
 const historyNote=s=>$('history-status').textContent=s;
 async function loadHistory(){
 if(!session){historyNote('まだ匿名アカウントがありません。初回の問い合わせ送信後から履歴を確認できます。');return;}
 historyBusy=true;controls();historyNote('取得中…');
 try{const data=await rpc('contact_mine_v072',{p_offset:offset});if(!Array.isArray(data?.rows))throw Error('Invalid response');const root=$('history-list');root.replaceChildren();$('history-prev').hidden=offset===0;$('history-next').hidden=data.rows.length<=20;
 for(const r of data.rows.slice(0,20)){const card=ui.card(r);if(r.unread_reply){const unread=ui.el('p','未読の返信があります');unread.className='contact-unread';card.prepend(unread);const last=(r.messages||[]).filter(m=>m.sender==='admin').at(-1);if(last){const b=ui.el('button','返信を確認した（既読にする）');b.type='button';b.className='quiet';b.onclick=async()=>{if(busy||historyBusy)return;historyBusy=true;controls();try{await rpc('contact_read_v072',{p_contact:r.id,p_reply:last.id});await loadHistory();}catch(e){historyNote(ui.error(e));}finally{historyBusy=false;controls();}};card.append(b);}}
 if((r.messages||[]).length<40)card.append(ui.composer(r,async(row,id,body)=>{if(busy||historyBusy)return;historyBusy=true;controls();try{if(await rpc('contact_message_v072',{p_id:id,p_contact:row.id,p_body:body})!==id)throw Error('Unexpected response');drafts.delete(row.id);offset=0;await loadHistory();}catch(e){historyNote(ui.error(e));}finally{historyBusy=false;controls();}},drafts,'追加の返信を送る'));else card.append(ui.el('p','返信上限に達しました。'));
 root.append(card);}
 historyNote('未読の返信：'+data.unread_count+'件'+(data.rows.length?'':' ／ 送信履歴はありません。'));
 }catch(e){historyNote(ui.error(e));}finally{historyBusy=false;controls();}
 }
 $('history-refresh').onclick=()=>{if(!busy&&!historyBusy){offset=0;loadHistory();}};
 $('history-prev').onclick=()=>{if(!busy&&!historyBusy){offset=Math.max(0,offset-20);loadHistory();}};
 $('history-next').onclick=()=>{if(!busy&&!historyBusy){offset+=20;loadHistory();}};
 (async()=>{try{client=window.supabase.createClient('https://rependcvbsqttqfbflxq.supabase.co','sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'izumi-community-guest-v1'}});const r=await client.auth.getSession();if(r.error)throw r.error;session=r.data.session;if(session&&session.user?.is_anonymous!==true)throw Error('Guest required');if(!session)captcha();else $('captcha').hidden=true;ready=true;note('入力して送信してください。');await loadHistory();}catch{note('受付の準備ができませんでした。再読み込みしてお試しください。');}controls();})();
})();