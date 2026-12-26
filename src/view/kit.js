// Builds the houses, towers, boats and palms out of a few painted planes. Front faces +z, the ground is y=0.
import*as THREE from'three';import{U}from'./atlas.js';import{rng}from'../sim.js';
const V=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],X3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export class Block{
 constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.e=[];this.ix=[];this.T=[0,0,0,1,0,1]}
 at(x,y,z,ry,s,f){const o=this.T,[ox,oy,oz,c,sn,os]=o,C=Math.cos(ry),N=Math.sin(ry);this.T=[ox+(x*c+z*sn)*os,oy+y*os,oz+(-x*sn+z*c)*os,c*C-sn*N,sn*C+c*N,os*s];f(this);this.T=o;return this}
 v(q){const[ox,oy,oz,c,s,k]=this.T;return[ox+(q[0]*c+q[2]*s)*k,oy+q[1]*k,oz+(-q[0]*s+q[2]*c)*k]}
 // corners: bottom left, bottom right, top right, top left, seen from outside
 quad(a,b,c,d,t,o={}){const P=[a,b,c,d].map(q=>this.v(q)),N=X3(V(P[1],P[0]),V(P[3],P[0])),l=Math.hypot(...N)||1,i=this.p.length/3,uv=Array.isArray(t)?t:U[t],[u0,v0,u1,v1]=uv,q=o.uv||[0,0,1,1],col=o.c||[1,1,1],ao=o.ao||[1,1],w=o.w||[0,0],x=k=>u0+(u1-u0)*k,y=k=>v0+(v1-v0)*k;
  P.forEach(g=>{this.p.push(...g);this.n.push(N[0]/l,N[1]/l,N[2]/l)});this.u.push(x(q[0]),y(q[3]),x(q[2]),y(q[3]),x(q[2]),y(q[1]),x(q[0]),y(q[1]));
  for(let k=0;k<4;k++){this.c.push(col[0],col[1],col[2],k<2?ao[0]:ao[1]);this.e.push(o.team||0,w[0],w[1],o.bend?(k<2?o.bend[0]:o.bend[1]):0)}
  this.ix.push(i,i+1,i+2,i,i+2,i+3);return this}
 box(x,y,z,w,h,d,o={}){const k=o.tp??1,a=w/2,b=d/2,A=a*k,B=b*k,t=o.t,s=o.s||o.f,g={c:o.c,team:o.team,w:o.w,ao:o.ao},top={c:o.tc||o.c,team:o.tteam??o.team,w:o.w,ao:[1,1]};
  this.quad([x-a,y,z+b],[x+a,y,z+b],[x+A,y+h,z+B],[x-A,y+h,z+B],o.f,{...g,uv:o.uv});
  this.quad([x+a,y,z+b],[x+a,y,z-b],[x+A,y+h,z-B],[x+A,y+h,z+B],s,{...g,uv:o.suv||o.uv});
  this.quad([x-a,y,z-b],[x-a,y,z+b],[x-A,y+h,z+B],[x-A,y+h,z-B],s,{...g,uv:o.suv||o.uv});
  if(!o.noback)this.quad([x+a,y,z-b],[x-a,y,z-b],[x-A,y+h,z-B],[x+A,y+h,z-B],o.b||s,{...g,uv:o.uv});
  if(t)this.quad([x-A,y+h,z+B],[x+A,y+h,z+B],[x+A,y+h,z-B],[x-A,y+h,z-B],t,top);return this}
 cyl(x,y,z,r0,r1,h,n,t,o={}){const f=o.phase||0;for(let i=0;i<n;i++){const a=(i+f)/n*6.2832,b=(i+1+f)/n*6.2832,rp=o.rep||1,k=i/n*rp%1,k2=k+rp/n;this.quad([x+Math.sin(a)*r0,y,z+Math.cos(a)*r0],[x+Math.sin(b)*r0,y,z+Math.cos(b)*r0],[x+Math.sin(b)*r1,y+h,z+Math.cos(b)*r1],[x+Math.sin(a)*r1,y+h,z+Math.cos(a)*r1],t,{...o,uv:[k,0,k2,1]});if(o.t)this.quad([x+Math.sin(a)*r1,y+h,z+Math.cos(a)*r1],[x+Math.sin(b)*r1,y+h,z+Math.cos(b)*r1],[x,y+h,z],[x,y+h,z],o.t,{...o,ao:[1,1],uv:[0,0,1,1]})}return this}
 geo(){const g=new THREE.BufferGeometry(),f=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',f(this.p,3));g.setAttribute('normal',f(this.n,3));g.setAttribute('uv',f(this.u,2));g.setAttribute('aCol',f(this.c,4));g.setAttribute('aEx',f(this.e,4));g.setIndex(this.ix);g.computeBoundingSphere();return g}
}
const WOOD=[.92,.8,.7],lampRow=(M,x0,x1,y,z,n,b=0,s=.045)=>{for(let i=0;i<n;i++){const x=x0+(x1-x0)*(n<2?.5:i/(n-1));M.box(x,y,z,s,s*1.3,s,{f:'glow',t:'glow',w:[b+(1-b)*.92*i/n,0]})}};
const parapet=(M,w,d,y,h,th,t,o={})=>{for(const[x,z,a,b]of[[0,d/2-th/2,w,th],[0,-d/2+th/2,w,th],[w/2-th/2,0,th,d-th*2],[-w/2+th/2,0,th,d-th*2]])M.box(x,y,z,a,h,b,{f:t,t:o.t||'plain',c:o.c,tc:o.tc||o.c,uv:[0,0,1,.3],...o.x});M.quad([-w/2+th,y+.012,d/2-th],[w/2-th,y+.012,d/2-th],[w/2-th,y+.012,-d/2+th],[-w/2+th,y+.012,-d/2+th],o.roof==='mud'?'roof':o.roof||'roof',{c:[1,1,1],ao:[.92,.92]})};
const banner=(M,x,y,z,w,h)=>{M.quad([x-w/2,y-h,z],[x+w/2,y-h,z],[x+w/2,y,z],[x-w/2,y,z],'cloth',{team:1,bend:[1,0],ao:[.9,1]});M.box(x,y-.01,z-.012,w+.06,.025,.025,{f:'wood',c:WOOD})};
const awning=(M,x,y,z,w,dp,dr)=>{M.quad([x-w/2,y-dr,z+dp],[x+w/2,y-dr,z+dp],[x+w/2,y,z],[x-w/2,y,z],'stripe',{uv:[0,0,1,1]});M.quad([x-w/2,y-dr-.05,z+dp],[x+w/2,y-dr-.05,z+dp],[x+w/2,y-dr,z+dp],[x-w/2,y-dr,z+dp],'stripe',{ao:[.8,.95]});for(const s of[-1,1])M.box(x+s*(w/2-.03),0,z+dp-.02,.025,y-dr,.025,{f:'wood',c:WOOD})};
const tri=(M,x,y,z,s,h,ry,o)=>M.at(x,y,z,ry,1,M=>{M.quad([-s,0,.03],[s,0,.03],[0,h,.0],[0,h,.0],'white',o);M.quad([s,0,-.03],[-s,0,-.03],[0,h,0],[0,h,0],'white',o)});
export const flag=(M,x,y,z,h=.5)=>{h+=.12;M.box(x,y,z,.03,h,.03,{f:'wood',c:WOOD});M.box(x,y+h,z,.055,.05,.055,{f:'brass',t:'brass'});M.quad([x+.015,y+h-.27,z],[x+.44,y+h-.23,z],[x+.44,y+h-.03,z],[x+.015,y+h,z],'cloth',{team:1,bend:[.7,.7],uv:[0,0,1,.8]});M.quad([x+.10,y+h-.185,z+.004],[x+.22,y+h-.175,z+.004],[x+.22,y+h-.08,z+.004],[x+.10,y+h-.085,z+.004],'white',{bend:[.7,.7]})};
// ---------- five kinds of house, five sizes each. Returns the height of the roof.
const pick=(lv,...a)=>a[lv-1];
const merlon=(M,x,y,z,ry)=>M.at(x,y,z,ry,1,M=>{M.quad([-.055,0,.028],[.055,0,.028],[.03,.1,.02],[-.03,.1,.02],'white');M.quad([.055,0,-.028],[-.055,0,-.028],[-.03,.1,-.02],[.03,.1,-.02],'white')});
// a round corner tower with teeth on top
const turretlet=(M,t,c,x,z,R,H,kind,lamp=.7)=>M.at(x,0,z,0,1,M=>{M.cyl(0,0,0,R*1.3,R,H,10,t,{c,rep:2,ao:[.55,1],t:kind==='tri'?'mud':'roof'});M.cyl(0,H-.1,0,R*1.08,R*1.16,.1,10,'cloth',{team:1,rep:2});for(let i=0;i<8;i++){const a=i/8*6.283;if(kind==='tri')tri(M,Math.sin(a)*R*.92,H,Math.cos(a)*R*.92,.05,.13,a,{});else merlon(M,Math.sin(a)*R*.92,H,Math.cos(a)*R*.92,a)}M.box(0,H,0,R*.62,.15,R*.62,{f:'glow',t:'glow',w:[lamp,0]});for(const y of[.34,.62])if(y<H-.25)M.quad([-.04,H*y,R*1.18],[.04,H*y,R*1.18],[.04,H*y+.15,R*1.12],[-.04,H*y+.15,R*1.12],'glow',{w:[y*.8,0]})});
const HOUSE={
 jeddah(M,lv,r){const F=pick(lv,1,2,3,3,4),w=pick(lv,.92,1.1,1.18,1.26,1.32),d=pick(lv,.84,.98,1.04,1.08,1.1),h=.45,t=.94+r()*.1,c=[t,t*.985,t*.96],H=F*h;
  for(let f=0;f<F;f++)M.box(0,f*h,0,w,h,d,{f:F===1?'jWin':'jWall',s:'jWin',b:'jWall',c,w:[f/F,1/F],ao:f?[.92,1]:[.68,.98]});
  const raw=['jRaw','jRaw2','jRaw3'][r()*3|0],bay=(x,y,bw,bh,f)=>{M.box(x,y,d/2+.075,bw,bh,.15,{f:raw,s:raw,t:'wood',w:[f/F,1/F],suv:[0,0,.3,1],noback:1});M.box(x,y+bh,d/2+.085,bw+.06,.035,.2,{f:'wood',t:'wood',c:WOOD});M.quad([x-bw/2,y-.09,d/2],[x+bw/2,y-.09,d/2],[x+bw/2,y,d/2+.15],[x-bw/2,y,d/2+.15],'wood',{c:[.6,.5,.45]})};
  M.quad([-.2,0,d/2+.012],[.2,0,d/2+.012],[.2,.39,d/2+.012],[-.2,.39,d/2+.012],'jDoor',{c,w:[0,.2],ao:[.6,1]});
  if(lv===2)bay(0,h*1.06,.72,.36,1);else if(lv===3){bay(-.3,h*1.06,.46,h*1.86,1);bay(.32,h*1.06,.42,.36,1);bay(.32,h*2.06,.42,.36,2)}else if(lv===4){bay(-.38,h*1.06,.44,h*1.86,1);bay(.38,h*1.06,.44,h*1.86,1);bay(0,h*2.06,.24,.36,2)}else if(lv===5){bay(-.42,h*1.06,.4,h*2.86,1);bay(.42,h*1.06,.4,h*2.86,1);bay(0,h*1.06,.32,h*1.86,1);bay(0,h*3.06,.32,.36,3)}
  if(lv>1)for(const s of[-1,1])M.at(s*w/2,0,s*-.06,s*Math.PI/2,1,M=>{for(let f=1;f<F;f+=2)M.box(0,h*f+.03,.05,.42,.36,.1,{f:raw,s:'wood',t:'wood',w:[f/F,1/F],noback:1})});
  parapet(M,w,d,H,.11,.05,'jWall',{c,roof:r()<.5&&lv>1?'rug':'roof'});awning(M,0,.41,d/2,pick(lv,.5,.56,.6,.66,.72),.22,.09);let top=H+.12;
  if(lv>1){M.box(-w/2+.25,H,-d/2+.24,.34,.28,.32,{f:'jWall',t:'roof',c,uv:[.3,0,.8,.8]});top=H+.3}if(lv>2)M.box(w/2-.31,H,-.04,.44,.27,.58,{f:raw,s:raw,t:'wood',w:[.86,.12],suv:[0,0,1,1]}),M.box(w/2-.31,H+.27,-.04,.5,.03,.64,{f:'wood',t:'wood',c:WOOD});
  if(lv>4)for(const s of[-1,1]){const x=s*(w/2+.13),y=h*2.9;M.box(x,0,.12,.36,y,.62,{f:'jWin',s:'jWin',b:'jWall',c,w:[0,.7],ao:[.5,1],uv:[0,0,.34,1]});M.box(x,h*1.05,.46,.3,h*1.7,.12,{f:raw,s:raw,t:'wood',w:[.3,.4],suv:[0,0,.3,1],noback:1});M.box(x,y,.12,.42,.05,.68,{f:'white',t:'roof'});M.box(x,y+.05,.36,.1,.13,.1,{f:'glow',t:'glow',w:[.75,0]})}
  lampRow(M,-w/2+.06,w/2-.06,H+.12,d/2-.03,pick(lv,2,3,5,5,7),.1);if(lv>3)flag(M,-w/2+.25,H+.28,-d/2+.24,lv>4?.6:.46);if(lv>4){flag(M,w/2-.31,H+.3,-.2,.5);banner(M,0,H+.03,d/2+.03,.26,.36)}return top},
 ahsa(M,lv,r){const F=pick(lv,1,1,2,2,3),w=pick(lv,.94,1.2,1.24,1.36,1.38),d=pick(lv,.86,1,1.06,1.1,1.12),h=pick(lv,.5,.62,.52,.56,.5),t=.94+r()*.1,c=[t,t*.98,t*.93],H=F*h;
  for(let f=0;f<F;f++)M.box(0,f*h,0,w,h,d,{f:f?'hWin':'hArch',s:'hWin',b:'hWall',c,w:[f/F,1/F],ao:f?[.92,1]:[.68,.98],uv:lv===1?[0,0,.5,1]:undefined});
  if(F>1){M.box(0,h*.98,d/2+.07,w*.98,.05,.16,{f:'white',t:'white'});for(let i=0;i<9;i++)M.box(-w*.46+i*w*.115,h*1.03,d/2+.13,.03,.13,.03,{f:'white',t:'white'});M.box(0,h*1.03+.13,d/2+.13,w*.98,.03,.045,{f:'white',t:'white'})}
  parapet(M,w,d,H,.09,.055,'hWall',{c,roof:'roof'});const nx=pick(lv,5,7,8,8,9);
  for(let i=0;i<nx;i++){const x=-w/2+.07+i*(w-.14)/(nx-1);merlon(M,x,H+.09,d/2-.03,0);merlon(M,x,H+.09,-d/2+.03,0)}for(let i=1;i<6;i++){const z=-d/2+.05+i*(d-.1)/6;merlon(M,w/2-.03,H+.09,z,Math.PI/2);merlon(M,-w/2+.03,H+.09,z,Math.PI/2)}
  let top=H+.2;if(lv>2){M.box(.22,H,-.2,.58,.32,.5,{f:'hWin',s:'hWin',t:'rug',c,w:[.84,.15],uv:[.33,0,.67,1]});top=H+.34}
  if(lv===4)for(const s of[-1,1])M.cyl(s*(w/2-.09),H,d/2-.09,.1,.085,.36,8,'hWall',{c,t:'white',w:[0,0]});if(lv>4)for(const s of[-1,1])turretlet(M,'hWall',c,s*(w/2+.04),d/2-.12,.2,H+.3,'mer');
  lampRow(M,-w/2+.14,w/2-.14,H+.2,d/2-.03,pick(lv,2,3,5,5,6),.1);awning(M,0,pick(lv,.42,.5,.46,.5,.46),d/2,pick(lv,.42,.5,.5,.56,.6),.22,.08);if(lv>1)M.at(w/2+.16,0,.3,r()*6,.56,M=>palm(M,1.3+lv*.12,r));if(lv>3)flag(M,.22,H+.32,-.2,lv>4?.6:.46);if(lv>4)banner(M,-.2,H+.03,d/2+.17,.24,.36);return top},
 diriyah(M,lv,r){const F=pick(lv,1,2,3,3,4),w=pick(lv,.94,1.12,1.22,1.32,1.34),d=pick(lv,.86,.98,1.04,1.1,1.12),h=.44,t=.92+r()*.12,c=[t,t*.98,t*.95],H=F*h;let W=w,D=d;
  for(let f=0;f<F;f++){M.box(0,f*h,0,W,h,D,{f:f||F===1?'nWin':'nWall',s:f?'nWin':'nWall',b:'nWall',tp:.965,c,w:[f/F,1/F],ao:f?[.92,1]:[.68,.98]});W*=.965;D*=.965}
  M.quad([-.21,0,d/2+.012],[.21,0,d/2+.012],[.2,.4,d/2],[-.2,.4,d/2],'nDoor',{ao:[.65,1]});if(F>1)for(const s of[-1,1])M.quad([s*.4-.12,.05,d/2+.01],[s*.4+.12,.05,d/2+.01],[s*.4+.11,.38,d/2],[s*.4-.11,.38,d/2],'nWin',{c,uv:[0,.05,.33,1],w:[0,1/F]});
  parapet(M,W,D,H,.1,.06,'nWall',{c,roof:'mud',rc:[.95,.92,.9]});const o={ao:[.9,1]},nx=pick(lv,5,6,7,7,8);
  for(let i=0;i<nx;i++){const x=-W/2+.08+i*(W-.16)/(nx-1);tri(M,x,H+.1,D/2-.03,.055,.13,0,o);tri(M,x,H+.1,-D/2+.03,.055,.13,0,o)}for(let i=1;i<5;i++){const z=-D/2+.05+i*(D-.1)/5;tri(M,W/2-.03,H+.1,z,.055,.13,Math.PI/2,o);tri(M,-W/2+.03,H+.1,z,.055,.13,Math.PI/2,o)}
  M.quad([-.18,H+.02,.16],[.18,H+.02,.16],[.18,H+.02,-.18],[-.18,H+.02,-.18],'glow',{w:[.45,0],c:[.8,.8,.8]});let top=H+.24;
  if(lv===3||lv===4)turretlet(M,'nWall',c,-W/2+.16,-D/2+.16,.2,H+.42,'tri');if(lv>2){M.box(.28,H,-.2,.46,.34,.46,{f:'nWin',s:'nWin',t:'rug',c,tp:.95,w:[.85,.14],uv:[0,0,.34,1]});top=H+.4}
  if(lv>4)for(const s of[-1,1])turretlet(M,'nWall',c,s*(w/2+.06),d/2-.16,.23,H+.18,'tri');
  lampRow(M,-W/2+.16,W/2-.16,H+.11,D/2,pick(lv,2,3,4,5,5),.1);awning(M,0,.46,d/2,pick(lv,.44,.48,.5,.54,.58),.2,.07);if(lv>1)banner(M,W/2-.2,H+.02,D/2+.05,.17,.4);if(lv>3)flag(M,.28,H+.34,-.2,lv>4?.62:.46);if(lv>4)banner(M,-W/2+.2,H+.02,D/2+.05,.17,.4);return top},
 asir(M,lv,r){const F=pick(lv,1,2,3,3,4),w=pick(lv,.88,1.02,1.08,1.12,1.16),d=pick(lv,.82,.94,1,1.02,1.06),h=.46,t=.96+r()*.14,c=[t,t*.99,t*.98],H=F*h;let W=w,D=d;
  for(let f=0;f<F;f++){M.box(0,f*h,0,W,h,D,{f:f||F===1?'aWin':'aWall',s:f?'aWin':'aWall',b:'aWall',tp:.95,c,w:[f/F,1/F],ao:f?[.92,1]:[.68,.98]});W*=.95;D*=.95}
  M.quad([-.19,0,d/2+.012],[.19,0,d/2+.012],[.18,.4,d/2-.01],[-.18,.4,d/2-.01],'aDoor',{ao:[.65,1],w:[0,.1]});
  M.box(0,H,0,W+.02,.12,D+.02,{f:'aBand',s:'aBand',w:[0,0]});parapet(M,W,D,H+.12,.05,.05,'white',{roof:'mud',rc:[.8,.76,.78]});
  for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]])M.box(x*(W/2-.05),H+.12,z*(D/2-.05),.11,.2,.11,{f:'white',t:'white',tp:.45});
  let top=H+.32;if(lv>2){M.box(-.08,H+.12,-.16,.46,.28,.42,{f:'aWin',t:'mud',c,w:[.85,.14],uv:[0,0,.34,1]});M.box(-.08,H+.4,-.16,.48,.06,.44,{f:'aBand',t:'mud',uv:[0,0,.5,1]});top=H+.5}
  const wing=(s,q)=>{M.box(s*(w/2+.2),0,-.06,.5,h*q,.72,{f:'aWin',s:'aWall',t:'mud',tp:.95,c,w:[.1,.4],uv:[0,0,.5,1],ao:[.55,1]});M.box(s*(w/2+.2),h*q,-.06,.49,.08,.71,{f:'aBand',t:'mud',uv:[0,0,.5,1]});for(const x of[-.2,.2])M.box(s*(w/2+.2)+x,h*q+.08,.26,.08,.14,.08,{f:'white',t:'white',tp:.45})};
  if(lv>3)wing(1,1.6);if(lv>4){wing(-1,2.2);wing(1,2.2)}
  lampRow(M,-W/2+.14,W/2-.14,H+.17,D/2-.02,pick(lv,2,3,4,4,5),.1);awning(M,0,.46,d/2,pick(lv,.42,.44,.46,.5,.56),.2,.07);if(lv>3)flag(M,-.08,H+.46,-.16,lv>4?.6:.44);if(lv>4)for(const s of[-1,1])flag(M,s*(w/2+.2),h*2.2+.08,-.2,.4);return top},
 sea(M,lv,r){const F=pick(lv,1,2,2,3,3),w=pick(lv,.92,1.08,1.24,1.26,1.36),d=pick(lv,.84,.96,1.04,1.06,1.1),h=pick(lv,.5,.5,.52,.48,.5),t=.96+r()*.06,c=[t,t,t],H=F*h;
  for(let f=0;f<F;f++)M.box(0,f*h,0,w,h,d,{f:'sWin',s:'sWin',b:'sWall',c,w:[f/F,1/F],ao:f?[.93,1]:[.72,.98]});
  M.box(0,0,d/2+.02,.44,.45,.06,{f:'sDoor',s:'sWall',t:'white',w:[0,.1],ao:[.65,1]});parapet(M,w,d,H,.1,.055,'sWall',{c,roof:'roof',rc:[1,1,1]});let top=H+.12;
  const wind=(x,q)=>{M.box(x,H,-.18,.42,q,.42,{f:'sWall',t:'white',c,uv:[0,0,.35,1]});for(let i=0;i<3;i++)M.quad([x-.15+i*.11,H+q-.32,.036],[x-.07+i*.11,H+q-.32,.036],[x-.07+i*.11,H+q-.07,.036],[x-.15+i*.11,H+q-.07,.036],'glow',{w:[.8,0]});M.box(x,H+q,-.18,.5,.04,.5,{f:'wood',t:'wood',c:WOOD});top=H+q};
  if(lv>2)wind(lv>4?-.44:-.32,.58);if(lv>4)wind(.44,.58);if(lv>3)M.box(lv>4?0:.34,H,-.1,.44,.28,.52,{f:'sWin',s:'sWin',t:'rug',c,w:[.85,.14],uv:[0,0,.34,1]});
  if(F>1){const y=h*1.02;M.box(0,y,d/2+.12,w*.96,.04,.24,{f:'wood',t:'wood',c:WOOD});for(let i=0;i<8;i++)M.box(-w*.45+i*w*.129,y+.02,d/2+.22,.025,.15,.025,{f:'wood',c:[.5,.8,1.1]});M.box(0,y+.17,d/2+.22,w*.96,.025,.03,{f:'wood',t:'wood',c:[.5,.8,1.1]})}
  if(lv>1)M.box(w/2+.02,0,.35,.3,.03,1.1,{f:'wood',t:'wood',c:WOOD});lampRow(M,-w/2+.06,w/2-.06,H+.11,d/2-.03,pick(lv,2,3,5,5,7),.1);awning(M,0,.46,d/2+.03,pick(lv,.46,.5,.56,.6,.66),.24,.08);if(lv>3)flag(M,lv>4?0:.34,H+.28,-.1,lv>4?.7:.5);if(lv>4)banner(M,0,H+.03,d/2+.26,.24,.34);return top}
};
export const house=(M,reg,lv,seed)=>HOUSE[reg](M,lv,rng(seed*97+13));
const SKIN={jeddah:['jWall',[1,.98,.94],'white','jWin','jDoor'],ahsa:['hWall',[1,.98,.93],'white','hWin','hWall'],diriyah:['nWall',[1,.98,.95],'white','nWin','nDoor'],asir:['aWall',[1.1,1.08,1.06],'white','aWin','aDoor'],sea:['sWall',[1,1,1],'white','sWin','sDoor']};
// ---------- tower: a round body; the gun on top is its own piece because it turns
export const TR=[0,.44,.49,.54,.6],TH=[0,.92,1.12,1.3,1.42];
export function tower(M,reg,lv){const[t,c]=SKIN[reg],H=TH[lv],R=TR[lv],tee=reg==='diriyah'||reg==='asir';
 M.cyl(0,0,0,R+.14,R+.1,.13,14,t,{c,rep:2,ao:[.5,.9],t:'mud'});M.cyl(0,.13,0,R,R*.8,H-.13,14,t,{c,rep:3,ao:[.68,1]});M.cyl(0,H*.52,0,R*.92,R*.89,.09,14,'cloth',{team:1,rep:3});if(lv>2)M.cyl(0,H*.26,0,R*.99,R*.96,.07,14,'cloth',{team:1,rep:3});
 for(const a of[0,2.1,-2.1])for(let k=0;k<lv+1;k++){const y=.24+k*.24;if(y>H-.24)break;const q=R*(1-.2*(y-.13)/(H-.13))+.006;M.at(0,0,0,a+(k%2)*.35,1,M=>M.quad([-.045,y,q],[.045,y,q],[.045,y+.14,q-.01],[-.045,y+.14,q-.01],'glow',{w:[(k+.2)/(lv+1),0]}))}
 M.cyl(0,H,0,R*.8,R*1.06,.1,14,t,{c,rep:2,ao:[.75,1]});M.cyl(0,H+.1,0,R*1.06,R*1.06,.02,14,'white',{t:'roof',c:[1.15,1.1,1.05]});const n=8+lv*2;for(let i=0;i<n;i++){const a=i/n*6.283;M.at(0,H+.11,0,a,1,M=>M.box(0,0,R*.98,.13+lv*.008,.12+lv*.012,.07,{f:tee?'white':t,t:'white',c:reg==='jeddah'?c:undefined,uv:[0,0,.2,.3],tp:.82}))}
 if(lv>3)for(const s of[-1,1])M.at(s*(R+.13),0,.1,0,1,M=>{M.cyl(0,0,0,.17,.14,H*.72,8,t,{c,ao:[.55,1],t:'mud'});for(let i=0;i<6;i++){const a=i/6*6.283;merlon(M,Math.sin(a)*.12,H*.72,Math.cos(a)*.12,a)}M.box(0,H*.72,0,.09,.1,.09,{f:'glow',t:'glow',w:[.6,0]})});
 M.quad([-.13,0,R+.09],[.13,0,R+.09],[.12,.3,R+.01],[-.12,.3,R+.01],SKIN[reg][4],{ao:[.7,1]});return H+.12}
