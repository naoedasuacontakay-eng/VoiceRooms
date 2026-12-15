'use strict';
(()=>{
 const $=id=>document.getElementById(id), url=new URL(location.href), panel=$('chatCallPanel'), key='vr-chatcall-v28', acceptKey='vr-direct-answer-v34';
 let pending=null, guest=null, sending=false, sent=false, lastAttempt=0, attempted=false, finished=false, readyTimer=null;
 const say=t=>$('chatCallStatus').textContent=t;
 const valid=(c,s)=>/^[A-Z0-9]{6}$/.test(c||'')&&/^[a-f0-9]{32}$/.test(s||'');
 let explicit=false;
 if(url.searchParams.get('chatcall')==='host'){
  try{pending=JSON.parse(sessionStorage.getItem(key)||'null');}catch{}
  if(!pending||!valid(pending.code,pending.secret)||Date.now()-pending.at>300000||typeof pending.room!=='string'||typeof pending.owner!=='string'){pending=null;panel.hidden=false;say('Convite expirado. Volte às conversas e inicie outra ligação.');return;}
  explicit=pending.direct===true;
 }else if(/^#vr-call=[a-f0-9]{32}$/.test(url.hash)&&valid(url.searchParams.get('room'),url.hash.slice(9))&&url.searchParams.get('private')==='1'){
  guest={code:url.searchParams.get('room'),secret:url.hash.slice(9)};
  try{const a=JSON.parse(sessionStorage.getItem(acceptKey)||'null');explicit=a?.code===guest.code&&a?.secret===guest.secret&&Date.now()-a.at<60000;if(explicit&&typeof a.owner==='string')guest.owner=a.owner;sessionStorage.removeItem(acceptKey);}catch{}
  url.hash='';history.replaceState(null,'',url.href);
 }else return;
 panel.hidden=false;document.body.classList.add('direct-call');
 $('chatCallTitle').textContent=pending?'Ligando para '+pending.title:'Ligação recebida';
 const start=$('directStart');start.textContent=pending?'Ligar':'Atender';
 const back=()=>{finished=true;clearTimeout(readyTimer);try{sessionStorage.removeItem(key);}catch{}if(active||joining)cleanup(false);location.replace('mensagens.html?v=34');};
 $('directCancel').onclick=back;
 $('leave').addEventListener('click',back);
 function prepare(){const p=pending||guest;$('roomCode').value=p.code;$('privateRoom').checked=true;$('privateRoom').onchange();$('mcPassword').value=p.secret;$('customRoomCode').checked=!!pending;$('consent').checked=true;}
 async function startCall(){if(finished||active||joining)return;explicit=true;attempted=true;start.hidden=true;
  const expected=(pending||guest).owner;
  if(expected&&window.voiceRoomAccountName?.()!==expected){say('Verificando sua conta…');const deadline=Date.now()+17000;const check=()=>{readyTimer=null;if(finished)return;if(window.voiceRoomAccountName?.()===expected){void connect();}else if(Date.now()<deadline){readyTimer=setTimeout(check,250);}else{say('Não foi possível verificar a conta. Volte às mensagens e entre novamente.');start.hidden=false;}};check();return;}
  await connect();
 }
 async function connect(){if(finished||active||joining)return;prepare();say(pending?'Iniciando ligação…':'Atendendo…');await enter(!!pending);}
 start.onclick=startCall;
 async function invite(force=false){
  if(finished||!pending||sent||sending||!active||!isHost||roomCode!==pending.code||!privateCall)return;
  if(window.voiceRoomAccountName?.()!==pending.owner){say('Entre na mesma conta para enviar o convite.');return;}
  if(!force&&Date.now()-lastAttempt<10000)return;
  sending=true;lastAttempt=Date.now();say('Chamando '+pending.title+'…');
  const link=new URL('index.html',location.href);link.searchParams.set('room',pending.code);link.searchParams.set('private','1');link.hash='vr-call='+pending.secret;
  try{await window.voiceRoomChatRequest('send',{room:pending.room,body:link.href,nonce:pending.nonce});sent=true;sessionStorage.removeItem(key);$('chatCallRetry').hidden=true;say('Chamando '+pending.title+'… aguarde a pessoa atender.');}
  catch{say('Não foi possível enviar a ligação. Tente reenviar.');$('chatCallRetry').hidden=false;}
  finally{sending=false;}
 }
 $('chatCallRetry').onclick=()=>invite(true);
 let wasActive=false;
 setInterval(()=>{if(finished)return;if(active){wasActive=true;start.hidden=true;if(pending){if(!sent)invite();else if(members.size>1)say('Ligação em andamento');}else panel.hidden=true;}
 else if(wasActive){back();}else if(attempted&&!joining&&!readyTimer&&start.hidden){start.hidden=false;say('Não foi possível conectar automaticamente. Confira o aviso e toque para tentar novamente.');}
 if(joining)start.hidden=true;
 },500);
 // Do not open the microphone from an unsolicited URL. A click in the chat is the authorization.
 if(explicit){say('Preparando ligação…');void startCall();}else{start.hidden=false;say('Toque para confirmar a ligação.');}
})();
