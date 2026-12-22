'use strict';
window.Christmas26=(()=>{
 const gifts=['santa','right','left'].map((part,i)=>({
  id:'xmas26_'+part,name:['サンタ帽','トナカイつの右','トナカイつの左'][i],
  src:'./assets/mochi-xmas/'+part+'.png'
 }));
 const name='2026クリスマスもち';
 const baseIds=['izumi_smile','izumi_sleepy','izumi_cry','izumi_gentle','ceras','izumi_edelfied'];
 function parse(value){
  if(typeof value!=='string'||value.length>100)return null;
  const [prefix,base,...rows]=value.split(':');
  if(prefix!=='x26'||!baseIds.includes(base)||!rows.length||rows.length>3)return null;
  const layers=[];
  for(const row of rows){
   if(!/^[123],\d{1,3},\d{1,3},\d{1,2},-?\d{1,3}$/.test(row))return null;
   const [part,x,y,w,a]=row.split(',').map(Number);
   if(layers.some(l=>l.part===part)||x>100||y>100||w<8||w>90||Math.abs(a)>180)return null;
   layers.push({part,x,y,w,a});
  }
  return {base,layers};
 }
 const encode=({base,layers})=>['x26',base,...layers.map(l=>[l.part,l.x,l.y,l.w,l.a].join(','))].join(':');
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
  const parts=[{part:0,x:50,y:60,w:75,a:0},...model.layers];
  const images=await Promise.all(parts.map(l=>asset(l.part?gifts[l.part-1]:window.gamePlayerCard.mochi[model.base])));
  if(jobs.get(canvas)!==job)return;
  const c=canvas.getContext('2d');
  c.clearRect(0,0,canvas.width,canvas.height);
  c.save();c.scale(canvas.width/100,canvas.height/100);
  parts.forEach(({part,x,y,w,a},i)=>{
   const img=images[i],s=w/Math.max(img.width,img.height),dw=img.width*s,dh=img.height*s;
   c.save();c.translate(x,y);c.rotate(a*Math.PI/180);
   c.drawImage(img,-dw/2,-dh/2,dw,dh);
   if(active&&part===active){c.strokeStyle='#215572';c.lineWidth=.55;c.setLineDash([1.5,1]);c.strokeRect(-dw/2,-dh/2,dw,dh);}
   c.restore();
  });
  c.restore();
 }
 function image(value,cls){
  const c=document.createElement('canvas');c.width=c.height=256;
  c.setAttribute('role','img');c.setAttribute('aria-label',name);if(cls)c.className=cls;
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
  try{localStorage.setItem('edel_xmas26_'+uid,JSON.stringify({received:true,icon:state.icon||null}));}catch{}
 }
 return {gifts,name,parse,encode,image,draw,rpc,remember};
})();
