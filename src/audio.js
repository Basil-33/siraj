// Every effect is made on the spot with Web Audio.
import{rng}from'./sim.js';
const cents=c=>Math.pow(2,c/1200);
// The music is one recorded track, cut so that it repeats without a seam: "Old Road" by Kevin MacLeod (incompetech.com), CC BY 4.0.
// It plays softly behind the menus, opens up in a battle and gets louder as the roads fill with soldiers.
const LOOP=[20.2,85.28469];
export class Sound{
  constructor(){this.sfx=true;this.mus=true;this.c=null;this.mood=null;this.last={}}
  // must be called from a touch
  wake(){try{if(!this.c){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}
        const c=this.c=new C({latencyHint:'interactive'}),lim=c.createDynamicsCompressor();lim.threshold.value=-13;lim.knee.value=10;lim.ratio.value=7;lim.attack.value=.004;lim.release.value=.16;lim.connect(c.destination);this.lim=lim;
        this.S=this.gain(this.sfx?1.35:0,lim);this.M=this.gain(0,lim);this.build();this.load()}
      if(this.c.state!=='running')this.c.resume().catch(()=>{})}catch(e){this.c=null}}
  gain(v,to){const g=this.c.createGain();g.gain.value=v;g.connect(to);return g}
  build(){const c=this.c,sr=c.sampleRate;
    const n=this.nb=c.createBuffer(1,sr*2,sr),d=n.getChannelData(0),R=rng(7);for(let i=0;i<d.length;i++)d[i]=R()*2-1;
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
  // the file is read early and unpacked at the first touch
  fetch(){if(this.raw)return this.raw;const u=typeof SONG==='undefined'?'':SONG;if(!u)return this.raw=Promise.resolve(null);if(u.startsWith('data:')){const q=atob(u.slice(u.indexOf(',')+1)),b=new Uint8Array(q.length);for(let i=0;i<q.length;i++)b[i]=q.charCodeAt(i);return this.raw=Promise.resolve(b.buffer)}return this.raw=fetch(u).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null).then(b=>{if(!b)this.raw=null;return b})}
  load(){if(this.ld)return this.ld;if(this.tr||!this.c)return;const c=this.c;return this.ld=this.fetch().then(b=>b&&new Promise((ok,no)=>{const p=c.decodeAudioData(b.slice(0),ok,no);if(p&&p.catch)p.catch(no)})).then(t=>{this.ld=null;if(t){this.tr=t;this.roll()}}).catch(()=>{this.ld=null})}
  roll(){const c=this.c;if(!c||!this.tr)return;const t=c.currentTime,o=this.src;if(o){o.g.gain.setTargetAtTime(0,t,.09);o.s.stop(t+.6)}const s=c.createBufferSource(),g=c.createGain();if(!this.tf){const f=this.tf=c.createBiquadFilter();f.type='lowpass';f.Q.value=.2;f.frequency.value=1700;f.connect(this.M)}s.buffer=this.tr;s.loop=true;s.loopStart=LOOP[0];s.loopEnd=LOOP[1];g.gain.setValueAtTime(o?.0001:1,t);if(o)g.gain.setTargetAtTime(1,t,.05);s.connect(g);g.connect(this.tf);s.start(t);this.src={s,g};this.mix(.05)}
  music(k){const was=this.mood;if(k===was)return;this.mood=k;if(k!=='title')this.ht=0;if(!this.c)return;if(!this.tr)this.load();else if(k!=='title')this.roll();this.lv=1;this.mix(.35)}
  // heat: 0 calm, 1 a big fight
  heat(v){const h=(this.ht||0)+(v-(this.ht||0))*.4;if(Math.abs(h-(this.ht||0))<.004)return;this.ht=h;this.mix(.6)}
  mix(tc){if(!this.c)return;const t=this.c.currentTime,calm=this.mood==='title'||!this.mood,h=this.ht||0;this.M.gain.setTargetAtTime(this.mus?(this.lv??1)*(calm?.25:.42+.16*h):0,t,tc);if(this.tf)this.tf.frequency.setTargetAtTime(calm?1900:6500+11500*h,t,tc)}
  level(v,tc=.3){this.lv=v;this.mix(tc)}
  setSfx(v){this.sfx=v;if(this.c)this.S.gain.setTargetAtTime(v?1.35:0,this.c.currentTime,.03);}
  setMus(v){this.mus=v;this.mix(.1)}
  sleep(){if(this.c&&this.c.state==='running')this.c.suspend().catch(()=>{})}
}
