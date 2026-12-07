'use strict';
/* Proposal-only local preferences and overrides. No public uploads or visit modifications. */
window.gameProposalImages=(()=>{
 const KEY='izumi_proposal_image_mode_v080',DB='izumi-proposal-images-v080';
 const modes=['public','personal','mochi'];
 const normalize=v=>modes.includes(v)?v:'public';
 let mode='public',dbPromise,configured=false,allowed=new Set(),change=()=>{},epoch=0,busy=false,previewURL=null;
 try{mode=normalize(localStorage.getItem(KEY));}catch{}
 const $=id=>document.getElementById('proposal-image-'+id);
 function db(){
  if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
   if(!window.indexedDB){reject(Error('写真保存に対応していません。'));return;}
   const req=indexedDB.open(DB,1);
   req.onupgradeneeded=()=>req.result.createObjectStore('images',{keyPath:'menuId'});
   req.onsuccess=()=>{const d=req.result;d.onversionchange=()=>{d.close();dbPromise=null;};resolve(d);};
   req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('別の画面を閉じてください。'));
  }).catch(e=>{dbPromise=null;throw e;});
  return dbPromise;
 }
 async function read(menuId){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('images','readonly'),q=t.objectStore('images').get(menuId);q.onsuccess=()=>resolve(q.result||null);q.onerror=()=>reject(q.error);t.onabort=()=>reject(t.error);});}
 async function write(menuId,blob){if(!allowed.has(menuId))throw Error('商品を選択してください。');const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('images','readwrite'),s=t.objectStore('images');if(blob)s.put({menuId,blob,updated:Date.now()});else s.delete(menuId);t.oncomplete=()=>resolve();t.onerror=t.onabort=()=>reject(t.error||Error('保存できません。'));});}
 function setMode(v){const next=normalize(v);localStorage.setItem(KEY,next);mode=next;return mode;}
 function chooseMyPhoto(rows,menuId){return (Array.isArray(rows)?rows:[]).filter(p=>p.kind==='meal'&&p.menuId===menuId).sort((a,b)=>(b.chosen||0)-(a.chosen||0)||b.created-a.created)[0]||null;}
 // Snapshot the private photo metadata once per proposal. Never request an online representative.
 function source(){
  let meta;
  return async id=>{
   try{const r=await read(id);if(r?.blob instanceof Blob&&r.blob.size)return {blob:r.blob,label:'個人差し替え画像'};}catch{}
   try{if(!meta)meta=window.privatePhotos.list();const row=chooseMyPhoto(await meta,id);if(row){const blob=await window.privatePhotos.image(row.id);if(blob instanceof Blob&&blob.size)return {blob,label:'マイ図鑑の写真'};}}catch{}
   return null;
  };
 }
 function release(){if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null;}}
 const note=s=>$('status').textContent=s;
 function controls(){if(!configured)return;const selected=allowed.has($('menu').value);$('mode').disabled=busy;$('category').disabled=busy;$('menu').disabled=busy;$('file').disabled=busy||!selected;$('save').disabled=busy||!selected||!$('file').files?.length;$('remove').disabled=busy||!selected||!$('remove').dataset.exists;}
 async function inspect(){
  const token=++epoch,id=$('menu').value;release();$('preview').hidden=true;$('preview').removeAttribute('src');$('remove').dataset.exists='';$('image-state').textContent=id?'確認中…':'商品を選んでください。';controls();if(!allowed.has(id))return;
  try{const r=await read(id);if(token!==epoch)return;if(!r?.blob){$('image-state').textContent='専用画像は未登録。個人モードではマイ図鑑の写真、なければもち代用画像を使用します。';return;}
   $('remove').dataset.exists='1';previewURL=URL.createObjectURL(r.blob);$('preview').src=previewURL;$('preview').hidden=false;$('image-state').textContent='専用画像を登録済み（端末内）';
  }catch{if(token===epoch)$('image-state').textContent='画像の保存領域を読み込めません。';}
  finally{if(token===epoch)controls();}
 }
 function init(menus,onChange){
  if(configured)return;configured=true;allowed=new Set(menus.map(m=>m.id));change=onChange||change;
  const presentation=window.gameMenuPresentation;
  presentation.populateCategories($('category'),menus);presentation.populateMenus($('menu'),menus);
  $('mode').value=mode;
  $('mode').onchange=()=>{try{setMode($('mode').value);note('表示モードを保存しました。');change();}catch{$('mode').value=mode;note('設定を保存できませんでした。');}};
  $('category').onchange=()=>{presentation.populateMenus($('menu'),menus,$('category').value,$('menu').value);$('file').value='';void inspect();};
  $('menu').onchange=()=>{$('file').value='';void inspect();};$('file').onchange=controls;
  $('form').onsubmit=async e=>{e.preventDefault();if(busy)return;const id=$('menu').value,file=$('file').files?.[0];if(!allowed.has(id)||!file)return;
   if(!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)){note('JPEG・PNG・WebP・GIFを選択してください。');return;}
   busy=true;controls();try{const blob=await window.privatePhotos.compress(file);await write(id,blob);$('file').value='';note('専用画像をこの端末に保存しました。個人モードで使用できます。');await inspect();change();}catch(e){note(e?.message||'画像を保存できません。');}finally{busy=false;controls();}};
  $('remove').onclick=async()=>{const id=$('menu').value;if(busy||!allowed.has(id)||!$('remove').dataset.exists||!confirm('この商品の個人差し替え画像だけを解除しますか？ マイ図鑑や公開写真は削除しません。'))return;
   busy=true;controls();try{await write(id,null);note('個人差し替えを解除しました。');await inspect();change();}catch{note('解除できませんでした。');}finally{busy=false;controls();}};
  window.addEventListener('pagehide',()=>{epoch++;release();});window.addEventListener('pageshow',e=>{if(e.persisted){try{mode=normalize(localStorage.getItem(KEY));$('mode').value=mode;}catch{}void inspect();change();}});
  controls();
 }
 function selectMenu(id){if(!configured||busy||!allowed.has(id))return;const cat=$('category');cat.value='';cat.onchange();$('menu').value=id;$('menu').onchange();}
 return {init,mode:()=>mode,source,normalize,chooseMyPhoto,selectMenu};
})();