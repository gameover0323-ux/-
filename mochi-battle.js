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
  const stamp=sec=>[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':');
  const units=[0,1,2].map(i=>$('unit'+i));
  const duration=()=>units.reduce((n,input)=>n*60+Number(input.value),0);
  let custom=false,match,page,wallCall,announced;
  function mode(value){
    custom=value;
    $('standard').setAttribute('aria-pressed',!value);
    $('custom').setAttribute('aria-pressed',value);
    $('config').hidden=!value;
    $('standardNote').hidden=value;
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
      '<tr><td>'+stamp(r.sec)+'</td>'+r.count.map((c,i)=>'<td>'+c+'（'+r.total[i]+'）</td>').join('')+'</tr>'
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
    let reason='時間切れ・離脱なし';
    if(exit){
      const i=exit.side, card=players[i].canvas.parentElement;
      card.classList.add('away');
      card.querySelector('small').textContent='離脱';
      reason=(i?'相手':'自分')+'の'+names[pair[i]]+'が飽きて'+exit.place+'へ！';
      $('result').textContent=reason+'\n'+(i?'自分':'相手')+'の残留勝ち！'+(i?'　もちレベル '+(stats[pair[0]][10]-1)+' → '+stats[pair[0]][10]:'');
      comment('leave',i);
    }
    $('summary').textContent='経過 '+at+' ／ 制限 '+stamp(match.limit/1000)+'\n'+reason;
    logPage(1);
  }
  function customFrame(target,now){
    const done=match.advance(target);
    elapsed=match.time;
    $('clock').textContent=stamp(Math.ceil((match.limit-elapsed)/1000));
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
      if(match.limit-elapsed<4000)comment('last');
      else if(elapsed>=3600000&&rand(2)===0)comment('hour',leader);
      else if(+$('speed').value>=10&&rand(2)===0)comment('fast',leader);
      else if(last&&last!==announced){
        comment(last.double?'double':players[leader].score>=100?'many':'jump',last.i);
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
    const diff=custom?match.outcome:players[0].score-players[1].score;
    const level=stats[pair[0]][10];
    if(diff>0){stats[pair[0]][10]++;save();}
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
      const sec=duration();
      units[2].setCustomValidity(sec<1||sec>86400?'1秒〜24時間で設定してね。':'');
      if(!$('config').reportValidity())return;
      match=new window.MochiMatch(sec*1000,+$('rate').value);
      $('bar').max=match.limit;
      $('bar').value=0;
      wallCall=performance.now()+3000;
      announced=null;
    }else match=null;
    $('arena').classList.toggle('long',custom);
    $('controls').hidden=!custom;
    running=true;
    screen('arena');
    $('actions').hidden=true;
    $('result').textContent='';
    $('phase').textContent='ROUND '+String(++round).padStart(2,'0');
    $('clock').textContent=custom?stamp(match.limit/1000):'30';
    players=renderPair($('ring'),false).map(p=>({...p,score:0,next:5000}));
    elapsed=0;
    previous=null;
    nextCall=3300;
    comment(custom?'custom':pair[0]===pair[1]?'mirror':'intro');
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
