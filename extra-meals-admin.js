'use strict';
window.extraMealAdmin={
 mount(document,rpc,onCounts){
  const $=id=>document.getElementById(id),el=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;};
  let epoch=0,offset=0,busy=false,active=false,urls=new Set();
  const root=$('extra-admin-list'),note=s=>$('extra-admin-status').textContent=s;
  const clear=()=>{epoch++;for(const u of urls)URL.revokeObjectURL(u);urls.clear();root.replaceChildren();offset=0;};
  const button=(s,fn)=>{const b=el('button',s);b.type='button';b.className='quiet';b.onclick=fn;return b;};
  function fields(a,r){a.append(el('h3',(r.mode==='eatout'?r.store+' ／ ':'自炊 ／ ')+r.name));for(const [k,v] of [['状態',r.state],['カテゴリ',r.category],['価格',r.price==null?'':r.price+'円'],['場所',r.location],['材料',r.ingredients],['レシピ',r.recipe],['説明・感想',r.review],['投稿名',r.displayName],['未対応通報',r.reports]])if(v!==undefined&&v!==null&&v!==''){const p=el('p',k+'：'+v);p.style.whiteSpace='pre-wrap';a.append(p);}}
  async function encode(b){const a=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s);}
  function decode(s){if(typeof s!=='string'||s.length>349528)throw Error('invalid image');const a=Uint8Array.from(atob(s),c=>c.charCodeAt(0));window.gamePhotoSafety.inspect(a);return new Blob([a],{type:'image/jpeg'});}
  function card(r,token){const a=el('details');a.className='panel';a.append(el('summary',(r.store||'自炊')+' ／ '+r.name+(r.reports?' ／ 通報 '+r.reports:'')+' ／ '+r.state));const content=el('div');a.append(content);fields(content,r);let safe=null,loading=false;
   const view=button('審査写真を読み込む',async()=>{if(loading||!active)return;loading=true;view.disabled=true;try{const raw=decode(await rpc('extra_meal_admin_image_v070',{p_id:r.id}));const b=await window.gamePhotoSafety.normalize(raw);const clean=await window.extraMeals.compress(b.blob);if(!active||token!==epoch||!a.isConnected)return;safe=clean;const u=URL.createObjectURL(clean);urls.add(u);const img=el('img');img.alt='審査写真';img.src=u;img.style.maxWidth='100%';content.prepend(img);view.remove();approve.disabled=false;}catch{view.disabled=false;view.textContent='写真を確認できません・再試行';}finally{loading=false;}});
   const decide=async(action)=>{if(busy||!active||token!==epoch||action==='approve'&&!safe)return;if(!confirm(action==='approve'?'本人撮影・権利・文章・個人情報を確認し、承認して公開しますか？':action==='reject'?'却下・非公開にして写真を削除しますか？':'通報を対応済みにしますか？'))return;busy=true;try{const result=await rpc('extra_meal_admin_decide_v070',{p_id:r.id,p_expected:r.updatedAt,p_action:action,p_image:action==='approve'?await encode(safe):null});if(result!==true)throw Error('decision');busy=false;await refresh();note('更新しました。');}catch{note('更新を確認できません。再読み込みしてください。');}finally{busy=false;}};
   const approve=button('承認して公開',()=>decide('approve'));approve.disabled=true;
   if(['pending','approved'].includes(r.state)){content.append(view);if(r.state==='pending')content.append(approve);content.append(button('却下・非公開',()=>decide('reject')));}
   if(r.reports>0)content.append(button('通報を対応済みにする',()=>decide('resolve')));return a;
  }
  async function page(){if(busy||!active)return;busy=true;const token=epoch;try{const rows=await rpc('extra_meal_admin_list_v070',{p_state:$('extra-admin-filter').value,p_offset:offset});if(token!==epoch||!active)return;for(const r of rows.slice(0,20))root.append(card(r,token));offset+=Math.min(20,rows.length);$('extra-admin-more').hidden=rows.length<=20;note(offset?'表示 '+offset+' 件':'対象なし');}catch{if(token===epoch)note('外食・自炊投稿のSQL設定、または接続を確認してください。');}finally{busy=false;}}
  async function refresh(){clear();$('extra-admin-more').hidden=true;await Promise.all([page(),onCounts?.()]);}
  $('extra-admin-refresh').onclick=()=>refresh();$('extra-admin-filter').onchange=()=>refresh();$('extra-admin-more').onclick=()=>page();
  return {show(){if(!active){active=true;void refresh();}},hide(){active=false;clear();},refresh};
 }
};