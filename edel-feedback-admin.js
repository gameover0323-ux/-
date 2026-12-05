'use strict';
window.edelFeedbackAdmin=(function adminFactory(){
 const labels={pending:'審査待ち',adopted:'採用候補',held:'保留',rejected:'滅却候補'},mode={solo:'独り言',talk:'会話',greeting:'挨拶',written:'手書き・その他'};
 function mount(doc,rpc){
  const $=id=>doc.getElementById(id),el=(tag,text)=>{const x=doc.createElement(tag);if(text!==undefined)x.textContent=String(text);return x;};
  let active=false,busy=false,epoch=0,offset=0;
  const status=t=>{$('mind-admin-status').textContent=t;};
  function clear(){epoch++;active=false;busy=false;$('mind-admin-list').replaceChildren();$('mind-admin-status').textContent='';}
  function controls(){for(const b of $('mind-admin').querySelectorAll('button,select,textarea'))b.disabled=busy;}
  function draw(rows,job){
   const root=$('mind-admin-list');root.replaceChildren();if(!rows.length)root.append(el('p','対象のセリフはありません。'));
   for(const r of rows){
    const card=el('article');card.className='panel';card.append(el('strong',(labels[r.state]||r.state)+' ／ '+(mode[r.mode]||r.mode)),el('p',r.body),el('p','お気に入り '+r.favorite_count+'件 ／ 解釈違い '+r.report_count+'件'));
    card.append(el('small','口調 '+r.voice_count+'・性格 '+r.personality_count+'・事実 '+r.fact_count+'・状況 '+r.context_count+'・その他 '+r.other_count));
    const details=el('details');details.append(el('summary','生成情報'),el('p','版：'+(r.engine||'不明')+' ／ ルール：'+(r.rule_id||'なし')),el('p','話題：'+(r.topic||'なし')),el('p',(r.fragments||[]).join(' / ')));card.append(details);
    const reason=el('textarea');reason.rows=2;reason.maxLength=500;reason.value=r.reason||'';reason.placeholder='審査理由（滅却候補は必須）';reason.setAttribute('aria-label','審査理由');card.append(reason);
    for(const [state,label] of Object.entries(labels)){const b=el('button',label+'にする');b.type='button';b.className=state==='adopted'?'primary':'quiet';b.onclick=async()=>{
      if(busy||!active||job!==epoch)return;
      if(state==='rejected'&&!reason.value.trim()){status('滅却候補には理由が必要です。');reason.focus();return;}
      if(!confirm(label+'として記録しますか？ 現時点ではセリフ生成には反映されません。'))return;
      busy=true;controls();
      try{const ok=await rpc('edel_feedback_admin_decide_v045',{p_id:r.id,p_state:state,p_reason:reason.value.trim(),p_expected:r.revision});if(ok!==true)throw Error('競合');if(active&&job===epoch){busy=false;await load();}}
      catch{if(active&&job===epoch)status('更新できませんでした。再取得して確認してください。');}
      finally{if(job===epoch){busy=false;if(active)controls();}}
     };card.append(b);}
    root.append(card);
   }
   $('mind-admin-prev').hidden=offset===0;$('mind-admin-next').hidden=rows.length<50;
  }
  async function load(){
   if(!active||busy)return;
   busy=true;const job=++epoch;controls();status('評価を取得しています…');
   try{const rows=await rpc('edel_feedback_admin_list_v045',{p_state:$('mind-admin-filter').value,p_offset:offset});if(!Array.isArray(rows))throw Error('Invalid result');if(active&&job===epoch){draw(rows,job);status((offset+1)+'件目から '+rows.length+'件表示（報告数・お気に入り数順）');}}
   catch{if(active&&job===epoch){$('mind-admin-list').replaceChildren();status('取得できません。EM-05のSQL適用・権限・接続をご確認ください。');}}
   finally{if(job===epoch){busy=false;controls();}}
  }
  $('mind-admin-filter').onchange=()=>{offset=0;void load();};$('mind-admin-refresh').onclick=()=>void load();$('mind-admin-prev').onclick=()=>{offset=Math.max(0,offset-50);void load();};$('mind-admin-next').onclick=()=>{offset+=50;void load();};
  return {show(){if(active)return;active=true;offset=0;void load();},hide:clear,refresh:load};
 }
 return {mount};
})();
