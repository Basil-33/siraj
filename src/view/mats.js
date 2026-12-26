import*as THREE from'three';
export const LF={x:-8,z:-14.4,w:16,h:28.8,rw:160,rh:288};
export const W={uTime:{value:0},uLF:{value:null},uLFb:{value:new THREE.Vector4(LF.x,LF.z,1/LF.w,1/LF.h)},uMoon:{value:new THREE.Vector3(-.58,.7,.42).normalize()},uMoonC:{value:new THREE.Color(.15,.21,.46)},uSkyA:{value:new THREE.Color(.036,.050,.150)},uGndA:{value:new THREE.Color(.020,.022,.070)},uSh:{value:null},uShM:{value:new THREE.Matrix4()},uFog:{value:new THREE.Color(.0045,.0055,.021)},uDawn:{value:0},uEye:{value:new THREE.Vector3()},uClear:{value:0},uMap:{value:null},uMask:{value:null},uExp:{value:1}};
export const HEAD=`precision highp float;
uniform float uTime,uDawn,uClear,uExp;uniform sampler2D uLF,uSh;uniform vec4 uLFb;uniform vec3 uMoon,uMoonC,uSkyA,uGndA,uFog,uEye;uniform mat4 uShM;
vec3 lf(vec2 p){return texture2D(uLF,(p-uLFb.xy)*uLFb.zw).rgb;}
float shade(vec3 w,vec3 n){vec3 s=(uShM*vec4(w+n*.045,1.)).xyz*.5+.5;if(s.x<.003||s.x>.997||s.y<.003||s.y>.997)return 1.;float z=s.z-.0016,a=0.;vec2 e=vec2(.62/1024.);
 a+=step(z,texture2D(uSh,s.xy+e*vec2(-1.5,-.5)).r)+step(z,texture2D(uSh,s.xy+e*vec2(.5,-1.5)).r)+step(z,texture2D(uSh,s.xy+e*vec2(1.5,.5)).r)+step(z,texture2D(uSh,s.xy+e*vec2(-.5,1.5)).r)+step(z,texture2D(uSh,s.xy+e*vec2(-3.,1.)).r)*.5+step(z,texture2D(uSh,s.xy+e*vec2(3.,-1.)).r)*.5;return a/5.;}
vec3 moonC(){return mix(uMoonC,vec3(.80,.42,.30),uDawn);}vec3 skyA(){return mix(uSkyA,vec3(.20,.105,.17),uDawn);}vec3 gndA(){return mix(uGndA,vec3(.08,.045,.07),uDawn);}
vec3 fogC(){return mix(uFog,vec3(.075,.028,.05),uDawn);}
vec3 far(vec3 c,vec3 w){float e=max(max(abs(w.x)-5.6,0.)*.42,max(max(-w.z-9.2,0.)*.3,max(w.z-9.6,0.)*.34));return mix(c,fogC(),(1.-exp(-e*e*1.1))*(1.-uClear));}
vec3 tone(vec3 c){c=max(c,0.)*uExp;c=c*(1.+c*.09)/(1.+c*.82);return pow(c,vec3(.4545));}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`;
const V=`attribute vec4 aCol,aEx;varying vec2 vUv;varying vec3 vN,vW;varying vec4 vCol,vEx;uniform float uTime,uPop,uRise;
void main(){vUv=uv;vCol=aCol;vEx=aEx;vec3 p=position;float q=uPop;p.y*=(1.+q);p.xz*=(1.-q*.45);p.y*=uRise;vec4 w=modelMatrix*vec4(p,1.);if(aEx.w>0.){w.xz+=vec2(sin(uTime*1.9+w.x*1.7+w.z),cos(uTime*1.5+w.z*1.9))*aEx.w*.05;}vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const F=HEAD+`varying vec2 vUv;varying vec3 vN,vW;varying vec4 vCol,vEx;uniform sampler2D uMap,uMask;uniform float uLit,uFlash,uHush;uniform vec3 uTeam,uWin;
void main(){vec3 tx=texture2D(uMap,vUv).rgb,mk=texture2D(uMask,vUv).rgb;vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;
 vec3 alb=tx*tx*vCol.rgb;alb=mix(alb,alb*uTeam,vEx.x);
 float sh=shade(vW,N),nl=max(dot(N,uMoon),0.);vec3 l=lf(vW.xz);float low=exp(-max(vW.y,0.)*.75);
 vec3 c=alb*(moonC()*nl*sh+mix(gndA(),skyA(),.5+.5*N.y)+l*(.30+.70*(1.-abs(N.y)))*low*1.9);c*=vCol.a;
 if(vEx.w<-.5){float s=vn(vW.xz*9.+uTime*.7)*vn(vW.zx*11.-uTime*.9);c+=vec3(.05,.2,.24)+l*.25+pow(s,2.)*vec3(.7,1.,1.1);}
 float g=mk.r,lit;vec3 wc;if(vEx.y<-.5){float L=max(l.r,max(l.g,l.b));lit=smoothstep(-vEx.z*.5,-vEx.z*.5+.16,L);wc=l/max(L,.05);wc=mix(wc,vec3(1.,.8,.55),.18)*.62;}else{lit=smoothstep(-.005,.045,uLit-(vEx.y+mk.g*vEx.z)-.004);wc=uWin;}
 float fl=.93+.07*sin(uTime*2.7+vW.x*7.+vW.y*13.+vW.z*5.);
 c=mix(c,vec3(.010,.013,.040)+skyA()*.12*pow(1.-vUv.y,2.),g*(1.-lit));c=mix(c,wc*wc*3.1*fl*(1.-uHush*.85),g*lit);
 vec3 E=normalize(uEye-vW);float f=pow(1.-max(dot(N,E),0.),3.);c+=skyA()*f*.22*alb;
 c+=uTeam*uFlash*(.35+.65*f);
 gl_FragColor=vec4(tone(far(c,vW)),1.);}`;
export function houseMat(){return new THREE.ShaderMaterial({vertexShader:V,fragmentShader:F,side:THREE.DoubleSide,uniforms:{...W,uLit:{value:0},uFlash:{value:0},uPop:{value:0},uRise:{value:1},uHush:{value:0},uTeam:{value:new THREE.Color(.5,.5,.56)},uWin:{value:new THREE.Color(1,1,1)}}})}
export const MAXN=28;
export function groundMat(){const N=[...Array(MAXN)].map(()=>new THREE.Vector4()),C=[...Array(MAXN)].map(()=>new THREE.Vector4());
 return new THREE.ShaderMaterial({uniforms:{...W,uG:{value:null},uWat:{value:null},uN:{value:N},uC:{value:C},uCount:{value:0},uSea:{value:0},uGob:{value:1}},vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:HEAD+`varying vec3 vW;uniform sampler2D uG,uWat;uniform vec4 uN[${MAXN}],uC[${MAXN}];uniform int uCount;uniform float uSea,uGob;
 float rosette(vec2 v,float k,float r){float n=k<1.5?8.:k<2.5?6.:k<3.5?4.:3.;float t=atan(v.y,v.x)+uTime*.05*(k<1.5||k>2.5&&k<3.5?1.:-1.),s=3.14159/n,a=abs(mod(t+s,2.*s)-s);vec2 q=r*vec2(cos(a),sin(a));float w=.022+r*.03,o=0.;
  for(int i=0;i<3;i++){float fi=float(i),c=1.02+fi*.62,ph=.5+.22*fi;float d=abs(dot(q,vec2(cos(ph),sin(ph)))-c*cos(ph)*.98);o=max(o,smoothstep(w*1.7,w*.35,d));}
  float d2=abs(q.y-.0-.16*r);o=max(o,smoothstep(w*1.4,w*.3,d2)*.75);return o;}
 void main(){vec2 p=vW.xz,uv=(p-uLFb.xy)*uLFb.zw;vec3 tx=texture2D(uG,uv).rgb;vec2 e=vec2(.03*uLFb.z,0.),e2=vec2(0.,.03*uLFb.w);
  float hx=texture2D(uG,uv-e).g-texture2D(uG,uv+e).g,hz=texture2D(uG,uv-e2).g-texture2D(uG,uv+e2).g;vec3 N=normalize(vec3(hx*1.3,1.,hz*1.3));
  vec3 alb=tx*tx;float wat=texture2D(uWat,uv).r;float sh=shade(vW,vec3(0.,1.,0.));vec3 L=lf(p);
  p+=(vec2(vn(p*.9),vn(p*.9+7.))-.5)*.5;float b1=0.,b2=0.,o1=0.,d1=9.,k1=0.;vec2 v1=vec2(0.);vec3 c1=vec3(0.),wave=vec3(0.);
  for(int i=0;i<${MAXN};i++){if(i>=uCount)break;vec4 n=uN[i],c=uC[i];if(n.w<=0.)continue;vec2 v=p-n.xy;float d=length(v);if(d>6.2)continue;float own=floor(c.w),w=n.w*exp(-d*d/(n.z*n.z*.72));if(w>b1){if(own!=o1)b2=b1;b1=w;o1=own;d1=d;v1=v;c1=c.rgb;}else if(own!=o1&&w>b2)b2=w;float wv=fract(c.w);if(wv>0.){float R=wv*5.2;wave+=c.rgb*exp(-pow((d-R)/(.22+wv*.5),2.))*(1.-wv)*1.5;}}
  float inT=smoothstep(.05,.24,b1);float gob=rosette(v1,o1,d1)*uGob*exp(-pow(max(d1-.7,0.)*.42,2.))*smoothstep(.55,1.,d1);
  L*=1.-gob*.62*inT;
  float rim=exp(-pow((b1-.085)/.022,2.))*.42;float front=b2>.05?exp(-pow((b1-b2)/.045,2.)):0.;
  if(wat>.01){vec2 q=p*vec2(1.5,2.6);float t=uTime*.35;float a=vn(q+vec2(t,t*.6)),b=vn(q*2.1-vec2(t*.8,-t));float h=a*.6+b*.4;vec3 deep=mix(vec3(.010,.050,.085),vec3(.020,.115,.135),texture2D(uG,uv).g);vec3 w=deep*(.75+.6*h)+moonC()*.10*smoothstep(.66,.86,h)*sh;w+=L*(.16+.9*smoothstep(.52,.8,h));alb=mix(alb,vec3(0.),wat);vec3 land=alb*(moonC()*max(dot(N,uMoon),0.)*sh+skyA()+L*1.25);vec3 c=mix(land,w,wat);c+=c1*rim*.8+c1*front*1.1+wave;gl_FragColor=vec4(tone(far(c,vW)),1.);return;}
  vec3 c=alb*(moonC()*max(dot(N,uMoon),0.)*sh+skyA()+L*1.75)+L*.02;
  c+=(c1*rim*.5+c1*front*.75)*(.3+tx.g*.7)+wave*(.25+tx.g*.75);
  gl_FragColor=vec4(tone(far(c,vW)),1.);}`})}
// low resolution map of all the light in the streets
export function lightMat(){const N=[...Array(MAXN)].map(()=>new THREE.Vector4()),C=[...Array(MAXN)].map(()=>new THREE.Vector4());
 return new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{uLFb:W.uLFb,uN:{value:N},uC:{value:C},uCount:{value:0},uTime:W.uTime},vertexShader:`varying vec2 vP;uniform vec4 uLFb;void main(){vP=uLFb.xy+(position.xy*.5+.5)/uLFb.zw;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`precision highp float;varying vec2 vP;uniform vec4 uN[${MAXN}],uC[${MAXN}];uniform int uCount;uniform float uTime;
 void main(){vec3 sum=vec3(0.),c1=vec3(0.);float b1=0.,b2=0.,o1=0.;for(int i=0;i<${MAXN};i++){if(i>=uCount)break;vec4 n=uN[i],c=uC[i];if(n.w<=0.)continue;vec2 v=vP-n.xy;float d2=dot(v,v),own=floor(c.w),w=n.w*exp(-d2/(n.z*n.z*.72));float fl=.95+.05*sin(uTime*2.3+n.x*5.);sum+=c.rgb*n.w*fl*(1.05*exp(-d2/1.1)+.12*exp(-d2/7.));if(w>b1){if(own!=o1)b2=b1;b1=w;o1=own;c1=c.rgb;}else if(own!=o1&&w>b2)b2=w;}
 float t=smoothstep(.045,.22,b1)*smoothstep(-.01,.05,b1-b2);gl_FragColor=vec4(sum+c1*t*(.30+.22*b1),1.);}`})}
export function rtLight(gl){const half=gl.extensions.has('EXT_color_buffer_float')||gl.extensions.has('EXT_color_buffer_half_float');return new THREE.WebGLRenderTarget(LF.rw,LF.rh,{type:half?THREE.HalfFloatType:THREE.UnsignedByteType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,generateMipmaps:false})}
export function rtShadow(){const t=new THREE.WebGLRenderTarget(1024,1024,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true});t.depthTexture=new THREE.DepthTexture(1024,1024,THREE.UnsignedIntType);return t}
