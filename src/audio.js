// Every sound is made on the spot with Web Audio: no recordings, no downloads.
import{rng}from'./sim.js';const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cents=c=>Math.pow(2,c/1200);
const SC={major:[0,200,400,700,900],hijaz:[0,100,400,500,700,800,1000],bayati:[0,150,300,500,700,800,1000],minor:[0,200,300,500,700,800,1000],lydian:[0,200,400,600,700,900,1100],mino5:[0,300,500,700,1000],rast:[0,200,350,500,700,900,1050]};
// mood: tempo, root (Hz), scale, lead voice, chord roots by bar (scale steps), drum pattern
const MOOD={
  title:{bpm:84,root:146.8,sc:'hijaz',lead:'oud',ch:[0,0,1,0,3,3,1,0],dr:'soft',seed:63,pad:1},
  r0:{bpm:102,root:146.8,sc:'bayati',lead:'oud',ch:[0,0,3,0,4,3,1,0],dr:'maqsum',seed:33},
  r1:{bpm:96,root:164.8,sc:'rast',lead:'oud',ch:[0,3,4,0,0,4,3,0],dr:'light',seed:112,pad:1},
  r2:{bpm:90,root:146.8,sc:'hijaz',lead:'oud',ch:[0,1,0,0,3,1,0,0],dr:'maqsum',seed:74,pad:1},
  r3:{bpm:110,root:164.8,sc:'minor',lead:'marimba',ch:[0,0,5,6,0,3,4,4],dr:'malfuf',seed:55},
  r4:{bpm:98,root:174.6,sc:'mino5',lead:'bell',ch:[0,2,3,0],dr:'maqsum',seed:123,pad:1}};
