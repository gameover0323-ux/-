'use strict';
/* Explicit question mapping and conservative local answer analysis. No network or input storage. */
window.edelDialogue=(function dialogueFactory(){
 const VERSION='em10-12.1';
 // Only explicitly recognized questions; never turn a rhetorical question into a yes/no prompt.
 const yes=[
 ['prepare','君は明日の支度を早めに済ませる方かな？','ふふっ、用意周到だね。朝の時間にも少し余裕ができそうじゃないか。','おや、早めに済ませる方ではないんだね。自分に合ったやり方が一番だよ。'],
 ['onion','君は玉ねぎが好きかい？','ふふっ、玉ねぎの甘みというのはいいものだね。','そうか。ふふっ、人によって味の好みは違うものだね。'],
 ['shark','君はサメ映画を観たことがあるかい？','おや！ あの自由奔放なサメたちの話ができるとは嬉しいね。','そうか。ふふっ、実に自由な世界なんだよ、サメ映画というのは。'],
 ['walk','君は散歩が好きかい？','ふふっ、何気ない道にも面白いものがあるからね。','そうなんだね。別の楽しみを見つけるのもいいじゃないか。'],
 ['cook','君は料理をすることがあるかい？','おや、君も料理をするんだね。工夫のしがいがありそうだ。','そうか。食べる方を楽しむのもいいものだね。'],
 ['seasoning','君は料理をする時、味付けにこだわる方かな？','ふふっ、味の加減を考えるのは面白いものだね。','そうなんだね。素材そのものの味を楽しむのもいいじゃないか。'],
 ['exercise','君は身体を動かすのが好きかい？','ふふっ、身体を動かすと気分も変わるものだね。','そうか。のんびりと過ごす時間も大切だよ。'],
 ['hungry','君もお腹が空いてきた頃かい？','ふふっ、何をいただこうか考えるのも楽しいね。','おや、そうか。無理に食べる必要はないからね。'],
 ['hungry','お腹は空いているかい？','ふふっ、何をいただこうか考えるのも楽しいね。','おや、そうか。無理に食べる必要はないからね。'],
 ['rest','君は今夜、ゆっくり休めそうかな？','それは何よりだね。今夜はゆっくり休むといいよ。','そうか……少しでも休める時間があるといいね。'],
 ['scary','君は怖い映画も平気なのかい？','おや、頼もしいね。……私はサメ映画の方がいいかな。','ふふっ、そうか。怖いものは無理に観なくてもいいと思うよ。'],
 ['route','君は散歩をする時、行き先を決める方かい？','なるほど。目的地がある散歩も楽しそうだね。','ふふっ、気の向くまま歩くというのもいいものだね。'],
 ['stage','君は最初の表情にも注目することがあるかな？','おや、細かなところまで観ているんだね。','ふふっ、次に観る時には少し注目してみるのも面白いかもしれないね。'],
 ['music','主旋律以外にも意識を向けると面白いよ。試したことはあるかな？','ふふっ、一曲の中にもいろいろな発見があるね。','次に曲を聴く時には、少し耳を傾けてみるのもいいかもしれないね。'],
 ['friend','君にも話していて飽きない相手はいるかい？','ふふっ、そういう相手がいるというのは素敵なことだね。','そうか。ひとりで楽しむ時間にも良さがあるものだよ。'],
 ['friend','君には話していて飽きない相手がいるかい？','ふふっ、そういう相手がいるというのは素敵なことだね。','そうか。ひとりで楽しむ時間にも良さがあるものだよ。'],
 ['team','君は誰かと何かを作ることが好きかい？','ふふっ、違う発想が重なるのは面白いものだね。','そうか。自分のペースで作る楽しさもあるね。']
 ];
 const choices=[
 ['beef','君なら玉ねぎと牛肉、どちらの味に注目するんだい？',[['onion','玉ねぎ','ふふっ、柔らかな玉ねぎの甘みも牛丼の魅力だね。'],['beef','牛肉','牛肉か。ふふっ、たれの染みたお肉も魅力的だね。'],['both','どちらも','ふふっ、両方が合わさってこその牛丼だものね。']]],
 ['menu','君なら丼ものと定食、どちらを選ぶかな？',[['bowl','丼もの','丼ものか。ふふっ、一杯の中に楽しみが詰まっているね。'],['set','定食','定食か。いろいろな味を少しずつ楽しめるのもいいね。'],['either','どちらでも','ふふっ、その時の気分で選ぶのもいいじゃないか。']]],
 ['movement','君なら、勢いのある動きと静かな動き、どちらに目を引かれるかな？',[['active','勢いのある動き','なるほど。勢いのある動きには目を引く力があるね。'],['quiet','静かな動き','おや、静かな動きか。細かな表現にも目を向けているんだね。'],['both','どちらも','ふふっ、対照的な表現を組み合わせるのも面白そうだね。']]],
 ['flavor','君なら味付けを足すか、それとも素材の味を残すか、どちらを選ぶんだい？',[['add','味付けを足す','なるほど。味付けによって引き出せる魅力もあるね。'],['natural','素材の味','ふふっ、素材の味を活かすのもいいものだね。'],['depends','料理による','確かにね。料理に合わせて考えるのも面白いものだ。']]]
 ];
 const free=[
 ['meal','今日は何を食べたのかな？'],['meal','今日のお昼は何にしたんだい？'],['meal','君はどんな食事を楽しんだんだい？'],['meal_desire','どんなものが食べたいのかな？'],['meal_desire','君はどんなものが食べたいのかな？'],['meal_desire','今はどんなものを食べたい気分かな？'],
 ['meal_preference','あなたはいつも何を頼むんだい？'],['meal_preference','君ならどんな品を選ぶんだい？'],['meal_preference','君はどんな冬の料理が好きかな？'],['meal_preference','君はどんな手作り料理が好きなんだい？'],['meal_preference','君ならお弁当に何を入れるんだい？'],
 ['day','君の今日の一日はどうだったのかな？'],['day','今日はどんな一日だったかな？'],['music','君はどんな曲を聴くのが好きなんだい？'],['music_sound','君は一曲の中で、どんな音に惹かれるんだい？'],['book','君はどんな物語に惹かれるんだい？'],['opinion','君はどう思うんだい？'],['opinion','あなたはどう思う？'],['opinion','君はどう思う？'],['food_opinion','君は牛丼のどの部分を一番楽しんでいるんだい？'],['food_opinion','君は牛丼のどこが好きなんだい？'],['flavor_balance','君ならどんなバランスが好みかな？'],['italian','君はどんなイタリアンが好きなんだい？'],['burger_preference','君はどんなハンバーガーが好みなんだい？'],['exercise','君はどんな運動が好きかな？'],['opinion','君ならどんなところに注目するかな？'],['opinion','君ならどんなふうに受け取るかな？'],['opinion','君ならサメをどんな場所に登場させるかな？'],['opinion','君ならどんなサメ映画を考えるかな？'],['opinion','君ならどんな味付けにするんだい？'],['opinion','君はこの後どんなふうに過ごすつもりかな？']
 ];
 const normalize=s=>String(s??'').normalize('NFKC').trim().replace(/\s+/g,' ');
 const clean=s=>normalize(s).replace(/\?/g,'？');
 function question(text,meta={}){
  if(meta.mode!=='talk'||meta.protected||meta.privateLine||meta.newsId||meta.replayed||['wake','night-talk','night-awake','sleep'].includes(meta.tag))return null;
  const s=clean(text);
  // Known authored question with a subsequent explanatory clause.
  if(meta.rule==='written:friend_line_4_1'&&s.includes(clean('あなたはいつも何を頼むんだい？')))return {id:'meal_preference',type:'text',prompt:'よく頼む料理'};
  for(const [id,t,y,n] of yes)if(s.endsWith(clean(t)))return {id,type:'yesno',options:[['yes','はい',y],['no','いいえ',n],['unsure','どちらともいえない','ふふっ、ひとことで決められないこともあるものだね。']]};
  for(const [id,t,options] of choices)if(s.endsWith(clean(t)))return {id,type:'choice',options};
  for(const [id,t] of free)if(s.endsWith(clean(t)))return {id,type:'text',prompt:id.startsWith('meal')?'料理や食べたもの':id==='day'?'今日の出来事や気分':'君の答え'};
  return null;
 }
 const foods=[
 ['beef',/牛丼|ぎゅうどん|ギュウドン/],['ramen',/ラーメン|らーめん|中華そば/],['curry',/カレー|かれー/],['burger',/ハンバーガー|はんばーがー|バーガー/],['pasta',/パスタ|スパゲティ|スパゲッティ/],['riceball',/おにぎり|おむすび/],['pork',/豚汁|とんじる|ぶたじる/],['sushi',/寿司|すし|鮨/],['noodle',/うどん|そば|蕎麦/],['bento',/弁当|べんとう/],['fish',/焼き魚|鮭|さば|鯖/],['chicken',/唐揚げ|からあげ|から揚げ/],['bread',/パン(?!ケーキ|ツ|ダ)|トースト/],['rice',/ご飯|ごはん|白米/],['egg',/卵|たまご/],['natto',/納豆|なっとう/],['tempura',/天ぷら|天麩羅/],['salad',/サラダ/],['soup',/味噌汁|みそ汁|スープ/],['steak',/ステーキ|焼肉|焼き肉/]
 ];
 const foodReplies={beef:'おや、牛丼か。ふふっ、私もいただきたくなってしまうね。',ramen:'ラーメンか。ふふっ、いろいろな味があって興味深いね。',curry:'カレーか。香りや辛さの違いも面白い料理だね。',burger:'おや、ハンバーガーか。ふふっ、私も好きなんだ。',pasta:'パスタか。ふふっ、ソースとの組み合わせも楽しみだね。',riceball:'おにぎりか。具によっていろいろな味が楽しめるね。',pork:'豚汁か。温かい汁物というのはいいものだね。',sushi:'お寿司か。ふふっ、どのネタを選ぶか考えるのも楽しいね。',bento:'お弁当か。蓋を開ける時の楽しみもあるね。'};
 function analyze(raw){
  const s=normalize(raw).slice(0,160);
  if(!s)return {kind:'empty'};
  if(/^(?:わからない|分からない|知らない|秘密|内緒|答えたくない|ノーコメント)[。!！…]*$/.test(s))return {kind:'pass'};
  // Negation or wishes take precedence, so "牛丼は食べてない" never becomes an eaten meal.
  if(/(?:まだ|何も).{0,12}(?:食べ(?:て)?(?:い)?な[いく]|食べてません|食べません)|(?:食事|昼食|朝食|夕食|ご飯|ごはん)を?抜いた|^(?:まだ|何も|食べてない|食べていない|食べてません)[。!！…]*$/.test(s))return {kind:'not_eaten'};
  if(/食べて(?:い)?な[いく]|食べなかった|食べてません|食べません|食べず|食べたくない|食べたくなかった|嫌い|苦手|好き(?:じゃ|では)ない|じゃない|ではない|じゃなく|ではなく|以外/.test(s))return {kind:'negative'};
  if(/食べたい|食べたく|食べよう|食べる予定|食べるつもり|食べに行きたい|食べるかも|食べるかな/.test(s))return {kind:'wish'};
  if(/[？?]/.test(s))return {kind:'question'};
  if(/食べている人|食べた人|食べてる人|食べているのを|食べてるのを|見かけた|見ただけ|買っただけ|作っただけ|売っていた|売ってた|の動画|の写真|という名前|という言葉|食べた夢|食べる夢|食べたのは.*(?:友達|友人|家族|母|父|兄|姉|弟|妹|同僚)/.test(s))return {kind:'unknown'};
  if(/昨日|一昨日|明日|先週|来週|この前|昔|今度|食べたことがある|かもしれない|食べたかどうか/.test(s))return {kind:'unknown'};
  const found=window.edelFood?.match(s)||foods.filter(([,re])=>re.test(s)).map(([id])=>id);
  return {kind:found.length?'food':'unknown',foods:found};
 }
 const focusReplies={
  rice:'おや、ご飯か。ふふっ、たれが染み込んだお米の味わいも、牛丼の大切な魅力だね。',
  meat:'牛肉か。ふふっ、たれの染みた牛肉の味わいもいいものだね。',
  onion:'玉ねぎか。ふふっ、あの甘みと食感も欠かせないね。',
  sauce:'たれか。ふふっ、牛肉や玉ねぎ、それからご飯を結びつける味わいだものね。',
  all:'ふふっ、なるほど。それぞれの味が合わさってこその牛丼だものね。',
  ginger:'おや、紅しょうがか。ふふっ、牛丼の甘辛いたれに紅しょうがの酸味が加わるのもいいものだね。',
  ichimi:'一味か。ふふっ、唐辛子の辛さで味わいが変わるのも面白いね。',
  shichimi:'七味か。ふふっ、辛さだけでなく香りにも個性があるね。',
  spicy:'おや、辛さを楽しむ方なんだね。ふふっ、好みに合わせて味を変えるのもいいじゃないか。'
 };
 // Broad meal intentions are distinct from named dishes. Full phrase matching avoids 肉体/魚座 etc.
 const mealGroups=[{"id":"vegetables","label":"野菜","aliases":["野菜","お野菜","やさい","野菜系","野菜料理","野菜もの"],"reply":"おや、野菜か。ふふっ、素材の味を楽しむのもいいものだね。"},{"id":"meat","label":"お肉","aliases":["肉","お肉","にく","おにく","肉系","肉料理","お肉系","肉類"],"reply":"お肉か。ふふっ、何のお肉にするか考えるのも楽しみだね。"},{"id":"fish","label":"魚","aliases":["魚","お魚","さかな","おさかな","魚系","魚料理","魚介","魚介類","海鮮","海鮮系"],"reply":"お魚か。ふふっ、魚によって味わいも随分違うものだね。"},{"id":"instant","label":"カップ麺","aliases":["カップ麺","カップラーメン","カップヌードル","インスタントラーメン","インスタント麺","即席麺","袋麺","カップめん"],"reply":"カップ麺や即席麺か。手軽にいろいろな味を楽しめるね。"},{"id":"noodles","label":"麺類","aliases":["麺","麺類","めん","めん類","麺もの","麺系"],"reply":"麺類か。ふふっ、麺と味付けの組み合わせは実に多彩だね。"},{"id":"rice","label":"ご飯もの","aliases":["米","お米","ご飯もの","ごはんもの","米料理","ご飯系","ごはん系","丼","丼物","丼系"],"reply":"ご飯ものか。ふふっ、お米と具材の組み合わせを考えたくなるね。"},{"id":"japanese","label":"和食","aliases":["和食","日本食","和風","和食系","和風料理"],"reply":"和食か。ふふっ、だしや素材の味わいにも惹かれるね。"},{"id":"western","label":"洋食","aliases":["洋食","洋風","洋食系"],"reply":"洋食か。ふふっ、ソースや具材の組み合わせも楽しみだね。"},{"id":"chinese","label":"中華","aliases":["中華","中華料理","中華系","中国料理"],"reply":"中華か。ふふっ、調理法や味付けにも幅があるね。"},{"id":"italian","label":"イタリアン","aliases":["イタリアン","イタリア料理","イタリアン系"],"reply":"おや、イタリアンか。ふふっ、私も好きなんだ。"},{"id":"light","label":"軽いもの","aliases":["軽いもの","軽食","軽め","少しだけ","あっさりしたもの","さっぱりしたもの","あっさり","さっぱり"],"reply":"今は軽めのものがいいんだね。ふふっ、その時の気分に合わせて選ぼうじゃないか。"},{"id":"hearty","label":"しっかりしたもの","aliases":["がっつり","ガッツリ","こってり","濃いもの","重いもの","しっかりしたもの","ボリュームのあるもの","こってりしたもの"],"reply":"しっかりした味わいのものが気になるんだね。ふふっ、何がいいか考えてみよう。"},{"id":"sweet","label":"甘いもの","aliases":["甘いもの","甘い物","甘味","スイーツ","お菓子","デザート"],"reply":"甘いものか。ふふっ、どんな甘味にするか迷うのも楽しいね。"},{"id":"spicy","label":"辛いもの","aliases":["辛いもの","辛い物","辛い料理","辛め"],"reply":"辛いものか。ふふっ、辛さにも様々な味わいがあるものだね。"},{"id":"warm","label":"温かいもの","aliases":["温かいもの","暖かいもの","あったかいもの","温かい物","熱いもの"],"reply":"温かいものか。ふふっ、汁物や煮込み料理もいいかもしれないね。"},{"id":"cold","label":"冷たいもの","aliases":["冷たいもの","冷たい物","冷たい料理"],"reply":"冷たいものか。ふふっ、さっぱりと楽しめる料理もあるね。"},{"id":"fruit","label":"果物","aliases":["果物","くだもの","フルーツ"],"reply":"果物か。ふふっ、種類によって甘みや酸味も違うものだね。"},{"id":"convenience","label":"手軽なもの","aliases":["手軽なもの","簡単なもの","コンビニ飯","コンビニご飯","惣菜","お惣菜","冷凍食品","レトルト","インスタント"],"reply":"手軽にいただけるものがいいんだね。ふふっ、そういう日もあるものだ。"},{"id":"undecided","label":"未定","aliases":["まだ決めてない","まだ決めていない","決まってない","決まっていない","何でもいい","なんでもいい","特にない","思いつかない","迷ってる","迷っている","未定","わからない","分からない","まだわからない"],"reply":"ふふっ、まだ決めていないんだね。何にするか考える時間も楽しもうじゃないか。"}];
 const mealGroupQuestionIds=new Set(['meal','meal_preference','meal_plan','meal_clarify','cook_detail','meal_desire']);
 const mealFold=s=>normalize(s).replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s。！!、]+$/g,'').replace(/\s/g,'');
 function mealCategory(raw){
  let s=mealFold(raw);
  if(!s||/[？?]|昨日|明日|先週|来週|嫌い|苦手|じゃなく|ではなく|以外|食べたくない|食べてない|食べていない|食べなかった|の写真|の動画/.test(s))return null;
  s=s.replace(/^(?:今日は|今は|今なら|今日なら|今夜は|気分的には|なんか|何か|とりあえず|できれば)/,'');
  // Exact undecided phrases must be matched before removing ordinary endings.
  const direct=mealGroups.find(g=>g.aliases.some(a=>mealFold(a)===s));if(direct)return direct.id;
  s=s.replace(/(?:が食べたい(?:な|かな|です|気分)?|を食べたい(?:な|かな|です|気分)?|食べたい(?:な|かな|です|気分)?|がいい(?:な|かな|です)?|にしたい(?:な|かな|です)?|にしようかな|の気分(?:かな|です)?|系がいい|かなぁ?|かも|です|だよ|だなぁ?|が好き(?:です|だよ)?|を食べた(?:よ|かな)?|食べた(?:よ|かな)?)$/,'');
  const row=mealGroups.find(g=>g.aliases.some(a=>mealFold(a)===s));return row?.id||null;
 }
 function mealCategoryReply(q,raw){
  if(!mealGroupQuestionIds.has(q?.id)||q.type!=='text')return null;
  const id=mealCategory(raw),g=mealGroups.find(x=>x.id===id);if(!g)return null;
  const s=mealFold(raw),past=q.id==='meal'||q.id==='meal_clarify';
  if(past&&id==='undecided')return null;
  if(past&&!/食べたい|にしたい|がいい|の気分|にしよう/.test(s)){
   if(['light','hearty','sweet','spicy','warm','cold','convenience'].includes(id))return 'ふふっ、食事の雰囲気を教えてくれたんだね。';
   return 'おや、'+g.label+'か。ふふっ、どんな料理だったのかも気になるね。';
  }
  if(q.id==='cook_detail')return 'ふふっ、'+g.label+'を使ったり選んだりするんだね。献立を考えるのも面白そうだ。';
  return g.reply;
 }
 function beefFocus(raw){
  let s=normalize(raw).replace(/[\s。、！!]+$/g,'').replace(/\s/g,'').replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
  if(!s||/ない|嫌|苦手|じゃなく|ではなく|以外|[？?]|かも|迷|だった|より|食べたい|わから|分から|秘密|内緒|特に/.test(s))return null;
  s=s.replace(/(?:が一番好き(?:です|だよ|かな)?|が好き(?:です|だよ|かな)?|が一番|がいい(?:です|かな)?|です|だよ|だなぁ?|かな|ですね|だね)$/,'');
  if(/^(?:ごはん|ご飯|お米|米|白米|白飯|新米|らいす|味しみご飯|味しみごはん|味の染みたご飯|味のしみたごはん|たれご飯|たれごはん|(?:たれ|つゆ|味)(?:が|の)?(?:染み|しみ)(?:込んだ|こんだ|た)(?:ご飯|ごはん|お米|米))$/.test(s))return 'rice';
  const topping='(?:紅(?:生姜|しょうが)|べにしょうが|一味(?:唐辛子|とうがらし)?|いちみ|七味(?:唐辛子|とうがらし)?|しちみ)';
  const t=s.match(new RegExp('^(?:たっぷりの|大量の)?('+topping+')(?:派|たっぷり|多め|(?:を|は)(?:大量に|たっぷり|しこたま|多めに|山盛りに)?(?:乗せる|のせる|かける|入れる|載せる|楽しむ)|と牛丼の(?:調和|組み合わせ|はーもにー)|と牛丼を合わせた(?:はーもにー|味))?$'));
  if(t)return /紅|べに/.test(t[1])?'ginger':/一味|いちみ/.test(t[1])?'ichimi':'shichimi';
  if(/^(?:辛党|辛いもの|辛さ|唐辛子|とうがらし)$/.test(s))return 'spicy';
  if(/^(?:牛肉|お肉|肉|牛|おにく|にく)$/.test(s))return 'meat';
  if(/^(?:玉ねぎ|玉葱|たまねぎ|ねぎ|長ねぎ)$/.test(s))return 'onion';
  if(/^(?:たれ|つゆ|汁|味付け|味つけ)$/.test(s))return 'sauce';
  if(/^(?:全部|全体|全て|すべて|どれも|全部の組み合わせ|一体感|調和|ばらんす|組み合わせ|具材の調和|具材の組み合わせ|具材が合わさる部分|具材の合わさる部分|牛肉と玉ねぎとご飯|牛肉と玉ねぎとごはん)$/.test(s))return 'all';
  return null;
 }
 const italianIds=new Set('pasta pizza risotto doria gratin lasagna napolitan carbonara bolognese carpaccio caprese bruschetta focaccia grissini garlic_toast minestrone acquapazza antipasto gnocchi penne fusilli ravioli fettuccine tagliatelle linguine peperoncino arrabbiata vongole pescatore genovese amatriciana puttanesca pomodoro cacio_pepe tarako_pasta mushroom_pasta tomato_pasta cream_pasta margherita quattro marinara calzone milan_doria egg_doria shrimp_salad arrosticini spicy_chicken escargot mussels spinach_saute carrot_salad pea_salad onion_soup zupa tiramisu pannacotta gelato affogato italian_pudding espresso cappuccino caffe_latte limonata prosciutto salami pancetta'.split(' '));
 function italianFood(a){return a.kind==='food'&&a.foods.length>0&&a.foods.every(id=>italianIds.has(id));}
 const contextual={
 music:[[/^(?:ロック|ポップス|J[- ]?POP|クラシック|ジャズ|アニソン|アイドルソング|バラード|演歌|ボカロ)(?:系|です|だよ|が好き)?[。！!]*$/i,'ふふっ、そのジャンルにも様々な曲があるね。君がどんなところに惹かれるのか興味があるよ。']],
 music_sound:[[/^(?:歌声|ボーカル|メロディー|旋律|ベース|ギター|ドラム|ピアノ|弦楽器|リズム|ハーモニー|コーラス|伴奏|歌詞)(?:です|だよ|が好き)?[。！!]*$/,'おや、そこに耳を傾けるんだね。ふふっ、一曲の中にもいろいろな発見があるものだ。']],
 book:[[/^(?:ミステリー|推理小説|ファンタジー|SF|恋愛|冒険|歴史|ホラー|青春|漫画|マンガ|小説)(?:もの|作品|です|だよ|が好き)?[。！!]*$/i,'ふふっ、物語の世界に触れるのは面白いね。君が惹かれる作品もいつか聞いてみたいな。']],
 exercise:[[/^(?:散歩|ウォーキング|ランニング|ジョギング|水泳|筋トレ|ダンス|自転車|サイクリング|野球|サッカー|テニス|バドミントン|バスケ|バスケットボール|卓球|ヨガ|ストレッチ|ステッパー)(?:です|だよ|が好き)?[。！!]*$/,'ふふっ、身体を動かす楽しみ方もいろいろあるものだね。']],
 burger_preference:[[/^(?:チーズバーガー|てりやき(?:バーガー)?|照り焼き(?:バーガー)?|ダブルチーズ(?:バーガー)?|ビーフバーガー|チキンバーガー|フィッシュバーガー|シンプルなもの)(?:です|だよ|が好き)?[。！!]*$/,'おや、ふふっ、バンズと具材の組み合わせを考えるのは楽しいね。']],
 flavor_balance:[[/^(?:甘辛|甘め|辛め|薄味|濃い味|濃いめ|あっさり|さっぱり|こってり|塩味|甘さ|辛さ|酸味|素材の味|バランス|ほどほど)(?:です|だよ|が好き)?[。！!]*$/,'なるほど。ふふっ、味のバランスを考えるのも料理の楽しみのひとつだね。']],
 opinion:[[/^(?:いいと思う|良いと思う|面白い|面白いと思う|そう思う|同感|賛成|好き|楽しそう)(?:よ|です|だよ)?[。！!]*$/,'ふふっ、そう思ってくれるんだね。君の考えも聞けて嬉しいよ。'],[/^(?:そうは思わない|違うと思う|反対|苦手|嫌い)(?:よ|です|だよ)?[。！!]*$/,'そうか。ふふっ、違う見方があるのも興味深いね。']]
 };
 function contextualReply(id,s){return contextual[id]?.find(([re])=>re.test(s))?.[1]||null;}
 function respond(q,answer,policy=null){
  if(!q)return null;
  let text,rule='reply:'+q.id;
  if(q.type!=='text'){
   const option=q.options.find(x=>x[0]===answer);if(!option)return null;
   text=option[2];rule+=':'+option[0];
  }else{
   const s=normalize(answer).slice(0,160);if(!s)return null;
   const a=analyze(s);
   const broad=mealCategoryReply(q,s);
   if(broad)text=broad;
   else if(a.kind==='pass')text='ふふっ、無理に答えなくても構わないよ。';
   else if(q.id==='food_opinion'){
    const focus=beefFocus(s);if(focus)text=focusReplies[focus];
    else if(a.kind==='negative')text='そうか。ふふっ、好みというのは人それぞれだものね。';
   }else if(contextualReply(q.id,s))text=contextualReply(q.id,s);
   else if(q.id==='italian'&&italianFood(a))text=a.foods.length===1?window.edelFood.reply(a.foods[0]):'ふふっ、何品か組み合わせて楽しむのもいいものだね。';
   else if(q.id==='burger_preference'&&a.kind==='food'&&a.foods.includes('burger'))text=foodReplies.burger;
   else if(q.id==='flavor_balance'&&a.kind==='food')text='ふふっ、具材の組み合わせも味わいを考える上で大切だね。';
   else if(q.id==='meal'||q.id==='meal_preference'||q.id==='meal_desire'){
    if(a.kind==='not_eaten'&&q.id==='meal')text='おや、まだ食事をしていないのかな。無理なく食べられる時に楽しもうじゃないか。';
    else if(a.kind==='negative')text='おや、そうなんだね。ふふっ、食事の話は奥が深いね。';
    else if(a.kind==='wish')text='何をいただくか考えているところなのかな。ふふっ、楽しみだね。';
    else if(a.kind==='food'&&a.foods.length>1)text='ふふっ、いくつか料理の名前が出てきたね。組み合わせを考えるのも面白いものだ。';
    else if(a.kind==='food'&&q.id==='meal')text=foodReplies[a.foods[0]]||window.edelFood?.reply(a.foods[0])||'ふふっ、食事の話を聞いていると献立を考えたくなるね。';
    else if(a.kind==='food')text=window.edelFood?.reply(a.foods[0])||'なるほど。ふふっ、料理の好みを聞くのは興味深いね。';
   }else if(q.id==='day'&&!/[？?]|じゃない|ではない|わけでは|なかった|楽しくない|嬉しくない/.test(s)){
    if(/疲れ|つかれ|辛い|つらい|大変|しんど|悲し/.test(s))text='そうか……大変だったのかな。今は少しひと息つけるといいね。';
    else if(/楽しかった|楽しい|嬉しかった|嬉しい|うれしい|良かった|よかった/.test(s))text='ふふっ、良いことがあったのかな。君の話を聞けて嬉しいよ。';
   }
   if(!text)text=a.kind==='question'?'おや、私への質問かな？ ふふっ、まだ上手に答えられないこともあるんだ。':'ふふっ、話してくれてありがとう。まだその答えを十分に理解できていないかもしれないね。';
   rule+=':'+(broad?'category:'+mealCategory(s):a.kind);
  }
  // All answers are local: never interpolate raw user text, even into the fallback.
  let line={text,rule,fragments:[rule],mode:'talk',tag:'reply',engine:VERSION,topic:'対話',emotion:'warm',privateLine:true,replyLine:true,thought:false};
  if(policy?.ban(line)){line={...line,text:'ふふっ、答えてくれてありがとう。',rule:'reply:fallback',fragments:['reply:fallback']};if(policy.ban(line))return null;}
  return line;
 }
 const starters=['今日は何を食べたのかな？','今日はどんな一日だったかな？','お腹は空いているかい？'];
 function starter(c,kind,history,r=Math.random,policy){
  if(kind!=='talk'||c.night||c.sleeping||r()>=.12)return null;
  const pool=starters.map((text,i)=>({text,rule:'question:starter:'+i,fragments:['question:starter:'+i],mode:'talk',tag:'question',engine:VERSION,topic:'交流',emotion:'curious',thought:false})).filter(x=>!history.some(h=>h.text===x.text)&&!policy?.ban(x));
  return pool.length?pool[Math.floor(r()*pool.length)]:null;
 }
 return {VERSION,question,analyze,respond,starter,normalize,beefFocus,italianFood,contextualReply,mealCategory,mealCategoryReply,catalog:()=>[...yes,...choices,...free].map(([id,text])=>({id,text}))};
})();
