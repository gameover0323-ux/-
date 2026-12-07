'use strict';
/* Extra meals use a separate local DB; never enter the Yoshinoya menu/order ledger. */
window.extraMeals=(()=>{
 const DB='izumi-extra-meals-v1',MAX=20*1024*1024;
 const clean=s=>String(s??'').normalize('NFKC').trim().replace(/\s+/g,' ');
 const key=s=>clean(s).toLowerCase();
 const str=(v,n)=>String(v??'').trim().slice(0,n);
 const dateOK=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
 const labels={eatout:'他店外食',home:'自炊'};
 const pool=()=>{const ids=new Set('beef ramen curry burger pasta riceball pork sushi noodle soba fish chicken tempura salad soup miso_soup steak yakiniku cold_tofu hot_tofu mapo agedashi edamame pork_bowl chicken_bowl katsu_bowl tendon seafood_bowl maguro_bowl unadon soboro omelet_rice fried_rice takikomi porridge ochazuke zousui tkg gyoza shumai spring_roll xiaolongbao nikuman pizza sandwich croissant curry_bread melon_bread anpan yakisoba somen hiyashi curry_udon tantan tsukemen napolitan carbonara bolognese gratin doria hamburg tonkatsu fried_chicken yakitori ginger_pork sukiyaki shabu hotpot oden stew potaufeu clam_soup corn_soup nikujaga chikuzen chawanmushi omelet fried_egg boiled_egg on_sen_egg shrimp_fry fish_fry croquette takoyaki okonomiyaki monja shogun subuta happosai ebichili namul cake pancake pudding icecream cookie donut dango daifuku dorayaki taiyaki manju fries onigiri_tuna gyusara gyu_curry negi_beef cheese_beef sauce_katsu taco_rice bibimbap taco quiche risotto paella lasagna chicken_rice katsu_sand egg_sand mabo_nasu pork_kimchi miso_nikomi kake_soba zaru_udon kitsune_udon champon sarau pho banhmi gapao tom_yum keema katsu_curry soup_curry hayashi chili_con motsu motsunabe yakiniku_bowl salmon_bowl miso_saba asazuke ramen_shoyu ramen_miso ramen_salt ramen_pork caprese bruschetta focaccia garlic_toast minestrone acquapazza ajillo gnocchi peperoncino arrabbiata vongole pescatore genovese amatriciana puttanesca pomodoro cacio_pepe tarako_pasta mushroom_pasta tomato_pasta cream_pasta margherita quattro marinara calzone spinach_saute carrot_salad onion_soup tiramisu pannacotta gelato italian_pudding'.split(' '));return (window.edelFood?.entries||[]).filter(x=>ids.has(x.id));};
 // Curated dish families. Broad group overlap is deliberately weaker than a named dish.
 const families={
  ramen:'ramen cup_noodle ramen_shoyu ramen_miso ramen_salt ramen_pork tantan tsukemen champon',
  udon:'noodle curry_udon miso_nikomi zaru_udon kitsune_udon soba kake_soba somen',
  pasta:'pasta napolitan carbonara bolognese peperoncino arrabbiata vongole pescatore genovese amatriciana puttanesca pomodoro cacio_pepe tarako_pasta mushroom_pasta tomato_pasta cream_pasta gnocchi lasagna penne fusilli ravioli fettuccine tagliatelle linguine',
  pizza:'pizza margherita quattro marinara calzone focaccia',
  italian_rice:'risotto doria gratin paella milan_doria egg_doria',
  beef:'beef gyusara negi_beef cheese_beef stamina yakiniku_bowl yakiniku sukiyaki steak gyu_curry',
  curry:'curry gyu_curry katsu_curry soup_curry keema curry_udon curry_bread curry_nann',
  pork:'pork pork_bowl katsu_bowl tonkatsu ginger_pork pork_kimchi subuta sauce_katsu shabu katsu_sand',
  chicken:'chicken chicken_bowl soboro fried_chicken yakitori chicken_rice omelet_rice',
  fish:'fish salmon mackerel salmon_bowl miso_saba sushi seafood_bowl maguro_bowl unadon fish_fry acquapazza',
  tofu:'tofu cold_tofu hot_tofu mapo agedashi mabo_nasu fried_tofu aburaage okara egg_tofu yuba soybeans',
  riceball:'riceball onigiri_tuna ochazuke tkg takikomi rice natto',
  bowl:'donburi beef pork_bowl chicken_bowl katsu_bowl tendon seafood_bowl maguro_bowl unadon soboro negi_beef cheese_beef sauce_katsu yakiniku_bowl salmon_bowl bibimbap taco_rice',
  bread:'bread burger hamburg sandwich croissant katsu_sand egg_sand garlic_toast focaccia banhmi curry_bread',
  sweet:'cake pancake pudding icecream cookie donut dango daifuku dorayaki taiyaki manju tiramisu pannacotta gelato italian_pudding',
  vegetable:'salad spinach_saute carrot_salad namul asazuke edamame caprese chikuzen happosai',
  soup:'pork soup miso_soup potaufeu clam_soup corn_soup onion_soup minestrone oden stew hotpot motsunabe zousui',
  egg:'egg omelet fried_egg boiled_egg on_sen_egg tkg egg_sand omelet_rice chawanmushi',
  spicy:'tantan mapo mabo_nasu pork_kimchi ebichili arrabbiata keema soup_curry tom_yum',
  set:'fish miso_saba tonkatsu ginger_pork hamburg chicken steak tempura fried_chicken croquette'
 };
 const sets=Object.fromEntries(Object.entries(families).map(([k,v])=>[k,new Set(v.split(' '))]));
 const combine=(...k)=>[...new Set(k.flatMap(id=>families[id]?.split(' ')||[]))].join(' ');
 const groupMap={vegetables:families.vegetable,meat:combine('beef','pork','chicken'),fish:families.fish,instant:families.ramen,noodles:combine('ramen','udon','pasta')+' yakisoba pho sarau',rice:combine('bowl','riceball','italian_rice')+' fried_rice omelet_rice curry',japanese:combine('bowl','fish','riceball','udon','tofu')+' nikujaga chikuzen tempura',western:combine('bread','italian_rice','set')+' stew omelet_rice',chinese:'fried_rice gyoza shumai spring_roll xiaolongbao nikuman mapo mabo_nasu subuta happosai ebichili tantan ramen',italian:combine('pasta','pizza','italian_rice')+' caprese bruschetta minestrone acquapazza tiramisu pannacotta gelato',light:'salad cold_tofu edamame riceball onigiri_tuna ochazuke somen zaru_udon',hearty:combine('beef','pork','bowl'),sweet:families.sweet,spicy:families.spicy,warm:combine('soup','ramen','curry'),cold:'cold_tofu salad somen zaru_udon hiyashi icecream gelato',convenience:'riceball onigiri_tuna tkg fried_egg cold_tofu toast sandwich ochazuke'};
 const rules={
  beef_focus:{rice:groupMap.rice,meat:families.beef,onion:'beef gyusara nikujaga ginger_pork hamburg curry stew onion_soup',sauce:families.beef,all:families.beef,ginger:families.beef,ichimi:families.spicy,shichimi:families.spicy,spicy:families.spicy},
  beef_rice:{sauce:families.bowl,grain:groupMap.rice,balance:families.bowl},
  italian_style:{pasta:families.pasta,pizza:families.pizza,rice:families.italian_rice,side:'caprese bruschetta focaccia garlic_toast acquapazza ajillo minestrone steak',sweet:'tiramisu pannacotta gelato italian_pudding'},
  italian_pasta:{tomato:'napolitan arrabbiata pomodoro tomato_pasta amatriciana puttanesca',cream:'carbonara cream_pasta tarako_pasta gratin',oil:'peperoncino vongole pescatore genovese cacio_pepe',meat:'bolognese lasagna amatriciana'},
  menu:{bowl:families.bowl,set:families.set},
  onion:{yes:'beef gyusara nikujaga ginger_pork hamburg curry stew onion_soup'},
  ramen_rich:{light:'ramen_shoyu ramen_salt',rich:'ramen_miso ramen_pork tantan'},
  curry_heat:{yes:families.curry+' '+families.spicy,no:families.curry,depends:families.curry},
  tofu_condiment:{soy:'cold_tofu hot_tofu agedashi',ponzu:'hot_tofu cold_tofu',herbs:'cold_tofu hot_tofu',plain:'cold_tofu hot_tofu'},
  beef:{onion:'beef gyusara nikujaga onion_soup',beef:families.beef,both:families.beef},
  ramen_flavor:{soy:'ramen_shoyu',miso:'ramen_miso',salt:'ramen_salt',pork:'ramen_pork'},
  curry_style:{rice:'curry gyu_curry katsu_curry keema soup_curry',bread:'curry_bread'},
  burger_style:{meat:'burger hamburg',sauce:'burger hamburg',bread:families.bread,all:'burger hamburg'},
  tofu_style:{cold:'cold_tofu',hot:'hot_tofu',mapo:'mapo mabo_nasu',plain:'cold_tofu hot_tofu'},
  meal_category_vegetables:{raw:'salad carrot_salad caprese',cooked:'spinach_saute namul happosai',soup:'minestrone potaufeu chikuzen'},
  meal_category_meat:{beef:families.beef,pork:families.pork,chicken:families.chicken},
  meal_category_fish:{grilled:'fish salmon mackerel',raw:'sushi seafood_bowl maguro_bowl',simmered:'miso_saba acquapazza'},
  meal_category_instant:{ramen:families.ramen,udon:families.udon,yakisoba:'yakisoba'},
  meal_category_noodles:{ramen:families.ramen,udon:families.udon,pasta:families.pasta},
  meal_category_rice:{bowl:families.bowl,riceball:families.riceball,set:families.set},
  meal_category_italian:{pasta:families.pasta,pizza:families.pizza,rice:families.italian_rice}
 };
 function savedAnswers(){try{return window.edelPreferences?.recommendations(window.localStorage)||[];}catch{return [];}}
 function proposalWeights(previous='',answers=savedAnswers()){
  const all=pool(),rows=all.filter(x=>x.id!==previous),a=rows.length?rows:all;
  const boosts=new Map();const mark=(id,w)=>boosts.set(id,Math.max(boosts.get(id)||1,w));
  for(const item of Array.isArray(answers)?answers:[]){
   if(!item||typeof item.value!=='string')continue;const v=item.value,k=item.key;
   if(/^recipe_dish_[123]$/.test(k)){
    const dish=window.edelFood?.get(v);if(!dish)continue;
    for(const candidate of a){
     if(candidate.id===v)mark(candidate.id,4.5);
     else if(Object.values(sets).some(set=>set.has(v)&&set.has(candidate.id)))mark(candidate.id,3);
     else if(candidate.group===dish.group&&!['ingredient','drink','fruit','meal'].includes(dish.group))mark(candidate.id,1.5);
    }
   }else{
    const str=k==='recipe_category'?groupMap[v]:(Object.hasOwn(rules,k)&&Object.hasOwn(rules[k],v)?rules[k][v]:null);
    if(typeof str==='string')for(const id of str.split(' '))mark(id,3);
   }
  }
  return a.map(item=>({item,weight:boosts.get(item.id)||1}));
 }
 function proposal(r=Math.random,previous=''){const a=proposalWeights(previous);if(!a.length)return null;let n=Math.max(0,Math.min(1,Number(r())||0))*a.reduce((sum,x)=>sum+x.weight,0);for(const row of a){n-=row.weight;if(n<0)return row.item;}return a.at(-1).item;}
 function points(r){return r?.mode==='eatout'?5+(r.hasPhoto?2.5:0):r?.mode==='home'?(r.proposalId&&r.proposalName&&key(r.name)===key(r.proposalName)?5:1):0;}
 const total=rows=>rows.reduce((s,r)=>s+points(r),0);
 function validate(v,old=null,offer=null){
  const mode=v.mode,date=str(v.date,10),name=str(v.name,100);
  if(!['eatout','home'].includes(mode)||!dateOK(date)||!name)throw Error('日付と料理名を確認してください。');
  if(old&&old.mode!==mode)throw Error('記録の種類は変更できません。');
  const r={id:old?.id||crypto.randomUUID(),mode,date,name,review:str(v.review,1500),hasPhoto:!!v.hasPhoto,created:old?.created||Date.now(),updated:Date.now()};
  if(mode==='eatout'){
   r.store=str(v.store,100);r.category=str(v.category,60)||'未分類';r.location=str(v.location,150);
   if(!r.store||v.price===''||v.price===null||v.price===undefined||!Number.isInteger(Number(v.price))||Number(v.price)<0||Number(v.price)>9999999)throw Error('店名と税込価格（円）を確認してください。');
   r.price=Number(v.price);r.storeKey=key(r.store);r.categoryKey=key(r.category);
  }else{
   r.ingredients=str(v.ingredients,2000);r.recipe=str(v.recipe,4000);
   const p=offer===undefined?((old?.proposalId&&old?.proposalName)?{id:old.proposalId,name:old.proposalName}:null):offer;
   if(p&&key(name)===key(p.name)){r.proposalId=p.id;r.proposalName=p.name;}
  }
  return r;
 }
 let promise;
 function db(){if(!promise)promise=new Promise((resolve,reject)=>{if(!window.indexedDB){reject(Error('写真・記録の保存に非対応です。'));return;}const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>{q.result.createObjectStore('records',{keyPath:'id'});q.result.createObjectStore('photos');};q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>{d.close();promise=null;};resolve(d);};q.onerror=()=>reject(q.error);q.onblocked=()=>reject(Error('別の画面を閉じてください。'));}).catch(e=>{promise=null;throw e;});return promise;}
 async function read(store,id){const d=await db();return new Promise((res,rej)=>{const t=d.transaction(store,'readonly'),s=t.objectStore(store),q=id===undefined?s.getAll():s.get(id);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);});}
 async function list(){return (await read('records')).sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created||a.id.localeCompare(b.id));}
 const get=id=>read('records',id),photo=id=>read('photos',id);
 async function write(r,blob,remove=false){const d=await db();return new Promise((res,rej)=>{const t=d.transaction(['records','photos'],'readwrite'),s=t.objectStore('records'),p=t.objectStore('photos');if(remove){s.delete(r.id);p.delete(r.id);}else{s.put(r);if(blob)p.put(blob,r.id);else if(!r.hasPhoto)p.delete(r.id);}t.oncomplete=()=>res(r);t.onabort=t.onerror=()=>rej(t.error||Error('保存できませんでした。'));});}
 async function compress(file){if(!(file instanceof Blob)||!file.size||file.size>MAX||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('JPEG・PNG・WebP（20MB以下）を選んでください。');const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h||w*h>80000000)throw Error('画像寸法が不正です。');const c=document.createElement('canvas'),ratio=Math.min(1,1200/Math.max(w,h));c.width=Math.max(1,Math.round(w*ratio));c.height=Math.max(1,Math.round(h*ratio));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);for(const q of [.85,.7,.55,.4,.25]){const b=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(b&&b.size<=262144)return b;}throw Error('写真を圧縮できません。');}finally{URL.revokeObjectURL(url);}}
 async function save(v,{id=null,offer=undefined,file=null,removePhoto=false}={}){const old=id?await get(id):null;if(id&&!old)throw Error('編集対象がありません。');const blob=file?await compress(file):null;const r=validate({...v,hasPhoto:!!blob||(!removePhoto&&!!old?.hasPhoto)},old,offer);return write(r,blob);}
 const remove=id=>write({id},null,true);
 function grouped(rows){const m=new Map();for(const r of rows){const k=r.mode==='home'?'home':'store:'+key(r.store);if(!m.has(k))m.set(k,{key:k,name:r.mode==='home'?'自炊':r.store,rows:[]});m.get(k).rows.push(r);}return [...m.values()].sort((a,b)=>a.name.localeCompare(b.name,'ja'));}
 return {key,labels,pool,proposal,proposalWeights,points,total,validate,list,get,photo,save,remove,compress,grouped};
})();