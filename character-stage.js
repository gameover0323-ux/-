'use strict';
(() => {
 const $=id=>document.getElementById(id), DEFAULT='assets/characters/無題43_20261203095800.png';
 const STEP=35,THOUGHT_RATE=.12;
 const base='https://rependcvbsqttqfbflxq.supabase.co',key='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1',headers={apikey:key,Authorization:'Bearer '+key};
 const validPath=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$/i;
 let text='',chars=[],cursor=0,chant=false,typing=false,timer=null,portraitJob=0,portraitPath=null,thoughtJob=0,controller=null,thoughtUrl=null,thoughtActive=false,cache=null;
 const home=()=>!$('home').hidden&&!document.hidden;
 function paint(){const t=chars.slice(0,cursor).join('');$('line').textContent=t;$('bubble-line').textContent=chant?'※詠唱中':t;}
 function controls(){const b=$('stage-bubble');b.tabIndex=typing&&!thoughtActive?0:-1;b.setAttribute('aria-hidden',String(!typing||thoughtActive));$('talk').textContent=typing?'全文表示（タップでスキップ）':'話しかける';}
 function finish(){if(!typing)return false;clearTimeout(timer);timer=null;cursor=chars.length;typing=false;paint();controls();return true;}
 function step(){if(!typing)return;cursor++;paint();if(cursor>=chars.length){typing=false;timer=null;controls();return;}timer=setTimeout(step,STEP);}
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
  if(home()&&!chant&&Math.random()<THOUGHT_RATE)void think();
 }
 function setPortrait(path){
  const requested=path||DEFAULT;if(portraitPath===requested&&!$('portrait-frame').hidden)return;
  portraitPath=requested;const job=++portraitJob,img=$('portrait'),frame=$('portrait-frame');
  const load=(src,fallback=false)=>{const probe=new Image();probe.onload=()=>{if(job!==portraitJob)return;img.src=probe.src;frame.classList.toggle('is-source-canvas',src===DEFAULT);img.hidden=false;frame.hidden=false;$('portrait-placeholder').hidden=true;};probe.onerror=()=>{if(job!==portraitJob)return;if(!fallback&&src!==DEFAULT){load(DEFAULT,true);return;}frame.hidden=true;img.hidden=true;$('portrait-placeholder').hidden=false;};probe.src=new URL(src,document.baseURI).href;};
  load(requested);
 }
 function leave(){finish();clearThought();}
 $('stage-bubble').addEventListener('click',finish);
 $('line').addEventListener('click',finish);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();});
 window.addEventListener('pagehide',leave);
 window.characterStage={speak,finish,setPortrait,leave};
})();