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
 function proposal(r=Math.random,previous=''){const all=pool(),rows=all.filter(x=>x.id!==previous);const a=rows.length?rows:all;return a.length?a[Math.min(a.length-1,Math.floor(r()*a.length))]:null;}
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
 return {key,labels,pool,proposal,points,total,validate,list,get,photo,save,remove,compress,grouped};
})();