'use strict';
(()=>{
 const $=id=>document.getElementById('social-'+id),el=(t,s)=>{const n=document.createElement(t);if(s!==undefined)n.textContent=String(s);return n;};
 const q=new URLSearchParams(location.search),kind=q.get('kind'),id=q.get('id'),valid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,ui=window.gameSocial073;
 let client,reader,account=false,token='',widget=null,busy=false,ready=false,offset=0,parent=null,request=null,summary=null,imageURL=null,imageJob=0;
 const note=s=>$('status').textContent=s;
 const rpc=async(c,n,p)=>{const r=await c.rpc(n,p);if(r.error)throw r.error;return r.data;};
 const btn=(s,fn)=>{const b=el('button',s);b.type='button';b.className='quiet';b.onclick=fn;return b;};
 const date=s=>new Date(s).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'});
 function controls(){for(const b of $('content').querySelectorAll('button,textarea,input'))b.disabled=busy||!ready;
 $('auth').hidden=account;$('auth').disabled=busy||!ready||account||!token;$('retry').hidden=account||widget===null;$('retry').disabled=busy||widget===null;
 $('send').disabled=busy||!ready||!account||!$('consent').checked;
 for(const b of $('reactions').querySelectorAll('button'))b.disabled=busy||!ready||!account;
 for(const b of $('list').querySelectorAll('button'))b.disabled=busy||!ready||!account;
 }
 function fail(e){const s=String(e?.message||'');return /Rate limit/.test(s)?'送信制限に達しました。時間を空けてお試しください。':/Invalid target|Invalid parent/.test(s)?'投稿または返信先が公開されていません。':e?.code==='PGRST202'?'交流機能は受付準備中です。':'通信・認証に失敗しました。更新して確認してください。';}
 function captcha(){if(widget!==null)return;widget=window.turnstile.render('#social-captcha',{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',language:'ja',size:'flexible',callback:t=>{token=t;controls();},'expired-callback':()=>{token='';controls();},'error-callback':()=>{token='';note('BOT対策認証に失敗しました。');controls();}});}
 $('retry').onclick=()=>{token='';if(widget!==null)window.turnstile.reset(widget);controls();};
 $('auth').onclick=async()=>{if(busy||!token||account)return;busy=true;controls();try{const t=token;token='';const a=await client.auth.signInAnonymously({options:{captchaToken:t}});if(a.error||!a.data.session||a.data.user?.is_anonymous!==true)throw a.error||Error('auth');account=true;$('captcha').hidden=true;await load();}catch(e){note(fail(e));if(widget!==null)window.turnstile.reset(widget);}finally{busy=false;controls();}};
 function chooseParent(r){parent=r?.id||null;$('reply-label').textContent=parent?'コメントへの返信（'+r.name+' さん）':'投稿にコメントする（500文字以内）';$('cancel').hidden=!parent;request=null;}
 $('cancel').onclick=()=>chooseParent(null);$('consent').onchange=controls;
 async function run(fn,success){if(busy||!account||!ready)return;busy=true;controls();try{await fn();await load();if(ready&&success)note(success);}catch(e){note(fail(e));}finally{busy=false;controls();}}
 async function picture(t){const j=++imageJob;try{let blob;if(kind==='extra'){const s=await rpc(reader,'extra_meal_public_image_v070',{p_id:id});if(typeof s!=='string'||s.length>349528||!s.startsWith('/9j/'))return;const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));window.gamePhotoSafety.inspect(b);blob=new Blob([b],{type:'image/jpeg'});}else{if(t.path!==id+'.jpg')return;const d=await reader.storage.from(kind==='hall'?'hall-approved-v032':'menu-photos-approved').download(t.path,{}, {cache:'no-store'});if(d.error||!d.data||d.data.size>1048576)return;const b=new Uint8Array(await d.data.arrayBuffer());window.gamePhotoSafety.inspect(b);blob=new Blob([b],{type:'image/jpeg'});}
 if(j!==imageJob||!ready)return;if(imageURL)URL.revokeObjectURL(imageURL);imageURL=URL.createObjectURL(blob);$('image').src=imageURL;$('image').hidden=false;
 }catch{}}
 function render(d){const t=d.target;$('title').textContent=(t.title||'公開投稿')+' ／ '+(t.name||'名無し');$('caption').textContent=t.caption||'';if(!imageURL)void picture(t);
 $('back').href=kind==='hall'?'./hall.html?v=073':kind==='extra'?'./extra-gallery.html?v=073':t.menu?'./community-photos.html?v=073&menu='+encodeURIComponent(t.menu):'./mochi-plaza.html?v=073';$('back').textContent='元の広場に戻る';
 summary=d.summary;$('reactions').replaceChildren();for(const [k,icon] of Object.entries(ui.icons)){const b=btn(icon+' '+ui.labels[k]+' '+(summary.counts?.[k]||0),()=>run(async()=>{if(await rpc(client,'social_react_v073',{p_kind:kind,p_id:id,p_reaction:summary.mine===k?null:k})!==true)throw Error('reaction');},'リアクションを更新しました。'));b.setAttribute('aria-pressed',String(summary.mine===k));$('reactions').append(b);}
 $('count').textContent='公開コメント '+summary.comments+'件';const root=$('list');root.replaceChildren();const rows=d.rows.slice(0,50),nodes=new Map();
 function comment(r){const c=el('article');c.className='social-comment'+(r.parent?' social-child':'');c.append(el('strong',r.name+(r.author?'（投稿者）':'')+(r.mine?'（自分）':'')),el('small',date(r.created_at)+(r.state==='pending'?' ／ 審査待ち（自分のみ）':r.state==='rejected'?' ／ 非公開（自分のみ）':'')),el('p',r.body));
 if(r.state==='approved'&&!r.parent)c.append(btn('返信する',()=>{chooseParent(r);$('form').scrollIntoView({block:'center'});$('body').focus();}));
 if(r.mine)c.append(btn('取り下げ',()=>{if(confirm('このコメントを取り下げますか？ 返信も公開されなくなります。'))run(async()=>{if(await rpc(client,'social_withdraw_v073',{p_id:r.id})!==true)throw Error('withdraw');},'取り下げました。');}));
 else if(r.state==='approved')c.append(btn('通報',()=>{if(confirm('このコメントを管理者に通報しますか？'))run(async()=>{if(await rpc(client,'social_report_v073',{p_id:r.id})!==true)throw Error('report');},'通報を受け付けました。');}));return c;}
 for(const r of rows.filter(x=>!x.parent)){const c=comment(r);nodes.set(r.id,c);root.append(c);}for(const r of rows.filter(x=>x.parent)){const c=comment(r);if(nodes.has(r.parent))nodes.get(r.parent).append(c);else{c.prepend(el('small','以前のコメントへの返信'));root.append(c);}}
 if(!rows.length)root.append(el('p','まだコメントはありません。'));$('prev').hidden=offset===0;$('next').hidden=d.rows.length<=50;
 }
 async function load(){try{const d=await rpc(account?client:reader,'social_thread_v073',{p_kind:kind,p_id:id,p_offset:offset});if(!d?.target||!Array.isArray(d.rows)){ready=false;imageJob++;$('content').hidden=true;note('この投稿は公開されていません。');return;}ready=true;$('content').hidden=false;render(d);note(account?'匿名アカウント認証済み。':'閲覧は自由です。交流するには匿名認証を行ってください。');}catch(e){ready=false;imageJob++;$('content').hidden=true;note(fail(e));throw e;}finally{controls();}}
 $('form').onsubmit=e=>{e.preventDefault();const body=$('body').value.trim();if(!account||busy||!$('consent').checked||!body||!confirm('コメントを公開審査へ送信しますか？'))return;const signature=JSON.stringify([parent,body]);if(request?.signature!==signature)request={signature,id:crypto.randomUUID()};const p={p_id:request.id,p_kind:kind,p_post:id,p_parent:parent,p_body:body};run(async()=>{if(await rpc(client,'social_comment_v073',p)!==p.p_id)throw Error('comment');$('body').value='';$('consent').checked=false;chooseParent(null);request=null;},'審査へ送信しました。承認後に公開されます。');};
 async function refresh(o){if(busy)return;busy=true;offset=o;controls();try{await load();}catch{}finally{busy=false;controls();}}
 $('refresh').onclick=()=>refresh(0);$('prev').onclick=()=>refresh(Math.max(0,offset-50));$('next').onclick=()=>refresh(offset+50);
 window.addEventListener('pagehide',e=>{if(!e.persisted&&imageURL)URL.revokeObjectURL(imageURL);});
 (async()=>{if(!['photo','hall','extra'].includes(kind)||!valid.test(id||'')){note('投稿が指定されていません。');return;}try{const base='https://rependcvbsqttqfbflxq.supabase.co',key='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1';reader=window.supabase.createClient(base,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'social-reader-v073'}});client=window.supabase.createClient(base,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'izumi-community-guest-v1'}});const s=await client.auth.getSession();if(s.data?.session){const u=await client.auth.getUser();account=!u.error&&u.data.user?.is_anonymous===true&&u.data.user.id===s.data.session.user.id;}if(!account)try{captcha();}catch{}else $('captcha').hidden=true;await load();}catch(e){note(fail(e));}finally{controls();}})();
})();