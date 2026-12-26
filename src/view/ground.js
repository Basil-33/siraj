// The streets of one map, painted from above. 64 pixels to a step. One pale floor, one bright road with a clear edge, nothing else that shouts.
import{rng}from'../sim.js';import{LF}from'./mats.js';
const K=64;
const TONE={jeddah:{a:'#e9ddc0',b:'#dfd1b0',lane:'#fff8e8',edge:'#c7b48c',ink:'#d3c39f'},ahsa:{a:'#d3e2ab',b:'#c3d698',lane:'#fbefcf',edge:'#a9ae74',ink:'#e2d2a4'},diriyah:{a:'#f0d5ab',b:'#e6c795',lane:'#fff1d6',edge:'#c99e68',ink:'#e0bd8a'},asir:{a:'#cddcc0',b:'#bfd1b1',lane:'#f6f1e4',edge:'#9caa8c',ink:'#d8d1bf'},sea:{a:'#86d6e6',b:'#6cc6dc',lane:'#fdeecb',edge:'#e2c48c',ink:'#ead7a8'}};
export const HAZE={jeddah:[.80,.71,.52],ahsa:[.62,.72,.40],diriyah:[.86,.66,.40],asir:[.58,.68,.50],sea:[.22,.62,.76]};
export function lanes(nodes,paths,walls){const n=nodes.length,E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const p=paths[i*n+j];if(!p||p.len>4.6)continue;let block=false;for(let k=0;k<n&&!block;k++)if(k!==i&&k!==j){const a=Math.hypot(nodes[k].x-nodes[i].x,nodes[k].z-nodes[i].z),b=Math.hypot(nodes[k].x-nodes[j].x,nodes[k].z-nodes[j].z);if(a*a+b*b<p.len*p.len*.98)block=true}if(!block)E.push(p.q)}return E}
export const segDist=(x,z,q)=>{let m=99;for(let k=1;k<q.length;k++){const[ax,az]=q[k-1],[bx,bz]=q[k],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));m=Math.min(m,Math.hypot(x-ax-dx*t,z-az-dz*t))}return m};
export function paint(reg,nodes,E,huts,seed,walls=[],zones=[]){
 const C=Object.assign(document.createElement('canvas'),{width:LF.w*K,height:Math.round(LF.h*K)}),c=C.getContext('2d'),M=Object.assign(document.createElement('canvas'),{width:256,height:461}),m=M.getContext('2d'),r=rng(seed+5),T=TONE[reg],w=C.width,h=C.height;
 const X=x=>(x-LF.x)*K,Z=z=>(z-LF.z)*K;m.fillStyle='#000';m.fillRect(0,0,256,461);c.fillStyle=T.a;c.fillRect(0,0,w,h);c.lineCap=c.lineJoin='round';
 const path=q=>{c.beginPath();q.forEach(([x,z],i)=>i?c.lineTo(X(x),Z(z)):c.moveTo(X(x),Z(z)))};
 const blob=(g,x,z,R,k,col,pts)=>{g.fillStyle=col;g.beginPath();pts.forEach((v,i)=>{const a=i/pts.length*6.283,X1=X(x+Math.sin(a)*v*R*k),Z1=Z(z+Math.cos(a)*v*R*k);i?g.lineTo(X1,Z1):g.moveTo(X1,Z1)});g.closePath();g.fill()},wob=()=>[...Array(18)].map(()=>.93+r()*.12);
 if(reg==='sea'){m.fillStyle='#fff';m.fillRect(0,0,256,461);m.save();m.scale(256/w,461/h);for(let i=0;i<16;i++){const x=r()*w,y=r()*h,s=50+r()*90;c.fillStyle=T.b;c.globalAlpha=.5;c.beginPath();c.ellipse(x,y,s*1.3,s*.7,r()*3,0,7);c.fill()}c.globalAlpha=1;
  const isl=(x,z,R)=>{const p=wob();blob(c,x,z,R,1.34,'#a9e6ee',p);blob(c,x,z,R,1.17,'#d3f4f1',p);blob(c,x,z,R,1.03,'#fffaf0',p);blob(c,x,z,R,.97,T.lane,p);blob(c,x,z,R,.8,'#f7e3b6',p);blob(m,x,z,R,1.02,'#000',p)};
  for(const n of nodes)isl(n.x,n.z,n.type>=3?1.5:1.36);for(const q of huts)if(q.isl)isl(q.x,q.z,q.isl);m.restore()}
 else{
  // the floor: a faint pattern of the region, one shade away from the base
  c.strokeStyle=c.fillStyle=T.b;if(reg==='jeddah'){c.lineWidth=2;c.globalAlpha=.75;for(let y=0,k=0;y<h;y+=40,k++){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();for(let x=(k%2)*30;x<w;x+=60){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+40);c.stroke()}}}
  if(reg==='ahsa')for(let i=0;i<620;i++){const x=r()*w,y=r()*h;c.lineWidth=3;c.beginPath();for(let k=-1;k<2;k++){c.moveTo(x,y);c.quadraticCurveTo(x+k*3,y-7,x+k*8,y-10-r()*5)}c.stroke()}
  if(reg==='diriyah'){c.lineWidth=3;for(let i=0;i<150;i++){const x=r()*w,y=r()*h,l=60+r()*90;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.3,y-12,x+l*.55,y);c.quadraticCurveTo(x+l*.8,y+10,x+l,y);c.stroke()}}
  if(reg==='asir')for(let k=0;k<19;k++){const y0=k/19*h+r()*14,ph=r()*6;for(const[o,col,lw]of[[5,T.b,12],[0,'#e4ddcd',6]]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();for(let x=-10;x<=w+10;x+=26){const y=y0+o+Math.sin(x*.006+ph)*30+Math.sin(x*.017+ph*2)*10;x<0?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}}
  c.globalAlpha=1;
  if(reg==='ahsa'){m.save();m.scale(256/w,461/h);const ch=(q,W)=>{for(const[g,lw,col]of[[c,W+18,'#e6d7a8'],[c,W+4,'#b9d9c4'],[c,W,'#7fd2de'],[m,W,'#fff']]){g.strokeStyle=col;g.lineWidth=lw;g.lineCap='round';g.beginPath();q.forEach(([x,z],i)=>i?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.stroke()}};for(const s of[-1,1]){const q=[];for(let z=-14;z<=14;z+=.7)q.push([s*(5.62+Math.sin(z*.6+s)*.2),z]);ch(q,30)}m.restore()}}
 // land that gives more, land that gives nothing, land that slows you down: each with its own border and sign
 for(const z of zones){const x=X(z.x),y=Z(z.z),R=z.r*K,disc=(q,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,q,0,7);c.fill()};
  if(z.k==='rich'){disc(R*1.05,'#7f9c4a');disc(R*1.0,'#b8dc6e');for(let i=0;i<R*R*.004;i++){const a=r()*6.283,q=Math.sqrt(r())*R*.93,u=x+Math.cos(a)*q,v=y+Math.sin(a)*q;c.strokeStyle='#93bd4c';c.lineWidth=3;c.beginPath();for(let k=-1;k<2;k++){c.moveTo(u,v);c.quadraticCurveTo(u+k*3,v-7,u+k*8,v-12)}c.stroke();if(r()<.3){c.fillStyle=r()<.5?'#fff':'#ffe45c';c.beginPath();c.arc(u,v-13,4.4,0,7);c.fill()}}}
  else if(z.k==='dead'){disc(R*1.05,'#8d8288');disc(R,'#b9aeb2');c.strokeStyle='#8d8288';for(let i=0;i<R*.17;i++){let a=r()*6.283,q=Math.sqrt(r())*R*.86,u=x+Math.cos(a)*q,v=y+Math.sin(a)*q;c.lineWidth=2.5+r()*2;c.beginPath();c.moveTo(u,v);a=r()*6.283;for(let k=0;k<4;k++){a+=(r()-.5)*1.5;u+=Math.cos(a)*16;v+=Math.sin(a)*16;if(Math.hypot(u-x,v-y)>R*.97)break;c.lineTo(u,v)}c.stroke()}}
  else{disc(R*1.05,'#c08a4a');disc(R,'#f0c27c');c.save();c.beginPath();c.arc(x,y,R*.98,0,7);c.clip();for(let v=-R*1.1;v<R*1.1;v+=26)for(const[o,col,lw]of[[0,'#d79f58',6],[-6,'#ffe0a8',4]]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();for(let u=-R*1.1;u<=R*1.1;u+=12){const q=y+v+o+Math.sin(u*.04+v*.09)*9;u<=-R*1.09?c.moveTo(x+u,q):c.lineTo(x+u,q)}c.stroke()}c.restore()}}
 if(reg!=='sea'){for(const[lw,col]of[[66,T.edge],[56,T.lane]]){c.strokeStyle=col;c.lineWidth=lw;for(const q of E){path(q);c.stroke()}}
  // joints across the road show which way it goes
  c.strokeStyle=T.ink;c.lineWidth=2.5;for(const q of E)for(let k=1;k<q.length;k++){const[ax,az]=q[k-1],[bx,bz]=q[k],l=Math.hypot(bx-ax,bz-az)||1,n=Math.max(1,l*2.2|0),nx=-(bz-az)/l*22,nz=(bx-ax)/l*22;for(let i=0;i<n;i++){const t=(i+.5)/n,x=X(ax+(bx-ax)*t),y=Z(az+(bz-az)*t);c.beginPath();c.moveTo(x-nx,y-nz);c.lineTo(x+nx,y+nz);c.stroke()}}
  for(const n of nodes){const x=X(n.x),y=Z(n.z),R=(n.type>=3?1.36:1.24)*K;c.fillStyle=T.edge;c.beginPath();c.arc(x,y,R+5,0,7);c.fill();c.fillStyle=T.lane;c.beginPath();c.arc(x,y,R,0,7);c.fill()}}
 return{map:C,water:M}}
