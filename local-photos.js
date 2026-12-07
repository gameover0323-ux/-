'use strict';
(() => {
 const DB='izumi-private-photos-v1',MAX=20*1024*1024;
 let dbPromise;
 function db(){
  if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
   if(!window.indexedDB){reject(Error('このブラウザでは写真保存に対応していません。'));return;}
   const r=indexedDB.open(DB,1);
   r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('meta',{keyPath:'id'});d.createObjectStore('images');};
   r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();dbPromise=null;};resolve(d);};
   r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('別の画面を閉じてください。'));
  }).catch(e=>{dbPromise=null;throw e;});
  return dbPromise;
 }
 async function read(store,key){
  const d=await db();return new Promise((resolve,reject)=>{
   const t=d.transaction(store,'readonly'),s=t.objectStore(store),r=key===undefined?s.getAll():s.get(key);
   r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
  });
 }
 async function write(mode,meta,blob){
  const d=await db();return new Promise((resolve,reject)=>{
   const t=d.transaction(['meta','images'],'readwrite');
   if(mode==='remove'){t.objectStore('meta').delete(meta.id);t.objectStore('images').delete(meta.id);}
   else {t.objectStore('meta').put(meta);if(blob)t.objectStore('images').put(blob,meta.id);}
   t.oncomplete=()=>resolve(meta);t.onabort=t.onerror=()=>reject(t.error||Error('写真を保存できません。'));
  });
 }
 async function compress(file){
  if(!(file instanceof Blob)||!file.size||file.size>MAX)throw Error('20MB以下の画像を選んでください。');
  const url=URL.createObjectURL(file);
  try{
   const img=new Image();img.src=url;await img.decode();
   const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h||w*h>80000000)throw Error('画像が大きすぎます。');
   const c=document.createElement('canvas'),ratio=Math.min(1,1600/Math.max(w,h));
   c.width=Math.max(1,Math.round(w*ratio));c.height=Math.max(1,Math.round(h*ratio));
   const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);
   for(const q of [.85,.7,.5,.35]){
    const b=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(b&&b.size<=1048576)return b;
   }
   throw Error('画像を圧縮できませんでした。');
  }finally{URL.revokeObjectURL(url);}
 }
 async function list(){return (await read('meta')).sort((a,b)=>b.created-a.created||a.id.localeCompare(b.id));}
 async function save(file,options){
  const {kind,menuId=null,visitId=null}=options;
  if(!['meal','mochi'].includes(kind)||kind==='meal'&&(!menuId||!visitId))throw Error('保存先を確認してください。');
  const blob=await compress(file),meta={id:crypto.randomUUID(),kind,menuId,visitId,created:Date.now(),bytes:blob.size};
  return write('save',meta,blob);
 }
 async function representative(id){
  const meta=await read('meta',id);if(!meta||meta.kind!=='meal')throw Error('写真がありません。');
  // A timestamp selects the most recently designated photo; no image data is rewritten.
  return write('save',{...meta,chosen:Date.now()});
 }
 const remove=id=>write('remove',{id});
 const image=id=>read('images',id);
 window.privatePhotos={list,save,representative,remove,image,compress};
})();