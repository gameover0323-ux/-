'use strict';
(() => {
 const mochi=Object.freeze({izumi_smile:{name:'いずみもち',src:'./assets/profile-mochi/izumi_smile.png'},izumi_sleepy:{name:'おやすみいずみもち',src:'./assets/profile-mochi/izumi_sleepy.png'}});
 const titles=Object.freeze({hall_challenger:'気まぐれ挑戦者',hall_master:'猛者認定'});
 const known=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
 const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
 const clean=(profile,fallback)=>({name:typeof profile?.name==='string'&&profile.name?profile.name:String(fallback||'名無し'),bio:typeof profile?.bio==='string'?profile.bio:'',mochi:known(mochi,profile?.mochi)?profile.mochi:'izumi_smile',title:known(titles,profile?.title)?profile.title:null});
 function image(id,cls){const m=mochi[known(mochi,id)?id:'izumi_smile'];const img=node('img',undefined,cls);img.src=m.src;img.alt=m.name;img.decoding='async';return img;}
 let dialog;
 function popup(p,options={}){
  if(!dialog){dialog=node('dialog',undefined,'player-popup');dialog.setAttribute('aria-label','公開プロフィール');document.body.append(dialog);}
  const close=node('button','閉じる','quiet');close.type='button';close.onclick=()=>dialog.close();
  const header=node('div',undefined,'player-popup-head'),text=node('div');header.append(image(p.mochi,'player-big-icon'),text);
  text.append(node('strong',p.name),node('p',p.title?titles[p.title]:'称号未設定','player-title'),node('small',mochi[p.mochi].name));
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
 window.gamePlayerCard={mochi,titles,clean,image,mount,popup};
})();