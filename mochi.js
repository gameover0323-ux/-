'use strict';
// Single mascot port from gundam_game. No story or bonus-mochi dependency.
const MOCHI_STORAGE_KEY = "izumi_single_mochi_v1";
const MOCHI_BASE_PATH = "assets/mochi/";
const MOCHI_FRAME_MS = 1000 / 60;

const MOCHI_SIZE = 72;
const HOLD_MS = 420;
const FOLLOW_HOLD_MS = 1000;
const FOLLOW_MOVE_CANCEL_DISTANCE = 12;
const STEP_DISTANCE = MOCHI_SIZE / 3;
const ARRIVE_DISTANCE = STEP_DISTANCE;

const MOCHI_TAP_TEXTS = ["なんなのだ？", "みかんほしーのだ", "よーちゃんどこなのだ？", "ひまなのだ", "のだ〜"];
const MOCHI_IDLE_TEXTS = ["さんぽするのだ", "みかんどこなのだ", "のだ〜", "ひとやすみなのだ", "あそぶのだ"];

const MOCHI_FOLLOW_TEXTS = [
  "まつのだ",
  "うおーなのだ",
  "エデンはそこにあるのだ",
  "いまいくのだー",
  "はしるのだ"
];

const MOCHI_ARRIVE_TEXTS = [
  "ゴールなのだ",
  "やったのだ",
  "ちかのかちなのだ",
  "みかんくれるのだ？",
  "よっしゃーなのだ"
];

const MOCHI_ANIMS = {
  idleBlink: [
    { file: "mochi_idol1.png", frames: 4 },
    { file: "mochi_idol2.png", frames: 4 },
    { file: "mochi_idol1.png", frames: 4 },
    { file: "mochi_nomal.png", frames: 1 }
  ],

  idleJump: [
    { file: "mochi_up1.png", frames: 3 },
    { file: "mochi_up2.png", frames: 3 },
    { file: "mochi_up3.png", frames: 3 },
    { file: "mochi_up4.png", frames: 4 },
    { file: "mochi_up5.png", frames: 5 },
    { file: "mochi_up4.png", frames: 4 },
    { file: "mochi_up3.png", frames: 3 },
    { file: "mochi_up2.png", frames: 3 },
    { file: "mochi_up1.png", frames: 3 },
    { file: "mochi_nomal.png", frames: 2 }
  ],

  tap: [
    { file: "mochi_tap1.png", frames: 4 },
    { file: "mochi_tap2.png", frames: 4 },
    { file: "mochi_tap3.png", frames: 120, text: true },
    { file: "mochi_tap2.png", frames: 4 },
    { file: "mochi_tap1.png", frames: 4 },
    { file: "mochi_nomal.png", frames: 1 }
  ],

  lift: [
    { file: "mochi_up1.png", frames: 1 },
    { file: "mochi_up2.png", frames: 1 },
    { file: "mochi_up3.png", frames: 1 },
    { file: "mochi_up4.png", frames: 1 },
    { file: "mochi_up5.png", frames: 1 }
  ],

  land: [
    { file: "mochi_up5.png", frames: 3 },
    { file: "mochi_up4.png", frames: 3 },
    { file: "mochi_up3.png", frames: 3 },
    { file: "mochi_up2.png", frames: 3, click: true },
    { file: "mochi_up1.png", frames: 3 },
    { file: "mochi_nomal.png", frames: 1 }
  ]
};

const DIR_DATA = {
  down: { normal: "sita_nomal.png" },
  downRight: { normal: "msita_nomal.png" },
  downLeft: { normal: "hsita_nomal.png" },
  left: { normal: "hidari_nomal.png" },
  right: { normal: "migi_nomal.png" },
  upRight: { normal: "mue_nomal.png" },
  upLeft: { normal: "hue_nomal.png" },
  up: { normal: "ue_nomal.png" }
};

