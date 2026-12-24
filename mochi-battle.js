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

  const bestKey='edel.mochiBattle.best.v1';
  const rewards=Object.values(window.gameTitleCatalog).filter(t=>['mb_level','mb_chain'].includes(t.source));
  let best=0;
  function syncBest(){
    try{
      const n=Number(localStorage.getItem(bestKey));
      if(Number.isSafeInteger(n))best=Math.max(best,n);
    }catch{}
  }
  function highest(){return Math.max(stats[0][10],stats[1][10]);}
  const value=t=>t.source==='mb_level'?highest():best;
  const badge=t=>(t.rank===6?'猛者☆':'☆'.repeat(t.rank))+t.name;
  function collection(){
    const unlocked=rewards.filter(t=>value(t)>=t.need);
    $('rewardCount').textContent='もちバトル称号　'+unlocked.length+' / '+rewards.length;
    $('rewardList').textContent='最高 Lv.'+highest()+'　最長 '+best+'連（両者対象）\n'+rewards.map(t=>
      (value(t)>=t.need?'✓ ':'○ ')+(t.source==='mb_level'?'Lv.'+t.need:t.need+'連')+'　'+badge(t)).join('\n');
  }
  function award(won){
    syncBest();
    const locked=rewards.filter(t=>value(t)<t.need);
    if(won){stats[pair[0]][10]++;save();}
    const streak=Math.max(...(custom?match.sides:players).map(p=>p.best||0));
    if(streak>best){
      best=streak;
      try{localStorage.setItem(bestKey,String(best));}catch{document.querySelector('footer').textContent='最長連続記録を保存できませんでした。';}
    }
    const earned=locked.filter(t=>value(t)>=t.need);
    $('reward').hidden=!earned.length;
    $('reward').textContent='称号獲得！\n'+earned.map(badge).join('\n')+(earned.some(t=>t.source==='mb_chain')?'\n獲得賞金　0円':'');
    collection();
  }
  syncBest();
  collection();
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
    $('history').hidden=true;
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
  let multiplier=1;
  const buttons=[...$('multipliers').children];
  buttons.forEach((button,i)=>button.onclick=()=>{
    multiplier=[1,10,100][i];
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    $('dose').textContent=['1タップで1回分','1タップで10回抽選','10回抽選して、各回の増減を10倍に'][i];
    train(trainee);
  });
  function tap(){
    const bonus=rand(10)===0;
    const factor=multiplier===100?10:1;
    const rolls=multiplier===1?1:10;
    const rows=[];
    for(let i=0;i<rolls;i++){
      const up=rand(10), down=(up+1+rand(9))%10;
      const plus=(1+rand(100))*factor, minus=(1+rand(100))*factor;
      stats[trainee][up]+=plus;
      stats[trainee][down]-=minus;
      rows.push('<div class="roll" style="--delay:'+i*22+'ms"><b class="'+(bonus?'rainbow':'')+'">'+labels[up]+' ＋'+plus+'</b><i>'+labels[down]+' −'+minus+'</i></div>');
    }
    list();
    save();
    $('line').textContent=lines[trainee][rand(13)];
    react([8,9,10,10,10,9,8,0],72);
    $('change').innerHTML=rows.join('');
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
  const stamp=sec=>[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':');
  const units=[0,1,2].map(i=>$('unit'+i));
  const duration=()=>units.reduce((n,input)=>n*60+Number(input.value),0);
  let custom=false,match,page,wallCall,announced;
  let points=false, tuned=false;
  function mode(value){
    tuned=value;
    custom=points||tuned;
    $('standard').setAttribute('aria-pressed',!tuned);
    $('custom').setAttribute('aria-pressed',tuned);
    $('standard').textContent=points?'通常戦・10回差':'通常戦・30秒';
    $('point').setAttribute('aria-pressed',points);
    $('timed').setAttribute('aria-pressed',!points);
    $('config').hidden=!tuned;
    $('pointOptions').hidden=!points;
    $('goal').disabled=!points||!tuned;
    const timed=tuned&&(!points||$('timelimit').checked);
    $('timerOptions').hidden=!timed;
    units.forEach(u=>u.disabled=!timed);
    $('standardNote').hidden=custom;
    $('ruleNote').hidden=!points;
    $('ruleNote').textContent='1跳びで1マス。相手が跳ぶと押し戻されるよ。'+(tuned?'指定の差をつければ即勝利！':'先に10回差をつけた方の勝ち！　時間・離脱なし。');
  }
  $('point').onclick=()=>{points=true;mode(tuned);};
  $('timed').onclick=()=>{points=false;mode(tuned);};
  $('timelimit').onchange=()=>mode(tuned);
  mode(false);
  function paint(diff){
    const goal=match.goal;
    $('paint').style.width=(50+50*diff/goal)+'%';
    $('advantage').textContent=diff===0?'互角！':(diff>0?'自分':'相手')+'が'+Math.abs(diff)+'回リード　'+(match.captured?'完全制圧！':'あと'+(goal-Math.abs(diff))+'回で制圧');
  }
  $('standard').onclick=()=>mode(false);
  $('custom').onclick=()=>mode(true);
  $('rate').onchange=()=>$('period').textContent=Number((5/Number($('rate').value)).toFixed(3))+'秒ごと';
  $('rate').onchange();
  $('config').onsubmit=e=>e.preventDefault();
  $('config').oninput=()=>units[2].setCustomValidity('');
  document.querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>{
    stamp(+b.dataset.sec).split(':').forEach((s,i)=>units[i].value=Number(s));
    units[2].setCustomValidity('');
  });
  function logPage(n){
    const rows=match.log;
    const pages=Math.max(1,Math.ceil(rows.length/50));
    page=Math.max(1,Math.min(Math.floor(n)||1,pages));
    $('page').max=pages;
    $('page').value=page;
    $('pages').textContent='/ '+pages;
    $('prev').disabled=page===1;
    $('next').disabled=page===pages;
    $('events').innerHTML=rows.slice(50*(page-1),50*page).map(r=>
      '<tr><td>'+stamp(r.sec)+'</td>'+r.count.map((c,i)=>'<td>'+c+'（'+r.total[i]+'）'+(r.chain[i]>=3?'<br><span>'+r.chain[i]+'連</span>':'')+'</td>').join('')+'</tr>'
    ).join('')||'<tr><td colspan="3">両者とも跳びませんでした。</td></tr>';
  }
  $('prev').onclick=()=>logPage(page-1);
  $('next').onclick=()=>logPage(page+1);
  $('page').onchange=()=>logPage(+$('page').value);
  function report(){
    const exit=match.exit;
    $('history').hidden=false;
    $('controls').hidden=true;
    $('left').textContent='自分・'+names[pair[0]];
    $('right').textContent='相手・'+names[pair[1]];
    const at=stamp(Math.floor(match.end/1000));
    let reason=match.captured?match.goal+'回差で完全制圧！':'時間切れ・離脱なし';
    if(exit){
      const i=exit.side, card=players[i].canvas.parentElement;
      card.classList.add('away');
      card.querySelector('small').textContent='離脱';
      reason=(i?'相手':'自分')+'の'+names[pair[i]]+'が飽きて'+exit.place+'へ！';
      $('result').textContent=reason+'\n'+(i?'自分':'相手')+'の残留勝ち！'+(i?'　もちレベル '+(stats[pair[0]][10]-1)+' → '+stats[pair[0]][10]:'');
      comment('leave',i);
    }
    $('summary').textContent='経過 '+at+(Number.isFinite(match.limit)?' ／ 制限 '+stamp(match.limit/1000):' ／ 時間無制限')+'\n'+reason+'\n最長連続ジャンプ　自分 '+match.sides[0].best+'回 ／ 相手 '+match.sides[1].best+'回';
    logPage(1);
  }
  function customFrame(target,now){
    const done=match.advance(target);
    elapsed=match.time;
    $('clock').textContent=Number.isFinite(match.limit)?stamp(Math.ceil((match.limit-elapsed)/1000)):'経過 '+stamp(Math.floor(elapsed/1000));
    if(points)paint(match.sides[0].score-match.sides[1].score);
    $('bar').value=elapsed;
    players.forEach((p,i)=>{
      const s=match.sides[i];
      const scored=p.score!==s.score;
      if(scored)p.box.textContent=p.score=s.score;
      let t=(elapsed-s.start)*match.tempo*60/1000, pose=0;
      if(!done&&s.action!=='rest'){
        for(const [f,d] of s.action==='jump'?jump:blink){
          if(t<d){pose=f;break;}
          t-=d;
        }
      }
      // At high speed, sample a jump pose when the entire jump fell between frames.
      if(!done&&scored&&!pose&&+$('speed').value>=10)pose=1+Math.floor(elapsed/97)%5;
      if(p.pose!==pose){draw(p.canvas,pair[i],pose);p.pose=pose;}
    });
    if(done){finish();report();return;}
    // Pace the subtitles in real time, even at 1000x.
    if(now>=wallCall){
      const last=match.last;
      const leader=Number(players[1].score>players[0].score);
      if(points&&match.goal-Math.abs(players[0].score-players[1].score)===1)comment('chance',leader);
      else if(points&&last&&last!==announced&&players[0].score===players[1].score){comment('cancel');announced=last;}
      else if(match.limit-elapsed<4000)comment('last');
      else if(elapsed>=3600000&&rand(2)===0)comment('hour',leader);
      else if(+$('speed').value>=10&&rand(2)===0)comment('fast',leader);
      else if(last&&last!==announced){
        if(last.chain>=3)chainCall(last.i,last.chain);
        else comment(last.chain===2?'double':players[leader].score>=100?'many':'jump',last.i);
        announced=last;
      } else comment(elapsed>=3600000?'hour':elapsed>60000?'long':last?'chat':'still',leader);
      wallCall=now+3100;
    }
    raf=requestAnimationFrame(frame);
  }
  $('skip').onclick=()=>{
    if(!running||!custom)return;
    cancelAnimationFrame(raf);
    customFrame(match.limit,performance.now());
  };
  $('speed').onchange=()=>{
    if(running&&custom){
      comment(+$('speed').value===1?'slow':'fast');
      wallCall=performance.now()+2700;
    }
  };
  function comment(type,i=0){
    const who=pair[0]===pair[1]?(i?'右':'左')+'の'+names[pair[i]]:names[pair[i]];
    $('speech').textContent=window.mochiComment(type,who,players[i].score).replaceAll("％地",match?.exit?.place||"沼津");
  }
  function chainCall(i,count){
    $('speech').textContent=(i?'右':'左')+'の'+names[pair[i]]+'、'+count+'連続！　'+(count===3?'おや、まだ跳ぶつもりかい？':'私も一緒に数えようじゃないか！');
  }
  function begin(p,i,motion,again=false){
    p.motion=motion;
    p.start=elapsed;
    p.chain=again?p.chain+1:1;
    if(motion!==jump)return;
    p.best=Math.max(p.best||0,p.chain);
    p.box.textContent=++p.score;
    const diff=p.score-players[1-i].score;
    if(p.chain>=3)chainCall(i,p.chain);
    else comment(again?'double':diff===0?'tie':diff===1&&p.score>1?'lead':'jump',i);
    nextCall=elapsed+2600;
  }
  function step(p,i){
    if(elapsed>=p.next){
      p.next+=5000;
      if(!p.motion){
        const roll=Math.random();
        if(roll<.3)begin(p,i,blink);
        else if(roll<.6)begin(p,i,jump);
      }
    }
    if(!p.motion)return;
    let t=(elapsed-p.start)*60/1000;
    for(const [f,duration] of p.motion){
      if(t<duration){draw(p.canvas,pair[i],f);return;}
      t-=duration;
    }
    if(p.motion===jump&&Math.random()<.3){
      begin(p,i,jump,true);
      draw(p.canvas,pair[i],1);
    } else {
      p.motion=null;
      draw(p.canvas,pair[i]);
    }
  }
  function finish(){
    running=false;
    const diff=custom?match.outcome:players[0].score-players[1].score;
    const level=stats[pair[0]][10];
    award(diff>0);
    $('phase').textContent=diff>0?'VICTORY':diff<0?'DEFEAT':'DRAW';
    $('result').textContent=diff>0?names[pair[0]]+'の勝利！　もちレベル '+level+' → '+(level+1):diff<0?'敗北…　何も変わらなかった。':'引き分け！　何も変わらなかった。';
    $('actions').hidden=false;
    $('practice').disabled=$('select').disabled=false;
    if(!match?.exit)comment(diff>0?'win':diff<0?'lose':players[0].score?'draw':custom?'silent':'zero');
  }
  function frame(now){
    if(!running||document.hidden)return;
    if(custom){
      const dt=previous===null?0:Math.max(0,now-previous);
      previous=now;
      customFrame(elapsed+dt*Number($('speed').value),now);
      return;
    }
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
    if(custom){
      const sec=$('timerOptions').hidden?Infinity:duration();
      units[2].setCustomValidity(sec<1||(sec!==Infinity&&sec>86400)?'1秒〜24時間で設定してね。':'');
      if(!$('config').reportValidity())return;
      const goal=points?(tuned?+$('goal').value:10):0;
      match=new window.MochiMatch(sec*1000,tuned?+$('rate').value:1,Math.random,goal,tuned);
      if(points){
        $('track').style.setProperty('--slot',(50/goal)+'%');
        $('target').textContent=goal+'回差で勝利';
        paint(0);
      }
      $('bar').hidden=!Number.isFinite(sec);
      if(Number.isFinite(sec))$('bar').max=match.limit;
      $('bar').value=0;
      wallCall=performance.now()+3000;
      announced=null;
    }else match=null;
    $('arena').classList.toggle('long',custom);
    $('push').hidden=!points;
    $('controls').hidden=!custom;
    running=true;
    screen('arena');
    if(custom)$('arena').scrollIntoView({block:'start'});
    $('actions').hidden=true;
    $('reward').hidden=true;
    $('collection').open=false;
    $('result').textContent='';
    $('phase').textContent='ROUND '+String(++round).padStart(2,'0');
    $('clock').textContent=custom?(Number.isFinite(match.limit)?stamp(match.limit/1000):'経過 00:00:00'):'30';
    players=renderPair($('ring'),false).map(p=>({...p,score:0,next:5000}));
    elapsed=0;
    previous=null;
    nextCall=3300;
    comment(points?'push':custom?'custom':pair[0]===pair[1]?'mirror':'intro');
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
