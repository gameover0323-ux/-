'use strict';
// Budget is a filter on reference menu prices, not a guarantee of the final bill.
window.menuBudget = (() => {
  const known = m => Number.isSafeInteger(m?.price) && m.price > 0;
  const yen = n => n.toLocaleString('ja-JP') + '円';
  const label = m => known(m)
    ? yen(m.price) + (m.priceUnit && m.priceUnit !== '通常' ? '（' + m.priceUnit + '）' : '') + (m.priceHistorical ? '・販売当時の参考価格' : '・店内税込参考価格')
    : '価格未確認';
  function parse(enabled, value){
    if(!enabled)return {ok:true,limit:null};
    const s=String(value).trim();
    if(!/^\d+$/.test(s))return {ok:false,limit:null};
    const n=Number(s);
    return Number.isSafeInteger(n)&&n>=1&&n<=1000000 ? {ok:true,limit:n} : {ok:false,limit:null};
  }
  function pool(menus, category, limit, allowed){
    return menus.filter(m=>m.active && allowed(m.id) &&
      (category==='all' || (category==='main' ? ['bowl','set','curry','morning','limited'].includes(m.category) && m.id!=='sundubu_single' : m.category===category)) &&
      (limit===null || (known(m)&&!m.priceHistorical&&m.price<=limit)));
  }
  return {known,yen,label,parse,pool};
})();