const TURN_FROM_NORMAL = {
  down: [{ file: "sita_nomal.png", frames: 30 }],
  downRight: [{ file: "msita_nomal.png", frames: 30 }],
  downLeft: [{ file: "hsita_nomal.png", frames: 30 }],
  left: [
    { file: "hsita_nomal.png", frames: 3 },
    { file: "hidari_nomal.png", frames: 30 }
  ],
  right: [
    { file: "msita_nomal.png", frames: 3 },
    { file: "migi_nomal.png", frames: 30 }
  ],
  upRight: [
    { file: "msita_nomal.png", frames: 3 },
    { file: "migi_nomal.png", frames: 3 },
    { file: "mue_nomal.png", frames: 30 }
  ],
  upLeft: [
    { file: "hsita_nomal.png", frames: 3 },
    { file: "hidari_nomal.png", frames: 3 },
    { file: "hue_nomal.png", frames: 30 }
  ],
  up: () => {
    if (Math.random() < 0.5) {
      return [
        { file: "msita_nomal.png", frames: 3 },
        { file: "migi_nomal.png", frames: 3 },
        { file: "mue_nomal.png", frames: 3 },
        { file: "ue_nomal.png", frames: 30 }
      ];
    }

    return [
      { file: "hsita_nomal.png", frames: 3 },
      { file: "hidari_nomal.png", frames: 3 },
      { file: "hue_nomal.png", frames: 3 },
      { file: "ue_nomal.png", frames: 30 }
    ];
  }
};

const WALK_ANIMS = {
  down: [
    { file: "sita_1.png", frames: 6 },
    { file: "sita_2.png", frames: 6, move: true },
    { file: "sita_3.png", frames: 6, move: true },
    { file: "sita_1.png", frames: 6 },
    { file: "sita_nomal.png", frames: 10 }
  ],
  downRight: [
    { file: "msita_1.png", frames: 6 },
    { file: "msita_2.png", frames: 6 },
    { file: "msita_3.png", frames: 6, move: true },
    { file: "msita_4.png", frames: 6, move: true },
    { file: "msita_2.png", frames: 6 },
    { file: "msita_1.png", frames: 6 },
    { file: "msita_nomal.png", frames: 10 }
  ],
  downLeft: [
    { file: "hsita_1.png", frames: 6 },
    { file: "hsita_4.png", frames: 6 },
    { file: "hsita_2.png", frames: 6, move: true },
    { file: "hsita_3.png", frames: 6, move: true },
    { file: "hsita_4.png", frames: 6 },
    { file: "hsita_1.png", frames: 6 },
    { file: "hsita_nomal.png", frames: 10 }
  ],
  left: [
    { file: "hidari_1.png", frames: 6 },
    { file: "hidari_2.png", frames: 6 },
    { file: "hidari_3.png", frames: 8, move: true },
    { file: "hidari_2.png", frames: 4, move: true },
    { file: "hidari_2.png", frames: 6 },
    { file: "hidari_1.png", frames: 6 },
    { file: "hidari_nomal.png", frames: 10 }
  ],
  right: [
    { file: "migi_1.png", frames: 6 },
    { file: "migi_2.png", frames: 6 },
    { file: "migi_3.png", frames: 8, move: true },
    { file: "migi_2.png", frames: 4, move: true },
    { file: "migi_2.png", frames: 6 },
    { file: "migi_1.png", frames: 6 },
    { file: "migi_nomal.png", frames: 10 }
  ],
  upRight: [
    { file: "mue_1.png", frames: 6 },
    { file: "mue_2.png", frames: 6 },
    { file: "mue_3.png", frames: 8, move: true },
    { file: "mue_2.png", frames: 4, move: true },
    { file: "mue_2.png", frames: 6 },
    { file: "mue_1.png", frames: 6 },
    { file: "mue_nomal.png", frames: 10 }
  ],
  upLeft: [
    { file: "hue_1.png", frames: 6 },
    { file: "hue_2.png", frames: 6 },
    { file: "hue_3.png", frames: 8, move: true },
    { file: "hue_2.png", frames: 4, move: true },
    { file: "hue_2.png", frames: 6 },
    { file: "hue_1.png", frames: 6 },
    { file: "hue_nomal.png", frames: 10 }
  ],
  up: [
    { file: "ue_1.png", frames: 6 },
    { file: "ue_2.png", frames: 6 },
    { file: "ue_3.png", frames: 8, move: true },
    { file: "ue_2.png", frames: 4, move: true },
    { file: "ue_2.png", frames: 6 },
    { file: "ue_1.png", frames: 6 },
    { file: "ue_nomal.png", frames: 10 }
  ]
};


