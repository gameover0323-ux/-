'use strict';
(() => {
 const base='https://rependcvbsqttqfbflxq.supabase.co',key='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1';
 const headers={apikey:key,Authorization:'Bearer '+key};
 const active=new Map();
 const validPath=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$/i;
 function clear(scope){
  const job=active.get(scope);if(!job)return;
  active.delete(scope);job.controller.abort();job.observer?.disconnect();
  for(const el of job.elements){el.replaceChildren();el.hidden=true;}
  for(const url of job.urls)URL.revokeObjectURL(url);
 }
 async function request(path,job){
  const res=await fetch(base+path,{headers,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:job.controller.signal});
  if(!res.ok)throw Error('HTTP '+res.status);return res;
 }
 function current(scope,job){return active.get(scope)===job;}
 async function render(scope,entries,options={}){
  clear(scope);
  if(!entries.length)return;
  const job={controller:new AbortController(),elements:new Set(entries.map(e=>e.el)),urls:new Set(),observer:null,downloads:new Map()};
  active.set(scope,job);
  for(const el of job.elements){el.hidden=true;el.replaceChildren();}
  const mode=scope==='proposal'&&['personal','mochi'].includes(options.mode)?options.mode:'public';
  const fallback=e=>window.gameNoImage?.show({...e,caption:mode==='mochi'?e.name+' ／ もち代用画像':mode==='personal'?e.name+' ／ 個人写真未登録':undefined},()=>current(scope,job));
  if(mode==='mochi'){await Promise.all(entries.map(fallback));return;}
  if(mode==='personal'){
   // Offline mode intentionally never calls the public representative endpoint.
   const get=typeof options.source==='function'?options.source:async()=>null;
   await Promise.all(entries.map(async e=>{
    let u;
    try{
     const row=await get(e.id);if(!current(scope,job)||!e.el.isConnected)return;
     if(!row?.blob||row.blob.size>1048576)throw Error('missing image');
     u=URL.createObjectURL(row.blob);job.urls.add(u);
     const img=document.createElement('img');img.alt=e.name+'の個人写真';img.decoding='async';img.src=u;await img.decode();
     if(!current(scope,job)||!e.el.isConnected)return;
     const caption=document.createElement('figcaption');caption.textContent=e.name+' ／ '+row.label;
     e.el.replaceChildren(img,caption);e.el.hidden=false;
    }catch{if(u&&job.urls.delete(u))URL.revokeObjectURL(u);if(current(scope,job))await fallback(e);}
   }));return;
  }
  for(const e of entries)fallback(e);
  const timer=setTimeout(()=>job.controller.abort(),12000);
  try{
   const res=await request('/rest/v1/rpc/get_menu_photo_representatives',job);
   const rows=await res.json();if(!Array.isArray(rows))throw Error('invalid list');
   if(!current(scope,job))return;
   const map=new Map(rows.filter(r=>typeof r.menu_id==='string'&&typeof r.photo_id==='string'&&r.storage_path===r.photo_id+'.jpg'&&validPath.test(r.storage_path)).map(r=>[r.menu_id,r.storage_path]));
   const targets=entries.filter(e=>map.has(e.id));
   async function image(e){
    try{
     const path=map.get(e.id);
     if(!job.downloads.has(path)){
      job.downloads.set(path,(async()=>{
       const res=await request('/storage/v1/object/authenticated/menu-photos-approved/'+encodeURIComponent(path),job);
       const b=await res.blob();if(!b.size||b.size>1048576)throw Error('invalid size');
       const bytes=new Uint8Array(await b.arrayBuffer());
       if(bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)throw Error('invalid JPEG');
       if(!current(scope,job))throw Error('stale');
       const u=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));job.urls.add(u);return u;
      })());
     }
     const u=await job.downloads.get(path);
     if(!current(scope,job)||!e.el.isConnected)return;
     const img=document.createElement('img');img.alt=e.name+'の代表写真';img.decoding='async';img.src=u;
     await img.decode();
     if(!current(scope,job)||!e.el.isConnected)return;
     const caption=document.createElement('figcaption');caption.textContent=e.name+' ／ 投稿写真（盛り付けは一例）';
     e.el.replaceChildren(img,caption);e.el.hidden=false;
    }catch(e){/* No photo is preferable to a broken or stale image. */}
   }
   // Only matching products are downloaded; at present this is a small set.
   // Use a bounded queue so a fully populated dictionary won't fan out all at once.
   let next=0;
   await Promise.all(Array.from({length:Math.min(3,targets.length)},async()=>{while(current(scope,job)&&!job.controller.signal.aborted&&next<targets.length){const e=targets[next++];await image(e);}}));
  }catch(e){/* Online photos never block the offline game. */}
  finally{clearTimeout(timer);}
 }
 window.gameMenuPhotos={render,clear};
})();
