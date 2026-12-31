'use strict';
(function studioApp(){
 const $=id=>document.getElementById(id), canvas=$('scene'),ctx=canvas.getContext('2d');
 const poses=[['mochi_nomal.png','通常'],['mochi_tap3.png','おしゃべり'],['mochi_up5.png','ジャンプ'],['mochi_idol2.png','かがむ'],['sita_nomal.png','正面'],['hidari_nomal.png','左向き'],['migi_nomal.png','右向き'],['ue_nomal.png','後ろ向き'],['msita_nomal.png','右ななめ前'],['hsita_nomal.png','左ななめ前'],['mue_nomal.png','右ななめ後ろ'],['hue_nomal.png','左ななめ後ろ']];
 const configs={...window.mochiCharacters,izumi_smile:{name:'いずみもち',assetType:'still',src:'./assets/profile-mochi/izumi_smile.png'},izumi_sleepy:{name:'おやすみいずみもち',assetType:'still',src:'./assets/profile-mochi/izumi_sleepy.png'}}, assets=new Map(), MAX=20;
 const rewardApi=window.gameMochiRewards,owned=new Set(rewardApi.defaults);
 for(const [id,m] of Object.entries(rewardApi.items))configs[id]={...m,src:m.photoSrc||m.src,crop:m.photoCrop||m.crop,assetType:'still'};
 const groups={chika:['chika'],you:['you'],izumi:['izumi_smile','izumi_sleepy',...Object.keys(rewardApi.items).filter(id=>id.startsWith('izumi_'))],ceras:['ceras']};
 // The admin-only rehearsal passes temporary layers to an isolated srcdoc frame.
 const rehearsal=location.href==='about:srcdoc' && window.studioRehearsal;
 function unlockGifts(gifts){
  if(groups.gifts)return;
  groups.gifts=gifts.map(({id,name,src})=>{
   configs[id]={name,src,assetType:'still'};
   return id;
  });
  const tab=document.createElement('button');
  tab.type='button';tab.className='quiet';tab.dataset.studioGroup='gifts';
  tab.textContent='クリスマス素材';tab.style.gridColumn='1 / -1';
  document.querySelector('.studio-tabs').prepend(tab);
  if(!rehearsal){tabs.push(tab);tab.onclick=()=>{if(!loading){activeGroup='gifts';renderPicker();}};}
 }
 const groupOf=id=>Object.keys(groups).find(g=>groups[g].includes(id));
 const variantNames={izumi_smile:'通常',izumi_sleepy:'おやすみ',izumi_cry:'ふやけ泣き',izumi_gentle:'微笑み',izumi_edelfied:'Edelied'};
 if(rehearsal)unlockGifts(rehearsal);
 if(!rehearsal&&owned.has('ny27')){
  groups.ny27=['ny27'];
  const tab=document.createElement('button');
  tab.type='button';tab.className='quiet';tab.dataset.studioGroup='ny27';
  tab.textContent=configs.ny27.name;tab.style.gridColumn='1 / -1';
  document.querySelector('.studio-tabs').prepend(tab);
 }
 const tabs=[...document.querySelectorAll('[data-studio-group]')];
 const selections=new Map();let activeGroup=rehearsal?'gifts':'izumi',previewJob=0;
 const optionKey=(character,pose)=>character+':'+pose;
 const availableCharacter=id=>!Object.hasOwn(rewardApi.items,id)||owned.has(id);
 const posesFor=character=>configs[character]?.assetType==='still'?[['still','通常']]:poses;
 function groupOptions(group){
  return (groups[group]||[]).flatMap(character=>posesFor(character).map(([pose,label])=>({character,pose,key:optionKey(character,pose),label:group==='gifts'||group==='ny27'?configs[character].name:group==='izumi'?variantNames[character]||configs[character].name:label,unlocked:availableCharacter(character),unlock:configs[character].unlock||''})));
 }
 function setOptions(select,rows,value){
  select.replaceChildren(...rows.map(row=>{const o=new Option(row.label+(row.unlocked?'':'（未解放）'),row.key);o.disabled=!row.unlocked;return o;}));
  const picked=rows.find(row=>row.key===value&&row.unlocked)||rows.find(row=>row.unlocked)||null;
  if(picked)select.value=picked.key;else select.selectedIndex=-1;
  return picked;
 }
 function addChoice(){return groupOptions(activeGroup).find(row=>row.key===$('add-pose').value&&row.unlocked)||null;}
 function syncPicker(){
  const choice=addChoice();$('add-pose').disabled=loading||!groupOptions(activeGroup).some(row=>row.unlocked);
  $('add-mochi').disabled=loading||!background||items.length>=MAX||!choice;
 }
 async function preview(){
  const job=++previewJob,row=addChoice(),p=$('add-preview'),c=p.getContext('2d');c.clearRect(0,0,p.width,p.height);
  p.hidden=!row;if(!row)return;
  try{const img=await frame(row.character,row.pose);if(job!==previewJob)return;const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,scale=Math.min(p.width/w,p.height/h);c.drawImage(img,(p.width-w*scale)/2,(p.height-h*scale)/2,w*scale,h*scale);}
  catch{if(job===previewJob){p.hidden=true;}}
 }
 function renderPicker(){
  if(groups.gifts){
   const gifts=activeGroup==='gifts';
   $('add-mochi').textContent=gifts?'＋ 素材を追加':'＋ もちを追加';
   document.querySelector('label[for=add-pose]').textContent=gifts?'プレゼント素材':'ポーズ・向き';
  }
  for(const tab of tabs){const active=tab.dataset.studioGroup===activeGroup;tab.setAttribute('aria-pressed',String(active));}
  const rows=groupOptions(activeGroup),picked=setOptions($('add-pose'),rows,selections.get(activeGroup));
  if(picked)selections.set(activeGroup,picked.key);
  const locked=rows.filter(row=>!row.unlocked);
  $('add-locked').textContent=locked.map(row=>row.label+'：'+row.unlock).join(' ／ ');
  $('add-locked').hidden=!locked.length;syncPicker();void preview();
 }
 let outputBlob=null,albumBusy=false,albumSaved=false;
 let background=null,items=[],selected=null,seq=0,revision=0,loading=false,drag=null,outputUrl=null,photoJob=0,poseJob=0,busy=false;
 const status=s=>$('studio-status').textContent=s;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const load=url=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('画像を読み込めません'));img.src=url;});
 function frame(character,file){
  const key=character+':'+file;if(assets.has(key))return assets.get(key);
  const c=configs[character];
  const task=(async()=>{if(c.assetType==='still'){if(file!=='still')throw Error('ポーズがありません');return rewardApi.crop(await load(c.src),c.crop,document);}if(c.assetType==='files')return load(c.base+file);
   const i=c.frames.indexOf(file);if(i<0)throw Error('コマがありません');
   const atlasKey=character+':atlas';
   if(!assets.has(atlasKey))assets.set(atlasKey,load(c.atlas).catch(e=>{assets.delete(atlasKey);throw e;}));
   const atlas=await assets.get(atlasKey),s=c.frameSize,x=(i%c.columns)*s,y=Math.floor(i/c.columns)*s;
   if(x+s>atlas.naturalWidth||y+s>atlas.naturalHeight)throw Error('素材範囲外');
   const tile=document.createElement('canvas');tile.width=tile.height=s;tile.getContext('2d').drawImage(atlas,x,y,s,s,0,0,s,s);return tile;
  })().catch(e=>{assets.delete(key);throw e;});assets.set(key,task);return task;
 }
 const current=()=>items.find(m=>m.id===selected);
 const sizeOf=m=>m.size/100*Math.min(canvas.width,canvas.height);
 function paint(c,outline){
  c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);
  if(!background)return;c.drawImage(background,0,0,canvas.width,canvas.height);
  for(const m of items){
   const s=sizeOf(m),w=m.image.naturalWidth||m.image.width,h=m.image.naturalHeight||m.image.height,ratio=Math.min(s/w,s/h),dw=w*ratio,dh=h*ratio;
   c.save();c.translate(m.x*canvas.width,m.y*canvas.height);c.rotate(m.angle*Math.PI/180);c.drawImage(m.image,-dw/2,-dh/2,dw,dh);
   if(outline&&m.id===selected){c.strokeStyle='#ffffff';c.lineWidth=Math.max(2,canvas.width/500);c.strokeRect(-dw/2,-dh/2,dw,dh);c.strokeStyle='#394650';c.setLineDash([6,4]);c.strokeRect(-dw/2,-dh/2,dw,dh);}
   c.restore();
  }
 }
 function invalidate(){revision++;outputBlob=null;albumSaved=false;if(outputUrl){URL.revokeObjectURL(outputUrl);outputUrl=null;}$('output').hidden=true;}
 function sync(){
  const m=current(),sel=$('selected');sel.replaceChildren();
  if(!items.length)sel.append(new Option('もちを追加してください',''));
  for(const x of items)sel.append(new Option(configs[x.character].name+' #'+x.id,String(x.id)));
  sel.value=m?String(m.id):'';sel.disabled=!items.length||loading;
  $('edit').disabled=!m||loading;syncPicker();
  $('save-photo').disabled=loading||busy||albumBusy||!background||!items.length;
  $('album-save').disabled=albumBusy||albumSaved||!outputBlob;
  $('count').textContent=items.length+' / '+MAX+' 体';
  if(groups.gifts){
   document.querySelector('label[for=selected]').textContent='編集するもち・素材';
   $('edit').querySelector('legend').textContent='選択中のもち・素材';
   $('count').textContent=items.length+' / '+MAX+' 点';
   $('remove').textContent='選んだものを外す';
   document.querySelector('label[for=pose]').textContent=m&&groupOf(m.character)==='gifts'?'素材を変更':'ポーズ・向き';
  }
  const available=m?groupOptions(groupOf(m.character)):[];setOptions($('pose'),available,m?optionKey(m.character,m.pose):'');$('pose').disabled=!m||loading||available.filter(row=>row.unlocked).length<=1;
  if(m){$('size').value=m.size;$('angle').value=m.angle;$('pos-x').value=Math.round(m.x*1000);$('pos-y').value=Math.round(m.y*1000);}
  paint(ctx,true);
 }
 function change(fn){const m=current();if(!m)return;fn(m);invalidate();sync();}
 $('photo').addEventListener('change',async()=>{
  const file=$('photo').files?.[0];if(!file)return;
  if(file.size>20*1024*1024){status('20MB以下の写真を選んでください。');return;}
  const job=++photoJob;loading=true;poseJob++;drag=null;sync();status('写真を読み込んでいます…');
  const url=URL.createObjectURL(file);
  try{const img=await load(url);if(job!==photoJob)return;
   const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)throw Error('invalid image');
   const ratio=Math.min(1,1600/Math.max(w,h));
   canvas.width=Math.max(1,Math.round(w*ratio));canvas.height=Math.max(1,Math.round(h*ratio));
   canvas.style.maxHeight='none';
   background=img;items=[];selected=null;invalidate();$('workspace').hidden=false;status('写真を読み込みました。もちを追加しよう！');
  }catch(e){if(job===photoJob)status('写真を読み込めませんでした。JPEG・PNGなどをお試しください。');}
  finally{URL.revokeObjectURL(url);if(job===photoJob){loading=false;sync();}}
 });
 async function add(character,pose,placement={}){
  if(!background||loading||items.length>=MAX||!availableCharacter(character)||!posesFor(character).some(([file])=>file===pose))return;
  const job=photoJob;loading=true;sync();
  try{const image=await frame(character,pose);if(job!==photoJob||!availableCharacter(character))return;
   if(groups.gifts&&groupOf(character)==='gifts'){
    const i=groups.gifts.indexOf(character);
    placement={x:[.5,.68,.32][i],y:.27,size:i===0?36:20};
   }
   const id=++seq;items.push({id,character,image,pose,x:.3+(items.length%4)*.13,y:.65-Math.floor(items.length/4)*.1,size:25,angle:0,...placement});selected=id;invalidate();status(configs[character].name+'を追加しました。');
  }catch(e){if(job===photoJob)status('もち素材を読み込めませんでした。');}
  finally{if(job===photoJob){loading=false;sync();}}
 }
 for(const tab of tabs)tab.addEventListener('click',()=>{if(loading)return;activeGroup=tab.dataset.studioGroup;renderPicker();});
 $('add-pose').addEventListener('change',()=>{const row=addChoice();if(row)selections.set(activeGroup,row.key);syncPicker();void preview();});
 $('add-mochi').addEventListener('click',()=>{const row=addChoice();if(row)void add(row.character,row.pose);});
 $('selected').addEventListener('change',()=>{selected=Number($('selected').value);sync();});
 $('pose').addEventListener('change',async()=>{
  const m=current();if(!m||loading)return;const row=groupOptions(groupOf(m.character)).find(row=>row.key===$('pose').value&&row.unlocked);if(!row)return;
  const job=++poseJob,photo=photoJob;loading=true;sync();
  try{const image=await frame(row.character,row.pose);if(job!==poseJob||photo!==photoJob||!items.includes(m)||!availableCharacter(row.character))return;m.character=row.character;m.image=image;m.pose=row.pose;invalidate();}
  catch(e){status('ポーズの読み込みに失敗しました。');}
  finally{if(job===poseJob&&photo===photoJob){loading=false;sync();}}
 });
 for(const [id,fn] of [['size',(m,v)=>m.size=v],['angle',(m,v)=>m.angle=v],['pos-x',(m,v)=>m.x=v/1000],['pos-y',(m,v)=>m.y=v/1000]])$(id).addEventListener('input',()=>change(m=>fn(m,Number($(id).value))));
 $('front').addEventListener('click',()=>change(m=>{items=items.filter(x=>x!==m);items.push(m);}));
 $('remove').addEventListener('click',()=>{items=items.filter(m=>m.id!==selected);selected=items.at(-1)?.id??null;invalidate();sync();});
 $('clear').addEventListener('click',()=>{items=[];selected=null;invalidate();sync();});
 function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};}
 function hit(m,p){const dx=(p.x-m.x)*canvas.width,dy=(p.y-m.y)*canvas.height,a=-m.angle*Math.PI/180,s=sizeOf(m)/2;return Math.abs(dx*Math.cos(a)-dy*Math.sin(a))<=s&&Math.abs(dx*Math.sin(a)+dy*Math.cos(a))<=s;}
 canvas.addEventListener('pointerdown',e=>{if(loading||drag||!e.isPrimary)return;const p=point(e),m=[...items].reverse().find(x=>hit(x,p));if(!m)return;selected=m.id;drag={id:e.pointerId,m,dx:p.x-m.x,dy:p.y-m.y};canvas.setPointerCapture(e.pointerId);sync();});
 canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const p=point(e);drag.m.x=clamp(p.x-drag.dx,0,1);drag.m.y=clamp(p.y-drag.dy,0,1);invalidate();sync();});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{if(drag?.id===e.pointerId)drag=null;});
 $('save-photo').addEventListener('click',()=>{
  if(!background||!items.length||busy||loading)return;busy=true;sync();const rev=revision;
  const out=document.createElement('canvas');out.width=canvas.width;out.height=canvas.height;paint(out.getContext('2d'),false);
  out.toBlob(blob=>{busy=false;if(rev!==revision){sync();return;}if(!blob){status('画像の作成に失敗しました。');sync();return;}
   outputBlob=blob;albumSaved=false;window.inlineReview.reset('mochi-inline-review');$('mochi-inline-status').textContent='';if(outputUrl)URL.revokeObjectURL(outputUrl);outputUrl=URL.createObjectURL(blob);$('output-img').src=outputUrl;$('download').href=outputUrl;$('output').hidden=false;status('完成！ 画像を保存してください。');sync();},'image/jpeg',.9);
 });
 window.inlineReview.bind('mochi-inline-review');
 $('album-save').onclick=async()=>{
  if(albumBusy||albumSaved||!outputBlob)return;
  const blob=outputBlob,rev=revision,submission=window.inlineReview.read('mochi-inline-review');
  const note=s=>{status(s);if(rev===revision)$('mochi-inline-status').textContent=s;};
  albumBusy=true;sync();
  try{
   const meta=await window.privatePhotos.save(blob,{kind:'mochi'});
   if(rev===revision)albumSaved=true;
   if(!submission)note('マイアルバムに保存しました。端末内保存のみ。');
   else{note('マイアルバム保存済み。公開審査へ送信中…');try{await window.inlineReview.photo('mochi',null,await window.privatePhotos.image(meta.id),submission);note('保存・公開審査申請が完了しました（まだ非公開）。');}catch(e){note('保存済み。公開申請は未確認：'+String(e.message||e));}}
  }catch{note('マイアルバムに保存できません。空き容量をご確認ください。');}
  finally{albumBusy=false;sync();}
 };
 renderPicker();sync();
 if(rehearsal){
  // No account reads, album writes or review submissions during rehearsal.
  $('album-save').onclick=null;
  const sample=document.createElement('canvas');sample.width=1080;sample.height=720;
  const sky=sample.getContext('2d'),gradient=sky.createLinearGradient(0,0,0,720);
  gradient.addColorStop(0,'#233553');gradient.addColorStop(1,'#a3cadf');
  sky.fillStyle=gradient;sky.fillRect(0,0,1080,720);sky.fillStyle='#f9fbff';
  for(let i=0;i<135;i++){sky.beginPath();sky.arc((137*i)%1080,(83*i*i+53*i)%560,1+i%4,0,7);sky.fill();}
  sky.beginPath();sky.ellipse(540,790,1050,249,0,0,7);sky.fill();
  background=sample;canvas.width=1080;canvas.height=720;$('workspace').hidden=false;
  void add('izumi_smile','still',{x:.5,y:.59,size:59});
  return;
 }
 async function refreshRewards(){const b=$('mochi-reward-refresh');b.disabled=true;try{const c=await rewardApi.sessionClient(),r=await rewardApi.read(c);if(c){
   try{const state=await window.Christmas26.rpc(c,'self');if(state.received)unlockGifts(window.Christmas26.gifts);}
   catch{$('mochi-reward-info').textContent='限定素材の確認に失敗しました。';}
  }
  if(r.ready){owned.clear();for(const id of r.owned)owned.add(id);$('mochi-reward-info').textContent='報酬もちの解放状況を確認しました。';}else{$('mochi-reward-info').textContent='報酬もちを確認できません。公開プロフィールで認証してから再確認してください。';}}finally{b.disabled=false;renderPicker();sync();}}
 $('mochi-reward-refresh').onclick=refreshRewards;void refreshRewards();
})();
