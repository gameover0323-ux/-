'use strict';
window.gameNotify074=(()=>{
 const storageKey='izumi-community-guest-v1';
 let client=null;
 async function account(){
  try{
   if(!localStorage.getItem(storageKey))return null;
   if(!client)client=window.supabase.createClient('https://rependcvbsqttqfbflxq.supabase.co','sb_publishable_uMJUgGny2Kc0ahmc7ZEgbQ_TF5vR5K1',{auth:{persistSession:true,autoRefreshToken:false,detectSessionInUrl:false,storageKey}});
   const s=await client.auth.getSession();if(s.error)throw s.error;
   if(!s.data.session||s.data.session.user?.is_anonymous!==true)return null;
   return client;
  }catch(e){throw e;}
 }
 async function rpc(c,n,p={}){const r=await c.rpc(n,p);if(r.error)throw r.error;return r.data;}
 const total=d=>Math.max(0,Number(d?.social)||0)+Math.max(0,Number(d?.contact)||0);
 const format=n=>n>99?'99+':String(n);
 return {account,rpc,total,format,storageKey};
})();