// D low hand drum, T sharp edge, t soft edge
const DR={maqsum:'D.T.T.t.D...T.t.',malfuf:'D..T..T.D..T..T.',light:'D...t...D.t.t...',soft:'D.......t...t...',tick:'t.t.T.t.t.t.T.tt',waltz:'D...t...t...',none:''};
const RH=[[0,3,6,8,11,14],[0,4,6,8,12,14],[0,2,4,8,10,12],[0,6,8,12],[0,3,6,10,12],[0,4,8,10,12,14]],RH3=[[0,4,8],[0,4,6,8],[0,2,4,8,10],[0,8]];
export class Sound{
  constructor(){this.sfx=true;this.mus=true;this.c=null;this.mood=null;this.last={}}
  // must be called from a touch
  wake(){try{if(!this.c){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}
        const c=this.c=new C({latencyHint:'interactive'}),lim=c.createDynamicsCompressor();lim.threshold.value=-13;lim.knee.value=10;lim.ratio.value=7;lim.attack.value=.004;lim.release.value=.16;lim.connect(c.destination);this.lim=lim;
        this.S=this.gain(this.sfx?1.35:0,lim);this.M=this.gain(0,lim);this.build();if(this.mood)this.music(this.mood,true)}
      if(this.c.state!=='running')this.c.resume().catch(()=>{})}catch(e){this.c=null}}
  gain(v,to){const g=this.c.createGain();g.gain.value=v;g.connect(to);return g}
  build(){const c=this.c,sr=c.sampleRate;
    const n=this.nb=c.createBuffer(1,sr*2,sr),d=n.getChannelData(0),R=rng(7);for(let i=0;i<d.length;i++)d[i]=R()*2-1;
    // plucked string (Karplus-Strong), played back at other speeds for other notes
    const f0=this.kf=146.8,N=Math.round(sr/f0),k=this.kb=c.createBuffer(1,Math.floor(sr*1.7),sr),b=k.getChannelData(0),l=new Float32Array(N);for(let i=0;i<N;i++)l[i]=(R()*2-1)*(i<N*.5?1:.55);let p=0;for(let q=0;q<5;q++){let z=l[N-1];for(let i=0;i<N;i++){z=z*.55+l[i]*.45;l[i]=z}}
    for(let i=0;i<b.length;i++){const q=(p+1)%N,v=l[p];b[i]=v*Math.min(1,(b.length-i)/(sr*.2));l[p]=(l[p]*.5+l[q]*.5)*.9955;p=q}let mx=0;for(const v of b)mx=Math.max(mx,Math.abs(v));for(let i=0;i<b.length;i++)b[i]/=mx;
    // small room
    const L=Math.floor(sr*1.5),ir=c.createBuffer(2,L,sr);for(let ch=0;ch<2;ch++){const q=ir.getChannelData(ch);let y=0;for(let i=0;i<L;i++){const t=i/L;y=y*.55+(R()*2-1)*.45;q[i]=y*Math.pow(1-t,3.2)}}const cv=c.createConvolver();cv.buffer=ir;cv.connect(this.lim);this.rev=this.gain(.5,cv)}
  // --- little voices
  env(t,a,d,g,to){const e=this.c.createGain();e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+a+d);e.connect(to||this.S);return e}
  tone(f,d,o={}){const c=this.c,t=o.t||c.currentTime,s=c.createOscillator();s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+(o.st||d));const e=this.env(t,o.a||.004,d,o.g||.2,o.out);s.connect(e);if(o.rev){const r=this.gain(o.rev,this.rev);e.connect(r)}s.start(t);s.stop(t+(o.a||.004)+d+.03);return s}
  noise(d,o={}){const c=this.c,t=o.t||c.currentTime,s=c.createBufferSource();s.buffer=this.nb;s.loop=true;const f=c.createBiquadFilter();f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);f.Q.value=o.q||.8;const e=this.env(t,o.a||.003,d,o.g||.2,o.out);s.connect(f);f.connect(e);s.start(t,Math.random()*1.5);s.stop(t+(o.a||.003)+d+.03)}
  // --- one-shot effects. x: strength 0..1
  play(k,x=.5){const c=this.c;if(!c||!this.sfx||c.state!=='running')return;const t=c.currentTime,gap={hit:.09,shot:.06,die:.07,send:.05,pct:.03}[k]||.045;if(this.last[k]&&t-this.last[k]<gap)return;this.last[k]=t;const T=(f,d,o)=>this.tone(f,d,o),N=(d,o)=>this.noise(d,o),tri=(f,d,o)=>this.tone(f,d,{type:'triangle',...o});
    if(k==='tap')tri(620,.05,{g:.08,to:820});
    else if(k==='back')tri(560,.06,{g:.07,to:380});
    else if(k==='pct')tri(520+x*420,.05,{g:.08});
    else if(k==='pick')tri(700,.06,{g:.07,to:940});
    else if(k==='no'){tri(210,.12,{g:.11});tri(170,.18,{g:.11,t:t+.1})}
    else if(k==='send'){for(let i=0;i<3;i++)N(.07,{t:t+i*.045,f:1500+i*500+x*300,to:3000+i*300,q:1.6,g:.035+x*.05});tri(300+x*60,.16,{g:.05+x*.05,to:560+x*160})}
    else if(k==='hit'){T(150,.12,{g:.10+x*.12,to:70});N(.05,{f:1100,g:.05+x*.07})}
    else if(k==='die')N(.05,{f:3000,g:.09});
    else if(k==='shot'){if(x<1.5){tri(1250,.07,{g:.045,to:620});N(.03,{f:4200,g:.03})}else{T(170,.13,{g:.12,to:60});N(.07,{f:900,to:300,g:.10});}}
    else if(k==='take'){[0,700,1200,1600].forEach((n,i)=>tri(392*cents(n),.34,{g:.12,t:t+i*.06,rev:.45}));T(98,.3,{g:.18,to:60});N(.2,{f:900,to:3400,g:.05})}
    else if(k==='gone'){[0,-300,-700].forEach((n,i)=>tri(330*cents(n),.3,{g:.11,t:t+i*.09,rev:.3}));T(90,.35,{g:.2,to:48})}
    else if(k==='other'){tri(262,.16,{g:.05,to:196})}
    else if(k==='build'){for(let i=0;i<3;i++){N(.03,{t:t+i*.13,f:2600,q:2,g:.10});tri(820+i*60,.07,{t:t+i*.13,g:.06})}}
    else if(k==='built'){[0,400,700,1200].forEach((n,i)=>tri(523*cents(n),.26,{g:.11,t:t+i*.055,rev:.4}));T(130,.2,{g:.12,to:80})}
    else if(k==='star'){tri(784*cents(x*200),.4,{g:.13,rev:.6});T(1568*cents(x*200),.3,{g:.06,t:t+.05,rev:.5})}
    else if(k==='dim')tri(494,.3,{g:.08,to:330,rev:.3});
    else if(k==='sos'){tri(880,.09,{g:.10});tri(660,.12,{g:.10,t:t+.11})}
    else if(k==='ready'){tri(988,.10,{g:.06,rev:.4});tri(1319,.18,{g:.06,t:t+.07,rev:.4})}
    else if(k==='cast'){T(220,.5,{type:'sawtooth',g:.05,to:880});N(.45,{f:500,to:3800,g:.09});[0,500,1200].forEach((n,i)=>tri(440*cents(n),.4,{g:.09,t:t+.1+i*.05,rev:.6}))}
    else if(k==='ice'){[0,300,700,1000,1400].forEach((n,i)=>T(1046*cents(n),.5,{g:.05,t:t+i*.04,rev:.7}));N(.5,{f:5200,to:2200,g:.07})}
    else if(k==='fire'){N(.8,{f:300,to:1400,g:.22,q:.5});T(80,.6,{g:.2,to:46})}
    else if(k==='boom'){T(110,.8,{g:.42,to:32});N(.7,{f:1200,to:120,g:.34,q:.5});N(.12,{f:3600,g:.16})}
    else if(k==='bolt'){N(.5,{f:4200,to:300,g:.30,q:.4});T(60,.6,{g:.24,to:36});tri(1800,.09,{g:.08,to:300})}
    else if(k==='wind')N(.9,{f:500,to:1500,g:.13,q:1.4,a:.2});
    else if(k==='dark'){T(330,.7,{type:'sawtooth',g:.05,to:98});[0,100,600].forEach((n,i)=>tri(220*cents(n),.6,{g:.07,t:t+i*.05,rev:.7}))}
    else if(k==='rush'){this.drum('D',t,.8,this.S);this.drum('T',t+.13,.6,this.S);this.drum('T',t+.26,.6,this.S);[0,700,1200].forEach((n,i)=>tri(587*cents(n),.3,{g:.11,t:t+.05+i*.1,rev:.5}))}
    else if(k==='win'){[0,400,700,1200,900,1200,1600].forEach((n,i)=>{const q=t+i*.13+(i>3?.05:0);tri(392*cents(n),i===6?1:.26,{g:.15,t:q,rev:.5});T(196*cents(n),i===6?1:.26,{g:.12,t:q})});for(const[d,q]of[['D',0],['T',.26],['D',.52],['T',.83]])this.drum(d,t+q,.5,this.S)}
    else if(k==='lose'){[0,-200,-500,-900].forEach((n,i)=>tri(294*cents(n),.5,{g:.12,t:t+i*.2,rev:.5}));T(73,1.2,{g:.18,t:t+.6,to:55})}
    else if(k==='lamp'){tri(659*cents(x*400),.6,{g:.14,rev:.6});T(1318*cents(x*400),.4,{g:.06,t:t+.04,rev:.5});N(.05,{f:5000,g:.04})}
    else if(k==='go'){tri(392,.12,{g:.12});tri(587,.26,{g:.13,t:t+.1,rev:.4})}}
  // --- music
  drum(k,t,g,out){if(k==='D'){this.tone(150,.2,{t,g:g*.5,to:64,out});this.noise(.02,{t,f:500,g:g*.12,out})}else if(k==='T'){this.noise(.055,{t,f:2500,q:1.4,g:g*.3,out});this.tone(540,.05,{t,g:g*.12,type:'triangle',out})}else{this.noise(.035,{t,f:3600,q:1.2,g:g*.14,out})}}
  voice(k,f,t,g,d){const o=this.M;
    if(k==='oud'){const s=this.c.createBufferSource();s.buffer=this.kb;s.playbackRate.value=f/this.kf;const e=this.c.createGain();e.gain.setValueAtTime(g*1.1,t);e.gain.setTargetAtTime(0,t+Math.min(d,.9),.12);const lf=this.c.createBiquadFilter();lf.type='lowpass';lf.frequency.value=Math.min(3600,900+f*4);s.connect(lf);lf.connect(e);e.connect(o);const r=this.gain(.22,this.rev);e.connect(r);r.gain.value=.16*this.mv();s.start(t);s.stop(t+1.6)}
    else if(k==='marimba'){this.tone(f,.42,{t,g:g*.72,out:o});this.tone(f*3.93,.09,{t,g:g*.2,out:o})}
    else if(k==='bell'){const r=.5*this.mv();this.tone(f*2,1.5,{t,g:g*.4,out:o,rev:r});this.tone(f*5.52,.6,{t,g:g*.1,out:o});this.tone(f*8.1,.2,{t,g:g*.05,out:o})}
    else if(k==='organ'){for(const[h,q]of[[1,.4],[2,.24],[3,.1],[4,.08]])this.tone(f*h,Math.min(.34,d*.9),{t,a:.012,g:g*q,out:o})}
    else{this.tone(f,.12,{t,g:g*.5,type:'square',out:this.lpf()});this.tone(f*2,.08,{t,g:g*.2,type:'triangle',out:o})}}
  mv(){return this.mus?1:0}
  lpf(){if(!this.lp){const f=this.lp=this.c.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;f.connect(this.M)}return this.lp}
  compose(m){const R=rng(m.seed),n=SC[m.sc].length,st=m.beats===3?12:16,pat=m.beats===3?RH3:RH,half=m.beats===3?4:8;
    const motif=()=>{const r=pat[Math.floor(R()*pat.length)];let d=[0,2,4][Math.floor(R()*3)];return r.map((s,i)=>{if(i)d+=[-2,-1,-1,1,1,2][Math.floor(R()*6)];if(d<-1)d=1;if(d>5)d=3;if(s%half===0)d=Math.round(d/2)*2;return{s,d}})};
    const A=motif(),B=motif(),D=motif(),E=motif().slice(0,4),form=[A,B,A,D,A,B,A,E,D,D,B,E,A,B,null,E];
    return{st,bars:form.map((q,b)=>{if(!q)return null;const c=m.ch[b%m.ch.length],r=c>n/2?c-n:c;return q.map((e,i)=>{let d=r+e.d;if(q===E&&i===q.length-1)d=b===15?0:Math.abs(d)<Math.abs(d-n)?0:n;if(d<-2)d+=n;if(d>n+3)d-=n;return{s:e.s,d}})})}}
  music(k,force){if(k===this.mood&&!force)return;this.mood=k;if(!this.c)return;const m=this.mm=MOOD[k];if(!m)return this.stop();this.song=this.compose(m);this.step=0;this.nt=this.c.currentTime+.12;if(!this.tm)this.tm=setInterval(()=>this.tick(),70);this.level(.0,.01);this.level(1,.6)}
  // heat: 0 calm, 1 a big fight. It brings the drums forward.
  heat(v){this.ht=v}
  level(v,tc=.3){if(!this.c)return;this.lv=v;this.M.gain.setTargetAtTime(this.mus?v*.36:0,this.c.currentTime,tc)}
  stop(){this.level(0,.2);this.mm=null}
  tick(){const c=this.c,m=this.mm;if(!c||!m||c.state!=='running'||!this.mus)return;if(this.nt<c.currentTime-.2)this.nt=c.currentTime+.05;const S=this.song,sp=60/m.bpm/4,sc=SC[m.sc],n=sc.length,hz=d=>m.root*cents(sc[((d%n)+n)%n]+1200*Math.floor(d/n));
    while(this.nt<c.currentTime+.24){const i=this.step,b=Math.floor(i/S.st),s=i%S.st,sw=(s%2&&m.swing)?m.swing*sp:0,t=this.nt+sw,ro=m.ch[b%m.ch.length],bar=S.bars[b%S.bars.length];
      const p=DR[m.dr];if(p&&(b>=2||m.dr==='tick'||m.dr==='waltz')){const x=p[s%p.length];if(x!=='.')this.drum(x,t,.42+.5*(this.ht||0),this.M);else if((this.ht||0)>.55&&s%2===1)this.drum('t',t,.34,this.M)}
      if(s===0||(s===S.st/2&&m.beats!==3)||(s===S.st-2&&b%4===3)){const f=hz(ro)/2;this.tone(f<70?f*2:f,m.beats===3?.5:.4,{t,g:s?.2:.3,type:'triangle',out:this.M})}
      if(m.beats===3&&(s===4||s===8))for(const q of[0,2,4])this.tone(hz(ro+q),.12,{t,g:.05,type:'triangle',out:this.M});
      if(m.pad&&s===0&&b%2===0)for(const q of[0,2,4])this.tone(hz(ro+q),S.st*sp*2.1,{t,a:1.1,g:.055,type:'triangle',out:this.lpf()});
      if(bar)for(const e of bar)if(e.s===s)this.voice(m.lead,hz(e.d),t,(s%8===0?.36:.27),sp*3);
      this.step++;this.nt+=sp}}
  setSfx(v){this.sfx=v;if(this.c)this.S.gain.setTargetAtTime(v?1.35:0,this.c.currentTime,.03);}
  setMus(v){this.mus=v;this.level(this.lv??1,.1)}
  sleep(){if(this.c&&this.c.state==='running')this.c.suspend().catch(()=>{})}
}
