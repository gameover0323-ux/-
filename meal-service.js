'use strict';
window.menuService = (function serviceModule(){
 const B=window.menuBudget;
 const names={dinein:"店内飲食",takeout:"テイクアウト",unknown:"未記録"};
 function valid(m){return m.takeout?.available===true&&Number.isSafeInteger(m.takeout.price)&&m.takeout.price>0;}
 function menus(ms,service){return service==="takeout"?ms.filter(m=>m.active&&valid(m)).map(m=>({...m,price:m.takeout.price})):ms;}
 function price(m,service){
  if(service==="takeout")return valid(m)?B.yen(m.takeout.price)+"（持ち帰り税込参考価格）":m.takeout?.available===false?"持ち帰り不可":"持ち帰り価格未確認";
  if(service==="unknown")return "利用方法未記録";
  return B.label(m);
 }
 return {names,valid,menus,price};
})();
