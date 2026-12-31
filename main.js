'use strict';

const $ = id => document.getElementById(id);
const KEY = 'izumi_yoshinoya_v002';

let data, dialogue, visits = [],
    currentProposal = null,
    editingId = null,
    formProposal = null,
    formProposalItems = [],
    formProposalMode = 'single',
    formProposalService = null,
    formProposalSnapshot = null,
    lastLine = null,
    storageWarning = '';

const pick = array =>
  array[Math.floor(Math.random() * array.length)];

const node = (tag, text, className) => {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
};

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};

const menuById = id =>
  data.menus.find(m => m.id === id);

let privateMeta=[],privatePhotoJob=0,privatePhotoUrls=new Set();
let visitSaving=false;
const visitPhotoDrafts=new Map();
const photoNote=s=>$('visit-photo-status').textContent=s;
function discardRowPhotos(row){const d=visitPhotoDrafts.get(row);if(!d)return;for(const p of d.files)URL.revokeObjectURL(p.url);visitPhotoDrafts.delete(row);}
function discardVisitPhotos(){for(const row of visitPhotoDrafts.keys())discardRowPhotos(row);}
function hasVisitPhotos(){return [...visitPhotoDrafts.values()].some(d=>d.files.length);}
function mayReplaceVisit(){return !visitSaving&&(!hasVisitPhotos()||confirm('添付した未保存の写真を取り消しますか？'));}

const photoVisitIds=()=>new Set(privateMeta.filter(p=>p.kind==='meal').filter(p=>visits.some(v=>v.id===p.visitId&&v.items.some(i=>i.menuId===p.menuId))).map(p=>p.visitId));
let extraMealPoints=0;
const friendship = () =>
  visits.reduce((sum, v) =>
    sum + 10 + (
      window.menuCourses.adopted(v)
      ? 5 : 0
    ), 0)+5*photoVisitIds().size+extraMealPoints+(window.newYear27?.friendshipPoints?.()||0);

const level = () =>
  Math.floor(friendship() / 100) + 1;


// Status

function status(message = '') {
  $('status').textContent =
    [message, storageWarning].filter(Boolean).join('\n');

  $('status').hidden = !$('status').textContent;
}


// Save data

function loadVisits() {
  try {
    const raw = localStorage.getItem(KEY);

    if (raw) {
      const value = JSON.parse(raw);

      if (!Array.isArray(value.visits)) {
        throw new Error('invalid save');
      }

      visits = value.visits;
    }

  } catch (e) {
    storageWarning =
      '保存データを読み込めません。既存データ保護のため、この状態では保存できません。';

    console.error(e);
    return false;
  }

  return true;
}

let canSave = true;

function persist(next) {
  if (!canSave) {
    status('保存できません。');
    return false;
  }

  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        version: 1,
        visits: next
      })
    );

    visits = next;
    return true;

  } catch (e) {
    status('保存に失敗しました。入力内容はそのままです。');
    return false;
  }
}


// Character portrait

function showPortrait(path) {
  window.characterStage.setPortrait(path);
}


// Dialogue

function speak(trigger, vars = {}) {

  window.edelMind?.clearQuestion();
  const special = trigger === 'secret_negidaku';
  $('character-stage').dataset.emotion='neutral';

  const protectedLine=!['talk','greeting'].includes(trigger);
  const candidates = dialogue.groups.flatMap(g =>
    (g.minLevel || 1) <= level()
      ? g.lines.filter(l =>
          l.trigger === trigger &&
          (l.minLevel || 1) <= level() &&
          (!l.menuId || l.menuId === vars.menuId) && (protectedLine||(!window.edelPolicy?.ban({text:l.text.replaceAll('{menu}',vars.menu||''),rule:'written:'+l.id})&&window.edelMind?.allowed(l.text.replaceAll('{menu}',vars.menu||''),{mode:trigger,rule:'written:'+l.id})!==false))
        ).map(l => ({ g, l }))
      : []
  );

  const specific =
    candidates.filter(x => x.l.menuId);

  const pool =
    specific.length ? specific : candidates;

  const other =
    pool.filter(x => x.l.id !== lastLine);

  const eligiblePool=special ? pool : (other.length ? other : pool);
  const chosen = protectedLine?pick(eligiblePool):(window.edelPolicy?.pick(eligiblePool,Math.random,x=>({text:x.l.text.replaceAll('{menu}',vars.menu||''),rule:'written:'+x.l.id}))||pick(eligiblePool));

  if (!chosen) {
    if(!protectedLine&&window.edelMind?.alternative(trigger))return;
    const text = trigger === 'proposal' ? `今日は「${vars.menu}」なんてどうだい？` : '…';
    if(!protectedLine&&window.edelPolicy?.ban({text}))return;
    showPortrait(null);
    window.characterStage.speak(text, {chant:special});
    if(!$('home').hidden&&!document.hidden)window.edelMind?.record(text,{mode:trigger,protected:protectedLine});
    return;
  }

  lastLine = chosen.l.id;

  const text = chosen.l.text.replaceAll('{menu}', vars.menu || '');
  const meta={mode:trigger,rule:'written:'+chosen.l.id,protected:protectedLine};
  const portrait=window.edelPortraits?.choose(text,meta,chosen.g.portrait)||chosen.g.portrait;
  showPortrait(portrait);
  window.characterStage.speak(text, {chant:special,thought:window.edelDialogue?.question(text,meta)?false:undefined});
  if(!$('home').hidden&&!document.hidden)window.edelMind?.record(text,{...meta,portrait});
}