// a lamp that throws sparks at first, then a real gun: one barrel, two, and the big one
export function gun(M,lv){return M.at(0,0,0,0,[0,1.25,1.42,1.38,1.42][lv],M=>gun0(M,lv))}
function gun0(M,lv){const br={f:'brass',t:'brass'},ir={c:[.46,.48,.56]};
 const barrel=(x,y,z,r,L,k=0)=>{const n=9;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(q,R,d)=>[x+Math.sin(q)*R,y+Math.cos(q)*R+d*.16,z+d];const seg=(d0,R0,d1,R1,t,o)=>M.quad(p(b,R0,d0),p(a,R0,d0),p(a,R1,d1),p(b,R1,d1),t,o);seg(-.12,r*.7,0,r*1.12,'plain',ir);seg(0,r*1.12,L*.28,r*1.1,'plain',ir);seg(L*.28,r*1.24,L*.34,r*1.24,'brass');seg(L*.34,r,L*.88,r*.82,'plain',ir);seg(L*.88,r*1.06,L,r*1.14,'brass');M.quad(p(b,r*1.14,L),p(a,r*1.14,L),p(a,r*.62,L),p(b,r*.62,L),'brass');M.quad(p(b,r*.62,L),p(a,r*.62,L),p(a,0,L-.02),p(b,0,L-.02),'glow',{w:[k,0],c:[.6,.6,.6]});M.quad(p(a,r*.7,-.12),p(b,r*.7,-.12),p(b,0,-.15),p(a,0,-.15),'brass')}};
 if(lv===1){M.cyl(0,0,0,.13,.09,.16,8,'wood',{c:WOOD});M.box(0,.14,0,.05,.16,.05,{f:'wood',c:WOOD});for(const s of[-1,1])M.box(s*.13,.2,0,.025,.24,.05,{...br});M.cyl(0,.2,-.02,.1,.12,.16,8,'glow',{w:[0,0],t:'glow'});const n=10;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(q,R,d)=>[Math.sin(q)*R,.29+Math.cos(q)*R,d];M.quad(p(b,.07,.02),p(a,.07,.02),p(a,.2,.17),p(b,.2,.17),'brass');M.quad(p(a,.075,.0),p(b,.075,.0),p(b,.21,.16),p(a,.21,.16),'wood',{c:WOOD})}return .5}
 const w=lv===2?.24:lv===3?.4:.46;M.cyl(0,0,0,.24+lv*.02,.2+lv*.02,.07,12,'wood',{c:WOOD,t:'wood'});for(const s of[-1,1]){M.box(s*w/2,.06,-.03,.05,.22,.3,{f:'wood',s:'wood',t:'wood',c:WOOD,tp:.72});M.cyl(s*(w/2+.035),.02,-.03,.001,.001,.001,3,'wood')}M.box(0,.2,-.04,w+.12,.035,.05,{...br});
 if(lv===2)barrel(0,.25,-.06,.085,.56,.2);else if(lv===3){barrel(-.1,.26,-.06,.076,.62,.2);barrel(.1,.26,-.06,.076,.62,.5);M.box(0,.2,-.12,.34,.12,.14,{...br})}else{barrel(0,.33,-.1,.13,.84,.1);for(const s of[-1,1])barrel(s*.2,.21,-.04,.062,.56,.5);M.box(0,.22,-.16,.42,.16,.16,{...br});M.box(0,.4,-.1,.05,.12,.05,{f:'glow',t:'glow',w:[.8,0]})}
 return .55}
