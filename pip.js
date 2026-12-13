'use strict';
(() => {
 const video=$('pipVideo'), info=$('pipStatus'), prepare=$('pipPrepare'), open=$('pipOpen'), closeButton=$('pipClose');
 const canvas=document.createElement('canvas'); canvas.width=640;canvas.height=360;
 const g=canvas.getContext('2d'); const images=new Map();
 let photo='',generation=0,stream=null,timer=null,preparing=false,revision=0;
 const say=t=>info.textContent=t;
 const safePhoto=s=>typeof s==='string'&&s.length<=24000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(s)?s:'';
 function updatePhoto(){ $('pipPhotoPreview').hidden=!photo;$('pipPhotoRemove').hidden=!photo;if(photo)$('pipPhotoPreview').src=photo;else $('pipPhotoPreview').removeAttribute('src'); }
 $('pipPhoto').onchange=async()=>{
  const ticket=++generation,file=$('pipPhoto').files[0];if(!file)return;
  if(file.size>12*1024*1024){$('pipPhotoStatus').textContent='Escolha uma imagem de até 12 MB.';return;}
  const url=URL.createObjectURL(file);try{
   const img=new Image();img.src=url;await img.decode();if(ticket!==generation)return;
   const c=document.createElement('canvas');c.width=c.height=96;const d=c.getContext('2d'),side=Math.min(img.naturalWidth,img.naturalHeight);if(!side)throw Error('Imagem inválida');d.fillStyle='#242a38';d.fillRect(0,0,96,96);d.drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,96,96);const next=safePhoto(c.toDataURL('image/jpeg',.72));if(!next)throw Error('Imagem grande demais');photo=next;updatePhoto();$('pipPhotoStatus').textContent='Foto pronta para compartilhar ao entrar na sala.';
  }catch(e){if(ticket===generation)$('pipPhotoStatus').textContent='Não foi possível ler a foto. Tente uma imagem JPG ou PNG.';}finally{URL.revokeObjectURL(url);$('pipPhoto').value='';}
 };
 $('pipPhotoRemove').onclick=()=>{generation++;photo='';$('pipPhoto').value='';updatePhoto();$('pipPhotoStatus').textContent='Sem foto: usamos as iniciais do seu nome.';};
 function picture(id,src){if(!src){images.delete(id);return null;}let entry=images.get(id);if(!entry||entry.src!==src){const img=new Image();entry={src,img};images.set(id,entry);img.onload=()=>{if(stream)draw();};img.src=src;}return entry.img.complete&&entry.img.naturalWidth?entry.img:null;}
 function fit(s,max){let chars=Array.from(String(s));while(chars.length>1&&g.measureText(chars.join('')).width>max)chars.pop();return chars.length<Array.from(String(s)).length?chars.slice(0,-1).join('')+'…':chars.join('');}
 function draw(){
  if(!g)return;const bg=g.createLinearGradient(0,0,640,360);bg.addColorStop(0,'#191d36');bg.addColorStop(1,'#10282d');g.fillStyle=bg;g.fillRect(0,0,640,360);g.fillStyle='#e9edff';g.font='bold 23px system-ui';g.textAlign='left';g.fillText('VoiceRoom',24,36);g.textAlign='right';g.font='16px system-ui';g.fillStyle=recording.size?'#ff9caa':'#b5c3ed';g.fillText(recording.size?'● GRAVANDO':`${members.size} na sala`,616,35);
  const rows=[...members].slice(0,6),cols=rows.length<=2?Math.max(1,rows.length):3,lines=Math.max(1,Math.ceil(rows.length/cols)),w=592/cols,h=282/lines;
  rows.forEach(([id,name],i)=>{const x=24+(i%cols)*w,y=49+Math.floor(i/cols)*h,cx=x+w/2,cy=y+h*.43,r=Math.min(45,h*.29);const ready=id===myId?!!outgoing:remotes.has(id);g.fillStyle='#252d40';g.fillRect(x+4,y+4,w-8,h-8);g.save();g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.clip();g.fillStyle=['#5865e9','#247f69','#795bc6','#bd7243','#587994','#b94b70'][i];g.fillRect(cx-r,cy-r,r*2,r*2);const img=picture(id,roomPhotos.get(id));if(img)g.drawImage(img,cx-r,cy-r,r*2,r*2);else{g.font=`bold ${Math.round(r*.78)}px system-ui`;g.fillStyle='white';g.textAlign='center';g.textBaseline='middle';g.fillText(Array.from(name.replace(/^Convidado:\s*/,'').trim()).slice(0,2).join('').toUpperCase()||'?',cx,cy);}g.restore();g.beginPath();g.arc(cx,cy,r+3,0,Math.PI*2);g.strokeStyle=ready?'#69dbab':'#778199';g.lineWidth=3;g.stroke();g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#f1f3ff';g.font='bold 17px system-ui';g.fillText(fit(name,w-20),cx,y+h*.79);g.font='13px system-ui';g.fillStyle='#b7c4df';g.fillText(id===myId?(muted?'Você · microfone mudo':'Você'):ready?'Conectado':'Conectando…',cx,y+h*.93);});
  g.textAlign='left';g.fillStyle='#b5c3ed';g.font='14px system-ui';g.fillText('Sala '+(roomCode||'—'),24,348);g.textAlign='right';g.fillText('PiP experimental',616,348);
  for(const id of images.keys())if(!members.has(id))images.delete(id);
 }
 function isPip(){return document.pictureInPictureElement===video||video.webkitPresentationMode==='picture-in-picture';}
 function exit(){try{if(document.pictureInPictureElement===video)document.exitPictureInPicture().catch(()=>{});else if(video.webkitPresentationMode==='picture-in-picture')video.webkitSetPresentationMode('inline');}catch(e){}}
 function close(){revision++;exit();if(timer!==null)clearInterval(timer);timer=null;video.pause();video.srcObject=null;stream?.getTracks().forEach(t=>t.stop());stream=null;images.clear();video.hidden=true;prepare.disabled=false;open.disabled=true;closeButton.disabled=true;preparing=false;say('Janela encerrada. A chamada continua se você ainda estiver na sala.');}
 prepare.onclick=async()=>{
  if(!active||preparing||stream){if(!active)say('Entre na chamada primeiro.');return;}
  if(!canvas.captureStream||(!video.requestPictureInPicture&&!video.webkitSetPresentationMode)){say('Este navegador não oferece o PiP necessário. Tente Safari ou outro navegador atualizado.');return;}
  preparing=true;prepare.disabled=true;const token=++revision;
  try{draw();stream=canvas.captureStream(8);if(!stream.getVideoTracks().length)throw Error('O navegador não gerou a prévia.');video.muted=true;video.srcObject=stream;video.hidden=false;timer=setInterval(draw,500);await video.play();if(token!==revision)return;open.disabled=false;closeButton.disabled=false;say('Prévia pronta. Toque em Abrir PiP. Se necessário use o ícone PiP nos controles do vídeo.');}
  catch(e){if(token===revision){close();say('Não foi possível preparar: '+e.message);}}finally{if(token===revision)preparing=false;}
 };
 open.onclick=async()=>{if(!active||!stream||isPip())return;try{if(video.webkitSupportsPresentationMode?.('picture-in-picture')&&video.webkitSetPresentationMode){video.webkitSetPresentationMode('picture-in-picture');}else if(video.requestPictureInPicture){await video.requestPictureInPicture();}else throw Error('Este vídeo não permite PiP.');if(isPip())say('Janela flutuante aberta. Agora abra Minecraft ou Roblox.');else say('Pedido enviado. Confira se a janela apareceu.');}catch(e){say('O navegador recusou o PiP: '+e.message+' Tente os controles nativos do vídeo ou Safari.');}};
 closeButton.onclick=close;
 video.addEventListener('enterpictureinpicture',()=>say('Janela flutuante aberta. Agora abra Minecraft ou Roblox.'));
 video.addEventListener('leavepictureinpicture',()=>{if(stream)say('Janela minimizada/fechada. Toque em Abrir PiP para tentar novamente.');});
 video.addEventListener('webkitpresentationmodechanged',()=>{if(stream)say(isPip()?'Janela flutuante aberta. Agora abra Minecraft ou Roblox.':'Janela flutuante fechada. Você pode reabrir.');});
 window.voiceRoomPiP={safePhoto,myPhoto:()=>photo,refresh:()=>{if(stream)draw();},close};
})();
