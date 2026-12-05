'use strict';
window.edelFeedbackAdmin=(function adminFactory(){
 const labels={pending:'審査待ち',adopted:'採用候補',held:'保留',rejected:'滅却候補'},mode={solo:'独り言',talk:'会話',greeting:'挨拶',written:'手書き・その他'};
 function mount(doc,rpc){
  const $=id=>doc.getElementById(id),el=(tag,text)=>{const x=doc.createElement(tag);if(text!==undefined)x.textContent=String(text);return x;};
  let active=false,busy=false,epoch=0,offset=0,policyStatus=null;
  const reasons={voice:'口調・語尾',personality:'性格・人物像',fact:'設定・事実',context:'状況との矛盾',other:'その他の監修判断'};
  const validId=x=>typeof x==='string'&&/^[A-Za-z0-9_:-]{1,160}$/.test(x);
  function reasonSelect(value){const s=el('select');s.setAttribute('aria-label','公開用の審査理由');for(const [k,v] of Object.entries(reasons)){const o=el('option',v);o.value=k;s.append(o);}s.value=Object.hasOwn(reasons,value)?value:'personality';return s;}
  const status=t=>{$('mind-admin-status').textContent=t;};
  function clear(){epoch++;active=false;busy=false;$('mind-admin-list').replaceChildren();$('mind-admin-status').textContent='';policyStatus=null;$('mind-policy-targets').replaceChildren();$('mind-policy-admin-status').textContent='公開版未取得';}
  function controls(){for(const b of $('mind-admin').querySelectorAll('button,select,textarea'))b.disabled=busy;$('mind-policy-publish').disabled=busy||!policyStatus;}
  function draw(rows,job){
   const root=$('mind-admin-list');root.replaceChildren();if(!rows.length)root.append(el('p','対象のセリフはありません。'));
   for(const r of rows){
    const card=el('article');card.className='panel';card.append(el('strong',(labels[r.state]||r.state)+' ／ '+(mode[r.mode]||r.mode)),el('p',r.body),el('p','お気に入り '+r.favorite_count+'件 ／ 解釈違い '+r.report_count+'件'));
    card.append(el('small','口調 '+r.voice_count+'・性格 '+r.personality_count+'・事実 '+r.fact_count+'・状況 '+r.context_count+'・その他 '+r.other_count));
    const details=el('details');details.append(el('summary','生成情報'),el('p','版：'+(r.engine||'不明')+' ／ ルール：'+(r.rule_id||'なし')),el('p','話題：'+(r.topic||'なし')),el('p',(r.fragments||[]).join(' / ')));card.append(details);
    const reason=el('textarea');reason.rows=2;reason.maxLength=500;reason.value=r.reason||'';reason.placeholder='審査理由（滅却候補は必須）';reason.setAttribute('aria-label','審査理由');card.append(reason);const pubReason=reasonSelect(r.public_reason);if(policyStatus)card.append(el('p','端末に配信する理由の分類（詳細メモは非公開）'),pubReason);
    for(const [state,label] of Object.entries(labels)){const b=el('button',label+'にする');b.type='button';b.className=state==='adopted'?'primary':'quiet';b.onclick=async()=>{
      if(busy||!active||job!==epoch)return;
      if(state==='rejected'&&!reason.value.trim()){status('滅却候補には理由が必要です。');reason.focus();return;}
      if(!confirm(label+'として記録しますか？ 公開ボタンを押すまでは生成に反映されません。'))return;
      busy=true;controls();
      try{const args={p_id:r.id,p_state:state,p_reason:reason.value.trim(),p_expected:r.revision};const ok=policyStatus?await rpc('edel_feedback_admin_decide_v046',{...args,p_public_reason:pubReason.value}):await rpc('edel_feedback_admin_decide_v045',args);if(ok!==true)throw Error('競合');if(active&&job===epoch){busy=false;await load();}}
      catch{if(active&&job===epoch)status('更新できませんでした。再取得して確認してください。');}
      finally{if(job===epoch){busy=false;if(active)controls();}}
     };card.append(b);}
    if(policyStatus&&(/^em0[234]\./.test(r.engine||'')||String(r.rule_id||'').startsWith('written:'))){
     const target=el('select');target.setAttribute('aria-label','監修対象');
     const options=[['rule',r.rule_id],...(r.fragments||[]).map(x=>['fragment',x])].filter(x=>validId(x[1]));
     if(options.length){for(const x of options){const o=el('option',x[0]+': '+x[1]);o.value=JSON.stringify(x);target.append(o);}const d=el('details');d.append(el('summary','構文・断片を個別に監修'),target);
      for(const [action,label] of [['ban','禁止を下書き'],['boost','優先を下書き'],['clear','設定解除']]){const b=el('button',label);b.type='button';b.className='quiet';b.onclick=()=>{const [kind,id]=JSON.parse(target.value);void targetAction(kind,id,action,pubReason.value,job);};d.append(b);}card.append(d);}
    }
    root.append(card);
   }
   $('mind-admin-prev').hidden=offset===0;$('mind-admin-next').hidden=rows.length<50;
  }
  async function targetAction(kind,id,action,reason,job){if(busy||!active||job!==epoch||!validId(id))return;if(!confirm('対象 '+id+' を '+action+' にしますか？ 他の文章にも影響します。公開前の下書きです。'))return;busy=true;controls();try{if(await rpc('edel_policy_target_v046',{p_kind:kind,p_target:id,p_action:action,p_reason:reason})!==true)throw Error('target');if(job===epoch){busy=false;await load();}}catch{if(job===epoch)status('監修設定を更新できませんでした。');}finally{if(job===epoch){busy=false;controls();}}}
  function drawPolicy(p,job){policyStatus=p;$('mind-policy-admin-status').textContent='公開版 '+p.version+' ／ 採用候補 '+p.adopted+'件 ／ 滅却候補 '+p.rejected+'件 ／ 構文・断片 '+p.targets.length+'件';const root=$('mind-policy-targets');root.replaceChildren();for(const [kind,id,action,reason] of p.targets){const row=el('p',kind+': '+id+' ／ '+action+' ／ '+reasons[reason]);const b=el('button','解除');b.type='button';b.className='quiet';b.onclick=()=>void targetAction(kind,id,'clear',reason,job);row.append(b);root.append(row);}}
  async function load(){
   if(!active||busy)return;
   busy=true;const job=++epoch;controls();status('評価を取得しています…');
   try{const args={p_state:$('mind-admin-filter').value,p_offset:offset};let rows,p=null;try{[rows,p]=await Promise.all([rpc('edel_feedback_admin_list_v046',args),rpc('edel_policy_admin_status_v046')]);if(!p||!Number.isSafeInteger(p.version)||!Array.isArray(p.targets))throw Error('policy status');}catch(e){if(!['PGRST202','42883'].includes(e?.code))throw e;rows=await rpc('edel_feedback_admin_list_v045',args);p=null;}if(!Array.isArray(rows))throw Error('Invalid result');if(active&&job===epoch){if(p)drawPolicy(p,job);else{policyStatus=null;$('mind-policy-targets').replaceChildren();$('mind-policy-admin-status').textContent='EM-06のSQL未適用。候補の審査のみ利用できます。';}draw(rows,job);status((offset+1)+'件目から '+rows.length+'件表示（報告数・お気に入り数順）');}}
   catch{if(active&&job===epoch){$('mind-admin-list').replaceChildren();policyStatus=null;$('mind-policy-targets').replaceChildren();$('mind-policy-admin-status').textContent='公開版未取得';status('取得できません。EM-06のSQL適用・権限・接続をご確認ください。');}}
   finally{if(job===epoch){busy=false;controls();}}
  }
  $('mind-policy-publish').onclick=async()=>{if(!active||busy||!policyStatus)return;const expected=policyStatus.version,job=epoch;if(!confirm('採用・滅却候補と構文・断片の監修設定を全端末向けに公開しますか？ 公開されるのは照合用ハッシュ・規則ID・理由の分類です。'))return;busy=true;controls();try{const v=await rpc('edel_policy_publish_v046',{p_expected:expected});if(v!==expected+1)throw Error('version');if(job===epoch){busy=false;await load();}}catch{if(job===epoch)status('公開できませんでした。再取得して確認してください。');}finally{if(job===epoch){busy=false;controls();}}};
  $('mind-admin-filter').onchange=()=>{offset=0;void load();};$('mind-admin-refresh').onclick=()=>void load();$('mind-admin-prev').onclick=()=>{offset=Math.max(0,offset-50);void load();};$('mind-admin-next').onclick=()=>{offset+=50;void load();};
  return {show(){if(active)return;active=true;offset=0;void load();},hide:clear,refresh:load};
 }
 return {mount};
})();
