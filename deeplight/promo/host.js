// 로비에서 아무 창도 없을 때만 우리 다른 게임을 알려요
(()=>{const $=i=>document.getElementById(i);
PROMO.webHost({me:'ds',
 lobby:()=>{const h=$('homeScreen'),o=$('overlay'),s=$('cSheet');return!!(h&&h.checkVisibility&&h.checkVisibility()&&(!o||o.hidden)&&(!s||s.hidden)&&!document.querySelector('dialog[open]')&&!document.documentElement.classList.contains('ffBoot'))},
 lang:()=>{try{return ffLanguage}catch(e){return 'ko'}}})})();
