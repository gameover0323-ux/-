'use strict';
/* Author supplied portraits only; no asset transformation. */
window.edelPortraits=(function portraitFactory(){
 const DEFAULT='assets/characters/無題43_20261203095800.png',POSE2='assets/characters/izumi_pose_02.png',LAUGH='assets/characters/izumi_laugh.png';
 // Explicit authored line assignments, without changing dialogue, unlock level or trigger.
 const authored=new Set(['t002','friend_line_2_2','friend_line_4_1','friend_line_4_2','friend_line_4_3','friend_line_6_3','friend_line_8_3','friend_line_8_4','friend_line_10_2','friend_line_12_2','friend_line_14_1','friend_line_14_3','friend_line_16_1','friend_line_16_3','friend_line_18_2']);
 const directRules=new Set(['observation','curiosity','ceras','shark','yoshi_onion','yoshi_menu']);
 const thinkingArcs=new Set(['observation','curiosity','ceras','shark','food','cooking','music','kanazawa']);
 const exact=new Set(['君は明日の支度を早めに済ませる方かな？','君は明日の支度を早めに済ませる方かい？','何を頼むか迷うのも楽しいものだね。']);
 function choose(text,meta={},base=null){
  // Keep author-assigned non-default artwork and all special triggers intact.
  if(base&&base!==DEFAULT)return base;
  if(meta.protected||!['solo','talk','greeting'].includes(meta.mode)||meta.mode==='greeting'||['sleep','wake','night-talk','night-awake'].includes(meta.tag)||meta.emotion==='sleep'||meta.emotion==='uneasy'||meta.arcId==='ghost'||meta.rule==='ghost')return base;
  if([POSE2,LAUGH,DEFAULT].includes(meta.portrait))return meta.portrait;
  if(meta.emotion!=='sleepy'&&meta.activity!=='night-awake'&&(/^(?:ははは|あはは)[…。!！]/.test(text)||meta.replyLine&&/まだ(?:その答えを十分に理解|上手に答え|作品名まではうまく理解)|もっと上手に理解できるよう/.test(text)))return LAUGH;
  if(exact.has(text))return POSE2;
  const rule=meta.rule||'',written=rule.startsWith('written:')?rule.slice(8):null;
  if(written)return authored.has(written)?POSE2:base;
  if(meta.emotion==='sleepy'||meta.activity==='sleep'||meta.activity==='night-awake')return base;
  if(directRules.has(rule))return POSE2;
  const arc=meta.arcId||(/^arc:([^:]+):/.exec(rule)||[])[1];
  if(thinkingArcs.has(arc)&&(meta.intent==='explore'||arc==='ceras'||arc==='shark'||arc==='observation'||arc==='curiosity'))return POSE2;
  // Not every "ふふっ" or every nighttime line is a smirk.
  if(meta.emotion==='playful'&&/(面白|ふふ|意外|興味|観察|セラス|サメ)/.test(text))return POSE2;
  if(!meta.privateLine&&!meta.newsId&&/^(?:ふむ|おや|さて……|さて、どう)/.test(text)&&/(考え|面白|興味|迷う|どちら|どうしよう)/.test(text))return POSE2;
  return base;
 }
 // Frame coordinates correspond to the existing 444:465 portrait-frame aspect ratio.
 function layout(w,h,b){
  if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0||!b||b.length!==4||b.some(v=>!Number.isFinite(v)))return null;
  const [x,y,right,bottom]=b,bw=right-x,bh=bottom-y;
  if(x<0||y<0||right>w||bottom>h||bw<=0||bh<=0)return null;
  const scale=Math.min(444*.96/bw,465*.985/bh);
  return {width:100*w*scale/444,left:100*(444*.99-right*scale)/444,top:100*(465-bottom*scale)/465};
 }
 function alphaBounds(bytes,w,h){
  if(!bytes||bytes.length!==w*h*4||w<1||h<1)return null;
  let left=w,top=h,right=0,bottom=0,empty=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const a=bytes[(y*w+x)*4+3];if(a<24){empty++;continue;}
   left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);
  }
  if(empty/(w*h)<.1||right<=left||bottom<=top)return null;
  return [Math.max(0,left-1),Math.max(0,top-1),Math.min(w,right+1),Math.min(h,bottom+1)];
 }
 function measure(img,doc,path){
  // Two author-aligned 1012x850 sources share one crop; do not scale by unrelated marks.
  if([POSE2,LAUGH].includes(path)&&img.naturalWidth===1012&&img.naturalHeight===850)return layout(1012,850,[550,351,1012,850]);
  const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)return null;
  try{
   const scale=Math.min(1,512/Math.max(w,h)),cw=Math.max(1,Math.round(w*scale)),ch=Math.max(1,Math.round(h*scale));
   const canvas=doc.createElement('canvas');canvas.width=cw;canvas.height=ch;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,cw,ch);
   const b=alphaBounds(ctx.getImageData(0,0,cw,ch).data,cw,ch);
   if(b)return layout(w,h,[b[0]*w/cw,b[1]*h/ch,b[2]*w/cw,b[3]*h/ch]);
  }catch{}
  // Fallback for the supplied 1012×850 reference composition (not background removal).
  if(Math.abs(w/h/(1012/850)-1)<.025)return layout(w,h,[615*w/1012,406*h/850,972*w/1012,h]);
  return null;
 }
 return {DEFAULT,POSE2,LAUGH,authored:[...authored],choose,layout,alphaBounds,measure};
})();
