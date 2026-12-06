import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const w={};const context=vm.createContext({window:w});
for(const path of ['edel-food.js','edel-dialogue.js','edel-conversation.js','edel-preferences.js'])vm.runInContext(readFileSync(new URL('../'+path,import.meta.url),'utf8'),context,{filename:path});
const result=(function verify(w){
 const A=(v,m)=>{if(!v)throw Error(m)},f=w.edelFood,d=w.edelDialogue,c=w.edelConversation,p=w.edelPreferences,root=t=>d.question(t,{mode:'talk'});
 let aliasTests=0,rootTests=0,nodeTests=0,semanticTests=0;
 for(const e of f.entries)for(const s of [e.name,...e.aliases]){A(f.match(s).join()===e.id,'alias '+s);A(!!f.reply(e.id),'reply '+e.id);aliasTests++;}
 function line(q,v,depth=0){const l=c.advance(q,v,depth);A(l?.privateLine&&l.replyLine&&!l.text.includes('XYZ'),'private reply '+q.id);if(l.followupId)A(c.question(l.followupId)&&depth<2,'valid next '+q.id);return l;}
 for(const row of d.catalog()){const q=root(row.text);A(q?.id===row.id,'root '+row.text);for(const val of q.type==='text'?['秘密','不明XYZ','牛丼','ごはん','疲れた','昨日は豆腐','牛丼は食べてない','何ですか？']:q.options.map(o=>o[0])){line(q,val);rootTests++;}}
 for(const id of c.nodes){const q=c.question(id);for(const v of q.type==='text'?['牛丼','秘密','不明XYZ','昨日は豆腐','何ですか？']:q.options.map(o=>o[0]))for(let depth=1;depth<=2;depth++){line(q,v,depth);nodeTests++;}}
 const beef=root('君は牛丼のどの部分を一番楽しんでいるんだい？'),meal=root('今日は何を食べたのかな？'),italian=root('君はどんなイタリアンが好きなんだい？');
 for(const [s,id,next] of [['ごはん','rice','beef_rice'],['味しみご飯','rice','beef_rice'],['紅しょうが','ginger','beef_ginger'],['紅生姜派','ginger','beef_ginger'],['紅ショウガを大量に乗せる','ginger','beef_ginger'],['一味をしこたまかける','ichimi','beef_spice'],['七味唐辛子','shichimi','beef_spice'],['辛党','spicy','beef_spice']]){A(d.beefFocus(s)===id,'focus '+s);A(line(beef,s).followupId===next,'route '+s);semanticTests++;}
 for(const s of ['紅しょうがは嫌い','一味じゃない','七味かも','紅しょうが？','ご飯と牛肉']){A(!d.beefFocus(s)&&!line(beef,s).followupId,'ambiguous '+s);semanticTests++;}
 for(const [q,s,next,match] of [[italian,'ペペロンチーノ','italian_pasta','ペペロンチーノ'],[italian,'ミラノ風ドリア','italian_style','ミラノ風ドリア'],[italian,'アロスティチーニ','italian_style','アロスティチーニ'],[italian,'豆腐',null,null],[meal,'醤油ラーメン','ramen_rich','醤油ラーメン'],[meal,'牛丼','beef_topping','牛丼'],[meal,'豆腐','tofu_style','豆腐'],[meal,'すき焼き','meal_detail','すき焼き'],[meal,'納豆','meal_detail','納豆'],[meal,'昨日は豆腐',null,null],[meal,'牛丼は食べてない',null,null]]){const l=line(q,s);A((l.followupId||null)===next,'meal route '+s);if(match)A(l.text.includes(match),'meal reply '+s);semanticTests++;}
 for(const [t,s] of [['君はどんな曲を聴くのが好きなんだい？','ロック'],['君は一曲の中で、どんな音に惹かれるんだい？','ベース'],['君はどんな物語に惹かれるんだい？','ミステリー'],['君はどんな運動が好きかな？','筋トレ'],['君はどんなハンバーガーが好みなんだい？','チーズバーガー'],['君ならどんなバランスが好みかな？','甘辛'],['君はどう思う？','そう思う']]){A(!line(root(t),s).text.includes('十分に理解'),'context '+s);semanticTests++;}
 A(!line(root('君はどんな曲を聴くのが好きなんだい？'),'不明XYZ').followupId,'unknown music no invented follow-up');
 A(!c.advance(beef,'紅しょうが',0,{ban:l=>l.rule==='followup:beef_ginger'}).followupId,'moderated prompt');
 A(c.advance(beef,'紅しょうが',0,{ban:()=>true})===null,'all blocked');
 let now=Date.UTC(2026,11,6),map=new Map();const store={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)},mem=p.create(store,()=>now);
 A(!mem.isEnabled()&&!mem.observe(beef,'紅しょうが'),'default off');A(mem.enabled(true)&&mem.observe(beef,'紅ショウガを大量に乗せる'),'learn');A(mem.list()[0].value==='紅しょうが','canonical');A(!map.get(p.KEY).includes('大量'),'no raw');A(!mem.observe(beef,'七味かも'),'uncertain');A(mem.observe(c.question('italian_pasta'),'oil'),'pasta memory');A(!mem.observe(meal,'納豆'),'meal not preference');now+=86400001;const recalled=mem.choose({night:false,sleeping:false},'talk',1,now,()=>0);A(recalled?.privateLine&&recalled.replyLine,'recall');A(mem.mark(recalled)&&!mem.choose({night:false,sleeping:false},'talk',1,now,()=>0),'cooldown');A(p.create(store,()=>now).list().length===2,'reload');A(mem.observe(beef,'ごはん')&&mem.list().some(x=>x.value==='ご飯'),'update');A(mem.enabled(false)&&!p.create(store,()=>now).list().length,'off');
 return {aliasTests,rootTests,nodeTests,semanticTests,roots:d.catalog().length,nodes:c.nodes.length,food:f.count,aliases:f.aliasCount,fields:p.fieldCount};
})(w);
console.log(JSON.stringify(result,null,2));
