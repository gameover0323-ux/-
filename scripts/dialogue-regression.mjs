import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const w={};const context=vm.createContext({window:w});
for(const path of ['edel-food.js','edel-dialogue.js','edel-conversation.js','edel-preferences.js','extra-meals.js'])vm.runInContext(readFileSync(new URL('../'+path,import.meta.url),'utf8'),context,{filename:path});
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
 A(!mem.isEnabled()&&!mem.observe(beef,'紅しょうが'),'default off');A(mem.enabled(true)&&mem.observe(beef,'紅ショウガを大量に乗せる'),'learn');A(mem.list()[0].value==='紅しょうが','canonical');A(!map.get(p.KEY).includes('大量'),'no raw');A(!mem.observe(beef,'七味かも'),'uncertain');A(mem.observe(c.question('italian_pasta'),'oil'),'pasta memory');A(mem.observe(meal,'納豆'),'canonical recommendation only');A(mem.list().some(x=>x.key.startsWith('recipe_dish_')&&x.value==='納豆'),'recipe reference');now+=86400001;const recalled=mem.choose({night:false,sleeping:false},'talk',1,now,()=>0);A(recalled?.privateLine&&recalled.replyLine,'recall');A(mem.mark(recalled)&&!mem.choose({night:false,sleeping:false},'talk',1,now,()=>0),'cooldown');A(p.create(store,()=>now).list().length===3,'reload');A(mem.observe(beef,'ごはん')&&mem.list().some(x=>x.value==='ご飯'),'update');A(mem.enabled(false)&&!p.create(store,()=>now).list().length,'off');
 return {aliasTests,rootTests,nodeTests,semanticTests,roots:d.catalog().length,nodes:c.nodes.length,food:f.count,aliases:f.aliasCount,fields:p.fieldCount};
})(w);
console.log(JSON.stringify(result,null,2));

console.log('Broad meal category tests:',(function categoryRegression(w){
 const A=(v,m)=>{if(!v)throw Error(m)},d=w.edelDialogue,c=w.edelConversation;
 const q=c.question('meal_plan'),root=d.question('どんなものが食べたいのかな？',{mode:'talk'}),past=d.question('今日は何を食べたのかな？',{mode:'talk'});
 let count=0;
 for(const [s,id,next] of [['野菜','vegetables','meal_category_vegetables'],['野菜が食べたい','vegetables','meal_category_vegetables'],['肉','meat','meal_category_meat'],['お肉かな','meat','meal_category_meat'],['魚','fish','meal_category_fish'],['魚介類','fish','meal_category_fish'],['カップ麺','instant','meal_category_instant'],['カップラーメン','instant','meal_category_instant'],['麺類','noodles','meal_category_noodles'],['和食','japanese',null],['中華','chinese',null],['洋食','western',null],['イタリアン','italian','meal_category_italian'],['温かいもの','warm',null],['軽め','light',null],['まだ決めてない','undecided',null],['なんでもいい','undecided',null]]){
  A(d.mealCategory(s)===id,'category '+s);
  for(const question of [q,root]){const l=c.advance(question,s,0);A(l?.privateLine&&l.replyLine&&(l.followupId||null)===next,'route '+s);A(!/十分に理解|もっと上手に理解/.test(l.text),'reply '+s);count++;}
 }
 for(const s of ['肉体','魚座','肉まん','牛肉','野菜の写真','肉は嫌い','魚じゃなくて肉','野菜を食べたくない','明日は肉','カップ麺？','不明XYZ']){A(!d.mealCategory(s),'false category '+s);count++;}
 for(const s of ['野菜','肉','魚','カップ麺']){const l=c.advance(past,s);A(l.followupId==='meal_clarify'&&l.text.includes('どんな料理だった'),'past context '+s);count++;}
 A(c.advance(q,'肉',1).followupId==='meal_category_meat','second response route');A(!c.advance(q,'肉',2).followupId,'depth cap');A(c.advance(c.question('meal_category_meat'),'beef',2).text.includes('牛肉'),'third response');A(!c.advance(q,'野菜',0,{ban:l=>l.rule==='followup:meal_category_vegetables'}).followupId,'moderation');A(!c.advance(q,'肉は嫌い',0).followupId,'negation');
 return count+5;
})(w));

