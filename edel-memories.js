'use strict';
window.edelMemories=(function memoryFactory(){
 const today=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 function facts(visits,lookup,adopted,now){
  const rows=[],ids=new Set(),counts=new Map(),limit=today(now);
  for(const v of Array.isArray(visits)?visits:[]){
   if(!v||typeof v.id!=='string'||ids.has(v.id)||typeof v.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v.date)||!Number.isFinite(Date.parse(v.date))||new Date(v.date+'T00:00:00Z').toISOString().slice(0,10)!==v.date||v.date>limit||!Array.isArray(v.items))continue;
   const items=v.items.filter(i=>i&&typeof i.menuId==='string'&&Number.isSafeInteger(i.qty)&&i.qty>0&&i.qty<=1000).map(i=>({id:i.menuId,name:lookup(i.menuId),qty:i.qty})).filter(i=>typeof i.name==='string'&&i.name.length>0&&i.name.length<=100);
   if(!items.length)continue;
   ids.add(v.id);rows.push({date:v.date,adopted:adopted(v)===true});
   for(const i of items){const x=counts.get(i.id)||{name:i.name,qty:0};x.qty+=i.qty;counts.set(i.id,x);}
  }
  rows.sort((a,b)=>a.date.localeCompare(b.date));
  const ranked=[...counts.values()].sort((a,b)=>b.qty-a.qty);
  return {count:rows.length,first:rows[0]?.date||null,last:rows[rows.length-1]?.date||null,top:ranked[0]&&ranked[0].qty>(ranked[1]?.qty||0)?ranked[0]:null,distinct:counts.size,adopted:rows.filter(x=>x.adopted).length};
 }
 function lines(f,kind,now){
  if(!f?.count)return [];
  const solo=kind==='solo',out=[],add=(r,text)=>out.push({text,rule:'memory:'+r,fragments:['memory:'+r],engine:'em09.1',topic:'思い出',tag:'memory',mode:kind,emotion:'warm',thought:false,privateLine:true});
  add('visits',solo?`来店記録は${f.count}回になったんだね。ふふっ、ひとつひとつが大切な思い出だ。`:`君の来店記録、${f.count}回になったね。ふふっ、これからも一緒に楽しもうじゃないか。`);
  if(f.top&&f.top.qty>=2)add('top',solo?`${f.top.name}の注文記録が一番多いんだね。ふふっ、興味深いなぁ。`:`記録を見ると、${f.top.name}が一番多いね。君のお気に入りなのかな？`);
  if(f.adopted)add('adopted',solo?`私の提案が採用された記録は${f.adopted}回か。ふふっ、ありがたいことだね。`:`私の提案を採用してくれた記録は${f.adopted}回だね。ふふっ、嬉しいものだよ。`);
  if(f.first!==today(now)&&f.first.slice(5)===today(now).slice(5))add('anniversary',solo?'初めて来店記録を残した日と同じ日付だね。ふふっ、感慨深いな。':'今日は初めて来店記録を残した日と同じ日付だね。ふふっ、これからもよろしく頼むよ。');
  return out;
 }
 function choose(f,c,kind,level,now,history,last,r=Math.random,p){
  if(c.night||c.sleeping||kind==='greeting'||level<2||last&&+now>=last&&+now-last<1200000||r()>=.08)return null;
  const pool=lines(f,kind,now).filter(x=>!history.slice(0,30).some(h=>h.text===x.text)&&!p?.ban(x));return pool.length?pool[Math.floor(r()*pool.length)]:null;
 }
 function rare(c,kind,l,now,h,last,r=Math.random,p){
  if(c.night||c.sleeping||kind==='greeting'||l<8||last&&+now>=last&&+now-last<86400000||r()>=.005)return null;
  const solo=kind==='solo',text=now.getHours()<7?(solo?'早い時間から一日が始まってゆくんだね。ふふっ、今日は何か良いことがありそうだ。':'やぁ。こんなに早く会えるなんて、ふふっ……今日という日が少し特別に思えるね。'):(now.getMonth()===11&&now.getHours()>=18?(solo?'冬の静かな夜か。ふふっ、このひとときも案外、贅沢なものだね。':'冬の夜にこうして過ごす時間も、ふふっ……私にはちょっとした贅沢だよ。'):null);
  if(!text)return null;const x={text,rule:'rare:quiet',fragments:['rare:quiet'],engine:'em09.1',topic:'交流',tag:'rare',mode:kind,emotion:'warm',thought:false};return h.some(a=>a.text===text)||p?.ban(x)?null:x;
 }
 return {facts,lines,choose,rare};
})();
