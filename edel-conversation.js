'use strict';
/* Local bounded conversation graph. No raw text persistence or network. */
window.edelConversation=(function conversationFactory(base){
 const VERSION='em13.2',MAX=3;
 // Option row: value, button label, reply, optional next question.
 const nodes={
  beef_topping:['牛丼には何かトッピングを加えたのかな？',[
   ['plain','そのまま','ふふっ、牛肉と玉ねぎ、それからお米。その調和を楽しむのもいいものだね。','beef_focus'],
   ['egg','卵','卵か。ふふっ、味わいがまろやかになりそうだね。','beef_focus'],
   ['onion','ねぎ・玉ねぎ','おや、ねぎを加えたんだね。食感や香りの違いも面白そうだ。','beef_focus'],
   ['ginger','紅しょうが','ふふっ、紅しょうがの風味が加わるとまた違った味わいになるね。','beef_focus'],
   ['ichimi','一味','一味か。ふふっ、辛さのアクセントも面白いね。','beef_focus'],
   ['shichimi','七味','七味か。香りと辛さが加わるのもいいものだね。','beef_focus'],
   ['other','その他','ふふっ、牛丼にもいろいろな楽しみ方があるね。','beef_focus']]],
  beef_focus:['牛丼の味では、君はどの部分に惹かれるかな？',[
   ['meat','牛肉','ふふっ、牛肉の味わいは欠かせないね。'],
   ['onion','玉ねぎ','玉ねぎか。私もあの甘みには惹かれるよ。'],
   ['rice','ご飯','おや、お米に注目するんだね。たれの染みたご飯も美味しいものだ。','beef_rice'],
   ['all','全部','ふふっ、それぞれが合わさってこその一杯だものね。'],
   ['ginger','紅しょうが','ふふっ、紅しょうがと牛丼の調和もいいものだね。','beef_ginger'],
   ['ichimi','一味','ふふっ、唐辛子の辛さで味が変わるのも興味深いね。','beef_spice'],
   ['shichimi','七味','ふふっ、辛さだけでなく香りも楽しめるね。','beef_spice']]],
  beef_ginger:['紅しょうがは、どんなところが好みかな？',[
   ['acid','酸味','ふふっ、甘辛いたれに酸味が加わると味わいも変わるね。'],
   ['texture','食感','おや、紅しょうがの歯ごたえにも注目するんだね。'],
   ['balance','牛丼との調和','ふふっ、単独ではなく牛丼との組み合わせが魅力なんだね。'],
   ['other','その他','ふふっ、楽しみ方は人それぞれだものね。']]],
  beef_spice:['唐辛子のどんなところが好みかな？',[
   ['heat','辛さ','ふふっ、辛さのアクセントに惹かれるんだね。'],
   ['aroma','香り','おや、香りにも注目しているんだね。'],
   ['balance','牛丼との調和','ふふっ、辛さと甘辛いたれの調和を楽しむのもいいものだね。'],
   ['other','その他','なるほど。ふふっ、好みに合わせて楽しもうじゃないか。']]],
  italian_style:['イタリアンではどんな料理を楽しむことが多いかな？',[
   ['pasta','パスタ','ふふっ、麺とソースの組み合わせを考えるのは楽しいね。','italian_pasta'],
   ['pizza','ピザ','ピザか。ふふっ、具材と生地の組み合わせにも魅力があるね。'],
   ['rice','ドリア・リゾット','おや、ご飯ものか。ソースやチーズとの相性も面白いね。'],
   ['side','前菜・肉料理','ふふっ、いろいろな料理を組み合わせるのもいいものだね。'],
   ['sweet','デザート','ふふっ、食後の甘いものも楽しみのひとつだね。']]],
  italian_pasta:['パスタなら、どんな味付けに惹かれるかな？',[
   ['tomato','トマト系','ふふっ、トマトの酸味と旨味を楽しめるね。'],
   ['cream','クリーム系','ふふっ、まろやかなソースもいいものだね。'],
   ['oil','オイル系','おや、素材の香りが引き立つ味付けもいいね。'],
   ['meat','ミートソース系','ふふっ、お肉の味わいと麺の組み合わせも面白いね。'],
   ['other','その他','ふふっ、パスタにも様々な楽しみ方があるからね。']]],
  beef_rice:['ご飯のどんなところに惹かれるのかな？',[
   ['sauce','たれの染みた味','ふふっ、牛肉や玉ねぎの味が移ったご飯は、また格別だね。'],
   ['grain','お米そのもの','おや、お米そのものに注目するんだね。ふふっ、一粒一粒の味わいも大切だ。'],
   ['balance','具材との調和','ふふっ、ご飯と具材を一緒にいただく瞬間もいいものだね。'],
   ['other','その他','なるほど。ふふっ、ご飯にもいろいろな楽しみ方があるね。']]],
  ramen_flavor:['ラーメンは何味だったのかな？',[
   ['soy','醤油','醤油か。香りやだしとの組み合わせが興味深いね。','ramen_rich'],
   ['miso','味噌','味噌か。ふふっ、コクのある味わいもいいね。','ramen_rich'],
   ['salt','塩','塩か。だしの味をじっくり楽しむのも良さそうだ。','ramen_rich'],
   ['pork','豚骨','豚骨か。スープの風味にも個性がありそうだね。','ramen_rich'],
   ['other','その他','ふふっ、ラーメンにも様々な種類があるものだね。','ramen_rich']]],
  ramen_rich:['スープはあっさりしたものと濃厚なもの、どちらが好みかな？',[
   ['light','あっさり','ふふっ、だしの風味を楽しむのもいいものだね。'],
   ['rich','濃厚','なるほど。しっかりした味わいに惹かれるんだね。'],
   ['both','どちらも','ふふっ、その日の気分に合わせて選ぶのも楽しそうだね。']]],
  curry_heat:['カレーは辛いものが好みかな？',[
   ['yes','はい','おや、辛さを楽しむ方なんだね。','curry_style'],
   ['no','いいえ','ふふっ、辛さだけがカレーの魅力ではないものね。','curry_style'],
   ['depends','ものによる','なるほど。味とのバランスも大切だね。','curry_style']]],
  curry_style:['カレーには何を合わせるのが好きかな？',[
   ['rice','ご飯','ふふっ、お米との相性も大事だね。'],
   ['bread','ナン・パン','おや、そちらも楽しそうな組み合わせだね。'],
   ['other','その他','ふふっ、人それぞれの楽しみ方があるものだ。']]],
  burger_style:['ハンバーガーはどんなところが好みなのかな？',[
   ['meat','お肉','ふふっ、パティの味わいというのは大切だね。'],
   ['sauce','ソース','なるほど。具材とソースの組み合わせも面白いね。'],
   ['bread','バンズ','おや、バンズに注目するとは興味深いね。'],
   ['all','組み合わせ','ふふっ、一口にいろいろな味が重なるのが魅力だね。']]],
  tofu_style:['豆腐はどんなふうにいただいたのかな？',[
   ['cold','冷奴','冷奴か。ふふっ、豆腐そのものの味を楽しめるね。','tofu_condiment'],
   ['hot','湯豆腐','湯豆腐か。温かい豆腐もいいものだね。','tofu_condiment'],
   ['mapo','麻婆豆腐','麻婆豆腐か。ふふっ、味付けの工夫にも興味が湧くね。'],
   ['plain','そのまま','おや、シンプルにいただいたんだね。'],
   ['other','その他','ふふっ、豆腐にもいろいろな楽しみ方があるね。']]],
  tofu_condiment:['豆腐にはどんな味付けが好みかな？',[
   ['soy','醤油','ふふっ、豆腐と醤油の組み合わせもいいね。'],
   ['ponzu','ポン酢','ポン酢か。さっぱりした味わいも楽しめそうだね。'],
   ['herbs','薬味','おや、薬味か。香りや食感にも変化が出るね。'],
   ['plain','そのまま','ふふっ、豆腐そのものの味を楽しむのもいいものだね。'],
   ['other','その他','ふふっ、料理に合わせて考えるのも面白いね。']]],
  ...{"meal_category_vegetables":["野菜なら、どんなふうにいただきたいかな？",[["raw","サラダ・生野菜","ふふっ、みずみずしい野菜もいいものだね。"],["cooked","炒め物・焼き野菜","火を通すと味わいも変わるからね。"],["soup","煮物・汁物","ふふっ、野菜の旨味が溶け込むのもいいね。"],["undecided","まだ決めていない","ふふっ、ゆっくり決めればいいじゃないか。"],["other","その他","ふふっ、君の気分に合うものが見つかるといいね。"]]],"meal_category_meat":["牛肉、豚肉、鶏肉なら、今はどれがいいかな？",[["beef","牛肉","ふふっ、牛肉か。牛丼も候補に入りそうだね。"],["pork","豚肉","豚肉か。味付けにもいろいろな選択肢があるね。"],["chicken","鶏肉","鶏肉か。焼いたり煮たり、楽しみ方も様々だね。"],["undecided","まだ決めていない","ふふっ、ゆっくり決めればいいじゃないか。"],["other","その他","ふふっ、君の気分に合うものが見つかるといいね。"]]],"meal_category_fish":["焼き魚やお刺身、煮魚ならどれが食べたいかな？",[["grilled","焼き魚","ふふっ、香ばしく焼いた魚もいいものだね。"],["raw","刺身","お刺身か。素材の味わいを楽しめそうだね。"],["simmered","煮魚","ふふっ、煮汁と魚の味の調和も楽しみだね。"],["undecided","まだ決めていない","ふふっ、ゆっくり決めればいいじゃないか。"],["other","その他","ふふっ、君の気分に合うものが見つかるといいね。"]]],"meal_category_instant":["どんな種類の麺が食べたい気分かな？",[["ramen","ラーメン","ふふっ、スープの味を選ぶのも楽しいね。"],["udon","うどん・そば","おや、和風のだしもいいものだね。"],["yakisoba","焼きそば","ふふっ、ソースの香りも魅力だね。"],["undecided","まだ決めていない","ふふっ、ゆっくり決めればいいじゃないか。"],["other","その他","ふふっ、君の気分に合うものが見つかるといいね。"]]],"meal_category_noodles":["ラーメン、うどん、パスタならどれが今の気分かな？",[["ramen","ラーメン","ふふっ、スープにもいろいろな個性があるね。"],["udon","うどん・そば","ふふっ、だしと麺の調和もいいものだ。"],["pasta","パスタ","おや、パスタか。ソースを選ぶ楽しみもあるね。"],["undecided","まだ決めていない","ふふっ、ゆっくり決めればいいじゃないか。"],["other","その他","ふふっ、君の気分に合うものが見つかるといいね。"]]],"meal_category_rice":["丼もの、おにぎり、定食ならどれがいいかな？",[["bowl","丼もの","ふふっ、一杯にいろいろな味が詰まっているね。"],["riceball","おにぎり","具を選ぶのも楽しみのひとつだね。"],["set","定食","ふふっ、いくつかの料理を組み合わせるのもいいね。"],["undecided","まだ決めていない","ふふっ、ゆっくり決めればいいじゃないか。"],["other","その他","ふふっ、君の気分に合うものが見つかるといいね。"]]],"meal_category_italian":["パスタやピザ、ご飯ものなら何がいいかな？",[["pasta","パスタ","ふふっ、ソースを考えるのも楽しいね。"],["pizza","ピザ","具材と生地の組み合わせもいいね。"],["rice","ドリア・リゾット","ふふっ、ソースとお米の調和も楽しみだね。"],["undecided","まだ決めていない","ふふっ、ゆっくり決めればいいじゃないか。"],["other","その他","ふふっ、君の気分に合うものが見つかるといいね。"]]]},
  meal_plan:['今はどんなものをいただきたい気分かな？',null,'料理や食べたいもの'],
  meal_detail:['その食事はどんなところが印象に残ったのかな？',[
   ['taste','味','ふふっ、美味しさにもいろいろな形があるものだね。'],
   ['texture','食感','おや、食感にも注目するんだね。興味深いな。'],
   ['occasion','食事の時間','ふふっ、食事をする時間そのものも大切だよね。'],
   ['normal','特にはない','そうか。何気ない食事も日々の楽しみのひとつだね。']]],
  meal_clarify:['料理の名前をもう少し教えてもらえるかな？',null,'料理の名前'],
  shark_title:['印象に残っているサメ映画はあるかな？',null,'作品名や印象'],
  shark_scene:['サメ映画ではどんなところが面白いと思うかな？',[
   ['idea','奇想天外な設定','ふふっ、海の中だけでは収まらない自由さが面白いよね。'],
   ['thrill','迫力','ふふっ、思わず目が離せなくなる瞬間があるね。'],
   ['fun','笑えるところ','おや、そういう楽しみ方もあるじゃないか。'],
   ['other','その他','ふふっ、同じ作品でもいろいろな見方があるね。']]],
  prep_detail:['支度をする時、何から手をつける方かな？',[
   ['bag','持ち物','ふふっ、忘れ物を減らす工夫はいいものだね。'],
   ['clothes','服装','なるほど。先に決めておくと気持ちにも余裕ができそうだ。'],
   ['schedule','予定','おや、予定を確認するんだね。用意周到じゃないか。'],
   ['other','その時による','ふふっ、状況に合わせて変えるのもいいね。']]],
  cook_detail:['普段はどんな料理を作るのかな？',null,'よく作る料理'],
  walk_detail:['散歩をするなら、どんな景色を楽しみたいかな？',[
   ['town','街並み','ふふっ、人や建物を眺めていると発見があるね。'],
   ['nature','自然','自然の景色か。季節ごとの変化も楽しめそうだね。'],
   ['water','水辺','おや、水辺か。穏やかな時間を過ごせそうだ。'],
   ['other','その時の気分','ふふっ、気ままに歩いてみるのもいいね。']]],
  exercise_detail:['どんな運動を楽しむことが多いのかな？',null,'運動の種類'],
  music_detail:['曲を聴く時、どんなところに惹かれるかな？',[
   ['melody','メロディー','ふふっ、旋律には心を惹きつける力があるね。'],
   ['rhythm','リズム','おや、リズムか。身体を動かしたくなることもあるね。'],
   ['lyrics','歌詞','なるほど。言葉の響きや意味も大切だね。'],
   ['all','曲全体','ふふっ、ひとつの曲を様々な面から楽しめるね。']]],
  day_work:['仕事はどんな具合だったんだい？',[
   ['busy','忙しかった','そうか……よく頑張ったね。ふふっ、今は少し肩の力を抜いてもいいんじゃないかな。','day_rest'],
   ['good','順調だった','おや、それは何よりじゃないか。ふふっ、物事がうまく進むと気持ちがいいね。'],
   ['normal','いつも通り','ふふっ、日々の積み重ねというのも大切なものだね。'],
   ['ongoing','まだ仕事中','おや、仕事の合間だったんだね。ふふっ、無理のない時にまた話そうじゃないか。'],
   ['hard','大変だった','そうか……大変な時間だったんだね。今は少しでも気持ちを休められるといいね。','day_rest'],
   ['other','その他・答えない','ふふっ、話したくなった時に聞かせておくれ。']]],
  day_good:['今日の楽しさは、どんな時間に感じたのかな？',[
   ['hobby','趣味の時間','ふふっ、好きなことに夢中になる時間はいいものだね。'],
   ['people','人との交流','おや、誰かと過ごす時間か。いい思い出になるといいね。'],
   ['food','食事','ふふっ、美味しいものをいただく時間というのは格別だね。'],
   ['other','その他','ふふっ、君にとって良い時間だったなら何よりだよ.']]],
  day_rest:['今はどんなふうに過ごしたいかな？',[
   ['rest','ゆっくり休む','そうだね。自分のペースで休んでおくれ。'],
   ['talk','少し話したい','ふふっ、私でよければお相手するよ。'],
   ['hobby','好きなことをする','ふふっ、好きなことに時間を使うのもいいね。'],
   ['other','まだ決めていない','そうか。急いで決めなくても構わないよ。']]]
 };
 // Fix a punctuation typo before any line is emitted.
 nodes.day_good[1][3][2]='ふふっ、君にとって良い時間だったなら何よりだよ。';
 function question(id){
  const n=nodes[id];if(!Object.hasOwn(nodes,id))return null;
  return {id,type:n[1]?'choice':'text',prompt:n[2],options:n[1]?.map(([v,l,t])=>[v,l,t]),followup:true};
 }
 const foodNext={ramen_shoyu:'ramen_rich',ramen_miso:'ramen_rich',ramen_salt:'ramen_rich',ramen_pork:'ramen_rich',beef:'beef_topping',ramen:'ramen_flavor',curry:'curry_heat',burger:'burger_style',tofu:'tofu_style',cold_tofu:'tofu_condiment',hot_tofu:'tofu_condiment'};
 const affirmative={prepare:'prep_detail',shark:'shark_title',walk:'walk_detail',cook:'cook_detail',exercise:'exercise_detail',hungry:'meal_plan',music:'music_detail'};
 function knownShark(s){return /^(?:ジョーズ|JAWS|シャークネード|メガロドン|MEG(?: ザ・モンスター)?|ディープ・ブルー)(?:[ 　]*(?:です|だよ|かな|が好き|が印象に残った|を観た|を見た))?[。！!]*$/i.test(s);}
 function detail(raw){
  const a=base.analyze(raw),s=base.normalize(raw);
  // A bare food name, a list, or an explicit food statement is useful; don't infer a dish from unrelated long prose.
  if(a.kind==='food'&&s.length>65)return {kind:'unknown'};
  return a;
 }
 function nextFor(q,answer){
  if(q.type!=='text'){
   if(q.followup)return nodes[q.id]?.[1]?.find(x=>x[0]===answer)?.[3]||null;
   if(q.type==='yesno'&&answer==='yes')return affirmative[q.id]||null;
   if(q.id==='beef'&&['onion','beef','both'].includes(answer))return 'meal_plan';
   if(q.id==='menu'&&['bowl','set','either'].includes(answer))return 'meal_plan';
   return null;
  }
  const a=detail(answer),s=base.normalize(answer);
  const category=base.mealCategoryReply(q,s)&&base.mealCategory(s);
  if(category){
   const past=['meal','meal_clarify'].includes(q.id)&&!/食べたい|にしたい|がいい|の気分|にしよう/.test(s);
   if(past)return q.id==='meal'?'meal_clarify':null;
   if(['meal_plan','meal_desire','meal_preference'].includes(q.id))return Object.hasOwn(nodes,'meal_category_'+category)?'meal_category_'+category:null;
   return null;
  }
  if(['pass','empty','negative','question'].includes(a.kind))return null;
  if(q.id==='food_opinion')return ({rice:'beef_rice',ginger:'beef_ginger',ichimi:'beef_spice',shichimi:'beef_spice',spicy:'beef_spice'})[base.beefFocus(answer)]||null;
  if(q.id==='italian'&&base.italianFood(a))return a.foods.length===1&&window.edelFood?.get(a.foods[0])?.group==='noodle'?'italian_pasta':'italian_style';
  if(q.id==='burger_preference'&&(base.contextualReply(q.id,s)||a.kind==='food'&&a.foods.includes('burger')))return 'burger_style';
  if(q.id==='meal'){
   if(a.kind==='not_eaten'||a.kind==='wish')return 'meal_plan';
   if(a.kind==='food')return a.foods.length===1?(foodNext[a.foods[0]]||'meal_detail'):'meal_detail';
   if(a.kind==='unknown'&&!/昨日|明日|先週|来週|食べたこと|かもしれない|の写真|の動画|見ただけ|買っただけ|作っただけ|食べた人|食べてる人|食べている人|食べた夢/.test(s))return 'meal_clarify';
  }
  if(q.id==='meal_preference'&&a.kind==='food')return a.foods.length===1&&a.foods[0]==='burger'?'burger_style':'meal_plan';
  if(q.id==='meal_clarify'&&a.kind==='food')return a.foods.length===1?(foodNext[a.foods[0]]||'meal_detail'):'meal_detail';
  if(q.id==='shark_title'&&a.kind==='unknown'&&knownShark(s))return 'shark_scene';
  if((q.id==='music'||q.id==='music_sound')&&base.contextualReply(q.id,s))return 'music_detail';
  if(q.id==='day')return base.dayContext(answer)?.next||null;
  return null;
 }
 function reply(q,answer,policy){
  if(!q.followup)return base.respond(q,answer,policy);
  if(q.type==='choice'){
   const o=nodes[q.id]?.[1]?.find(x=>x[0]===answer);if(!o)return null;
   return make(o[2],'reply:follow:'+q.id+':'+o[0]);
  }
  const s=base.normalize(answer).slice(0,160),a=detail(s);if(!s)return null;
  let t='ふふっ、話してくれてありがとう。君の答えをもっと上手に理解できるようになりたいね。';
  const broad=base.mealCategoryReply(q,s);
  if(broad)t=broad;
  else if(a.kind==='pass')t='ふふっ、無理に答えなくても構わないよ。';
  else if(a.kind==='question')t='おや、私への質問かな？ まだ上手に答えられないこともあるんだ。';
  else if(q.id==='shark_title'&&a.kind==='unknown')t=knownShark(s)?'おや、その作品か。ふふっ、君がどんなところに惹かれたのか興味があるね。':'ふふっ、作品について話してくれてありがとう。まだ作品名まではうまく理解できないんだ。';
  else if(['meal_plan','cook_detail','meal_clarify'].includes(q.id)&&a.kind==='food')t=a.foods.length===1&&window.edelFood?.reply(a.foods[0])||'ふふっ、料理の話を聞くと、いろいろな組み合わせを考えたくなるね。';
  else if(q.id==='meal_plan'&&a.kind==='wish')t='ふふっ、食べたいものを考える時間も楽しいね。';
  else if(['meal_plan','cook_detail','meal_clarify'].includes(q.id)&&a.kind==='negative')t='そうか。ふふっ、好みに合うものを選べるといいね。';
  else if(q.id==='exercise_detail'&&a.kind==='unknown'&&/^(?:散歩|ウォーキング|ランニング|ジョギング|水泳|筋トレ|ダンス|自転車|サイクリング|野球|サッカー|テニス)(?:です|だよ|かな|をする)?[。！!]*$/.test(s))t='おや、ふふっ、身体を動かす楽しみ方もいろいろあるものだね。';
  return make(t,'reply:follow:'+q.id+':'+a.kind);
 }
 function make(text,rule){return {text,rule,fragments:[rule],mode:'talk',tag:'reply',engine:VERSION,topic:'対話',emotion:'warm',privateLine:true,replyLine:true,thought:false};}
 function advance(q,value,depth=0,policy=null){
  if(!q||!Number.isInteger(depth)||depth<0||depth>=MAX)return null;
  let line=reply(q,value,policy);if(!line)return null;
  if(policy?.ban(line)){line=make('ふふっ、答えてくれてありがとう。','reply:follow:fallback');if(policy.ban(line))return null;return line;}
  // If the base engine used its censorship fallback, do not attach a new question.
  if(line.rule==='reply:fallback'||depth+1>=MAX)return line;
  const id=nextFor(q,value);if(!id||!question(id))return line;
  const prompt=nodes[id][0],rule='followup:'+id;
  if(policy?.ban({text:prompt,rule,fragments:[rule]}))return line;
  const combined={...line,text:line.text+' '+prompt,engine:VERSION,followupId:id,dialogueDepth:depth+1,fragments:[...line.fragments,rule]};
  return policy?.ban(combined)?line:combined;
 }
 return {VERSION,MAX,question,advance,nodes:Object.keys(nodes)};
})(window.edelDialogue);