// ---------- the smith: fire, chimney and an anvil at the door
export function forge(M,reg){const[t,c]=SKIN[reg],w=1.3,d=.56,h=.66,z0=-.3,st=(o={})=>({f:'plain',t:'plain',c:[.62,.65,.8],...o});
 M.box(0,0,0,1.42,.07,1.24,{f:'rock',s:'rock',t:'roof',ao:[.5,.9],tc:[.8,.72,.66]});M.at(0,.07,z0,0,1,M=>{M.box(0,0,0,w,h,d,{f:t,s:t,b:t,c,ao:[.55,1],tp:.985});parapet(M,w*.985,d*.985,h,.09,.05,t,{c,roof:'mud',rc:[.9,.84,.84]});
  for(const s of[-1,1])M.quad([s*.44-.1,.22,d/2+.006],[s*.44+.1,.22,d/2+.006],[s*.44+.1,.48,d/2],[s*.44-.1,.48,d/2],SKIN[reg][3],{c,w:[.3,.5],uv:[.08,.2,.26,.8]});M.quad([-.17,0,d/2+.008],[.17,0,d/2+.008],[.17,.42,d/2],[-.17,.42,d/2],'glow',{w:[.0,0],team:-1});
  M.quad([-w/2,h-.13,d/2+.3],[w/2,h-.13,d/2+.3],[w/2,h,d/2],[-w/2,h,d/2],'stripe',{uv:[0,0,1,1]});M.quad([-w/2,h-.2,d/2+.3],[w/2,h-.2,d/2+.3],[w/2,h-.13,d/2+.3],[-w/2,h-.13,d/2+.3],'stripe',{ao:[.8,.95]});for(const s of[-1,1])M.box(s*(w/2-.04),0,d/2+.27,.045,h-.14,.045,{f:'wood',c:WOOD});
  M.box(.36,h-.02,-.04,.36,.62,.36,{f:'rock',s:'rock',tp:.82,c:[1.3,1.15,1.1],ao:[.8,1]});M.box(.36,h+.6,-.04,.36,.09,.36,{f:'brass',t:'plain',tc:[.2,.14,.16]});M.quad([.24,h+.7,.08],[.48,h+.7,.08],[.48,h+.7,-.16],[.24,h+.7,-.16],'glow',{w:[0,0],team:-1});flag(M,-w/2+.14,h+.08,-.1,.46)});
 // the kiln, the anvil and what was made today
 M.at(-.44,.07,.32,.35,1,M=>{M.cyl(0,0,0,.25,.22,.2,9,'rock',{c:[1.35,1.15,1.05],ao:[.6,1]});M.cyl(0,.2,0,.22,.1,.16,9,'rock',{c:[1.35,1.15,1.05]});M.cyl(0,.36,0,.1,.09,.03,9,'glow',{w:[0,0],t:'glow',team:-1});M.quad([-.12,.02,.25],[.12,.02,.25],[.09,.21,.232],[-.09,.21,.232],'glow',{w:[0,0],team:-1})});
 M.cyl(.14,.07,.42,.13,.11,.12,8,'wood',{c:WOOD,t:'wood'});M.box(.14,.19,.42,.14,.08,.12,st({c:[.5,.52,.66]}));M.box(.14,.27,.42,.38,.08,.17,st({tc:[.95,.98,1.15]}));M.quad([.33,.27,.47],[.33,.27,.37],[.48,.33,.42],[.48,.33,.42],'plain',{c:[.7,.74,.9]});M.quad([-.0,.355,.45],[.24,.355,.45],[.24,.355,.4],[-.0,.355,.4],'glow',{w:[.0,0],team:-1});
 M.box(.55,.07,.12,.2,.14,.3,{f:'wood',s:'wood',t:'wood',c:WOOD});for(let i=0;i<3;i++)M.box(.5+i*.05,.21,.06+i*.06,.022,.26,.022,st({f:'plain',t:'brass'}));M.cyl(.52,.07,.48,.1,.11,.16,8,'wood',{c:WOOD,t:'water'});return h+.75}
