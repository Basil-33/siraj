// The battle with no screen: the same code runs the game, the tests and the balance runs.
import{R,HOUSE,TOWER,FORGE,CROWN,HILL,rng,starOf,heart,capOf,makes,maxLv,upCost,upTime}from'./rules.js';
export*from'./rules.js';
const MAX=4096,W2=2;
export const MAN=0,HEN=1,STONE=2,SAND=3,BONE=4,GHOST=5,SLUG=6,MINE=7,SEED=8;
// ---------- ways around walls, water and rocks
const cross=(ax,az,bx,bz)=>ax*bz-az*bx;
function cuts(ax,az,bx,bz,w){if(w.r){const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((w.x-ax)*dx+(w.z-az)*dz)/l));return(ax+dx*t-w.x)**2+(az+dz*t-w.z)**2<(w.r+.42)**2}
 const[cx,cz,dx,dz]=w,rx=bx-ax,rz=bz-az,sx=dx-cx,sz=dz-cz,d=cross(rx,rz,sx,sz);if(Math.abs(d)<1e-9)return false;const t=cross(cx-ax,cz-az,sx,sz)/d,u=cross(cx-ax,cz-az,rx,rz)/d;return t>1e-6&&t<1-1e-6&&u>-1e-6&&u<1+1e-6}
export function makePaths(nodes,walls=[]){const n=nodes.length,P=new Array(n*n).fill(null),pts=[],M=.8;
 for(const w of walls){if(w.r){for(let k=0;k<10;k++){const a=k/10*6.2832;pts.push([w.x+Math.sin(a)*(w.r+.62),w.z+Math.cos(a)*(w.r+.62)])}continue}
  const[ax,az,bx,bz]=w,l=Math.hypot(bx-ax,bz-az)||1,ux=(bx-ax)/l,uz=(bz-az)/l;for(const[x,z,s]of[[ax,az,-1],[bx,bz,1]]){pts.push([x+ux*s*M,z+uz*s*M]);pts.push([x+ux*s*M*.55-uz*M*.8,z+uz*s*M*.55+ux*M*.8]);pts.push([x+ux*s*M*.55+uz*M*.8,z+uz*s*M*.55-ux*M*.8])}}
 const ok=(a,b)=>{for(const w of walls)if(cuts(a[0],a[1],b[0],b[1],w))return false;return true},good=pts.filter(p=>Math.abs(p[0])<5.6&&Math.abs(p[1])<9);
 const vis=good.map((a,i)=>good.map((b,j)=>i!==j&&ok(a,b)?Math.hypot(a[0]-b[0],a[1]-b[1]):0));
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const A=[nodes[i].x,nodes[i].z],B=[nodes[j].x,nodes[j].z];let q;
  if(!walls.length||ok(A,B))q=[A,B];
  else{const V=[A,...good,B],m=V.length,D=new Float64Array(m).fill(1e9),F=new Int32Array(m).fill(-1),S=new Uint8Array(m);D[0]=0;const w=(a,b)=>{if(a===b)return 0;if(a>0&&a<m-1&&b>0&&b<m-1)return vis[a-1][b-1];return ok(V[a],V[b])?Math.hypot(V[a][0]-V[b][0],V[a][1]-V[b][1]):0};
   for(;;){let k=-1;for(let a=0;a<m;a++)if(!S[a]&&(k<0||D[a]<D[k]))k=a;if(k<0||D[k]>=1e9||k===m-1)break;S[k]=1;for(let b=0;b<m;b++){const c=w(k,b);if(c&&D[k]+c<D[b]){D[b]=D[k]+c;F[b]=k}}}
   if(F[m-1]<0)q=null;else{q=[];for(let k=m-1;k>=0;k=F[k])q.unshift(V[k])}
   if(q)for(let r=0;r<2;r++){const o=[q[0]];for(let k=0;k<q.length-1;k++){const a=q[k],b=q[k+1];if(k>0)o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25]);if(k<q.length-2)o.push([a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(q[q.length-1]);q=o}}
  if(q){P[i*n+j]=line(q);P[j*n+i]=line(q.slice().reverse())}}
 return P}
