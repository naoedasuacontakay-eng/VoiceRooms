/* VoiceRoom 1.5: separate rendezvous and proof keys; never send the password. */
'use strict';
(function(root){
 const enc=new TextEncoder();
 const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
 const unhex=s=>Uint8Array.from(s.match(/../g)||[],n=>parseInt(n,16));
 const nonce=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
 async function derive(code,password,mc){
  const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
  const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('VoiceRoom-1.5:'+ (mc?'mc':'voice')+':'+code),iterations:250000,hash:'SHA-256'},key,512));
  return {id:'vr15-private-'+hex(bits.slice(0,32)),key:await crypto.subtle.importKey('raw',bits.slice(32),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])};
 }
 const payload=(room,peer,challenge)=>enc.encode(JSON.stringify(['VoiceRoom1.5',room,peer,challenge]));
 async function proof(key,room,peer,challenge){return hex(await crypto.subtle.sign('HMAC',key,payload(room,peer,challenge)));}
 async function verify(key,room,peer,challenge,signature){return typeof signature==='string'&&/^[a-f0-9]{64}$/.test(signature)&&crypto.subtle.verify('HMAC',key,unhex(signature),payload(room,peer,challenge));}
 root.VRRoomSecurity={derive,proof,verify,nonce};
})(globalThis);
