'use strict';
window.gameSocial073=(()=>{
 const icons={like:'❤️',cute:'😍',yum:'😋',wow:'👏',fun:'😂'},labels={like:'いいね',cute:'かわいい',yum:'おいしそう',wow:'すごい',fun:'面白い'};
 function link(kind,id){return './social-thread.html?v=074&kind='+encodeURIComponent(kind)+'&id='+encodeURIComponent(id);}
 function mount(root,kind,id,reader,getWriter){
  const a=document.createElement('a');a.className='social-card-link';a.href=link(kind,id);a.textContent='リアクション・返信を見る';
  const b=document.createElement('button');b.type='button';b.className='quiet social-quick';b.textContent='♡ いいね';b.disabled=true;
  const status=document.createElement('small');status.className='social-quick-status';status.setAttribute('role','status');
  root.append(b,a,status);let busy=false,summary=null,known=false,serial=0;
  function draw(d,own){summary=d;known=own;const counts=Object.keys(icons).filter(k=>Number(d.counts?.[k])>0).map(k=>icons[k]+' '+d.counts[k]);a.textContent=(counts.length?counts.join('  ')+' ／ ':'')+'💬 '+(d.comments||0)+' 交流する';
   b.textContent=own&&d.mine==='like'?'❤️ いいね済み':own&&d.mine?icons[d.mine]+' → ❤️':'♡ いいね';
   b.setAttribute('aria-label',own&&d.mine==='like'?'いいねを取り消す':own&&d.mine?'現在のリアクションをいいねに変更':'いいねを送る');
   b.setAttribute('aria-pressed',String(own&&d.mine==='like'));b.disabled=busy;}
  async function fetchSummary(c){const r=await c.rpc('social_summary_v073',{p_kind:kind,p_id:id});if(r.error||!r.data)throw r.error||Error('target');return r.data;}
  async function load(){if(busy)return;const j=++serial;try{const w=getWriter?.(),c=w||reader,d=await fetchSummary(c);if(j===serial&&a.isConnected&&!busy)draw(d,!!w);}catch{if(j===serial&&a.isConnected){b.disabled=true;status.textContent='交流機能は準備中です。';}}}
  b.onclick=async()=>{if(busy||!summary)return;const w=getWriter?.();if(!w){location.href=a.href;return;}
   const cancel=known&&summary.mine==='like';busy=true;serial++;b.disabled=true;status.textContent='';try{const d=await fetchSummary(w);if((cancel&&d.mine!=='like')||(!cancel&&d.mine==='like')){if(a.isConnected)draw(d,true);return;}const desired=cancel?null:'like';const r=await w.rpc('social_react_v073',{p_kind:kind,p_id:id,p_reaction:desired});if(r.error||r.data!==true)throw r.error||Error('reaction');if(a.isConnected)draw(await fetchSummary(w),true);}
   catch(e){status.textContent=/Rate limit/.test(String(e?.message||''))?'少し間隔を空けてください。':'更新結果を確認できません。';try{if(a.isConnected)draw(await fetchSummary(w),true);}catch{}}
   finally{busy=false;if(a.isConnected)b.disabled=false;}};
  if('IntersectionObserver' in window){const o=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){o.disconnect();load();}},{rootMargin:'100px'});o.observe(a);setTimeout(()=>o.disconnect(),60000);}else setTimeout(load,0);
 }
 return {mount,link,icons,labels};
})();