// Navigation
function setRecordMode(mode){
  if(!['yoshi','eatout','home'].includes(mode))return;
  $('yoshi-records').hidden=mode!=='yoshi';
  $('extra-records').hidden=mode==='yoshi';
  if(mode!=='yoshi'){
    $('extra-records').open=true;
    $('extra-record-title').textContent=mode==='home'?'自炊の記録':'他店外食の記録';
  }
  document.querySelectorAll('[data-meal-record]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mealRecord===mode)));
}
function switchRecordMode(mode){
  if(visitSaving)return;
  if(mode!=='yoshi'&&!window.extraMealsUI.selectMode(mode))return;
  setRecordMode(mode);
}
function setDictionaryMode(mode){
  $('yoshi-dictionary').hidden=mode!=='yoshi';
  $('extra-dictionary').hidden=mode!=='extra';
  if(mode==='extra')$('extra-dictionary').open=true;
  document.querySelectorAll('[data-meal-dictionary]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mealDictionary===mode)));
  if(mode==='yoshi')renderDictionaryPhotos();
  else {clearPrivatePhotos();window.gameMenuPhotos?.clear('dictionary');}
}
document.querySelectorAll('[data-meal-record]').forEach(b=>b.onclick=()=>switchRecordMode(b.dataset.mealRecord));
document.querySelectorAll('[data-meal-dictionary]').forEach(b=>b.onclick=()=>setDictionaryMode(b.dataset.mealDictionary));

function showPage(id) {
  if(visitSaving)return;
  if(id!=='home')window.characterStage?.leave();

  document.querySelectorAll('.page')
    .forEach(el => {
      el.hidden = el.id !== id;
    });

  document.querySelectorAll('nav button')
    .forEach(b => {
      if (b.dataset.page === id) {
        b.setAttribute('aria-current', 'page');
      } else {
        b.removeAttribute('aria-current');
      }
    });

  if(id==='dictionary'){
    window.gameMenuPhotos?.clear('proposal');
    document.querySelectorAll('#menu-list figure[data-menu-id]').forEach(el=>window.gameNoImage?.reset(el));
    renderDictionaryPhotos();
  } else {
    clearPrivatePhotos();
    window.gameMenuPhotos?.clear('dictionary');
    if(id==='home')renderProposalPhotos();else window.gameMenuPhotos?.clear('proposal');
  }
  window.edelMind?.navigate();
  window.scrollTo(0, 0);
}


// Friendship and statistics

function updateStats() {

  const pts = friendship();

  $('level').textContent =
    `友好度 Lv.${level()}`;

  $('points').textContent =
    `${pts % 100} / 100`;

  $('friend-progress').value =
    pts % 100;

  $('visit-count').textContent =
    `${visits.length} 回`;

  $('menu-count').textContent =
    `${new Set(
      visits.flatMap(v =>
        v.items.map(i => i.menuId)
      )
    ).size} 種類`;
}


window.addEventListener('edel:newyear27-received',updateStats);

// Menu dictionary

let dictionaryPhotoTimer=null;
const dictionaryOpened=new Set();
function clearPrivatePhotos(){privatePhotoJob++;for(const u of privatePhotoUrls)URL.revokeObjectURL(u);privatePhotoUrls.clear();}
function renderDictionary() {
  clearPrivatePhotos();
  const list=$('menu-list'),search=$('dictionary-search'),q=search.value.trim();
  window.gameMenuPhotos?.clear('dictionary');
  list.replaceChildren();
  const counts=new Map();
  visits.forEach(v=>v.items.forEach(i=>counts.set(i.menuId,(counts.get(i.menuId)||0)+i.qty)));
  const done=items=>items.filter(x=>(counts.get(x.menu.id)||0)>0).length;
  const groups=window.gameMenuPresentation.groups(data.menus);
  const all=groups.flatMap(g=>g.items),total=done(all);
  const photographed=new Set(privateMeta.filter(p=>p.kind==='meal').map(p=>p.menuId));
  $('private-photo-progress').textContent='マイ写真：'+all.filter(x=>photographed.has(x.menu.id)).length+' / '+all.length+' 種類';
  $('dictionary-progress').textContent='全登録メニューの実食：'+total+' / '+all.length+' 種類（'+Math.floor(total/all.length*100)+'%）';
  $('dictionary-progress-bar').max=all.length;
  $('dictionary-progress-bar').value=total;
  function details(key,label,summary){
    const el=node('details',undefined,'catalog-group');
    const title=node('summary',undefined,'catalog-summary');
    title.append(node('strong',label),node('small',summary));
    el.append(title);
    el.open=!!q||dictionaryOpened.has(key);
    el.addEventListener('toggle',()=>{
      if(!el.isConnected)return;
      if(!q){if(el.open)dictionaryOpened.add(key);else dictionaryOpened.delete(key);}
      if(!$('dictionary').hidden){
        clearTimeout(dictionaryPhotoTimer);
        dictionaryPhotoTimer=setTimeout(renderDictionaryPhotos,80);
      }
    });
    return el;
  }
  let shown=0;
  for(const group of groups){
    const families=group.families.filter(f=>window.gameMenuPresentation.matches(f,group,q));
    if(!families.length)continue;
    const cat=details('c:'+group.id,group.label,done(group.items)+' / '+group.items.length+' 種類');
    cat.classList.add('catalog-category');
    for(const family of families){
      const f=details('f:'+group.id+':'+family.id,family.label,done(family.items)+' / '+family.items.length+(family.items.length>1?' サイズ':' 種類'));
      f.classList.add('catalog-family');
      for(const {menu:m,label} of family.items){
        shown++;
        const card=node('article',undefined,'panel menu-card catalog-entry');
        const title=node('div',undefined,'between');
        const n=counts.get(m.id)||0;
        title.append(node('h3',label),node('small',n?'実食済み':'未実食'));
        card.append(title,node('p',m.active?'販売中（仮）':m.availabilityNote?'販売状況未確認':'販売終了','muted'),node('p','注文数：'+n+' 点'),node('p',window.menuBudget.label(m),'menu-price'),node('p','テイクアウト：'+window.menuService.price(m,'takeout'),'muted'));
        if(m.description)card.append(node('p',m.description));
        const photo=node('figure',undefined,'game-menu-photo');photo.hidden=true;photo.dataset.menuId=m.id;card.append(photo);
        const mine=$('dictionary-mode').value==='my';
        const community=node('a',mine?'自分の写真を見る・登録':'みんなの写真を見る・写真を投稿','quiet');community.href=(mine?'./local-gallery.html?menu=':'./community-photos.html?v=029&menu=')+encodeURIComponent(m.id);community.style.textAlign='center';card.append(community);
        f.append(card);
      }
      cat.append(f);
    }
    list.append(cat);
  }
  if(!shown)list.append(node('p','該当する商品がありません。','muted'));
  if(!$('dictionary').hidden)renderDictionaryPhotos();
}

function renderDictionaryPhotos(){
 clearTimeout(dictionaryPhotoTimer);
 if(!data||$('dictionary').hidden||$('yoshi-dictionary').hidden)return;
 const entries=[...$('menu-list').querySelectorAll('figure[data-menu-id]')].filter(el=>!el.closest('details:not([open])')).map(el=>({el,id:el.dataset.menuId,name:menuById(el.dataset.menuId)?.name||el.dataset.menuId}));
 if($('dictionary-mode').value==='public'){clearPrivatePhotos();window.gameMenuPhotos?.render('dictionary',entries);return;}
 window.gameMenuPhotos?.clear('dictionary');clearPrivatePhotos();const token=privatePhotoJob;
 for(const e of entries){e.el.replaceChildren();e.el.hidden=true;
  const row=privateMeta.filter(p=>p.kind==='meal'&&p.menuId===e.id).sort((a,b)=>(b.chosen||0)-(a.chosen||0)||b.created-a.created)[0];
  const valid=()=>token===privatePhotoJob&&!$('dictionary').hidden&&!$('yoshi-dictionary').hidden&&e.el.isConnected;
  if(!row){window.gameNoImage?.show(e,valid);continue;}
  window.privatePhotos.image(row.id).then(async b=>{if(!valid())return;if(!b)throw Error('missing');const u=URL.createObjectURL(b);privatePhotoUrls.add(u);const img=new Image();img.alt=e.name+'のマイ写真';img.src=u;await img.decode();if(!valid())return;const c=node('figcaption',e.name+' ／ マイ写真');e.el.replaceChildren(img,c);e.el.hidden=false;}).catch(()=>window.gameNoImage?.show(e,valid));
 }
}
function renderProposalPhotos(){
 const root=$('proposal-photos');window.gameMenuPhotos?.clear('proposal');root.replaceChildren();root.hidden=true;
 if(!currentProposal||$('home').hidden||$('proposal').hidden||!window.gameMenuPhotos)return;
 const entries=currentProposal.items.map(m=>{const el=node('figure',undefined,'game-menu-photo');el.hidden=true;root.append(el);return{el,id:m.id,name:m.name};});
 const settings=window.gameProposalImages,mode=settings?.mode()||'public';
 root.hidden=false;window.gameMenuPhotos.render('proposal',entries,{mode,source:mode==='personal'?settings?.source():null});
}
function clearProposalPhotos(){window.gameMenuPhotos?.clear('proposal');$('proposal-photos').replaceChildren();$('proposal-photos').hidden=true;}

// Visit history

function renderHistory() {

  const list = $('history');
  list.replaceChildren();

  if (!visits.length) {
    list.append(
      node(
        'p',
        'まだ来店記録はないよ。',
        'muted'
      )
    );
    return;
  }

  [...visits].reverse().forEach(v => {

    const card =
      node('article', undefined, 'panel');

    card.append(
      node(
        'h3',
        `${v.date}${v.store ? ' / ' + v.store : ''}`
      )
    );

    const items =
      node('ul', undefined, 'history-items');

    v.items.forEach(i =>
      items.append(
        node(
          'li',
          `${menuById(i.menuId)?.name || i.name || i.menuId} × ${i.qty}`
        )
      )
    );

    card.append(node('p', '利用方法：'+(window.menuService.names[v.service]||'未記録'),'muted'),items);

    if (v.review) {
      card.append(node('p', v.review));
    }

    if (
      window.menuCourses.adopted(v)
    ) {
      card.append(
        node('small', v.proposalMode && v.proposalMode !== 'single' ? (window.menuCourses.names[v.proposalMode]||'泉のコース')+'を採用' : '泉の提案を採用')
      );
    }

    const actions =
      node('div', undefined, 'history-actions');

    const edit =
      node('button', '編集', 'quiet');

    edit.type = 'button';

    edit.onclick = () => {
      if(!mayReplaceVisit())return;
      loadForm(v);
      setRecordMode('yoshi');
      showPage('records');
    };

    const del =
      node('button', '削除', 'quiet');

    del.type = 'button';

    del.onclick = () => {
      if(visitSaving)return;
      if(editingId===v.id&&!mayReplaceVisit())return;
      if (!confirm('この来店記録を削除する？')) {
        return;
      }

      if (persist(visits.filter(x => x.id !== v.id))) {

        if (editingId === v.id) {
          loadForm();
        }

        refresh();
        speak('greeting');
        status('記録を削除しました。');
      }
    };

    const photos=node('a','料理写真（任意）','quiet');photos.href='./local-gallery.html?visit='+encodeURIComponent(v.id);actions.append(edit, del, photos);
    if(window.hallRecords?.eligible(v)){const hall=node('a','猛者展示室へ応募','quiet');hall.href='./hall.html?v=035&visit='+encodeURIComponent(v.id)+'#post';actions.append(hall);}
    card.append(actions);
    list.append(card);
  });
}


async function refreshPrivate(){try{privateMeta=await window.privatePhotos.list();if(data)refresh();}catch(e){console.warn('Private photo storage unavailable',e);}}
window.addEventListener('pageshow',e=>{if(e.persisted&&data)refreshPrivate();});
function refresh() {
  updateStats();
  renderDictionary();
  renderHistory();
}


function option(value, text) {
  const o = node('option', text);
  o.value = value;
  return o;
}


// Per-item, optional private photo attachments. Files remain in memory until the visit is saved.
function attachVisitPhotos(row,select){
 const el=node('div',undefined,'order-photo-attach'),label=node('label','料理写真（任意）'),input=node('input'),hint=node('p',undefined,'muted'),preview=node('div',undefined,'order-photo-previews');
 input.type='file';input.accept='image/*';input.multiple=true;input.setAttribute('aria-label','この商品の料理写真を選択');
 label.append(input);el.append(label,hint,preview);
 let menu=select.value;
 function refresh(){
  input.disabled=visitSaving||!select.value;
  const files=visitPhotoDrafts.get(row)?.files||[];
  hint.textContent=select.value?(files.length?files.length+' 枚を添付中（来店保存時に登録）':'写真を選択・撮影できます。最大5枚、各20MBまで。'):'先に商品を選択してください。';
  preview.replaceChildren();
  for(const p of files){const fig=node('div',undefined,'order-photo-preview'),img=node('img'),del=node('button','取り消す','quiet');img.src=p.url;img.alt=p.file.name;del.type='button';del.disabled=visitSaving;del.onclick=()=>{if(visitSaving)return;const d=visitPhotoDrafts.get(row);if(!d)return;d.files=d.files.filter(x=>x!==p);URL.revokeObjectURL(p.url);if(!d.files.length)visitPhotoDrafts.delete(row);refresh();};fig.append(img,del);preview.append(fig);}
 }
 select.addEventListener('change',()=>{if(visitPhotoDrafts.get(row)?.files.length&&!confirm('商品を変更すると添付した写真を取り消します。よろしいですか？')){select.value=menu;return;}discardRowPhotos(row);menu=select.value;input.value='';refresh();});
 input.addEventListener('change',()=>{
  if(visitSaving||!select.value)return;
  const d=visitPhotoDrafts.get(row)||{menuId:select.value,files:[],refresh};
  let rejected=0;
  for(const file of Array.from(input.files||[])){
   if(!file.size||file.size>20*1024*1024||(file.type&&!file.type.startsWith('image/'))||d.files.length>=5){rejected++;continue;}
   if(d.files.some(p=>p.file.name===file.name&&p.file.size===file.size&&p.file.lastModified===file.lastModified))continue;
   d.files.push({file,url:URL.createObjectURL(file)});
  }
  if(d.files.length)visitPhotoDrafts.set(row,d);
  input.value='';refresh();photoNote(rejected?'一部の写真を添付できませんでした。商品ごとに5枚、各20MB以下の画像を選んでください。':'写真を添付しました。まだ公開・送信はされていません。');
 });
 refresh();return {el,refresh};
}

// Order item

function addItem(id = '', qty = 1) {

  const row =
    node('div', undefined, 'order-row');

  const select = node('select');

  select.setAttribute('aria-label', '商品');
  select.required = true;

  select.append(option('', '商品を選択'));

  data.menus
    .filter(m => m.active || m.id === id)
    .forEach(m =>
      select.append(option(m.id, m.name + ' / ' + window.menuService.price(m,$('visit-service').value)))
    );

  if (id && !menuById(id)) {
    select.append(option(id, id + '（旧商品）'));
  }

  select.value = id;

  const amount = node('input');

  amount.type = 'number';
  amount.min = '1';
  amount.max = '99';
  amount.step = '1';
  amount.value = qty;
  amount.required = true;

  amount.setAttribute('aria-label', '数量');

  const remove = node('button', '×');

  remove.type = 'button';

  remove.setAttribute(
    'aria-label',
    '商品を削除'
  );

  remove.onclick = () => {
    if(visitSaving)return;
    if(visitPhotoDrafts.get(row)?.files.length&&!confirm('この商品の未保存写真も取り消しますか？'))return;
    discardRowPhotos(row);
    if ($('order-items').children.length > 1) {
      row.remove();
    } else {
      select.value = '';
      amount.value = 1;
      attach.refresh();
    }
  };

  row.append(select, amount, remove);
  const attach=attachVisitPhotos(row,select);
  row.append(attach.el);
  $('order-items').append(row);
}


// Visit form

function loadForm(v = null, proposal = null) {

  discardVisitPhotos();
  window.inlineReview.reset('visit-inline-review');
  photoNote('');
  editingId = v?.id || null;

  formProposalItems = v
    ? (Array.isArray(v.proposalItems) ? v.proposalItems : v.proposalId ? [{menuId:v.proposalId,qty:1}] : [])
    : proposal ? proposal.items.map(m=>({menuId:m.id,qty:1})) : [];
  formProposalMode = v?.proposalMode || proposal?.mode || 'single';
  formProposalSnapshot = v?.proposalSnapshot || proposal?.snapshot || null;
  formProposalService = v ? (v.proposalService || null) : (proposal?.service || null);
  $('visit-service').value = v ? (['dinein','takeout'].includes(v.service)?v.service:'unknown') : (proposal?.service || $('meal-service').value || 'dinein');
  formProposal = formProposalMode==='single' ? (formProposalItems[0]?.menuId || null) : null;

  $('visit-date').value =
    v?.date || today();

  $('visit-date').max = today();

  $('store').value = v?.store || '';
  $('review').value = v?.review || '';

  $('order-items').replaceChildren();

  if (v) {
    v.items.forEach(i =>
      addItem(i.menuId, i.qty)
    );
  } else {
    if(formProposalItems.length)formProposalItems.forEach(i=>addItem(i.menuId,i.qty));
    else addItem();
  }

  $('adopted-info').hidden = !formProposalItems.length;
  $('adopted-info').textContent = formProposalItems.length
    ? '提案：'+formProposalItems.map(i=>menuById(i.menuId)?.name||i.menuId).join('＋')+'（全品を実際に注文した場合に採用として記録）' : '';

  $('save-visit').textContent =
    editingId ? '変更を保存' : '来店を保存';

  $('cancel-edit').hidden = !editingId;
}


// Menu proposal
function readBudget(){return window.menuBudget.parse($('budget-enabled').checked,$('budget-limit').value);}
function serviceMenus(){return window.menuService.menus(data.menus,$('meal-service').value);}
function proposalPlan(limit){return window.menuCourses.prepare(serviceMenus(),$('proposal-mode').value,$('category').value,limit,id=>window.menuPreferences.allows(id));}
function clearProposal(){currentProposal=null;$('proposal').hidden=true;clearProposalPhotos();}
function updateBudget(){
 const enabled=$('budget-enabled').checked,mode=$('proposal-mode').value,service=$('meal-service').value;
 $('price-guide').textContent=service==='takeout'?'持ち帰り税込参考価格。公式価格を確認済みの商品だけが対象です。店舗・時期・提供時間で異なります。':'店内税込参考価格。店舗・時期・サイズで異なります。朝食・店舗限定品は提供条件をご確認ください。';
 $('budget-limit').disabled=!enabled;
 for(const o of $('category').options)o.disabled=mode==='casual'&&['side','plate'].includes(o.value);
 if(mode==='casual'&&['side','plate'].includes($('category').value))$('category').value='main';
 $('course-guide').textContent=mode==='casual'?'主食1品＋副菜1〜2品。カテゴリは主食の種類です。':mode==='full'?'全カテゴリから3〜5品。カテゴリ指定時は最低1品が該当します。無理に完食する必要はありません。':'選んだカテゴリから1品を提案します。';
 const b=readBudget(),plan=b.ok?proposalPlan(b.limit):null;
 $('budget-info').textContent=!b.ok?'1〜1,000,000円の整数を入力してください。':(mode==='single'?'提案対象：':'コースの起点候補：')+plan.count+'種類'+(enabled?'（予算内）':'');
 if(currentProposal){
  const available=new Set(window.menuBudget.pool(serviceMenus(),'all',b.limit,id=>window.menuPreferences.allows(id)).map(m=>m.id));
  const anchor=window.menuBudget.pool(serviceMenus(),$('category').value,b.limit,id=>window.menuPreferences.allows(id));
  if(!b.ok||currentProposal.mode!==mode||currentProposal.service!==service||!window.menuCourses.fits(currentProposal.items,b.limit)||!currentProposal.items.every(m=>available.has(m.id))||!anchor.some(m=>m.id===currentProposal.items[0].id)){clearProposal();speak('greeting');}
  else renderProposalPrice(b.limit);
 }
}
function renderProposalPrice(limit){
 const p=currentProposal;
 $('proposal-price').textContent=p.mode==='single'?window.menuService.price(p.items[0],p.service):'合計：'+window.menuBudget.yen(p.price)+'（'+(p.service==='takeout'?'持ち帰り':'店内')+'税込参考価格）';
 $('proposal-remaining').textContent=limit===null?'':'予算残り：'+window.menuBudget.yen(limit-p.price);
 $('proposal-remaining').hidden=limit===null;
}
function draw(){
 const b=readBudget();
 if(!b.ok){clearProposal();speak('greeting');status('予算を1〜1,000,000円の整数で入力してください。');return;}
 const p=proposalPlan(b.limit).draw(Math.random);
 if(!p){clearProposal();speak('greeting');status('条件に合う提案がありません。予算・カテゴリ・食事制限を確認してください。');return;}
 status();p.service=$('meal-service').value;p.snapshot={at:new Date().toISOString(),service:p.service,items:p.items.map(m=>({menuId:m.id,name:m.name,price:Number.isInteger(m.price)?m.price:null}))};currentProposal=p;$('proposal-name').textContent=p.name;
 $('proposal-service').textContent=window.menuService.names[p.service];
 const list=$('proposal-items');list.replaceChildren();list.hidden=p.mode==='single';
 if(p.mode!=='single')p.items.forEach(m=>list.append(node('li',m.name+'　'+window.menuBudget.yen(m.price))));
 renderProposalPrice(b.limit);$('proposal').hidden=false;renderProposalPhotos();
 const event=window.menuCourses.event(p.items);
 speak(event?'secret_negidaku':p.service==='takeout'?'takeout':p.mode==='single'?'proposal':'course_'+p.mode,{menu:p.name,menuId:event?'omori_negidaku_gyoku':p.items[0].id});
 if(event)$('line').scrollIntoView({block:'start',behavior:'instant'});
}

// Save visit

async function saveVisit(e) {

  e.preventDefault();
  if(visitSaving)return;

  const combined = new Map();

  for (const row of $('order-items').children) {

    const id =
      row.querySelector('select').value;

    const qty =
      Number(row.querySelector('input').value);

    if (
      !id ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > 99
    ) {
      status('商品と数量を確認してください。');
      return;
    }

    combined.set(
      id,
      (combined.get(id) || 0) + qty
    );
  }

  if ([...combined.values()].some(q => q > 99)) {
    status('同じ商品の合計数量は99以下にしてください。');
    return;
  }

  const old =
    visits.find(v => v.id === editingId);

  const record = {
    id: editingId || crypto.randomUUID(),

    date: $('visit-date').value,
    store: $('store').value.trim(),
    review: $('review').value.trim(),

    proposalId: formProposal,
    proposalItems: formProposalItems.map(i=>({...i})),
    proposalMode: formProposalMode,
    service: $('visit-service').value,
    proposalService: formProposalService,
    proposalSnapshot: formProposalSnapshot,

    items: [...combined].map(([menuId, qty]) => ({
      menuId,
      qty,

      name:
        menuById(menuId)?.name ||
        old?.items.find(i => i.menuId === menuId)?.name ||
        menuId
    }))
  };

  const next = editingId
    ? visits.map(v =>
        v.id === editingId ? record : v
      )
    : [...visits, record];

  // Save the visit before attaching photos, keeping its ID stable for retries.
  const pending=[...visitPhotoDrafts.entries()].filter(([row,d])=>row.isConnected&&combined.has(d.menuId)&&row.querySelector('select').value===d.menuId);
  if (!persist(next)) {photoNote('来店記録を保存できませんでした。添付写真はそのままです。');return;}
  const submission=window.inlineReview.read('visit-inline-review');
  let saved=0,failed=0,submitted=0,sendFailed=0,sendError='';
  if(pending.length){
    visitSaving=true;
    const controls=[...$('visit-form').querySelectorAll('button,input,select,textarea')].map(el=>[el,el.disabled]);
    for(const [el] of controls)el.disabled=true;
    $('save-visit').textContent='写真を保存中…';
    try{
      for(const [row,d] of pending){
        for(const p of [...d.files]){
          photoNote('写真を保存中…（'+(saved+failed+1)+' 枚目）');
          let meta;
          try{meta=await window.privatePhotos.save(p.file,{kind:'meal',menuId:d.menuId,visitId:record.id});d.files=d.files.filter(x=>x!==p);URL.revokeObjectURL(p.url);saved++;}catch(e){failed++;console.warn('Visit photo save failed',e);}
          if(meta&&submission){
            if(sendError){sendFailed++;continue;}
            photoNote('公開審査へ送信中…');
            try{await window.inlineReview.photo('meal',d.menuId,await window.privatePhotos.image(meta.id),submission);submitted++;}
            catch(e){sendFailed++;sendError=String(e.message||e);}
          }
        }
        if(!d.files.length)visitPhotoDrafts.delete(row);
      }
      await refreshPrivate();
    }finally{
      visitSaving=false;
      for(const [el,disabled] of controls)el.disabled=disabled;
      for(const [,d] of pending)d.refresh();
    }
    if(failed){
      editingId=record.id;$('save-visit').textContent='変更を保存・写真を再試行';$('cancel-edit').hidden=false;
      photoNote('来店記録は保存済み。写真 '+saved+' 枚保存、'+failed+' 枚失敗。空き容量・画像形式を確認して再試行してください。失敗した写真だけ残しています。'+(submission?' 公開審査申請 '+submitted+' 枚、未確認・未送信 '+sendFailed+' 枚。'+sendError:''));
      refresh();return;
    }
  }
  loadForm();
  clearProposal();
  refresh();
  showPage('home');
  speak('record');
  status('来店記録を保存しました。'+(saved?' マイ図鑑に写真 '+saved+' 枚を登録しました。':'')+(submission?(pending.length?' 公開審査申請 '+submitted+' 枚（まだ非公開）、未確認・未送信 '+sendFailed+' 枚。'+sendError:' 公開申請には新しく添付した写真が必要です。'):' 端末内保存のみ。'));
}


// Export

async function exportRecords() {
  let extraMeals;
  try{extraMeals=await window.extraMeals.list();}catch{status('他店外食・自炊記録を読み込めないため、書き出しを中止しました。');return;}

  const blob = new Blob(
    [
      JSON.stringify({
        version: 2,
        visits,
        extraMeals:extraMeals.map(({hasPhoto,...r})=>r)
      }, null, 2)
    ],
    {
      type: 'application/json'
    }
  );

  const href = URL.createObjectURL(blob);

  const a = node('a');

  a.href = href;
  a.download = `izumi-records-${today()}.json`;

  document.body.append(a);
  a.click();
  a.remove();

  setTimeout(
    () => URL.revokeObjectURL(href),
    1000
  );
}


// JSON loader

async function getJSON(path) {

  const res = await fetch(
    path,
    { cache: 'no-cache' }
  );

  if (!res.ok) {
    throw new Error(
      `${path}: HTTP ${res.status}`
    );
  }

  return res.json();
}


// Initialization

async function init() {

  try {

    [data, dialogue] = await Promise.all([
      getJSON('./data/menus.json?v=023'),
      getJSON('./data/dialogue.json?v=040a')
    ]);

    if (
      !Array.isArray(data.categories) ||
      !Array.isArray(data.menus) ||
      !Array.isArray(dialogue.groups)
    ) {
      throw new Error('JSON structure');
    }

    canSave = loadVisits();
    window.gameProposalImages?.init(data.menus,()=>{if(!$('home').hidden)renderProposalPhotos();});
    $('proposal-image-shortcut').onclick=()=>{const id=currentProposal?.items?.[0]?.id;showPage('other');if(id)window.gameProposalImages?.selectMenu(id);$('proposal-image-settings').scrollIntoView({block:'start'});};
    await window.extraMealsUI.init({onChange:pts=>{extraMealPoints=pts;updateStats();},onProposal:()=>showPage('records'),onMode:setRecordMode});

window.menuPreferences.init(data, updateBudget);

    $('category').append(
      option('all', '全メニュー'),
      option('main', 'メイン料理のみ')
    );

    data.categories.forEach(c =>
      $('category').append(
        option(c.id, c.name)
      )
    );

    $('budget-enabled').addEventListener('change', updateBudget);
    $('budget-limit').addEventListener('input', updateBudget);
    $('category').addEventListener('change', updateBudget);
    $('proposal-mode').addEventListener('change', updateBudget);
    $('meal-service').addEventListener('change', updateBudget);
    $('visit-service').addEventListener('change',()=>{
      for(const row of $('order-items').children){for(const opt of row.querySelector('select').options){const m=menuById(opt.value);if(m)opt.textContent=m.name+' / '+window.menuService.price(m,$('visit-service').value);}}
    });
    updateBudget();
    loadForm();
    $('dictionary-search').addEventListener('input',renderDictionary);
    $('dictionary-mode').addEventListener('change',renderDictionary);
    refresh();
    refreshPrivate();
    const page=location.hash.slice(1);
    if(['records-eatout','records-home'].includes(page)){switchRecordMode(page==='records-home'?'home':'eatout');showPage('records');}
    else if(page==='dictionary-extra'){setDictionaryMode('extra');showPage('dictionary');}
    else if(['dictionary','records','mochi','other'].includes(page))showPage(page);
    window.edelMind.init({
      level,
      facts:now=>window.edelMemories?.facts(visits,id=>menuById(id)?.name||null,v=>window.menuCourses.adopted(v),now),
      emit:(text,meta)=>{const stage=$('character-stage');stage.dataset.emotion=meta.emotion||'neutral';const portrait=window.edelPortraits?.choose(text,meta,window.edelLife?.resolvePortrait(meta.emotion,level())||null)||null;showPortrait(portrait);window.characterStage.speak(text,{thought:window.edelDialogue?.question(text,meta)?false:meta.thought});window.edelMind.record(text,{...meta,portrait:portrait||window.edelPortraits?.DEFAULT||null});},
      replay:(text,meta)=>{const stage=$('character-stage');stage.dataset.emotion=meta.emotion||'neutral';const base=window.edelLife?.resolvePortrait(meta.emotion,level())||null;showPortrait(window.edelPortraits?.choose(text,meta,base)||base);window.characterStage.speak(text,{thought:false});},
      fallback:()=>speak('talk')
    });
    if(!$('home').hidden)window.edelMind.generate('greeting');else speak('greeting');

    $('draw').disabled = false;
    $('talk').disabled = false;
    $('save-visit').disabled = !canSave;

    $('talk').onclick =
      () => {if(window.edelMind.isSleeping()){window.edelMind.generate('talk');return;}if(!window.characterStage.finish())window.edelMind.generate('talk');};

    $('draw').onclick = draw;

    $('accept').onclick = () => {

      if (!currentProposal || !mayReplaceVisit()) return;

      if (
        editingId &&
        !confirm('編集中の記録を閉じて新しい来店を入力する？')
      ) {
        return;
      }

      loadForm(null, currentProposal);
      setRecordMode('yoshi');
      showPage('records');
    };

    $('add-item').onclick =
      () => addItem();

    $('cancel-edit').onclick =
      () => {if(mayReplaceVisit())loadForm();};

    window.inlineReview.bind('visit-inline-review');
    $('visit-form').onsubmit = saveVisit;

    $('export').onclick = exportRecords;

    status();

  } catch (e) {

    console.error(e);

    status(
      'データを読み込めませんでした。dataフォルダのファイル名とJSONの書式を確認してください。'
    );
  }
}


document.querySelectorAll('nav button')
  .forEach(b => {
    b.onclick = () => showPage(b.dataset.page);
  });

document.addEventListener('visibilitychange',()=>{
 if(document.hidden){clearPrivatePhotos();window.gameMenuPhotos?.clear('proposal');window.gameMenuPhotos?.clear('dictionary');}
 else if(data){refreshPrivate();if(!$('home').hidden)renderProposalPhotos();}
});
init();
