'use strict';
(() => {
 const c=window.gameTitleCatalog,card=window.gamePlayerCard,rankNames=['','デフォルト ☆','レギュラー ☆☆','レア ☆☆☆','達成 ☆☆☆☆','スーパーレア ☆☆☆☆☆','猛者 虹色☆'];
 function create(root,book,preview,onChange=()=>{}){
  let owned=new Set(),unknown=new Set(),progress={},values=['','','',''];const selects=[];
  const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
  root.replaceChildren();
  for(let i=0;i<4;i++){const label=el('label','称号 '+(i+1)),s=el('select');s.setAttribute('aria-label','称号 '+(i+1));s.onchange=()=>{values[i]=s.value;draw();onChange();};label.append(s);root.append(label);selects.push(s);}
  const filters=el('div');filters.className='title-book-filters';const search=el('input');search.placeholder='称号を検索';search.setAttribute('aria-label','称号検索');const rank=el('select');rank.append(new Option('全ランク','0'));for(let i=1;i<=6;i++)rank.append(new Option(rankNames[i],String(i)));const state=el('select');state.append(new Option('すべて','all'),new Option('獲得済み','owned'),new Option('未獲得','locked'),new Option('未確認','unknown'));filters.append(search,rank,state);const count=el('p'),list=el('div'),more=el('button','さらに表示');more.type='button';more.className='quiet';book.replaceChildren(filters,count,list,more);let limit=40;
  function source(t){const q=progress[t.id];if(q)return q.count+' / '+q.need+(q.available<q.need?'（現行対象 '+q.available+' 種）':'');return ({default:'初期解放',beta:'指定期間中の匿名登録',veteran:'指定期間中のプロフィール承認',upload_menu:'料理写真の承認 '+t.need+' 件',upload_mochi:'もちフォトの承認 '+t.need+' 件',limited:'期間限定メニューの写真承認',hall:'猛者展示室の承認',legacy:'旧称号'})[t.source]||'未取得';}
  function renderBook(){const matches=Object.values(c).filter(t=>(rank.value==='0'||String(t.rank)===rank.value)&&(!search.value||t.name.includes(search.value))&&(state.value==='all'||(state.value==='owned'&&owned.has(t.id))||(state.value==='locked'&&!owned.has(t.id)&&!unknown.has(t.id))||(state.value==='unknown'&&unknown.has(t.id)))).sort((a,b)=>a.rank-b.rank);count.textContent='獲得 '+owned.size+' / '+Object.keys(c).length+' 種類'+(unknown.size?'（未確認 '+unknown.size+'）':'')+' ／ 表示 '+matches.length+' 件';list.replaceChildren();for(const t of matches.slice(0,limit)){const row=el('div');row.className='title-book-row';row.append(card.titleLine([t.id]),el('small',(owned.has(t.id)?'獲得済み':unknown.has(t.id)?'未確認':'未獲得')+' ／ '+rankNames[t.rank]+' ／ '+source(t)));list.append(row);}more.hidden=matches.length<=limit;}
  for(const e of [search,rank,state])e.addEventListener('input',()=>{limit=40;renderBook();});more.onclick=()=>{limit+=40;renderBook();};
  function draw(){preview.replaceChildren(card.titleLine(values.filter(Boolean)));}
  function set(ids,p={},initial=[],unconfirmed=[]){owned=new Set(ids.filter(id=>Object.hasOwn(c,id)));unknown=new Set(unconfirmed.filter(id=>Object.hasOwn(c,id)&&!owned.has(id)));progress=p;values=Array.from({length:4},(_,i)=>owned.has(initial[i])?initial[i]:'');for(let i=0;i<4;i++){const s=selects[i];s.replaceChildren(new Option('装備しない',''));for(let r=1;r<=6;r++){const group=el('optgroup');group.label=rankNames[r];for(const t of Object.values(c))if(t.rank===r&&owned.has(t.id))group.append(new Option(t.name,t.id));if(group.children.length)s.append(group);}s.value=values[i];}draw();renderBook();}
  return {set,get:()=>values.filter(Boolean)};
 }
 window.gameTitlePicker={create};
})();