export function hammer(M){M.box(0,0,0,.045,.36,.045,{f:'wood',t:'wood',c:WOOD});M.box(0,.33,0,.13,.13,.27,{f:'plain',t:'plain',c:[.86,.9,1.1]});for(const s of[-1,1])M.box(0,.325,s*.12,.145,.145,.03,{f:'brass',t:'brass'})}
// ---------- the hill you must hold: steps, four lamps and a tall banner over a fire
export function hill(M,reg){const[t,c]=SKIN[reg];M.cyl(0,0,0,1,.94,.16,16,t,{c,rep:4,ao:[.5,.95],t:'mud'});M.cyl(0,.16,0,.78,.72,.17,16,t,{c,rep:3,ao:[.7,1],t:'mud'});M.cyl(0,.33,0,.54,.5,.15,16,'white',{ao:[.7,1],t:'rug'});for(let k=0;k<3;k++)M.box(0,k*.16,.92-k*.2,.42,.08,.2,{f:'white',t:'white',ao:[.6,1]});
 for(let i=0;i<4;i++){const a=i/4*6.283+.785;M.at(Math.sin(a)*.84,.14,Math.cos(a)*.84,a,1,M=>{M.box(0,0,0,.13,.5,.13,{f:t,s:t,t:'white',c,tp:.8});M.box(0,.5,0,.17,.05,.17,{f:'brass',t:'brass'});M.box(0,.55,0,.11,.14,.11,{f:'glow',t:'glow',w:[.1+i*.2,0]});M.box(0,.69,0,.15,.04,.15,{f:'brass',t:'brass',tp:.5})})}
 M.cyl(0,.48,0,.2,.32,.16,10,'brass',{});M.cyl(0,.6,0,.27,.27,.03,10,'glow',{w:[0,0],t:'glow'});M.box(0,.48,-.2,.06,1.5,.06,{f:'wood',c:WOOD});M.box(0,1.92,-.2,.6,.05,.05,{f:'brass',t:'brass'});M.box(0,1.98,-.2,.1,.12,.1,{f:'brass',t:'brass',tp:.3});M.quad([-.26,1.14,-.17],[.26,1.14,-.17],[.26,1.92,-.17],[-.26,1.92,-.17],'cloth',{team:1,bend:[1.2,0]});M.quad([.26,1.14,-.175],[-.26,1.14,-.175],[-.26,1.92,-.175],[.26,1.92,-.175],'cloth',{team:1,bend:[1.2,0]});return 2.05}
