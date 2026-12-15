class VoicePitch extends AudioWorkletProcessor {
 static get parameterDescriptors(){return [{name:'pitch',defaultValue:0,minValue:-24,maxValue:24,automationRate:'k-rate'},{name:'cleanup',defaultValue:0,minValue:0,maxValue:1,automationRate:'k-rate'}]}
 constructor(){super();this.buf=new Float32Array(16384);this.pos=0;this.phase=0;this.lastPitch=NaN;this.ratio=1;this.noiseGain=1;this.level=0;}
 process(inputs,outputs,params){const x=inputs[0]?.[0],y=outputs[0]?.[0];if(!y)return true;const semitones=params.pitch[0];if(semitones!==this.lastPitch){this.lastPitch=semitones;this.ratio=2**(semitones/12);}const ratio=this.ratio,span=sampleRate*0.065,mask=this.buf.length-1;
 // Soft downward expansion: attenuate quiet background without hard muting speech.
 const clean=params.cleanup?.[0]||0;let target=1,coeff=1;
 if(clean>0){let sum=0;for(let i=0;i<(x?.length||0);i++)sum+=x[i]*x[i];
 const rms=Math.sqrt(sum/Math.max(1,x?.length||0));
 const levelCoeff=1-Math.exp(-y.length/(sampleRate*(rms>this.level ? .008 : .075)));
 this.level+=(rms-this.level)*levelCoeff;
 const db=20*Math.log10(Math.max(this.level,1e-6));
 const threshold=-50+12*clean;
 const knee=Math.max(0,Math.min(1,(threshold+6-db)/12));
 target=10**(-18*clean*knee*knee/20);
 coeff=1-Math.exp(-1/(sampleRate*(target>this.noiseGain ? .004 : .14)));
 }else{this.noiseGain=1;this.level=0;}
 for(let i=0;i<y.length;i++){this.noiseGain+=(target-this.noiseGain)*coeff;const v=(x?.[i]||0)*this.noiseGain;this.buf[this.pos]=v;let out=0;if(Math.abs(ratio-1)<0.001){out=v;}else{this.phase=(this.phase+(1-ratio)/span+1)%1;const p1=this.phase,p2=(p1+.5)%1;const i1=this.pos-32-p1*span,i2=this.pos-32-p2*span,k1=Math.floor(i1),k2=Math.floor(i2),f1=i1-k1,f2=i2-k2;const s1=this.buf[k1&mask]*(1-f1)+this.buf[(k1+1)&mask]*f1,s2=this.buf[k2&mask]*(1-f2)+this.buf[(k2+1)&mask]*f2;const w=Math.sin(Math.PI*p1)**2;out=s1*w+s2*(1-w);}y[i]=out;this.pos=(this.pos+1)&mask;}return true;}
}registerProcessor('voice-pitch',VoicePitch);
