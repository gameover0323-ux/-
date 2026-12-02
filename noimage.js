'use strict';
(() => {
 let manifest;
 const selected=new WeakMap();
 function list(){if(!manifest)manifest=fetch('./data/noimage.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('list');return r.json();}).then(a=>Array.isArray(a)?a.filter(p=>typeof p==='string'&&/^\/assets\/noimage\/[^/]+\.(png|jpe?g|webp|gif)$/i.test(p)):[]).catch(()=>[]);return manifest;}
 async function show(e,valid=()=>true){
  const {el,name}=e;if(!valid()||!el.isConnected)return;
  const paths=await list();if(!valid()||!el.isConnected||el.querySelector('img'))return;
  if(!selected.has(el)&&paths.length)selected.set(el,paths[Math.floor(Math.random()*paths.length)]);
  const p=selected.get(el),caption=document.createElement('figcaption');caption.textContent=name+' ／ 写真未登録';
  if(!p){el.replaceChildren(caption);el.hidden=false;return;}
  const img=new Image();img.alt='いずみもち（写真未登録）';img.decoding='async';img.src='./'+p.slice(1).split('/').map(encodeURIComponent).join('/');
  img.style.cssText='object-fit:contain;max-height:180px;width:100%';
  try{await img.decode();}catch{if(valid()&&el.isConnected&&!el.querySelector('img')){el.replaceChildren(caption);el.hidden=false;}return;}
  if(valid()&&el.isConnected&&!el.querySelector('img')){el.replaceChildren(img,caption);el.hidden=false;}
 }
 window.gameNoImage={show,reset:el=>selected.delete(el)};
})();