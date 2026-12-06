'use strict';
/* Only reviewed scenes are accepted. No user text or external transmission. */
window.cerasBanter=(function factory(rows){
 const clean=[];const ids=new Set();
 for(const x of Array.isArray(rows)?rows:[]){
  if(!x||x.approved!==true||typeof x.id!=='string'||!/^CB-\d{2,4}$/.test(x.id)||ids.has(x.id)||!Array.isArray(x.lines)||x.lines.length<4||x.lines.length>8)continue;
  if(!x.lines.every((l,i)=>Array.isArray(l)&&l.length===2&&['泉','セラス'].includes(l[0])&&typeof l[1]==='string'&&l[1].trim().length>0&&Array.from(l[1]).length<=120&&(i===0||l[0]!==x.lines[i-1][0])))continue;
  ids.add(x.id);clean.push({id:x.id,lines:x.lines.map(l=>l.slice())});
 }
 const DURATION=600000;
 function create({now=Date.now,random=Math.random}={}){
  let queue=[],current=null,last=null,end=0,offset=0,done=true;
  function refill(){queue=clean.slice();for(let i=queue.length-1;i>0;i--){const j=Math.min(i,Math.floor(Math.max(0,random())*(i+1)));[queue[i],queue[j]]=[queue[j],queue[i]];}if(queue.length>1&&queue[0].id===last)[queue[0],queue[1]]=[queue[1],queue[0]];}
  function start(){if(clean.length<12)return false;queue=[];current=null;last=null;end=now()+DURATION;offset=0;done=false;return true;}
  function next(){if(done||now()>=end){done=true;return null;}if(!current||offset>=current.lines.length){if(!queue.length)refill();current=queue.shift();last=current.id;offset=0;}const l=current.lines[offset++];return {id:current.id,speaker:l[0],text:l[1],delay:Math.min(12000,Math.max(5500,2000+Array.from(l[1]).length*130))+(offset===current.lines.length?3000:0)};}
  function stop(){done=true;}
  return {start,next,stop,remaining:()=>done?0:Math.max(0,end-now()),active:()=>!done&&now()<end};
 }
 return {ready:clean.length>=12,count:clean.length,create};
})(window.cerasApprovedBanter);
