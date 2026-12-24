'use strict';
(() => {
 const mochi=Object.freeze({izumi_smile:{name:'いずみもち',src:'./assets/profile-mochi/izumi_smile.png'},izumi_sleepy:{name:'おやすみいずみもち',src:'./assets/profile-mochi/izumi_sleepy.png'},...window.gameMochiRewards?.items});
 const catalog=window.gameTitleCatalog||{hall_challenger:{name:'気まぐれ挑戦者',rank:4},hall_master:{name:'猛者認定',rank:6}};
 const titles=Object.freeze(Object.fromEntries(Object.entries(catalog).map(([k,v])=>[k,v.name])));
 const slots=p=>(Array.isArray(p?.titles)?p.titles:p?.title?[p.title]:[]).filter(id=>Object.prototype.hasOwnProperty.call(catalog,id)).slice(0,4);
 function titleLine(ids){const root=node('span',undefined,'title-line');for(const id of slots({titles:ids})){const t=catalog[id],s=node('span',t.name,'title-rank title-rank-'+t.rank);s.title=(t.rank===6?'虹色☆':'☆'.repeat(t.rank))+' '+t.name;root.append(s);}if(!root.children.length)root.textContent='称号未設定';return root;}
 const known=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
 const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
 const special=id=>window.Christmas26?.parse(id);
 const clean=(profile,fallback)=>({name:typeof profile?.name==='string'&&profile.name?profile.name:String(fallback||'名無し'),bio:typeof profile?.bio==='string'?profile.bio:'',mochi:(special(profile?.mochi)||known(mochi,profile?.mochi))?profile.mochi:'izumi_smile',title:known(titles,profile?.title)?profile.title:null,titles:slots(profile)});
 function image(id,cls){if(special(id))return window.Christmas26.image(id,cls);const m=mochi[known(mochi,id)?id:'izumi_smile'];const img=node('img',undefined,cls);img.src=m.src;img.alt=m.name;img.decoding='async';if(m.crop){const [x,y,w,h]=m.crop;img.style.objectViewBox=`inset(${y}px ${768-x-w}px ${768-y-h}px ${x}px)`;}return img;}
 let dialog;
 function popup(p,options={}){
  if(!dialog){dialog=node('dialog',undefined,'player-popup');dialog.setAttribute('aria-label','公開プロフィール');document.body.append(dialog);}
  const close=node('button','閉じる','quiet');close.type='button';close.onclick=()=>dialog.close();
  const header=node('div',undefined,'player-popup-head'),text=node('div');header.append(image(p.mochi,'player-big-icon'),text);
  const line=node('p',undefined,'player-title');line.append(titleLine(p.titles));text.append(node('strong',p.name),line,node('small',special(p.mochi)?window.Christmas26.iconName(p.mochi):mochi[p.mochi].name));
  const bio=node('p',p.bio||'自己紹介はまだありません。','player-bio');
  dialog.replaceChildren(header,node('h3','自己紹介'),bio);
  if(options.report){const report=node('button','プロフィール・投稿を通報する','quiet');report.type='button';report.onclick=()=>{dialog.close();options.report();};dialog.append(report);}
  dialog.append(close);if(!dialog.open)dialog.showModal();
 }
 function mount(root,profile,fallback,options={}){
  const p=clean(profile,fallback),wrap=node('span',undefined,'player-inline'),name=node('span',p.name,'player-name'),button=node('button',undefined,'player-icon-button');
  button.type='button';button.setAttribute('aria-label',p.name+'のプロフィールを開く');button.append(image(p.mochi,'player-tiny-icon'));
  button.onclick=e=>{e.stopPropagation();popup(p,options);};wrap.append(name,button);root.replaceChildren(wrap);
 }
 window.gamePlayerCard={mochi,titles,catalog,slots,titleLine,clean,image,mount,popup};
})();