'use strict';
(()=>{
 const $=id=>document.getElementById(id), tab=$('cloudTab'), panel=$('cloudPanel');
 if(!tab||!panel)return;
 const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function close(){panel.hidden=true;tab.setAttribute('aria-pressed','false');}
 function open(){
  $('voiceTab')?.click(); // volta ao modo Chamadas e fecha o painel do Minecraft
  panel.hidden=false;tab.setAttribute('aria-pressed','true');
  panel.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'});
 }
 tab.addEventListener('click',()=>panel.hidden?open():close());
 for(const id of ['voiceTab','mcTab'])$(id)?.addEventListener('click',close);
})();
