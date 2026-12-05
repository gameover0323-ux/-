import {readFile,writeFile} from 'node:fs/promises';
import {core} from './news-collector-core.mjs';
const {sources,extract,allowed,merge}=core, path='data/news-candidates.json', now=Date.now();
const year=Number(new Intl.DateTimeFormat('en',{timeZone:'Asia/Tokyo',year:'numeric'}).format(now));
async function get(url,limit){
 const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000),headers:{'User-Agent':'EdelOrderNewsLinkMonitor/1.0 (+https://github.com/gameover0323-ux/-)','Accept':'text/html,text/plain;q=0.9'}});
 if(!r.ok)throw Error('HTTP '+r.status);
 if(!/^text\/(html|plain)(?:;|$)/i.test(r.headers.get('content-type')||''))throw Error('Unexpected type');
 const reader=r.body.getReader(),chunks=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit)throw Error('Size limit');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}
 return new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks));
}
const old=JSON.parse(await readFile(path,'utf8')),results={};
for(const s of sources){
 if(process.env[s.flag]!=='approved'){results[s.id]={state:'disabled',urls:[]};continue;}
 try{const url=s.url(year),u=new URL(url),robots=await get(u.origin+'/robots.txt',200000);
 if(!allowed(robots,u.pathname+u.search)){results[s.id]={state:'robots_blocked',urls:[]};continue;}
 const urls=extract(await get(url,2000000),s);
 results[s.id]={state:urls.length?'ok':'parse_failed',urls};}
 catch(e){results[s.id]={state:'failed',urls:[]};console.warn(s.id+': '+String(e.message).slice(0,100));}
}
const next=merge(old,results,now);await writeFile(path,JSON.stringify(next,null,2)+'\n');
console.log(JSON.stringify(Object.fromEntries(Object.entries(next.sources).map(([k,v])=>[k,{state:v.state,count:v.count}]))));
