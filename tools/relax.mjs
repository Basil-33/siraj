// spreads the houses of every map so that no house or number hides another one, keeping the map's symmetry, zones and roads
import fs from'fs';import{CAMPAIGN,ARENAS}from'../src/levels.js';import{makePaths}from'../src/sim.js';
const W=1.62,UP=2.02,DN=.98,H=UP+DN,XM=3.66,ZM=7.0,NEAR=2.0;const all=[...CAMPAIGN,...ARENAS],out={};let A=0,B=0;
const cost=N=>{let c=0;for(let i=0;i<N.length;i++)for(let j=0;j<i;j++){const dx=Math.abs(N[i].x-N[j].x),dz=Math.abs(N[i].z-N[j].z);const ox=W-dx,oz=H-dz;if(ox>0&&oz>0)c+=ox*oz/(W*H);}return c};
for(const L of all){const O=L.raw.map(q=>({x:q[0],z:q[1]})),n=O.length;const eq=(a,b)=>Math.abs(a-b)<.06;
 // which node is the mirror image of which
 const pair=f=>O.map((p,i)=>{const q=f(p);const j=O.findIndex(r=>eq(r.x,q.x)&&eq(r.z,q.z));return j});let P=pair(p=>({x:-p.x,z:-p.z})),kind='turn';if(P.some(j=>j<0)){P=pair(p=>({x:-p.x,z:p.z}));kind='flip'}if(P.some(j=>j<0)){P=pair(p=>({x:p.x,z:-p.z}));kind='fold'}if(P.some(j=>j<0)){P=null;kind='free'}
 let P2=null;if(kind==='turn'){P2=pair(p=>({x:-p.x,z:p.z}));if(P2.some(j=>j<0))P2=null;else kind='both'}
 const sym=N=>{const f=(P,sx,sz)=>{const M=N.map((p,i)=>({x:(p.x+sx*N[P[i]].x)/2,z:(p.z+sz*N[P[i]].z)/2}));M.forEach((m,i)=>{N[i].x=m.x;N[i].z=m.z})};if(kind==='turn'||kind==='both')f(P,-1,-1);if(kind==='flip')f(P,-1,1);if(kind==='fold')f(P,1,-1);if(P2)f(P2,-1,1)};
 const zoneOf=p=>(L.zones||[]).map(z=>(z.x-p.x)**2+(z.z-p.z)**2<z.r*z.r?1:0).join('');const Z0=O.map(zoneOf);
 const ok=N=>{for(let i=0;i<n;i++){if(zoneOf(N[i])!==Z0[i])return false;for(const w of L.walls)if(w.r&&Math.hypot(w.x-N[i].x,w.z-N[i].z)<w.r+.86)return false;for(let j=0;j<i;j++)if(Math.hypot(N[i].x-N[j].x,N[i].z-N[j].z)<NEAR-.04)return false}const Q=makePaths(N,L.walls);for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j&&!Q[i*n+j])return false;
  // lines of wall: nobody changes sides
  for(const w of L.walls)if(!w.r){const side=p=>Math.sign((w[2]-w[0])*(p.z-w[1])-(w[3]-w[1])*(p.x-w[0]));for(let i=0;i<n;i++){if(side(N[i])!==side(O[i]))return false;const t=Math.max(0,Math.min(1,((N[i].x-w[0])*(w[2]-w[0])+(N[i].z-w[1])*(w[3]-w[1]))/((w[2]-w[0])**2+(w[3]-w[1])**2)));if(Math.hypot(N[i].x-w[0]-(w[2]-w[0])*t,N[i].z-w[1]-(w[3]-w[1])*t)<Math.min(1.12,Math.hypot(O[i].x-w[0]-(w[2]-w[0])*t,O[i].z-w[1]-(w[3]-w[1])*t)))return false}}return true};
 let best=O.map(p=>({...p})),bc=cost(O),c0=bc;
 for(let seed=0;seed<14;seed++){let r=(seed+1)*7919;const rnd=()=>(r=(r*48271)%2147483647)/2147483647;const N=O.map(p=>({x:p.x+(rnd()-.5)*.5*(seed>0),z:p.z+(rnd()-.5)*.5*(seed>0)}));sym(N);
  for(let it=0;it<900;it++){const k=.16*(1-it/1000);for(let i=0;i<n;i++)for(let j=0;j<i;j++){const a=N[i],b=N[j];let dx=a.x-b.x,dz=a.z-b.z;const ox=W-Math.abs(dx),oz=H-Math.abs(dz);const sx=dx<0?-1:dx>0?1:(O[i].x<O[j].x?-1:O[i].x>O[j].x?1:0),sz=dz<0?-1:dz>0?1:(O[i].z<O[j].z?-1:1);
     if(ox>0&&oz>0){if(sx!==0&&ox/W*1.25<oz/H||sz===0){a.x+=sx*ox*k*.5;b.x-=sx*ox*k*.5}else{a.z+=sz*oz*k*.5;b.z-=sz*oz*k*.5}}
     const d=Math.hypot(a.x-b.x,a.z-b.z)||.01;if(d<NEAR){const q=(NEAR-d)*.5/d;a.x+=(a.x-b.x)*q;a.z+=(a.z-b.z)*q;b.x-=(a.x-b.x)*q;b.z-=(a.z-b.z)*q}}
   for(let i=0;i<n;i++){const p=N[i],o=O[i];p.x+=(o.x-p.x)*.012;p.z+=(o.z-p.z)*.012;const dx=p.x-o.x,dz=p.z-o.z,m=Math.hypot(dx,dz),M=1.25;if(m>M){p.x=o.x+dx/m*M;p.z=o.z+dz/m*M}
     for(const w of L.walls)if(w.r){const e=Math.hypot(p.x-w.x,p.z-w.z),R=w.r+.9;if(e<R){p.x=w.x+(p.x-w.x)/e*R;p.z=w.z+(p.z-w.z)/e*R}}
     (L.zones||[]).forEach((z,zi)=>{const e=Math.hypot(p.x-z.x,p.z-z.z)||.01,inn=Z0[i][zi]==='1';if(inn&&e>z.r-.05){p.x=z.x+(p.x-z.x)/e*(z.r-.06);p.z=z.z+(p.z-z.z)/e*(z.r-.06)}else if(!inn&&e<z.r+.05){p.x=z.x+(p.x-z.x)/e*(z.r+.06);p.z=z.z+(p.z-z.z)/e*(z.r+.06)}});
     p.x=Math.max(-XM,Math.min(XM,p.x));p.z=Math.max(-ZM,Math.min(ZM,p.z))}
   sym(N);if(it>400&&it%50===0||it===899){const R=N.map(p=>({x:Math.round(p.x*20)/20,z:Math.round(p.z*20)/20})),c=cost(R);if(c<bc-1e-6&&ok(R)){bc=c;best=R}}}}
 A+=c0;B+=bc;if(bc<c0-1e-6)out[L.id]=best.flatMap(p=>[p.x,p.z]);if(process.argv[2])console.log(String(L.id).padStart(3),kind.padEnd(5),n,c0.toFixed(2),'->',bc.toFixed(2),'moved',Math.max(...best.map((p,i)=>Math.hypot(p.x-O[i].x,p.z-O[i].z))).toFixed(2))}
console.log('total',A.toFixed(1),'->',B.toFixed(1));fs.writeFileSync(new URL('../src/pos.js',import.meta.url),'// made by tools/relax.mjs: x z x z ... for every map that changed\nexport const POS={\n'+Object.entries(out).map(([k,v])=>k+':['+v.map(q=>String(+q.toFixed(2)).replace(/^(-?)0\./,'$1.')).join(',')+']').join(',\n')+'};\n');
