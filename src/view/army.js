// The soldiers. Four families you can tell apart by shape, eight odd ones that powers make, all drawn with instancing.
import*as THREE from'three';import{W,HEAD,LF}from'./mats.js';import{SIDE}from'./stage.js';import{MAN,HEN,STONE,SAND,BONE,GHOST,SLUG,MINE,SEED,HOME,AURA}from'../sim.js';
const LIFT=64,MAXI=4096;
class Bug{constructor(){this.p=[];this.n=[];this.c=[];this.x=[];this.ix=[]}
 // colour, how much of the team colour it takes, how much it shines, wing side
 ball(x,y,z,a,b,d,c,t=0,e=0,o={}){const U=o.u||7,H=o.h||4,i0=this.p.length/3,top=o.top||0;for(let j=0;j<=H;j++){const f=(top+(1-top)*j/H)*Math.PI*(o.cut||1);for(let i=0;i<=U;i++){const g=i/U*6.2832,nx=Math.sin(f)*Math.sin(g),ny=Math.cos(f),nz=Math.sin(f)*Math.cos(g);this.p.push(x+nx*a,y+ny*b,z+nz*d);const l=Math.hypot(nx/a,ny/b,nz/d);this.n.push(nx/a/l,ny/b/l,nz/d/l);const q=o.band&&(Math.floor((nz+1)*o.band)%2)?.18:1;this.c.push(c[0]*q,c[1]*q,c[2]*q);this.x.push(t,e*q,0)}}for(let j=0;j<H;j++)for(let i=0;i<U;i++){const k=i0+j*(U+1)+i;this.ix.push(k,k+U+1,k+1,k+1,k+U+1,k+U+2)}return this}
 flat(P,c,t,e,w){const i=this.p.length/3;for(const q of P){this.p.push(...q);this.n.push(0,1,0);this.c.push(...c);this.x.push(t,e,w)}for(let k=1;k<P.length-1;k++)this.ix.push(i,i+k,i+k+1);return this}
 wings(P,c,t,e){this.flat(P,c,t,e,1);this.flat(P.map(q=>[-q[0],q[1],q[2]]),c,t,e,-1);return this}
 geo(){const g=new THREE.InstancedBufferGeometry(),f=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',f(this.p,3));g.setAttribute('normal',f(this.n,3));g.setAttribute('aC',f(this.c,3));g.setAttribute('aX',f(this.x,3));g.setIndex(this.ix);return g}}
const DK=[.16,.13,.2],W1=[1,1,1],EY=[1.6,1.6,1.7];
const eyes=(b,y,z,s=.045,x=.062)=>{for(const k of[-1,1]){b.ball(k*x,y,z,s,s*1.1,s,EY,0,.55,{u:5,h:3});b.ball(k*x*1.05,y,z+s*.72,s*.5,s*.6,s*.5,[.03,.02,.06],0,0,{u:4,h:3})}};
const MAKE=[null,
 // firefly: a round lamp behind, a small cap in front
 ()=>{const b=new Bug();b.ball(0,.0,-.24,.145,.135,.22,W1,1,1.8,{u:8,h:5});b.ball(0,.05,.04,.125,.11,.15,DK);for(const k of[-1,1])b.ball(k*.075,.1,-.09,.085,.055,.19,[.24,.15,.17],0,0,{u:6,h:3});b.ball(0,.075,.235,.12,.115,.11,[.40,.25,.2]);b.ball(0,.1,.225,.13,.105,.12,W1,1,.18,{h:3,cut:.52});eyes(b,.075,.32,.05);for(const k of[-1,1])b.flat([[k*.03,.16,.28],[k*.05,.16,.28],[k*.12,.3,.38],[k*.1,.3,.38]],DK,0,0,0);return b.wings([[.05,.14,.12],[.2,.25,.17],[.3,.27,-.02],[.27,.24,-.22],[.08,.14,-.1]],[1.05,.92,.66],.55,.10)},
 // moth: wide painted wings, feather horns
 ()=>{const b=new Bug();b.ball(0,.05,-.08,.085,.085,.24,[1.5,1.4,1.6],.5,.35,{u:6,h:5,band:3});b.ball(0,.04,.17,.12,.115,.1,W1,1,.2);b.ball(0,.02,-.33,.07,.07,.09,W1,1,2);eyes(b,.055,.25,.05,.065);for(const k of[-1,1])b.flat([[k*.03,.13,.22],[k*.05,.12,.24],[k*.26,.26,.42],[k*.15,.28,.4]],[.9,.85,1],.5,.3,0);
  b.wings([[.05,.1,.17],[.2,.2,.26],[.33,.25,.12],[.3,.21,-.1],[.05,.1,-.03]],[1.05,1,1.1],1,.36);b.wings([[.05,.09,-.03],[.24,.17,-.1],[.26,.15,-.28],[.15,.12,-.38],[.04,.08,-.16]],[.5,.48,.62],1,.10);b.wings([[.17,.205,.16],[.25,.23,.15],[.24,.22,.05],[.16,.19,.06]],[1.5,1.45,1.3],.25,.9);return b},
 // beetle: a domed shell and a horn
 ()=>{const b=new Bug();b.ball(0,-.03,-.03,.2,.07,.27,W1,1,1.5,{u:8,h:3});for(const k of[-1,1])b.ball(k*.045,0,-.05,.165,.2,.29,W1,1,.16,{u:8,h:4,cut:.56});b.flat([[-.014,.212,.14],[.014,.212,.14],[.014,.205,-.26],[-.014,.205,-.26]],[.05,.06,.1],0,0,0);b.ball(0,.02,.24,.125,.1,.11,DK);eyes(b,.045,.31,.04,.075);b.flat([[-.04,.1,.28],[.04,.1,.28],[.012,.3,.42],[-.012,.3,.42]],[1.2,1,.6],.2,.3,0);b.flat([[0,.1,.24],[0,.1,.33],[0,.3,.44],[0,.3,.4]],[1.2,1,.6],.2,.3,0);
  return b.wings([[.12,.1,-.14],[.28,.16,-.16],[.3,.15,-.34],[.14,.08,-.34]],[.8,1.05,1.0],.4,.12)},
 // wasp: thin waist, stripes, a sting
 ()=>{const b=new Bug();b.ball(0,.05,.08,.105,.105,.125,DK);b.ball(0,.075,.25,.105,.1,.095,W1,1,.15);b.ball(0,.02,-.21,.125,.12,.22,W1,1,1.15,{u:8,h:6,band:2.2});b.flat([[-.03,.0,-.41],[.03,0,-.41],[0,-.03,-.58]],[1.6,1.5,1.4],.3,.9,0);eyes(b,.085,.325,.045,.06);for(const k of[-1,1])b.flat([[k*.03,.15,.28],[k*.05,.15,.28],[k*.15,.27,.42],[k*.13,.28,.42]],DK,0,0,0);
  return b.wings([[.03,.13,.14],[.18,.23,.1],[.3,.24,-.16],[.32,.22,-.4],[.2,.18,-.37],[.05,.12,-.04]],[1.1,.8,.8],.4,.12)}];
const ODD={
 [HEN]:()=>{const b=new Bug();b.ball(0,.05,-.05,.17,.16,.21,[1.2,1.18,1.1],.12,.1);b.ball(0,.24,.15,.095,.1,.09,[1.25,1.22,1.14],.1,.1);b.ball(0,.35,.15,.025,.05,.07,[1.4,.2,.18]);b.flat([[-.035,.22,.23],[.035,.22,.23],[0,.2,.34]],[1.6,.9,.2],0,.2,0);eyes(b,.26,.2,.02,.07);b.flat([[-.09,.12,-.2],[.09,.12,-.2],[.05,.34,-.36],[-.05,.34,-.36]],W1,1,.5,0);return b.wings([[.14,.12,.08],[.28,.13,.02],[.26,.1,-.2],[.13,.08,-.16]],[1.1,1.08,1],.1,.05)},
 [STONE]:()=>{const b=new Bug();b.ball(0,.02,0,.21,.2,.21,[.75,.72,.82],.25,0,{u:6,h:4});b.ball(0,.02,0,.215,.06,.215,W1,1,1.5,{u:8,h:3});return b},
 [SAND]:()=>{const b=new Bug();b.ball(0,0,-.1,.14,.12,.25,[1.25,.95,.6],.15,.12,{band:3});b.ball(0,.04,.17,.11,.1,.1,[1.3,1,.65],.15,.12);eyes(b,.06,.25,.035);return b.wings([[.05,.08,.1],[.34,.05,.16],[.36,.0,.1],[.06,.05,.02]],[1.1,.85,.55],.1,.1)},
 [BONE]:()=>{const b=new Bug();b.ball(0,.1,.12,.13,.13,.13,[1.35,1.32,1.2],.08,.25);for(const k of[-1,1])b.ball(k*.05,.11,.225,.035,.045,.03,W1,1,1.8,{u:5,h:3});for(let i=0;i<3;i++)b.ball(0,.02,-.06-i*.12,.13-i*.025,.03,.035,[1.3,1.26,1.15],.08,.2,{u:6,h:3});b.ball(0,.03,-.16,.03,.03,.2,[1.3,1.26,1.15],.08,.2,{u:5,h:3});return b},
 [GHOST]:()=>{const b=new Bug();b.ball(0,.12,.0,.16,.2,.15,W1,.6,1,{u:8,h:5,cut:.7});b.ball(0,-.04,-.12,.12,.08,.2,W1,.6,.7);for(const k of[-1,1])b.ball(k*.06,.16,.125,.032,.05,.03,[.03,.02,.08],0,0,{u:5,h:3});return b},
 [SLUG]:()=>{const b=new Bug();b.ball(0,-.06,.02,.12,.08,.34,[.7,1.1,.45],.2,.15,{u:7,h:4});b.ball(0,.08,-.08,.1,.18,.18,W1,1,.55,{u:8,h:5,band:3});for(const k of[-1,1]){b.flat([[k*.03,-.02,.3],[k*.05,-.02,.3],[k*.08,.16,.38],[k*.06,.16,.38]],[.7,1.1,.45],.2,.1,0);b.ball(k*.07,.17,.38,.03,.03,.03,EY,0,.6,{u:5,h:3})}return b},
 [MINE]:()=>{const b=new Bug();b.ball(0,-.06,0,.15,.13,.15,[.25,.22,.3]);b.ball(0,.05,0,.06,.05,.06,[1.6,.35,.3],.2,1.6,{u:6,h:3});for(let i=0;i<7;i++){const a=i/7*6.283,s=Math.sin(a),c=Math.cos(a);b.flat([[s*.12-c*.03,-.06,c*.12+s*.03],[s*.12+c*.03,-.06,c*.12-s*.03],[s*.27,.0,c*.27]],[.9,.85,1],.2,.1,0)}return b},
 [SEED]:()=>{const b=new Bug();b.ball(0,-.05,0,.13,.17,.15,[.5,.8,.4],.3,.2,{u:7,h:4});b.ball(0,.06,0,.06,.06,.06,W1,1,1.5,{u:6,h:3});b.flat([[0,.1,0],[.1,.2,.02],[.02,.24,.1]],[.6,1.2,.5],0,.3,0);return b}};
const VS=`attribute vec3 aC,aX;attribute vec4 iA,iB;varying vec3 vC,vN,vW;varying vec2 vE;varying float vLk;uniform float uTime,uBig;uniform vec3 uTC[5],uTL[5];
void main(){float own=floor(iB.x+.5),sd=iB.y,sc=iB.z*uBig,lk=iB.w;vec3 p=position,n=normal;float ice=lk>.5&&lk<1.5?0.:1.;float fr=own>1.5&&own<2.5?15.:own>2.5&&own<3.5?34.:44.;
 if(abs(aX.z)>.5){float a=sin(uTime*fr+sd*40.)*.75*ice+.12;float s=aX.z;float x=p.x*s;float c=cos(a),q=sin(a);p.x=s*(x*c);p.y+=x*q;}
 else p.x+=sin(uTime*9.+sd*30.+p.z*5.)*.012*ice;
 float cy=cos(iA.w),sy=sin(iA.w);p*=sc;vec3 w=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);n=vec3(n.x*cy+n.z*sy,n.y,-n.x*sy+n.z*cy);w+=iA.xyz;vW=w;vN=n;
 int k=int(own);vec3 tc=k==1?uTC[1]:k==2?uTC[2]:k==3?uTC[3]:k==4?uTC[4]:uTC[0];vec3 tl=k==1?uTL[1]:k==2?uTL[2]:k==3?uTL[3]:k==4?uTL[4]:uTL[0];
 vC=aC*mix(vec3(1.),tc,aX.x);vE=vec2(aX.y*(.88+.12*sin(uTime*7.+sd*50.)),aX.x);vLk=lk;if(aX.y>.8)vC=mix(vC,tl*1.3+.08,.55);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const FS=HEAD+`varying vec3 vC,vN,vW;varying vec2 vE;varying float vLk;
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 L=lf(vW.xz);vec3 a=vC;float veil=step(1.5,vLk)*step(vLk,2.5),ice=step(.5,vLk)*step(vLk,1.5),sh=step(2.5,vLk)*step(vLk,3.5),hot=step(3.5,vLk)*step(vLk,4.5);
 if(veil>.5&&mod(floor(gl_FragCoord.x*.5)+floor(gl_FragCoord.y*.5),2.)<.5)discard;
 vec3 c=a*a*(moonC()*1.7*max(dot(N,uMoon),0.)+skyA()*2.4*(.6+.4*N.y)+L*.42+.075);vec3 E=normalize(uEye-vW);float f=pow(1.-max(dot(N,E),0.),2.5);c+=a*f*.34;c+=a*vE.x*(.62+.5*(1.-f));
 c=mix(c,vec3(.35,.72,1.1)*(.5+.6*f)+a*.12,ice*.75);c+=sh*(vec3(.9,.8,.45)*(.35+f));c+=hot*(vec3(1.,.28,.06)*(.18+f*.9));gl_FragColor=vec4(tone(c),1.);}`;
export class Army{
 constructor(G){this.G=G;const mat=this.mat=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide,uniforms:{...W,uBig:{value:1},uTC:{value:SIDE.map(s=>new THREE.Vector3(...s.cloth))},uTL:{value:SIDE.map(s=>new THREE.Vector3(...s.light))}}});
  this.sets=[];const add=(key,mk)=>{const g=mk().geo(),a=new THREE.InstancedBufferAttribute(new Float32Array(MAXI*4),4),b=new THREE.InstancedBufferAttribute(new Float32Array(MAXI*4),4);a.setUsage(THREE.DynamicDrawUsage);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iA',a);g.setAttribute('iB',b);const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.visible=false;G.air.add(m);this.sets[key]={g,a,b,m,n:0}};
  for(let t=1;t<5;t++)add(t,MAKE[t]);for(const k in ODD)add(8+ +k,ODD[k]);
  // a soft halo on each one, and its light on the street
  const hp=this.hp=new Float32Array(MAXI*4),hc=this.hc=new Float32Array(MAXI*4),hg=new THREE.BufferGeometry();hg.setAttribute('position',this.ha=new THREE.BufferAttribute(hp,4).setUsage(THREE.DynamicDrawUsage));hg.setAttribute('aCol',this.hb=new THREE.BufferAttribute(hc,4).setUsage(THREE.DynamicDrawUsage));hg.setDrawRange(0,0);this.hg=hg;
  this.halo=new THREE.Points(hg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uPx:{value:1}},vertexShader:`attribute vec4 aCol;varying vec4 vC;uniform float uPx;void main(){vC=aCol;gl_Position=projectionMatrix*viewMatrix*vec4(position.xyz,1.);gl_PointSize=uPx*aCol.w/gl_Position.w;}`,fragmentShader:`precision mediump float;varying vec4 vC;void main(){vec2 q=gl_PointCoord-.5;float d=dot(q,q)*4.;float a=max(0.,1.-d);gl_FragColor=vec4(vC.rgb*a*a*.17,1.);}`}));this.halo.frustumCulled=false;G.air.add(this.halo);
  this.lamp=new THREE.Points(hg,new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{},vertexShader:`attribute vec4 aCol;varying vec3 vC;void main(){vC=aCol.rgb;vec2 u=(position.xz-vec2(${LF.x}.,${LF.z}))*vec2(${(1/LF.w).toFixed(6)},${(1/LF.h).toFixed(6)});gl_Position=vec4(u*2.-1.,0.,1.);gl_PointSize=15.;}`,fragmentShader:`precision mediump float;varying vec3 vC;void main(){vec2 q=gl_PointCoord-.5;float d=dot(q,q)*4.;float a=max(0.,1.-d);gl_FragColor=vec4(vC*a*a*.042,1.);}`}));this.lamp.frustumCulled=false;G.lamps.add(this.lamp)}
 // k: how far we are between two steps of the battle, 0 to 1
 frame(S,k,dt,o={}){const sets=this.sets,n=S.n,hp=this.hp,hc=this.hc,N=S.nodes,T=S.time;for(const q in sets)sets[q].n=0;let h=0;const tk=dt>0?1-Math.exp(-dt*11):0;
  for(let i=0;i<n;i++){const own=S.own[i],kd=S.kind[i],set=sets[kd===MAN?own||1:8+kd]||sets[1],sd=S.sd[i]/65535;let x=S.px[i]+(S.x[i]-S.px[i])*k,z=S.pz[i]+(S.z[i]-S.pz[i])*k;const vx=S.x[i]-S.px[i],vz=S.z[i]-S.pz[i],home=S.flag[i]&HOME;let yaw;
   if(vx*vx+vz*vz>1e-6)yaw=Math.atan2(vx,vz);else{const B=N[home?S.a[i]:S.b[i]];yaw=Math.atan2(B.x-x,B.z-z)}
   // heads turn, they do not snap
   const f0=S.face[i];if(f0<90){let q=yaw-f0;q-=Math.round(q/6.28319)*6.28319;yaw=f0+q*tk}S.face[i]=yaw;
   const ice=S.ice[i]>0,ph=sd*6.2832,sn=Math.sin(yaw),cs=Math.cos(yaw),dr=ice?0:Math.sin(T*1.7+ph)*.045,sw=ice?0:Math.cos(T*1.3+ph*2)*.022;x+=sn*dr+cs*sw;z+=cs*dr-sn*sw;
   // rises out of the door, comes down at the other one
   const A=N[S.a[i]],B=N[S.b[i]],da=Math.hypot(x-A.x,z-A.z),db=Math.hypot(x-B.x,z-B.z),up=Math.min(1,Math.min(da,db)*1.15+.1);let y=(.22+.16*up)+(ice?0:Math.sin(T*5.2+ph)*.035)+(sd-.5)*.05,sc=.6*(.72+.28*up);
   if(S.mode[i]===1&&kd===MAN){const L=da+db;y+=Math.sin(Math.min(1,da/(L||1))*3.1416)*Math.min(1.5,L*.24)}
   if(kd===STONE)y=.16+Math.abs(Math.sin(T*7+ph))*.42;else if(kd===SLUG)y=.09;else if(kd===MINE||kd===SEED)y=.08;else if(kd===HEN)y=.1+Math.abs(Math.sin(T*9+ph))*.08;else if(kd===BONE)y=.12*(ice?1-S.ice[i]/.6:1);
   if(S.flag[i]&LIFT)y+=Math.min(1.3,(4-S.ice[i])*1.4)+Math.sin(T*3+ph)*.1;const a=S.att[i];if(a>1.05)sc*=1.16;else if(a<.95&&kd===MAN)sc*=.74;
   const look=ice&&!(S.flag[i]&LIFT)&&kd!==BONE&&kd!==SAND?1:S.veil[i]>0&&kd!==SEED?2:S.flag[i]&AURA?3:a>1.2&&kd===MAN?4:0;if(look===2&&own!==1&&!o.all){if(sd<.5)continue}
   const q=set.n++*4,P=set.a.array,Q=set.b.array;P[q]=x;P[q+1]=y;P[q+2]=z;P[q+3]=yaw+(ice?0:Math.sin(T*2.1+ph)*.09);Q[q]=own;Q[q+1]=sd;Q[q+2]=sc;Q[q+3]=look;
   const c=SIDE[own].light,g=look===1?.4:look===3?1.7:1,j=h++*4;hp[j]=x;hp[j+1]=y+.02;hp[j+2]=z;hc[j]=c[0]*g;hc[j+1]=c[1]*g;hc[j+2]=c[2]*g;hc[j+3]=look===3?1.35:.92}
  for(const q in sets){const s=sets[q];s.m.visible=s.n>0;s.g.instanceCount=s.n;if(s.n){s.a.clearUpdateRanges();s.a.addUpdateRange(0,s.n*4);s.b.clearUpdateRanges();s.b.addUpdateRange(0,s.n*4);s.a.needsUpdate=s.b.needsUpdate=true}}
  this.hg.setDrawRange(0,h);if(h){this.ha.clearUpdateRanges();this.ha.addUpdateRange(0,h*4);this.hb.clearUpdateRanges();this.hb.addUpdateRange(0,h*4);this.ha.needsUpdate=this.hb.needsUpdate=true}
  this.halo.material.uniforms.uPx.value=this.G.h*this.G.dpr/Math.tan(this.G.cam.fov*Math.PI/360)*.5}
}
