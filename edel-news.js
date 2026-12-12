'use strict';
/* EM-07: verified announcements only; no persistent news cache. */
window.edelNews=(function newsFactory(){
 const VERSION='em07.2',BASE='https://rependcvbsqttqfbflxq.supabase.co',KEY='sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1',TTL=5*60000;
 const categories={goods:'グッズ',live:'ライブ・イベント',music:'音楽',media:'配信・番組',menu:'メニュー',campaign:'キャンペーン',other:'その他'};
 const official=/^https:\/\/(?:www\.lovelive-anime\.jp|lovelive-anime\.jp|www\.yoshinoya\.com|yoshinoya\.com|e-shop\.yoshinoya\.com)\/[^\s#]+$/u;
 const source=url=>official.test(url)?/^https:\/\/(?:www\.|e-shop\.)?yoshinoya\.com\//.test(url)?'吉野家公式':'ラブライブ！公式':null;
 const dates=['event_start','event_end','reservation_start','reservation_end'];
 const stamp=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
 const validLine=v=>v==null||typeof v==='string'&&Array.from(v).length<=300;
 const validItem=x=>!!x&&typeof x.id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x.id)&&typeof x.source_url==='string'&&x.source_url.length<=1000&&!!source(x.source_url)&&typeof x.title==='string'&&x.title.trim().length>0&&x.title.length<=120&&typeof x.summary==='string'&&x.summary.trim().length>0&&x.summary.length<=400&&Object.hasOwn(categories,x.category)&&/^\d{4}-\d{2}-\d{2}$/.test(x.published_on)&&stamp(x.published_on)&&stamp(x.expires_at)&&stamp(x.verified_at)&&stamp(x.updated_at)&&dates.every(k=>x[k]===null||stamp(x[k]))&&(!x.event_start||!x.event_end||Date.parse(x.event_start)<Date.parse(x.event_end))&&(!x.reservation_start||!x.reservation_end||Date.parse(x.reservation_start)<Date.parse(x.reservation_end))&&Number.isSafeInteger(x.revision)&&x.revision>0&&Number.isInteger(x.priority)&&x.priority>=0&&x.priority<=2&&validLine(x.solo_line)&&validLine(x.talk_line);
 const key=x=>x.id+':'+x.revision;
 const fresh=(x,now)=>validItem(x)&&Date.parse(x.expires_at)>now&&(!x.event_end||Date.parse(x.event_end)>now)&&(!x.reservation_end||Date.parse(x.reservation_end)>now);
 let rows=[],received=0,server=0,last=0,busy=false,onChange=()=>{},timer=null,connection='waiting';
 function accept(data,now){
  if(!data||data.schema!==1||!stamp(data.server_time)||!Array.isArray(data.items)||data.items.length>40||!data.items.every(validItem)||new Set(data.items.map(x=>x.id)).size!==data.items.length||new Set(data.items.map(x=>x.source_url)).size!==data.items.length)return false;
  server=Date.parse(data.server_time);received=now;rows=data.items.map(x=>({...x}));connection='ok';return true;
 }
 function clear(){rows=[];received=0;server=0;connection='failed';}
 function list(now=Date.now()){if(!received||now<received||now-received>=TTL)return [];const time=server+(now-received);return rows.filter(x=>fresh(x,time));}
 function get(id,revision,now=Date.now()){return list(now).find(x=>x.id===id&&x.revision===revision)||null;}
 function init(fn){onChange=fn||(()=>{});}
 function expireTimer(){
  clearTimeout(timer);if(!received||Date.now()>=received+TTL||Date.now()<received)return;
  const end=Math.min(received+TTL,...rows.map(x=>received+Math.min(...[x.expires_at,x.event_end,x.reservation_end].filter(Boolean).map(Date.parse))-server).filter(v=>v>Date.now()));
  timer=setTimeout(()=>{onChange();expireTimer();},Math.max(0,end-Date.now()+30));
 }
 async function refresh(force=false){
  if(busy||typeof fetch!=='function'||typeof document!=='undefined'&&document.hidden)return false;
  const now=Date.now();if(last&&now>=last&&now-last<(force?30000:4*60000))return false;
  last=now;busy=true;let timeout,ctrl;
  try{
   ctrl=new AbortController();timeout=setTimeout(()=>ctrl.abort(),10000);
   const res=await fetch(BASE+'/rest/v1/rpc/edel_news_public_v047',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:'{}',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:ctrl.signal});
   if(!res.ok)throw Error('news unavailable');
   const raw=await res.text();if(raw.length>150000||!accept(JSON.parse(raw),Date.now()))throw Error('invalid news');
   expireTimer();return true;
  }catch{clear();clearTimeout(timer);return false;}finally{clearTimeout(timeout);busy=false;onChange();}
 }
 const comments={
 goods:[['グッズに関する公式のお知らせがあるようだね。ふふっ、どんなデザインなのかな。','グッズのお知らせがあるようだね。君も気になるものがあれば、公式情報を見てみるかい？'],['グッズの情報か。細かな意匠にも目を向けてみたいね。','ふふっ、グッズの情報が出ているね。君はどんなデザインに惹かれるんだい？']],
 live:[['ライブやイベントに関する公式発表があるね。舞台というものには、やはり心が躍るなぁ。','ライブ・イベントのお知らせがあるようだよ。詳細は公式情報で確かめようじゃないか。']],
 music:[['音楽に関するお知らせか。どんな音に出会えるのかな。','音楽のお知らせがあるね。君も興味があれば、詳細を見てみるかい？']],
 media:[['配信や番組のお知らせがあるようだね。内容を確認しておこうかな。','配信・番組について公式発表があるよ。日時は公式のお知らせで確認しておくれ。']],
 menu:[['メニューに関する情報か。ふふっ、興味深いね。','メニューのお知らせがあるようだよ。君も詳細を確認してみるかい？']],
 campaign:[['キャンペーンのお知らせがあるようだね。利用条件も確認しておこうかな。','キャンペーンの情報があるよ。ふふっ、条件は公式ページで確かめようじゃないか。']],
 other:[['公式のお知らせがあるようだね。少し内容を確認してみようかな。','おや、公式のお知らせがあるよ。興味があれば詳細を見てみるといいね。']]
 };
 function choose(c,kind,seen,history,now=Date.now(),rng=Math.random,policy=null){
  if(c.night||c.sleeping||kind==='greeting'||rng()>=.25)return null;
  if(seen.last&&now>=seen.last&&now-seen.last<10*60000)return null;
  const eligible=list(now).filter(x=>!seen.voiced?.[key(x)]);
  eligible.sort((a,b)=>b.priority-a.priority||Number(!!seen.read?.[key(a)])-Number(!!seen.read?.[key(b)])||b.published_on.localeCompare(a.published_on)||b.updated_at.localeCompare(a.updated_at));
  for(const x of eligible){
   const custom=(kind==='solo'?x.solo_line:x.talk_line)?.trim();
   const mode=kind==='solo'?'solo':'talk';
   const rule='news:custom:'+x.id+':'+mode;
   const candidates=custom?[{text:custom,rule,fragments:[rule],topic:'ニュース',tag:'news',engine:VERSION,mode:kind,emotion:'curious',thought:false,newsId:x.id,newsRevision:x.revision}]:comments[x.category].map((p,i)=>({text:p[kind==='solo'?0:1],rule:'news:'+x.category+':'+i,fragments:['news:'+x.category+':'+i+':'+kind],topic:'ニュース',tag:'news',engine:VERSION,mode:kind,emotion:'curious',thought:false,newsId:x.id,newsRevision:x.revision}));
   const fresh=candidates.filter(t=>!history.slice(0,30).some(h=>h.text===t.text)&&!policy?.ban(t));
   if(fresh.length)return fresh[Math.floor(rng()*fresh.length)];
  }
  return null;
 }
 function mark(seen,x,kind,now=Date.now()){
  const k=typeof x.id==='string'?key(x):x.newsId+':'+x.newsRevision;
  const clean=a=>Object.fromEntries(Object.entries(a||{}).filter(([id,v])=>/^[0-9a-f-]+:\d+$/i.test(id)&&Number.isFinite(v)&&now-v<90*86400000&&now>=v).sort((a,b)=>b[1]-a[1]).slice(0,299));
  const out={read:clean(seen.read),voiced:clean(seen.voiced),last:Number(seen.last)||0};
  if(kind==='read')out.read[k]=now;else{out.voiced[k]=now;out.last=now;}return out;
 }
 function format(v){return new Date(v).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});}
 function card(doc,x,read,markRead){
  const el=(t,s)=>{const e=doc.createElement(t);if(s!==undefined)e.textContent=s;return e;};
  const box=el('article');box.className='panel';box.append(el('small',(categories[x.category]||'その他')+' ／ 発表 '+x.published_on+' ／ '+(read?'閲覧済み':'未閲覧')),el('h3',x.title),el('p',x.summary));
  for(const [label,k] of [['開催開始','event_start'],['開催終了','event_end'],['予約開始','reservation_start'],['予約終了','reservation_end']])if(x[k])box.append(el('p',label+'：'+format(x[k])+'（日本時間）'));
  box.append(el('small','確認：'+format(x.verified_at)+' ／ 出典：'+source(x.source_url)));
  const a=el('a','公式のお知らせを開く');a.href=x.source_url;a.target='_blank';a.rel='noopener noreferrer';a.onclick=markRead;// Link added below; no HTML injection.
  const p=el('p');p.append(a);box.append(p);
  const b=el('button',read?'閲覧済み':'閲覧済みにする');b.type='button';b.className='quiet';b.disabled=read;b.onclick=markRead;box.append(b);return box;
 }
 return {VERSION,categories,source,validItem,accept,clear,list,get,init,refresh,choose,mark,key,card,connection:()=>connection};
})();