// ---------- the great lantern
export function lantern(M){const n=8,ph=.5;M.cyl(0,0,0,.66,.6,.14,n,'rock',{c:[1.2,1.15,1.2],rep:2,ao:[.55,1],t:'rock',phase:ph});M.cyl(0,.14,0,.44,.4,.1,n,'rock',{c:[1.4,1.35,1.4],t:'rock',phase:ph});M.cyl(0,.24,0,.3,.42,.12,n,'brass',{phase:ph});
 M.cyl(0,.36,0,.38,.46,.38,n,'glow',{w:[0,0],phase:ph,c:[.9,.9,.9]});M.cyl(0,.74,0,.46,.34,.36,n,'glow',{w:[.35,0],phase:ph,c:[1,1,1]});
 for(let i=0;i<n;i++){const a=(i+ph)/n*6.283;M.at(0,0,0,a,1,M=>{M.quad([-.022,.36,.395],[.022,.36,.395],[.022,.74,.475],[-.022,.74,.475],'brass');M.quad([-.022,.74,.475],[.022,.74,.475],[.022,1.1,.355],[-.022,1.1,.355],'brass')})}
 M.cyl(0,.71,0,.49,.49,.06,n,'brass',{phase:ph});M.cyl(0,1.1,0,.4,.36,.06,n,'brass',{phase:ph});M.cyl(0,1.16,0,.34,.2,.16,n,'brass',{phase:ph});M.cyl(0,1.32,0,.2,.05,.16,n,'brass',{phase:ph});for(let i=0;i<10;i++){const a=i/10*6.283,b=(i+1)/10*6.283,p=(q,R)=>[Math.sin(q)*R,1.6+Math.cos(q)*R,0];M.quad(p(a,.13),p(b,.13),p(b,.09),p(a,.09),'brass');M.quad(p(b,.13),p(a,.13),p(a,.09),p(b,.09),'brass')}
 for(let i=0;i<4;i++){const a=i/4*6.283+.785;M.at(Math.sin(a)*.62,.14,Math.cos(a)*.62,a,1,M=>{M.box(0,0,0,.05,.3,.05,{f:'brass',t:'brass'});M.box(0,.3,0,.09,.1,.09,{f:'glow',t:'glow',w:[.15+i*.2,0]})})}return 1.6}
