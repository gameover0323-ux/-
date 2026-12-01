'use strict';
window.menuCourses = (function courseEngine(){
 const B=window.menuBudget,names={single:"通常提案",casual:"泉カジュアルコース",full:"泉おまかせフルコース"};
 const main=m=>["bowl","set","curry","morning","limited"].includes(m.category)&&m.id!=="sundubu_single";
 const group=m=>["miso","tonjiru","asari"].includes(m.id)?"soup":["salad","potato_salad","oshinko","kimchi"].includes(m.id)?"vegetable":["salad_set","potato_salad_set","oshinko_set","kimchi_set"].includes(m.id)?"bundle":["egg","soft_egg","negitama"].includes(m.id)?"egg":["natto","nori","karaage_single","sake_single","saba_single"].includes(m.id)?"extra":m.id==="negidaku"?"onion":null;
 const pick=(a,r)=>a[Math.min(a.length-1,Math.floor(r()*a.length))];
 const cost=items=>items.every(B.known)?items.reduce((s,m)=>s+m.price,0):null;
 const fits=(items,limit)=>limit===null||(cost(items)!==null&&cost(items)<=limit);
 const make=(mode,items)=>({mode,name:mode==="single"?items[0].name:names[mode],items,price:cost(items)});
 function event(items){const ids=new Set(items.map(m=>m.id));return ids.has("omori_negidaku_gyoku")||(ids.has("egg")&&(ids.has("negidaku_gyudon_large")||(ids.has("gyudon_large")&&ids.has("negidaku"))));}
 const eligible=(menus,category,limit,allowed)=>B.pool(menus,category,limit,allowed);
 function casualSides(m,all){return all.filter(s=>{const g=group(s);if(!g||s.id===m.id)return false;if(["set","morning","limited"].includes(m.category)&&["soup","bundle"].includes(g))return false;if(m.id==="omori_negidaku_gyoku"&&["onion","egg"].includes(g))return false;if(m.id.startsWith("negidaku_gyudon")&&g==="onion")return false;if(m.id.includes("negitama")&&g==="egg")return false;if(m.id.startsWith("kimchi_")&&(s.id==="kimchi"||s.id==="kimchi_set"))return false;if(m.category==="curry"&&g==="onion")return false;return true;});}
 function compatible(a,b){const ga=group(a),gb=group(b);return ga!==gb&&ga!=="bundle"&&gb!=="bundle";}
 function prepare(menus,mode,category,limit,allowed){
  const anchors=eligible(menus,category,limit,allowed);
  if(mode==="single")return {count:anchors.length,draw:r=>anchors.length?make(mode,[pick(anchors,r)]):null};
  const all=eligible(menus,"all",limit,allowed).filter(B.known);
  if(mode==="casual"){
   const plans=anchors.filter(m=>main(m)&&B.known(m)).map(m=>{const sides=casualSides(m,all),combos=[];for(let i=0;i<sides.length;i++){const a=sides[i];if(fits([m,a],limit))combos.push([m,a]);for(let j=i+1;j<sides.length;j++){const b=sides[j];if(compatible(a,b)&&fits([m,a,b],limit))combos.push([m,a,b]);}}return combos;}).filter(c=>c.length);
   return {count:plans.length,draw:r=>plans.length?make(mode,pick(pick(plans,r),r)):null};
  }
  const sorted=[...all].sort((a,b)=>a.price-b.price);
  const plans=[3,4,5].map(n=>({n,anchors:anchors.filter(B.known).filter(a=>{const rest=sorted.filter(m=>m.id!==a.id).slice(0,n-1);return rest.length===n-1&&fits([a,...rest],limit);})})).filter(p=>p.anchors.length);
  return {count:new Set(plans.flatMap(p=>p.anchors.map(a=>a.id))).size,draw:r=>{
   if(!plans.length)return null;const p=pick(plans,r),items=[pick(p.anchors,r)];
   while(items.length<p.n){const remaining=sorted.filter(m=>!items.some(i=>i.id===m.id));const need=p.n-items.length-1;const choices=remaining.filter(m=>{const rest=remaining.filter(a=>a.id!==m.id).slice(0,need);return rest.length===need&&fits([...items,m,...rest],limit);});if(!choices.length)return null;items.push(pick(choices,r));}
   return make(mode,items);
  }};
 }
 function adopted(v){const proposed=Array.isArray(v.proposalItems)&&v.proposalItems.length?v.proposalItems:v.proposalId?[{menuId:v.proposalId,qty:1}]:[];return proposed.length>0&&proposed.every(p=>v.items.filter(i=>i.menuId===p.menuId).reduce((sum,i)=>sum+i.qty,0)>=p.qty);}
 return {names,main,prepare,event,adopted,fits};
})();
