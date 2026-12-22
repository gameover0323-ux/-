'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const room=$('console'), panel=$('snow'), popup=$('snow-popup');
  const status=$('snow-status'), studio=$('snow-edit');
  const gifts=['santa','right','left'].map((part,i)=>({
    id:'xmas26_'+part, name:['サンタ帽','トナカイつの右','トナカイつの左'][i],
    src:'./assets/mochi-xmas/'+part+'.png'
  }));
  const titles=[
    {id:'xmas26_santa',name:'サンタ',rank:3,label:'レア'},
    {id:'xmas26_christmas',name:'クリスマス',rank:4,label:'達成'},
    {id:'xmas26_night',name:'聖夜',rank:5,label:'スーパーレア'}
  ];
  const inSeason=ms=>ms>=Date.parse('2026-12-24T00:00:00+09:00') &&
    ms<Date.parse('2026-12-26T00:00:00+09:00');
  const portraits=['izumi_pose_02.png','無題43_20261203095800.png'];
  const lines=day=>[
    [0,day==='24'?'やぁ、メリークリスマス！\n……おや、一日早いって？\nふふっ。君に渡したいものがあってね。明日まで待てなかったんだ。':'やぁ、メリークリスマス！\nふふっ、来てくれたね。\n今日は私に、サンタクロースの役を務めさせてくれるかい？'],
    [0,'実はね、サンタ帽をかぶったもちが、君の画面をぴょこぴょこ跳ね回る……そんな光景をお届けしたくて、あれこれ試していたんだ。'],
    [0,'ところが、帽子のずれを直しているうちに、今度はトナカイのつのが目元にまで……。\n一つひとつ描いてあげたかったんだが、今年は何かと忙しくて、間に合わなかったよ。すまないね。'],
    [1,'そこで、君にひとつお願いだ。\nこの帽子、君の手でもちにかぶせてくれないかい？\nもちフォトスタジオに、トナカイのつのも左右一本ずつ用意したよ。'],
    [0,'次は、ホーム画面を君好みに飾れるようにしたり、プロフィールのアイコンに飾りをつけたり。お気に入りの子を「マイもち」に設定できるようにもする予定だよ。'],
    [0,'そうそう。今日の贈り物と同じものは、来年のクリスマスには配らないんだ。\nつまり君は、たった二日間の配布を逃さずにやって来た、ひと握りの猛者というわけだね。'],
    [1,'どうか胸を張って、誇っておくれ。\n……もっとも、誇れる場所がいささか限られすぎているけれどもね。\nふふっ！'],
    [0,'……さて。少し面映ゆいけれど、これだけは言わせてほしいな。\nクリスマスに、このゲームのことを思い出してくれて、会いに来てくれて、本当にありがとう。'],
    [1,'私から、君へ。\nメリークリスマス！\nさあ、どの子が最初のサンタさんになるのかな？']
  ];
  let received=false, generation=0;
  const allowed=()=>!room.hidden && panel.open;
  function clear(){
    generation++;
    popup.replaceChildren();
    popup.className='';
  }
  function close(){
    if(popup.open)popup.close();
    clear();
  }
  function reset(){
    close();received=false;studio.hidden=true;status.textContent='';
  }
  function show(html,style=''){
    clear();
    popup.className=style;
    popup.innerHTML=html;
    if(!popup.open)popup.showModal();
    popup.scrollTop=0;
  }
  function bindClose(){
    $('snow-exit').onclick=close;
  }
  function present(day){
    const pages=lines(day);
    let page=0;
    show(`<div class="winter"><div class="snow-head"><span>2026　12 / ${day}</span><button type="button" id="snow-exit" aria-label="閉じる">×</button></div>
      <h2>泉からの贈り物</h2>
      <div class="cast"><img alt="桂城泉" id="snow-portrait"></div></div>
      <div class="snow-talk"><div class="between"><b>桂城 泉</b><small id="snow-page"></small></div>
      <p id="snow-line" aria-live="polite"></p>
      <div class="snow-nav"><button type="button" id="snow-prev">戻る</button><button type="button" id="snow-next"></button></div></div>`);
    bindClose();
    const next=$('snow-next'),prev=$('snow-prev');
    function render(){
      const [pose,text]=pages[page];
      $('snow-portrait').src='./assets/characters/'+portraits[pose];
      $('snow-portrait').className=pose?'standard':'think';
      $('snow-line').textContent=text;
      $('snow-page').textContent=(page+1)+' / '+pages.length;
      prev.disabled=page===0;
      next.textContent=page===pages.length-1?'プレゼントを受け取る':'次へ　›';
    }
    prev.onclick=()=>{if(page){page--;render();}};
    next.onclick=()=>{
      if(page<pages.length-1){page++;render();return;}
      if(received || !allowed())return;
      received=true;studio.hidden=false;
      status.textContent='12月'+day+'日受取済み（テスト）　素材3点・称号3つ';
      rewards();
    };
    render();
    next.focus({preventScroll:true});
  }
  function rewards(){
    show(`<div class="winter"><div class="snow-head"><span>CHRISTMAS　2026</span><button type="button" id="snow-exit" aria-label="閉じる">×</button></div>
      <h2>プレゼントを受け取りました</h2></div>
      <div class="snow-talk"><h3>もちフォトスタジオの素材</h3><div class="snow-gifts">${gifts.map(g=>`<div><img src="${g.src}" alt="">${g.name}</div>`).join('')}</div>
      <h3>限定称号</h3><div class="snow-titles">${titles.map(t=>`<div><small>${t.label}</small><b class="title-rank-${t.rank}">${t.name}</b></div>`).join('')}</div>
      <button type="button" id="snow-go">もちフォトスタジオで試す</button>
      <p class="muted">管理室での試用です。実際の所持品には追加されません。</p></div>`,'prizes');
    bindClose();$('snow-go').onclick=openStudio;
  }
  async function openStudio(){
    if(!received || !allowed())return;
    show(`<div class="snow-head"><span>もちフォトスタジオ　試用</span><button type="button" id="snow-exit" aria-label="閉じる">×</button></div><div id="snow-frame">準備中…</div>`,'editing');
    bindClose();
    const token=generation, box=$('snow-frame');
    try {
      const response=await fetch('./mochi-studio.html',{cache:'no-cache'});
      if(!response.ok)throw Error();
      const doc=new DOMParser().parseFromString(await response.text(),'text/html');
      if(token!==generation || !allowed() || !popup.open)return;
      doc.querySelectorAll('script,header,footer,main>p,a:not(#download),#mochi-inline-review').forEach(n=>n.remove());
      for(const id of ['album-save','mochi-reward-info','mochi-reward-refresh'])doc.getElementById(id).hidden=true;
      doc.querySelector('#workspace h2').textContent='もちと素材を配置';
      doc.querySelector('#scene + p').textContent='素材は一つずつドラッグできます。大きさ・回転は下の編集欄で調整できます。';
      doc.querySelector('#workspace h3').textContent='追加するもの';
      doc.querySelector('label[for=selected]').textContent='編集するもち・素材';
      doc.querySelector('legend').textContent='選択中のもち・素材';
      doc.querySelector('#pose + p').textContent='変更しても位置・大きさ・回転はそのままです。';
      doc.querySelector('#save-photo + p').textContent='試用中はJPEGの作成とダウンロードができます。アルバム保存・投稿は行いません。';
      const photo=doc.getElementById('photo').closest('.panel');
      photo.querySelector('h2').textContent='お手持ちの写真に替える';
      doc.querySelector('main').append(photo);
      const frame=document.createElement('iframe');
      frame.title='もちフォトスタジオ（管理室専用）';
      frame.onload=async()=>{
        try{
          if(token!==generation || !frame.isConnected)return;
          const w=frame.contentWindow,d=w.document;
          w.studioRehearsal=gifts;
          for(const file of ['mochi-characters.js','mochi-rewards.js','inline-review.js','mochi-studio.js']){
            if(token!==generation)return;
            await new Promise((resolve,reject)=>{
              const script=d.createElement('script');script.onload=resolve;script.onerror=reject;
              script.src='./'+file+'?v=xmas26a';d.head.append(script);
            });
          }
          if(!d.querySelector('[data-studio-group="gifts"]'))throw Error();
        }catch{box.textContent='試用画面を読み込めませんでした。閉じてからもう一度お試しください。';}
      };
      frame.srcdoc='<!doctype html>'+doc.documentElement.outerHTML;
      box.replaceChildren(frame);
    }catch{box.textContent='スタジオを読み込めませんでした。閉じてからもう一度お試しください。';}
  }
  function launch(){
    if(!allowed())return;
    const day=$('snow-day').value;
    if(!inSeason(Date.parse('2026-12-'+day+'T12:00:00+09:00'))){
      status.textContent='開催期間外のためポップアップは表示されません。';return;
    }
    if(received){status.textContent='受取済みです。2日目の再配布はありません。';return;}
    present(day);
  }
  $('snow-open').onclick=launch;
  $('snow-reset').onclick=()=>{reset();launch();};
  studio.onclick=openStudio;
  popup.addEventListener('close',()=>{if(!popup.open)clear();});
  panel.ontoggle=()=>{if(!panel.open)reset();};
  new MutationObserver(()=>{if(room.hidden){panel.open=false;reset();}})
    .observe(room,{attributes:true,attributeFilter:['hidden']});
})();
