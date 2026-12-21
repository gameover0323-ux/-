'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const ids = ['chika','you'], defs = window.mochiCharacters;
  const names = ids.map(id => defs[id].name);
  const labels = 'のび はやさ ふやけ ビビり かたさ やわさ コシ つや ねばり 跳躍力 もちレベル'.split(' ');
  const lines = [
    'がんばるのだ〜|なにをがんばるのだ？|ひまなのだ|のだ〜|チャンピオンになるのだ|勝ったらみかん食えるのだ？|やるったらやるのだ！|うおーなのだ|最強を目指すのだ|敗北を知りてーのだ|仕上がってきてるのだ？|ふーなのだ|つかれてないけどつかれたのだ',
    'ヨーソロー！！|がんばるよ！！|なにがんばるんだっけ|やるよー！|おなかへったね|ちかちゃんどこ？|ちかちゃんとあそびたいね|ちかちゃんちいこっか|ちかちゃんがちかくにいるきがする|ちかちゃんっ！！！！！|あまりにもヨーソローだね。|これはヨーソローだ！！|最強ヨーソロー！！！'
  ].map(s=>s.split('|'));
  const rand = n => Math.floor(Math.random()*n);
  const key = 'edel.mochiBattle.v1';
  // 令和8年度一般会計当初予算（財務省の百万円単位の表から円換算）
  const stats = [122309247000000,0].map(n=>[n,0,0,0,-850000,0,0,0,0,0,1]);
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if(data?.stats?.length===2 && data.stats.every(a=>Array.isArray(a)&&a.length===11&&a.every(Number.isSafeInteger))) {
      stats.splice(0,2,...data.stats);
      $('mic').checked = data.mic!==false;
    }
  } catch {}
  function save(){
    try { localStorage.setItem(key, JSON.stringify({stats,mic:$('mic').checked})); }
    catch { document.querySelector('footer').textContent='保存できません。この画面を閉じると変更が消えます。'; }
  }

  const files = ['nomal','up1','up2','up3','up4','up5','idol1','idol2','tap1','tap2','tap3'].map(s=>'mochi_'+s+'.png');
  const frames = [[],[]];
  async function load(url){
    const img = new Image();
    img.src=url;
    await img.decode();
    return img;
  }
  async function prepare(){
    const atlas = await load(defs.you.atlas);
    const {frameSize:n,columns} = defs.you;
    await Promise.all(files.map(async(file,i)=>{
      const j = defs.you.frames.indexOf(file);
      frames[1][i]=[atlas,j%columns*n,Math.floor(j/columns)*n,n,n];
      frames[0][i]=[await load(defs.chika.base+file),0,0,192,192];
    }));
  }
  function draw(canvas,id,f=0){
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,192,192);
    ctx.drawImage(...frames[id][f],0,0,192,192);
  }
  const pair=[0,1];
  let trainee=0, running=false, raf, gymTimer, bonusTimer;
  function choices(parent,current,choose){
    names.forEach((name,i)=>{
      const button=document.createElement('button');
      button.textContent=name;
      button.setAttribute('aria-pressed',i===current);
      button.onclick=()=>{
        [...parent.children].forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
        choose(i);
      };
      parent.append(button);
    });
  }
  function renderPair(area,selectable){
    area.replaceChildren();
    return pair.map((id,i)=>{
      const card=document.createElement('article');
      card.innerHTML='<b>'+(i?'CPU / 相手':'1P / 自分')+'</b><canvas width="192" height="192"></canvas><strong></strong><small></small><div></div>';
      area.append(card);
      const canvas=card.querySelector('canvas'), box=card.lastChild;
      function show(k){
        pair[i]=k;
        draw(canvas,k);
        card.querySelector('strong').textContent=names[k];
        card.querySelector('small').textContent='もち Lv.'+stats[k][10];
      }
      show(id);
      if(selectable) choices(box,id,show);
      else { box.className='score'; box.textContent=0; }
      return {canvas,box};
    });
  }
  function screen(page){
    for(const id of ['gym','arena','lobby']) $(id).hidden=page!==id;
    $('switch').hidden=page==='gym';
    $('booth').hidden=page!=='arena'||!$('mic').checked;
    $('select').setAttribute('aria-pressed',page!=='gym');
    $('practice').setAttribute('aria-pressed',page==='gym');
    $('select').disabled=$('practice').disabled=running;
    if(page==='lobby') renderPair($('cards'),true);
  }
  const gymCanvas=$('tap').querySelector('canvas');
  function list(){
    $('stats').innerHTML=labels.map((s,i)=>'<div>'+s+'<b>'+stats[trainee][i].toLocaleString('ja-JP')+'</b></div>').join('');
  }
  function rest(){
    clearTimeout(gymTimer);
    clearTimeout(bonusTimer);
    $('bonus').hidden=true;
    draw(gymCanvas,trainee);
  }
  function train(id){
    trainee=id;
    rest();
    list();
    $('line').textContent=lines[id][rand(13)];
    $('change').textContent='もちをタップ！　時間無制限';
  }
  function react(sequence,ms){
    rest();
    let i=0;
    function tick(){
      draw(gymCanvas,trainee,sequence[i++]);
      if(i<sequence.length) gymTimer=setTimeout(tick,ms);
    }
    tick();
  }
  function tap(){
    const up=rand(10), down=(up+1+rand(9))%10;
    const plus=1+rand(100), minus=1+rand(100);
    stats[trainee][up]+=plus;
    stats[trainee][down]-=minus;
    list();
    save();
    $('line').textContent=lines[trainee][rand(13)];
    react([8,9,10,10,10,9,8,0],72);
    const bonus=rand(10)===0;
    $('change').innerHTML='<b class="'+(bonus?'rainbow':'')+'">'+labels[up]+' ＋'+plus+'</b>　<i>'+labels[down]+' −'+minus+'</i>';
    if(bonus){
      $('bonus').hidden=false;
      bonusTimer=setTimeout(()=>$('bonus').hidden=true,900);
    }
  }
  function feed(){
    $('line').textContent=trainee?'みかんだ！　ヨーソロー！！':'みかん大好きなのだ〜！';
    $('change').textContent='♥ とてもよろこんでいる！';
    react([1,3,5,4,2,0,1,3,5,4,2,0],75);
  }

  // Same idle rolls and frame durations as mochi.js. Score only on entering jump.
  const jump=[[1,3],[2,3],[3,3],[4,4],[5,5],[4,4],[3,3],[2,3],[1,3],[0,2]];
  const blink=[[6,4],[7,4],[6,4],[0,1]];
  let players, elapsed, previous, nextCall, round=0;
  function comment(type,i=0){
    const who=pair[0]===pair[1]?(i?'右':'左')+'の'+names[pair[i]]:names[pair[i]];
    $('speech').textContent=window.mochiComment(type,who,players[i].score);
  }
  function begin(p,i,motion,again=false){
    p.motion=motion;
    p.start=elapsed;
    p.again=again;
    if(motion!==jump)return;
    p.box.textContent=++p.score;
    const diff=p.score-players[1-i].score;
    comment(again?'double':diff===0?'tie':diff===1&&p.score>1?'lead':'jump',i);
    nextCall=elapsed+2600;
  }
  function step(p,i){
    if(elapsed>=p.next){
      p.next+=5000;
      const roll=Math.random();
      if(roll<.3)begin(p,i,blink);
      else if(roll<.6)begin(p,i,jump);
    }
    if(!p.motion)return;
    let t=(elapsed-p.start)*60/1000;
    for(const [f,duration] of p.motion){
      if(t<duration){draw(p.canvas,pair[i],f);return;}
      t-=duration;
    }
    if(p.motion===jump&&!p.again&&Math.random()<.5){
      begin(p,i,jump,true);
      draw(p.canvas,pair[i],1);
    } else {
      p.motion=null;
      draw(p.canvas,pair[i]);
    }
  }
  function finish(){
    running=false;
    const diff=players[0].score-players[1].score;
    const level=stats[pair[0]][10];
    if(diff>0){stats[pair[0]][10]++;save();}
    $('phase').textContent=diff>0?'VICTORY':diff<0?'DEFEAT':'DRAW';
    $('result').textContent=diff>0?names[pair[0]]+'の勝利！　もちレベル '+level+' → '+(level+1):diff<0?'敗北…　何も変わらなかった。':'引き分け！　何も変わらなかった。';
    $('actions').hidden=false;
    $('practice').disabled=$('select').disabled=false;
    comment(diff>0?'win':diff<0?'lose':players[0].score?'draw':'zero');
  }
  function frame(now){
    if(!running||document.hidden)return;
    if(previous!==null) elapsed+=Math.max(0,now-previous);
    previous=now;
    $('clock').textContent=String(Math.max(0,Math.ceil((30000-elapsed)/1000))).padStart(2,'0');
    if(elapsed>=30000){finish();return;}
    players.forEach(step);
    if(elapsed>=nextCall){
      const [a,b]=players.map(p=>p.score);
      comment(elapsed>=26000?'last':!a&&!b?'still':a===b?'even':'chat',+(b>a));
      nextCall=elapsed+3600;
    }
    raf=requestAnimationFrame(frame);
  }
  function start(){
    if(running)return;
    running=true;
    screen('arena');
    $('actions').hidden=true;
    $('result').textContent='';
    $('phase').textContent='ROUND '+String(++round).padStart(2,'0');
    $('clock').textContent='30';
    players=renderPair($('ring'),false).map(p=>({...p,score:0,next:5000}));
    elapsed=0;
    previous=null;
    nextCall=3300;
    comment(pair[0]===pair[1]?'mirror':'intro');
    raf=requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(raf);
    previous=null;
    if(running&&!document.hidden)raf=requestAnimationFrame(frame);
  });
  $('select').disabled=$('practice').disabled=true;
  prepare().then(()=>{
    $('status').hidden=true;
    $('mic').onchange=()=>{save();$('booth').hidden=$('arena').hidden||!$('mic').checked;};
    $('fight').onclick=$('again').onclick=start;
    $('select').onclick=$('back').onclick=()=>screen('lobby');
    choices($('trainees'),trainee,train);
    $('practice').onclick=()=>{screen('gym');train(trainee);};
    $('tap').onclick=tap;
    $('feed').onclick=feed;
    screen('lobby');
  }).catch(()=>{$('status').textContent='もちが到着できませんでした。通信を確認して再読み込みしてね。';});
})();
