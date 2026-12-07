'use strict';
(()=>{
 const $=id=>document.getElementById('contact-'+id),note=s=>$('status').textContent=s;
 let client,session=null,token='',widget=null,busy=false,request=null,ready=false;
 function controls(){for(const id of ['category','subject','body','email','consent'])$(id).disabled=busy;
 $('send').disabled=!ready||busy||!$('consent').checked||!(session||token);
 $('retry').hidden=!!session;$('retry').disabled=busy||widget===null;}
 function captcha(){if(widget!==null)return;widget=window.turnstile.render('#contact-captcha',{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',language:'ja',size:'flexible',callback:t=>{token=t;controls();},'expired-callback':()=>{token='';controls();},'error-callback':()=>{token='';controls();note('BOT対策認証に失敗しました。');},'timeout-callback':()=>{token='';controls();}});}
 function reset(){token='';if(widget!==null)window.turnstile.reset(widget);controls();}
 $('consent').onchange=controls;$('retry').onclick=reset;
 $('form').onsubmit=async e=>{e.preventDefault();if(busy||!ready||!$('consent').checked||!(session||token))return;
 const p={p_category:$('category').value,p_subject:$('subject').value.trim(),p_body:$('body').value.trim(),p_email:$('email').value.trim(),p_version:'0.0.71'};
 if(!p.p_category||!p.p_subject||!p.p_body){note('種類・件名・内容を入力してください。');return;}
 if(!confirm('入力内容を開発者へ非公開で送信しますか？'))return;
 const signature=JSON.stringify(p);if(!request||request.signature!==signature)request={signature,id:crypto.randomUUID()};
 busy=true;controls();note('送信中…');
 try{
 if(!session){const t=token;token='';const a=await client.auth.signInAnonymously({options:{captchaToken:t}});if(a.error||!a.data.session||a.data.user?.is_anonymous!==true)throw a.error||Error('Guest required');session=a.data.session;$('captcha').hidden=true;}
 const result=await client.rpc('contact_send_v071',{p_id:request.id,...p});if(result.error)throw result.error;if(result.data!==request.id)throw Error('Unexpected response');
 const receipt=result.data;$('form').reset();request=null;note('送信を受け付けました。ご協力ありがとうございます。受付番号：'+receipt);
 }catch(e){const m=String(e?.message||'');if(/Submission limit/.test(m))note('送信上限に達しました。時間を空けてお試しください。入力内容は残っています。');else if(/Invalid input/.test(m))note('入力内容（文字数・メール形式など）を確認してください。');else if(e?.code==='PGRST202')note('現在、受付準備中です。入力内容は残っています。');else note('送信結果を確認できませんでした。入力を変えず再試行すると重複を防げます。');if(!session)reset();}
 finally{busy=false;controls();}
 };
 (async()=>{try{client=window.supabase.createClient('https://rependcvbsqttqfbflxq.supabase.co','sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'izumi-community-guest-v1'}});const r=await client.auth.getSession();if(r.error)throw r.error;session=r.data.session;if(session&&session.user?.is_anonymous!==true)throw Error('Guest required');if(!session)captcha();else $('captcha').hidden=true;ready=true;note('入力して送信してください。');}catch{note('受付の準備ができませんでした。再読み込みしてお試しください。');}controls();})();
})();