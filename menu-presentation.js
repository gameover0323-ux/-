'use strict';
(() => {
 const categories=[['bowl','丼'],['set','定食'],['curry','カレー'],['morning','朝食'],['plate','皿・単品'],['side','サイド・汁物・セット'],['limited','期間限定']];
 const sizes=['小盛','並盛','アタマの大盛','大盛','特盛','超特盛','一枚盛','二枚盛','三枚盛','ご飯増量'];
 const normalize=s=>String(s||'').trim().replace(/大盛り/g,'大盛').replace(/小盛り/g,'小盛').replace(/並盛り/g,'並盛').replace(/特盛り/g,'特盛').replace(/^アタマ$/,'アタマの大盛');
 function info(m){
  const name=String(m.name||m.id),suffix=name.match(/[（(]([^（）()]+)[）)]$/);
  const unit=normalize(m.priceUnit),suffixSize=normalize(suffix?.[1]);
  const explicit=sizes.includes(suffixSize),size=explicit?suffixSize:unit;
  const base=explicit?name.slice(0,suffix.index).trim():name;
  const embedded=!explicit&&sizes.includes(size)&&base.includes(size);
  const show=size==='アタマの大盛'?'アタマ':size;
  const label=(!show||show==='通常'||embedded||(!explicit&&suffixSize===size))?base:base+'（'+show+'）';
  const rank=sizes.indexOf(size);
  return {base,label,rank:size==='通常'?-1:rank<0?99:rank};
 }
 function groups(menus){
  const all=new Map(categories.map(([id,label])=>[id,{id,label,families:new Map()}]));
  for(const menu of menus){
   const category=menu.category||'other';
   if(!all.has(category))all.set(category,{id:category,label:'その他（'+category+'）',families:new Map()});
   const group=all.get(category),x=info(menu);
   const key=menu.familyId||menu.id;
   if(!group.families.has(key))group.families.set(key,[]);
   group.families.get(key).push({menu,...x});
  }
  return [...all.values()].filter(g=>g.families.size).map(g=>{
   const families=[...g.families.entries()].map(([id,items])=>{
    items.sort((a,b)=>a.rank-b.rank);
    return {id,label:items[0].base,items};
   });
   return {id:g.id,label:g.label,families,items:families.flatMap(f=>f.items)};
  });
 }
 function populateCategories(select,menus){
  select.replaceChildren(new Option('すべてのカテゴリ',''),...groups(menus).map(g=>new Option(g.label,g.id)));
 }
 function populateMenus(select,menus,category='',previous=''){
  const nodes=[new Option('商品を選択してください','')];let found=false;
  for(const group of groups(menus)){
   if(category&&group.id!==category)continue;
   const optgroup=document.createElement('optgroup');optgroup.label=group.label;
   for(const item of group.items){optgroup.append(new Option(item.label,item.menu.id));if(item.menu.id===previous)found=true;}
   nodes.push(optgroup);
  }
  select.replaceChildren(...nodes);select.value=found?previous:'';
 }
 function matches(f,category,keyword){
  const q=String(keyword||'').normalize('NFKC').trim().toLowerCase();
  return !q||[category.label,f.label,...f.items.flatMap(x=>[x.label,x.menu.name,x.menu.priceUnit||''])].some(s=>String(s).normalize('NFKC').toLowerCase().includes(q));
 }
 window.gameMenuPresentation={label:m=>info(m).label,groups,matches,populateCategories,populateMenus};
})();
