// 로비에서 아무 창도 없을 때만 우리 다른 게임을 알려요
(()=>{const $=i=>document.getElementById(i);
PROMO.webHost({me:'pu',
 lobby:()=>{try{return !!document.querySelector("#map")&&!!document.querySelector("nav")&&!location.hash.replace(/^#(home)?$/,"")&&!document.querySelector(".dim,[role=dialog],[role=alertdialog]")}catch(e){return false}},
 lang:()=>(l=>{l=(l||'ko').toLowerCase();return /^ko/.test(l)?'ko':/^ja/.test(l)?'ja':/^zh-(hant|tw|hk)/.test(l)?'zh-Hant':/^zh/.test(l)?'zh-Hans':'en'})(document.documentElement.lang)})})();
