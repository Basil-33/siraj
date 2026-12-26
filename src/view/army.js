// Moves the crowd: who walks, who charges, who falls, who dances when a house is taken. All limbs turn on the graphics chip.
import*as THREE from'three';import{W,HEAD}from'./mats.js';import{SIDE}from'./sides.js';import{crowd,odd,huri}from'./people.js';import{MAN,HEN,STONE,SAND,BONE,GHOST,SLUG,MINE,SEED,HOME,AURA}from'../sim.js';
const LIFT=64,MAXI=4096,NC=260;
export const WALK=0,CHARGE=1,IDLE=2,DANCE=3,FLY=4,FALL=5,ROW=6,CHEER=7,STILL=8;
const VS=`attribute vec3 aC;attribute vec2 aX;attribute vec4 iA,iB,iC;varying vec3 vC,vN,vW;varying float vLk,vSh,vK;uniform float uTime,uBig,uFam,uOut;uniform vec2 uRes;uniform vec3 uTC[5],uTD[5],uSun;uniform sampler2D uSh;uniform mat4 uShM;
vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
void rx(inout vec3 p,inout vec3 n,vec3 o,float a){p-=o;p.yz=rot(p.yz,a);p+=o;n.yz=rot(n.yz,a);}
void rz(inout vec3 p,inout vec3 n,vec3 o,float a){p-=o;p.xy=rot(p.xy,a);p+=o;n.xy=rot(n.xy,a);}
void ry(inout vec3 p,inout vec3 n,vec3 o,float a){p-=o;p.xz=rot(p.xz,a);p+=o;n.xz=rot(n.xz,a);}
void main(){float own=floor(iB.x+.5),sd=iB.y,sc=iB.z*uBig,lk=iB.w,ph=iC.x,act=floor(iC.y+.5),b=iC.z,k=floor(aX.y+.5);vec3 p=position,n=normal;
 float sw=sin(ph),wal=act<1.5?1.:0.,lL=sw*.82*wal,lR=-lL,aL=-sw*.72*wal,aR=-.55-.12*sw,th=-.42,lean=.10*wal,roll=sw*.05*wal,hop=abs(cos(ph))*.040*wal,sL=0.,sR=0.,hd=0.,up=.16+.30*cos(iA.w),tw=sw*.10*wal;
 if(uFam>1.5&&uFam<2.5){aR=-.5+sw*.25;th=-.25;}else if(uFam>2.5&&uFam<3.5){aR=-.75-.1*sw;th=-.55;}else if(uFam>3.5){aR=sw*.72;th=sw*.72;}
 if(act>.5&&act<1.5){float q=sin(b);lean=.24;aR=-2.15+.85*q;th=-.35+1.15*q;aL=-.9-.3*q;hop=.05*abs(cos(b*.5));}
 else if(act>1.5&&act<2.5){float q=sin(b*.6+sd*6.);aR=-.38+.05*q;th=0.;aL=.05*q;hop=.006*q;hd=.22*sin(b*.31+sd*20.);tw=.05*q;}
 else if(act>2.5&&act<3.5){float q=sin(b),q2=sin(b*2.);
  if(uFam<1.5){aR=-2.75+.18*q;th=b*2.2;aL=-.5-.4*q;lL=max(0.,q)*-.9;lR=max(0.,-q)*-.9;hop=.09*abs(q);roll=.13*q;tw=.5*sin(b*.5);}
  else if(uFam<2.5){aR=-2.5+.22*q;th=-.55+.22*q;aL=-.2;roll=.17*q;lL=-.28*max(0.,q);lR=-.28*max(0.,-q);hop=.022*abs(q);}
  else if(uFam<3.5){aL=-1.35;aR=-1.35;sL=.42*(.5+.5*q2)-.1;sR=-sL;th=-.3;hop=.075*abs(q);lL=.5*q;lR=-.5*q;roll=.08*q;}
  else{lL=-1.05*max(0.,q);lR=-1.05*max(0.,-q);aL=-.25*q;aR=-2.35;th=-1.0+.25*q2;hop=.035*abs(q);tw=.22*q;}}
 else if(act>3.5&&act<4.5){aL=-2.9;aR=-2.9;th=-2.9;lL=.35+.12*sin(b*3.);lR=.35-.12*sin(b*3.);}
 else if(act>4.5&&act<5.5){aL=-2.2-b*1.6;aR=-1.9-b*2.1;th=aR-.5;lL=-.7*b;lR=.5*b;}
 else if(act>5.5&&act<6.5){float q=sin(b);lL=-1.5;lR=-1.5;aL=-1.15+.35*q;aR=-1.15-.35*q;th=.35*q;lean=.10+.10*q;roll=.07*cos(b);}
 else if(act>6.5&&act<7.5){float q=sin(b*1.7+sd*6.);aL=-2.6+.3*q;aR=-2.6-.3*q;sL=-.25;sR=.25;th=-.4+.4*q;hop=.12*abs(q);lL=.3*q;lR=-.3*q;}
 vec3 hipL=vec3(-.075,.31,0.),hipR=vec3(.075,.31,0.),shL=vec3(-.158,.545,0.),shR=vec3(.158,.545,0.),hand=vec3(.165,.335,.02);
 if(k<.5){if(p.y<.30){float h=(.30-p.y)/.18;p.z+=lL*.055*h*sign(-p.x+.0001)*step(.02,abs(p.x));p.x+=roll*.05*h;}}
 else if(k<1.5)rx(p,n,hipL,-lL);else if(k<2.5)rx(p,n,hipR,-lR);
 else if(k<3.5){rx(p,n,shL,aL);if(sL!=0.)ry(p,n,shL,-sL);}
 else if(k<4.5){rx(p,n,shR,aR);if(sR!=0.)ry(p,n,shR,-sR);}
 else if(k<5.5){rx(p,n,vec3(0.,.62,0.),-up);if(hd!=0.)ry(p,n,vec3(0.),hd);}
 else if(k<6.5){vec3 h=hand;vec3 z=vec3(0.,1.,0.);if(uFam<1.5&&act>2.5&&act<3.5){rz(p,n,hand,th);}else{rx(p,n,hand,th-aR);if(act>5.5&&act<6.5)rz(p,n,hand,.85*sin(b));}rx(p,n,shR,aR);if(sR!=0.)ry(p,n,shR,-sR);}
 else if(k<7.5){if(fract(sd*7.31)<.34)p=vec3(0.,.73,.05);rx(p,n,vec3(0.,.62,0.),-up);if(hd!=0.)ry(p,n,vec3(0.),hd);}
 else if(k<8.5){float h=max(0.,.55-p.y);p.z-=h*h*(.35*wal+.10)+h*.09*sin(ph*2.+p.x*6.)*wal*step(0.,-p.z+.1);}
 else if(k<9.5){}
 else if(k<11.5){float s=k<10.5?1.:-1.;rz(p,n,vec3(s*.14,.50,0.),s*(.35+.75*abs(sin(uTime*13.+sd*30.))));}
 else rx(p,n,vec3(0.,.27,0.),ph*1.2);
 if(roll!=0.)rz(p,n,vec3(0.,.02,0.),roll);if(lean!=0.)rx(p,n,vec3(0.,.12,0.),lean);if(tw!=0.&&k>.5)ry(p,n,vec3(0.),-tw);
 p.y+=hop;if(act>3.5&&act<4.5)rx(p,n,vec3(0.,.45,0.),1.18);
 if(act>4.5&&act<5.5){float e=1.-(1.-b)*(1.-b);rx(p,n,vec3(0.,.12,0.),-1.5*e);}
 float cy=cos(iA.w),sy=sin(iA.w);p*=sc;vec3 w=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy)+iA.xyz;n=normalize(vec3(n.x*cy+n.z*sy,n.y,-n.x*sy+n.z*cy));vW=w;vN=n;vK=act>4.5&&act<5.5?b:0.;
 int q=int(own);vec3 tc=q==1?uTC[1]:q==2?uTC[2]:q==3?uTC[3]:q==4?uTC[4]:uTC[0];
 if(aX.x>-.5)vC=aC*mix(vec3(1.),tc,clamp(aX.x,0.,1.));else if(aX.x>-1.5){float s=fract(sd*3.77);vC=s<.34?vec3(.60,.33,.185):s<.72?vec3(.46,.235,.125):vec3(.29,.14,.072);}else{float s=fract(sd*5.13);vC=s<.8?vec3(.040,.028,.026):vec3(.46,.44,.42);}
 vLk=lk;vec3 z=(uShM*vec4(w+vec3(0.,.12,0.),1.)).xyz*.5+.5;vSh=step(z.z-.002,texture2D(uSh,z.xy).r);
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
 if(uOut>0.){vec3 td=q==1?uTD[1]:q==2?uTD[2]:q==3?uTD[3]:q==4?uTD[4]:uTD[0];vC=td;vec2 m=(projectionMatrix*viewMatrix*vec4(n,0.)).xy;float l=length(m);if(l>1e-5)gl_Position.xy+=m/l*uOut/uRes*2.*gl_Position.w;gl_Position.z+=.0006*gl_Position.w;}}`;
