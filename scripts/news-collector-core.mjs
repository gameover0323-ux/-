export const core=(function coreFactory(){
 const sources=[{id:'hasunosora',host:'www.lovelive-anime.jp',flag:'EDEL_ALLOW_HASUNOSORA',url:y=>'https://www.lovelive-anime.jp/hasunosora/news/'},{id:'yoshinoya',host:'www.yoshinoya.com',flag:'EDEL_ALLOW_YOSHINOYA',url:y=>'https://www.yoshinoya.com/news/'+y+'/press-release/'}];
 function canonical(raw,s){
  if(typeof raw!=='string'||raw.length>1000)return null;
  let x=raw.trim().replace(/&amp;|&#38;|&#x26;/gi,'&').split('#')[0];
  if(/[\x00-\x20\\]/.test(x))return null;
  const origin='https://'+s.host;
  if(x.startsWith(origin+'/'))x=x.slice(origin.length);
  else if(x.startsWith('//'+s.host+'/'))x=x.slice(s.host.length+2);
  else if(s.id==='hasunosora'&&x.startsWith('detail.php?'))x='/hasunosora/news/'+x;
  else if(s.id==='hasunosora'&&x.startsWith('./detail.php?'))x='/hasunosora/news/'+x.slice(2);
  else if(!x.startsWith('/')||x.startsWith('//'))return null;
  if(s.id==='hasunosora'){
   const m=x.match(/^\/hasunosora\/news\/detail\.php\?p=(01_\d+)(?:&[A-Za-z0-9_=-]+)*$/);if(m)return origin+'/hasunosora/news/detail.php?p='+m[1];
   if(/^\/news\/01_\d+\.html(?:\?[^#]*)?$/.test(x))return origin+x.split('?')[0];
  }else if(/^\/wp-content\/uploads\/\d{4}\/\d{2}\/(?:\d+\/)?[A-Za-z0-9_-]+\.pdf(?:\?[^#]*)?$/i.test(x)||/^\/news\/\d{4}\/(?:press-release\/)?[A-Za-z0-9_-]+\.html(?:\?[^#]*)?$/.test(x))return origin+x.split('?')[0];
  return null;
 }
 function extract(html,s){
  if(typeof html!=='string'||html.length>2000000)throw Error('Page size');
  const cleaned=html.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|template|textarea)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'');
  const out=new Set();for(const m of cleaned.matchAll(/<a\b[^>]*?\s+href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))[^>]*>/gi)){const url=canonical(m[1]??m[2]??m[3],s);if(url)out.add(url);if(out.size>=100)break;}return [...out];
 }
 function allowed(robots,path){
  if(typeof robots!=='string'||robots.length>200000||/<html\b/i.test(robots))return false;
  let group=null,started=false;const groups=[];
  for(const raw of robots.split(/\r?\n/)){const line=raw.replace(/#.*$/,'').trim(),i=line.indexOf(':');if(i<0)continue;const k=line.slice(0,i).trim().toLowerCase(),v=line.slice(i+1).trim();
   if(k==='user-agent'){if(!group||started){group={agents:[],rules:[]};groups.push(group);started=false;}group.agents.push(v.toLowerCase());}
   else if(group&&['disallow','allow','crawl-delay'].includes(k)){started=true;group.rules.push([k,v]);}
  }
  if(!groups.length)return false;
  for(const g of groups.filter(g=>g.agents.some(a=>a==='*'||a&&'edelordernewslinkmonitor'.includes(a))))for(const [k,v] of g.rules){
   if(k==='crawl-delay'&&(!Number.isFinite(Number(v))||Number(v)>3600))return false;
   if(k==='disallow'&&v){const end=v.endsWith('$'),pat=(end?v.slice(0,-1):v).split('*').map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('.*');if(new RegExp('^'+pat+(end?'$':'')).test(path))return false;}
  }return true;
 }
 function merge(old,results,now){
  const iso=new Date(now).toISOString(),map=new Map(),status={};
  for(const x of old?.items||[]){const s=sources.find(s=>s.id===x.source);if(s&&canonical(x.url,s)===x.url&&Number.isFinite(Date.parse(x.first_seen))&&Date.parse(x.first_seen)<=Date.parse(x.last_seen)&&now-Date.parse(x.last_seen)<60*86400000&&Date.parse(x.last_seen)<=now)map.set(x.url,{source:x.source,url:x.url,first_seen:x.first_seen,last_seen:x.last_seen,baseline:!!x.baseline});}
  for(const s of sources){const r=results[s.id]||{state:'disabled',urls:[]};status[s.id]={state:r.state,count:r.state==='ok'?r.urls.length:0,checked_at:iso};if(r.state==='ok'){const baseline=!old?.sources?.[s.id]?.last_success;status[s.id].last_success=iso;for(const url of r.urls){if(canonical(url,s)!==url)continue;const prev=map.get(url);map.set(url,{source:s.id,url,first_seen:prev?.first_seen||iso,last_seen:iso,baseline:prev?.baseline??baseline});}}else if(old?.sources?.[s.id]?.last_success)status[s.id].last_success=old.sources[s.id].last_success;}
  return {schema:1,checked_at:iso,sources:status,items:[...map.values()].sort((a,b)=>b.first_seen.localeCompare(a.first_seen)||b.last_seen.localeCompare(a.last_seen)||a.url.localeCompare(b.url)).slice(0,240)};
 }
 return {sources,canonical,extract,allowed,merge};
})();
