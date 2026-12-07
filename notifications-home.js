'use strict';
(()=>{
 const api=window.gameNotify074,bell=document.getElementById('notify-home-link'),other=document.getElementById('notify-other-count'),nav=document.getElementById('notify-nav-count');
 if(!api||!bell||!other||!nav)return;
 let busy=false,last=0;
 function show(n){const known=typeof n==='number',positive=known&&n>0;bell.textContent='🔔 通知'+(positive?' '+api.format(n)+'件':'');bell.setAttribute('aria-label',positive?'通知 未読'+n+'件':'通知を開く');nav.hidden=!positive;nav.textContent=positive?api.format(n):'';other.textContent=known?'未読 '+n+'件':'未読件数を確認できません';}
 async function refresh(force=false){if(document.hidden||busy||(!force&&Date.now()-last<10000))return;busy=true;last=Date.now();try{const c=await api.account();if(!c){show(0);return;}show(api.total(await api.rpc(c,'notify_counts_v074')));}catch{show(null);}finally{busy=false;}}
 window.addEventListener('pageshow',()=>refresh(true));window.addEventListener('focus',()=>refresh());document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(true);});window.addEventListener('storage',e=>{if(e.key===api.storageKey||e.key===null)refresh(true);});
 setInterval(()=>refresh(),60000);void refresh(true);
})();