'use strict';
window.edelNewsCandidates=(function candidateFactory(){
 const names={hasunosora:'蓮ノ空公式',yoshinoya:'吉野家公式'},labels={disabled:'未有効化',ok:'取得成功',robots_blocked:'robots.txtで停止',parse_failed:'記事リンク未検出・要確認',failed:'通信・取得失敗'};
 const stamp=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
 function validURL(url,s){return typeof url==='string'&&url.length<=1000&&(s==='hasunosora'?/^https:\/\/www\.lovelive-anime\.jp\/(?:hasunosora\/news\/detail\.php\?p=01_\d+|news\/01_\d+\.html)$/.test(url):s==='yoshinoya'&&/^https:\/\/www\.yoshinoya\.com\/(?:wp-content\/uploads\/\d{4}\/\d{2}\/(?:\d+\/)?[A-Za-z0-9_-]+\.pdf|news\/\d{4}\/(?:press-release\/)?[A-Za-z0-9_-]+\.html)$/i.test(url));}
 function validate(x){return !!x&&x.schema===1&&(x.checked_at===null||stamp(x.checked_at))&&x.sources&&Object.keys(names).every(k=>x.sources[k]&&Object.hasOwn(labels,x.sources[k].state)&&Number.isInteger(x.sources[k].count)&&x.sources[k].count>=0&&x.sources[k].count<=100)&&Array.isArray(x.items)&&x.items.length<=240&&x.items.every(v=>v&&validURL(v.url,v.source)&&stamp(v.first_seen)&&stamp(v.last_seen)&&Date.parse(v.first_seen)<=Date.parse(v.last_seen)&&typeof v.baseline==='boolean')&&new Set(x.items.map(v=>v.url)).size===x.items.length;}
 function mount(doc,onPick){
  const $=id=>doc.getElementById(id),el=(t,s)=>{const e=doc.createElement(t);if(s!==undefined)e.textContent=s;return e;};let active=false,job=0,ctrl=null,data=null,known=new Set(),hidden=new Set();
  try{const a=JSON.parse(localStorage.getItem('izumi_news_candidates_hidden_v1')||'[]');if(Array.isArray(a))hidden=new Set(a.filter(x=>typeof x==='string').slice(-500));}catch{}
  function draw(){
   const root=$('news-candidate-list');root.replaceChildren();if(!active||!data)return;
   $('news-candidate-status').textContent=Object.keys(names).map(k=>names[k]+'：'+labels[data.sources[k].state]+(data.sources[k].state==='ok'?' '+data.sources[k].count+'件':'')).join(' ／ ')+(data.checked_at?' ／ 最終実行 '+new Date(data.checked_at).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'}):' ／ 未実行');
   const rows=data.items.filter(x=>!known.has(x.url)&&!hidden.has(x.url));
   if(!rows.length)root.append(el('p','未処理の候補はありません。未有効化・取得失敗は新着なしを意味しません。'));
   for(const x of rows.slice(0,100)){
    const box=el('article');box.className='panel';const uncertain=data.sources[x.source].state!=='ok'||Date.now()-Date.parse(x.last_seen)>12*3600000;
    box.append(el('strong',names[x.source]+' ／ '+(x.baseline?'初回検出・新着未判定':'追加検出・発表日未確認')),el('small','検出 '+new Date(x.first_seen).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})+(uncertain?' ／ 取得状況要確認':'')));
    const a=el('a','公式記事を開く');a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';box.append(el('p',x.url),a);
    const b=el('button','下書き入力へ');b.type='button';b.className='quiet';b.onclick=()=>onPick(x);box.append(b);
    const h=el('button','候補を非表示（端末内）');h.type='button';h.className='quiet';h.onclick=()=>{hidden.add(x.url);try{localStorage.setItem('izumi_news_candidates_hidden_v1',JSON.stringify([...hidden].slice(-500)));}catch{}draw();};box.append(h);root.append(box);
   }if(rows.length>100)root.append(el('p','先頭100件表示。確認済みを非表示にすると次の候補を表示します。'));
  }
  async function load(){if(!active)return;const j=++job;ctrl?.abort();const c=new AbortController();ctrl=c;$('news-candidate-status').textContent='取得中…';const timer=setTimeout(()=>c.abort(),10000);
   try{const r=await fetch('https://raw.githubusercontent.com/gameover0323-ux/-/main/data/news-candidates.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:c.signal});if(!r.ok)throw Error('fetch');const raw=await r.text();if(raw.length>350000)throw Error('size');const x=JSON.parse(raw);if(!validate(x))throw Error('schema');if(active&&j===job){data=x;draw();}}
   catch{if(active&&j===job){data=null;$('news-candidate-list').replaceChildren();$('news-candidate-status').textContent='候補取得失敗。通常の手動登録は利用できます。';}}finally{clearTimeout(timer);}
  }
  $('news-candidate-refresh').onclick=()=>void load();$('news-candidate-reset').onclick=()=>{hidden.clear();try{localStorage.removeItem('izumi_news_candidates_hidden_v1');}catch{}draw();};
  return {show(){if(active)return;active=true;void load();},hide(){active=false;job++;ctrl?.abort();data=null;known.clear();$('news-candidate-list').replaceChildren();},registered(rows){for(const x of rows)known.add(x.source_url);draw();},saved(url){known.add(url);draw();}};
 }return {validate,validURL,mount};
})();
