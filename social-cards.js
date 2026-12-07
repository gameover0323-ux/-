'use strict';
window.gameSocial073=(()=>{
 const icons={like:'❤️',cute:'😍',yum:'😋',wow:'👏',fun:'😂'},labels={like:'いいね',cute:'かわいい',yum:'おいしそう',wow:'すごい',fun:'面白い'};
 function link(kind,id){return './social-thread.html?v=073&kind='+encodeURIComponent(kind)+'&id='+encodeURIComponent(id);}
 function mount(root,kind,id,reader){
 const a=document.createElement('a');a.className='social-card-link';a.href=link(kind,id);a.textContent='リアクション・返信を見る';root.append(a);
 const load=async()=>{try{const r=await reader.rpc('social_summary_v073',{p_kind:kind,p_id:id});if(r.error||!r.data||!a.isConnected)return;const counts=Object.keys(icons).filter(k=>Number(r.data.counts?.[k])>0).map(k=>icons[k]+' '+r.data.counts[k]);a.textContent=(counts.length?counts.join('  ')+' ／ ':'')+'💬 '+(r.data.comments||0)+' 交流する';}catch{}};
 if('IntersectionObserver' in window){const o=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){o.disconnect();load();}},{rootMargin:'100px'});o.observe(a);setTimeout(()=>o.disconnect(),60000);}else load();
 }
 return {mount,link,icons,labels};
})();