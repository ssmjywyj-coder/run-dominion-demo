// 로비에서 아무 창도 없을 때만 우리 다른 게임을 알려요
(()=>{const $=i=>document.getElementById(i);
PROMO.webHost({me:'yo',
 lobby:()=>!!(window.BLG&&BLG.on&&$('pop')&&$('pop').hidden&&!document.body.classList.contains('war')&&!['onb','tut'].some(c=>document.body.classList.contains(c))&&['sty','onb','intro'].every(i=>!$(i)||$(i).hidden)&&!document.querySelector('dialog[open]')&&!document.querySelector('#bhp q:not([hidden])')),
 lang:()=>{const l=(window.BLG&&BLG.lang)||'ko';return l==='zh'?'zh-Hans':l}})})();
