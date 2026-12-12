'use strict';
window.edelNewsAdmin=(function adminNewsFactory(){
 const categories={goods:'グッズ',live:'ライブ・イベント',music:'音楽',media:'配信・番組',menu:'メニュー',campaign:'キャンペーン',other:'その他'};
 const states={draft:'下書き',verified:'確認済み',published:'公開',ended:'終了',corrected:'訂正中',canceled:'取消'};
 const fields=['source_url','title','summary','solo_line','talk_line','category','published_on','event_start','event_end','reservation_start','reservation_end','expires_at','priority'];
 const timeFields=['event_start','event_end','reservation_start','reservation_end','expires_at'];
 function mount(doc,rpc){
  const $=id=>doc.getElementById(id),el=(t,s)=>{const e=doc.createElement(t);if(s!==undefined)e.textContent=s;return e;};
  const f=k=>$('news-'+k);let active=false,busy=false,epoch=0,offset=0,selected=null;
  const candidates=window.edelNewsCandidates?.mount(doc,x=>{if(!active||busy)return;if((selected||fields.some(k=>!['category','priority'].includes(k)&&f(k).value))&&!confirm('現在の入力を破棄して新規候補を入力しますか？'))return;edit(null);f('source_url').value=x.url;f('category').value=x.source==='yoshinoya'?'menu':'goods';$('news-admin-form').scrollIntoView({block:'start'});say('候補URLを入力しました。公式記事を確認し、タイトル・要約・発表日・期限を入力してください。');});
  const say=s=>$('news-admin-status').textContent=s;
  const localTime=v=>v?new Date(Date.parse(v)+9*3600000).toISOString().slice(0,16):'';
  const controls=()=>{for(const e of $('news-admin').querySelectorAll('button,input,select,textarea'))e.disabled=busy;};
  function preview(){for(const k of ['solo','talk']){const v=f(k+'_line').value.trim();$('news-line-preview-'+k).textContent=(k==='solo'?'独り言：':'話しかけ：')+(v||'（分類別のセリフを使用）');}}
  for(const k of ['solo_line','talk_line'])f(k).addEventListener('input',preview);
  function edit(x){selected=x||null;for(const k of fields)f(k).value=x?(timeFields.includes(k)?localTime(x[k]):String(x[k]??'')):(k==='category'?'goods':k==='priority'?'1':'');$('news-admin-edit-title').textContent=x?'編集：'+states[x.status]+' ／ 版 '+x.revision:'新規登録';preview();}
  function collect(){const x={};for(const k of fields){const v=f(k).value.trim();x[k]=timeFields.includes(k)?(v?v+':00+09:00':null):k==='priority'?Number(v):v;}return x;}
  function error(e){return String(e?.message||'処理に失敗しました').slice(0,200);}
  function draw(rows,job){
   const root=$('news-admin-list');root.replaceChildren();if(!rows.length)root.append(el('p','登録されたニュースはありません。'));
   for(const x of rows){
    const p=el('article');p.className='panel';const expired=Date.parse(x.expires_at)<=Date.now()||x.event_end&&Date.parse(x.event_end)<=Date.now()||x.reservation_end&&Date.parse(x.reservation_end)<=Date.now();
    p.append(el('strong',(states[x.status]||x.status)+(expired?' ／ 期限切れ':'')+' ／ '+x.title),el('p',x.summary),el('small','発表 '+x.published_on+' ／ 表示期限 '+localTime(x.expires_at)+' JST ／ 版 '+x.revision));
    for(const [k,label] of [['solo_line','独り言'],['talk_line','話しかけ']])if(x[k]){const line=el('p',label+'：'+x[k]);line.style.whiteSpace='pre-wrap';p.append(line);}
    const link=el('a','一次情報を確認');if(/^https:\/\/(?:www\.lovelive-anime\.jp|lovelive-anime\.jp|www\.yoshinoya\.com|yoshinoya\.com|e-shop\.yoshinoya\.com)\/[^\s#]+$/.test(x.source_url)){link.href=x.source_url;link.target='_blank';link.rel='noopener noreferrer';p.append(link);}
    const btn=(label,fn)=>{const b=el('button',label);b.type='button';b.className='quiet';b.onclick=()=>{if(active&&!busy&&job===epoch)fn();};p.append(b);};
    btn('編集',()=>{edit(x);$('news-admin-form').scrollIntoView({block:'start'});});
    if(!expired&&['draft','corrected','verified'].includes(x.status))btn('一次情報を確認済みにする',()=>void action(x,'verify','公式ページの内容・発表日・期限・要約と、創作セリフが誤解を招かないことを確認しましたか？'));
    if(!expired&&x.status==='verified')btn('公開する',()=>void action(x,'publish','このニュースを全プレイヤー向けに公開しますか？'));
    if(['published','verified','corrected','draft'].includes(x.status)){btn('終了',()=>void action(x,'end','掲載を終了しますか？'));btn('取消',()=>void action(x,'cancel','告知を取り消しますか？'));}root.append(p);
   }
   $('news-admin-prev').hidden=offset===0;$('news-admin-next').hidden=rows.length<50;
  }
  async function load(){
   if(!active||busy)return;
   busy=true;const job=++epoch;controls();say('取得中…');
   try{const rows=await rpc('edel_news_admin_list_v047',{p_offset:offset});if(!Array.isArray(rows))throw Error('Invalid rows');if(active&&job===epoch){draw(rows,job);candidates?.registered(rows);say(rows.length+'件表示');}}
   catch(e){if(active&&job===epoch){$('news-admin-list').replaceChildren();say('取得できません。EM-07 SQL・権限を確認してください：'+error(e));}}
   finally{if(job===epoch){busy=false;controls();}}
  }
  async function action(x,act,msg){if(!confirm(msg))return;const job=epoch;busy=true;controls();try{if(await rpc('edel_news_admin_action_v047',{p_id:x.id,p_expected:x.revision,p_action:act})!==true)throw Error('更新競合');if(active&&job===epoch){edit(null);busy=false;await load();}}catch(e){if(job===epoch)say('更新できません：'+error(e));}finally{if(job===epoch){busy=false;controls();}}}
  $('news-admin-form').onsubmit=async e=>{
   e.preventDefault();if(!active||busy)return;
   const x=collect(),old=selected;
   if(old&&!confirm('編集すると公開が停止し、再確認・再公開が必要になります。保存しますか？'))return;
   const job=epoch;busy=true;controls();
   try{const custom=!!(x.solo_line||x.talk_line)||!!(old&&(Object.hasOwn(old,'solo_line')||Object.hasOwn(old,'talk_line')));
    if(!custom){delete x.solo_line;delete x.talk_line;}
    const id=await rpc(custom?'edel_news_admin_save_v084':'edel_news_admin_save_v047',{p_id:old?.id||null,p_expected:old?.revision||null,p_data:x});if(typeof id!=='string')throw Error('Invalid result');if(active&&job===epoch){candidates?.saved(x.source_url);edit(null);offset=0;busy=false;await load();}}
   catch(e){if(job===epoch)say('保存できません：'+error(e)+(/edel_news_admin_save_v084|PGRST202|schema cache/i.test(error(e))?'。専用セリフにはv084のSQL更新が必要です。':''));}
   finally{if(job===epoch){busy=false;controls();}}
  };
  $('news-admin-new').onclick=()=>edit(null);$('news-admin-refresh').onclick=()=>void load();$('news-admin-prev').onclick=()=>{offset=Math.max(0,offset-50);void load();};$('news-admin-next').onclick=()=>{offset+=50;void load();};
  return {show(){if(active)return;active=true;offset=0;edit(null);candidates?.show();void load();},hide(){if(!active)return;active=false;epoch++;busy=false;candidates?.hide();edit(null);$('news-admin-list').replaceChildren();say('');},refresh:load};
 }
 return {mount};
})();
