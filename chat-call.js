'use strict';
(()=>{
 const $=id=>document.getElementById(id), url=new URL(location.href), panel=$('chatCallPanel'), key='vr-chatcall-v28';
 let pending=null, guest=null, sending=false, sent=false, lastAttempt=0;
 const say=t=>$('chatCallStatus').textContent=t;
 const valid=(c,s)=>/^[A-Z0-9]{6}$/.test(c||'')&&/^[a-f0-9]{32}$/.test(s||'');
 if(url.searchParams.get('chatcall')==='host'){
  try{pending=JSON.parse(sessionStorage.getItem(key)||'null');}catch{}
  if(!pending||!valid(pending.code,pending.secret)||Date.now()-pending.at>300000||typeof pending.room!=='string'||typeof pending.owner!=='string'){pending=null;panel.hidden=false;say('Convite expirado. Volte às conversas e inicie outra ligação.');return;}
 }else if(/^#vr-call=[a-f0-9]{32}$/.test(url.hash)&&valid(url.searchParams.get('room'),url.hash.slice(9))&&url.searchParams.get('private')==='1'){
  guest={code:url.searchParams.get('room'),secret:url.hash.slice(9)};url.hash='';history.replaceState(null,'',url.href);
 }else return;
 panel.hidden=false;
 function prepare(){const p=pending||guest;$('roomCode').value=p.code;$('privateRoom').checked=true;$('privateRoom').onchange();$('mcPassword').value=p.secret;$('customRoomCode').checked=!!pending;}
 prepare();
 if(pending){$('chatCallTitle').textContent='Ligar para '+pending.title;say('Confirme a autorização de gravação e toque em Criar sala. O convite será enviado ao chat assim que a sala estiver online.');}
 else{$('chatCallTitle').textContent='Convite para ligação';say('Código e senha já preenchidos. Confirme a autorização de gravação e toque em Entrar na sala.');}
 async function invite(force=false){
  if(!pending||sent||sending||!active||!isHost||roomCode!==pending.code||!privateCall||window.vrMinecraft?.selected())return;
  if(window.voiceRoomAccountName?.()!==pending.owner){say('Entre na mesma conta para enviar o convite.');return;}
  if(!force&&Date.now()-lastAttempt<10000)return;
  sending=true;lastAttempt=Date.now();say('Sala criada. Enviando convite à conversa…');
  const link=new URL('index.html',location.href);link.searchParams.set('room',pending.code);link.searchParams.set('private','1');link.hash='vr-call='+pending.secret;
  try{await window.voiceRoomChatRequest('send',{room:pending.room,body:link.href,nonce:pending.nonce});sent=true;sessionStorage.removeItem(key);$('chatCallRetry').hidden=true;say('Convite enviado. Fique na sala para atender seus amigos (máximo de 6 pessoas).');}
  catch{say('Sala criada, mas não foi possível enviar o convite. Confira sua conta e tente reenviar.');$('chatCallRetry').hidden=false;}
  finally{sending=false;}
 }
 $('chatCallRetry').onclick=()=>invite(true);
 if(pending){$('create').addEventListener('click',e=>{if(active||joining||sent)return;if(window.vrMinecraft?.selected()||window.voiceRoomAccountName?.()!==pending.owner){e.stopImmediatePropagation();e.preventDefault();say('Use a aba de chamadas comuns e entre na mesma conta para iniciar o convite.');return;}prepare();},true);setInterval(()=>{if(active&&isHost&&!sent&&roomCode===pending.code)invite();else if(!active&&!joining&&!sent&&!$('mcPassword').value)prepare();},1000);}
 else $('enter').addEventListener('click',()=>{if(!active&&!joining)prepare();},true);
})();
