'use strict';
(() => {
 const $=id=>document.getElementById(id), DEFAULT='assets/characters/無題43_20261203095800.png';
 const STEP=35,THOUGHT_RATE=.12;
 const base='https://rependcvbsqttqfbflxq.supabase.co',key='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1',headers={apikey:key,Authorization:'Bearer '+key};
 const validPath=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$/i;
 let text='',chars=[],cursor=0,chant=false,typing=false,timer=null,portraitJob=0,portraitPath=null,thoughtJob=0,controller=null,thoughtUrl=null,thoughtActive=false,cache=null;
 const home=()=>!$('home').hidden&&!document.hidden;
 // Size the outline in CSS pixels, not a stretched fixed viewBox. This keeps
 // the stroke, corner radii and tail consistent for every dialogue length.
 function installBubbleOutline(){
  const button=$('stage-bubble'),ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('class','stage-bubble-outline');
  svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
  svg.appendChild(path);button.prepend(svg);
  function draw(){
   const w=button.offsetWidth,h=button.offsetHeight;
   if(w<40||h<20)return;
   const l=1,t=1,r=w-1,b=h-1;
   const rx=Math.min(w*.19,48),ry=Math.min(h*.30,29);
   const a=w*.76,c=w*.64,tip=w*.81;
   const d=[
    `M ${l+rx} ${t}`,`H ${r-rx}`,
    `C ${r-rx*.35} ${t} ${r} ${t+ry*.35} ${r} ${t+ry}`,
    `V ${b-ry}`,
    `C ${r} ${b-ry*.35} ${r-rx*.35} ${b} ${r-rx} ${b}`,
    `H ${a}`,
    `C ${a+1} ${b+5} ${tip-1} ${b+10} ${tip} ${b+13}`,
    `Q ${tip+1} ${b+15} ${tip-2} ${b+14}`,
    `C ${tip-13} ${b+12} ${c+6} ${b+7} ${c} ${b}`,
    `H ${l+rx}`,
    `C ${l+rx*.35} ${b} ${l} ${b-ry*.35} ${l} ${b-ry}`,
    `V ${t+ry}`,
    `C ${l} ${t+ry*.35} ${l+rx*.35} ${t} ${l+rx} ${t}`,'Z'
   ].join(' ');
   svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
   path.setAttribute('d',d);
   button.classList.add('has-vector-outline');
  }
  // Hidden home/thought views report zero dimensions; redraw when revealed.
  if(typeof ResizeObserver==='function')new ResizeObserver(draw).observe(button);
  else {
   window.addEventListener('resize',draw);
   new MutationObserver(draw).observe(button,{attributes:true,attributeFilter:['hidden'],subtree:true,childList:true,characterData:true});
   const homeView=$('home');if(homeView)new MutationObserver(draw).observe(homeView,{attributes:true,attributeFilter:['hidden']});
  }
  draw();
 }
 installBubbleOutline();
 function paint(){const t=chars.slice(0,cursor).join('');$('line').textContent=t;$('bubble-line').textContent=chant?'※詠唱中':t;}
 function controls(){const b=$('stage-bubble');b.tabIndex=typing&&!thoughtActive?0:-1;b.setAttribute('aria-hidden',String(!typing||thoughtActive));$('talk').textContent=typing?'全文表示（タップでスキップ）':'話しかける';}
 function finish(){if(!typing)return false;clearTimeout(timer);timer=null;cursor=chars.length;typing=false;paint();controls();document.dispatchEvent(new Event('edel:complete'));return true;}
 function step(){if(!typing)return;cursor++;paint();if(cursor>=chars.length){typing=false;timer=null;controls();document.dispatchEvent(new Event('edel:complete'));return;}timer=setTimeout(step,STEP);}
 function clearThought(){thoughtJob++;if(controller)controller.abort();controller=null;if(thoughtUrl)URL.revokeObjectURL(thoughtUrl);thoughtUrl=null;thoughtActive=false;$('thought-image').removeAttribute('src');$('stage-thought').hidden=true;$('stage-bubble').hidden=false;controls();}
 async function req(path,signal){const r=await fetch(base+path,{headers,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal});if(!r.ok)throw Error('photo unavailable');return r;}
 const rowOK=r=>typeof r.photo_id==='string'&&r.storage_path===r.photo_id+'.jpg'&&validPath.test(r.storage_path);
 async function candidates(signal){
  if(cache&&Date.now()-cache.time<60000)return cache.rows;
  const requests=[
   req('/rest/v1/rpc/get_menu_photo_representatives',signal).then(r=>r.json()).then(rows=>Array.isArray(rows)?rows.filter(r=>rowOK(r)&&typeof r.menu_id==='string').map(r=>({...r,kind:'menu'})):[]),
   req('/rest/v1/published_menu_photos?select=photo_id,menu_id,storage_path,published_at&menu_id=is.null&published_at=not.is.null&order=published_at.desc,photo_id.asc&limit=300',signal).then(r=>r.json()).then(rows=>Array.isArray(rows)?rows.filter(r=>rowOK(r)&&r.menu_id===null&&r.published_at).map(r=>({...r,kind:'mochi'})):[])
  ];
  const all=await Promise.allSettled(requests),rows=all.flatMap(r=>r.status==='fulfilled'?r.value:[]);
  if(!signal.aborted&&rows.length)cache={time:Date.now(),rows};
  return rows;
 }
 async function think(){
  const job=++thoughtJob,c=new AbortController();controller=c;const timeout=setTimeout(()=>c.abort(),8000);
  const alive=()=>job===thoughtJob&&!c.signal.aborted&&home()&&!chant;
  let u=null;
  try{
   const rows=await candidates(c.signal);if(!alive()||!rows.length)return;
   // Independent of the spoken text or proposal. Choose uniformly from available public images.
   const row=rows[Math.floor(Math.random()*rows.length)];
   const r=await req('/storage/v1/object/authenticated/menu-photos-approved/'+encodeURIComponent(row.storage_path),c.signal);
   const b=await r.blob();if(!b.size||b.size>1048576||!alive())return;
   const bytes=new Uint8Array(await b.arrayBuffer());if(bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||!alive())return;
   u=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));const probe=new Image();probe.src=u;await probe.decode();if(!alive())return;
   thoughtUrl=u;u=null;const img=$('thought-image');img.src=thoughtUrl;img.alt=row.kind==='mochi'?'公開されたもちフォト':'公開された料理写真';$('thought-label').textContent=row.kind==='mochi'?'もちフォト広場の作品':'みんなの料理写真';
   thoughtActive=true;$('stage-bubble').hidden=true;$('stage-thought').hidden=false;controls();
  }catch{/* No public image or offline: leave the normal speech bubble intact. */}
  finally{clearTimeout(timeout);if(u)URL.revokeObjectURL(u);if(controller===c)controller=null;}
 }
 function speak(value,options={}){
  clearTimeout(timer);timer=null;typing=false;clearThought();text=String(value??'');chant=!!options.chant;chars=Array.from(text);cursor=0;
  $('bubble-reserve').textContent=chant?'※詠唱中':text;$('dialogue-announcement').textContent=text;
  typing=chars.length>0;paint();controls();
  if(!home()||window.matchMedia('(prefers-reduced-motion: reduce)').matches)finish();else if(typing)step();
  if(home()&&!chant&&options.thought!==false&&Math.random()<THOUGHT_RATE)void think();
 }
 const failedPortraits=new Map(),poseLayouts=new Map();
 let loadingPortrait=null;
 function setPortrait(path){
  const requested=path||DEFAULT,failed=failedPortraits.get(requested)||0;
  const target=failed&&Date.now()-failed<60000?DEFAULT:requested;
  if(loadingPortrait===target)return;
  if(portraitPath===target&&!$('portrait-frame').hidden){
   // Invalidate a stale in-flight image load when the current pose is requested again.
   if(loadingPortrait){portraitJob++;loadingPortrait=null;}return;
  }
  loadingPortrait=target;const job=++portraitJob,img=$('portrait'),frame=$('portrait-frame');
  const load=(src,fallback=false)=>{
   const probe=new Image();
   probe.onload=()=>{
    if(job!==portraitJob)return;
    loadingPortrait=null;portraitPath=src;failedPortraits.delete(src);
    frame.classList.toggle('is-source-canvas',src===DEFAULT);
    frame.classList.remove('is-pose-crop');
    if([window.edelPortraits?.POSE2,window.edelPortraits?.LAUGH].includes(src)){
     if(!poseLayouts.has(src))poseLayouts.set(src,window.edelPortraits.measure(probe,document,src));
     const layout=poseLayouts.get(src);
     if(layout){frame.style.setProperty('--pose-width',layout.width+'%');frame.style.setProperty('--pose-left',layout.left+'%');frame.style.setProperty('--pose-top',layout.top+'%');frame.classList.add('is-pose-crop');}
    }
    img.src=probe.src;img.hidden=false;frame.hidden=false;$('portrait-placeholder').hidden=true;
   };
   probe.onerror=()=>{
    if(job!==portraitJob)return;
    failedPortraits.set(src,Date.now());
    if(!fallback&&src!==DEFAULT){
     if(portraitPath===DEFAULT&&!frame.hidden){loadingPortrait=null;return;}
     load(DEFAULT,true);return;
    }
    loadingPortrait=null;portraitPath=null;frame.hidden=true;img.hidden=true;$('portrait-placeholder').hidden=false;
   };
   const url=new URL(src,document.baseURI);if([window.edelPortraits?.POSE2,window.edelPortraits?.LAUGH].includes(src))url.searchParams.set('v','058-art');probe.src=url.href;
  };
  load(target);
 }
 function leave(){finish();clearThought();}
 $('stage-bubble').addEventListener('click',finish);
 $('line').addEventListener('click',finish);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();});
 window.addEventListener('pagehide',leave);
 window.characterStage={speak,finish,setPortrait,leave,isTyping:()=>typing};
})();