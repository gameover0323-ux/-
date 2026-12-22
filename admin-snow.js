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
      <script src="./mochi-characters.js?v=008"></script><script src="./mochi.js?v=snow1"></script></body></html>`;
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
      const ctx = doc.createElement('canvas').getContext('2d',{willReadFrequently:true});
      ctx.canvas.width = ctx.canvas.height = 192;
      // Locate the first broad row of hair, skipping thin curls and punctuation.
      const cache = new Map();
      function anchors(img) {
        if (cache.has(img.src)) return cache.get(img.src);
        ctx.clearRect(0,0,192,192);
        ctx.drawImage(img,0,0,192,192);
        const data = ctx.getImageData(0,0,192,192).data;
        let head, foot = 170, gap = 0;
        for (let y=0; y<192; y++) {
          let l=192,r=0,n=0;
          for (let x=0; x<192; x++) {
            if (data[(192*y+x)*4+3]<235) continue;
            l=Math.min(l,x); r=x; n++;
          }
          if (!head && n>=45) head={x:(l+r)/2,y};
          if (n>=22) {foot=y; gap=0;}
          else if (head && ++gap>=4) break;
        }
        const point={...(head || {x:96,y:90}),foot};
        cache.set(img.src,point);
        return point;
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
        hat.selectedIndex=id==='chika'?1:2;
        const label=document.createElement('label'), sled=document.createElement('input');
        label.style.cssText='display:flex;align-items:center;margin:0';
        sled.type='checkbox'; sled.checked=id==='chika'; sled.style.width='20px';
        label.append(sled,'ソリ');
        row.append(visible,hat,label); host.append(row);
        function dress(img) {
          const root=img.parentElement;
          if (!root || !img.naturalWidth) return;
          const {x,y,foot}=anchors(img);
          const spare=new Set(root.querySelectorAll('.gear'));
          function put(part,left,top,width) {
            const item=root.querySelector('.gear.'+part) || doc.createElement('img');
            spare.delete(item);
            item.alt=''; item.className='gear '+part;
            item.style.cssText='left:'+left/1.92+'%;top:'+top/1.92+'%;width:'+width/1.92+'%';
            item.onerror=()=>{error.textContent='衣装の読み込みに失敗しました。'};
            if (item.parentNode) return;
            item.src='./assets/mochi-xmas/'+part+'.png';
            root.append(item);
          }
          if (hat.selectedIndex===1) put('santa',x-49,y-48,122);
          if (hat.selectedIndex===2) {
            put('left',x-58,y-39,40);
            put('right',x+18,y-39,40);
          }
          if (sled.checked) put('sleigh',19,foot-19,162);
          spare.forEach(node=>node.remove());
        }
        const update=()=>{
          const img=doc.querySelector('#mochiRoot-'+id+' .mochi-img');
          if (img?.complete) dress(img);
        };
        doc.addEventListener('load',e=>{
          if (e.target.matches?.('#mochiRoot-'+id+' .mochi-img')) dress(e.target);
        },true);
        hat.onchange=sled.onchange=update;
        update();
      }
      const recall=document.createElement('button');
      recall.type='button'; recall.textContent='中央に呼び戻す'; recall.className='quiet';
      recall.onclick=()=>doc.getElementById('mochi-recall').click();
      host.append(recall);
    };
    host.replaceChildren(stage);
  });
})();
