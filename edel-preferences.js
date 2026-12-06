'use strict';
/* Explicit opt-in, allowlisted preference values only. */
window.edelPreferences=(function preferenceFactory(base){
 const KEY='izumi_edel_preferences_v1',DAY=86400000;
 // Stable, allowlisted answer IDs only, no arbitrary text, no inferred attributes.
 const fields={
 beef_focus:['牛丼で好きな部分',{rice:['ご飯','前に牛丼ではご飯が好きだと教えてくれたね。ふふっ、たれの染みたお米もいいものだ。'],meat:['牛肉','前に牛丼では牛肉が好きだと教えてくれたね。ふふっ、あの味わいも魅力的だ。'],onion:['玉ねぎ','前に牛丼では玉ねぎが好きだと教えてくれたね。ふふっ、あの甘みはいいものだよ。'],sauce:['たれ','前に牛丼ではたれに注目すると教えてくれたね。ふふっ、具材とご飯を結びつける味わいだ。'],all:['全体の調和','前に牛丼は全体の組み合わせが好きだと教えてくれたね。ふふっ、ひとつの丼に様々な味が詰まっているものね。'],ginger:['紅しょうが','前に牛丼では紅しょうがに惹かれると教えてくれたね。ふふっ、酸味と甘辛いたれの調和も面白いね。'],ichimi:['一味','前に牛丼では一味を楽しむと教えてくれたね。ふふっ、辛さで味わいが変わるのも興味深いね。'],shichimi:['七味','前に牛丼では七味を楽しむと教えてくれたね。ふふっ、香りも大切だものね。'],spicy:['辛さ','前に牛丼では辛さに惹かれると教えてくれたね。ふふっ、好みの味でいただくのも楽しいね。']}],
 beef_rice:['牛丼のご飯の魅力',{sauce:['たれの染みた味','前にたれの染みたご飯に惹かれると教えてくれたね。ふふっ、私もその楽しみ方はいいと思うよ。'],grain:['お米そのもの','前に牛丼のお米そのものに注目すると教えてくれたね。ふふっ、細かなところまで味わっているんだね。'],balance:['具材との調和','前にご飯と具材の調和が好きだと教えてくれたね。ふふっ、組み合わせも大切だものね。']}],
 italian_style:['イタリアンで好きな料理',{pasta:['パスタ','前にイタリアンではパスタを楽しむと教えてくれたね。ふふっ、ソースとの組み合わせも面白いよね。'],pizza:['ピザ','前にピザを楽しむと教えてくれたね。ふふっ、生地と具材の調和もいいものだ。'],rice:['ドリア・リゾット','前にイタリアンではご飯ものを楽しむと教えてくれたね。ふふっ、ソースとの相性も大切だ。'],side:['前菜・肉料理','前にイタリアンでは前菜や肉料理を楽しむと教えてくれたね。ふふっ、組み合わせも楽しみだね。'],sweet:['デザート','前にイタリアンではデザートを楽しむと教えてくれたね。ふふっ、食後の楽しみも大切だものね。']}],
 italian_pasta:['パスタの味付け',{tomato:['トマト系','前にトマト系のパスタに惹かれると教えてくれたね。ふふっ、トマトの旨味もいいものだ。'],cream:['クリーム系','前にクリーム系のパスタが好みだと教えてくれたね。ふふっ、まろやかな味わいもいいね。'],oil:['オイル系','前にオイル系のパスタに惹かれると教えてくれたね。ふふっ、香りも楽しめるね。'],meat:['ミートソース系','前にミートソース系のパスタが好みだと教えてくれたね。ふふっ、麺との相性も大切だ。']}],
 onion:['玉ねぎの好み',{yes:['好き','前に玉ねぎが好きだと教えてくれたね。ふふっ、あの甘みを楽しめるのはいいものだ。'],no:['好きではない','前に玉ねぎは好きではないと教えてくれたね。ふふっ、味の好みも人それぞれだ。']}],
 walk:['散歩の好み',{yes:['好き','前に散歩が好きだと教えてくれたね。ふふっ、何気ない道にも発見があるものだ。'],no:['好きではない','前に散歩は好きではないと教えてくれたね。ふふっ、君には君の楽しみ方があるものね。']}],
 exercise:['運動の好み',{yes:['好き','前に身体を動かすのが好きだと教えてくれたね。ふふっ、楽しめる運動があるのはいいね。'],no:['好きではない','前に身体を動かすのは好きではないと教えてくれたね。ふふっ、過ごし方は人それぞれだね。']}],
 cook:['料理の習慣',{yes:['料理をする','前に料理をすることがあると教えてくれたね。ふふっ、献立を考えるのも面白いものだ。'],no:['料理はしない','前に料理はしないと教えてくれたね。ふふっ、食べる楽しみ方もいろいろあるものだ。']}],
 menu:['丼ものと定食',{bowl:['丼もの','前に丼ものを選ぶと答えてくれたね。ふふっ、一杯に楽しみが詰まっているからね。'],set:['定食','前に定食を選ぶと答えてくれたね。ふふっ、組み合わせも楽しみのひとつだ。'],either:['どちらでも','前に丼ものも定食も選ぶと答えてくれたね。ふふっ、その時の気分も大切だ。']}],
 ramen_rich:['ラーメンのスープ',{light:['あっさり','前にあっさりしたスープが好みだと教えてくれたね。ふふっ、だしの風味も楽しめそうだ。'],rich:['濃厚','前に濃厚なスープが好みだと教えてくれたね。ふふっ、しっかりした味わいにも魅力があるね。'],both:['どちらも','前にラーメンのスープはどちらも好みだと教えてくれたね。ふふっ、気分に合わせるのもいいね。']}],
 curry_heat:['カレーの辛さ',{yes:['辛いものが好き','前に辛いカレーが好みだと教えてくれたね。ふふっ、辛さと香りの調和も面白いね。'],no:['辛いものは好まない','前に辛いカレーは好みではないと教えてくれたね。ふふっ、辛さだけが魅力ではないからね。'],depends:['料理による','前にカレーの辛さはものによると答えてくれたね。ふふっ、味とのバランスも大切だ。']}],
 tofu_condiment:['豆腐の味付け',{soy:['醤油','前に豆腐には醤油が好みだと教えてくれたね。ふふっ、シンプルな組み合わせもいいものだ。'],ponzu:['ポン酢','前に豆腐にはポン酢が好みだと教えてくれたね。ふふっ、さっぱりした味わいもいいね。'],herbs:['薬味','前に豆腐には薬味が好みだと教えてくれたね。ふふっ、香りや食感も楽しめそうだ。'],plain:['そのまま','前に豆腐はそのままが好みだと教えてくれたね。ふふっ、素材の味を楽しむのもいいものだ。']}],
 music_detail:['音楽で惹かれる部分',{melody:['メロディー','前に曲ではメロディーに惹かれると教えてくれたね。ふふっ、旋律には心を惹きつける力があるものね。'],rhythm:['リズム','前に曲ではリズムに惹かれると教えてくれたね。ふふっ、身体を動かしたくなることもあるね。'],lyrics:['歌詞','前に曲では歌詞に惹かれると教えてくれたね。ふふっ、言葉の響きも大切だ。'],all:['曲全体','前に曲全体を楽しむと教えてくれたね。ふふっ、様々な要素が重なるのも面白いものだ。']}],
 walk_detail:['散歩で好きな景色',{town:['街並み','前に散歩では街並みを楽しみたいと教えてくれたね。ふふっ、建物や人の行き交う様子にも発見があるね。'],nature:['自然','前に散歩では自然の景色を楽しみたいと教えてくれたね。ふふっ、季節によって表情が変わるものね。'],water:['水辺','前に散歩では水辺を楽しみたいと教えてくれたね。ふふっ、水面を眺める時間も良さそうだ。']}]
 };
 const valid=(k,v)=>Object.hasOwn(fields,k)&&Object.hasOwn(fields[k][1],v);
 const fresh=()=>({enabled:false,entries:{},lastRecall:0});
 function create(store,clock=Date.now){
  let s=fresh(),error='';
  try{const raw=store.getItem(KEY);if(raw){const x=JSON.parse(raw),now=clock();if(x?.schema!==1||typeof x.enabled!=='boolean'||!x.entries||typeof x.entries!=='object'||Array.isArray(x.entries))throw Error('invalid');s.enabled=x.enabled;s.lastRecall=Number.isFinite(x.lastRecall)&&x.lastRecall<=now&&x.lastRecall>=0?x.lastRecall:0;if(s.enabled)for(const [k,v] of Object.entries(x.entries)){if(v&&valid(k,v.value)&&Number.isFinite(v.at)&&v.at>=0&&v.at<=now&&Number.isFinite(v.recalled)&&v.recalled>=0&&v.recalled<=now)s.entries[k]={value:v.value,at:v.at,recalled:v.recalled};}}}catch{s=fresh();error='好みの保存領域を読み込めません。現在は記憶OFFです。';}
  function commit(next){try{store.setItem(KEY,JSON.stringify({schema:1,...next}));s=next;error='';return true;}catch{error='好みの設定を保存できません。端末の保存領域を確認してください。';return false;}}
  function enabled(v){if(v)return commit({...s,enabled:true});const ok=commit(fresh());if(!ok)s=fresh();return ok;}
  function remove(k){if(!Object.hasOwn(s.entries,k))return true;const entries={...s.entries};delete entries[k];if(k==='beef_focus')delete entries.beef_rice;return commit({...s,entries});}
  function observe(q,value){
   if(!s.enabled||!q)return false;
   let k=q.id,v=value;
   if(q.id==='food_opinion'&&q.type==='text'){k='beef_focus';v=base.beefFocus(value);}
   else if(q.id==='beef_focus'&&q.followup&&q.type==='choice')v=value;
   else if(q.type==='text'||!q.options?.some(x=>x[0]===value))return false;
   if(!valid(k,v))return false;
   const old=s.entries[k];if(old?.value===v)return true;
   const entries={...s.entries,[k]:{value:v,at:clock(),recalled:0}};
   if(k==='beef_focus'&&v!=='rice')delete entries.beef_rice;
   return commit({...s,entries});
  }
  function choose(c,kind,level,now,r=Math.random,policy){
   const t=+now;if(!s.enabled||c.night||c.sleeping||kind!=='talk'||level<1||t-s.lastRecall<DAY||r()>=.12)return null;
   const pool=Object.entries(s.entries).filter(([k,v])=>t-v.at>=DAY&&t-v.recalled>=7*DAY&&valid(k,v.value));
   const lines=pool.map(([k,v])=>({text:fields[k][1][v.value][1],rule:'preference:'+k+':'+v.value,fragments:['preference:'+k+':'+v.value],mode:'talk',tag:'preference',engine:'em14.1',topic:'思い出',emotion:'warm',privateLine:true,replyLine:true,thought:false,preferenceKey:k})).filter(l=>!policy?.ban(l));
   return lines.length?lines[Math.floor(r()*lines.length)]:null;
  }
  function mark(line){const k=line?.preferenceKey,v=s.entries[k];if(!s.enabled||!v)return false;const t=clock();return commit({...s,lastRecall:t,entries:{...s.entries,[k]:{...v,recalled:t}}});}
  function list(){return Object.entries(s.entries).map(([k,v])=>({key:k,label:fields[k][0],value:fields[k][1][v.value][0]}));}
  return {enabled,remove,observe,choose,mark,list,isEnabled:()=>s.enabled,status:()=>error};
 }return {create,KEY,fieldCount:Object.keys(fields).length};
})(window.edelDialogue);
