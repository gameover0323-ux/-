'use strict';
(function installMind(modelFactory){
  'use strict';
  const $=id=>document.getElementById(id);
  const KEY='izumi_edel_mind_v1';
  const fresh=()=>({seed:Math.random().toString(36).slice(2),history:[],favorites:[],enabled:true,awakeUntil:0,mind:null,lastSeenAt:0,worldSeen:{},newsSeen:{read:{},voiced:{},last:0},interval:30,memoryEnabled:true,lastMemory:0,lastRare:0});
  let state=fresh(),storageOK=true;
  try{
    const raw=localStorage.getItem(KEY);
    if(raw){const v=JSON.parse(raw);if(typeof v.seed!=='string'||!Array.isArray(v.history)||!Array.isArray(v.favorites))throw Error('invalid mind save');state={...state,...v};}
  }catch(e){storageOK=false;console.warn('Edel Mind save unavailable',e);}
  const model=modelFactory(state.seed);
  if(!state.worldSeen||typeof state.worldSeen!=='object'||Array.isArray(state.worldSeen))state.worldSeen={};
  let weatherUI=null,feedbackUI=null,watching=false,getFacts=()=>null,preferences=null;
  if(![15,30,60].includes(state.interval))state.interval=30;
  if(typeof state.memoryEnabled!=='boolean')state.memoryEnabled=true;
  if(!state.newsSeen||typeof state.newsSeen!=='object'||Array.isArray(state.newsSeen))state.newsSeen={read:{},voiced:{},last:0};
  function save(){
    if(storageOK)try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){storageOK=false;console.warn('Edel Mind save unavailable',e);}
    if($('mind-status'))$('mind-status').textContent=storageOK?'セリフはこの端末に保存されます。':'保存領域を利用できません。今の画面内だけで記録します。';
  }
  let timer=null,ready=false,current=null,pendingQuestion=null,mode='history',getLevel=()=>1,emit=()=>{},replay=()=>{},fallback=()=>{},previousTopic='';
  const home=()=>ready&&!document.hidden&&!$('home').hidden;
  const stop=()=>{clearTimeout(timer);timer=null;};
  const context=()=>model.context(new Date(),state.awakeUntil);
  const answerInput=()=>$('mind-answer-text');
  function clearQuestion(){
    pendingQuestion=null;const root=$('mind-answer');if(root){root.hidden=true;$('mind-answer-options').replaceChildren();answerInput().value='';$('mind-answer-form').hidden=true;$('mind-answer-status').textContent='';}
  }
  function blocked(){return $('mind-archive').open||$('mind-news-panel').open||$('mind-diary').open||$('mind-preferences').open||!!document.querySelector('dialog[open]');}
  function isDraft(){return !!pendingQuestion&&pendingQuestion.q.type==='text'&&(document.activeElement===answerInput()||!!answerInput().value.trim());}
  function renderQuestion(){
    const root=$('mind-answer');if(!root)return;
    if(!pendingQuestion||!home()||watching||window.characterStage.isTyping()||blocked()){root.hidden=true;return;}
    if(window.edelPolicy?.ban(current)){clearQuestion();return;}
    root.hidden=false;
  }
  function offerQuestion(){
    if(!current||watching||blocked())return;
    const q=current.replyLine&&current.followupId?window.edelConversation?.question(current.followupId):window.edelDialogue?.question(current.text,current);if(!q)return;
    pendingQuestion={q,id:current.id,depth:current.dialogueDepth||0};const root=$('mind-answer'),options=$('mind-answer-options'),form=$('mind-answer-form');
    $('mind-answer-status').textContent=pendingQuestion.depth?'泉への回答（続き '+(pendingQuestion.depth+1)+'/3）':'泉への回答';options.replaceChildren();
    form.hidden=q.type!=='text';answerInput().placeholder=q.prompt||'答えを入力';answerInput().value='';
    if(q.type!=='text')for(const [value,label] of q.options){const b=document.createElement('button');b.type='button';b.className='quiet';b.textContent=label;const id=current.id;b.onclick=()=>{if(pendingQuestion?.id===id)answer(value);};options.append(b);}
    renderQuestion();
  }
  function answer(value){
    const p=pendingQuestion;if(!p||!home()||watching||blocked()||p.id!==current?.id||window.characterStage.isTyping()||window.edelPolicy?.ban(current))return;
    if(context().night){clearQuestion();generate('greeting');return;}
    if(p.q.type==='text'&&!String(value).trim())return;
    const line=window.edelConversation?window.edelConversation.advance(p.q,value,p.depth,window.edelPolicy):window.edelDialogue?.respond(p.q,value,window.edelPolicy);
    if(!line){clearQuestion();if(state.mind)state.mind.arc=null;schedule();return;}
    if(!['reply:fallback','reply:follow:fallback'].includes(line.rule))preferences?.observe(p.q,value);
    clearQuestion();if(state.mind){state.mind.arc=null;state.mind.lastArc=null;}
    emit(line.text,line);schedule();
  }
  function schedule(){
    stop();renderQuestion();
    if(!home()||!state.enabled||blocked()||window.characterStage.isTyping())return;
    if(pendingQuestion&&isDraft())return;
    timer=setTimeout(tick,pendingQuestion?45000:state.interval*1000);
  }
  function tick(){
    timer=null;if(!home()||!state.enabled||($('mind-archive').open||$('mind-news-panel').open||$('mind-diary').open||$('mind-preferences').open))return;
    if(window.characterStage.isTyping()||document.querySelector('dialog[open]')){timer=setTimeout(tick,1000);return;}
    if(pendingQuestion){if(isDraft())return;clearQuestion();}
    void weatherUI?.auto();
    void window.edelPolicy?.refresh();
    void window.edelNews?.refresh();
    renderNews();
    generate('solo');
  }
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const solos={
    朝:['さてと、そろそろ一日の支度を始めようかな。','朝の空気は気持ちがいいね。','今日はどんな練習をしようかな。','ふふっ、早起きすると得をした気分だね。','少し身体を伸ばしておこうかな。'],
    昼:['さて、午後も頑張ろうじゃないか。','少し読書でもしてみようかな。','次の練習では何を意識しようか。','セラスは今頃どうしているかな。','ひと息つく時間というのも大切だね。'],
    夕方:['ふぅ……今日も身のある練習ができたね。','帰り道に少し寄り道でもしようかな。','今日の練習を振り返っておこうかな。','夕暮れの色というのは趣深いね。','明日はもう少し上手くできるといいね。'],
    夜:['さてと、明日の支度をしておこうかな。','静かな時間も悪くないものだね。','今日も充実した一日だったね。','少し本を読んでから休もうかな。','ふふっ、明日はどんな一日になるのかな。']
  };
  const talks={
    朝:['やぁ、おはよう！ 君も早起きなんだね。','おはよう。今日はどんな一日にしようか。','やぁ。朝から会えるとは嬉しいね。','ふふっ、朝食に出かけるのなら私も付き合おうか。'],
    昼:['やぁ。そろそろひと休みするかい？','ふふっ、ちょうど君と話したいと思っていたところだよ。','やぁ。今日のお昼は何にしたんだい？','君も午後に備えて、少し休んでいかないかい？'],
    夕方:['やぁ。私は元気だよ。ふふっ、今日は私が夕飯を決めてあげようか？','お疲れ様。今日も充実した一日だったかい？','やぁ！ ちょうどひと息ついていたところなんだ。','君と寄り道するのも楽しそうじゃないか。'],
    夜:['やぁ。今日も一日お疲れ様。','おや、私と話しに来てくれたのかい？','ふふっ、夜にこうして話すのもいいものだね。','君の今日の一日はどうだったのかな？']
  };
  const sleep=['……すぅ……すぅ……。','……ん……すぅ……。','……むにゃ……。','…………すぅ……。','……すやすや……。','……んぅ……。'];
  const wake=['……ん？ おや、君かい……。ふふっ、どうしたんだい？','……ふぁ……。やぁ、少し眠っていたようだね。どうしたのかな？','おや……君じゃないか。少しならお相手できるよ。','……ん……？ ふふっ、君の顔を見たら目が覚めたよ。'];
  const sleepy=['ふぁ……少し眠いね。','ふふっ、静かな時間だね……。','さて……もう少し休もうかな。'];
  const mealText=(c,kind)=>{
    const [label,,[food,detail]]=c.last;
    const starts=kind==='solo'?[`今日の${label}は${food}だったね。`,`そういえば、${label}には${food}をいただいたね。`,`今日いただいた${food}……。`]:[`今日の${label}は${food}だったんだ。`,`君に少し話をしようか。${label}は${food}だったんだよ。`,`そういえば今日の${label}には${food}をいただいたよ。`];
    return pick(starts)+detail;
  };
  function allowed(text,meta={}){
    return window.edelDialogue?.allowed({ ...meta,text },state.history)!==false;
  }
  function alternative(kind='talk'){
    const c=context(),api=window.edelDialogue,policy=window.edelPolicy;
    if(!api||c.night||c.sleeping)return false;
    const line=(!watching&&api.freshQuestion(c,kind,state.history,Math.random,policy))||api.aside(kind,state.history,Math.random,policy);
    if(!line)return false;
    if(state.mind){state.mind.arc=null;state.mind.lastArc=null;}
    emit(line.text,line);return true;
  }
  function generate(kind,skipCeras=false){
    clearQuestion();
    void window.edelPolicy?.refresh();void window.edelNews?.refresh();
    const now=new Date(),c=model.context(now,state.awakeUntil),wasSleeping=c.sleeping,nightTalk=c.night&&kind==='talk';
    const life=window.edelLife;
    if(life)state.mind=life.update(state.mind,c,now);
    let pool=[],tag='general';
    if(nightTalk){
      state.awakeUntil=now.getTime()+180000;
      if(life)state.mind=life.update(state.mind,model.context(now,state.awakeUntil),now);
      save();
      if(wasSleeping){pool=wake;tag='wake';}else{pool=['ふふっ、まだ起きているよ。どうしたんだい？','ん……君の話なら聞いているよ。','やぁ。もう少しだけ話そうか。'];tag='night-talk';}
    }else if(c.sleeping){pool=sleep;tag='sleep';}
    else if(c.night){pool=sleepy;tag='night-awake';}
    else{
      if(!skipCeras&&!state.mind?.arc&&window.cerasEncounter?.maybeInvite(c,kind,watching,()=>{if(home()&&!blocked()&&!window.characterStage.isTyping())generate(kind,true);else schedule();})){stop();return;}
      const isTalk=kind!=='solo';
      // Calendar/weather only between thought arcs. Sleep and explicit events retain priority.
      if(!state.mind?.arc&&window.edelWorld){
        const line=window.edelWorld.choose(c,kind,now,state.history,state.worldSeen,weatherUI?.get());
        if(line){state.worldSeen=window.edelWorld.mark(state.worldSeen,line,now);if(state.mind)state.mind.lastArc=null;emit(line.text,life&&state.mind?life.decorate(line,state.mind,c):line);return;}
      }
      if(!state.mind?.arc&&window.edelNews){
        const line=window.edelNews.choose(c,kind,state.newsSeen,state.history,now.getTime(),Math.random,window.edelPolicy);
        if(line){state.newsSeen=window.edelNews.mark(state.newsSeen,line,'voiced',now.getTime());if(state.mind)state.mind.lastArc=null;emit(line.text,life&&state.mind?life.decorate(line,state.mind,c):line);return;}
      }
      if(!state.mind?.arc&&kind!=='greeting'&&window.edelPolicy&&window.edelGrammar){
        const rows=window.edelGrammar.enumerate(c,kind,getLevel(),now.getMonth()+1);
        const saved=window.edelPolicy.favorite(state.favorites,rows,state.history);
        if(saved){if(state.mind)state.mind.lastArc=null;const line={...saved,tag:saved.rule,thought:false};emit(line.text,life&&state.mind?life.decorate(line,state.mind,c):line);return;}
      }
      if(!state.mind?.arc&&window.edelMemories){
        const api=window.edelMemories,rare=api.rare(c,kind,getLevel(),now,state.history,state.lastRare,Math.random,window.edelPolicy);
        if(rare){state.lastRare=+now;emit(rare.text,rare);return;}
        const line=state.memoryEnabled&&api.choose(getFacts(now),c,kind,getLevel(),now,state.history,state.lastMemory,Math.random,window.edelPolicy);
        if(line){state.lastMemory=+now;emit(line.text,line);return;}
      }
      if(!state.mind?.arc&&!watching&&preferences){const line=preferences.choose(c,kind,getLevel(),now,Math.random,window.edelPolicy);if(line&&preferences.mark(line)){emit(line.text,line);return;}}
      if(!state.mind?.arc&&window.edelDialogue){
        const api=window.edelDialogue;
        const line=kind==='solo'&&Math.random()<.16?api.aside(kind,state.history,Math.random,window.edelPolicy):!watching?api.starter(c,kind,state.history,Math.random,window.edelPolicy):null;
        if(line){emit(line.text,line);return;}
      }
      // Existing handwritten conversations remain available, without making a sleeping character chat normally.
      if(life&&state.mind){
        // An active thought is answered first; authored talk retains its prior share for fresh conversations.
        if(!state.mind.arc&&kind==='talk'&&Math.random()<.28){state.mind.lastArc=null;fallback();schedule();return;}
        const result=life.generate(state.mind,c,kind,getLevel(),state.history,now);
        state.mind=result.state;
        if(result.line){previousTopic=result.line.topic;emit(result.line.text,life.decorate(result.line,state.mind,c));return;}
      }else if(kind==='talk'&&Math.random()<.28){fallback();schedule();return;}
      const generated=window.edelGrammar?.choose(c,kind,getLevel(),new Date().getMonth()+1,state.history);
      if(generated){
        previousTopic=generated.topic;
        const line={...generated,tag:generated.rule,thought:false};
        emit(generated.text,life&&state.mind?life.decorate(line,state.mind,c):line);
        return;
      }
      pool=[...(isTalk?talks[c.period]:solos[c.period])];
      if(getLevel()>=8&&isTalk)pool.push('ふふっ、君と話す時間も随分と増えたね。','やぁ。今日も君に会えて嬉しいよ。');
      if(c.last&&c.hunger<65&&previousTopic!=='meal'&&Math.random()<.38){
        pool=Array.from({length:5},()=>mealText(c,kind));tag='meal';
      }else if(isTalk&&c.last&&Math.random()<.24){
        pool=['食事は済ませたけれど、君と吉野家に行くのなら喜んで。ふふっ、別腹というものだよ。','私の食事は済んでいるけれど、付き添うのはもちろん構わないよ。','君と吉野家に行くのかい？ ふふっ、量はほどほどに楽しもうじゃないか。'];tag='meal-company';
      }else if(c.hunger>=65&&previousTopic!=='hunger'&&Math.random()<.35){
        pool=isTalk?['少しお腹が空いてきたね。君もそろそろ食事にするかい？']:['そろそろ食事の時間かな。','少しお腹が空いてきたね。何をいただこうかな。'];tag='hunger';
      }
    }
    pool=pool.filter(text=>!window.edelPolicy?.ban({text,rule:tag}));
    if(!pool.length){const text='……。';if(window.edelPolicy?.ban({text})){schedule();return;}pool=[text];}
    const recent=new Set(state.history.slice(0,8).map(x=>x.text));
    const novel=[...new Set(pool)].filter(x=>!recent.has(x));
    const alternatives=[...new Set(pool)].filter(x=>x!==current?.text);
    const line=pick(novel.length?novel:alternatives.length?alternatives:pool);
    previousTopic=tag;
    const meta={tag,mode:kind,thought:false};
    if(c.night&&state.mind)state.mind.arc=null;
    emit(line,life&&state.mind?life.decorate(meta,state.mind,nightTalk?model.context(now,state.awakeUntil):c):meta);
  }
  function record(text,meta={}){
    clearQuestion();
    current={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9),text,mode:meta.mode||'既存会話',tag:meta.tag||'written',topic:meta.topic||null,questionGroup:window.edelDialogue?.questionGroup(text,meta)||null,rule:meta.rule||null,fragments:Array.isArray(meta.fragments)?meta.fragments:[],engine:meta.engine||null,condition:meta.condition||null,emotion:meta.emotion||null,activity:meta.activity||null,arcId:meta.arcId||null,arcTurn:meta.arcTurn||null,intent:meta.intent||null,worldKey:meta.worldKey||null,replayed:!!meta.replayed,protected:!!meta.protected,newsId:meta.newsId||null,newsRevision:meta.newsRevision||null,privateLine:!!meta.privateLine,replyLine:!!meta.replyLine,followupId:meta.replyLine&&typeof meta.followupId==='string'?meta.followupId:null,dialogueDepth:meta.replyLine&&Number.isInteger(meta.dialogueDepth)?meta.dialogueDepth:0,portrait:[window.edelPortraits?.POSE2,window.edelPortraits?.LAUGH,window.edelPortraits?.DEFAULT].includes(meta.portrait)?meta.portrait:null,at:Date.now()};
    if(state.mind&&!meta.arcId&&!meta.engine){state.mind.arc=null;state.mind.lastArc=null;}
    state.lastSeenAt=Date.now();
    if(!meta.replyLine)state.history=[current,...state.history].slice(0,30);
    save();render();offerQuestion();schedule();
  }
  function favorite(item){
    if(!item||item.replyLine)return;
    const exists=state.favorites.some(x=>x.text===item.text);
    state.favorites=exists?state.favorites.filter(x=>x.text!==item.text):[{...item},...state.favorites];
    save();render();
    if(!exists)void feedbackUI?.favorite(item);
  }
  function renderNews(){
    const api=window.edelNews,root=$('mind-news-list'),currentRoot=$('mind-news-current');if(!api||!root||!currentRoot)return;
    const mark=x=>{state.newsSeen=api.mark(state.newsSeen,x,'read');save();renderNews();};
    const card=x=>api.card(document,x,!!state.newsSeen.read?.[api.key(x)],()=>mark(x));
    const x=current?.newsId?api.get(current.newsId,current.newsRevision):null;
    currentRoot.replaceChildren();currentRoot.hidden=!current?.newsId;
    if(x){const label=document.createElement('small');label.textContent='公式ニュースの要約（泉のセリフは創作）';currentRoot.append(label,card(x));}else if(current?.newsId){const note=document.createElement('small');note.className='muted';note.textContent='過去のニュース発話です。掲載情報の期限・更新・接続状況により詳細を表示できません。';currentRoot.append(note);}
    const rows=api.list();$('mind-news-status').textContent=rows.length?rows.length+'件の確認済みニュース':api.connection()==='failed'?'ニュースを取得できません。通常会話は利用できます。':api.connection()==='waiting'?'ニュースを確認しています…':'現在表示できる確認済みニュースはありません。';
    root.replaceChildren();if($('mind-news-panel').open)for(const row of rows)root.append(card(row));
  }
  function render(){
    if(!$('mind-favorite'))return;
    renderNews();
    const starred=x=>!!x&&state.favorites.some(f=>f.text===x.text);
    $('mind-favorite').disabled=!current||!!current.replyLine;
    const policy=window.edelPolicy;
    $('mind-policy-version').textContent='人格監修ルール版 '+(policy?.version()||0);
    $('mind-report').disabled=!current||!!current.privateLine;$('mind-report').textContent=current?.replyLine?'個別の返事（報告対象外）':current?.privateLine?'個人の思い出（報告対象外）':'解釈違いを報告';
    $('mind-favorite').textContent=starred(current)?'★ お気に入り済み':'☆ お気に入り';
    $('mind-favorite').setAttribute('aria-pressed',String(starred(current)));
    $('mind-history').textContent='履歴 '+state.history.length+'/30';
    $('mind-favorites').textContent='お気に入り '+state.favorites.length;
    $('mind-history').setAttribute('aria-pressed',String(mode==='history'));
    $('mind-favorites').setAttribute('aria-pressed',String(mode==='favorites'));
    if(!$('mind-archive').open)return;
    const list=$('mind-lines');list.replaceChildren();
    for(const item of (mode==='history'?state.history:state.favorites)){
      const box=document.createElement('article'),small=document.createElement('small'),p=document.createElement('p'),b=document.createElement('button');
      small.textContent=new Date(item.at).toLocaleString('ja-JP')+' / '+({solo:'独り言',talk:'会話',greeting:'挨拶'}[item.mode]||item.mode);
      p.textContent=item.text;b.type='button';b.className='quiet';b.textContent=starred(item)?'★ 保存済み':'☆ 保存';b.onclick=()=>favorite(item);
      const report=document.createElement('button');report.type='button';report.className='quiet';report.textContent=item.privateLine?'個人の思い出（報告対象外）':'解釈違いを報告';report.disabled=!!item.privateLine;report.onclick=()=>feedbackUI?.report(item);
      const censored=window.edelPolicy?.ban(item);
      const again=document.createElement('button');again.type='button';again.className='quiet';again.textContent=item.newsId?'ニュース発話（再鑑賞対象外）':item.privateLine?'個人記録の発話（再鑑賞対象外）':'再鑑賞（過去のセリフ）';again.disabled=!!censored||!!item.newsId||!!item.privateLine;again.onclick=()=>{if(window.edelPolicy?.ban(item)||item.newsId||item.privateLine)return;clearQuestion();current=item;replay(item.text,item);render();schedule();};
      if(censored){const note=document.createElement('p');note.className='muted';note.textContent='検閲済み：'+censored.reason+' ／ ルール版 '+censored.version+(censored.date?' ／ '+new Date(censored.date).toLocaleDateString('ja-JP'):'');box.append(small,note,p,b,report,again);}else box.append(small,p,b,report,again);list.append(box);
    }
    if(!list.children.length)list.textContent='まだセリフはありません。';
  }
  function pruneMemories(){
    const now=new Date(),f=getFacts(now),api=window.edelMemories;if(!f||!api)return;
    const valid=new Set(['solo','talk'].flatMap(k=>api.lines(f,k,now)).map(x=>x.text)),allowed=x=>!x.privateLine||valid.has(x.text);
    const h=state.history.filter(allowed),fav=state.favorites.filter(allowed);
    if(h.length!==state.history.length||fav.length!==state.favorites.length){state.history=h;state.favorites=fav;if(current?.privateLine&&!allowed(current))current=null;save();}
  }
  function diary(){
    const root=$('mind-diary-content');root.replaceChildren();const f=getFacts(new Date()),add=s=>{const p=document.createElement('p');p.textContent=s;root.append(p);};
    if(!f?.count){add('まだ有効な来店記録はありません。');return;}
    add('来店 '+f.count+'回 ／ 実食 '+f.distinct+'種類 ／ 提案採用 '+f.adopted+'回');add('初回：'+f.first+' ／ 最近：'+f.last);
    if(f.top)add('最も注文数の多い商品：'+f.top.name+'（'+f.top.qty+'点）');
    add('ふふっ、これまでの記録を振り返ると、ひとつひとつの積み重ねが見えてくるね。');
  }
  function setWatch(v){
    clearQuestion();watching=!!v;document.body.classList.toggle('edel-watch',watching);$('mind-watch-controls').hidden=!watching;
    if(watching){$('mind-archive').open=false;$('mind-news-panel').open=false;$('mind-diary').open=false;$('mind-preferences').open=false;window.scrollTo(0,0);$('mind-watch-exit').focus();}
    schedule();
  }
  function enabled(v){state.enabled=!!v;$('mind-enabled').checked=state.enabled;$('mind-watch-pause').textContent=state.enabled?'自律会話を停止':'自律会話を再開';save();schedule();}
  function interval(v){const n=Number(v);if(![15,30,60].includes(n))return;state.interval=n;$('mind-interval').value=String(n);$('mind-watch-interval').value=String(n);save();schedule();}
  function renderPreferences(){
    const root=$('mind-preference-list');root.replaceChildren();
    $('mind-preference-enabled').checked=!!preferences?.isEnabled();
    $('mind-preference-status').textContent=preferences?.status()||(!preferences?.isEnabled()?'記憶はOFFです。':'この端末だけに記憶します。');
    const rows=preferences?.list()||[];
    if(!rows.length){const p=document.createElement('p');p.textContent='まだ記憶された好みはありません。';root.append(p);}
    for(const x of rows){const p=document.createElement('p'),b=document.createElement('button');p.textContent=x.label+'：'+x.value;b.type='button';b.className='quiet';b.textContent='この記憶を消す';b.onclick=()=>{preferences.remove(x.key);renderPreferences();};root.append(p,b);}
    $('mind-preference-clear').disabled=!rows.length;
  }
  function init(opts){
    if(ready)return;getLevel=opts.level;emit=(text,meta={})=>{
      if(allowed(text,meta)){opts.emit(text,meta);return;}
      // Every automatic route, including favorite reappearance and thought arcs, passes this gate before rendering.
      if(!alternative(meta.mode==='greeting'?'greeting':'talk'))schedule();
    };replay=opts.replay||(()=>{});fallback=opts.fallback;getFacts=opts.facts||(()=>null);ready=true;
    preferences=window.edelPreferences?.create(localStorage);
    $('mind-preference-enabled').onchange=()=>{const v=$('mind-preference-enabled').checked;if(!v&&preferences?.list().length&&!window.confirm('覚えた好みをすべて消して記憶をOFFにしますか？')){renderPreferences();return;}preferences?.enabled(v);renderPreferences();};
    $('mind-preference-clear').onclick=()=>{if(window.confirm('覚えた好みをすべて消しますか？')){preferences?.enabled(false);renderPreferences();}};
    $('mind-preferences').addEventListener('toggle',()=>{if($('mind-preferences').open){clearQuestion();renderPreferences();}schedule();});renderPreferences();
    $('mind-answer-form').onsubmit=e=>{e.preventDefault();answer(answerInput().value);};
    $('mind-answer-skip').onclick=()=>{clearQuestion();if(state.mind)state.mind.arc=null;schedule();};
    answerInput().addEventListener('focus',schedule);answerInput().addEventListener('input',schedule);answerInput().addEventListener('blur',schedule);
    $('mind-watch-enter').onclick=()=>setWatch(true);$('mind-watch-exit').onclick=()=>setWatch(false);
    $('mind-watch-pause').onclick=()=>enabled(!state.enabled);$('mind-watch-pause').textContent=state.enabled?'自律会話を停止':'自律会話を再開';
    $('mind-interval').value=$('mind-watch-interval').value=String(state.interval);$('mind-interval').onchange=()=>interval($('mind-interval').value);$('mind-watch-interval').onchange=()=>interval($('mind-watch-interval').value);
    $('mind-memory-enabled').checked=state.memoryEnabled;$('mind-memory-enabled').onchange=()=>{state.memoryEnabled=$('mind-memory-enabled').checked;save();};
    $('mind-diary').addEventListener('toggle',()=>{if($('mind-diary').open){clearQuestion();diary();}schedule();});
    window.edelPolicy?.init({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)},()=>{render();schedule();});
    window.edelNews?.init(renderNews);void window.edelNews?.refresh(true);
    $('mind-news-panel').addEventListener('toggle',()=>{if($('mind-news-panel').open)clearQuestion();renderNews();if($('mind-news-panel').open)void window.edelNews?.refresh();schedule();});
    $('mind-news-refresh').onclick=()=>void window.edelNews?.refresh(true);
    void window.edelPolicy?.refresh(true);
    if(window.edelWorld){weatherUI=window.edelWorld.createWeatherUI(document,navigator,(...args)=>fetch(...args),{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});weatherUI.init();}
    if(window.edelFeedback){feedbackUI=window.edelFeedback.createUI(document,window,{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});feedbackUI.init();}
    $('mind-report').onclick=()=>feedbackUI?.report(current);
    $('mind-feedback-dialog').addEventListener('close',schedule);
    $('mind-enabled').checked=state.enabled;
    $('mind-enabled').onchange=()=>enabled($('mind-enabled').checked);
    $('mind-favorite').onclick=()=>favorite(current);
    $('mind-history').onclick=()=>{mode='history';render();};
    $('mind-favorites').onclick=()=>{mode='favorites';render();};
    $('mind-archive').addEventListener('toggle',()=>{if($('mind-archive').open)clearQuestion();render();schedule();});
    document.addEventListener('edel:complete',schedule);
    document.addEventListener('visibilitychange',()=>{if(document.hidden){clearQuestion();stop();weatherUI?.pause();state.lastSeenAt=Date.now();save();}else if(home()){void weatherUI?.auto();void window.edelPolicy?.refresh();void window.edelNews?.refresh();renderNews();const c=context();if(state.enabled&&((c.sleeping&&current?.tag!=='sleep')||(!c.sleeping&&current?.tag==='sleep')))generate('greeting');else schedule();}});
    window.addEventListener('pagehide',()=>{clearQuestion();stop();weatherUI?.pause();});
    window.addEventListener('pageshow',schedule);
    pruneMemories();save();render();
  }
  function navigate(){
    if(!home()){clearQuestion();if(watching)setWatch(false);stop();return;}
    pruneMemories();render();const c=context();if(state.enabled&&((c.sleeping&&current?.tag!=='sleep')||(!c.sleeping&&current?.tag==='sleep')))generate('greeting');else schedule();
  }
  window.edelMind={init,record,generate,navigate,stop,clearQuestion,allowed,alternative,isSleeping:()=>context().sleeping};
})(function lifeModel(seed) {
  const hash=s=>{let n=2166136261;for(const c of String(s)){n=Math.imul(n^c.charCodeAt(0),16777619)}return n>>>0};
  const dateKey=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
  const at=(d,m)=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),Math.floor(m/60),m%60).getTime();
  const num=(d,k,n)=>hash(seed+'|'+dateKey(d)+'|'+k)%n;
  const choose=(d,k,a)=>a[num(d,k,a.length)];
  // Each row is a coherent fictional meal record, not real player orders or canonical facts.
  const breakfast=[
    ['自分で焼いた卵焼きとご飯','卵焼きの焼き加減がなかなか良かったよ。'],
    ['トーストとヨーグルト','朝はこのくらいがちょうどいいね。'],
    ['おにぎりと味噌汁','温かい味噌汁が身体に染み渡ったね。'],
    ['納豆ご飯','ふふっ、素朴だけれども飽きない味だね。'],
    ['一人で吉野家の牛丼（並盛）','朝の静かな店内もいいものだね。'],
    ['鮭とご飯','焼き鮭の香りというのはいいものだね。'],
    ['セラスとトースト','朝から話が弾んでしまったよ。'],
    ['小さなサンドイッチとスープ','朝のスープはほっとするね。']
  ];
  const lunch=[
    ['自分で作ったお弁当','彩りにも少しこだわってみたんだ。'],
    ['さやか先輩の作ったお弁当','ふふっ、さやか先輩の手作りは格別だね。'],
    ['セラスとおにぎり','たわいもない話をしながら食べるのも楽しいね。'],
    ['一人で吉野家の牛丼（並盛）','いつもの味には安心させられるね。'],
    ['メンバーとサンドイッチ','みんなで食べると休憩時間もあっという間だね。'],
    ['自分で握ったおにぎりと卵焼き','今朝は少し早めに準備をしたんだ。'],
    ['花帆さんたちとお弁当','賑やかな昼食になったよ。'],
    ['温かいうどん','出汁の香りが心地よかったね。'],
    ['自分で作ったサンドイッチ','具材の組み合わせを考えるのも楽しいね。'],
    ['カレーライス','香辛料の香りには心惹かれるものがあるね。'],
    ['セラスとパスタ','のんびりとした昼食だったよ。'],
    ['焼き魚のお弁当','午後に備えるにはちょうど良かったね。']
  ];
  const dinner=[
    ['自分で作った野菜炒めとご飯','味付けも我ながら上手くいったよ。'],
    ['一人で吉野家の牛丼（並盛）','やはり定番というものは侮れないね。'],
    ['セラスと定食','食事をしながら話す時間も大切だね。'],
    ['焼き魚と味噌汁','落ち着く味だったよ。'],
    ['メンバーとカレー','ふふっ、随分と賑やかな食卓だったね。'],
    ['自分で作ったオムライス','卵を綺麗に包むのはなかなか奥が深いね。'],
    ['温かい鍋料理をみんなと少しずつ','温かい食卓はいいものだね。'],
    ['鶏肉と野菜の定食','ほどよくお腹も満たされたよ。'],
    ['一人でうどん','今日はさっぱりとしたものにしたんだ。'],
    ['セラスとお茶漬け','静かな夕食も悪くないね。'],
    ['自分で作ったスープとパン','今夜は軽めに済ませたよ。'],
    ['親子丼','卵の柔らかさが実に良かったね。']
  ];
  function plan(d) {
    const wake=300+num(d,'wake',61), bed=1260+num(d,'bed',121);
    return {date:dateKey(d),wake,bed,meals:[
      ['朝食',wake+20+num(d,'breakfast-time',41),choose(d,'breakfast',breakfast)],
      ['昼食',705+num(d,'lunch-time',76),choose(d,'lunch',lunch)],
      ['夕食',1050+num(d,'dinner-time',121),choose(d,'dinner',dinner)]
    ]};
  }
  function context(now,awakeUntil=0){
    const p=plan(now),t=now.getTime(),night=t<at(now,p.wake)||t>=at(now,p.bed);
    const meals=p.meals.filter(x=>t>=at(now,x[1]));
    const last=meals[meals.length-1]||null;
    const min=now.getHours()*60+now.getMinutes();
    const hunger=last?Math.min(85,Math.max(12,12+Math.floor((min-last[1])*0.27))):50;
    const period=min<600?'朝':min<900?'昼':min<1140?'夕方':'夜';
    return {plan:p,night,sleeping:night&&t>=awakeUntil,period,last,meals,hunger};
  }
  return {plan,context};
});