// where the small houses, palms and rocks stand: at the sides, away from the roads
export function scatter(reg,nodes,E,walls,seed){const r=rng(seed+77),out=[],free=(x,z,s,road)=>{for(const n of nodes){if(Math.hypot(n.x-x,(n.z-z)*(z>n.z?.8:1.06))<1.5+s)return false}for(const q of E)if(segDist(x,z,q)<road+s*.75)return false;for(const w of walls)if(w.r){if(Math.hypot(w.x-x,w.z-z)<w.r+s+.1)return false}else if(segDist(x,z,[[w[0],w[1]],[w[2],w[3]]])<.42+s)return false;for(const o of out)if(Math.hypot(o.x-x,o.z-z)<(o.r+s)*1.04)return false;return true};
 const put=(k,n,s,road,box,o={})=>{for(let i=0,t=0;i<n&&t<n*40;t++){const x=box[0]+r()*(box[2]-box[0]),z=box[1]+r()*(box[3]-box[1]);if(o.out&&Math.abs(x)<o.out&&z>-8.4&&z<8.6)continue;if(!free(x,z,s,road))continue;out.push({k,x,z,r:s,ry:(r()-.5)*.4+(r()<.5?0:Math.PI/2*(r()*4|0)),s:o.s?o.s[0]+r()*(o.s[1]-o.s[0]):1,...(o.isl?{isl:o.isl}:{})});i++}};
 const all=[-7.8,-13.4,7.8,12],mid=[-5,-8.2,5,8.2];
 if(reg==='sea'){put('skiff',4,.55,.45,mid);put('isle',7,1.05,.3,all,{isl:.8,out:4.9});put('rock',16,.4,.3,all,{s:[.26,.5],out:4.6})}
 else{put(reg==='asir'?'tree':'palm',reg==='jeddah'?5:8,.34,.5,mid,{s:[.5,.66]});if(reg==='asir')put('rock',5,.3,.45,mid,{s:[.24,.4]});put('hut',4,.46,.5,mid);put('hut',60,.46,.3,all,{out:4.7});put(reg==='asir'?'tree':'palm',22,.26,.2,all,{s:[.7,1],out:4.9})}
 return out}
