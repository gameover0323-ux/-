'use strict';
(() => {
 const key='edel.newyear2027.received';
 const start=Date.parse('2027-01-01T00:00:00+09:00');
 const end=Date.parse('2027-01-04T00:00:00+09:00');
 const rewards=[
  ['新年',2],['あけましておめでとう',2],['謹賀新年',3],['あけおめ',4],['お年玉',5]
 ];
 const name='新年ようちかもち2027', src='./assets/profile-mochi/ny27.png';
 const owned=()=>{try{return localStorage.getItem(key)==='1';}catch{return false;}};
 const friendshipPoints=()=>owned()?100:0;
 const notifyFriendship=()=>window.dispatchEvent(new Event('edel:newyear27-received'));
 window.newYear27={owned,rewards,name,src,friendshipPoints};
 const gallery=document.getElementById('event-gallery');
 if(!gallery)return;
 const lines=[
  'やぁ、あけましておめでとう！　新しい年の最初に、こうして君と顔を合わせられて嬉しいよ。',
  'さて、お正月といえば鏡餅だね。<br>ささやかなお祝いをしているようだ。<br>存分眺めておくれよ。',
  'ようもちの上にちかもち、その上にみかん。見事なバランスじゃないか！　……おっと、二人とも。そのまま跳ねるのは待っておくれ。',
  'この子たちと、私からのお年玉を君に。今年も一緒に、おいしいものをたくさん食べに行こうじゃないか！'
 ];
 const ranks=['','','レギュラー','レア','達成','スーパーレア'];
 const dialog=document.createElement('dialog');
 dialog.setAttribute('aria-labelledby','ny27-heading');
 dialog.style.cssText='width:min(92vw,420px);max-height:90dvh;padding:0;border:1px solid #d6ac61;border-radius:20px;background:#fffaf0;color:#342622';
 dialog.innerHTML=`<div style="padding:18px;background:linear-gradient(145deg,#fff5da,#fffdf8);text-align:center">
  <small style="color:#9e3021;letter-spacing:.18em">令和九年　◆　迎春</small>
  <h2 id="ny27-heading" style="margin:6px 0;color:#8a251d">泉からの新年のご挨拶</h2>
  <img alt="${name}" width="208" height="208" style="height:min(25dvh,208px);width:auto">
  <div style="text-align:left;border-top:1px solid #dbbf84;padding:12px 0;line-height:1.7" aria-live="polite"></div>
  <footer style="display:flex;gap:8px"><button class="quiet">閉じる</button><button class="primary" style="flex:1">次へ</button></footer></div>`;
 const [close,next]=dialog.querySelectorAll('button'), body=dialog.querySelector('[aria-live]');
 const replay=document.createElement('button');
 replay.className='quiet';replay.type='button';replay.textContent='🎍 新年のご挨拶 2027（再生）';
 function show(i=0){
  if(!owned())return;
  dialog.querySelector('img').src=src;
  if(i<lines.length){
   body.innerHTML=`<strong>桂城 泉</strong>　<small>${i+1} / ${lines.length}</small><br>${lines[i]}`;
   next.textContent=i===lines.length-1?'お年玉を見る':'次へ';
   next.onclick=()=>show(i+1);
  }else{
   body.innerHTML=`<strong>${name}</strong><br>もちアイコン・もちフォト素材・称号5種を獲得済み<br>友好度 +100pt（Lv.1分）
   <div style="margin:10px 0">${rewards.map(([text,rank])=>`<div><small>${ranks[rank]}　</small><span class="title-rank title-rank-${rank}">${text}</span></div>`).join('')}</div>
   <a href="./mochi-studio.html?v=ny27">もちフォト</a> ／ <a href="./player-profile.html?v=ny27">プロフィール</a> ／ <a href="./titles.html?v=ny27">称号図鑑</a>`;
   next.textContent='もう一度';next.onclick=()=>show();
  }
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
 }
 close.onclick=()=>dialog.close();
 replay.onclick=()=>show();
 let timer;
 function check(){
  clearTimeout(timer);
  const now=Date.now();
  if(document.hidden)return;
  if(owned()){
   if(!replay.isConnected)gallery.append(replay);
   return;
  }
  if(now<start){
   timer=setTimeout(check,Math.min(start-now+50,86400000));
   return;
  }
  if(now>=end)return;
  try{localStorage.setItem(key,'1');}
  catch{
   const note=document.getElementById('ny27-error')||document.createElement('p');
   note.id='ny27-error';note.textContent='お年玉を保存できません。ブラウザの保存設定と空き容量を確認して期間中に開き直してください。';
   document.getElementById('home').prepend(note);return;
  }
  document.getElementById('ny27-error')?.remove();
  notifyFriendship();
  gallery.append(replay);show();
 }
 document.body.append(dialog);
 document.addEventListener('visibilitychange',check);
 window.addEventListener('pageshow',check);
 window.addEventListener('storage',e=>{if(e.key===key){notifyFriendship();if(owned())check();}});
 check();
})();
