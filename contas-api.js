'use strict';
(()=>{
 const normalize=s=>String(s??'').trim().toLowerCase();
 const validName=n=>/^[a-z0-9_]{3,24}$/.test(n);
 const validCode=c=>/^VR2-[A-F0-9]{64}$/.test(c);
 const newCode=()=> 'VR2-'+Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
 const config=()=>{const url=window.VR_ACCOUNTS?.url||'';return /^https:\/\/[a-z0-9.-]+\.workers\.dev\/?$/.test(url)?url.replace(/\/$/,''):null;};
 async function request(path,name,code,extra={}){const url=config();if(!url)throw Error('not-configured');if(!validName(name)||!validCode(code))throw Error('invalid');const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000);try{const res=await fetch(url+'/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,code,...extra}),cache:'no-store',signal:ctrl.signal});const result=await res.json();if(!res.ok)throw Error(result.message||'backend-unavailable');return result;}finally{clearTimeout(timer);}}
 const unavailable=async()=>{throw Error('push-not-configured');};
 window.VRAccounts={configured:()=>!!config(),normalize,validName,validCode,newCode,register:(n,c)=>request('register',n,c),login:(n,c)=>request('login',n,c),chat:(n,c,action,data)=>request('chat',n,c,{action,data}),pushKey:unavailable,push:unavailable};
})();
