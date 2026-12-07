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
 // Recommendation-only answer IDs; never store raw input. The same opt-in and removal UI applies.
 const dishFields=['recipe_dish_1','recipe_dish_2','recipe_dish_3'];
 const dishOptions=Object.fromEntries((window.edelFood?.entries||[]).map(x=>[x.id,[x.name,'']]));
 const categoryLabels={vegetables:'野菜',meat:'肉料理',fish:'魚料理',instant:'即席麺',noodles:'麺類',rice:'ご飯もの',japanese:'和食',western:'洋食',chinese:'中華',italian:'イタリアン',light:'軽め',hearty:'しっかりした料理',sweet:'甘味',spicy:'辛い料理',warm:'温かい料理',cold:'冷たい料理',convenience:'手軽な料理',fruit:'果物'};
 for(const k of dishFields)fields[k]=['自炊提案の参考料理',dishOptions];
 fields.recipe_category=['自炊提案の参考分類',Object.fromEntries(Object.entries(categoryLabels).map(([k,v])=>[k,[v,'']]))];
 const extraChoices={
  beef:{onion:'玉ねぎ',beef:'牛肉',both:'どちらも'},
  ramen_flavor:{soy:'醤油',miso:'味噌',salt:'塩',pork:'豚骨',other:'その他'},
  curry_style:{rice:'ご飯',bread:'ナン・パン',other:'その他'},
  burger_style:{meat:'肉',sauce:'ソース',bread:'バンズ',all:'組み合わせ'},
  tofu_style:{cold:'冷奴',hot:'湯豆腐',mapo:'麻婆豆腐',plain:'そのまま',other:'その他'},
  meal_category_vegetables:{raw:'サラダ・生野菜',cooked:'炒め・焼き野菜',soup:'煮物・汁物'},
  meal_category_meat:{beef:'牛肉',pork:'豚肉',chicken:'鶏肉'},
  meal_category_fish:{grilled:'焼き魚',raw:'刺身',simmered:'煮魚'},
  meal_category_instant:{ramen:'ラーメン',udon:'うどん・そば',yakisoba:'焼きそば'},
  meal_category_noodles:{ramen:'ラーメン',udon:'うどん・そば',pasta:'パスタ'},
  meal_category_rice:{bowl:'丼もの',riceball:'おにぎり',set:'定食'},
  meal_category_italian:{pasta:'パスタ',pizza:'ピザ',rice:'ドリア・リゾット'}
 };
 const choiceKeys=Object.keys(extraChoices);
 for(const [k,options] of Object.entries(extraChoices)){
  const o=Object.fromEntries(Object.entries(options).map(([v,l])=>[v,[l,'']]));
  if(k.startsWith('meal_category_')){o.undecided=['未定',''];o.other=['その他',''];}
  fields[k]=['自炊提案：'+({beef:'牛丼の具材',ramen_flavor:'ラーメンの味',curry_style:'カレーの組み合わせ',burger_style:'ハンバーガー',tofu_style:'豆腐料理'}[k]||categoryLabels[k.slice(14)]||'料理の種類'),o];
 }
 const recipeOnly=k=>dishFields.includes(k)||k==='recipe_category'||choiceKeys.includes(k);
 const foodQuestions=new Set(['meal','meal_desire','meal_preference','meal_plan','meal_clarify','cook_detail','italian','burger_preference']);
 function recipeAnswer(q,raw){
  if(q.type!=='text'||!foodQuestions.has(q.id))return null;
  const t=base.normalize(raw);if(!t||t.length>65||/[？?]|嫌い|苦手|ない|なく|以外|昨日|明日|先週|来週|の写真|の動画|友達|友人|家族|かもしれ|見ただけ|買っただけ|作っただけ/.test(t))return null;
  const category=base.mealCategoryReply(q,t)?base.mealCategory(t):null;
  if(category&&Object.hasOwn(categoryLabels,category))return {category};
  let a=base.analyze(t);
  if(a.kind==='wish'){
   const clean=t.replace(/^(?:今日は|今は|今夜は|今日なら|できれば)\s*/,'').replace(/(?:が|を)?食べたい(?:な|かな|です|気分)?[。！!]*$/,'').trim();
   const exact=(window.edelFood?.entries||[]).find(x=>[x.name,...x.aliases].some(n=>base.normalize(n)===clean));
   a=exact?{kind:'food',foods:[exact.id]}:{kind:'unknown'};
  }
  if(a.kind!=='food'||q.id==='italian'&&!base.italianFood(a)||q.id==='burger_preference'&&!a.foods.includes('burger'))return null;
  const ids=[...new Set(a.foods.filter(id=>Object.hasOwn(dishOptions,id)))].slice(0,3);
  return ids.length?{ids}:null;
 }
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
   const recipe=recipeAnswer(q,value);
   if(recipe){
    const entries={...s.entries},now=clock();
    if(recipe.category)entries.recipe_category={value:recipe.category,at:now,recalled:0};
    else{const ids=[...new Set([...recipe.ids,...dishFields.map(k=>entries[k]?.value).filter(Boolean)])].slice(0,3);
     for(const k of dishFields)delete entries[k];
     ids.forEach((id,i)=>{entries[dishFields[i]]={value:id,at:now,recalled:0};});
     delete entries.recipe_category;
    }
    return commit({...s,entries});
   }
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
   const pool=Object.entries(s.entries).filter(([k,v])=>!recipeOnly(k)&&t-v.at>=DAY&&t-v.recalled>=7*DAY&&valid(k,v.value));
   const lines=pool.map(([k,v])=>({text:fields[k][1][v.value][1],rule:'preference:'+k+':'+v.value,fragments:['preference:'+k+':'+v.value],mode:'talk',tag:'preference',engine:'em14.1',topic:'思い出',emotion:'warm',privateLine:true,replyLine:true,thought:false,preferenceKey:k})).filter(l=>!policy?.ban(l));
   return lines.length?lines[Math.floor(r()*lines.length)]:null;
  }
  function mark(line){const k=line?.preferenceKey,v=s.entries[k];if(!s.enabled||!v)return false;const t=clock();return commit({...s,lastRecall:t,entries:{...s.entries,[k]:{...v,recalled:t}}});}
  function list(){return Object.entries(s.entries).map(([k,v])=>({key:k,label:fields[k][0],value:fields[k][1][v.value][0]}));}
  const recommendations=()=>s.enabled?Object.entries(s.entries).map(([key,v])=>({key,value:v.value})):[];
  return {enabled,remove,observe,choose,mark,list,recommendations,isEnabled:()=>s.enabled,status:()=>error};
 }return {create,KEY,fieldCount:Object.keys(fields).length,recommendations(store){return create(store).recommendations();}};
})(window.edelDialogue);
