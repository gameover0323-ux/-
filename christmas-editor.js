'use strict';
window.christmasEditor=function(root,{owned,value,save,selectIcon}){
 const X=window.Christmas26;
 root.innerHTML=`<h3>🎄 2026クリスマスもち</h3>
 <p>12月25日 23:59まで（日本時間）。もち1体に好きな飾りをつけよう。最後に保存した1体は、26日以降も選べます。</p>
 <label>もとにするもち<select data-key="base"></select></label>
 <label data-key="poseLabel" hidden>ポーズ・向き<select data-key="pose"></select></label>
 <div class="x26-stage"><canvas data-key="stage" width="480" height="480" aria-label="飾りをドラッグして移動"></canvas>
 <div><canvas data-key="small" width="144" height="144"></canvas><small>仕上がり</small></div></div>
 <div class="x26-tools" data-key="tools"></div>
 <p class="muted">飾りをタップして追加・選択。選んだ飾りを指で動かせます。</p>
 <fieldset data-key="controls"><legend data-key="caption"></legend>
 <label>大きさ<input type="range" min="8" max="90" data-key="w"></label>
 <label>回転<input type="range" min="-180" max="180" data-key="a"></label>
 <div class="x26-tools"><button type="button" class="quiet" data-key="front">手前へ</button><button type="button" class="quiet" data-key="remove">外す</button><button type="button" class="quiet" data-key="reset">位置戻し</button></div></fieldset>
 <button type="button" class="primary" data-key="save">この1体を保存して選択</button>
 <p role="status" data-key="note"></p><small>保存すると前のデザインを上書きします。公開するには下の「審査に送る」も押してください。送信するのは素材と配置の情報です。</small>`;
 const $=key=>root.querySelector('[data-key="'+key+'"]'),stage=$('stage');
 const initial=part=>({part,x:[0,47,73,25][part],y:[0,29,24,24][part],w:part===1?56:25,a:0});
 const m=X.parse(value)||{base:'izumi_smile',layers:[initial(1)]};
 let part=m.layers.at(-1).part,busy=false,drag=null;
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
 const current=()=>m.layers.find(l=>l.part===part);
 function render(){
  const l=current();
  $('controls').hidden=!l;$('save').disabled=!l||busy;
  if(l){$('caption').textContent=X.gifts[part-1].name;$('w').value=l.w;$('a').value=l.a;}
  [...$('tools').children].forEach((b,i)=>{b.setAttribute('aria-pressed',String(i+1===part));b.querySelector('small').textContent=m.layers.some(l=>l.part===i+1)?'配置済み':'＋ 追加';});
  Promise.all([X.draw(stage,m,part),X.draw($('small'),m)]).catch(e=>{$('note').textContent=e.message;$('save').disabled=true;});
 }
 function changed(){ $('note').textContent='未保存';render(); }
 X.gifts.forEach(({src,name},i)=>{
  const b=document.createElement('button');b.type='button';b.className='quiet';
  b.innerHTML='<img alt="" src="'+src+'">'+name+'<small></small>';
  b.onclick=()=>{part=i+1;if(!current()){m.layers.push(initial(part));changed();}else render();};
  $('tools').append(b);
 });
 $('base').onchange=()=>{updatePoses();changed();};
 $('pose').onchange=()=>{m.base=$('pose').value;choices.set($('base').value,m.base);changed();};
 for(const k of ['a','w'])$(k).oninput=()=>{current()[k]=Number($(k).value);changed();};
 $('reset').onclick=()=>{Object.assign(current(),initial(part));changed();};
 $('remove').onclick=()=>{m.layers=m.layers.filter(l=>l.part!==part);part=m.layers.at(-1)?.part||0;changed();};
 $('front').onclick=()=>{const l=current();m.layers=m.layers.filter(v=>v!==l);m.layers.push(l);changed();};
 function point(e){const r=stage.getBoundingClientRect();return [(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height];}
 stage.onpointerdown=e=>{
  if(!e.isPrimary||busy)return;
  const [x,y]=point(e);
  const l=[...m.layers].reverse().find(t=>Math.hypot(t.x-x,t.y-y)<t.w*.53)||current();
  if(!l)return;
  part=l.part;drag={id:e.pointerId,dx:x-l.x,dy:y-l.y};stage.setPointerCapture(e.pointerId);render();
 };
 stage.onpointermove=e=>{
  if(drag?.id!==e.pointerId||!current())return;
  const [x,y]=point(e),limit=n=>Math.max(0,Math.min(100,Math.round(n)));
  Object.assign(current(),{x:limit(x-drag.dx),y:limit(y-drag.dy)});changed();
 };
 stage.onlostpointercapture=()=>{drag=null;};
 $('save').onclick=async()=>{
  if(busy||!current())return;
  const code=X.encode(m);
  if(value&&code!==value&&!confirm('保存済みの2026クリスマスもちを上書きしますか？'))return;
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
