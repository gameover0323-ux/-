'use strict';
(() => {
 const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),kind=q.get('kind')==='mochi'?'mochi':'meal',menu=q.get('menu'),visit=q.get('visit');
 const store=window.privatePhotos,urls=new Set(),choices=[];
 let rows=[],shown=0,epoch=0,busy=false;
 const note=s=>$('gallery-status').textContent=s;
 const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
 function release(){for(const u of urls)URL.revokeObjectURL(u);urls.clear();}
 function visits(){try{const raw=JSON.parse(localStorage.getItem('izumi_yoshinoya_v002')||'{}');return Array.isArray(raw.visits)?raw.visits:[];}catch{return [];}}
 function selection(){
  $('meal').replaceChildren();choices.length=0;
  for(const v of visits().slice().reverse()){if(visit&&v.id!==visit)continue;
   for(const i of (Array.isArray(v.items)?v.items:[])){if(menu&&i.menuId!==menu)continue;
    const index=choices.push({menuId:i.menuId,visitId:v.id})-1;
    $('meal').append(new Option((v.date||'')+' ／ '+(i.name||i.menuId),String(index)));
   }
  }
  $('add-form').hidden=kind!=='meal'||!choices.length;
  if(kind==='meal'&&!choices.length)note('対応する来店記録がありません。先に注文を記録してください。');
 }
 async function next(){
  const token=epoch,end=Math.min(rows.length,shown+12),batch=rows.slice(shown,end);shown=end;$('more').hidden=shown>=rows.length;
  for(const row of batch){
   if(token!==epoch)return;
   const card=el('article');card.className='panel';const img=el('img');img.alt=kind==='mochi'?'もちフォト':'個人料理写真';img.style.cssText='width:100%;max-height:320px;object-fit:contain';img.loading='lazy';
   card.append(img,el('p',new Date(row.created).toLocaleString('ja-JP')));
   const download=el('a','画像を端末に保存');download.download=(kind==='mochi'?'mochi-':'meal-')+row.id+'.jpg';download.hidden=true;
   card.append(download);
   if(kind==='meal'){const b=el('button','代表写真に設定');b.type='button';b.className='quiet';b.onclick=async()=>{try{await store.representative(row.id);note('代表写真を設定しました。');await refresh();}catch{note('設定できませんでした。');}};card.append(b);}
   const del=el('button','削除');del.type='button';del.className='quiet';del.onclick=async()=>{if(!confirm('この個人写真を削除しますか？'))return;try{await store.remove(row.id);note('写真を削除しました。');await refresh();}catch{note('削除できませんでした。');}};
   card.append(del);$('photos').append(card);
   try{const b=await store.image(row.id);if(token!==epoch)return;if(!b)throw Error('missing');const u=URL.createObjectURL(b);urls.add(u);img.src=u;download.href=u;download.hidden=false;}catch{img.remove();card.prepend(el('p','写真を読み込めませんでした。'));}
  }
 }
 async function refresh(){
  const token=++epoch;release();$('photos').replaceChildren();shown=0;$('more').hidden=true;
  const all=await store.list();if(token!==epoch)return;
  rows=all.filter(r=>r.kind===kind&&(!menu||r.menuId===menu)&&(!visit||r.visitId===visit));
  $('count').textContent=rows.length+' 枚';if(!rows.length)$('photos').append(el('p','まだ写真がありません。'));await next();
 }
 $('gallery-title').textContent=kind==='mochi'?'もちマイアルバム':'マイ図鑑・料理写真';
 if(kind==='mochi'){$('back').href='./mochi-studio.html?v=031';$('open').hidden=false;$('album-help').hidden=false;}
 else selection();
 $('add-form').onsubmit=async e=>{e.preventDefault();if(busy)return;const file=$('file').files?.[0],choice=choices[Number($('meal').value)];if(!file||!choice)return;busy=true;$('add').disabled=true;try{await store.save(file,{kind:'meal',...choice});$('file').value='';note('マイ図鑑に保存しました。オンライン送信はしていません。');await refresh();}catch(e){note('保存できませんでした。空き容量・画像形式を確認してください。');}finally{busy=false;$('add').disabled=false;}};
 $('more').onclick=()=>next().catch(()=>note('読み込みに失敗しました。'));
 window.addEventListener('pagehide',()=>{epoch++;release();});
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh().catch(()=>note('写真を読み込めません。'));});
 refresh().catch(()=>note('写真の保存領域を開けません。ブラウザの設定をご確認ください。'));
})();