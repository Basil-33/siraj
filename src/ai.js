// The computer commander. Same soldiers, prices and energy as you. It reads the map late and guesses your numbers, like a person.
import{R,HOUSE,TOWER,FORGE,CROWN,HILL,rng,capOf,upCost,makes,heart,starOf,SEED,MINE,HOME,SAFE}from'./sim.js';import{POWERS}from'./powers.js';
// what it values; found by letting thousands of commanders play each other (test/evolve.mjs)
export const W={hold:0.04,holdT:12.25,help:0.92,base:0,must:0.77,span:40.85,crowd:1.4,forge:30.79,forgeA:0.31,tower:8.67,foeK:0.94,foeB:3.84,foeR:5.88,last:11.64,costN:0.51,costF:0.75,far:2.45,mor:1.14,vult:3.12,marg:3.84,towerM:7.75,fear:2.59,up:0.52,upR:26.4,upC:0.77,upF:4.72,upSafe:12.22,tUp:9.7,def:22.61,defL:3.21,flow:2.93,flowAt:0.95,edge:5.71,min:0.69,min2:1.9,risk:0,bank:0,tUpQ:2,defT:0.6,turnF:11};
const DIAL={every:[4.4,3.2,2.2,1.4,.5],react:[3.2,2.2,1.4,.8,.6],src:[1,1,1,1,1],noise:[.9,.6,.32,.17,.02],up:[.25,.45,.8,1,1],guard:[.1,.3,.7,1,1],idle:[.4,.22,.08,.02,0],over:[.8,.95,1.15,1.3,1.37],power:[0,.12,.45,.85,1],build:[.1,.25,.6,1,1],twice:[0,0,.15,.5,.8]};
export const mind=t=>{t=Math.max(0,Math.min(4,t));const i=Math.min(3,t|0),f=t-i,m={};for(const k in DIAL)m[k]=DIAL[k][i]+(DIAL[k][i+1]-DIAL[k][i])*f;m.src=Math.round(m.src);m.wise=Math.max(0,Math.min(1,(t-1.2)/1.6));return m};
export const DEFAULT={easy:.8,medium:1.8,hard:2.9,expert:4};
// how each power is best used: [family, ...]
const SAVE='save',HITS='hits',PUSH='push',SOFT='soft',NOW='now',NEXT='next',BOON='boon';
const USE=[[SAVE],[PUSH,2.5,16],[NOW],[NOW], [SOFT,'full'],[NOW],[PUSH,2,18,2.6],[HITS,2.2,28], [SAVE],[SAVE,'tower'],[NEXT],[SOFT,'big'], [BOON,'build'],[BOON,'front'],[NOW],[NOW], [NEXT,1],[SOFT,'threat'],[NEXT,1],[NOW],
 [SOFT,'big'],[SAVE],[PUSH,2,24],[SAVE], [SOFT,'full'],[HITS,2.6,18],[SOFT,'puppet'],[HITS,1.7,24], [NEXT,'tele'],[PUSH,2.4,18],[HITS,2.2,20],[BOON,'front'], [NOW],[HITS,3.2,20],[NEXT],[HITS,3,40], [HITS,1.9,16],[PUSH,2.4,18],[PUSH,1.9,16],[HITS,2.4,28], [NOW],[NEXT,'wall'],[PUSH,2,24,2],[PUSH,2,30],
 [BOON,'birth'],[NOW],[SOFT,'door'],[HITS,2.1,24], [SOFT,'full'],[NEXT],[HITS,2.2,22],[SOFT,'spin'], [PUSH,2.5,18],[NOW],[HITS,3.5,26],[SAVE,'pull'], [PUSH,2.4,16,1.6],[PUSH,2,24,2.4],[HITS,2.8,20],[HITS,2.4,30], [SAVE],[NEXT,'pool'],[NEXT],[SOFT,'big'], [SOFT,'high'],[NEXT],[NOW],[HITS,2.3,34], [SAVE],[SOFT,'big'],[SAVE],[SOFT,'weak'],
 [SOFT,'high'],[SAVE,'after'],[HITS,2.4,24],[SOFT,'panic'], [SAVE,'tower'],[SAVE],[HITS,2.4,20],[SOFT,'big'], [SOFT,'birth'],[SAVE],[SOFT,'big'],[SOFT,'door2'], [SOFT,'weak'],[NOW],[NOW],[SOFT,'big'], [SOFT,'big'],[HITS,1.8,18],[SOFT,'star'],[SAVE], [NOW],[NOW],[NOW],[NOW]];
