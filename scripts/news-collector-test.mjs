import {core} from './news-collector-core.mjs';
(function tests(c){
 const A=(x,m)=>{if(!x)throw Error(m)},[h,y]=c.sources,u='https://www.lovelive-anime.jp/hasunosora/news/detail.php?p=01_123',p='https://www.yoshinoya.com/wp-content/uploads/2026/12/123456/news_20261201.pdf',t=Date.UTC(2026,11,5);
 A(c.canonical('detail.php?p=01_123&x=1#top',h)===u,'canonical');
 A(c.canonical('https://www.lovelive-anime.jp.evil.example/news/01_123.html',h)===null,'evil host');
 A(c.canonical('https://www.lovelive-anime.jp@evil.example/news/01_123.html',h)===null,'userinfo');
 A(c.extract('<a href="detail.php?p=01_123">x</a><a href="detail.php?p=01_123&amp;a=1">dup</a><!--<a href="detail.php?p=01_999">--><script><a href="detail.php?p=01_999"></script>',h).join()===u,'extract/dedupe');
 A(c.extract('<a href="'+p+'#page=1">pdf</a>',y)[0]===p,'pdf');
 A(!c.allowed('User-agent: *\nDisallow: /hasunosora/','/hasunosora/news/'),'robots deny');
 A(c.allowed('User-agent: *\nDisallow:','/news/'),'robots allow');
 A(!c.allowed('<html>blocked</html>','/news/'),'robots invalid');
 const x=c.merge(null,{hasunosora:{state:'ok',urls:[u]}},t),z=c.merge(x,{hasunosora:{state:'ok',urls:[u,'https://www.lovelive-anime.jp/news/01_124.html']}},t+3600000);
 A(x.items[0].baseline&&z.items.length===2&&z.items.some(v=>!v.baseline),'baseline');
 A(c.merge(z,{hasunosora:{state:'failed',urls:[]}},t+7200000).items.length===2,'failure retention');
 A(c.merge(z,{},t+61*86400000).items.length===0,'retention expiry');return z;
})(core);console.log('collector tests passed');