function createMochiInstance(cfg,doc,win,id,state,offset,onSave,onError){
  const size=cfg.size;
  let root=null,img=null,bubble=null,mode='off',direction='normal';
  let frameTimer=null,frameToken=0,bubbleTimer=null,idleMotion=null,idleText=null;
  let holdTimer=null,followTimer=null,followTalk=null,arriveJump=null;
  let press=null,world=null,target=null,arrived=false,walking=false;
  let preloaded=[];
  function frameUrl(file){return cfg.frames?.[file] || cfg.base+file;}
  const choose = a => a[Math.floor(Math.random()*a.length)];
  const timeout=(f,t)=>win.setTimeout(f,t);
  const interval=(f,t)=>win.setInterval(f,t);
  const cancelTimeout=id=>{if(id!==null)win.clearTimeout(id);};
  const cancelInterval=id=>{if(id!==null)win.clearInterval(id);};
  function persist(){onSave();}
  // Mascots live in document coordinates, not viewport coordinates.
  const scrollX=()=>win.scrollX||0;
  const scrollY=()=>win.scrollY||0;
  function viewportBounds(){
    const top=doc.querySelector('nav')?.getBoundingClientRect().top;
    const bottom=Number.isFinite(top)&&top>0?Math.min(win.innerHeight,top):win.innerHeight;
    const maxX=Math.max(0,win.innerWidth-size-4),maxY=Math.max(0,bottom-size-4);
    return {minX:scrollX()+Math.min(4,maxX),maxX:scrollX()+maxX,minY:scrollY()+Math.min(24,maxY),maxY:scrollY()+maxY};
  }
  function bounds(){
    // Use normal-flow content, so an off-screen mascot cannot extend the page.
    const mainBottom=doc.querySelector('main')?.getBoundingClientRect().bottom;
    const height=Math.max(win.innerHeight,Number.isFinite(mainBottom)?mainBottom+scrollY():win.innerHeight);
    const width=doc.documentElement?.clientWidth||win.innerWidth;
    const maxX=Math.max(0,width-size-4),maxY=Math.max(0,height-size-4);
    return {minX:Math.min(4,maxX),maxX,minY:Math.min(24,maxY),maxY};
  }
  function clamp(v,min,max){return Math.max(min,Math.min(max,v));}
  function position(x,y){
    const b=bounds();
    state.x=clamp(x,b.minX,b.maxX);
    state.y=clamp(y,b.minY,b.maxY);
    if(root){root.style.left=`${state.x}px`;root.style.top=`${state.y}px`;alignBubble();}
  }
  function alignBubble(){
    if(!bubble||!root)return;
    bubble.style.marginLeft='0px';
    const r=bubble.getBoundingClientRect();
    const shift=r.width>win.innerWidth-8?4-r.left:r.left<4?4-r.left:r.right>win.innerWidth-4?win.innerWidth-4-r.right:0;
    bubble.style.marginLeft=shift+'px';
  }
  function centerPosition(){
    const b=viewportBounds();position(clamp((b.minX+b.maxX)/2+offset,b.minX,b.maxX),(b.minY+b.maxY)/2);
  }
  function center(){return {x:state.x+size/2,y:state.y+size/2};}
  function targetAt(x,y){
    const b=viewportBounds();
    return {x:clamp(scrollX()+x-size/2+offset,b.minX,b.maxX)+size/2,y:clamp(scrollY()+y-size/2,b.minY,b.maxY)+size/2};
  }
  function setFrame(file){
    if(img){
      if(cfg.preview)img.dataset.pose=file;
      img.src=frameUrl(file);
    }
  }
  function stopAnimation(){
    frameToken++;cancelTimeout(frameTimer);frameTimer=null;
  }
  function play(steps,onStep,onEnd){
    stopAnimation();
    const token=frameToken;
    let i=0;
    function next(){
      if(!root||token!==frameToken)return;
      frameTimer=null;
      if(i>=steps.length){onEnd?.();return;}
      const step=steps[i++];
      setFrame(step.file);
      onStep?.(step);
      if(token!==frameToken||!root)return;
      frameTimer=timeout(next,Math.max(1,step.frames||1)*cfg.frameMs);
    }
    next();
  }
  function normal(){
    stopAnimation();direction='normal';setFrame('mochi_nomal.png');
  }
  function say(lines,ms=2000){
    if(!bubble||!lines.length)return;
    cancelTimeout(bubbleTimer);
    bubble.textContent=choose(lines);bubble.classList.add('show');
    alignBubble();
    bubbleTimer=timeout(()=>{bubble?.classList.remove('show');bubbleTimer=null;},ms);
  }
  function stopIdle(){
    cancelInterval(idleMotion);cancelInterval(idleText);idleMotion=idleText=null;
  }
  function startIdle(){
    if(!root||!state.enabled)return;
    stopIdle();mode='idle';normal();
    idleMotion=interval(()=>{
      if(mode!=='idle'||frameTimer!==null||press||world)return;
      const r=Math.random();
      if(r<0.3)play(cfg.anims.idleBlink,null,()=>{if(mode==='idle')normal();});
      else if(r<0.6) {
        play(cfg.anims.idleJump,null,()=>{
          if(mode!=='idle')return;
          if(Math.random()<0.5)play(cfg.anims.idleJump,null,()=>{if(mode==='idle')normal();});
          else normal();
        });
      }
    },5000);
    idleText=interval(()=>{
      if(mode==='idle'&&!press&&!world&&Math.random()<0.3)say(cfg.idleTexts);
    },10000);
  }
  function tap(){
    if(!root||!state.enabled)return;
    stopIdle();mode='tap';
    play(cfg.anims.tap,step=>{if(step.text)say(cfg.tapTexts,4000);},startIdle);
  }
  function directionToTarget(){
    const c=center(),dx=target.x-c.x,dy=target.y-c.y;
    if(Math.abs(dx)<8)return dy<0?'up':'down';
    if(Math.abs(dy)<8)return dx<0?'left':'right';
    if(dx>0)return dy<0?'upRight':'downRight';
    return dy<0?'upLeft':'downLeft';
  }
  function turnSteps(next){
    if(direction===next)return [];
    if(direction==='normal'){
      const steps=cfg.turn[next];return typeof steps==='function'?steps():steps||[];
    }
    const before=cfg.dir[direction]?.normal,after=cfg.dir[next]?.normal;
    const adjacent=(direction==='up'&&['upRight','upLeft'].includes(next))||
      (next==='up'&&['upRight','upLeft'].includes(direction));
    if(adjacent&&after)return [{file:after,frames:3}];
    return before&&after?[{file:before,frames:3},{file:after,frames:3}]:[];
  }
  function distance(){
    if(!target)return Infinity;
    const c=center();return Math.hypot(target.x-c.x,target.y-c.y);
  }
  function stopFollowTimers(){
    cancelTimeout(followTimer);cancelInterval(followTalk);cancelInterval(arriveJump);
    followTimer=followTalk=arriveJump=null;
  }
  function reachTarget(){
    if(arrived||mode!=='follow')return;
    arrived=true;walking=false;stopAnimation();
    setFrame(cfg.dir[direction]?.normal||'mochi_nomal.png');
    say(cfg.arriveTexts,2500);
    cancelInterval(arriveJump);
    arriveJump=interval(()=>{
      if(mode==='follow'&&arrived){
        play(cfg.anims.idleJump,null,()=>{
          if(mode==='follow'&&arrived)setFrame(cfg.dir[direction]?.normal||'mochi_nomal.png');
        });
      }
    },2000);
  }
  function moveStep(){
    if(mode!=='follow'||!target)return;
    const c=center(),dx=target.x-c.x,dy=target.y-c.y,d=Math.hypot(dx,dy);
    if(d<=cfg.arriveDistance){reachTarget();return;}
    const amount=Math.min(cfg.stepDistance,d);
    position(state.x+dx/d*amount,state.y+dy/d*amount);
    if(distance()<=cfg.arriveDistance)reachTarget();
  }
  function walk(){
    if(mode!=='follow'||walking||arrived||!target)return;
    if(distance()<=cfg.arriveDistance){reachTarget();return;}
    walking=true;
    const next=directionToTarget(),turn=turnSteps(next);
    direction=next;
    play([...turn,...(cfg.walk[next]||[])],step=>{if(step.move)moveStep();},()=>{
      walking=false;if(mode==='follow'&&!arrived)walk();
    });
  }
  function endWorld(){
    const following=mode==='follow';
    world=null;target=null;arrived=false;walking=false;
    stopFollowTimers();
    if(following&&root){
      persist();
      const file=cfg.dir[direction]?.normal;
      if(file)play([{file,frames:3},{file:'mochi_nomal.png',frames:3}],null,startIdle);
      else startIdle();
    }
    return following;
  }
  function worldStart(kind,id,x,y,el){
    if(!root||!state.enabled||world||press)return;
    if(root.contains(el)||el?.closest?.('.mochi-root,button,a,summary,input,textarea,select,label,[contenteditable],[role="button"]'))return;
    world={kind,id,x,y,latestX:x,latestY:y};
    followTimer=timeout(()=>{
      if(!world||press||!root)return;
      stopIdle();stopAnimation();mode='follow';
      target=targetAt(world.latestX,world.latestY);arrived=false;walking=false;
      followTalk=interval(()=>{if(mode==='follow'&&!arrived)say(cfg.followTexts);},5000);
      walk();
    },cfg.followHold);
  }
  function worldMove(kind,id,x,y,event){
    if(!world||world.kind!==kind||world.id!==id)return;
    world.latestX=x;world.latestY=y;
    if(mode!=='follow'){
      if(Math.hypot(x-world.x,y-world.y)>cfg.cancelDistance)endWorld();
      return;
    }
    if(event.cancelable)event.preventDefault();
    target=targetAt(x,y);
    if(arrived&&distance()>cfg.arriveDistance){
      arrived=false;walking=false;cancelInterval(arriveJump);arriveJump=null;
      stopAnimation();walk();
    }
  }
  function worldEnd(kind,id,event){
    if(!world||world.kind!==kind||world.id!==id)return;
    if(endWorld()&&event?.cancelable)event.preventDefault();
  }
  function clickSafeUnderFoot(){
    if(!root)return;
    const rect=root.getBoundingClientRect();
    const points=[[.5,.55],[.35,.7],[.65,.7],[.5,.92]];
    root.style.pointerEvents='none';
    let button=null;
    try{
      for(const [x,y] of points){
        const el=doc.elementFromPoint(rect.left+rect.width*x,rect.top+rect.height*y);
        const found=el?.closest?.('#talk, #draw, nav button');
        if(found&&!found.disabled){button=found;break;}
      }
    }finally{root.style.pointerEvents='';}
    button?.click();
  }
  function bindRoot(){
    root.addEventListener('pointerdown',e=>{
      if(!state.enabled||press||e.button>0)return;
      e.preventDefault();e.stopPropagation();
      if(world)endWorld();
      stopIdle();stopAnimation();mode='press';
      const rect=root.getBoundingClientRect();
      press={id:e.pointerId,dx:e.clientX-rect.left,dy:e.clientY-rect.top};
      try{root.setPointerCapture(e.pointerId);}catch{}
      holdTimer=timeout(()=>{
        if(!press||!root)return;
        mode='drag';
        play(cfg.anims.lift,null,()=>{if(mode==='drag')setFrame('mochi_up5.png');});
      },cfg.hold);
    });
    root.addEventListener('pointermove',e=>{
      if(!press||press.id!==e.pointerId||mode!=='drag')return;
      e.preventDefault();e.stopPropagation();
      const b=viewportBounds();
      position(clamp(scrollX()+e.clientX-press.dx,b.minX,b.maxX),clamp(scrollY()+e.clientY-press.dy,b.minY,b.maxY));
    });
    root.addEventListener('pointerup',e=>{
      if(!press||press.id!==e.pointerId)return;
      e.preventDefault();e.stopPropagation();
      const wasDrag=mode==='drag';
      press=null;cancelTimeout(holdTimer);holdTimer=null;
      if(wasDrag){
        persist();mode='land';
        play(cfg.anims.land,step=>{if(step.click)clickSafeUnderFoot();},startIdle);
      }else tap();
    });
    const cancel=e=>{
      if(!press||press.id!==e.pointerId)return;
      press=null;cancelTimeout(holdTimer);holdTimer=null;
      persist();startIdle();
    };
    root.addEventListener('pointercancel',cancel);
    root.addEventListener('lostpointercapture',cancel);
    root.addEventListener('keydown',e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();tap();}
    });
  }
  function preload(){
    if(preloaded.length)return;
    const names=new Set(['mochi_nomal.png',...Object.values(cfg.dir).map(x=>x.normal)]);
    [...Object.values(cfg.anims),...Object.values(cfg.walk)].forEach(steps=>steps.forEach(x=>names.add(x.file)));
    preloaded=[...names].map(name=>{const picture=new win.Image();picture.src=frameUrl(name);return picture;});
  }
  function create(){
    if(root)return;
    root=doc.createElement('div');root.id='mochiRoot-'+id;root.className='mochi-root';root.dataset.mochiId=id;
    root.setAttribute('role','button');root.setAttribute('aria-label',cfg.name+'。タップで会話、長押しで移動');root.tabIndex=0;
    bubble=doc.createElement('div');bubble.className='mochi-bubble';
    img=doc.createElement('img');img.className='mochi-img';img.alt=cfg.name;img.draggable=false;
    const ownImage=img;
    img.addEventListener('error',()=>{
      if(!img||img!==ownImage)return;
      const fallback=new URL(frameUrl('mochi_nomal.png'),doc.baseURI).href;
      if(img.src!==fallback)img.src=fallback;
      else onError(cfg.name+'の画像を読み込めませんでした。');
    });
    root.append(bubble,img);doc.body.append(root);
    if(Number.isFinite(state.x)&&Number.isFinite(state.y))position(state.x,state.y);
    else centerPosition();
    bindRoot();preload();startIdle();
  }
  function remove(){
    stopIdle();stopAnimation();stopFollowTimers();cancelTimeout(holdTimer);cancelTimeout(bubbleTimer);
    holdTimer=bubbleTimer=null;press=world=target=null;arrived=walking=false;
    root?.remove();root=img=bubble=null;mode='off';direction='normal';
  }
  function setEnabled(enabled){
    state.enabled=enabled===true;
    if(state.enabled)create();else remove();
  }

  return {setEnabled,worldStart,worldMove,worldEnd,
    context(e){if(root&&(root.contains(e.target)||world))e.preventDefault();},
    resize(){if(root)position(state.x,state.y);},
    scroll(){
      if(!root)return;
      if(world){
        if(mode!=='follow'){endWorld();}
        else{
          target=targetAt(world.latestX,world.latestY);
          if(arrived&&distance()>cfg.arriveDistance){
            arrived=false;walking=false;cancelInterval(arriveJump);arriveJump=null;
            stopAnimation();walk();
          }
        }
      }
      alignBubble();
    },
    blur(){if(world)endWorld();if(press){press=null;cancelTimeout(holdTimer);holdTimer=null;startIdle();}},
    recall(){if(!root)return;endWorld();cancelTimeout(holdTimer);holdTimer=null;press=null;centerPosition();startIdle();},
    previewPose(dir){
      if(!cfg.preview || !root)return;
      this.recall();
      if(cfg.dir[dir]){stopIdle();setFrame(cfg.dir[dir].normal);}
    },
    visible(){return !!root;}
  };
}

