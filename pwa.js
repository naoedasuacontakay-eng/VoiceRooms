'use strict';
(()=>{
 const $=id=>document.getElementById(id), status=t=>{if($('vrPushStatus'))$('vrPushStatus').textContent=t;};
 const sw='serviceWorker' in navigator;
 const supported=sw&&'PushManager' in window&&'Notification' in window;
 const isInstalled=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const registration=sw?navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>null):Promise.resolve(null);
 let installEvent, busy=false;
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;if($('vrInstall'))$('vrInstall').hidden=false;});
 $('vrInstall')?.addEventListener('click',async()=>{if(!installEvent)return;await installEvent.prompt();installEvent=null;$('vrInstall').hidden=true;});
 const session=()=>window.voiceRoomAccountName?.()||'';
 async function activeReg(){const r=await registration;if(!r)throw Error('service worker');if(r.active)return r;return Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('service worker')),10000))]);}
 async function update(){if($('vrPushOn'))$('vrPushOn').disabled=true;if($('vrPushOff'))$('vrPushOff').hidden=true;if($('vrPushTest'))$('vrPushTest').hidden=true;status('Avisos push temporariamente indisponíveis na migração para Cloudflare.');}
 function decode(s){const b=atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4));return Uint8Array.from(b,c=>c.charCodeAt(0));}
 $('vrPushOn')?.addEventListener('click',async()=>{if(busy||!supported||!session())return;busy=true;$('vrPushOn').disabled=true;let sub, reg;const owner=session();try{const permission=await Notification.requestPermission();if(permission!=='granted'){status('Permissão não concedida.');return;}const key=await window.VRAccounts.pushKey();if(typeof key!=='string'||!/^[A-Za-z0-9_-]{87}$/.test(key))throw Error('not configured');reg=await activeReg();sub=await reg.pushManager.getSubscription();if(sub&&localStorage.getItem('vr-push-account')!==owner){await sub.unsubscribe();sub=null;}if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decode(key)});if(session()!==owner){await sub.unsubscribe();throw Error('account changed');}await window.voiceRoomPushRequest('subscribe',sub.toJSON());if(session()!==owner){await sub.unsubscribe();throw Error('account changed');}localStorage.setItem('vr-push-account',owner);status('Notificações ativadas!');$('vrPushOff').hidden=false;$('vrPushTest').hidden=false;}catch(e){if(sub)try{await sub.unsubscribe();}catch{}status('Não foi possível ativar. Confira se o administrador configurou o serviço push no Supabase.');}finally{busy=false;$('vrPushOn').disabled=Notification.permission==='denied';}});
 window.vrDisablePush=async()=>{try{const r=await registration,s=await r?.pushManager.getSubscription();if(s){if(session())try{await window.voiceRoomPushRequest('unsubscribe',{endpoint:s.endpoint});}catch{}await s.unsubscribe();}localStorage.removeItem('vr-push-account');try{await navigator.clearAppBadge?.();}catch{}}catch{} };
 $('vrPushOff')?.addEventListener('click',async()=>{await window.vrDisablePush();await update();});
 $('vrPushTest')?.addEventListener('click',async()=>{try{const r=await activeReg();await r.showNotification('VoiceRooms · Teste local',{body:'A permissão de notificações está funcionando neste aparelho.',icon:'vr-icon-192.png',data:{target:'mensagens.html'}});status('Teste local enviado. Não verifica o servidor push.');}catch{status('O teste local falhou. Confira as permissões.');}});
 window.addEventListener('vr-profile-change',update);window.addEventListener('pageshow',update);document.addEventListener('visibilitychange',()=>{if(!document.hidden){update();if(location.pathname.endsWith('/mensagens.html'))navigator.clearAppBadge?.().catch(()=>{});}});update();if(location.pathname.endsWith('/mensagens.html'))navigator.clearAppBadge?.().catch(()=>{});
})();
