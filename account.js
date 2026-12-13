'use strict';
(() => {
  const el = id => document.getElementById(id);
  const config = window.VOICEROOM_FIREBASE || {};
  const configured = ['apiKey','authDomain','projectId','appId'].every(k => typeof config[k] === 'string' && config[k].trim());
  let api, auth, db, user = null, mode = 'signup', photo = '', savedPhoto = '', savedName = '', busy = false, loading, profileReady = false;
  const say = message => { el('accountMessage').textContent = message; };
  const picture = value => {
    photo = value || '';
    const img = el('picturePreview');
    img.hidden = !photo;
    if (photo) img.src = photo; else img.removeAttribute('src');
    el('pictureFallback').hidden = !!photo;
    el('removePhoto').hidden = !photo;
  };
  const header = () => {
    el('accountLogin').hidden = !!user;
    el('accountLabel').textContent = user ? savedName || 'Meu perfil' : 'Criar conta';
    el('headerAvatar').hidden = !user || !savedPhoto;
    el('accountIcon').hidden = !!user && !!savedPhoto;
    if (user && savedPhoto) el('headerAvatar').src = savedPhoto; else el('headerAvatar').removeAttribute('src');
  };
  const setBusy = state => {
    busy = state;
    for (const id of ['accountSubmit','signupTab','loginTab','accountName','accountEmail','accountPassword','accountPhoto','removePhoto','resetPassword','accountLogout','verifyEmail']) el(id).disabled = state || !configured;
  };
  function showMode(next) {
    mode = next;
    const profile = next === 'profile', signup = next === 'signup';
    el('accountTitle').textContent = profile ? 'Meu perfil' : signup ? 'Criar conta' : 'Entrar na conta';
    el('accountTabs').hidden = profile;
    el('signupTab').setAttribute('aria-pressed', String(signup));
    el('loginTab').setAttribute('aria-pressed', String(!signup));
    el('usernameRow').hidden = !(profile || signup);
    el('accountName').required = profile || signup;
    el('emailRow').hidden = profile;
    el('accountEmail').required = !profile;
    el('passwordRow').hidden = profile;
    el('accountPassword').required = !profile;
    el('accountPassword').minLength = signup ? 8 : 1;
    el('accountPassword').autocomplete = signup ? 'new-password' : 'current-password';
    el('passwordRow').querySelector('label').firstChild.nodeValue = signup ? 'Crie sua senha' : 'Senha';
    el('pictureRow').hidden = !(profile || signup);
    el('accountSubmit').textContent = profile ? 'Salvar perfil' : signup ? 'Criar minha conta' : 'Entrar';
    el('resetPassword').hidden = next !== 'login';
    el('accountActions').hidden = !profile;
    el('accountPassword').value = '';
    el('accountPhoto').value = '';
    el('accountName').value = profile ? savedName || '' : '';
    picture(profile ? savedPhoto : '');
    el('accountIdentity').textContent = profile ? (user.email || '') + (user.emailVerified ? ' · verificado' : ' · e-mail ainda não verificado') : '';
    el('verifyEmail').hidden = !profile || !!user?.emailVerified;
  }
  const safePhoto = value => typeof value === 'string' && value.length <= 150000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value) ? value : '';
  const normalizeName = name => name.trim().toLowerCase();
  const validName = name => /^[a-z0-9_]{3,24}$/.test(name);
  window.voiceRoomAccountName = () => user && profileReady && validName(savedName) ? savedName : '';
  const applyName = () => { const name=window.voiceRoomAccountName(); el('name').readOnly=!!name; if(name) el('name').value=name; };
  async function readProfile(current) {
    if (!current) { savedName=''; savedPhoto=''; profileReady=false; return; }
    savedName=''; savedPhoto=''; profileReady=false;
    try {
      const snap = await api.getDoc(api.doc(db,'profiles_v2',current.uid));
      if (auth.currentUser?.uid !== current.uid) return;
      if (snap.exists()) { const data=snap.data(); savedName=validName(data.username)?data.username:''; savedPhoto=safePhoto(data.photo); profileReady=!!savedName; } else { const legacy=await api.getDoc(api.doc(db,'profiles',current.uid)); if(legacy.exists())savedPhoto=safePhoto(legacy.data().photo); } 
    } catch(e) { say('Conta conectada, mas o perfil não pôde ser carregado. Verifique a conexão e as regras do Firestore.'); }
  }
  async function init() {
    if (!configured) return false;
    if (loading) return loading;
    loading=(async()=>{
      const root='https://www.gstatic.com/firebasejs/11.10.0/';
      const [app,a,f]=await Promise.all([import(root+'firebase-app.js'),import(root+'firebase-auth.js'),import(root+'firebase-firestore.js')]);
      api={...a,...f}; const instance=app.initializeApp(config); auth=a.getAuth(instance); db=f.getFirestore(instance); auth.languageCode='pt-BR';
      a.onAuthStateChanged(auth,async current=>{
        user=current;
        if (busy) return;
        await readProfile(current);
        if (auth.currentUser?.uid !== current?.uid) return;
        header(); applyName();
        if (el('accountDialog').open) showMode(current?'profile':mode==='profile'?'signup':mode);
      });
      await auth.authStateReady(); return true;
    })().catch(()=>{loading=null;say('Não foi possível conectar à autenticação. Confira a internet e a configuração do Firebase.');return false;});
    return loading;
  }
  const errorMessage = e => e.message==='nickname-taken'?'Este apelido já está em uso. Escolha outro.':({'auth/email-already-in-use':'Este e-mail já possui conta. Use Entrar.','auth/invalid-email':'Confira o endereço de e-mail.','auth/invalid-credential':'Não foi possível entrar. Confira o e-mail e a senha.','auth/weak-password':'Escolha uma senha mais forte.','auth/too-many-requests':'Muitas tentativas. Tente mais tarde.','auth/network-request-failed':'Falha de conexão. Tente novamente.','auth/operation-not-allowed':'Ative E-mail/senha no Firebase.','permission-denied':'Perfil não salvo. Verifique as regras do Firestore.'}[e.code] || 'Não foi possível concluir. Confira a conexão e a configuração do Firebase.');
  async function saveProfile(current,name,image) {
    const profile=api.doc(db,'profiles_v2',current.uid), claim=api.doc(db,'usernames',name);
    await api.runTransaction(db,async tx=>{
      const prev=await tx.get(profile), taken=await tx.get(claim);
      if(taken.exists() && taken.data().uid!==current.uid) throw Error('nickname-taken');
      const old=prev.exists()?prev.data().username:'';
      if(!taken.exists())tx.set(claim,{uid:current.uid});
      tx.set(profile,{username:name,photo:image});
      if(old && old!==name)tx.delete(api.doc(db,'usernames',old));
    });
    savedName=name; savedPhoto=image; profileReady=true;
    header(); applyName();
  }
  async function openAccount(requestedMode){say('');el('accountSetup').hidden=configured;showMode(user?'profile':requestedMode);el('accountDialog').showModal();setBusy(false);if(configured && !auth){say('Conectando…');if(await init())say('');}}
  el('accountOpen').onclick=()=>openAccount('signup');
  el('accountLogin').onclick=()=>openAccount('login');
  el('accountClose').onclick=el('guestContinue').onclick=()=>el('accountDialog').close();
  el('accountDialog').addEventListener('close',()=>{el('accountPassword').value='';});
  el('signupTab').onclick=()=>{showMode('signup');say('');};el('loginTab').onclick=()=>{showMode('login');say('');};
  el('removePhoto').onclick=()=>{picture('');el('accountPhoto').value='';};
  el('accountPhoto').onchange=async()=>{
    const file=el('accountPhoto').files[0];if(!file)return;
    if(file.size>15*1024*1024){say('Escolha uma imagem de até 15 MB.');el('accountPhoto').value='';return;}
    const url=URL.createObjectURL(file);setBusy(true);
    try {
      const img=new Image();img.src=url;await img.decode();
      const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const c=canvas.getContext('2d');c.fillStyle='#20242f';c.fillRect(0,0,256,256);
      const size=Math.min(img.width,img.height);c.drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,256,256);
      const data=canvas.toDataURL('image/jpeg',.8);if(!safePhoto(data))throw Error('image');picture(data);say('Foto pronta. Salve o perfil para guardar.');
    }catch(e){say('Não foi possível abrir a foto. Tente uma imagem JPG ou PNG.');}finally{URL.revokeObjectURL(url);setBusy(false);}
  };
  el('accountForm').onsubmit=async e=>{
    e.preventDefault(); if(busy||!configured)return;
    const action=mode,name=normalizeName(el('accountName').value),email=el('accountEmail').value.trim(),password=el('accountPassword').value,image=photo;
    if((action==='signup'||action==='profile')&&!validName(name)){say('Use de 3 a 24 letras sem acentos, números ou _.');return;}
    setBusy(true);say('Conectando…');
    try {
      if(!await init())return;
      if(action==='signup'){
        const result=await api.createUserWithEmailAndPassword(auth,email,password);user=result.user; savedName='';savedPhoto='';profileReady=false;
        try{await saveProfile(user,name,image);}catch(e){header();showMode('profile');el('accountName').value=name;picture(image);say('E-mail cadastrado. Para concluir, salve um apelido exclusivo. '+errorMessage(e));return;}
        showMode('profile');say('Conta criada! Seu perfil foi salvo.');
      } else if(action==='login'){
        const result=await api.signInWithEmailAndPassword(auth,email,password);user=result.user;await readProfile(user);header();applyName();showMode('profile');if(profileReady)say('Você entrou na sua conta.');else say('Escolha e salve um apelido exclusivo para concluir seu perfil.');
      } else {
        if(!auth.currentUser)throw Error('session');
        
        await saveProfile(auth.currentUser,name,image);showMode('profile');say('Perfil salvo. Seu nome será usado na próxima chamada.');
      }
    }catch(e){say(errorMessage(e));}finally{el('accountPassword').value='';setBusy(false);}
  };
  el('resetPassword').onclick=async()=>{const email=el('accountEmail').value.trim();if(!email||!el('accountEmail').checkValidity()){say('Informe um e-mail válido.');return;}setBusy(true);try{if(await init()){await api.sendPasswordResetEmail(auth,email);say('Se houver uma conta com esse e-mail, confira sua caixa de entrada.');}}catch(e){say(errorMessage(e));}finally{setBusy(false);}};
  el('verifyEmail').onclick=async()=>{if(!user||busy)return;setBusy(true);try{await api.sendEmailVerification(user);say('Confira sua caixa de entrada para verificar o e-mail.');}catch(e){say(errorMessage(e));}finally{setBusy(false);}};
  el('accountLogout').onclick=async()=>{if(busy||!auth)return;setBusy(true);try{await api.signOut(auth);user=null;savedName='';savedPhoto='';profileReady=false;header();applyName();el('name').value='';showMode('signup');say('Você saiu. Pode continuar como convidado.');}catch(e){say(errorMessage(e));}finally{setBusy(false);}};
  if(configured)init();else setBusy(false);
})();
