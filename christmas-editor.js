'use strict';
window.christmasEditor=function(root,{owned,value,save,selectIcon,slot=24}){
 const X=window.Christmas26;
 root.innerHTML=`<h3>🎄 ${X.slotName(slot)}</h3>
 <p>12月25日 23:59まで（日本時間）。もち1体に好きな飾りをつけよう。保存したもちは26日以降も選べます。</p>
 <label>もとにするもち<select data-key="base"></select></label>
 <label data-key="poseLabel" hidden>ポーズ・向き<select data-key="pose"></select></label>
 <div class="x26-stage"><canvas data-key="stage" width="480" height="480" aria-label="選択したもち・飾りをドラッグして移動"></canvas>
 <div><canvas data-key="small" width="144" height="144"></canvas><small>仕上がり</small></div></div>
 <div class="x26-tools" data-key="tools"></div>
 <p class="muted">飾りは合計12個まで。動かしたいものを下で選び、画像を指でスライドしてね。</p>
 <label>動かすもの<select data-key="pick"></select></label>
 <fieldset data-key="controls"><legend data-key="caption"></legend>
 <label>大きさ<input type="range" min="8" max="90" data-key="w"></label>
 <details><summary>位置を微調整</summary>
 <label>左右<input type="range" min="0" max="100" data-key="x"></label>
 <label>上下<input type="range" min="0" max="100" data-key="y"></label></details>
 <label data-key="rotation">回転<input type="range" min="-180" max="180" data-key="a"></label>
 <button type="button" class="quiet" data-key="flip">左右反転</button>
 <div class="x26-tools"><button type="button" class="quiet" data-key="front">手前へ</button><button type="button" class="quiet" data-key="remove">外す</button><button type="button" class="quiet" data-key="reset">位置戻し</button></div></fieldset>
 <button type="button" class="primary" data-key="save">この1体を保存して選択</button>
 <p role="status" data-key="note"></p><small>保存するとこの枠だけを上書きします。公開するには下の「審査に送る」も押してください。送信するのは素材と配置の情報です。</small>`;
 const $=key=>root.querySelector('[data-key="'+key+'"]'),stage=$('stage');
 const initial=part=>({part,x:[0,47,73,25][part],y:[0,29,24,24][part],w:part===1?56:25,a:0,flip:false});
 const m=X.parse(value)||{base:'izumi_smile',body:X.defaultBody(),layers:[initial(1)]};
 m.slot=slot;
 let selected=m.layers.at(-1),busy=false,drag=null;
 for(const [id,item] of Object.entries(window.gamePlayerCard.mochi))if(owned.has(id))$('base').add(new Option(item.name,id));
 for(const [id,name] of Object.entries(X.studioBases))$('base').add(new Option(name,id));
 const choices=new Map();
 $('base').value=X.frames.get(m.base)?.character||m.base;
 function updatePoses(){
  const character=$('base').value;
  const rows=[...X.frames].filter(([,f])=>f.character===character);
  $('poseLabel').hidden=!rows.length;
  $('pose').replaceChildren(...rows.map(([id,f])=>new Option(f.label,id)));
  if(rows.length){
   if(X.frames.get(m.base)?.character===character)$('pose').value=m.base;
   else if(choices.has(character))$('pose').value=choices.get(character);
   m.base=$('pose').value;
  }else m.base=character;
 }
 updatePoses();
 const all=()=>[m.body,...m.layers];
 const label=l=>l===m.body?'もち本体':X.gifts[l.part-1].name+' '+(m.layers.filter(t=>t.part===l.part).indexOf(l)+1)+(l.flip?'（反転）':'');
 function list(){
  $('pick').replaceChildren(...all().map((l,i)=>new Option(label(l),String(i))));
  $('pick').value=String(all().indexOf(selected));
 }
 let revision=0;
 function render(){
  const l=selected,body=l===m.body,seq=++revision;
  $('save').disabled=!m.layers.length||busy;
  $('caption').textContent=label(l);
  $('w').min=body?20:8;$('w').max=body?160:90;
  for(const k of ['x','y','w','a'])$(k).value=l[k];
  for(const k of ['rotation','front','remove'])$(k).hidden=body;
  $('front').disabled=l===m.layers.at(-1);
  $('flip').hidden=l.part!==1;
  $('flip').setAttribute('aria-pressed',String(!!l.flip));
  $('flip').textContent=l.flip?'左右反転を戻す':'左右反転';
  for(const b of $('tools').children)b.disabled=m.layers.length>=X.maxLayers;
  Promise.all([X.draw(stage,m,l),X.draw($('small'),m)]).catch(e=>{if(seq===revision){$('note').textContent=e.message;$('save').disabled=true;}});
 }
 function changed(rebuild=false){if(rebuild)list();$('note').textContent=m.layers.length?'未保存':'飾りを1つ以上追加してください。';render();}
 X.gifts.forEach(({src,name},i)=>{
  const b=document.createElement('button');b.type='button';b.className='quiet';
  b.innerHTML='<img alt="" src="'+src+'">＋<br>'+name;
  b.onclick=()=>{
   if(m.layers.length>=X.maxLayers)return;
   const l=initial(i+1);
   for(let j=1;j<=16&&m.layers.some(t=>Math.hypot(t.x-l.x,t.y-l.y)<12);j++){
    l.x=17+((j-1)%4)*22;l.y=20+Math.floor((j-1)/4)*20;
   }
   selected=l;m.layers.push(l);changed(true);
  };
  $('tools').append(b);
 });
 list();
 $('pick').onchange=()=>{selected=all()[Number($('pick').value)];render();};
 $('base').onchange=()=>{updatePoses();selected=m.body;changed(true);};
 $('pose').onchange=()=>{m.base=$('pose').value;choices.set($('base').value,m.base);selected=m.body;changed(true);};
 for(const k of ['a','w','x','y'])$(k).oninput=()=>{selected[k]=Number($(k).value);changed();};
 $('flip').onclick=()=>{if(selected.part===1){selected.flip=!selected.flip;changed(true);}};
 $('reset').onclick=()=>{Object.assign(selected,selected.part?initial(selected.part):X.defaultBody());changed(true);};
 $('remove').onclick=()=>{if(selected.part){m.layers.splice(m.layers.indexOf(selected),1);selected=m.layers.at(-1)||m.body;changed(true);}};
 $('front').onclick=()=>{if(selected.part){m.layers.splice(m.layers.indexOf(selected),1);m.layers.push(selected);changed(true);}};
 function point(e){const r=stage.getBoundingClientRect();return [(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height];}
 stage.onpointerdown=e=>{
  if(!e.isPrimary||busy)return;
  const [x,y]=point(e);
  drag={id:e.pointerId,x,y,dx:x-selected.x,dy:y-selected.y};stage.setPointerCapture(e.pointerId);
 };
 stage.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const [x,y]=point(e),limit=n=>Math.max(0,Math.min(100,Math.round(n)));
  if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<1)return;
  drag.moved=true;
  Object.assign(selected,{x:limit(x-drag.dx),y:limit(y-drag.dy)});changed();
 };
 stage.onpointerup=e=>{
  if(drag?.id!==e.pointerId||drag.moved)return;
  const {x,y}=drag;
  selected=[...m.layers].reverse().find(t=>Math.hypot(t.x-x,t.y-y)<t.w*.48)||m.body;
  list();render();
 };
 stage.onlostpointercapture=()=>{drag=null;};
 $('save').onclick=async()=>{
  if(busy||!m.layers.length)return;
  const code=X.encode(m);
  if(!X.parse(code))return;
  if(value&&code!==value&&!confirm('保存済みの「'+X.slotName(slot)+'」を上書きしますか？'))return;
  busy=true;root.inert=true;$('note').textContent='保存中…';
  try{
   const state=await save(code);
   if(state.icon!==code)throw Error();
   value=code;selectIcon(code);if(!root.querySelector('[data-key=note]'))return;
   $('note').textContent='保存し、パートナーもちに選択しました。公開には審査申請が必要です。';
  }catch(e){
   if(!root.querySelector('[data-key=note]'))return;
   if(e.message?.includes('Event closed')){root.innerHTML='<p>編集期間が終了しました。最後に保存したアイコンはそのまま選べます。</p>';return;}
   $('note').textContent='保存できませんでした。通信と所持状況を確認してください。';
  }finally{busy=false;root.inert=false;}
 };
 render();
};