console.log('Home cooking recommendation tests:',(function(w){
 const A=(v,m)=>{if(!v)throw Error(m)},p=w.edelPreferences,d=w.edelDialogue,c=w.edelConversation,e=w.extraMeals;
 const map=new Map();w.localStorage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
 const m=p.create(w.localStorage),q=d.question('どんなものが食べたいのかな？',{mode:'talk'});
 A(e.proposalWeights().every(x=>x.weight===1),'uniform initially');
 A(!m.observe(q,'カレー'),'opt-in only');m.enabled(true);
 A(m.observe(q,'カレーが食べたい'),'wish recognized');
 const weights=()=>new Map(e.proposalWeights().map(r=>[r.item.id,r.weight]));
 let a=weights();A(a.get('curry')===4.5&&a.get('katsu_curry')===3&&a.get('cake')===1,'related curry');
 A(!m.observe(q,'牛丼は嫌い')&&!m.observe(q,'牛丼の写真'),'no false positives');
 A(m.observe(q,'ミラノ風ドリア'),'dictionary alias');a=weights();A(a.get('doria')===3,'specific related dish');
 A(m.observe(c.question('italian_pasta'),'cream'),'choice');a=weights();A(a.get('carbonara')===3,'cream choice');
 A([...a.values()].every(n=>n>=1),'no exclusion');A(!e.proposalWeights('curry').some(x=>x.item.id==='curry'),'no immediate repeat');
 const seen=new Set();for(let i=0;i<20000;i++)seen.add(e.proposal(()=>((i+.5)/20000)).id);
 A(seen.size===a.size,'all dishes selectable');
 const foodEntry=m.list().find(x=>x.value==='カレー');A(m.remove(foodEntry.key),'individual forget');
 A(weights().get('curry')===1.5,'remaining weak rice overlap only');
 m.enabled(false);A(e.proposalWeights().every(x=>x.weight===1),'off restores uniform');
 return {candidateCount:a.size,allReachable:seen.size};
})(w));

console.log('Day reply regression:',(function(w){
 const d=w.edelDialogue,c=w.edelConversation,q=d.question('今日はどんな一日だったかな？',{mode:'talk'});
 const A=(v,m)=>{if(!v)throw Error(m)};
 const cases=[['仕事','work','day_work'],['仕事だった','work','day_work'],['今日は仕事でした','work','day_work'],['仕事中','work','day_work'],['バイト','work','day_work'],['残業','work','day_work'],['仕事で疲れた','work_tired','day_rest'],['仕事が楽しかった','work_good','day_good'],['疲れた','tired','day_rest'],['学校','school',null],['勉強','study',null],['休み','rest',null],['仕事は休み','rest','day_rest'],['買い物','outing',null],['ゲーム','hobby',null],['掃除','chores',null],['筋トレ','exercise',null],['普通','normal',null]];
 for(const [s,k,next] of cases){const l=c.advance(q,s);A(d.dayContext(s)?.kind===k,'kind '+s);A(l?.rule==='reply:day:'+k&&l.privateLine,'rule '+s);A((l.followupId||null)===next,'route '+s);}
 for(const s of ['仕事じゃない','仕事をしてない','昨日は仕事','明日は仕事','仕事？','友達が仕事','仕事の写真','秘密','不明XYZ','仕事で疲れてない'])A(!d.dayContext(s)&&!c.advance(q,s).followupId,'false positive '+s);
 const follow=c.question('day_work');A(c.advance(follow,'ongoing',1).text.includes('仕事の合間'),'ongoing');A(c.advance(follow,'busy',1).followupId==='day_rest','work followup');A(!c.advance(follow,'busy',2).followupId,'depth cap');
 A(!c.advance(q,'仕事',0,{ban:l=>l.rule==='followup:day_work'}).followupId,'moderation');
 return cases.length+14;
})(w));
