'use strict';
window.gameMochiRewards=(function rewardsFactory(items){
 const defaults=['izumi_smile','izumi_sleepy'];
 if(window.newYear27){
  const {name,src,owned}=window.newYear27;
  items.ny27={name,src,unlock:'2027年1月1日〜3日にアプリを開く'};
  if(owned())defaults.push('ny27');
 }
 function normalize(values){return [...new Set([...defaults,...(Array.isArray(values)?values.filter(x=>Object.hasOwn(items,x)):[])])];}
 async function read(client){if(!client)return {owned:defaults,ready:false};try{const r=await client.rpc('mochi_reward_self_v055');if(r.error||!Array.isArray(r.data))return {owned:defaults,ready:false};return {owned:normalize(r.data),ready:true};}catch{return {owned:defaults,ready:false};}}
 async function sessionClient(){if(!window.supabase)return null;try{const c=window.supabase.createClient('https://rependcvbsqttqfbflxq.supabase.co','sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'izumi-community-guest-v1'}});const s=await c.auth.getSession();if(s.error||!s.data.session)return null;const u=await c.auth.getUser();return !u.error&&u.data.user?.is_anonymous===true&&u.data.user.id===s.data.session.user.id?c:null;}catch{return null;}}
 function crop(img,box,doc){if(!box)return img;const [x,y,w,h]=box;if(img.naturalWidth!==768||img.naturalHeight!==768)return img;const c=doc.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h);return c;}
 return {items,defaults,normalize,read,sessionClient,crop};
})({"izumi_cry":{"name":"ふやけ泣きいずみもち","src":"./assets/profile-mochi/izumi_cry.png","unlock":"自己紹介が承認されると解放","crop":[202,357,345,201]},"izumi_gentle":{"name":"微笑みいずみもち","src":"./assets/profile-mochi/izumi_gentle.png","unlock":"画像投稿を1回完了すると解放","crop":[66,202,281,228]},"ceras":{"name":"セラスもち","src":"./assets/profile-mochi/ceras.png","unlock":"セラス初回チャレンジ成功で解放","crop":[358,232,343,234]},"izumi_edelfied":{"name":"Edeliedいずみもち","src":"./assets/profile-mochi/izumi_edelfied.png","crop":[222,221,313,230],"photoSrc":"./assets/profile-mochi/izumi_edelfied_photo.png","photoCrop":[258,221,277,230],"unlock":"公開コメント・返信が初めて承認されると解放"}});