// ---------- a dhow you can own
export function boat(M,lv,lan){const L=.98+lv*.08,h=.3,st=6,sec=k=>{const t=k/st*2-1;return[t*L,.34*Math.pow(1-Math.pow(Math.abs(t),2.6),.6)+.03,h+Math.pow(Math.abs(t),3)*(t>0?.34:.22)]};
 for(let k=0;k<st;k++){const[a,wa,ha]=sec(k),[b,wb,hb]=sec(k+1),u=[k/st,0,(k+1)/st,1];M.quad([a,-.05,wa*.55],[b,-.05,wb*.55],[b,hb,wb],[a,ha,wa],'hull',{uv:u,ao:[.7,1]});M.quad([b,-.05,-wb*.55],[a,-.05,-wa*.55],[a,ha,-wa],[b,hb,-wb],'hull',{uv:u,ao:[.7,1]});M.quad([a,h*.62,wa*.9],[b,h*.62,wb*.9],[b,h*.62,-wb*.9],[a,h*.62,-wa*.9],'wood',{ao:[.8,.8]})}
 if(lan)M.at(-.05,h*.6,0,0,.72,M=>lantern(M));else{M.box(-.48,h*.62,0,.62,.36+lv*.05,.48,{f:'sWin',s:'sWin',t:'wood',w:[0,.6],c:[1,.96,.9],uv:[0,0,.67,1]});M.box(-.48,h*.62+.36+lv*.05,0,.7,.035,.56,{f:'wood',t:'wood',c:WOOD});if(lv>1)M.box(-.48,h*.62+.4+lv*.05,0,.4,.26,.36,{f:'sWin',s:'sWin',t:'wood',w:[.6,.35],uv:[0,0,.34,1]});
  M.box(.22,h*.6,0,.05,1.35+lv*.1,.05,{f:'wood',c:WOOD});const y=1.72+lv*.1;M.quad([.86,.62,.03],[-.32,.86,.03],[-.05,y+.12,.03],[.3,y-.1,.03],'sail',{team:.55,bend:[.5,.2]})}
 for(let i=0;i<4;i++)M.box(L*(.92-i*.05),.62-i*.075,.0,.05,.06,.05,{f:'glow',t:'glow',w:[i/5,0]});return lan?1.45:1.25}