const FS=HEAD+`varying vec3 vC,vN,vW;varying float vLk,vSh,vK;uniform float uOut;
void main(){float veil=step(1.5,vLk)*step(vLk,2.5);if((veil>.5||vK>.72)&&mod(floor(gl_FragCoord.x*.5)+floor(gl_FragCoord.y*.5),2.)<.5)discard;
 if(uOut>0.){gl_FragColor=vec4(pow(vC,vec3(.4545)),1.);return;}
 vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;float ice=step(.5,vLk)*step(vLk,1.5),sh=step(2.5,vLk)*step(vLk,3.5),hot=step(3.5,vLk)*step(vLk,4.5);
 float l=smoothstep(-.02,.42,dot(N,uSun))*(.35+.65*vSh);vec3 E=normalize(uEye-vW);float f=pow(1.-max(dot(N,E),0.),3.);
 vec3 c=vC*(uSunC*l*1.10+mix(uGndA,uSkyA,.5+.5*N.y)*1.12);c+=vC*f*.35;
 c=mix(c,vec3(.36,.74,.98)*(.62+.5*l)+f*.4,ice*.80);c=mix(c,vec3(1.,.70,.08)*(.72+.55*l)+f*.6+.10*sin(uTime*8.+vW.x*5.),sh*.86);c=mix(c,vec3(1.,.20,.04)*(.7+.5*l),hot*(.24+.14*sin(uTime*9.)));
 gl_FragColor=vec4(tone(c),1.);}`;