function runMochiGroup(cfg,doc,win){
  const toggle=doc.getElementById('mochi-toggle'),recall=doc.getElementById('mochi-recall'),message=doc.getElementById('mochi-status'),assetStatus=doc.getElementById('mochi-asset-status'),list=doc.getElementById('mochi-character-list');
  if(!toggle||!recall||!message||!assetStatus||!list)return;
  const defs=win.mochiCharacters||{};
  const key='izumi_mochi_group_v1';
  let storageError=false,enabled=false;
  const entries={},instances={},buttons={};
  const keys=Object.keys(defs);
  const preview=doc.body.hasAttribute('data-mochi-preview');
  cfg.preview=preview;
  function read(){
    if(preview){
      enabled=true;
      for(const id of keys)entries[id]={selected:true,x:null,y:null,enabled:false};
      return;
    }
    try{
      const raw=win.localStorage.getItem(key);
      if(raw){
        const s=JSON.parse(raw);enabled=s.enabled===true;
        for(const id of keys){const v=s.entries?.[id];entries[id]={selected:v?.selected===true,x:Number.isFinite(v?.x)?v.x:null,y:Number.isFinite(v?.y)?v.y:null,enabled:false};}
      }else{
        const old=JSON.parse(win.localStorage.getItem(cfg.key)||'{}');
        enabled=old.enabled===true;
        for(const id of keys)entries[id]={selected:id===(old.character==='you'?'you':'chika'),x:id===(old.character==='you'?'you':'chika')&&Number.isFinite(old.x)?old.x:null,y:id===(old.character==='you'?'you':'chika')&&Number.isFinite(old.y)?old.y:null,enabled:false};
      }
    }catch{storageError=true;for(const id of keys)entries[id]={selected:id==='chika',x:null,y:null,enabled:false};}
  }
  function render(){
    toggle.textContent=enabled?'もち機能：ON':'もち機能：OFF';toggle.setAttribute('aria-pressed',String(enabled));
    const visible=keys.filter(id=>instances[id]?.visible());
    recall.disabled=!visible.length;
    message.textContent=(storageError?'設定を保存できない場合があります。 ':'')+(enabled?(visible.length?visible.map(id=>defs[id].name).join('・')+'が登場しています。':'表示するもちを選んでください。'):'もち機能はオフです。');
    for(const id of keys){const b=buttons[id];if(!b)continue;b.disabled=!instances[id];b.textContent=defs[id].name+'：'+(entries[id].selected?'ON':'OFF')+(instances[id]?'':'（画像準備中）');b.setAttribute('aria-pressed',String(entries[id].selected));}
  }
  function save(){
    if(preview){render();return;}
    try{const saved={enabled,entries:{}};for(const id of keys){const {selected,x,y}=entries[id];saved.entries[id]={selected,x,y};}win.localStorage.setItem(key,JSON.stringify(saved));storageError=false;}catch{storageError=true;}
    render();
  }
  function sync(){for(const id of keys){const m=instances[id],s=entries[id];if(m&&m.visible()!==(enabled&&s.selected))m.setEnabled(enabled&&s.selected);}render();}
  function register(id,character){
    const index=keys.indexOf(id),offset=(index-(keys.length-1)/2)*(cfg.size+12);
    instances[id]=createMochiInstance(character,doc,win,id,entries[id],offset,save,t=>{assetStatus.textContent=t;});sync();
  }
  function loadAtlas(id,d){
    const pic=new win.Image();
    pic.onload=()=>{
      try{
        if(pic.naturalWidth!==d.width||pic.naturalHeight!==d.height)throw Error('画像サイズ不一致');
        const n=d.frameSize,canvas=doc.createElement('canvas');canvas.width=canvas.height=n;
        const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
        const frames={};
        d.frames.forEach((name,i)=>{ctx.clearRect(0,0,n,n);ctx.drawImage(pic,(i%d.columns)*n,Math.floor(i/d.columns)*n,n,n,0,0,n,n);frames[name]=canvas.toDataURL('image/png');});
        const needed=new Set(['mochi_tap_start.png','mochi_nomal.png',...Object.values(cfg.dir).map(x=>x.normal)]);
        [...Object.values(cfg.anims),...Object.values(cfg.walk)].forEach(steps=>steps.forEach(x=>needed.add(x.file)));
        if([...needed].some(name=>!frames[name]))throw Error('画像不足');
        const tap=[{file:'mochi_tap_start.png',frames:2},...cfg.anims.tap];
        const walk={...cfg.walk,downRight:[{file:'msita_1.png',frames:6},{file:'msita_2.png',frames:6,move:true},{file:'msita_3.png',frames:6,move:true},{file:'msita_4.png',frames:6},{file:'msita_nomal.png',frames:10}],downLeft:[{file:'hsita_1.png',frames:6},{file:'hsita_2.png',frames:6,move:true},{file:'hsita_3.png',frames:6,move:true},{file:'hsita_4.png',frames:6},{file:'hsita_nomal.png',frames:10}]};
        register(id,{...cfg,name:d.name,frames,anims:{...cfg.anims,tap},walk,tapTexts:d.dialogue.tap,idleTexts:d.dialogue.idle,followTexts:d.dialogue.follow,arriveTexts:d.dialogue.arrive});
        assetStatus.textContent=d.name+'の画像を読み込みました。';
      }catch(e){assetStatus.textContent=d.name+'の画像を処理できません：'+e.message;}
    };
    pic.onerror=()=>{assetStatus.textContent=d.name+'の画像が見つかりません。you-mochi.png をリポジトリ直下に登録してください。';};
    pic.src=d.atlas;
  }
  read();
  for(const id of keys){
    const d=defs[id],b=doc.createElement('button');b.type='button';b.className='quiet';b.disabled=true;b.id='mochi-choice-'+id;buttons[id]=b;
    b.addEventListener('click',()=>{if(!instances[id])return;entries[id].selected=!entries[id].selected;sync();save();});list.append(b);
  }
  for(const id of keys){const d=defs[id];if(d.assetType==='files')register(id,{...cfg,name:d.name,base:d.base});else if(d.assetType==='atlas')loadAtlas(id,d);}
  toggle.addEventListener('click',()=>{enabled=!enabled;sync();save();});
  recall.addEventListener('click',()=>{for(const m of Object.values(instances))m.recall();save();});
  if(preview)win.previewDirection=dir=>Object.values(instances).forEach(m=>m.previewPose(dir));
  const each=f=>Object.values(instances).forEach(f);
  doc.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&e.button===0)each(m=>m.worldStart('pointer',e.pointerId,e.clientX,e.clientY,e.target));},true);
  doc.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')each(m=>m.worldMove('pointer',e.pointerId,e.clientX,e.clientY,e));},{capture:true,passive:false});
  for(const type of ['pointerup','pointercancel'])doc.addEventListener(type,e=>each(m=>m.worldEnd('pointer',e.pointerId,e)),true);
  let touchId=null;
  doc.addEventListener('touchstart',e=>{if(e.touches.length!==1){if(touchId!==null)each(m=>m.worldEnd('touch',touchId));touchId=null;return;}const t=e.changedTouches[0];touchId=t.identifier;each(m=>m.worldStart('touch',t.identifier,t.clientX,t.clientY,e.target));},{capture:true,passive:true});
  doc.addEventListener('touchmove',e=>{for(const t of Array.from(e.changedTouches))each(m=>m.worldMove('touch',t.identifier,t.clientX,t.clientY,e));},{capture:true,passive:false});
  for(const type of ['touchend','touchcancel'])doc.addEventListener(type,e=>{for(const t of Array.from(e.changedTouches)){each(m=>m.worldEnd('touch',t.identifier,e));if(t.identifier===touchId)touchId=null;}},{capture:true,passive:false});
  doc.addEventListener('contextmenu',e=>each(m=>m.context(e)),true);
  win.addEventListener('resize',()=>each(m=>m.resize()));
  win.addEventListener('scroll',()=>each(m=>m.scroll()),{passive:true});
  // Navigation may shorten the page; keep mascots on reachable document space.
  if(typeof win.ResizeObserver==='function'){
    const main=doc.querySelector('main');
    if(main){const observer=new win.ResizeObserver(()=>each(m=>m.resize()));observer.observe(main);}
  }
  win.addEventListener('blur',()=>each(m=>m.blur()));
  render();
}
runMochiGroup({
  key:MOCHI_STORAGE_KEY,base:MOCHI_BASE_PATH,size:document.body.hasAttribute("data-mochi-preview")?120:MOCHI_SIZE,frameMs:MOCHI_FRAME_MS,
  hold:HOLD_MS,followHold:FOLLOW_HOLD_MS,cancelDistance:FOLLOW_MOVE_CANCEL_DISTANCE,
  stepDistance:STEP_DISTANCE,arriveDistance:ARRIVE_DISTANCE,
  anims:MOCHI_ANIMS,dir:DIR_DATA,turn:TURN_FROM_NORMAL,walk:WALK_ANIMS,
  tapTexts:MOCHI_TAP_TEXTS,idleTexts:MOCHI_IDLE_TEXTS,
  followTexts:MOCHI_FOLLOW_TEXTS,arriveTexts:MOCHI_ARRIVE_TEXTS
},document,window);
