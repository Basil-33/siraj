// Clear daylight: one sun, one sky, clean colours. The team colour is only where it is painted, it never spills on the street.
import*as THREE from'three';
export const LF={x:-8,z:-14.4,w:16,h:28.8};
export const W={uTime:{value:0},uLFb:{value:new THREE.Vector4(LF.x,LF.z,1/LF.w,1/LF.h)},uSun:{value:new THREE.Vector3(-.52,.86,.44).normalize()},uSunC:{value:new THREE.Color(.86,.79,.66)},uSkyA:{value:new THREE.Color(.46,.48,.53)},uGndA:{value:new THREE.Color(.47,.42,.35)},uSh:{value:null},uShM:{value:new THREE.Matrix4()},uFog:{value:new THREE.Color(.78,.72,.58)},uEye:{value:new THREE.Vector3()},uClear:{value:0},uMap:{value:null},uMask:{value:null},uExp:{value:1}};
export const HEAD=`precision highp float;
uniform float uTime,uClear,uExp;uniform sampler2D uSh;uniform vec4 uLFb;uniform vec3 uSun,uSunC,uSkyA,uGndA,uFog,uEye;uniform mat4 uShM;
float shade(vec3 w,vec3 n){vec3 s=(uShM*vec4(w+n*.045,1.)).xyz*.5+.5;if(s.x<.003||s.x>.997||s.y<.003||s.y>.997)return 1.;float z=s.z-.0016,a=0.;vec2 e=vec2(.62/1024.);
 a+=step(z,texture2D(uSh,s.xy+e*vec2(-1.5,-.5)).r)+step(z,texture2D(uSh,s.xy+e*vec2(.5,-1.5)).r)+step(z,texture2D(uSh,s.xy+e*vec2(1.5,.5)).r)+step(z,texture2D(uSh,s.xy+e*vec2(-.5,1.5)).r)+step(z,texture2D(uSh,s.xy+e*vec2(-3.,1.)).r)*.5+step(z,texture2D(uSh,s.xy+e*vec2(3.,-1.)).r)*.5;return a/5.;}
vec3 far(vec3 c,vec3 w){float e=max(max(abs(w.x)-5.9,0.)*.36,max(max(-w.z-9.6,0.)*.24,max(w.z-10.,0.)*.26));return mix(c,uFog,(1.-exp(-e*e*1.1))*(1.-uClear)*.9);}
vec3 tone(vec3 c){c=max(c,0.)*uExp;float m=max(c.r,max(c.g,c.b));c/=1.+max(m-.9,0.)*.72;return pow(min(c,1.),vec3(.4545));}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`;
const V=`attribute vec4 aCol,aEx;varying vec2 vUv;varying vec3 vN,vW;varying vec4 vCol,vEx;uniform float uTime,uPop,uRise;
void main(){vUv=uv;vCol=aCol;vEx=aEx;vec3 p=position;float q=uPop;p.y*=(1.+q);p.xz*=(1.-q*.45);p.y*=uRise;vec4 w=modelMatrix*vec4(p,1.);if(aEx.w>0.){w.xz+=vec2(sin(uTime*2.6+w.x*1.7+w.z),cos(uTime*2.1+w.z*1.9))*aEx.w*.05;}vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
// mask: red is glass or lamp, green is how late it fills, blue is where the team colour goes
const F=HEAD+`varying vec2 vUv;varying vec3 vN,vW;varying vec4 vCol,vEx;uniform sampler2D uMap,uMask;uniform float uLit,uFlash,uHush;uniform vec3 uTeam,uWin;
void main(){vec3 tx=texture2D(uMap,vUv).rgb,mk=texture2D(uMask,vUv).rgb;vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;
 vec3 alb=tx*tx*vCol.rgb;alb=mix(alb,alb*uTeam,clamp(max(vEx.x,mk.b),0.,1.));
 float sh=shade(vW,N),nl=max(dot(N,uSun),0.);vec3 am=mix(uGndA,uSkyA,.5+.5*N.y);
 vec3 E=normalize(uEye-vW);float f=pow(1.-max(dot(N,E),0.),3.);
 vec3 c=alb*(uSunC*nl*sh*1.12+am)*vCol.a;
 float g=mk.r,lit=vEx.y<-.5?0.:smoothstep(-.005,.045,uLit-(vEx.y+mk.g*vEx.z)-.004);
 vec3 glass=mix(vec3(.030,.052,.095),vec3(.20,.31,.42),.25+.55*f+.2*(1.-vUv.y));glass=mix(glass,alb*(uSunC*nl*sh+am),step(.5,tx.r));glass=mix(glass,uWin*(.62+.5*nl*sh),lit);
 if(vEx.x<-.5)glass=mix(vec3(.10,.05,.03),vec3(1.,.42,.06)*(1.05+.22*sin(uTime*9.+vW.x*7.)),step(.001,uLit));
 c=mix(c,glass,g);
 c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(.86,.94,1.06),uHush*.62);
 c=mix(c,uTeam*1.1+.14,min(.86,uFlash*(.34+.5*f)));
 gl_FragColor=vec4(tone(far(c,vW)),1.);}`;
export function houseMat(){return new THREE.ShaderMaterial({vertexShader:V,fragmentShader:F,side:THREE.DoubleSide,uniforms:{...W,uLit:{value:0},uFlash:{value:0},uPop:{value:0},uRise:{value:1},uHush:{value:0},uTeam:{value:new THREE.Color(.5,.5,.56)},uWin:{value:new THREE.Color(1,1,1)}}})}
export const MAXN=28;
export function groundMat(){return new THREE.ShaderMaterial({uniforms:{...W,uG:{value:null},uWat:{value:null}},vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:HEAD+`varying vec3 vW;uniform sampler2D uG,uWat;
 void main(){vec2 p=vW.xz,uv=(p-uLFb.xy)*uLFb.zw;vec3 tx=texture2D(uG,uv).rgb;float wat=texture2D(uWat,uv).r,sh=mix(shade(vW,vec3(0.,1.,0.)),1.,wat*.5);vec3 li=uSunC*uSun.y*sh+uSkyA,c=tx*tx*li;
  if(wat>.01){float t=uTime*.4;vec2 q=p*vec2(1.25,1.9);float a=vn(q+vec2(t,t*.5)),b=vn(q*1.9-vec2(t*.7,-t*.8));float w=abs(a-b);float line=smoothstep(.075,.0,w)*smoothstep(.25,.6,vn(p*.7+3.));vec3 s=c*(.93+.14*a);s=mix(s,vec3(.92,1.,1.)*li*.95,line*.42);s+=vec3(1.)*smoothstep(.86,.97,vn(p*5.+vec2(uTime*1.1,-uTime*.6))*vn(p*2.3-uTime*.3)*1.75)*.30*sh;c=mix(c,s,wat);}
  gl_FragColor=vec4(tone(far(c,vW)),1.);}`})}
// the round court under every building: a stone floor and one clean ring in the colour of its owner
export function padMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{...W},vertexShader:`attribute vec4 iP,iC,iD,iE;varying vec2 vQ;varying vec3 vW;varying vec4 vC,vD,vE;void main(){vQ=position.xz;vC=iC;vD=iD;vE=iE;vec3 w=vec3(iP.x+position.x*iP.z,iP.w,iP.y+position.z*iP.z);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:HEAD+`varying vec2 vQ;varying vec3 vW;varying vec4 vC,vD,vE;
 float box(float d,float a,float b,float w){return smoothstep(a-w,a+w,d)*(1.-smoothstep(b-w,b+w,d));}
 void main(){float d=length(vQ);if(d>1.)discard;float w=max(fwidth(d),.004)*.75,an=atan(vQ.y,vQ.x),own=step(.5,vC.a);
  float sw=smoothstep(-w,w,vD.a*1.12-d);vec3 team=mix(vD.rgb,vC.rgb,sw);vec3 stone=vec3(.80,.72,.57),white=vec3(.95,.92,.84),c=stone;
  // paving: rings and joints, then an eight pointed star
  float j=max(box(d,.38,.395,w),box(fract(an/6.28318*16.),.0,.035/(d*4.+.2),.02)*step(.39,d));c=mix(c,stone*.80,j*.55);
  vec2 a=abs(vQ),r=abs(mat2(.7071,-.7071,.7071,.7071)*vQ);float st=min(max(a.x,a.y),max(r.x,r.y));c=mix(c,mix(stone,team,.0+.42*own),box(st,.46,.52,w)*.9);
  float in0=mix(.80,.74,own),ring=box(d,in0,.955,w);c=mix(c,white,box(d,in0-.035,1.,w));c=mix(c,team,ring);
  float tri=abs(fract(an/6.28318*26.)-.5)*2.,k=(d-in0-.03)/(.9-in0);c=mix(c,mix(team,white,.62),own*step(tri,1.-k*1.5)*step(0.,k)*box(d,in0+.03,.95,w)*.9);
  c*=uSunC*uSun.y*shade(vW,vec3(0.,1.,0.))+uSkyA;
  c=mix(c,vec3(1.,.13,.08),vE.x*ring*(.45+.35*sin(uTime*13.)));c=mix(c,vec3(1.),vE.y*box(d,in0-.03,1.,w)*(.5+.2*sin(uTime*8.)));
  gl_FragColor=vec4(tone(far(c,vW)),(1.-smoothstep(1.-w*2.,1.,d))*vE.z);}`})}