export class Army{
 constructor(G){this.G=G;const U={...W,uBig:{value:1},uRes:{value:new THREE.Vector2(800,1700)},uTC:{value:SIDE.map(()=>new THREE.Vector3())},uTD:{value:SIDE.map(()=>new THREE.Vector3())}};this.U=U;
  const mat=(fam,out)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:out?THREE.BackSide:THREE.DoubleSide,uniforms:{...U,uFam:{value:fam},uOut:{value:out}}});
  this.sets={};this.outs=[];const add=(key,g,fam,line=1.5)=>{const at=['iA','iB','iC'].map(n=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(MAXI*4),4).setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a}),m=new THREE.Mesh(g,mat(fam,0));m.frustumCulled=false;m.visible=false;G.air.add(m);let o=null;if(line){o=new THREE.Mesh(g,mat(fam,line));o.frustumCulled=false;o.visible=false;G.air.add(o);o.material.uniforms.uOut.base=line;this.outs.push(o)}this.sets[key]={g,at,m,o,n:0}};
  for(let r=1;r<5;r++)add('m'+r,crowd(r),r);for(let k=1;k<9;k++)add('k'+k,odd(k),4,1.2);add('boat',huri(),0,1.2);
  // a soft shadow under each foot
  const sp=this.sp=new Float32Array(MAXI*4),g=this.sg=new THREE.BufferGeometry();g.setAttribute('position',this.sa=new THREE.BufferAttribute(sp,4).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aO',this.so=new THREE.BufferAttribute(this.sO=new Float32Array(MAXI),1).setUsage(THREE.DynamicDrawUsage));g.setDrawRange(0,0);
  this.shade=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uPx:{value:1},uTC:U.uTC,uEye:W.uEye},vertexShader:`attribute float aO;uniform vec3 uEye;uniform float uPx;uniform vec3 uTC[5];varying vec3 vT;void main(){int o=int(aO+.5);vec3 t=o==1?uTC[1]:o==2?uTC[2]:o==3?uTC[3]:o==4?uTC[4]:vec3(.1);vT=pow(t,vec3(.4545));vec4 q=vec4(position.xyz,1.);gl_Position=projectionMatrix*viewMatrix*q;vec4 b=projectionMatrix*viewMatrix*vec4(position.xyz+normalize(uEye-position.xyz)*.42,1.);gl_Position.z=b.z/b.w*gl_Position.w;gl_PointSize=uPx*.52/gl_Position.w;}`,fragmentShader:`precision mediump float;varying vec3 vT;void main(){vec2 q=gl_PointCoord-.5;q.y*=1.55;q.x-=.05;float d=dot(q,q)*4.4;float a=smoothstep(1.,.62,d);if(a<.02)discard;float c=smoothstep(.75,.2,d);gl_FragColor=vec4(mix(vT*.92,vT*.42,c),a*mix(.40,.56,c));}`}));this.shade.frustumCulled=false;this.shade.renderOrder=-1;G.air.add(this.shade);
  this.cast=[];this.colours()}
 colours(){SIDE.forEach((s,i)=>{this.U.uTC.value[i].set(...s.cloth);this.U.uTD.value[i].set(...[1,3,5].map(k=>Math.pow(parseInt(s.dark.slice(k,k+2),16)/255,2.2)*.42+.004))})}
 // people that are only there to be seen
 fall(e,S){if(this.cast.length>NC)return;const a=Math.random()*6.283;this.cast.push({act:FALL,own:e.own,x:e.x,y:.02,z:e.z,yaw:a,t:0,T:.85+Math.random()*.25,vx:-Math.sin(a)*(.5+Math.random()*.6),vz:-Math.cos(a)*(.5+Math.random()*.6),vy:1.9+Math.random()*.9,sd:Math.random(),big:1})}
 dance(x,z,own,n,T=2.8,act=DANCE){if(!own)return;const r=SIDE[own].reg;for(let i=0;i<n&&this.cast.length<NC;i++){const u=n>1?i/(n-1)-.5:0,a=u*2.5,R=r===4?1.36:1.32;this.cast.push({act,own,x:x+Math.sin(a)*R,y:0,z:z+Math.cos(a)*R*.94,yaw:r===4?a*.35:a,t:-i*.04,T:T+Math.random()*.2,vx:0,vz:0,vy:0,sd:Math.random(),ph:r===2||r===4?0:i*.9,rate:r===1?7.4:r===2?4.4:r===3?6.6:6.2,big:1.06})}}
 clear(){this.cast.length=0}
 put(set,x,y,z,yaw,own,sd,sc,look,ph,act,b,shadow=1){if(set.n>=MAXI)return;const q=set.n++*4,[A,B,C]=set.at;A.array[q]=x;A.array[q+1]=y;A.array[q+2]=z;A.array[q+3]=yaw;B.array[q]=own;B.array[q+1]=sd;B.array[q+2]=sc;B.array[q+3]=look;C.array[q]=ph;C.array[q+1]=act;C.array[q+2]=b;C.array[q+3]=0;if(shadow&&this.ns<MAXI){const j=this.ns++*4;this.sp[j]=x+.03;this.sp[j+1]=.03;this.sp[j+2]=z+.01;this.sp[j+3]=shadow;this.sO[j>>2]=own}}
 // k: how far we are between two steps of the battle, 0 to 1
 frame(S,k,dt,o={}){const sets=this.sets,n=S.n,N=S.nodes,T=S.time,sea=this.G.stage&&this.G.stage.reg==='sea';for(const q in sets)sets[q].n=0;this.ns=0;const tk=dt>0?1-Math.exp(-dt*11):0,SZ=.71;
  for(let i=0;i<n;i++){const own=S.own[i],kd=S.kind[i],reg=SIDE[own].reg||(i&3)+1,set=sets[kd===MAN?'m'+reg:'k'+kd],sd=S.sd[i]/65535;let x=S.px[i]+(S.x[i]-S.px[i])*k,z=S.pz[i]+(S.z[i]-S.pz[i])*k;const vx=S.x[i]-S.px[i],vz=S.z[i]-S.pz[i],st=vx*vx+vz*vz,home=S.flag[i]&HOME;let yaw;
   if(st>1e-6)yaw=Math.atan2(vx,vz);else{const B=N[home?S.a[i]:S.b[i]];yaw=Math.atan2(B.x-x,B.z-z)}
   // people walk around a house that stands in their way, never through it (only the picture: the battle does not change)
   if(!S.mode[i]&&st>1e-7){const l=1/Math.sqrt(st),ux=vx*l,uz=vz*l;for(let j=0;j<N.length;j++){if(j===S.a[i]||j===S.b[i])continue;const rx=x-N[j].x,rz=z-N[j].z;if(rx*rx+rz*rz>5.3)continue;const al=rx*ux+rz*uz,la=rx*uz-rz*ux,q=Math.abs(al)/2.05;if(q>=1)continue;const sd2=la!==0?Math.sign(la):sd<.5?-1:1,w=Math.cos(q*1.5708)**2,need=1.06*w,L=Math.abs(la);if(L>=need+.55*w)continue;const to=need+L*(.55*w)/(need+.55*w||1),mv=(to-L)*Math.min(1,w*3);if(mv<=0)continue;x+=uz*sd2*mv;z-=ux*sd2*mv;const sl=-Math.sign(al)*Math.sin(q*3.1416)*.5*sd2*Math.min(1,mv*1.3);yaw=Math.atan2(ux*1+uz*sl,uz*1-ux*sl);break}}
   const f0=S.face[i];if(f0<90){let q=yaw-f0;q-=Math.round(q/6.28319)*6.28319;yaw=f0+q*tk}S.face[i]=yaw;
   const ice=S.ice[i]>0,sn=Math.sin(yaw),cs=Math.cos(yaw),jx=(sd-.5)*.055;x+=cs*jx+sn*(sd*3%1-.5)*.10;z+=-sn*jx+cs*(sd*3%1-.5)*.10;
   const A=N[S.a[i]],B=N[S.b[i]],da=Math.hypot(x-A.x,z-A.z),db=Math.hypot(x-B.x,z-B.z),near=home?da:db,goal=home?A:B,foe=!home&&!S.friend(B.own,own),up=Math.min(1,Math.min(da,db)*1.5-.25);let y=0,sc=SZ*(.55+.45*Math.max(0,up)),act=WALK,b=0;
   const s=S.s[i]-(1-k)*Math.sqrt(st);let ph=s*12.2+sd*.9;
   if(ice){act=S.flag[i]&LIFT?FLY:WALK}else if(S.mode[i]===1&&kd===MAN){const L=da+db,u=Math.min(1,da/(L||1));y+=Math.sin(u*3.1416)*Math.min(1.7,L*.27)+.02;act=FLY;b=T*9+sd*9}
   else if(kd===MAN){const wet=sea&&da>1.32&&db>1.32;if(wet){act=ROW;b=T*8.5+sd*2.2+(i&7)*.12;const w=.035*Math.sin(T*2.6+x*1.6+z);y=.005+w;this.put(sets.boat,x,y,z,yaw,own,sd,SZ*1.30,0,0,STILL,0);y-=.055}else if(foe&&near<1.75&&near>.4){act=CHARGE;b=T*13+sd*6.283}}
   if(kd===STONE){y=.02+Math.abs(Math.sin(T*7+sd*6.28))*.30;ph=T*7}else if(kd===HEN)y=Math.abs(Math.sin(T*9+sd*6.28))*.05;else if(kd===BONE)y=ice?-.35*(S.ice[i]/.6):0;else if(kd===GHOST)y=.12+.07*Math.sin(T*3+sd*9);
   if(S.flag[i]&LIFT)y+=Math.min(1.3,(4-S.ice[i])*1.4)+Math.sin(T*3+sd*6.28)*.1;const a=Math.abs(S.att[i]);if(a>=5)sc*=2.05;else if(a>1.05)sc*=1.15;else if(a<.95&&kd===MAN)sc*=.72;
   const look=ice&&!(S.flag[i]&LIFT)&&kd!==BONE&&kd!==SAND?1:S.veil[i]>0&&kd!==SEED?2:S.flag[i]&AURA?3:a>1.2&&a<5&&kd===MAN?4:0;if(look===2&&own!==1&&!o.all){if(sd<.5)continue}
   this.put(set,x,y,z,yaw,own,sd,sc,look,ph,kd===STONE?STILL:act,b,1)}
  // guards at the door: one, two or three, so a glance tells how full the house is
  if(!o.quiet)for(const v of N){if(!v.own||v.fx.pot)continue;const c=v.units<1?0:v.units<14?1:v.units<34?2:3,r=SIDE[v.own].reg||1,see=!o.hide||o.hide(v);for(let j=0;j<(see?c:1);j++){const sx=j===0?-.86:j===1?.86:-.52,zz=j===2?.96:.62,sd=((v.i*37+j*91)%97)/97,hot=v.sos>.9;this.put(sets['m'+r],v.x+sx,0,v.z+zz,(j===1?.35:-.35),v.own,sd,SZ*1.04,0,0,hot?CHEER:IDLE,T*(hot?5:2.2)+j*2,1)}}
  for(let i=this.cast.length-1;i>=0;i--){const c=this.cast[i];c.t+=dt;if(c.t>=c.T){this.cast.splice(i,1);continue}if(c.t<0)continue;const r=SIDE[c.own].reg||(i&3)+1;if(c.act===FALL){c.vy-=9*dt;c.y=Math.max(.02,c.y+c.vy*dt);const d=c.y>.03?1:Math.exp(-dt*7);c.vx*=d;c.vz*=d;c.x+=c.vx*dt;c.z+=c.vz*dt;const u=c.t/c.T;this.put(sets['m'+r],c.x,c.y,c.z,c.yaw,c.own,c.sd,SZ*c.big,0,0,FALL,Math.min(1,u*2.1)*(u>.72?1:.7),1)}else{const g=Math.min(1,c.t*6)*Math.min(1,(c.T-c.t)*6);this.put(sets['m'+r],c.x,0,c.z,c.yaw,c.own,c.sd,SZ*c.big*g,0,0,c.act,(c.ph||0)+S.time*0+c.t*(c.rate||6),1)}}
  let tot=0;for(const q in sets)tot+=sets[q].n;for(const q in sets){const s=sets[q],v=s.n>0;s.m.visible=v;if(s.o)s.o.visible=v&&tot<900;s.g.instanceCount=s.n;if(v)for(const a of s.at){a.clearUpdateRanges();a.addUpdateRange(0,s.n*4);a.needsUpdate=true}}
  this.sg.setDrawRange(0,this.ns);if(this.ns){this.sa.clearUpdateRanges();this.sa.addUpdateRange(0,this.ns*4);this.sa.needsUpdate=true;this.so.clearUpdateRanges();this.so.addUpdateRange(0,this.ns);this.so.needsUpdate=true}
  const G=this.G;this.shade.material.uniforms.uPx.value=G.h*G.dpr/Math.tan(G.cam.fov*Math.PI/360)*.5;this.U.uRes.value.set(G.w*G.dpr,G.h*G.dpr);const px=Math.max(.8,G.dpr*.55);for(const m of this.outs)m.material.uniforms.uOut.value=m.material.uniforms.uOut.base*px}
}
