'use strict';
window.Christmas26=(()=>{
 const gifts=['santa','right','left'].map((part,i)=>({
  id:'xmas26_'+part,name:['サンタ帽','トナカイつの右','トナカイつの左'][i],
  src:'./assets/mochi-xmas/'+part+'.png'
 }));
 const name='2026クリスマスもち';
 const slotName=slot=>name+(slot===24?'イヴ':'');
 const iconName=code=>slotName(code.startsWith('x26d:')?25:24);
 const baseIds=['izumi_smile','izumi_sleepy','izumi_cry','izumi_gentle','ceras','izumi_edelfied'];
 const poses=[['mochi_nomal.png','通常'],['mochi_tap3.png','おしゃべり'],['mochi_up5.png','ジャンプ'],['mochi_idol2.png','かがむ'],['sita_nomal.png','正面'],['hidari_nomal.png','左向き'],['migi_nomal.png','右向き'],['ue_nomal.png','後ろ向き'],['msita_nomal.png','右ななめ前'],['hsita_nomal.png','左ななめ前'],['mue_nomal.png','右ななめ後ろ'],['hue_nomal.png','左ななめ後ろ']];
 // Fixed IDs persist in saved profiles. Never use a profile field as a URL.
 const studioBases={chika:'ちかもち',you:'ようもち'};
 const frames=new Map();
 for(const character of Object.keys(studioBases))for(const [file,label] of poses){
  const id=character+'_'+file.slice(0,-4);
  frames.set(id,{character,file,label});
 }
 const tiles=new Map();
 async function baseImage(id){
  if(!frames.has(id))return asset(window.gamePlayerCard.mochi[id]);
  if(tiles.has(id))return tiles.get(id);
  const {character,file}=frames.get(id),cfg=window.mochiCharacters[character];
  const pic=await asset({src:cfg.atlas||cfg.base+file});
  const size=cfg.frameSize||pic.naturalWidth;
  const index=cfg.atlas?cfg.frames.indexOf(file):0,cols=cfg.columns||1;
  if(index<0 || (cfg.atlas && (pic.naturalWidth!==cfg.width||pic.naturalHeight!==cfg.height)))throw Error('もち画像を確認できません。');
  const tile=document.createElement('canvas');tile.width=tile.height=size;
  const ctx=tile.getContext('2d');
  ctx.drawImage(pic,index%cols*size,Math.floor(index/cols)*size,size,size,0,0,size,size);
  // Ignore the transparent walk/jump margins when fitting a static profile icon.
  const pixels=ctx.getImageData(0,0,size,size).data;
  let l=size,t=size,r=-1,b=-1;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(pixels[(y*size+x)*4+3]>24){
   l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
  }
  if(r<l)throw Error('空のもち画像です。');
  const out=document.createElement('canvas');out.width=r-l+1;out.height=b-t+1;
  out.getContext('2d').drawImage(tile,-l,-t);
  tiles.set(id,out);return out;
 }
 const defaultBody=()=>({part:0,x:50,y:60,w:75,a:0});
 const maxLayers=12;
 // Optional leading 0 row positions the base. 4 is a mirrored hat.
 function parse(value){
  if(typeof value!=='string'||value.length>300)return null;
  const [prefix,base,...rows]=value.split(':');
  if(!['x26','x26d'].includes(prefix)||(!baseIds.includes(base)&&!frames.has(base)))return null;
  const body=defaultBody(),layers=[];
  if(rows[0]?.startsWith('0,')){
   const row=rows.shift();
   if(!/^0,\d{1,3},\d{1,3},\d{1,3},0$/.test(row))return null;
   const [,x,y,w]=row.split(',').map(Number);
   if(x>100||y>100||w<20||w>160)return null;
   Object.assign(body,{x,y,w});
  }
  if(!rows.length||rows.length>maxLayers)return null;
  for(const row of rows){
   if(!/^[1234],\d{1,3},\d{1,3},\d{1,2},-?\d{1,3}$/.test(row))return null;
   const [part,x,y,w,a]=row.split(',').map(Number);
   if(x>100||y>100||w<8||w>90||Math.abs(a)>180)return null;
   layers.push({part:part===4?1:part,x,y,w,a,flip:part===4});
  }
  return {base,body,layers,slot:prefix==='x26d'?25:24};
 }
 function encode({base,body,layers,slot}){
  const rows=[slot===25?'x26d':'x26',base];
  if(body&&(body.x!==50||body.y!==60||body.w!==75))rows.push([0,body.x,body.y,body.w,0].join(','));
  return rows.concat(layers.map(l=>[l.part===1&&l.flip?4:l.part,l.x,l.y,l.w,l.a].join(','))).join(':');
 }
 const cache=new Map();
 function asset(m){
  if(!cache.has(m.src))cache.set(m.src,new Promise((resolve,reject)=>{
   const img=new Image();
   img.onload=()=>resolve(window.gameMochiRewards.crop(img,m.crop,document));
   img.onerror=()=>{cache.delete(m.src);reject(Error('画像を読み込めませんでした。'));};
   img.src=m.src;
  }));
  return cache.get(m.src);
 }
 const jobs=new WeakMap();
 async function draw(canvas,model,active=0){
  const job={};jobs.set(canvas,job);
  const parts=[model.body||defaultBody(),...model.layers];
  const images=await Promise.all(parts.map(l=>l.part?asset(gifts[l.part-1]):baseImage(model.base)));
  if(jobs.get(canvas)!==job)return;
  const c=canvas.getContext('2d');
  c.clearRect(0,0,canvas.width,canvas.height);
  c.save();c.scale(canvas.width/100,canvas.height/100);
  parts.forEach(({part,x,y,w,a},i)=>{
   const img=images[i],s=w/Math.max(img.width,img.height),dw=img.width*s,dh=img.height*s;
   c.save();c.translate(x,y);c.rotate(a*Math.PI/180);
   if(parts[i].flip)c.scale(-1,1);
   c.drawImage(img,-dw/2,-dh/2,dw,dh);
   if(parts[i]===active){c.strokeStyle='#215572';c.lineWidth=.55;c.setLineDash([1.5,1]);c.strokeRect(-dw/2,-dh/2,dw,dh);}
   c.restore();
  });
  c.restore();
 }
 function image(value,cls){
  const c=document.createElement('canvas');c.width=c.height=256;
  c.setAttribute('role','img');c.setAttribute('aria-label',iconName(value));if(cls)c.className=cls;
  draw(c,parse(value)).catch(()=>{c.replaceWith(document.createTextNode('🎄'));});
  return c;
 }
 async function rpc(client,method,params={}){
  const {data,error}=await client.rpc('xmas26_'+method,params);
  if(error||!data)throw error||Error('イベント設定を確認してください。');
  return data;
 }
 function remember(uid,state){
  if(!uid||!state?.received)return;
  try{localStorage.setItem('edel_xmas26_'+uid,JSON.stringify({received:true,icon:state.icon||null,icon25:state.icon25||null}));}catch{}
 }
 return {slotName,iconName,defaultBody,maxLayers,studioBases,frames,gifts,name,parse,encode,image,draw,rpc,remember};
})();
