'use strict';
(() => {
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 async function load(reader,rows){
  const ids=[...new Set(rows.map(r=>r.photo_id).filter(id=>typeof id==='string'&&uuid.test(id)))].slice(0,20),out=new Map();
  if(!ids.length)return out;
  try{
   const r=await reader.rpc('photo_public_profiles_v038',{p_photo_ids:ids});
   if(r.error||!Array.isArray(r.data))return out;
   for(const x of r.data)if(ids.includes(x.photo_id)&&x.profile&&typeof x.profile==='object'&&typeof x.profile.name==='string'&&x.profile.name)out.set(x.photo_id,x.profile);
  }catch{/* Older SQL or a network error must not break the public gallery. */}
  return out;
 }
 function mount(root,row,profile,options={}){
  root.classList.add('photo-author');
  const label=document.createElement('small');label.textContent='投稿者';
  const wrap=document.createElement('div');
  root.replaceChildren(label,wrap);
  if(!profile){wrap.textContent=String(row.display_name||'名無し');return;}
  const card=window.gamePlayerCard,p=card.clean(profile,row.display_name);
  card.mount(wrap,p,row.display_name,options);
  if(p.titles.length){const title=document.createElement('div');title.className='photo-author-titles';title.append(card.titleLine(p.titles));root.append(title);}
 }
 window.gamePhotoAuthors={load,mount};
})();
