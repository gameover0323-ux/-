'use strict';
(() => {
 let manifest;
 const bundled=["/assets/noimage/無題1008_20261203075723.png","/assets/noimage/無題1008_20261203075755.png","/assets/noimage/無題1008_20261203075757.png","/assets/noimage/無題1008_20261203075759.png","/assets/noimage/無題1008_20261203075801.png","/assets/noimage/無題1008_20261203075803.png","/assets/noimage/無題1008_20261203075807.png","/assets/noimage/無題1008_20261203075809.png","/assets/noimage/無題1008_20261203075811.png","/assets/noimage/無題1008_20261203075814.png","/assets/noimage/無題937.2025.12.08-19.17_20261203075438.png","/assets/noimage/無題937.2025.12.08-19.17_20261203075502.png","/assets/noimage/無題937.2025.12.08-19.17_20261203075616.png","/assets/noimage/無題937.2025.12.08-19.17_20261203075632.png","/assets/noimage/無題937.2025.12.08-19.17_20261203075649.png","/assets/noimage/無題937_20261203080021.png","/assets/noimage/無題937_20261203080023.png"];
 const selected=new WeakMap();
 function list(){if(!manifest)manifest=fetch('./data/noimage.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('list');return r.json();}).then(a=>Array.isArray(a)?a.filter(p=>typeof p==='string'&&/^\/assets\/noimage\/[^/]+\.(png|jpe?g|webp|gif)$/i.test(p)):[]).then(a=>a.length?a:bundled).catch(()=>{manifest=null;return bundled;});return manifest;}
 async function show(e,valid=()=>true){
  const {el,name}=e;if(!valid()||!el.isConnected)return;
  const paths=await list();if(!valid()||!el.isConnected||el.querySelector('img'))return;
  if(!selected.has(el)&&paths.length)selected.set(el,paths[Math.floor(Math.random()*paths.length)]);
  const p=selected.get(el),caption=document.createElement('figcaption');caption.textContent=e.caption||name+' ／ 写真未登録';
  if(!p){el.replaceChildren(caption);el.hidden=false;return;}
  const img=new Image();img.alt='いずみもち（代用画像）';img.decoding='async';img.src='./'+p.slice(1).split('/').map(encodeURIComponent).join('/');
  img.style.cssText='object-fit:contain;max-height:180px;width:100%';
  try{await img.decode();}catch{if(valid()&&el.isConnected&&!el.querySelector('img')){el.replaceChildren(caption);el.hidden=false;}return;}
  if(valid()&&el.isConnected&&!el.querySelector('img')){el.replaceChildren(img,caption);el.hidden=false;}
 }
 window.gameNoImage={show,reset:el=>selected.delete(el)};
})();