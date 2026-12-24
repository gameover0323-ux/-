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
  let received=false, generation=0, samples={};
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
    close();received=false;samples={};$('snow-test-icon').hidden=true;studio.hidden=true;status.textContent='';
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
  function present(day,replay=false){
    const pages=lines(day);
    let page=0;
    show(`<div class="winter"><div class="snow-head"><span>2026　12 / ${day}</span><button type="button" id="snow-exit" aria-label="閉じる">×</button></div>
      <h2>泉からの贈り物</h2>
      <div class="cast"><img alt="桂城泉" id="snow-portrait"></div></div>
      <div class="snow-talk"><div class="between"><b>桂城 泉</b><small id="snow-page"></small></div>
      <p id="snow-line" aria-live="polite"></p>
      <div id="snow-captcha"></div><div id="snow-claim-msg" role="status"></div><div class="snow-nav"><button type="button" id="snow-prev">戻る</button><button type="button" id="snow-next"></button></div></div>`);
    bindClose();
    const next=$('snow-next'),prev=$('snow-prev');
    function render(){
      const [pose,text]=pages[page];
      $('snow-portrait').src='./assets/characters/'+portraits[pose];
      $('snow-portrait').className=pose?'standard':'think';
      $('snow-line').textContent=text;
      $('snow-page').textContent=(page+1)+' / '+pages.length;
      prev.disabled=page===0;
      next.textContent=page===pages.length-1?(replay?'図鑑に戻る':'プレゼントを受け取る'):'次へ　›';
    }
    prev.onclick=()=>{if(page){page--;render();}};
    next.onclick=()=>{
      if(page<pages.length-1){page++;render();return;}
      if(replay){close();return;}
      if(!room){claim();return;}
      if(received || !allowed())return;
      received=true;studio.hidden=false;$('snow-test-icon').hidden=false;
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
    if(!room){
      if(widget!==null){window.turnstile?.remove(widget);widget=null;}
      const go=$('snow-go');
      go.textContent='2026クリスマスもちを作る';
      go.onclick=()=>location.href='./player-profile.html?v=x26p5#x26-editor';
      popup.querySelector('.muted').innerHTML='アイコンを作れるのは12月25日 23:59まで（日本時間）。素材・称号・保存したアイコンはその後も使えます。<br><a href="./mochi-studio.html?v=x26p3">もちフォトスタジオを開く</a>';
      bindClose();return;
    }
    const tryIcon=document.createElement('button');tryIcon.type='button';tryIcon.textContent='2026クリスマスもちを試作';
    tryIcon.style.cssText='width:100%;margin-top:6px';tryIcon.onclick=testIcon;
    $('snow-go').after(tryIcon);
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
              script.src='./'+file+'?v=x26p1';d.head.append(script);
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
  // Public event. Only the server can award gifts or accept a saved design.
  const X=window.Christmas26, box=$('x26-home'), open=$('x26-open'), note=$('x26-status');
  const base='https://rependcvbsqttqfbflxq.supabase.co',key='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1';
  let client, account, checking=false, lastCheck=0, prompted=false, sending=false, widget=null;
  const season=()=>inSeason(Date.now());
  function showLinks(state){
    box.hidden=false;open.hidden=true;
    const second=state.day===25&&'icon25' in state;
    const message=state.day===25&&!second?'2枠目は準備中です。':second?'桂城 泉「やぁ、メリークリスマス！　ふふっ、サンタさんがふたりいたって、いいじゃないか。今日はもうひとつ、君のために枠を用意したよ。」':'12月25日 午前0時に、もう1体作れるようになります。';

    note.innerHTML='<b>🎄 プレゼント受取済み</b><br>'+message+'<br><a href="./player-profile.html?v=x26p5#x26-editor">'+(second?'2026クリスマスもちを作る（2枠目）':'2026クリスマスもちイヴを作る')+'</a> ／ <a href="./mochi-studio.html?v=x26p3">フォトスタジオ</a><br>アイコンの作成・変更は12月25日 23:59まで（日本時間）。';
  }
  function report(message){note.textContent=message;open.disabled=false;open.hidden=false;box.hidden=false;}
  async function getAccount(){
    const session=await client.auth.getSession();
    if(session.error)throw session.error;
    account=session.data.session?.user;
    if(account && account.is_anonymous!==true)throw Error('Guest required');
    return account;
  }
  // Store a foreground visit independently of sign-in and gift collection.
  const visitKey='edel.xmas2026.gallery', gallery=$('event-gallery');
  function showMemories(){
    if(!gallery || $('x26-memories'))return;
    const section=document.createElement('section');
    section.id='x26-memories';
    section.innerHTML='<h3>2026年　泉からの贈り物</h3>';
    for(const day of ['24','25']){
      const button=document.createElement('button');
      button.type='button';
      button.className='quiet';
      button.textContent='12月'+day+'日　クリスマス'+(day==='24'?'イブ':'');
      button.onclick=()=>{if(!popup.open)present(day,true);};
      section.append(button);
    }
    gallery.append(section);
  }
  function restoreMemories(){
    try{if(['24','25'].includes(localStorage.getItem(visitKey)))showMemories();}catch{}
  }
  async function refresh(manual=false){
    if(checking||sending||popup.open||document.hidden)return;
    if(!manual && Date.now()-lastCheck<15000)return;
    checking=true;lastCheck=Date.now();
    try{
      if(!window.supabase)throw Error('SDK');
      if(!client)client=await window.gameNotify074?.account()||window.supabase.createClient(base,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'izumi-community-guest-v1'}});
      const result=await client.rpc('xmas26_day');
      if(result.error)throw result.error;
      const day=result.data;
      if(day!==24&&day!==25){box.hidden=true;return;}
      if(document.hidden){lastCheck=0;return;}
      try{localStorage.setItem(visitKey,String(day));}catch{}
      showMemories();
      box.hidden=false;
      if(await getAccount()){
        const state=await X.rpc(client,'self');
        if(state.received){X.remember(account.id,state);showLinks(state);return;}
      }
      report('受取とアイコン作成は12月25日 23:59まで（日本時間）');
      if(manual||(!prompted&&!document.hidden)){
        if(document.querySelector('dialog[open]')){document.addEventListener('close',()=>setTimeout(()=>refresh(true),200),{once:true,capture:true});return;}
        prompted=true;present(String(day));
      }
    }catch{
      if(season()||manual)report('通信・イベント設定を確認できません。もう一度お試しください。');
    }finally{checking=false;}
  }
  async function claim(token){
    if(sending)return;
    sending=true;
    const msg=$('snow-claim-msg'), btn=$('snow-next');
    btn.disabled=true;$('snow-prev').disabled=true;
    try{
      msg.textContent='受取を確認しています…';
      if(!await getAccount()){
        if(!token){
          msg.textContent='初回は投稿機能と共通の匿名認証を行います。公開プロフィールの作成は不要です。';
          btn.textContent='認証して受け取る';
          if(!window.turnstile)await new Promise((resolve,reject)=>{
            const script=document.createElement('script');
            script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
            script.onload=resolve;script.onerror=reject;document.head.append(script);
          });
          if(!popup.open||!msg.isConnected)return;
          if(widget!==null)window.turnstile.remove(widget);
          const retry=()=>{btn.disabled=false;btn.onclick=()=>claim();msg.textContent='認証をやり直してください。';};
          widget=window.turnstile.render($('snow-captcha'),{sitekey:'0x4AAAAAAGb8K1QLt49bXdU2',size:popup.clientWidth<340?'compact':'flexible',language:'ja',
            callback:t=>{btn.disabled=false;btn.onclick=()=>claim(t);},'error-callback':retry,'expired-callback':retry,'timeout-callback':retry});
          popup.scrollTop=popup.scrollHeight;
          return;
        }
        const login=await client.auth.signInAnonymously({options:{captchaToken:token}});
        if(login.error||!await getAccount())throw Error('Guest required');
      }
      const state=await X.rpc(client,'claim');
      if(!state.received)throw Error('Not received');
      X.remember(account.id,state);showLinks(state);
      if(popup.open && msg.isConnected)rewards();
    }catch(e){
      msg.textContent=e.message?.includes('Event closed')?'受取期間が終了しました。':'受け取れませんでした。通信・認証を確認して再試行してください。';
      btn.disabled=false;btn.onclick=()=>claim();btn.textContent='再試行';
    }finally{sending=false;}
  }
  if(!room){
    restoreMemories();
    window.addEventListener('storage',e=>{if(e.key===visitKey)restoreMemories();});
    open.onclick=()=>refresh(true);
    popup.addEventListener('close',()=>{
      if(widget!==null){window.turnstile?.remove(widget);widget=null;}
      if(!popup.open)clear();
    });
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
    window.addEventListener('pageshow',()=>refresh());
    window.addEventListener('online',()=>{lastCheck=0;refresh();});
    // A tab can remain open across midnight in Japan.
    function midnight(){
      const day=86400000;
      setTimeout(()=>{lastCheck=0;refresh();midnight();},day-(Date.now()+9*3600000)%day+500);
    }
    midnight();refresh();
    return;
  }
  function testIcon(){
    if(!allowed()||!received)return;
    show('<div class="snow-head" style="background:#243b52"><span>管理室限定・保存は一時的です</span><button type="button" id="snow-exit" aria-label="閉じる">×</button></div><div id="x26-editor"></div><div class="snow-talk" id="snow-preview"></div>');
    bindClose();
    const preview=$('snow-preview');
    const display=code=>window.gamePlayerCard.mount(preview,{name:'テスト',mochi:code,titles:titles.map(t=>t.id)});
    const slot=Number($('snow-day').value)===25?25:24;
    if(samples[slot])display(samples[slot]);
    if(['24','25'].includes($('snow-day').value)){
      window.christmasEditor($('x26-editor'),{owned:new Set(Object.keys(window.gamePlayerCard.mochi)),value:samples[slot],slot,
        save:async code=>({icon:samples[slot]=code}),selectIcon:display});
      $('x26-editor').lastElementChild.textContent='試作専用。公開や本番保存はされません。';
    }else $('x26-editor').textContent='期間外のため編集できません。';
  }
  $('snow-test-icon').onclick=testIcon;
  $('snow-check').onclick=async()=>{
    const output=$('snow-result');
    output.textContent='確認中…';
    try{
      const res=await fetch(base+'/rest/v1/rpc/xmas26_day',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:'{}'});
      if(!res.ok)throw Error();
      const day=await res.json();
      output.textContent=day===0?'開催日判定に接続できました。現在は期間外です。':'開催日判定に接続できました。12月'+day+'日開催中です。';
    }catch{output.textContent='本番の開催日判定に接続できません。SQLの適用と通信を確認してください。';}
  };
  $('snow-open').onclick=launch;
  $('snow-reset').onclick=()=>{reset();launch();};
  studio.onclick=openStudio;
  popup.addEventListener('close',()=>{if(!popup.open)clear();});
  panel.ontoggle=()=>{if(!panel.open)reset();};
  new MutationObserver(()=>{if(room.hidden){panel.open=false;reset();}})
    .observe(room,{attributes:true,attributeFilter:['hidden']});
})();
