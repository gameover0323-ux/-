'use strict';
(() => {
 function eligible(v){
  if(v?.proposalMode!=='full'||!Array.isArray(v.proposalItems)||v.proposalItems.length<3||v.proposalItems.length>5||!Array.isArray(v.items))return false;
  const ids=new Set(v.proposalItems.map(p=>p.menuId));
  return ids.size===v.proposalItems.length&&v.proposalItems.every(p=>typeof p.menuId==='string'&&p.qty===1&&v.items.filter(i=>i.menuId===p.menuId).reduce((n,i)=>n+(Number.isInteger(i.qty)&&i.qty>0?i.qty:0),0)>=p.qty);
 }
 function snapshot(v){
  if(!eligible(v))return null;
  const s=v.proposalSnapshot, saved=Array.isArray(s?.items)?s.items:[],valid=saved.length===v.proposalItems.length&&v.proposalItems.every(p=>saved.some(m=>m.menuId===p.menuId&&Number.isInteger(m.price)&&m.price>=0));
  const course=v.proposalItems.map(p=>{const m=saved.find(i=>i.menuId===p.menuId),actual=v.items.filter(i=>i.menuId===p.menuId).reduce((n,i)=>n+i.qty,0);return {menuId:p.menuId,name:m?.name||v.items.find(i=>i.menuId===p.menuId)?.name||p.menuId,qty:1,actual,price:valid?m.price:null};});
  return {visit:v.id,date:v.date,service:['dinein','takeout'].includes(s?.service||v.proposalService)?s?.service||v.proposalService:'unknown',course,proposedAt:valid?s.at:null,total:valid?course.reduce((n,x)=>n+x.price,0):null};
 }
 function records(){try{const x=JSON.parse(localStorage.getItem('izumi_yoshinoya_v002')||'{}');return Array.isArray(x.visits)?x.visits.filter(eligible):[];}catch{return [];}}
 window.hallRecords={eligible,snapshot,records};
})();