// soft red mist that only touches the edges of the screen while somebody is hit
export function mistMat(){return new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{uTime:W.uTime,uA:{value:0},uE:{value:new THREE.Vector4()},uR:{value:.5}},vertexShader:`varying vec2 vU;void main(){vU=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`precision mediump float;varying vec2 vU;uniform float uTime,uA,uR;uniform vec4 uE;
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 q=vU;float x=max(0.,abs(q.x)-.52)/.48,y=max(0.,abs(q.y)-.74)/.26;float side=q.x<0.?uE.x:uE.y,ver=q.y<0.?uE.z:uE.w;x*=.72+.5*side;y*=.72+.5*ver;float d=sqrt(x*x+y*y);vec2 p=q*vec2(1.6,1.6/uR);float m=n(p*2.2+vec2(uTime*.16,-uTime*.12))*.62+n(p*4.6-vec2(uTime*.2,uTime*.1))*.38;
  float a=smoothstep(.0,1.15,d+ (m-.5)*.42*smoothstep(0.,.35,d))*uA;gl_FragColor=vec4(mix(vec3(.93,.20,.20),vec3(.80,.07,.12),d),a*.6);}`})}
export function rtShadow(){const t=new THREE.WebGLRenderTarget(1024,1024,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true});t.depthTexture=new THREE.DepthTexture(1024,1024,THREE.UnsignedIntType);return t}