function line(q){const c=[0];for(let k=1;k<q.length;k++)c.push(c[k-1]+Math.hypot(q[k][0]-q[k-1][0],q[k][1]-q[k-1][1]));return{q,c,len:c[c.length-1]}}
export function at(p,s,o){const{q,c}=p;let k=1;while(k<c.length-1&&c[k]<s)k++;const a=q[k-1],b=q[k],l=c[k]-c[k-1]||1,t=(s-c[k-1])/l;o.x=a[0]+(b[0]-a[0])*t;o.z=a[1]+(b[1]-a[1])*t;o.dx=(b[0]-a[0])/l;o.dz=(b[1]-a[1])/l;return o}
const O={x:0,z:0,dx:0,dz:0},F32=['x','z','px','pz','s','lane','spd','att','ice','veil','face'],U8=['own','a','b','mode','kind','flag'];
// mode 0: on the road, 1: straight through the air. flag bits: 1 going home, 2 cannot be touched by powers or towers, 4 cannot capture, 8 jumps ahead, 16 shining (kills who touches it)
export const HOME=1,SAFE=2,RAM=4,JUMP=8,AURA=16;
export class Sim{
 constructor(L,o={}){this.L=L;this.rnd=rng(o.seed??7);this.time=0;this.phase='play';this.win=-1;this.why='';this.log=o.log?[]:null;this.rule=L.mode||'war';this.campaign=o.campaign??L.campaign??true;this.slots=o.slots??L.slots??4;
  this.sides=L.sides||2;this.human=1;this.team=[0,...(L.team||[1,2,3,4])];
  this.nodes=L.nodes.map((n,i)=>({i,x:n.x,z:n.z,type:n.type||0,own:n.own||0,units:n.units??10,lv:n.lv||1,work:null,cool:.3+(i*.13)%.5,yaw:0,took:-9,was:0,heat:0,sos:0,fx:{},next:null,born:n.own||0}));
  this.walls=L.walls||[];this.zones=L.zones||[];this.slow=this.zones.some(z=>z.k==='slow');
  for(const n of this.nodes){n.zone=1;for(const z of this.zones)if((z.x-n.x)**2+(z.z-n.z)**2<z.r*z.r)n.zone*=z.k==='rich'?2:z.k==='dead'?0:1}
  this.paths=o.paths||makePaths(this.nodes,this.walls);
  this.n=0;for(const k of F32)this[k]=new Float32Array(MAX);for(const k of U8)this[k]=new Uint8Array(MAX);this.sw=new Int32Array(MAX);this.sd=new Uint16Array(MAX);
  this.streams=[];this.sid=1;this.fields=[];this.silence=0;this.still=0;this.lastPower=null;
  this.P=[...Array(6)].map((_,k)=>({o:k,morale:0,energy:0,cd:[0,0,0,0],calm:0,hero:(o.heroes||L.heroes||[])[k]??0,pass:{att:1,def:1,spd:1,make:1,dh:1,dt:1,df:1,...(o.pass&&o.pass[k]),...(o.gear&&o.gear[k]&&o.gear[k].pass)},leg:o.gear&&o.gear[k]?o.gear[k].leg:null,x:o.gear&&o.gear[k]&&(o.slots??L.slots??4)>0?o.gear[k].x:[],out:k>this.sides||k===0,gold:null,victim:0,noE:0,lock:0,made:0,lost:0,killed:0,taken:0,points:R.hillPoints}));
  for(const p of this.P){for(const e of p.x)p.cd.push(0);if(p.leg&&p.leg.has('0a')){p.floor=R.star[1];p.morale=R.star[1]}}
  this.forge=new Uint8Array(6);this.total=new Float32Array(6);this.limit=new Float32Array(6);this.houses=new Uint8Array(6);this.arr=[];this.count()}
 ev(t,a){if(this.log)this.log.push({t,...a})}
 friend(a,b){return a===b||(a&&b&&this.team[a]===this.team[b])}
 path(a,b){return this.paths[a*this.nodes.length+b]}
 dist(a,b){const p=this.path(a,b);return p?p.len:99}
 stars(o){return starOf(this.P[o].morale)}
 frozen(n){return n.fx.ice||n.fx.pot}
 // ---------- strength
 forgeAtt(o){return R.fAtt[Math.min(4,this.forge[o])]}forgeDef(o){return R.fDef[Math.min(4,this.forge[o])]}
 attack(o){if(!o)return 1;const p=this.P[o];return(1+R.mAtt*heart(p.morale))*this.forgeAtt(o)*p.pass.att*(p.victim>0&&p.leg&&p.leg.has('21r')?1.3:1)}
 speedOf(o){if(!o)return R.speed;const p=this.P[o];return R.speed*(1+R.mSpd*heart(p.morale))*p.pass.spd*(p.victim>0&&p.leg&&p.leg.has('21r')?1.3:1)}
 // what one soldier inside is worth against one attacker
 guard(n){const f=n.fx,tw=f.tower;let d=tw?R.tDef[tw.lv]:n.type===HOUSE?R.def[n.lv]:n.type===TOWER?R.tDef[n.lv]:n.type===FORGE?1:R.sDef;if(n.own){const p=this.P[n.own];d*=(1+R.mDef*heart(p.morale))*R.fDef[Math.min(4,this.forge[n.own]+(f.totem?f.totem.n||1:0))]*p.pass.def*(n.type===HOUSE?p.pass.dh:n.type===TOWER?p.pass.dt:n.type===FORGE?p.pass.df:1)}if(f.wall)d*=f.wall.k;if(f.bare)d*=f.bare.k;if(f.amp)d*=f.amp.k;if(f.sap)d*=f.sap.k;return d}
 isTower(n){return n.type===TOWER||!!n.fx.tower}towerLv(n){return n.fx.tower?n.fx.tower.lv:n.lv}
 range(n){return R.tRange[this.towerLv(n)]*(n.fx.soul?n.fx.soul.k:1)}
 count(){this.forge.fill(0);this.total.fill(0);this.limit.fill(0);this.houses.fill(0);for(const n of this.nodes)if(n.own){this.houses[n.own]++;this.total[n.own]+=n.units;if(n.type===FORGE&&!this.frozen(n)&&!n.fx.tower)this.forge[n.own]++;if(makes(n))this.limit[n.own]+=capOf(n)}for(let i=0;i<this.n;i++)this.total[this.own[i]]++}
 // ---------- morale
 cheer(o,p,why){if(!o||this.still>0)return;const q=this.P[o];if(q.out)return;if(p<0&&(q.lock>0||q.gold))return;const s=starOf(q.morale);q.morale=Math.max(q.floor||0,Math.min(R.star[5],q.morale+p));q.calm=0;const e=starOf(q.morale);if(e!==s)this.ev('star',{own:o,up:e>s,n:e})}
 // ---------- orders
 free(i){const n=this.nodes[i];let p=0;for(const s of this.streams)if(s.a===i&&s.own===n.own)p+=s.left;return Math.max(0,Math.floor(n.units)-p)}
 may(o,a){const A=this.nodes[a];if(!A||this.phase!=='play'||A.fx.lock||A.fx.held||A.fx.pot)return false;return A.own===o||(A.next&&A.next.k==='puppet'&&A.next.own===o)}
 send(o,a,b,f=.5){const A=this.nodes[a],B=this.nodes[b];if(!B||a===b||!this.may(o,a)||B.fx.pot)return null;const nx=A.next;let own=A.own,c=Math.max(1,Math.floor(this.free(a)*f+1e-6));if(this.free(a)<1)return null;
  let st={id:this.sid++,own,a,b,left:c,t:0,gap:R.gap,spd:1,att:1,mode:0,kind:MAN,flag:0,n:0,born:this.time,count:c};
  if(nx&&!(nx.k==='puppet'&&nx.own!==o)){if(this.nextOrder&&this.nextOrder(o,A,B,nx,st)===false)return st}
  if(!st.mode&&!this.path(a,b))return null;
  this.streams.push(st);this.ev('order',{own,a,b,c:st.left});return st}
 canUp(i){const n=this.nodes[i],c=upCost(n);return c>0&&!n.work&&!n.fx.held&&this.free(i)>=c}
 upgrade(o,i){const n=this.nodes[i];if(this.phase!=='play'||n.own!==o||!this.canUp(i))return false;n.units-=upCost(n);n.work={k:'up',lv:n.lv+1,type:n.type,t:0,T:upTime(n)/(this.P[o].pass.build||1)};this.ev('build',{i,own:o,k:'up'});return true}
 canTurn(i,type){const n=this.nodes[i];return n.type<CROWN&&n.type!==type&&!n.work&&!n.fx.held&&this.free(i)>=R.turn}
 turn(o,i,type){const n=this.nodes[i];if(this.phase!=='play'||n.own!==o||!this.canTurn(i,type))return false;n.units-=R.turn;n.work={k:'turn',lv:1,type,t:0,T:R.turnTime/(this.P[o].pass.build||1)};this.ev('build',{i,own:o,k:'turn',type});return true}
 finish(n){const w=n.work;n.work=null;n.type=w.type;n.lv=w.lv;n.cool=.4;const g=R.gain;this.cheer(n.own,w.type===HOUSE?g.upHouse[w.lv]:w.type===TOWER?g.upTower[w.lv]:0);this.ev('built',{i:n.i,own:n.own,lv:n.lv,type:n.type,k:w.k})}
 // ---------- soldiers
 spawn(o){if(this.n>=MAX)return-1;const i=this.n++;for(const k of F32)this[k][i]=0;for(const k of U8)this[k][i]=0;this.spd[i]=this.att[i]=1;this.face[i]=99;this.sd[i]=this.rnd()*65535;Object.assign(O,{});for(const k in o)this[k][i]=o[k];this.px[i]=this.x[i];this.pz[i]=this.z[i];return i}
 row(s,k){const A=this.nodes[s.a];for(let j=0;j<k;j++)this.spawn({x:A.x,z:A.z,lane:(j-(k-1)/2)*R.lane*(s.tight||1),own:s.own,a:s.a,b:s.b,mode:s.mode,kind:s.kind,flag:s.flag,spd:s.spd,att:s.att,sw:s.id});s.n+=k}
 drop(i){const l=--this.n;if(i!==l){for(const k of F32)this[k][i]=this[k][l];for(const k of U8)this[k][i]=this[k][l];this.sw[i]=this.sw[l];this.sd[i]=this.sd[l]}}
 // a soldier dies outside a building
 kill(i,by,why){const o=this.own[i];if(o){const p=this.P[o];p.lost++;if(why==='tower'){this.cheer(o,-R.loss.unit);this.pay(o,1)}if(p.victim>0)this.cheer(o,R.gain.kill)}if(by&&why==='tower')this.cheer(by,R.gain.kill);if(by)this.P[by].killed++;this.ev('die',{x:this.x[i],z:this.z[i],own:o,by,why});if(this.onDeath)this.onDeath(i,by,why);this.drop(i)}
 pay(o,k){const p=this.P[o];if(p.noE>0)return;p.energy=Math.min(R.eMax,p.energy+R.eLoss*R.eK[starOf(p.morale)]*k*(this.rush()?2:1)*(p.pass.energy||1))}
 rush(){return!this.campaign&&this.time>=R.rush}
 // ---------- one tick
 step(dt=R.dt){if(this.phase!=='play')return;this.time+=dt;const N=this.nodes;this.count();
  if(this.silence>0)this.silence-=dt;if(this.still>0)this.still-=dt;
  for(let o=1;o<=this.sides;o++){const p=this.P[o];if(p.out)continue;if(p.noE>0)p.noE-=dt;else p.energy=Math.min(R.eMax,p.energy+R.energy*dt*(this.rush()?2:1)*(p.pass.energy||1));const q=dt*(this.rush()?2:1)*(p.pass.cool||1);for(let k=0;k<p.cd.length;k++)if(p.cd[k]>0)p.cd[k]-=q;if(p.halt>0)p.halt-=dt;if(p.mk2&&(p.mk2.t-=dt)<=0)p.mk2=null;if(p.lock>0)p.lock-=dt;if(p.victim>0)p.victim-=dt;
   if(p.gold&&(p.gold.t-=dt)<=0){p.morale=p.gold.was;p.gold=null;this.ev('star',{own:o,up:false,n:starOf(p.morale)})}
   if(p.floor&&!p.gold&&p.morale<p.floor)p.morale=p.floor;p.calm+=dt;const s=starOf(p.morale);if(p.calm>R.idle[s]&&p.lock<=0&&this.still<=0&&!p.gold&&p.morale>0){p.morale=Math.max(p.floor||0,p.morale-R.fade[s]*dt*(p.pass.fade||1));const e=starOf(p.morale);if(e<s)this.ev('star',{own:o,up:false,n:e})}}
  // houses fill, work goes on
  for(const n of N){if(n.heat>0)n.heat-=dt*2;if(n.sos>0)n.sos-=dt;if(this.fxStep)this.fxStep(n,dt);if(n.work&&!this.frozen(n)&&(n.work.t+=dt)>=n.work.T)this.finish(n);
   if(makes(n)&&n.own)this.produce(n,dt)}
  // rows leave
  for(let k=this.streams.length-1;k>=0;k--){const s=this.streams[k],A=N[s.a];if(A.own!==s.own&&!s.puppet||A.fx.lock||A.fx.pot){this.streams.splice(k,1);continue}s.t-=this.speedOf(s.own)*s.spd*dt;while(s.t<=0&&s.left>0){const c=Math.min(R.row,s.left,Math.floor(A.units+1e-6),MAX-this.n);if(c<1){s.left=0;break}s.t+=s.gap;A.units-=c;s.left-=c;this.row(s,c)}if(s.left<=0)this.streams.splice(k,1)}
  this.move(dt);if(this.fields.length)this.fieldStep(dt);this.arrive();this.towers(dt);this.judge(dt)}
 crowd(o){const q=this.total[o]/(this.limit[o]||1);return q<.5?1:q<1?.75:.5}
 produce(n,dt){const tw=n.fx.tower;if(tw&&tw.one&&!this.frozen(n)){n.units+=dt;return}if(n.fx.halt||this.P[n.own].halt>0||this.frozen(n)||tw&&!tw.prod||n.fx.moth||n.fx.seal||n.work&&n.work.k==='turn')return;const cap=capOf(n)*(this.P[n.own].pass.cap||1);let r=(n.type===HOUSE?R.rate[n.lv]:R.sRate)*n.zone*this.crowd(n.own)*this.P[n.own].pass.make;if(!r)return;if(n.fx.fast)r*=n.fx.fast.k;if(n.fx.spy)r*=n.fx.spy.k;if(n.fx.plague)r*=.5;if(this.P[n.own].mk2)r*=this.P[n.own].mk2.k;
  if(n.fx.defect){n.fx.defect.acc+=r*dt;return}
  const flow=this.P[n.own].flow;if(flow&&flow.t>0){const T=this.nodes[flow.i];if(T&&T.own===n.own){T.units+=r*dt;this.P[n.own].made+=r*dt;return}}
  if(n.units<cap){n.units=Math.min(cap,n.units+r*dt);this.P[n.own].made+=r*dt}}
 move(dt){const N=this.nodes,m=N.length,sp=[0,1,2,3,4,5].map(o=>this.speedOf(o)),fm=this.fields.length&&this.fieldSpeed?this.fieldSpeed():null,arr=this.arr;arr.length=0;
  for(let i=this.n-1;i>=0;i--){this.px[i]=this.x[i];this.pz[i]=this.z[i];if(this.veil[i]>0)this.veil[i]-=dt;if(this.ice[i]>0){this.ice[i]-=dt;continue}if(this.kind[i]===MINE||this.kind[i]===SEED)continue;
   let v=sp[this.own[i]]*this.spd[i];if(fm)v*=fm[i];if(this.slow)for(const z of this.zones)if(z.k==='slow'&&(z.x-this.x[i])**2+(z.z-this.z[i])**2<z.r*z.r)v*=.5;const home=this.flag[i]&HOME;
   if(this.mode[i]===0){const p=this.paths[this.a[i]*m+this.b[i]];if(!p){this.mode[i]=1;continue}const L=p.len;let s=this.s[i]+(home?-v:v)*dt;if(this.flag[i]&JUMP&&s>1){this.flag[i]&=~JUMP;if(L>2.3){s=L-1;this.ev('jump',{x:this.x[i],z:this.z[i],own:this.own[i],to:this.b[i]})}}this.s[i]=s;
    if(home?s<=.42:s>=L-.42){arr.push(i);continue}at(p,Math.max(0,Math.min(L,s)),O);const a=Math.min(1,Math.max(0,(s-.12)/1.05)),b=Math.min(1,Math.max(0,(L-s-.3)/1.05)),f=a*(2-a)*b*(2-b)*this.lane[i];this.x[i]=O.x-O.dz*f;this.z[i]=O.z+O.dx*f}
   else{const T=N[home?this.a[i]:this.b[i]],dx=T.x-this.x[i],dz=T.z-this.z[i],l=Math.hypot(dx,dz);this.s[i]+=v*dt;if(l<=.42+v*dt){arr.push(i);continue}
    const k=Math.min(1,l/1.4),ln=this.lane[i]*k*.0;this.x[i]+=dx/l*v*dt-dz/l*ln;this.z[i]+=dz/l*v*dt+dx/l*ln}}}
 // soldiers that reached a door in the same tick fight as one row
 arrive(){const arr=this.arr;if(!arr.length)return;const G=new Map();for(const i of arr){const t=this.flag[i]&HOME?this.a[i]:this.b[i],o=this.own[i],ram=this.flag[i]&RAM?1:0,key=t*64+o*2+ram;let g=G.get(key);if(!g)G.set(key,g={t,o,ram,n:0,pow:0,kinds:0,lead:i,sw:this.sw[i],ghost:0,ill:0});g.n++;if(this.att[i]<0)g.raw=(g.raw||0)+1;else g.pow+=this.att[i]*(this.kind[i]===HEN?1/(this.attack(o)||1):1);if(this.flag[i]&32&&this.kind[i]!==SLUG)g.ill=1;if(this.kind[i]===GHOST)g.ghost++}
  for(const i of arr)this.drop(i);for(const g of G.values())this.enter(this.nodes[g.t],g)}
 enter(n,g){const o=g.o;if(this.onEnter&&this.onEnter(n,g)===false)return;
  if(this.friend(o,n.own)&&o){if(!g.ram)n.units+=g.n;return}
  if(!o&&!n.own){if(!g.ram)n.units+=g.n;return}
  const A=this.attack(o)*(o&&this.fieldForge?this.fieldForge(n,o):1),d=this.guard(n),hit=g.pow*A/d+(g.raw||0),had=n.units;n.heat=1;if(n.own)n.sos=2.2;
  if(n.fx.iron){this.fell(o,n.own,g.n,n);this.ev('hit',{i:n.i,own:o,n:g.n,x:n.x,z:n.z});return}
  if(n.fx.sum)n.fx.sum.dmg+=Math.min(hit,had);if(n.fx.veer&&this.veer(n,hit,g))return;
  n.units-=hit;if(n.units>=0||g.ram){if(n.units<0)n.units=0;this.fell(o,n.own,g.n,n);this.ev('hit',{i:n.i,own:o,n:g.n,x:n.x,z:n.z});if(n.fx.life&&n.units<1&&this.revive)this.revive(n);return}
  if(n.fx.life&&this.revive&&this.revive(n)){this.fell(o,n.own,g.n,n);return}
  const used=hit>0?Math.min(g.n,had/hit*g.n):0;this.fell(o,n.own,used,n);this.take(n,o,-n.units,g)}
 // k attackers fell at the door of n
 fell(o,to,k,n){if(k<=0)return;if(o){const p=this.P[o];p.lost+=k;if(p.victim>0)this.cheer(o,R.gain.kill*k);else this.cheer(o,-R.loss.unit*k);this.pay(o,k)}if(to){this.cheer(to,R.gain.kill*k);this.P[to].killed+=k}if(n&&this.onFell)this.onFell(n,o,k)}
 take(n,o,left,g){const from=n.own,quick=this.time-n.took<R.grace&&n.took>0,g1=R.gain,l1=R.loss,lv=n.lv,ty=n.type;
  if(from)this.cheer(from,-(ty===HOUSE?l1.house[lv]:ty===TOWER?l1.tower[lv]:l1.forge));
  if(o)this.cheer(o,ty===HOUSE?(from?g1.eHouse:g1.house)[lv]:ty===TOWER?(from?g1.eTower:g1.tower)[lv]:from?g1.eForge:g1.forge);
  if(!quick&&n.type<=TOWER)n.lv=Math.max(1,n.lv-1);if(n.type===HOUSE&&n.lv>5)n.lv=5;n.work=null;n.was=from;n.took=this.time;n.own=o;n.units=Math.max(0,left);n.cool=.5;n.next=null;if(this.clearFx)this.clearFx(n);if(o)this.P[o].taken++;
  for(let k=this.streams.length-1;k>=0;k--)if(this.streams[k].a===n.i)this.streams.splice(k,1);this.ev('take',{i:n.i,own:o,from,lv:n.lv})}
 towers(dt){for(const n of this.nodes)if(this.isTower(n)&&!this.frozen(n)){n.cool-=dt;if(n.cool>0||!this.n)continue;const r=this.range(n)**2;let b=-1,bd=r;for(let i=0;i<this.n;i++){const o=this.own[i];if(o===n.own||n.own&&this.friend(o,n.own)||this.flag[i]&SAFE||this.veil[i]>0&&!0||this.kind[i]===GHOST||this.kind[i]===SEED||!o&&!n.own)continue;const d=(this.x[i]-n.x)**2+(this.z[i]-n.z)**2;if(d<bd&&!(this.hidden&&this.hidden(this.x[i],this.z[i],n.own))){bd=d;b=i}}
   if(b<0){n.cool=.05;continue}n.cool=R.tGap[this.towerLv(n)]/(n.own?this.P[n.own].pass.fire||1:1);const x=this.x[b],z=this.z[b];n.yaw=Math.atan2(x-n.x,z-n.z);this.ev('shot',{i:n.i,x,z,own:n.own,v:this.own[b],lv:this.towerLv(n)});
   if(this.flag[b]&AURA){this.flag[b]&=~AURA;continue}
   const s=n.fx.shell?n.fx.shell.r**2:0;if(s){for(let i=this.n-1;i>=0;i--)if(this.own[i]!==n.own&&!this.friend(this.own[i],n.own)&&(this.x[i]-x)**2+(this.z[i]-z)**2<s){if(n.fx.soul)n.units++;this.kill(i,n.own,'tower')}}else{if(n.fx.soul)n.units++;this.kill(b,n.own,'tower')}}}
 // ---------- who won
 judge(dt){const K=[0,0,0,0,0,0],C=[0,0,0,0,0,0];let crowns=0;const hold=[0,0,0,0,0,0];for(const n of this.nodes){const o=n.fx.held?n.fx.held.from:n.own;if(n.own)K[n.own]++;if(n.fx.held)K[o]++;if(n.type===CROWN||n.type===HILL){crowns++;if(n.own)hold[n.own]++}}
  for(let i=0;i<this.n;i++)if(this.kind[i]!==GHOST&&this.kind[i]!==MINE)C[this.own[i]]++;
  let live=0;const teams=new Set();for(let o=1;o<=this.sides;o++){const p=this.P[o];if(p.out)continue;if(!K[o]&&!C[o]){p.out=true;this.ev('out',{own:o});continue}live++;teams.add(this.team[o])}
  if(teams.size<=1){const t=[...teams][0]??this.team[2];return this.end(t,'war')}
  if(this.P[this.human].out&&![1,2,3,4].some(o=>o!==this.human&&o<=this.sides&&!this.P[o].out&&this.friend(o,this.human)))return this.end(this.lead(),'war');
  if(this.rule==='crown'&&crowns){let t=0;for(const u of teams){let c=0;for(let o=1;o<=this.sides;o++)if(this.team[o]===u)c+=hold[o];if(c===crowns)t=u}if(t){this.own1=this.own1===t?t:(this.ownT=0,t);this.ownT+=dt;if(this.ownT>=1)return this.end(t,'crown')}else{this.own1=0;this.ownT=0}}
  if(this.rule==='hill'){for(let o=1;o<=this.sides;o++)if(hold[o]){for(let q=1;q<=this.sides;q++)if(this.team[q]===this.team[o])this.P[q].points-=hold[o]*dt;if(this.P[o].points<=0)return this.end(this.team[o],'hill')}}}
 lead(){let b=2,s=-1;for(let o=1;o<=this.sides;o++)if(!this.P[o].out&&this.total[o]>s){s=this.total[o];b=o}return this.team[b]}
 end(t,why){this.phase='over';this.win=t;this.why=why;this.won=t===this.team[this.human];this.ev('over',{team:t,why})}
 fieldStep(){}
}
