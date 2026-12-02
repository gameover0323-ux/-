'use strict';
(() => {
 const maxBytes=1048576,maxSide=1200;
 // Bounded JPEG header inspection BEFORE invoking a browser image decoder.
 // Not a complete JPEG parser or a malware scanner.
 function inspect(b){
  if(!(b instanceof Uint8Array)||b.length<12||b.length>maxBytes||b[0]!==255||b[1]!==216||b[b.length-2]!==255||b[b.length-1]!==217)throw Error('JPEG形式・容量が不正です');
  let p=2,frame=null;
  while(p<b.length-2){
   if(b[p++]!==255)throw Error('JPEGヘッダーが不正です');
   while(p<b.length&&b[p]===255)p++;
   const marker=b[p++];
   if(!marker||marker===216||marker===217||marker===1||(marker>=208&&marker<=215)||p+2>b.length-2)throw Error('JPEGマーカーが不正です');
   const len=b[p]*256+b[p+1],end=p+len;
   if(len<2||end>b.length-2)throw Error('JPEGセグメントが不正です');
   if(marker>=192&&marker<=207&&![196,200,204].includes(marker)){
    if(![192,194].includes(marker)||frame||len<11)throw Error('非対応のJPEG形式です');
    const precision=b[p+2],height=b[p+3]*256+b[p+4],width=b[p+5]*256+b[p+6],channels=b[p+7];
    if(precision!==8||![1,3].includes(channels)||len!==8+3*channels||width<1||height<1||width>maxSide||height>maxSide)throw Error('JPEG寸法・色形式が不正です（最大1200px）');
    frame={width,height};
   }
   if(marker===218){
    if(!frame||len<6||end>=b.length-2)throw Error('JPEG画像データが不正です');
    return frame;
   }
   p=end;
  }
  throw Error('JPEG画像データがありません');
 }
 async function normalize(input){
  if(!input||!input.size||input.size>maxBytes)throw Error('画像容量が不正です');
  const bytes=new Uint8Array(await input.arrayBuffer()),frame=inspect(bytes);
  const url=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
  try{
   const img=new Image();img.src=url;await img.decode();
   const w=img.naturalWidth,h=img.naturalHeight;
   if(w<1||h<1||w>maxSide||h>maxSide||!((w===frame.width&&h===frame.height)||(w===frame.height&&h===frame.width)))throw Error('画像寸法が一致しません');
   const c=document.createElement('canvas');c.width=w;c.height=h;
   const ctx=c.getContext('2d');if(!ctx)throw Error('画像変換に失敗しました');
   ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);
   let result;
   for(const q of [.85,.7,.55,.4]){
    result=await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('JPEG変換失敗')),'image/jpeg',q));
    if(result.type==='image/jpeg'&&result.size<=maxBytes)break;
   }
   if(!result||result.type!=='image/jpeg')throw Error('JPEG変換失敗');
   const out=inspect(new Uint8Array(await result.arrayBuffer()));
   if(out.width!==w||out.height!==h)throw Error('変換後の寸法が不正です');
   return {blob:result,width:w,height:h};
  }finally{URL.revokeObjectURL(url);}
 }
 window.gamePhotoSafety={inspect,normalize};
})();
