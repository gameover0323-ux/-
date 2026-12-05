'use strict';
/* EM-04: calendar + opt-in weather. See docs/EDEL_MIND_EM04.md for sources. */
window.edelWorld=(function worldFactory(birthdays,events,holidays){
 const VERSION='em04.1', HOUR=3600000, DAY=86400000;
 const dayKey=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
 const daySerial=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY;
 const delta=(now,m,d)=>{const a=daySerial(now),y=now.getFullYear();return [y-1,y,y+1].map(v=>Math.round(Date.UTC(v,m-1,d)/DAY-a)).sort((x,y)=>Math.abs(x)-Math.abs(y))[0];};
 const select=(a,r)=>a[Math.min(a.length-1,Math.floor(r()*a.length))];
 const birthdayLines=(id,name,offset,mode)=>{
  const solo=mode==='solo';
  if(id==='izumi'){
   if(offset>0)return solo?['もうすぐ私の誕生日か。ふふっ、どんな一日になるのかな。']:['もうすぐ私の誕生日なんだ。……ふふっ、少し面映ゆいね。'];
   if(offset<0)return solo?['昨日は私の誕生日だったね。ふふっ、また一年、大切に過ごすとしよう。']:['昨日は私の誕生日だったんだよ。ふふっ、これからもよろしく頼むよ。'];
   return solo?['おや、今日は私の誕生日だね。ふふっ……さて、どんな一日にしようかな。','誕生日か。自分のこととなると、少し面映ゆいね。']:['やぁ。今日は私の誕生日なんだ。ふふっ……こうして話せるのも嬉しいね。','おや、今日は私の誕生日だよ。せっかくだし、少し話していかないかい？'];
  }
  if(offset>0)return solo?[`もうすぐ${name}の誕生日だね。何か贈り物を考えてみようかな。`,`さて、${name}の誕生日も近いね。何が喜ばれるかな。`]:[`もうすぐ${name}の誕生日だよ。君ならどんな贈り物を選ぶかな？`,`ふふっ、${name}の誕生日が近いね。どんなお祝いがいいと思う？`];
  if(offset<0)return solo?[`昨日は${name}の誕生日だったね。新しい一年が良いものになるといいね。`]:[`昨日は${name}の誕生日だったね。ふふっ、素敵な一年になるといいね。`];
  if(id==='ceras')return solo?['今日はセラスの誕生日だね。ふふっ、どんな贈り物なら喜んでくれるかな。','セラスの誕生日か。さて、何か面白いお祝いを考えてみようかな。']:['やぁ。今日はセラスの誕生日だよ。ふふっ、どんなお祝いが似合うと思う？','今日はセラスの誕生日なんだ。君なら何を贈るかな？'];
  if(id==='sayaka')return solo?['今日はさやか先輩の誕生日だね。何かお礼の気持ちを伝えられるといいな。','さやか先輩の誕生日か。ふふっ、何をお贈りしようかな。']:['今日はさやか先輩の誕生日だよ。君ならどんなお祝いをするかな？','ふふっ、今日はさやか先輩の誕生日だね。素敵な一年になりますように。'];
  return solo?[`今日は${name}の誕生日だね。素敵な一日になるといいな。`,`ふふっ、${name}の誕生日か。どんなお祝いがいいかな。`]:[`やぁ。今日は${name}の誕生日だよ。君も一緒にお祝いしようじゃないか。`,`今日は${name}の誕生日だね。ふふっ、良い一年になるといいね。`];
 };
 function calendar(now,kind){
  const mode=kind==='solo'?'solo':'talk',solo=mode==='solo',day=dayKey(now),out=[];
  for(const [id,m,d,name] of birthdays){
   const k=delta(now,m,d);if(k>3||k< -1)continue;
   const phase=k===0?'today':k>0?'before':'after';
   out.push({key:`${day}:birthday:${id}:${phase}`,id:`birthday:${id}:${phase}`,topic:'誕生日',priority:k===0?100:k>0?60:40,lines:birthdayLines(id,name,k,mode)});
  }
  for(const [id,m,d,name,s,t,before,after] of events){
   const k=delta(now,m,d);if(k>before||k< -after)continue;
   const phase=k===0?'today':k>0?'before':'after';
   let text=k===0?(solo?s:t):k>0?(solo?`もうすぐ${name}か。ふふっ、どう過ごそうかな。`:`もうすぐ${name}だね。君は何か楽しみにしていることはあるかい？`):(solo?`昨日は${name}だったね。さて、次の楽しみを探そうかな。`:`昨日は${name}だったね。君はどんな一日を過ごしたんだい？`);
   out.push({key:`${day}:event:${id}:${phase}`,id:`event:${id}:${phase}`,topic:'行事',priority:k===0?85:k>0?45:30,lines:[text]});
  }
  // Exact published years only. Avoid guessing future statutory holidays.
  const holiday=(holidays[now.getFullYear()]||[]).find(x=>x[0]===`${now.getMonth()+1}-${now.getDate()}`);
  if(holiday&&holiday[1]!=='元日'){
   const name=holiday[1];let lines=solo?[`今日は${name}か。いつもとは少し違う過ごし方を考えてみようかな。`]:[`今日は${name}だね。君はどんなふうに過ごすつもりかな？`];
   if(name==='スポーツの日')lines=solo?['今日はスポーツの日だね。少し身体を動かすのもいいかな。']:['今日はスポーツの日だね。君はどんな運動が好きなんだい？'];
   if(name==='文化の日')lines=solo?['今日は文化の日か。音楽や本をじっくり楽しむのもいいね。']:['今日は文化の日だね。君はどんな音楽や物語に惹かれるかな？'];
   out.push({key:`${day}:holiday:${name}`,id:`holiday:${name}`,topic:'祝日',priority:70,lines});
  }
  return out;
 }
 const codeGroup=n=>[0,1].includes(n)?'clear':[2,3].includes(n)?'cloud':[45,48].includes(n)?'fog':[51,53,55,56,57,61,63,65,66,67,80,81,82].includes(n)?'rain':[71,73,75,77,85,86].includes(n)?'snow':[95,96,99].includes(n)?'thunder':null;
 function parseWeather(payload,received){
  const c=payload?.current,u=payload?.current_units;
  if(!c||!u||u.temperature_2m!=='°C'||!Number.isFinite(c.temperature_2m)||c.temperature_2m< -90||c.temperature_2m>65||!Number.isInteger(c.weather_code)||!codeGroup(c.weather_code)||typeof c.time!=='string')return null;
  // Request timezone=GMT, Unix timestamps would require separate validation.
  const t=Date.parse(c.time+'Z');
  if(!Number.isFinite(t)||t>received+15*60000||received-t>2*HOUR)return null;
  return {temp:Math.round(c.temperature_2m),group:codeGroup(c.weather_code),at:t,received};
 }
 function weatherLine(w,kind,now,r){
  if(!w||!Number.isFinite(w.at)||now.getTime()-w.at>2*HOUR||w.at>now.getTime()+15*60000)return null;
  const solo=kind==='solo',t=w.temp;
  const a={
   clear:solo?['晴れているらしいね。少し散歩でもしたくなるなぁ。','晴れのようだね。ふふっ、気分も晴れやかになるね。']:['この辺りは晴れているようだよ。君はどこかへ出かけるのかな？','晴れのようだね。ふふっ、気持ちよく過ごせるといいね。'],
   cloud:solo?['曇り空のようだね。こんな日はゆっくり考え事をするのもいいかな。']:['この辺りは曇りのようだよ。君は今日はどう過ごすんだい？'],
   rain:solo?['雨が降っているようだね。こんな日は温かい飲み物もいいかな。','雨か……。雨音を聞きながら本を読むのも悪くないね。']:['雨のようだよ。出かけるなら傘を忘れずにね。','この辺りは雨らしいね。ふふっ、屋内でのんびりするのもいいじゃないか。'],
   snow:solo?['雪が降っているらしいね。温かい料理が恋しくなるなぁ。']:['雪のようだよ。出かけるなら足元には気をつけるんだよ。'],
   fog:solo?['霧が出ているようだね。遠くの景色が霞むのも不思議なものだ。']:['霧が出ているようだよ。外を歩くなら周囲に気を配ってね。'],
   thunder:solo?['雷の可能性があるらしいね。今日は屋内で過ごすのが良さそうだ。']:['雷の可能性があるようだよ。外にいるなら安全な場所で過ごしてね。']
  };
  const thermal=t<=5?(solo?`この辺りは${t}度らしいね。温かい味噌汁が恋しくなるなぁ。`:`この辺りは${t}度らしいよ。暖かくして過ごすんだよ。`):t>=30?(solo?`この辺りは${t}度か……。涼しいところでひと息つきたいね。`:`この辺りは${t}度らしいよ。無理せず水分補給も忘れないようにね。`):(solo?`この辺りの気温は${t}度くらいか。さて、今日は何を着ようかな。`:`この辺りの気温は${t}度くらいらしいね。君は過ごしやすいと感じるかな？`);
  return select([...(a[w.group]||[]),thermal],r);
 }
 function choose(c,kind,now,history,seen,w,r=Math.random){
  if(c.sleeping||c.night)return null;
  const ms=now.getTime(),day=dayKey(now),recent=new Set(history.slice(0,30).map(x=>x.text)),last=Number(seen.lastWorld||0);
  if(last&&ms>=last&&ms-last<5*60000)return null;
  const candidates=calendar(now,kind).filter(x=>!seen[x.key]&&x.lines.some(t=>!recent.has(t)&&!window.edelPolicy?.ban({text:t,rule:x.id,fragments:[x.id]}))).sort((a,b)=>b.priority-a.priority);
  const x=candidates[0];
  if(x&&(x.priority>=70||r()<.55)){
   const text=select(x.lines.filter(t=>!recent.has(t)&&!window.edelPolicy?.ban({text:t,rule:x.id,fragments:[x.id]})),r);
   return {text,tag:'world:calendar',topic:x.topic,rule:x.id,fragments:[x.id],engine:VERSION,mode:kind,emotion:'bright',worldKey:x.key,condition:{date:day,period:c.period},thought:false};
  }
  if(w&&(!seen.lastWeather||ms-seen.lastWeather>=HOUR)&&r()<.18){
   const text=weatherLine(w,kind,now,r);if(text&&!recent.has(text)&&!window.edelPolicy?.ban({text,rule:'weather:'+w.group,fragments:['weather:'+w.group]}))return {text,tag:'world:weather',topic:'天気',rule:'weather:'+w.group,fragments:['weather:'+w.group],engine:VERSION,mode:kind,emotion:'curious',worldKey:'weather',condition:{period:c.period},thought:false};
  }
  return null;
 }
 function mark(seen,line,now){
  const key=line.worldKey,ms=now.getTime(),day=dayKey(now),out={};
  for(const [k,v] of Object.entries(seen||{}))if(k==='lastWorld'||k==='lastWeather'||k.startsWith(day+':'))out[k]=v;
  out.lastWorld=ms;if(key==='weather')out.lastWeather=ms;else if(typeof key==='string')out[key]=ms;
  return out;
 }
 // Deliberately no GPS, raw/rounded coordinate or weather cache persistence. Only explicit opt-in is stored.
 function createWeatherUI(doc,nav,fetcher,storage,clock=()=>Date.now()){
  const $=id=>doc.getElementById(id),KEY='izumi_edel_weather_optin_v1';
  let enabled=false,weather=null,busy=false,lastAttempt=0,job=0,controller=null;
  try{enabled=storage.getItem(KEY)==='yes';}catch{}
  const status=t=>{if($('mind-weather-status'))$('mind-weather-status').textContent=t;};
  function setEnabled(v){
   enabled=!!v;try{storage.setItem(KEY,enabled?'yes':'no');}catch{}
   if(!enabled){job++;controller?.abort();controller=null;busy=false;weather=null;lastAttempt=0;status('天気連動はOFFです。');}
   else status('位置情報を使って天気を取得できます。');
  }
  function load(manual=false){
   if(!enabled||busy||doc.hidden||!nav.geolocation)return;
   const now=clock();if(lastAttempt&&now-lastAttempt<(manual?60000:HOUR))return;
   lastAttempt=now;busy=true;const id=++job;
   status('周辺の天気を確認しています…');
   nav.geolocation.getCurrentPosition(async pos=>{
    if(id!==job||!enabled||doc.hidden){if(id===job)busy=false;return;}
    // Approx. 0.1 degree grid; do not expose location in any text/history.
    const lat=Math.round(pos.coords.latitude*10)/10,lon=Math.round(pos.coords.longitude*10)/10;
    if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180){busy=false;status('位置情報を取得できませんでした。');return;}
    const ctrl=new AbortController();controller=ctrl;const timeout=setTimeout(()=>ctrl.abort(),10000);
    try{
     const q=new URLSearchParams({latitude:String(lat),longitude:String(lon),current:'temperature_2m,weather_code',temperature_unit:'celsius',timezone:'GMT'});
     const res=await fetcher('https://api.open-meteo.com/v1/forecast?'+q,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
     if(!res.ok)throw Error('weather HTTP');
     const data=parseWeather(await res.json(),clock());if(!data)throw Error('weather invalid');
     if(id===job&&enabled&&!doc.hidden){weather=data;status('周辺の天気を取得しました（Open-Meteo・推定値）。');}
    }catch{if(id===job&&enabled){weather=null;status('天気を取得できませんでした。通常の会話を続けます。');}}
    finally{clearTimeout(timeout);if(id===job){busy=false;controller=null;}}
   },()=>{if(id===job){busy=false;weather=null;status('位置情報の許可がないか、取得できませんでした。通常の会話を続けます。');}},{enableHighAccuracy:false,timeout:10000,maximumAge:300000});
  }
  async function auto(){
   if(!enabled||doc.hidden||busy||!nav.permissions?.query)return;
   try{const p=await nav.permissions.query({name:'geolocation'});if(p.state==='granted'&&enabled&&!doc.hidden)load(false);else if(p.state==='denied'){weather=null;status('位置情報が許可されていません。');}}catch{}
  }
  function init(){
   const box=$('mind-weather-enabled'),button=$('mind-weather-refresh');if(!box||!button)return;
   box.checked=enabled;button.disabled=!enabled||!nav.geolocation;
   box.onchange=()=>{setEnabled(box.checked);button.disabled=!enabled||!nav.geolocation;};
   button.onclick=()=>load(true);
   status(enabled?'天気連動はONです。取得ボタンで確認できます。':'天気連動はOFFです。');
   void auto();
  }
  function get(){return enabled&&weather&&clock()-weather.at<=2*HOUR&&clock()>=weather.received?weather:null;}
  function pause(){job++;controller?.abort();controller=null;busy=false;}
  return {init,auto,get,pause,setEnabled,load};
 }
 return {VERSION,birthdays,events,holidays,calendar,parseWeather,choose,mark,weatherLine,createWeatherUI};
})([
  [
    "sayaka",
    1,
    13,
    "さやか先輩"
  ],
  [
    "mion",
    1,
    27,
    "紫輪みおんさん"
  ],
  [
    "kosuzu",
    2,
    28,
    "小鈴さん"
  ],
  [
    "kaho",
    5,
    22,
    "花帆先輩"
  ],
  [
    "kozue",
    6,
    15,
    "梢先輩"
  ],
  [
    "ceras",
    6,
    26,
    "セラス"
  ],
  [
    "maika",
    8,
    19,
    "マイカさん"
  ],
  [
    "rurino",
    8,
    31,
    "瑠璃乃先輩"
  ],
  [
    "hime",
    9,
    24,
    "姫芽さん"
  ],
  [
    "ginko",
    10,
    20,
    "吟子さん"
  ],
  [
    "aoi",
    11,
    7,
    "葵さん"
  ],
  [
    "tsuzuri",
    11,
    17,
    "綴理先輩"
  ],
  [
    "izumi",
    12,
    1,
    "私"
  ],
  [
    "megumi",
    12,
    20,
    "慈先輩"
  ]
],[
  [
    "newyear",
    1,
    1,
    "元日",
    "明けましておめでとう。今年も実りのある一年にしたいね。",
    "明けましておめでとう！ 今年もよろしく頼むよ。",
    0,
    0
  ],
  [
    "valentine",
    2,
    14,
    "バレンタイン",
    "ふふっ、チョコレートの包みを選ぶのも楽しそうだね。",
    "今日はバレンタインだね。君はどんなチョコレートが好みかな？",
    2,
    0
  ],
  [
    "hina",
    3,
    3,
    "ひな祭り",
    "ひな祭りか。彩りの綺麗な食卓もいいね。",
    "今日はひな祭りだね。季節のお菓子を楽しむのもいいんじゃないかな？",
    0,
    0
  ],
  [
    "white",
    3,
    14,
    "ホワイトデー",
    "贈り物のお返しには、何を選ぶと喜ばれるかな。",
    "今日はホワイトデーだね。君ならどんな贈り物を選ぶんだい？",
    1,
    0
  ],
  [
    "april",
    4,
    1,
    "エイプリルフール",
    "ふふっ……何か愉快な冗談を考えてみようかな。",
    "やぁ。今日はエイプリルフールだね。ふふっ、私を驚かせるつもりかい？",
    0,
    0
  ],
  [
    "tanabata",
    7,
    7,
    "七夕",
    "短冊に願いを書くとしたら、何がいいかな。",
    "今日は七夕だね。君なら短冊にどんな願いを書くんだい？",
    2,
    0
  ],
  [
    "halloween",
    10,
    31,
    "ハロウィン",
    "仮装か……。お化けの仮装だけは、遠慮しておこうかな。",
    "ハロウィンだね。……おや、まさか君も私を驚かせるつもりかい？",
    3,
    0
  ],
  [
    "eve",
    12,
    24,
    "クリスマスイブ",
    "クリスマスイブか。温かい料理を囲むのもいいものだね。",
    "やぁ、今日はクリスマスイブだね。君はどう過ごすんだい？",
    0,
    0
  ],
  [
    "christmas",
    12,
    25,
    "クリスマス",
    "ふふっ、クリスマスには少し特別な食卓を考えてみたくなるね。",
    "メリークリスマス！ ふふっ、今日は君と何を楽しもうか。",
    7,
    1
  ],
  [
    "yearend",
    12,
    31,
    "大晦日",
    "今年もいろいろなことがあったね。さて、来年はどんな一年になるかな。",
    "今年もお疲れ様。ふふっ、来年も一緒に楽しもうじゃないか。",
    2,
    0
  ]
],{
  "2026": [
    [
      "1-1",
      "元日"
    ],
    [
      "1-12",
      "成人の日"
    ],
    [
      "2-11",
      "建国記念の日"
    ],
    [
      "2-23",
      "天皇誕生日"
    ],
    [
      "3-20",
      "春分の日"
    ],
    [
      "4-29",
      "昭和の日"
    ],
    [
      "5-3",
      "憲法記念日"
    ],
    [
      "5-4",
      "みどりの日"
    ],
    [
      "5-5",
      "こどもの日"
    ],
    [
      "5-6",
      "振替休日"
    ],
    [
      "7-20",
      "海の日"
    ],
    [
      "8-11",
      "山の日"
    ],
    [
      "9-21",
      "敬老の日"
    ],
    [
      "9-22",
      "国民の休日"
    ],
    [
      "9-23",
      "秋分の日"
    ],
    [
      "10-12",
      "スポーツの日"
    ],
    [
      "11-3",
      "文化の日"
    ],
    [
      "11-23",
      "勤労感謝の日"
    ]
  ],
  "2027": [
    [
      "1-1",
      "元日"
    ],
    [
      "1-11",
      "成人の日"
    ],
    [
      "2-11",
      "建国記念の日"
    ],
    [
      "2-23",
      "天皇誕生日"
    ],
    [
      "3-21",
      "春分の日"
    ],
    [
      "3-22",
      "振替休日"
    ],
    [
      "4-29",
      "昭和の日"
    ],
    [
      "5-3",
      "憲法記念日"
    ],
    [
      "5-4",
      "みどりの日"
    ],
    [
      "5-5",
      "こどもの日"
    ],
    [
      "7-19",
      "海の日"
    ],
    [
      "8-11",
      "山の日"
    ],
    [
      "9-20",
      "敬老の日"
    ],
    [
      "9-23",
      "秋分の日"
    ],
    [
      "10-11",
      "スポーツの日"
    ],
    [
      "11-3",
      "文化の日"
    ],
    [
      "11-23",
      "勤労感謝の日"
    ]
  ]
});
