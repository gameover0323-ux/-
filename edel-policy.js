'use strict';
/* EM-06: data-only versioned rules, exact SHA-256 text matches; no submitted body in public snapshot. */
window.edelPolicy=(function policyFactory(){
 const KEY='izumi_edel_policy_v1',BASE='https://rependcvbsqttqfbflxq.supabase.co',API='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1',REFRESH=15*60000;
 const reasons={voice:'口調・語尾',personality:'性格・人物像',fact:'設定・事実',context:'状況との矛盾',other:'その他の監修判断'};
 const token=/^[A-Za-z0-9_:-]{1,160}$/;
 const normalize=s=>String(s).normalize('NFC').replace(/[ \t\r\n\u3000]+/g,' ').replace(/^ +| +$/g,'');
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const rr=(x,n)=>(x>>>n)|(x<<(32-n));
 const memo=new Map();
 function hash(text){
  const str=normalize(text);if(memo.has(str))return memo.get(str);
  const bytes=[];for(const c of str){let x=c.codePointAt(0);if(x<128)bytes.push(x);else if(x<2048)bytes.push(192|(x>>6),128|(x&63));else if(x<65536)bytes.push(224|(x>>12),128|((x>>6)&63),128|(x&63));else bytes.push(240|(x>>18),128|((x>>12)&63),128|((x>>6)&63),128|(x&63));}
  const len=bytes.length*8;bytes.push(128);while(bytes.length%64!==56)bytes.push(0);for(let i=0;i<4;i++)bytes.push(0);for(let i=3;i>=0;i--)bytes.push((len>>>(i*8))&255);
  const h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],w=new Uint32Array(64);
  for(let off=0;off<bytes.length;off+=64){
   for(let j=0;j<16;j++){const z=off+j*4;w[j]=(bytes[z]<<24)|(bytes[z+1]<<16)|(bytes[z+2]<<8)|bytes[z+3];}
   for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[j-7]+(rr(y,17)^rr(y,19)^(y>>>10)))>>>0;}
   let [a,b,c,d,e,f,g,i]=h;
   for(let j=0;j<64;j++){const t1=(i+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[j]+w[j])>>>0,t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))>>>0;i=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;}
   [a,b,c,d,e,f,g,i].forEach((x,j)=>h[j]=(h[j]+x)>>>0);
  }
  const result=h.map(x=>x.toString(16).padStart(8,'0')).join('');if(memo.size>=4096)memo.clear();memo.set(str,result);return result;
 }
 const empty={schema:1,version:0,published_at:null,entries:[],targets:[]};
 let snap=empty,exact=new Map(),targets=new Map(),last=0,busy=false,store=null,notify=()=>{};
 function valid(x){
  if(!x||x.schema!==1||!Number.isSafeInteger(x.version)||x.version<0||!Array.isArray(x.entries)||x.entries.length>3000||!Array.isArray(x.targets)||x.targets.length>500||!(x.published_at===null&&x.version===0||typeof x.published_at==='string'&&Number.isFinite(Date.parse(x.published_at))))return false;
  const seen=new Set();
  for(const a of x.entries){if(!Array.isArray(a)||a.length!==3||!/^[0-9a-f]{64}$/.test(a[0])||!['ban','boost'].includes(a[1])||!Object.hasOwn(reasons,a[2])||seen.has(a[0]))return false;seen.add(a[0]);}
  seen.clear();for(const a of x.targets){if(!Array.isArray(a)||a.length!==4||!['rule','fragment'].includes(a[0])||typeof a[1]!=='string'||!token.test(a[1])||!['ban','boost'].includes(a[2])||!Object.hasOwn(reasons,a[3])||seen.has(a[0]+':'+a[1]))return false;seen.add(a[0]+':'+a[1]);}
  return true;
 }
 function apply(x){
  if(!valid(x)||x.version<snap.version)return false;
  if(x.version===snap.version&&(x.published_at!==snap.published_at||JSON.stringify(x.entries)!==JSON.stringify(snap.entries)||JSON.stringify(x.targets)!==JSON.stringify(snap.targets)))return false;
  snap={schema:1,version:x.version,published_at:x.published_at,entries:x.entries,targets:x.targets};exact=new Map(x.entries.map(a=>[a[0],a.slice(1)]));targets=new Map(x.targets.map(a=>[a[0]+':'+a[1],a.slice(2)]));return true;
 }
 function matches(line){
  if(!line||typeof line.text!=='string')return [];
  const a=[];if(exact.size){const x=exact.get(hash(line.text));if(x)a.push(x);}
  if(line.rule&&targets.size){const x=targets.get('rule:'+line.rule);if(x)a.push(x);}
  if(targets.size&&Array.isArray(line.fragments))for(const f of line.fragments){const x=targets.get('fragment:'+f);if(x)a.push(x);}
  return a;
 }
 function ban(line){const b=matches(line).find(a=>a[0]==='ban');return b?{reason:reasons[b[1]],date:snap.published_at,version:snap.version}:null;}
 function weight(line){const a=matches(line);return a.some(x=>x[0]==='ban')?0:Math.min(3,1+a.filter(x=>x[0]==='boost').length);}
 function pick(rows,r=Math.random,toLine=x=>x){if(!rows.length)return null;const weights=rows.map(x=>weight(toLine(x))),total=weights.reduce((a,b)=>a+b,0);if(!total)return null;let n=r()*total;for(let j=0;j<rows.length;j++){n-=weights[j];if(n<0)return rows[j];}return rows[rows.length-1];}
 function init(storage,onChange){store=storage;notify=onChange||(()=>{});try{const raw=store.getItem(KEY);if(raw&&raw.length<650000)apply(JSON.parse(raw));}catch{}}
 async function refresh(force=false){
  if(busy||typeof fetch!=='function'||typeof document!=='undefined'&&document.hidden)return false;
  const now=Date.now();if(!force&&last&&now-last>=0&&now-last<REFRESH)return false;
  last=now;busy=true;let timer,ctrl;
  try{
   ctrl=new AbortController();timer=setTimeout(()=>ctrl.abort(),10000);
   const res=await fetch(BASE+'/rest/v1/rpc/edel_policy_public_v046',{method:'POST',headers:{apikey:API,Authorization:'Bearer '+API,'Content-Type':'application/json'},body:'{}',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:ctrl.signal});
   if(!res.ok)throw Error('policy unavailable');
   const raw=await res.text();if(raw.length>650000)throw Error('size');const x=JSON.parse(raw),old=snap.version;
   if(!apply(x))throw Error('invalid policy');
   try{store?.setItem(KEY,JSON.stringify(x));}catch{}
   if(x.version!==old)notify();return true;
  }catch{return false;}finally{clearTimeout(timer);busy=false;}
 }
 function eligibleFavorite(f,rows,history){return !!f&&typeof f.text==='string'&&!ban(f)&&!history.some(h=>h.text===f.text)&&rows.some(x=>x.text===f.text&&x.rule===f.rule&&x.mode===f.mode&&!ban(x));}
 function favorite(favs,rows,history,r=Math.random){if(r()>=.04)return null;const pool=favs.filter(f=>eligibleFavorite(f,rows,history));if(!pool.length)return null;const f=pool[Math.min(pool.length-1,Math.floor(r()*pool.length))],line=rows.find(x=>x.text===f.text&&x.rule===f.rule&&x.mode===f.mode);return {...line,replayed:true};}
 return {hash,normalize,valid,apply,ban,weight,pick,init,refresh,eligibleFavorite,favorite,version:()=>snap.version,reasons};
})();
