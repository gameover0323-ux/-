'use strict';
(() => {
 const catalog=window.gameTitleCatalog;
 const localSources=new Set(['ny27','photo','photo_all','order_count','order_all','friendship','mb_level','mb_chain']);
 // Match main.js, including the once-only 100pt New Year gift.
 function friendshipLevel(visits=[],photos=[],extraPoints=0){
  const photoVisits=new Set(photos.filter(p=>p.kind==='meal'&&visits.some(v=>v.id===p.visitId&&v.items.some(i=>i.menuId===p.menuId))).map(p=>p.visitId));
  const adopted=v=>{const proposed=Array.isArray(v.proposalItems)&&v.proposalItems.length?v.proposalItems:v.proposalId?[{menuId:v.proposalId,qty:1}]:[];return proposed.length>0&&proposed.every(p=>v.items.filter(i=>i.menuId===p.menuId).reduce((sum,i)=>sum+i.qty,0)>=p.qty);};
  return Math.floor((visits.reduce((sum,v)=>sum+10+(adopted(v)?5:0),0)+5*photoVisits.size+extraPoints+(window.newYear27?.friendshipPoints?.()||0))/100)+1;
 }
 function evaluate(visits,photos,extraPoints=0){
  const ordered=new Set(),pictures=new Set();
  for(const v of visits||[])for(const i of v.items||[])if(Number(i.qty)>0)ordered.add(i.menuId);
  for(const p of photos||[])if(p.kind==='meal'&&p.menuId)pictures.add(p.menuId);
  const owned=[],progress={},lv=friendshipLevel(visits||[],photos||[],extraPoints);
  let level=1,best=0;
  try{
   const stats=JSON.parse(localStorage.getItem('edel.mochiBattle.v1')||'{}').stats;
   for(const side of stats||[])if(Number.isSafeInteger(side?.[10]))level=Math.max(level,side[10]);
   const n=Number(localStorage.getItem('edel.mochiBattle.best.v1'));
   if(Number.isSafeInteger(n)&&n>0)best=n;
  }catch{}
  for(const t of Object.values(catalog)){
   if(t.source==='ny27'){if(window.newYear27?.owned())owned.push(t.id);continue;}
   if(t.source==='mb_level'||t.source==='mb_chain'){
    const count=t.source==='mb_level'?level:best;
    progress[t.id]={count,need:t.need};
    if(count>=t.need)owned.push(t.id);
    continue;
   }
   if(t.source==='default'){owned.push(t.id);continue;}
   if(t.source==='friendship'){progress[t.id]={count:lv,need:t.need};if(lv>=t.need)owned.push(t.id);continue;}
   if(!localSources.has(t.source))continue;
   const set=t.source.startsWith('photo')?pictures:ordered;
   const count=t.ids.filter(id=>set.has(id)).length,need=t.need||(t.source==='photo'?1:t.ids.length);
   progress[t.id]={count,need,available:t.ids.length};
   if(count>=need)owned.push(t.id);
  }
  return {owned,progress};
 }
 async function read(){let visits=[];try{const s=JSON.parse(localStorage.getItem('izumi_yoshinoya_v002')||'{}');if(Array.isArray(s.visits))visits=s.visits;}catch{}const photos=await window.privatePhotos.list();const extra=window.extraMeals?window.extraMeals.total(await window.extraMeals.list()):0;return evaluate(visits,photos,extra);}
 function sanitize(ids){return (Array.isArray(ids)?ids:[]).filter(id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(catalog,id)).slice(0,4);}
 window.gameTitles={evaluate,read,sanitize,localSources};
})();