// ---------- green and grey things
export function palm(M,h,r){const b=(r()-.5)*.5,n=4;let x=0,y=0;for(let i=0;i<n;i++){const t=(i+1)/n,nx=b*t*t,ny=h*t;const R0=.085-.03*i/n,R1=.085-.03*(i+1)/n;for(let k=0;k<5;k++){const a=k/5*6.283,q=(k+1)/5*6.283;M.quad([x+Math.sin(a)*R0,y,Math.cos(a)*R0],[x+Math.sin(q)*R0,y,Math.cos(q)*R0],[nx+Math.sin(q)*R1,ny,Math.cos(q)*R1],[nx+Math.sin(a)*R1,ny,Math.cos(a)*R1],'bark',{ao:i?[1,1]:[.6,1],uv:[0,0,1,.7]})}x=nx;y=ny}
 const L=9;for(let i=0;i<L;i++){const a=i/L*6.283+r()*.4,up=.16+r()*.16,l=.62+r()*.16;M.at(x,y,0,a,1,M=>{const w=.12;M.quad([-w,up,l*.55],[w,up,l*.55],[w*.4,0,.02],[-w*.4,0,.02],'leaf',{uv:[0,.0,1,.5],bend:[.25,0],ao:[1,.75]});M.quad([-w*.25,up-.34,l*1.05],[w*.25,up-.34,l*1.05],[w,up,l*.55],[-w,up,l*.55],'leaf',{uv:[0,.5,1,1],bend:[.5,.25],ao:[.8,1]})})}
 for(let i=0;i<4;i++){const a=i/4*6.283+.5;M.box(x+Math.sin(a)*.09,y-.12,Math.cos(a)*.09,.07,.1,.07,{f:'plain',t:'plain',c:[.75,.4,.16]})}}
