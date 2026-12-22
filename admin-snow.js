'use strict';
(() => {
  const panel = document.querySelector('#snow');
  const host = document.querySelector('#snow-stage');
  const room = document.querySelector('#console');
  const close = () => { panel.open = false; host.replaceChildren(); };
  new MutationObserver(() => { if (room.hidden) close(); })
    .observe(room, {attributes:true, attributeFilter:['hidden']});
  panel.addEventListener('toggle', () => {
    if (!panel.open || room.hidden) return close();
    const stage = document.createElement('iframe');
    stage.title = 'クリスマスもちの雪原';
    stage.style.cssText = 'width:100%;height:275px;border:0;border-radius:15px;display:block';
    stage.srcdoc = `<!doctype html><html lang="ja"><meta charset="utf-8">
      <link rel="stylesheet" href="./mochi.css?v=009">
      <style>
      body{margin:0;overflow:hidden;height:100vh;background:
      radial-gradient(circle,#fff 1.5px,transparent 2px) 0 0/47px 43px,
      radial-gradient(circle,#fff9 1px,transparent 2px) 13px 17px/31px 39px,
      linear-gradient(#326480,#a4d4e6 64%,#eefaff 65%,#d0edf6)}
      .mochi-root,.mochi-img{width:120px;height:120px}
      .mochi-root{transform:translateY(-13px)}
      .mochi-root .mochi-bubble{bottom:115px;z-index:3}
      .gear{position:absolute;height:auto;pointer-events:none}
      </style><body data-mochi-preview>
      <div hidden><button id="mochi-toggle"></button><button id="mochi-recall"></button>
      <span id="mochi-status"></span><span id="mochi-asset-status"></span>
      <div id="mochi-character-list"></div></div>
      <script src="./mochi-characters.js?v=008"></script><script src="./mochi.js?v=snow2"></script></body></html>`;
    stage.onload = () => {
      if (!stage.isConnected || room.hidden) return;
      const doc = stage.contentDocument;
      if (!doc.getElementById('mochi-choice-chika')) {
        host.textContent = '読み込めませんでした。試着室を開き直してください。';
        return;
      }
      const error = document.createElement('div');
      error.setAttribute('role','status');
      host.append(error);
      // Crown centres in 116-unit thumbnails. Each row follows nominal, then walk frames.
      // Lift, tap and idle poses use their own numbered sequences.
      // Constrain the base to solid hair. Avoid isolated curls and white face pixels.
      const surface=doc.createElement('canvas');
      surface.width=surface.height=116;
      const brush=surface.getContext('2d',{willReadFrequently:true});
      const fitted=new Map();
      function fitRoot(img,id,part,x,y) {
        const key=id+':'+img.dataset.pose+':'+part;
        if (fitted.has(key)) return fitted.get(key);
        brush.clearRect(0,0,116,116);
        brush.drawImage(img,0,0,116,116);
        const pixels=brush.getImageData(0,0,116,116).data;
        function solid(a,b) {
          const i=(a+b*116)*4;
          return pixels[i+3]>215 && pixels[i+2]<218;
        }
        let best=Infinity,result=[x,y];
        for(let j=y-10;j<=y+12;j++)for(let i=x-12;i<=x+12;i++){
          const cost=(x-i)**2+(y-j)**2;
          if (cost>=best)continue;
          if (![[-3,0],[3,0],[0,3],[0,-4],[-3,-2],[3,-2],[0,0]].every(([a,b])=>solid(i+a,j+b)))continue;
          result=[i,j];best=cost;
        }
        fitted.set(key,result);
        return result;
      }
      const crowns = {
        chika: {
          mochi:[[56,58]], idol:[[56,55],[56,59]], up:[[58,57],[57,48],[57,41],[57,40],[57,39]],
          tap:[[59,55],[58,53],[56,53]],
          sita:[[58,58],[59,61],[58,57],[58,54]],
          hidari:[[51,62],[52,67],[51,70],[51,55]], migi:[[65,63],[64,67],[64,70],[68,56]],
          hsita:[[56,62],[54,65],[55,64],[52,54]], msita:[[60,62],[62,65],[61,64],[64,54]],
          hue:[[53,61],[54,63],[54,69],[56,52]], mue:[[63,61],[62,63],[62,69],[60,52]],
          ue:[[58,62],[58,66],[58,70],[58,54]]
        },
        you: {
          mochi:[[57,57]], idol:[[58,57],[58,60]], up:[[58,58],[59,51],[57,41],[58,41],[58,42]],
          tap:[[57,57],[58,57],[59,57],[59,57]],
          sita:[[58,57],[58,58],[58,62],[58,57]],
          hidari:[[61,59],[59,64],[58,66],[58,55]], migi:[[55,59],[57,64],[58,66],[58,55]],
          hsita:[[61,60],[59,65],[58,62],[52,54],[57,66]], msita:[[55,60],[57,65],[58,65],[64,57],[59,66]],
          hue:[[56,59],[55,62],[54,65],[56,53]], mue:[[60,59],[61,62],[62,65],[60,53]],
          ue:[[58,59],[58,62],[58,66],[58,53]]
        }
      };
      function pose(id,file) {
        const [dir] = file.split('.');
        const [view,action] = dir.split('_');
        const kind = view==='mochi' ? action.replace(/\d+$/,'') : view;
        const key = kind==='nomal' ? 'mochi' : kind;
        const i = Number(dir.match(/\d+$/)?.[0] || 0);
        const offset = view==='mochi' && i && !(key==='tap' && id==='you') ? 1 : 0;
        const [x,y] = crowns[id][key][i-offset];
        return {x,y,view};
      }
      for (const id of ['chika','you']) {
        const row = document.createElement('div');
        row.style.cssText='display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:10px 0';
        const choice=doc.getElementById('mochi-choice-'+id);
        const visible=document.createElement('button');
        visible.type='button'; visible.className='quiet';
        visible.onclick=()=>choice.click();
        const sync=()=>{
          visible.disabled=choice.disabled;
          visible.textContent=choice.textContent;
          if (!choice.disabled && !doc.getElementById('mochiRoot-'+id)) visible.textContent+='（表示）';
          const msg=doc.getElementById('mochi-asset-status').textContent;
          if (/ません/.test(msg)) error.textContent=msg;
        };
        new MutationObserver(sync).observe(choice.parentElement.parentElement,{childList:true,subtree:true,attributes:true});
        sync();
        const hat=document.createElement('select');
        hat.style.cssText='width:auto;flex:1;min-width:104px;margin:0';
        hat.setAttribute('aria-label',stage.contentWindow.mochiCharacters[id].name+'の衣装');
        for(const name of ['なし','サンタ帽','トナカイ']) hat.add(new Option(name));
        hat.selectedIndex=id==='chika'?2:1;
        visible.style.width="auto";
        row.append(visible,hat); host.append(row);
        function dress(img) {
          const root=img.parentElement;
          if (!root || !img.naturalWidth) return;
          const {x,y,view}=pose(id,img.dataset.pose || 'mochi_nomal.png');
          const side=view==='hidari'||view==='migi';
          const back=['hue','mue','ue'].includes(view);
          const sign=({hidari:-1,migi:1,hsita:-1,msita:1,hue:-1,mue:1})[view] || 0;
          const spare=new Set(root.querySelectorAll('.gear'));
          // Rotate around the antler root or centre of the fur band.
          function put(part,cx,cy,w,angle,mirror=false) {
            const item=root.querySelector('.gear.'+part) || doc.createElement('img');
            spare.delete(item);
            item.alt=''; item.className='gear '+part;
            const hatPart=part==='santa';
            if (!hatPart) [cx,cy]=fitRoot(img,id,part,cx,cy);
            const ax=hatPart ? .38 : part==="left" ? .7 : .3;
            const ay=hatPart ? .81 : .98;
            const height=w*(hatPart?152/260:part==='left'?210/162:210/166);
            const pct=v=>v/116*100+'%';
            Object.assign(item.style,{
              left:pct(cx-w*ax),top:pct(cy-height*ay),width:pct(w),
              transformOrigin:ax*100+'% '+ay*100+'%',
              transform:'rotate('+angle+'deg) scaleX('+(mirror?-1:1)+')'
            });
            item.onerror=()=>{error.textContent='衣装の読み込みに失敗しました。'};
            if (item.parentNode) return;
            item.src='./assets/mochi-xmas/'+part+'.png';
            root.append(item);
          }
          const chika=id==='chika';
          // Keep the original question mark clear of the hat during the tap reaction.
          const tapped=hat.selectedIndex===1 && /^mochi_tap[123]/.test(img.dataset.pose);
          const mark=root.querySelector('.reaction');
          if (tapped) {
            const cut=chika && img.dataset.pose==='mochi_tap1.png' ? 37.5 : 40;
            const layer=mark || doc.createElement('img');
            layer.className='reaction';
            layer.alt='';
            layer.style.cssText='position:absolute;left:-34%;top:-6%;width:100%;height:100%;pointer-events:none;clip-path:inset(0 0 '+(100-cut)+'% 0)';
            layer.src=img.src;
            img.style.clipPath='inset('+cut+'% 0 0 0)';
            if (!mark)root.append(layer);
          } else {
            mark?.remove();
            img.style.clipPath='';
          }
          if (hat.selectedIndex===1) {
            const width=chika && back ? 83 : 78;
            const dx=side ? -sign*(chika?2:0) : back && chika ? 3 : sign*(chika?-1:1);
            const dy=side ? (chika?5:7) : back ? 12 : sign ? 8 : 9;
            put('santa',x+dx,y+dy,width,-sign*(side?11:6),sign>0 || view==='ue');
          }
          if (hat.selectedIndex===2) {
            if (side) {
              put(sign>0?'left':'right',x-sign*(chika?15:8),y+(chika?9:11),23,-sign*24);
            } else {
              const spread=sign ? 15 : back || /_up/.test(img.dataset.pose) ? 16 : 19;
              for (const s of [-1,1]) {
                const far=sign && s===sign;
                put(s<0?'left':'right',x+sign*(back?-2:3)+s*spread,
                  y+(far?11:12),far?19:23,s*(far?12:19));
              }
            }
          }
          spare.forEach(node=>node.remove());
        }
        const update=()=>{
          const img=doc.querySelector('#mochiRoot-'+id+' .mochi-img');
          if (img?.complete) dress(img);
        };
        doc.addEventListener('load',e=>{
          if (e.target.matches?.('#mochiRoot-'+id+' .mochi-img')) dress(e.target);
        },true);
        hat.onchange=update;
        update();
      }
      const recall=document.createElement('button');
      recall.type='button'; recall.textContent='中央に呼び戻す'; recall.className='quiet';
      recall.onclick=()=>doc.getElementById('mochi-recall').click();
      const directions=document.createElement('div');
      directions.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:8px 0';
      for (const [dir,title] of Object.entries({
        upLeft:'↖ 左奥',up:'↑ 背面',upRight:'↗ 右奥',left:'← 左',idle:'通常',right:'右 →',
        downLeft:'↙ 左前',down:'↓ 正面',downRight:'↘ 右前'
      })) {
        const button=document.createElement('button');
        button.type='button';button.className='quiet';button.textContent=title;
        button.onclick=()=>stage.contentWindow.previewDirection(dir);
        directions.append(button);
      }
      host.append('向きを選んで試着',directions,recall);
    };
    host.replaceChildren(stage);
  });
})();