const D2=(x,z,a,b)=>(x-a)**2+(z-b)**2;
export class Mind{
 constructor(o,kind,seed=1){this.o=o;this.m=typeof kind==='number'?mind(kind):typeof kind==='string'?mind(DEFAULT[kind]):kind;this.rnd=rng(seed*7919+o*131);this.next=.7+this.rnd()*this.m.every;this.queue=[];this.acts=0;this.cast=0;this.guess=new Map();this.pw=2+this.rnd()*3}
 step(S){if(S.phase!=='play'||S.P[this.o].out)return;for(let k=this.queue.length-1;k>=0;k--)if(S.time>=this.queue[k].t){const q=this.queue.splice(k,1)[0];if(S.nodes[q.a].own===this.o&&(S.nodes[q.b].own!==this.o||q.help))S.send(this.o,q.a,q.b,q.f)}
  if(S.time<this.next)return;this.next=S.time+this.m.every*(.75+this.rnd()*.5);if(this.rnd()<this.m.idle)return;this.look(S);this.think(S);if(this.rnd()<this.m.twice)this.think(S,1);if(S.time>this.pw&&this.rnd()<this.m.power)this.magic(S)}
 // what it noticed so far: who walks where
 look(S){const o=this.o,N=S.nodes,inc=this.inc=N.map(()=>({foe:0,mine:0,eta:99,mineEta:99,by:new Map()})),t=S.time-this.m.react;const born=this.born||(this.born=new Map());
  for(let i=0;i<S.n;i++){if(S.kind[i]===SEED||S.kind[i]===MINE)continue;const w=S.own[i],h=S.flag[i]&HOME,d=h?S.a[i]:S.b[i],q=inc[d],fr=S.friend(w,o);if(!fr){let b=born.get(S.sw[i]);if(b===undefined)born.set(S.sw[i],b=S.time);if(b>t||S.veil[i]>0||S.hidden&&S.hidden(S.x[i],S.z[i],o))continue}
   const p=S.mode[i]===0?S.path(S.a[i],S.b[i]):null,L=p?(h?S.s[i]:p.len-S.s[i]):Math.hypot(S.x[i]-N[d].x,S.z[i]-N[d].z),e=Math.max(0,L-.42)/(S.speedOf(w)*S.spd[i]);
   if(fr){q.mine+=S.att[i];q.mineEta=Math.min(q.mineEta,e)}else{q.foe+=S.att[i];q.eta=Math.min(q.eta,e);q.by.set(w,(q.by.get(w)||0)+S.att[i])}}
  for(const s of S.streams){const q=inc[s.b],fr=S.friend(s.own,o);if(fr)q.mine+=s.left;else if(s.born<t){q.foe+=s.left;q.by.set(s.own,(q.by.get(s.own)||0)+s.left)}}
  if(born.size>400)born.clear()}
 // it does not know your numbers, it guesses, and the guess drifts
 count(S,n){if(!n.own||S.friend(n.own,this.o)||n.fx.spy)return n.units;let g=this.guess.get(n.i);if(!g||S.time-g.t>5)this.guess.set(n.i,g={t:S.time,k:1+(this.rnd()-.5)*2*this.m.noise});return Math.max(0,n.units*g.k+(this.rnd()-.5)*this.m.noise*8)}
 think(S,again){const o=this.o,m=this.m,w=m.w||W,N=S.nodes,rnd=this.rnd,mine=N.filter(n=>n.own===o&&!n.fx.held&&!n.fx.pot);if(!mine.length)return;const inc=this.inc,wise=m.wise,sp=S.speedOf(o),A=S.attack(o),opt=[],jit=()=>(rnd()-.5)*2*m.noise*5;
  const foes=N.filter(n=>n.own&&!S.friend(n.own,o)),houses=mine.filter(n=>n.type===HOUSE),army=S.total[o];const q=new Map();for(const x of this.queue)q.set(x.a,(q.get(x.a)||0)+x.f);
  const free=N.map(n=>n.own===o&&!n.fx.lock&&!n.fx.held?Math.max(0,S.free(n.i)*(1-Math.min(1,q.get(n.i)||0))):0);
  const calm=n=>{let c=99;for(const f of foes)c=Math.min(c,S.dist(n.i,f.i));return c};
  let foeArmy=1;for(let k=1;k<=S.sides;k++)if(!S.friend(k,o)&&!S.P[k].out)foeArmy=Math.max(foeArmy,S.total[k]);const edge=Math.max(-1,Math.min(1.5,army/foeArmy-1));
  // will it hold? how many must stay inside
  const makeRate=n=>makes(n)?(n.type===HOUSE?R.rate[n.lv]:R.sRate)*n.zone*S.crowd(n.own):0;
  const must=N.map(n=>{const x=inc[n.i];if(n.own!==o||!x.foe)return 0;let a=0;for(const[k,c]of x.by)a+=c*S.attack(k);return Math.max(0,a/S.guard(n)*w.must-makeRate(n)*Math.min(9,x.eta)*.7-(x.mineEta<x.eta+1.5?x.mine:x.mine*.3))});
  const danger=N.map(n=>n.own===o?Math.max(0,must[n.i]-n.units):0);
  const near=wise>0?foes.map(f=>({f,u:this.count(S,f)})):[];
  const keep=n=>{let r=w.base;for(const{f,u}of near){const e=S.dist(f.i,n.i)/sp;if(e>w.holdT)continue;let help=0;for(const k of mine)if(k!==n&&S.dist(k.i,n.i)/sp<e-1)help+=k.units;r=Math.max(r,(u*w.hold*S.attack(f.own)/S.guard(n)-makeRate(n)*(e+1)*.9-help*w.help)*wise)}return Math.min(r,n.units*.85)};
  const spare=N.map(n=>free[n.i]?Math.max(0,free[n.i]-Math.max(keep(n),must[n.i]?must[n.i]*(.6+.45*Math.min(1,m.guard))+2:0)):0);
  if(rnd()<m.guard)for(const n of mine){const need=danger[n.i];if(need<=0)continue;const e=inc[n.i].eta,L=mine.filter(a=>a!==n&&spare[a.i]>3&&S.dist(a.i,n.i)/sp<e+2.2).sort((a,b)=>S.dist(a.i,n.i)-S.dist(b.i,n.i)).slice(0,m.src);let got=0;const src=[];for(const a of L){const f=need-got>spare[a.i]*.5?1:.5;src.push([a.i,f]);got+=free[a.i]*f;if(got>=need+3)break}if(src.length&&got>=need*(n.lv>3?.45:.7))opt.push({v:w.def+n.lv*w.defL+(n.type>=CROWN?14:0)-e*w.defT+jit(),k:'send',src,dst:n.i,help:1});
   if(got<need*.7&&wise>.4&&e<1.3&&free[n.i]>8&&must[n.i]>n.units*1.8){const t=mine.filter(a=>a!==n&&!danger[a.i]).sort((a,b)=>S.dist(n.i,a.i)-S.dist(n.i,b.i))[0];if(t)opt.push({v:9+free[n.i]*.1,k:'send',src:[[n.i,1]],dst:t.i,help:1})}}
  // what is worth taking
  const special=S.mode==='crown'?26:S.mode==='hill'?34:0;
  for(const n of N){if(S.friend(n.own,o)||n.fx.pot)continue;const L=mine.filter(a=>spare[a.i]>=4&&S.dist(a.i,n.i)<90).sort((a,b)=>S.dist(a.i,n.i)-S.dist(b.i,n.i)).slice(0,m.src);if(!L.length)continue;
   const g=S.guard(n)/A,have=this.count(S,n),x=inc[n.i];let got=0,best=null;const src=[];
   for(const a of L){const e=S.dist(a.i,n.i)/sp;src.push(a);got+=spare[a.i];const rate=n.own&&makes(n)?(n.type===HOUSE?R.rate[n.lv]:R.sRate)*.8:0;let d=Math.min(Math.max(have,n.own?capOf(n):have),have+rate*(e+1.2));for(const[k,c]of x.by)d+=k===n.own?c*(x.eta<e+1?1:.4):-c*S.attack(k)/S.guard(n)*(x.eta<e?.6:0);d=Math.max(0,d);
    let u=d*g*m.over+w.marg+(n.type===TOWER?w.towerM:0);for(const t of N)if(S.isTower(t)&&!S.friend(t.own,o)&&t!==n&&D2(t.x,t.z,n.x,n.z)<(S.range(t)+.5)**2)u+=1.4/R.tGap[S.towerLv(t)]*(.4+wise*(w.fear-.4));
    if(x.mine>=u*1.02){best=null;break}u=Math.max(4,u-x.mine*.9);if(got>=u){best={w:u,e,src:src.slice(),d};break}}
   if(!best)continue;const lv=Math.max(1,n.lv-1),e=best.e;
   let v=n.type===HOUSE?R.rate[lv]*n.zone*w.span*(S.crowd(o)<1?w.crowd:1):n.type===FORGE?w.forge+army*w.forgeA*(S.forge[o]<3?1:.25):n.type===TOWER?w.tower:special;if(n.own){v*=w.foeK;v+=w.foeB+(n.type===HOUSE?R.rate[n.lv]*w.foeR:0)+edge*w.edge;const left=N.filter(k=>k.own===n.own).length;if(left<=2)v+=w.last}
   const cost=best.d*g;v-=cost*(n.own?w.costF:w.costN);v-=w.risk*(best.w/(army+1))**2*40;if(n.own)v-=w.bank*Math.max(0,1-army/(foeArmy*1.15))*20;v-=e*w.far;v+=(heart(S.P[o].morale)-1.2)*(n.own?w.mor:.4);if(!n.own&&x.foe>best.d)v+=w.vult;if(n.own&&S.time>150)v+=Math.min(12,(S.time-150)*.05);
   const T=Math.max(...best.src.map(a=>S.dist(a.i,n.i)/sp));let need=best.w;const out=[];for(const a of best.src){const f=[.25,.5,.75,1].find(f=>free[a.i]*f>=Math.min(need,spare[a.i])-1)||1;out.push([a.i,f,wise>.4?T-S.dist(a.i,n.i)/sp:0]);need-=free[a.i]*f;if(need<=0)break}
   opt.push({v:v+jit(),k:'send',src:out,dst:n.i,hit:n.own?1:0,big:best.w})}
  // grow, build
  if(rnd()<m.up)for(const n of mine){if(!S.canUp(n.i)||danger[n.i])continue;const c=n.fx.free?0:upCost(n),q1=calm(n);if(n.units-c<(q1<4.6&&wise>.4?w.upSafe:0))continue;if(n.type===HOUSE)opt.push({v:w.up+(R.rate[n.lv+1]-R.rate[n.lv])*n.zone*w.upR-c*w.upC+(n.units/capOf(n)>.85?w.upF:0)+jit()*.4,k:'up',i:n.i});else opt.push({v:(q1<5.5?w.tUp:w.tUpQ)-c*.15+(n.units>45?6:0)+jit()*.5,k:'up',i:n.i})}
  if(rnd()<m.build)for(const n of mine){if(danger[n.i]||n.type>=CROWN)continue;const h=houses.length,q1=calm(n);
   if(n.type!==FORGE&&S.canTurn(n.i,FORGE)&&h>=4&&S.forge[o]+mine.filter(k=>k.work&&k.work.type===FORGE).length<Math.min(3,h/4|0)&&n.units>34&&(n.type!==HOUSE||n.lv<4))opt.push({v:w.turnF+army*.06-(n.type===HOUSE?R.rate[n.lv]*10:0)+(q1>5?3:0)+jit(),k:'turn',i:n.i,type:FORGE});
   if(n.type===HOUSE&&S.canTurn(n.i,TOWER)&&h>=5&&q1<4.4&&n.units>42&&mine.filter(k=>k.type===TOWER||k.work&&k.work.type===TOWER).length<h/4)opt.push({v:7+jit(),k:'turn',i:n.i,type:TOWER});
   if(n.type===TOWER&&S.canTurn(n.i,HOUSE)&&q1>7&&n.units>36&&S.crowd(o)<1)opt.push({v:8+jit(),k:'turn',i:n.i,type:HOUSE});if(n.type===FORGE&&S.canTurn(n.i,HOUSE)&&h<3&&n.units>34)opt.push({v:9,k:'turn',i:n.i,type:HOUSE})}
  // keep soldiers moving to the front
  if(foes.length&&mine.length>1)for(const n of mine){const full=makes(n)?n.units>=capOf(n)*w.flowAt:n.units>25&&n.type===FORGE;if(!full||danger[n.i]||free[n.i]<8)continue;const me=calm(n);let b=null,bd=me-.5;for(const k of mine){if(k===n||k.fx.pot)continue;const d=calm(k)+(k.type===TOWER?-1.2:0);if(d<bd&&S.dist(n.i,k.i)<90){bd=d;b=k}}if(b)opt.push({v:w.flow+jit()*.3,k:'send',src:[[n.i,.5]],dst:b.i,help:1})}
  if(!opt.length)return;opt.sort((a,b)=>b.v-a.v);const c=opt[0];if(c.v<(again?w.min2:w.min))return;this.acts++;this.run(S,c)}
 run(S,c){const o=this.o;if(c.k==='up')S.upgrade(o,c.i);else if(c.k==='turn')S.turn(o,c.i,c.type);else{if(!c.help)this.tune(S,c);for(const[a,f,w]of c.src)if(w>.35)this.queue.push({t:S.time+w,a,b:c.dst,f});else S.send(o,a,c.dst,f)}}
 // a power that changes the next order goes right before a big attack
 tune(S,c){if(this.rnd()>this.m.power)return;const o=this.o,a=c.src[0][0];if(!(c.big>12)||S.nodes[a].next)return;for(let s=3;s>=0;s--)if(S.ready(o,s)){const k=S.powerOf(o,s),u=USE[k];if(u[0]===NEXT&&(u[1]===undefined||u[1]===1)&&S.aimOk(o,k,a)&&S.cast(o,s,a)){this.cast++;this.pw=S.time+2.5;return}}}
 // ---------- powers
 magic(S){const o=this.o;for(let s=3;s>=0;s--){if(!S.ready(o,s))continue;const k=S.powerOf(o,s),t=this.aim(S,k,USE[k],s);if(!t)continue;if(t.i>=0&&!S.aimOk(o,k,t.i))continue;if(S.cast(o,s,t.i??-1,t.x??0,t.z??0)){this.cast++;this.pw=S.time+2+this.rnd()*2;if(t.then)t.then();return}}}
 blob(S,r,who){const G=new Map();for(let i=0;i<S.n;i++){if(!who(i))continue;const k=((S.z[i]+12)/1.2|0)*64+((S.x[i]+8)/1.2|0);let g=G.get(k);if(!g)G.set(k,g={x:0,z:0,n:0});g.x+=S.x[i];g.z+=S.z[i];g.n++}let b=null;for(const g of G.values()){const x=g.x/g.n,z=g.z/g.n;let n=0;for(let i=0;i<S.n;i++)if(who(i)&&D2(S.x[i],S.z[i],x,z)<r*r)n++;if(!b||n>b.n)b={x,z,n}}return b}
 aim(S,k,u,slot){const o=this.o,N=S.nodes,inc=this.inc,mine=N.filter(n=>n.own===o&&!n.fx.held&&!n.fx.pot),foes=N.filter(n=>n.own&&!S.friend(n.own,o)&&n.type<CROWN),f=u[0],w=POWERS[k];if(!mine.length||!foes.length)return null;const top=(L,v)=>{let b=null,m=-1e9;for(const n of L){const q=v(n);if(q>m){m=q;b=n}}return b?{n:b,v:m}:null};const calm=n=>Math.min(...foes.map(q=>S.dist(n.i,q.i)));
  const hot=n=>{const x=inc[n.i];if(!x.foe)return 0;let a=0;for(const[q,c]of x.by)a+=c*S.attack(q);return x.eta<2.4?a/S.guard(n):0};
  if(f===SAVE){if(u[1]==='after'){const t=top(mine,n=>(n.dead||[]).filter(q=>q.own===o&&S.time-q.t<5).reduce((a,q)=>a+q.c,0));return t&&t.v>16?{i:t.n.i}:null}
   if(u[1]==='pull'){const t=top(mine,n=>n.units*S.guard(n)*(S.isTower(n)?1.3:1)),b=this.blob(S,4,i=>!S.friend(S.own[i],o)&&S.own[i]);return t&&b&&b.n>30&&D2(b.x,b.z,t.n.x,t.n.z)<18&&t.v>b.n*1.1?{i:t.n.i}:null}
   const t=top(mine.filter(n=>S.aimOk(o,k,n.i)),n=>{const h=hot(n);return h>12+slot*6?Math.min(h,n.units*2)+(h>n.units&&h<n.units*1.6?20:0)+n.lv:-1});return t&&t.v>0?{i:t.n.i}:null}
  if(f===HITS){const b=this.blob(S,u[1],i=>S.own[i]&&!S.friend(S.own[i],o)&&!(S.flag[i]&SAFE)&&!(S.flag[i]&HOME));if(!b||b.n<u[2]*(S.P[o].energy>470?.65:1))return null;if(w.r>2&&k%4>=2){let own=0;for(let i=0;i<S.n;i++)if(S.friend(S.own[i],o)&&D2(S.x[i],S.z[i],b.x,b.z)<u[1]**2)own++;if(own>b.n*.5&&[7,50,74,78].includes(k))return null}if(k===27){const t=N.filter(n=>n.own===o).sort((a,c)=>D2(a.x,a.z,b.x,b.z)-D2(c.x,c.z,b.x,b.z))[0];if(t){const d=Math.hypot(t.x-b.x,t.z-b.z)||1;return{x:b.x+(t.x-b.x)/d*Math.min(d,2.4),z:b.z+(t.z-b.z)/d*Math.min(d,2.4)}}}return b}
  if(f===PUSH){const go=i=>S.own[i]===o&&!(S.flag[i]&(SAFE|HOME))&&N[S.b[i]].own!==o&&S.kind[i]===0,b=this.blob(S,u[1],i=>go(i)&&(!u[3]||D2(S.x[i],S.z[i],N[S.b[i]].x,N[S.b[i]].z)<(u[3]*S.speedOf(o)+1)**2));return b&&b.n>=u[2]*(S.P[o].energy>470?.7:1)?b:null}
  const goal=foes.filter(n=>inc[n.i].mine>6&&inc[n.i].mineEta<3.2);
  if(f===SOFT){const m=u[1];
   if(m==='door'||m==='door2'){const t=top(goal,n=>inc[n.i].mineEta<(m==='door'?.55:1.6)?inc[n.i].mine*S.attack(o)/S.guard(n)*(n.units>4?1:0)+n.units*.2:-1);return t&&t.v>(m==='door'?6:14)?{i:t.n.i}:null}
   if(m==='panic'){const t=top(goal,n=>inc[n.i].mineEta>.9&&inc[n.i].mineEta<3&&foes.filter(q=>q.own===n.own).length>1?n.units:-1);return t&&t.v>18?{i:t.n.i}:null}
   if(m==='big'){const t=top(goal.length?goal:slot<3?foes.filter(n=>S.aimOk(o,k,n.i)):[],n=>n.units+n.lv*4);return t&&t.v>(slot>2?34:26)&&S.aimOk(o,k,t.n.i)?{i:t.n.i}:null}
   if(m==='weak'){const t=top(foes,n=>(k===71?40:18)*S.attack(o)/S.guard(n)-this.count(S,n)-(inc[n.i].mine?0:4)+n.lv*2);return t&&t.v>0?{i:t.n.i}:null}
   if(m==='high'){const t=top(foes.filter(n=>S.aimOk(o,k,n.i)),n=>n.lv*4+(n.work?9:0)+(goal.includes(n)?6:0));return t&&t.v>=14?{i:t.n.i}:null}
   if(m==='full'){const t=top(foes,n=>(n.type===FORGE&&(goal.length||mine.some(q=>hot(q)>10))?20:0)+(n.type===HOUSE?n.lv*3:n.type===TOWER?n.lv*2:0)+(goal.includes(n)?6:0));return t&&t.v>=12&&S.P[o].energy>200?{i:t.n.i}:null}
   if(m==='birth'){const t=top(N.filter(n=>!S.friend(n.own,o)&&makes(n)&&n.type===HOUSE&&S.aimOk(o,k,n.i)&&n.own),n=>n.lv);return t&&t.v>=3?{i:t.n.i}:null}
   if(m==='threat'){const t=top(foes,n=>n.units>30&&calm2(S,n,mine)<4.6?n.units:-1);return t&&t.v>30?{i:t.n.i}:null}
   if(m==='star'){const t=top(foes,n=>heart(S.P[n.own].morale));return t&&t.v>=1.5?{i:t.n.i}:null}
   if(m==='spin'){const t=top(goal.length?goal:foes,n=>n.units);return t&&t.v>30?{x:t.n.x,z:t.n.z}:null}
   if(m==='puppet'){const t=top(foes,n=>n.units);if(!t||t.v<26)return null;const to=foes.filter(q=>q.own!==t.n.own).sort((a,b)=>S.dist(t.n.i,a.i)-S.dist(t.n.i,b.i))[0]||N.filter(q=>!q.own&&!q.fx.pot).sort((a,b)=>S.dist(t.n.i,a.i)-S.dist(t.n.i,b.i))[0]||mine.filter(q=>q.units*S.guard(q)>t.v*1.2)[0];return to?{i:t.n.i,then:()=>{S.send(o,t.n.i,to.i,1);const a=mine.filter(q=>S.free(q.i)>10).sort((a,b)=>S.dist(a.i,t.n.i)-S.dist(b.i,t.n.i)).slice(0,2);for(const q of a)S.send(o,q.i,t.n.i,.75)}}:null}}
  if(f===BOON){if(u[1]==='birth'){const t=top(mine.filter(n=>n.type===HOUSE&&!n.work),n=>n.lv>=3&&n.units<capOf(n)*.55?n.lv+S.crowd(o):-1);return t&&t.v>0?{i:t.n.i}:null}
   if(u[1]==='build'){const t=top(mine.filter(n=>n.type<=TOWER),n=>n.work?n.work.T:n.type===HOUSE&&n.lv<4?upCost(n):-1);return t&&t.v>=10?{i:t.n.i,then:()=>{if(t.n.fx.free)S.upgrade(o,t.n.i)}}:null}
   const t=top(mine.filter(n=>n.type!==FORGE||mine.length<3),n=>-calm(n)+(hot(n)?8:0));return t?{i:t.n.i}:null}
  if(f===NEXT){if(u[1]==='tele'){const need=top(mine,n=>hot(n)-n.units),from=need&&top(mine.filter(q=>q!==need.n),q=>S.free(q.i));return need&&need.v>2&&from&&from.v>16?{i:from.n.i,then:()=>S.send(o,from.n.i,need.n.i,1)}:null}
   if(u[1]==='wall'){const b=this.blob(S,2.5,i=>S.own[i]&&!S.friend(S.own[i],o));if(!b||b.n<24)return null;const L=mine.slice().sort((a,c)=>D2(a.x,a.z,b.x,b.z)-D2(c.x,c.z,b.x,b.z));return L.length>1?{i:L[0].i,then:()=>S.send(o,L[0].i,L[1].i,1)}:null}
   if(u[1]==='pool'){const t=top(mine,n=>hot(n)-n.units*.7),m2=t&&top(mine.filter(q=>q!==t.n&&S.path(t.n.i,q.i)),q=>q.units);return t&&t.v>0&&m2?{i:t.n.i,then:()=>S.send(o,t.n.i,m2.n.i,1)}:null}return null}
  // now
  const me=S.P[o],h=heart(me.morale),others=S.P.filter(p=>p.o&&!p.out&&!S.friend(p.o,o)),him=Math.max(0,...others.map(p=>heart(p.morale)));let out=0;for(let i=0;i<S.n;i++)if(S.own[i]===o&&N[S.b[i]].own&&N[S.b[i]].own!==o)out++;
  if(k===2)return h<4&&(out>14||S.P[o].energy>430)?{}:null;if(k===3){const E=N.filter(n=>n.own&&!S.friend(n.own,o)),c=45/E.length*S.attack(o);const t=E.filter(n=>c/S.guard(n)>this.count(S,n)).length;return t>=2||t>=1&&E.length<=3?{}:null}
  if(k===5)return him-h>1.4?{}:null;if(k===14){const t=top(mine,hot);return t&&t.v>12&&t.v>t.n.units?{i:t.n.i}:null}if(k===15)return out>30||mine.some(n=>hot(n)>30)?{}:null;if(k===19)return mine.filter(n=>hot(n)>12).length>=1&&mine.reduce((a,n)=>a+hot(n),0)>32?{}:null;
  if(k===32)return null;if(k===40)return null;if(k===45){const b=mine.some(n=>hot(n)>28)&&others.some(p=>p.energy>280);return b?{}:null}if(k===53)return out>34?{}:null;if(k===66)return others.some(p=>p.energy<350)?{}:null;if(k===85)return S.lastPower&&!S.friend(S.lastPower.o,o)&&S.lastPower.k%4>=2?{}:null;if(k===86)return out>30?{}:null;return null}
}
const calm2=(S,n,mine)=>Math.min(...mine.map(q=>S.dist(n.i,q.i)));
