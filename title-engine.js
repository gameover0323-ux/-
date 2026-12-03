'use strict';
(() => {
 const catalog=window.gameTitleCatalog;
 const localSources=new Set(['photo','photo_all','order_count','order_all']);
 function evaluate(visits,photos){
  const ordered=new Set(),pictures=new Set();
  for(const v of visits||[])for(const i of v.items||[])if(Number(i.qty)>0)ordered.add(i.menuId);
  for(const p of photos||[])if(p.kind==='meal'&&p.menuId)pictures.add(p.menuId);
  const owned=[],progress={};
  for(const t of Object.values(catalog)){
   if(t.source==='default'){owned.push(t.id);continue;}
   if(!localSources.has(t.source))continue;
   const set=t.source.startsWith('photo')?pictures:ordered;
   const count=t.ids.filter(id=>set.has(id)).length,need=t.need||(t.source==='photo'?1:t.ids.length);
   progress[t.id]={count,need,available:t.ids.length};
   if(count>=need)owned.push(t.id);
  }
  return {owned,progress};
 }
 async function read(){let visits=[];try{const s=JSON.parse(localStorage.getItem('izumi_yoshinoya_v002')||'{}');if(Array.isArray(s.visits))visits=s.visits;}catch{}const photos=await window.privatePhotos.list();return evaluate(visits,photos);}
 function sanitize(ids){return (Array.isArray(ids)?ids:[]).filter(id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(catalog,id)).slice(0,4);}
 window.gameTitles={evaluate,read,sanitize,localSources};
})();