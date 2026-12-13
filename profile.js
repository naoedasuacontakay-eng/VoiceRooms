/* VoiceRoom 1.7 — perfil local, sem coleta de IP ou autenticação simulada. */
'use strict';
(()=>{
  const KEY='voiceroom-local-profile-v1';
  const field=document.getElementById('chatName')||document.getElementById('name');
  const remember=document.getElementById('vrRemember');
  const info=document.getElementById('vrProfileInfo');
  const forget=document.getElementById('vrForget');
  if(!field||!remember||!info||!forget)return;
  const clean=s=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,24):'';
  const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
  const valid=p=>p&&typeof p.id==='string'&&/^[a-f0-9]{32}$/.test(p.id)&&!!clean(p.name);
  let profile=null,storageOK=true;
  function read(){try{const p=JSON.parse(localStorage.getItem(KEY)||'null');storageOK=true;return valid(p)?{id:p.id,name:clean(p.name)}:null;}catch{storageOK=false;return null;}}
  function paint(){
    forget.hidden=!profile;
    if(!storageOK){info.textContent='Armazenamento local indisponível. Você pode continuar como convidado.';return;}
    if(profile&&remember.checked)info.textContent='Perfil deste navegador: '+profile.name+' · '+profile.id.slice(0,8).toUpperCase()+' (identificador local, não é uma conta).';
    else info.textContent='Seu apelido pode ser lembrado nas chamadas e nas mensagens deste navegador. Nenhum IP é coletado por este recurso.';
  }
  function save(){
    if(!remember.checked||field.readOnly)return;
    const name=clean(field.value);if(!name)return;
    try{const existing=read();profile={id:existing?.id||profile?.id||newId(),name};localStorage.setItem(KEY,JSON.stringify(profile));storageOK=true;}catch{storageOK=false;}
    paint();
  }
  function erase(clearField){
    try{localStorage.removeItem(KEY);storageOK=true;}catch{storageOK=false;}
    profile=null;remember.checked=false;if(clearField&&!field.readOnly)field.value='';paint();
  }
  profile=read();if(profile&&!field.value)field.value=profile.name;remember.checked=!!profile;paint();
  field.addEventListener('change',save);
  remember.addEventListener('change',()=>remember.checked?(save(),paint()):erase(false));
  forget.addEventListener('click',()=>erase(true));
  for(const id of ['create','enter','mcServer','mcPrivate','chatCreate','chatJoin'])document.getElementById(id)?.addEventListener('click',save);
  document.getElementById('chatForm')?.addEventListener('submit',save);
  window.addEventListener('storage',e=>{if(e.key!==KEY&&e.key!==null)return;const previous=profile;profile=read();remember.checked=!!profile;if(!field.readOnly&&document.activeElement!==field&&(!field.value||field.value===previous?.name))field.value=profile?.name||'';paint();});
})();
