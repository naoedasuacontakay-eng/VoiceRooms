'use strict';
(()=>{
 const $=id=>document.getElementById(id), endpoint='https://voicerooms-minecraft.naoedasuacontakay.workers.dev', say=t=>$('mcCloudStatus').textContent=t;
 let seq=0,ownedRoom='';
 function clear(){seq++;ownedRoom='';$('mcCloudCommand').value='';$('mcCloudCommandLabel').hidden=true;$('mcCloudCopy').hidden=true;$('mcCloudStart').disabled=false;}
 $('mcCloudStart').onclick=async()=>{
  if(!active||!isHost||!window.vrMinecraft?.selected()){say('Crie uma sala de Minecraft primeiro.');return;}
  clear();const stamp=seq,room=roomCode;$('mcCloudStart').disabled=true;say('Preparando sessão temporária…');
  try{const res=await fetch(endpoint+'/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({room}),cache:'no-store',signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error('HTTP '+res.status);const p=await res.json();if(!/^[a-f0-9]{48}$/.test(p.read)||! /^[a-f0-9]{48}$/.test(p.write))throw Error('resposta inválida');if(stamp!==seq||!active||!isHost||roomCode!==room)return;
   ownedRoom=room;$('mcBridge').value=endpoint;$('mcBridgeKey').value=p.read;$('mcCloudCommand').value='/wsserver '+endpoint.replace('https:','wss:')+'/mc/'+p.write;$('mcCloudCommandLabel').hidden=false;$('mcCloudCopy').hidden=false;say('Copie o comando e execute no Minecraft como dono do mundo. Sessão válida por até 2 horas. A sincronização começa quando o jogo responder.');$('mcSync').click();
  }catch(e){if(stamp===seq)say('Não foi possível preparar: '+e.message+'. Confira o Worker do Minecraft e o banco D1.');}finally{if(stamp===seq)$('mcCloudStart').disabled=false;}
 };
 $('mcCloudCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('mcCloudCommand').value);say('Comando copiado. Cole no chat do seu mundo privado.');}catch{$('mcCloudCommand').select();say('Selecione e copie o comando manualmente.');}};
 $('mcUnsync').addEventListener('click',()=>{clear();$('mcBridgeKey').value='';say('Sincronização parada.');});
 setInterval(()=>{if(ownedRoom&&(!active||!isHost||roomCode!==ownedRoom)){clear();$('mcBridgeKey').value='';say('Crie uma sala para preparar outra sessão.');}},1000);
})();