export function tree(M,h,r){M.box(0,0,0,.07,h*.5,.07,{f:'bark',ao:[.6,1]});for(let i=0;i<3;i++){const s=(1-i*.24)*.34*h,y=h*(.34+i*.24);M.cyl((r()-.5)*.06,y,(r()-.5)*.06,s,s*.3,h*.36,7,'leaf',{c:[.62,.8,.72],rep:3,ao:[.6,1]})}}
export function rock(M,s,r){const n=6,q=[...Array(n)].map(()=>.75+r()*.4),h=.45+r()*.4;for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,A=q[i]*s,B=q[(i+1)%n]*s;M.quad([Math.sin(a)*A,0,Math.cos(a)*A],[Math.sin(b)*B,0,Math.cos(b)*B],[Math.sin(b)*B*.62,h*s,Math.cos(b)*B*.62],[Math.sin(a)*A*.62,h*s,Math.cos(a)*A*.62],'rock',{ao:[.55,1]});M.quad([Math.sin(a)*A*.62,h*s,Math.cos(a)*A*.62],[Math.sin(b)*B*.62,h*s,Math.cos(b)*B*.62],[0,h*s*1.12,0],[0,h*s*1.12,0],'rock',{c:[1.15,1.15,1.2]})}}
// small houses nobody owns: they only borrow the light of the street
export function hut(M,reg,r){const[t,c,,win]=SKIN[reg],w=.5+r()*.3,d=.46+r()*.26,F=1+(r()*1.7|0),h=.27,k=.93+r()*.09,C=c.map(x=>x*k),tp=reg==='asir'||reg==='diriyah'?.93:1;let W=w,D=d;for(let f=0;f<F;f++){M.box(0,f*h,0,W,h,D,{f:r()<.72?win:t,s:r()<.5?win:t,b:t,c:C,tp,w:[-1,-.4-r()*.5],uv:[0,0,.67,1],ao:f?[.92,1]:[.7,.96]});W*=tp;D*=tp}const y=F*h;
 M.quad([-W/2,y,D/2],[W/2,y,D/2],[W/2,y,-D/2],[-W/2,y,-D/2],reg==='diriyah'||reg==='asir'?'mud':'white',{c:C.map(x=>x*.9),ao:[.86,.86]});for(const[x,z,a,b]of[[0,D/2-.02,W,.04],[0,-D/2+.02,W,.04],[W/2-.02,0,.04,D],[-W/2+.02,0,.04,D]])M.box(x,y,z,a,.06,b,{f:t,t:reg==='asir'?'white':t,c:C,uv:[0,0,.3,.25],noback:1});
 if(r()<.5)M.box((r()-.5)*W*.4,y,-D*.18,.2,.15,.18,{f:t,t:'white',c:C,uv:[0,0,.3,.5]});if(reg==='diriyah'&&r()<.6)for(const s of[-1,1])tri(M,s*(W/2-.05),y+.06,D/2-.02,.05,.1,0,{});}
export function wallRun(M,x0,z0,x1,z1,reg){const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0),n=Math.max(1,Math.round(L/.9)),[t,c]=SKIN[reg];M.at((x0+x1)/2,0,(z0+z1)/2,a,1,M=>{for(let i=0;i<n;i++){const x=-L/2+(i+.5)*L/n;M.box(x,0,0,L/n+.002,.74,.3,{f:t,s:t,t:'mud',c,tp:1,ao:[.5,1]});for(let k=0;k<3;k++)for(const z of[.12,-.12])tri(M,x-L/n/2+(k+.5)*L/n/3,.74,z,.085,.16,0,{})}
  for(const s of[-1,1])M.at(s*L/2,0,0,0,1,M=>{M.cyl(0,0,0,.36,.27,1.02,10,t,{c,rep:2,ao:[.5,1],t:'mud'});for(let i=0;i<8;i++){const q=i/8*6.283;tri(M,Math.sin(q)*.24,1.02,Math.cos(q)*.24,.055,.14,q,{})}})})}
