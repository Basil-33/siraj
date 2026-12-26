// Twenty four commanders, four powers each, in four fixed slots: 100, 200, 300 and 400 energy.
import{Sim,R,HOUSE,TOWER,FORGE,CROWN,HILL,MAN,HEN,STONE,SAND,BONE,GHOST,SLUG,MINE,SEED,HOME,SAFE,RAM,JUMP,AURA,starOf,heart,upCost,makes}from'./sim.js';
const KID=32,LIFT=64,SLOWED=128,P=Sim.prototype,D2=(x,z,a,b)=>(x-a)**2+(z-b)**2;
const points=h=>{h=Math.max(0,Math.min(5,h));const s=Math.min(4,h|0);return R.star[s]+(R.star[s+1]-R.star[s])*(h-s)};
// ---------- what a building carries for a while
P.clearFx=function(n){const k=n.fx.pot;n.fx=k?{pot:k}:{}};
P.fxStep=function(n,dt){const f=n.fx,fl=n.own&&this.P[n.own].flow;if(fl&&fl.plus&&fl.i===n.i)n.units+=dt;if(n.next&&(n.next.t-=dt)<=0)n.next=null;for(const k in f){const e=f[k];
  if(k==='iron'){e.d-=dt;if(e.d<=0){n.units=Math.max(0,n.units-6*dt);if(n.units<=.01)e.t=0}}
  else if(k==='moth'){e.r=Math.min(1.7,e.r+dt*.35);for(let i=this.n-1;i>=0&&e.left>0;i--)if(!this.friend(this.own[i],n.own)&&!(this.flag[i]&SAFE)&&D2(this.x[i],this.z[i],n.x,n.z)<e.r*e.r){e.left--;this.kill(i,0,'power')}if(e.left<=0||n.units<1)e.t=0}
  else if(k==='plague')n.units=Math.max(0,n.units-(e.r||4)*dt);
  else if(k==='seal')n.units=Math.max(0,n.units-e.per*dt);
  else if(k==='charm'){for(let i=0;i<this.n&&e.left>0;i++)if(!(this.flag[i]&(HOME|SAFE))&&this.b[i]===n.i&&!this.friend(this.own[i],n.own)&&D2(this.x[i],this.z[i],n.x,n.z)<1.1){this.flag[i]|=HOME;this.spd[i]*=1.5;e.left--}if(e.left<=0)e.t=0}
  else if(k==='worm'){const u=Math.min(n.units,10*dt);n.units-=u;e.ate+=u;for(let i=this.n-1;i>=0;i--)if(this.own[i]!==e.by&&!(this.flag[i]&SAFE)&&D2(this.x[i],this.z[i],n.x,n.z)<5){if(D2(this.x[i],this.z[i],n.x,n.z)<.2){e.ate++;this.kill(i,0,'power')}else{this.mode[i]=1;this.b[i]=n.i;this.flag[i]&=~HOME}}}
  else if(k==='defect'){while(e.acc>=1){e.acc--;const t=this.nearest(n.x,n.z,q=>q.own===e.by);if(!t){e.t=0;break}this.spawn({x:n.x,z:n.z,own:e.by,a:n.i,b:t.i,lane:(this.rnd()-.5)*.8,mode:this.path(n.i,t.i)?0:1,spd:e.sp||1})}}
  e.t-=dt;if(e.t<=0){delete f[k];this.fxEnd(n,k,e)}}};
P.fxEnd=function(n,k,e){if(k==='low'){if(n.own===e.own&&n.type===e.type)n.lv=Math.max(n.lv,e.was)}
 else if(k==='haunt')n.units=Math.max(0,n.units-Math.min(e.n,n.units));
 else if(k==='held'){if(n.own===e.by){const q=e.from;n.own=this.P[q].out?0:q;n.next=null;this.ev('take',{i:n.i,own:n.own,from:e.by,lv:n.lv,back:1})}}
 else if(k==='sum'){const L=this.nodes.filter(q=>q!==n&&!this.friend(q.own,e.by)&&!q.fx.pot).sort((a,b)=>D2(a.x,a.z,n.x,n.z)-D2(b.x,b.z,n.x,n.z)).slice(0,5);for(const q of L){q.units=Math.max(0,q.units-e.dmg);q.heat=1;this.ev('zap',{x:n.x,z:n.z,i:q.i,own:e.by})}}
 else if(k==='worm'){const c=Math.min(120,e.ate|0);for(let j=0;j<c;j++){const a=j/c*6.283;this.spawn({x:n.x+Math.sin(a)*1.3,z:n.z+Math.cos(a)*1.3,own:e.by,a:n.i,b:n.i,mode:1,kind:SAND,ice:.3+(j%8)*.08})}}
 this.ev('fxend',{i:n.i,k})};
P.nearest=function(x,z,f){let b=null,d=1e9;for(const n of this.nodes)if(f(n)){const q=D2(x,z,n.x,n.z);if(q<d){d=q;b=n}}return b};
P.around=function(x,z,r,f){const o=[];for(let i=0;i<this.n;i++)if(D2(this.x[i],this.z[i],x,z)<r*r&&(!f||f(i)))o.push(i);return o};
const foeOf=(S,o)=>i=>!S.friend(S.own[i],o)&&!(S.flag[i]&SAFE),mineOf=(S,o)=>i=>S.friend(S.own[i],o)&&!(S.flag[i]&SAFE),any=S=>i=>!(S.flag[i]&SAFE);
const near=(S,L,x,z,m)=>L.sort((a,b)=>D2(S.x[a],S.z[a],x,z)-D2(S.x[b],S.z[b],x,z)).slice(0,m);
const killAll=(S,L)=>{for(const i of L.sort((a,b)=>b-a))S.kill(i,0,'power')};
// ---------- the next order of a building can be special
P.nextOrder=function(o,A,B,nx,st){const k=nx.k,done=()=>{A.next=null};
 if(k==='giants'){st.big=5;done()}
 else if(k==='ranks'){if(this.leg(o,'2a'))st.att=-1;st.left=Math.min(200,st.left);st.gap=.2;st.spd*=1.5;st.tight=.8;done()}
 else if(k==='short'){const w=this.leg(o,'8w');st.left=Math.min(w?70:35,st.left);if(w)st.spd*=1.25;st.flag|=JUMP;st.gap=.3;done()}
 else if(k==='bees'){if(A.type!==HOUSE)return;{const w=this.leg(o,'12r');st.left=Math.min(w?175:100,st.left);st.mode=1;st.spd*=1.7*(w?1.75:1)}st.kind=MAN;st.gap=.25;done()}
 else if(k==='puppet'){st.left=Math.max(1,Math.floor(A.units*.8));st.own=this.leg(o,'6v')?o:A.own;st.puppet=1;st.gap=.25;done()}
 else if(k==='tele'){if(!this.friend(A.own,B.own))return;const c=Math.floor(A.units*.75);A.units-=c;this.fields.push({k:'tele',own:A.own,i:B.i,from:A.i,left:c,c,t:4,T:4,x:B.x,z:B.z,r:1});done();return false}
 else if(k==='merge'){if(B.own!==A.own)return;A.fx.pool={t:12,mate:B.i};B.fx.pool={t:12,mate:A.i};this.ev('zap',{x:A.x,z:A.z,i:B.i,own:o});done();return false}
 else if(k==='barrier'){this.fields.push({k:'line',own:o,x:A.x,z:A.z,x1:B.x,z1:B.z,t:10,T:10,left:120,r:0});done();return false}
 else if(k==='wind'){this.fields.push({k:'gust',strong:this.leg(o,'15a'),own:o,x:A.x,z:A.z,x1:B.x,z1:B.z,t:8,T:8,r:1});done()}
 else if(k==='cold'){const l=Math.hypot(B.x-A.x,B.z-A.z)||1;this.fields.push({k:'cold',deep:this.leg(o,'16w'),own:o,x:A.x,z:A.z,dx:(B.x-A.x)/l,dz:(B.z-A.z)/l,t:2.6,T:2.6,r:1.1});done()}};
const sendOld=P.send;P.send=function(o,a,b,f){const st=sendOld.call(this,o,a,b,f);if(st&&st.left){const A=this.nodes[a];if(A.fx.arms)st.att*=A.fx.arms.k||1.5;if(A.fx.weak){st.att*=.7;st.spd*=.7}if(A.fx.gun){st.mode=1;st.flag|=SAFE;st.att*=1.4;st.spd*=2;st.gap=.3}if(A.fx.plague)st.flag|=KID}return st};
// builder: the next work on this building is free and done at once
const cu=P.canUp;P.canUp=function(i){const n=this.nodes[i];return n.fx.free?upCost(n)>0:cu.call(this,i)};const ct=P.canTurn;P.canTurn=function(i,t){const n=this.nodes[i];return n.fx.free?n.type<CROWN&&n.type!==t:ct.call(this,i,t)};
const up0=P.upgrade;P.upgrade=function(o,i){const n=this.nodes[i];if(n.own===o&&n.fx.free&&upCost(n)>0){n.work={k:'up',lv:n.lv+1,type:n.type,t:9,T:9};delete n.fx.free;this.finish(n);this.second(o,n);return true}return up0.call(this,o,i)};const tu0=P.turn;P.turn=function(o,i,t){const n=this.nodes[i];if(n.own===o&&n.fx.free&&this.canTurn(i,t)){n.work={k:'turn',lv:1,type:t,t:9,T:9};delete n.fx.free;this.finish(n);this.second(o,n);return true}return tu0.call(this,o,i,t)};
P.leg=function(o,id){const g=this.P[o]&&this.P[o].leg;return!!g&&g.has(id)};
P.second=function(o,n){if(!this.leg(o,'3r')||this.rnd()>.5)return;const q=this.nearest(n.x,n.z,e=>e!==n&&e.own===o&&upCost(e)>0&&!e.work&&!e.fx.held);if(q){q.work={k:'up',lv:q.lv+1,type:q.type,t:9,T:9};this.finish(q)}};
const row0=P.row;P.row=function(s,k){const a=this.n;row0.call(this,s,k);for(let i=a;i<this.n&&s.big>0;i++){s.big--;this.att[i]*=10;this.spd[i]*=.85}};
// ---------- at the door
P.onEnter=function(n,g){if(n.fx.pot)return false;if(n.fx.pool&&!this.friend(g.o,n.own)){const m=this.nodes[n.fx.pool.mate];if(m&&m.own===n.own&&m.fx.pool){const hit=g.pow*this.attack(g.o)/this.guard(n);if(hit>n.units){const need=Math.min(m.units,hit-n.units+.01);m.units-=need;n.units+=need}}}
 if(n.fx.haunt&&!this.friend(g.o,n.own))n.fx.haunt.n=Math.max(0,n.fx.haunt.n-g.pow*this.attack(g.o)/this.guard(n))};
P.veer=function(n,hit,g){const e=n.fx.veer,T=this.nodes[e.to];if(!T||T.own===n.own)return false;T.units=Math.max(0,T.units-hit);T.heat=1;this.fell(g.o,n.own,g.n,n);this.ev('zap',{x:n.x,z:n.z,i:T.i,own:n.own});return true};
P.revive=function(n){const e=n.fx.life;if(!e||n.lv<2||n.type>TOWER)return false;delete n.fx.life;n.lv--;n.units=20;this.ev('fxend',{i:n.i,k:'life'});return true};
P.onFell=function(n,o,k){for(const q of this.nodes)if(q.fx.reap&&D2(q.x,q.z,n.x,n.z)<9)q.units+=k};
P.onDeath=function(i,by,why){const x=this.x[i],z=this.z[i];for(const q of this.nodes)if(q.fx.reap&&D2(q.x,q.z,x,z)<9)q.units++;if(this.kind[i]===SLUG&&!(this.flag[i]&KID)&&why!=='end'){const c=this.rnd()<.35?2:this.rnd()<.8?1:0;for(let k=0;k<c;k++)this.spawn({x,z,own:this.own[i],a:this.a[i],b:this.b[i],mode:this.mode[i],s:Math.max(0,this.s[i]-.15*k),lane:this.lane[i]+(k?.12:-.06),kind:SLUG,flag:this.flag[i]|KID,spd:this.spd[i],att:this.att[i]})}};
P.fieldForge=function(n,o){for(const f of this.fields)if(f.k==='totem'&&this.friend(f.own,o)&&D2(f.x,f.z,n.x,n.z)<f.r*f.r){const c=Math.min(4,this.forge[o]);return R.fAtt[Math.min(4,c+(f.lv||1))]/R.fAtt[c]}return 1};
P.hidden=function(x,z,own){for(const f of this.fields)if(f.k==='fog'&&!this.friend(f.own,own)&&D2(x,z,f.x,f.z)<f.r*f.r)return true;return false};
// ---------- things that stay on the ground
P.fieldSpeed=function(){let m=null;const need=()=>{if(!m){m=this._fm||(this._fm=new Float32Array(4096));m.fill(1,0,this.n)}return m};
 for(const f of this.fields){const k=f.k,r=f.r*f.r;if(k==='vortex'||k==='fog'||k==='rain'||k==='sand'){need();for(let i=0;i<this.n;i++)if(!(this.flag[i]&SAFE)&&D2(this.x[i],this.z[i],f.x,f.z)<r){if(k==='vortex'){if(!f.ours||this.friend(this.own[i],f.own))m[i]*=1.5}else if(!this.friend(this.own[i],f.own))m[i]*=k==='fog'?.7:k==='rain'?.5:.12;else if(f.sp)m[i]*=f.sp}}
  else if((k==='shield'||k==='turn'||k==='tornado')&&f.sp){need();for(let i=0;i<this.n;i++)if(this.friend(this.own[i],f.own)&&D2(this.x[i],this.z[i],f.x,f.z)<r)m[i]*=f.sp}
  else if(k==='gust'){need();const dx=f.x1-f.x,dz=f.z1-f.z,l=dx*dx+dz*dz||1;for(let i=0;i<this.n;i++){const t=Math.max(0,Math.min(1,((this.x[i]-f.x)*dx+(this.z[i]-f.z)*dz)/l));if(D2(this.x[i],this.z[i],f.x+dx*t,f.z+dz*t)<1.1)m[i]*=this.friend(this.own[i],f.own)?f.strong?1.9:1.6:f.strong?.33:.5}}
  else if(k==='slime'){need();for(let i=0;i<this.n;i++)if(this.own[i]&&!this.friend(this.own[i],f.own)){const c=((this.z[i]+11)*2|0)*28+((this.x[i]+7)*2|0);if(f.g[c]>this.time)m[i]*=.5}}}
 for(const n of this.nodes)if(n.fx.quick){need();for(let i=0;i<this.n;i++)if(D2(this.x[i],this.z[i],n.x,n.z)<3.6){if(!this.friend(this.own[i],n.fx.quick.by))m[i]*=.45;else if(n.fx.quick.sp)m[i]*=n.fx.quick.sp}}return m};
const RING={fire:(S,i)=>S.kill(i,0,'power'),frost:(S,i)=>{S.ice[i]=12},drag:(S,i)=>{if(!(S.flag[i]&SLOWED)){S.flag[i]|=SLOWED;S.spd[i]/=3}},home:(S,i,f)=>{const k=S.a[i]*8+S.own[i];f.back.set(k,(f.back.get(k)||0)+1);S.ev('die',{x:S.x[i],z:S.z[i],own:S.own[i],why:'home'});S.drop(i)}};
P.fieldStep=function(dt){for(let q=this.fields.length-1;q>=0;q--){const f=this.fields[q],k=f.k;f.t-=dt;
  if(k==='ring'){const R1=f.r*Math.min(1,(f.T-f.t)/f.grow),R0=f.last||0;if(R1>R0){for(let i=this.n-1;i>=0;i--){if(this.flag[i]&SAFE||f.safe&&this.friend(this.own[i],f.own))continue;const d=Math.sqrt(D2(this.x[i],this.z[i],f.x,f.z));if(d<=R1&&d>=R0-.12&&!(f.seen&&f.seen.has(this.sd[i]))){if(f.max!==undefined&&--f.max<0)break;if(f.w!=='fire'&&f.w!=='home')(f.seen||(f.seen=new Set())).add(this.sd[i]);RING[f.w](this,i,f)}}f.last=R1}}
  else if(k==='shield'){for(let i=this.n-1;i>=0&&f.left>0;i--)if(this.own[i]&&!this.friend(this.own[i],f.own)&&!(this.flag[i]&SAFE)){const a=D2(this.x[i],this.z[i],f.x,f.z)<f.r*f.r,b=D2(this.px[i],this.pz[i],f.x,f.z)<f.r*f.r;if(a!==b){f.left--;this.kill(i,0,'power')}}if(f.left<=0)f.t=0}
  else if(k==='line'){const ex=f.x1-f.x,ez=f.z1-f.z;for(let i=this.n-1;i>=0&&f.left>0;i--)if(this.own[i]&&!this.friend(this.own[i],f.own)&&!(this.flag[i]&SAFE)){const s=(x,z)=>(x-f.x)*ez-(z-f.z)*ex,t=((this.x[i]-f.x)*ex+(this.z[i]-f.z)*ez)/(ex*ex+ez*ez||1);if(t>.06&&t<.94&&s(this.x[i],this.z[i])*s(this.px[i],this.pz[i])<0){f.left--;this.kill(i,0,'power')}}if(f.left<=0)f.t=0}
  else if(k==='turn'){for(let i=0;i<this.n;i++)if(!this.friend(this.own[i],f.own)&&!(this.flag[i]&(HOME|SAFE))&&D2(this.x[i],this.z[i],f.x,f.z)<f.r*f.r)this.flag[i]|=HOME}
  else if(k==='gift'){const n=this.nodes[f.i];f.acc=(f.acc||0)+f.c/f.T*dt;if(n.own!==f.own)f.t=0;else{n.units+=Math.min(f.left,f.c/f.T*dt);f.left-=f.c/f.T*dt}}
  else if(k==='tele'){if(f.t<2){const n=this.nodes[f.i],c=Math.min(f.left,f.c/2*dt);f.left-=c;if(this.friend(n.own,f.own))n.units+=c;else f.t=0}}
  else if(k==='back'){if(f.t<=0)for(const[key,c]of f.back){const n=this.nodes[key>>3],o=key&7;if(n.own===o)n.units+=c}}
  else if(k==='ufo'){if(f.amp)for(const n of this.nodes)if(n.own&&this.friend(n.own,f.own)&&D2(n.x,n.z,f.x,f.z)<(f.r+.6)**2)n.fx.amp={t:.2,k:f.amp};f.c=(f.c||0)-dt;if(f.c<=0){f.c=.26;const L=this.around(f.x,f.z,f.r,i=>foeOf(this,f.own)(i)&&this.own[i]);if(L.length){const i=L[this.rnd()*L.length|0];this.ev('beam',{x:this.x[i],z:this.z[i],x0:f.x,z0:f.z,own:f.own});this.kill(i,0,'power')}}}
  else if(k==='aura'){const B=new Map();for(let i=0;i<this.n;i++)if(this.flag[i]&AURA){const c=((this.z[i]+12)*2|0)*64+((this.x[i]+8)*2|0);B.set(c,i)}if(B.size)for(let i=this.n-1;i>=0;i--)if(this.own[i]&&!this.friend(this.own[i],f.own)&&!(this.flag[i]&SAFE)){const c=((this.z[i]+12)*2|0)*64+((this.x[i]+8)*2|0);if(B.has(c))this.kill(i,0,'power')}if(f.t<=0)for(let i=0;i<this.n;i++)if(this.own[i]===f.own)this.flag[i]&=~AURA}
  else if(k==='lift'){if(f.t<=0)for(let i=this.n-1;i>=0;i--)if(this.flag[i]&LIFT){this.flag[i]&=~LIFT;if(this.rnd()<.65)this.kill(i,0,'power')}}
  else if(k==='seeds'){for(let i=0;i<this.n;i++)if(this.kind[i]===SEED&&this.own[i]===f.own){let wake=f.t<=0;for(let j=0;j<this.n&&!wake;j++)if(this.own[j]===f.own&&this.kind[j]!==SEED&&D2(this.x[i],this.z[i],this.x[j],this.z[j])<.5)wake=true;if(wake){this.kind[i]=MAN;this.veil[i]=0}}}
  else if(k==='tornado'){const a=(f.T-f.t)*1.5;f.px=f.x+Math.sin(a)*.95;f.pz=f.z+Math.cos(a)*.95;for(let i=this.n-1;i>=0;i--)if(!(this.flag[i]&SAFE)&&!(f.sp&&this.friend(this.own[i],f.own))&&D2(this.x[i],this.z[i],f.px,f.pz)<.42)this.kill(i,0,'power');for(const n of this.nodes)if(D2(n.x,n.z,f.px,f.pz)<.95){n.units=Math.max(0,n.units-9*dt);n.heat=1}}
  else if(k==='magnet'){const n=this.nodes[f.i];if(f.pw)for(const q of this.nodes)if(q.own&&D2(q.x,q.z,n.x,n.z)<f.r*f.r)q.fx[this.friend(q.own,f.own)?'amp':'sap']={t:.2,k:this.friend(q.own,f.own)?1.5:.5};for(let i=0;i<this.n;i++)if(!(this.flag[i]&SAFE)&&this.kind[i]!==MINE&&D2(this.x[i],this.z[i],n.x,n.z)<f.r*f.r&&!(this.mode[i]===1&&this.b[i]===n.i&&!(this.flag[i]&HOME))){this.mode[i]=1;this.b[i]=n.i;this.flag[i]&=~HOME}}
  else if(k==='totem'){for(const n of this.nodes)if(n.own&&this.friend(n.own,f.own)&&D2(n.x,n.z,f.x,f.z)<f.r*f.r)n.fx.totem={t:.2,n:f.lv||1}}
  else if(k==='lava'){for(let i=this.n-1;i>=0;i--)if(!(this.flag[i]&SAFE)&&!this.friend(this.own[i],f.own)&&D2(this.x[i],this.z[i],f.x,f.z)<f.r*f.r&&this.rnd()<9*dt)this.kill(i,0,'power')}
  else if(k==='sand'){for(let i=0;i<this.n;i++)if(this.own[i]&&!this.friend(this.own[i],f.own)&&!(this.flag[i]&SAFE)&&D2(this.x[i],this.z[i],f.x,f.z)<f.r*f.r&&this.rnd()<.09*dt*1){this.own[i]=0;this.kind[i]=SAND}}
  else if(k==='cold'){f.x+=f.dx*3.4*dt;f.z+=f.dz*3.4*dt;for(let i=0;i<this.n;i++)if(!(this.flag[i]&SAFE)&&!this.friend(this.own[i],f.own)&&D2(this.x[i],this.z[i],f.x,f.z)<f.r*f.r&&this.ice[i]<=0){this.ice[i]=f.deep?12:6;if(f.deep&&this.rnd()<.4)this.att[i]*=.6}}
  else if(k==='hail'){for(let i=this.n-1;i>=0;i--)if(!(this.flag[i]&SAFE)&&D2(this.x[i],this.z[i],f.x,f.z)<f.r*f.r&&!(f.more&&this.friend(this.own[i],f.own))&&this.rnd()<3*(f.more||1)*dt)this.kill(i,0,'power');for(const n of this.nodes)if(D2(n.x,n.z,f.x,f.z)<f.r*f.r&&!this.friend(n.own,f.own)){n.units=Math.max(0,n.units-f.cut.get(n.i)*(f.more||1)*dt);n.heat=1}}
  else if(k==='mines'){for(let m=this.n-1;m>=0;m--)if(this.kind[m]===MINE&&this.sw[m]===f.id){if(f.t<=0){this.kill(m,0,'end');continue}for(let i=this.n-1;i>=0;i--)if(this.kind[i]!==MINE&&this.own[i]&&!this.friend(this.own[i],f.own)&&!(this.flag[i]&SAFE)&&D2(this.x[i],this.z[i],this.x[m],this.z[m])<.12){const mx=this.x[m],mz=this.z[m];this.kill(i,0,'power');if(f.area){const L=near(this,this.around(mx,mz,.8,q=>this.kind[q]!==MINE&&this.own[q]&&!this.friend(this.own[q],f.own)&&!(this.flag[q]&SAFE)),mx,mz,2);killAll(this,L)}if(m>=this.n)break}}}
  else if(k==='slime'){let live=false;for(let i=0;i<this.n;i++)if(this.kind[i]===SLUG&&this.own[i]===f.own){live=true;const c=((this.z[i]+11)*2|0)*28+((this.x[i]+7)*2|0);f.g[c]=this.time+4}if(live)f.t=4}
  else if(k==='wait'){if(f.t<=0)f.f()}
  if(f.t<=0){if(k==='ring'&&f.w==='home'&&f.back.size)this.fields.push({k:'back',own:f.own,x:f.x,z:f.z,r:f.r,t:.9,T:.9,back:f.back});this.fields.splice(this.fields.indexOf(f),1)}}};
// ---------- the powers. a: what you point at. mine, foe (enemy), out (enemy or neutral), all, spot, now
const fx=(k,e)=>(S,o,n)=>{n.fx[k]={...e,by:o}},next=(k,t=30)=>(S,o,n)=>{n.next={k,t,own:o}},field=(k,T,e={})=>(S,o,n,x,z)=>{S.fields.push({k,own:o,x,z,t:T,T,r:0,...e})};
const ring=(w,T,e)=>(S,o,n,x,z)=>S.fields.push({k:'ring',w,own:o,x,z,t:T,T,grow:T,back:new Map(),...e});
const go=(S,o,L,kind,att,spd)=>{for(const i of L){const t=S.nearest(S.x[i],S.z[i],n=>!S.friend(n.own,S.own[i])&&!n.fx.pot);if(!t)continue;S.kind[i]=kind;S.flag[i]=(S.flag[i]|RAM|(kind===SEED?SAFE:0))&~HOME;S.att[i]*=att;S.spd[i]*=spd;S.mode[i]=1;S.b[i]=t.i;if(kind===STONE)continue}};
export const POWERS=[
 // 0 light keepers: Siraj
 {a:'mine',f:fx('wall',{t:10,k:1.35})},
 {a:'spot',r:2.5,f:(S,o,n,x,z)=>{for(const i of S.around(x,z,2.5,any(S)))S.spd[i]*=1.65}},
 {a:'now',f:(S,o)=>{const p=S.P[o];p.morale=points(heart(p.morale)+1);p.lock=10;p.calm=0;S.ev('star',{own:o,up:true,n:starOf(p.morale)})}},
 {a:'now',f:(S,o)=>{S.fields.push({k:'wait',own:o,x:0,z:0,r:0,t:2.2,T:2.2,f:()=>{const L=S.nodes.filter(n=>n.own&&!S.friend(n.own,o)&&!n.fx.pot);for(const n of L){const c=45/L.length;S.ev('raid',{i:n.i,own:o});const A=S.attack(o),d=S.guard(n),hit=c*A/d;if(n.fx.iron)continue;n.heat=1;if(hit>n.units)S.take(n,o,hit-n.units);else n.units-=hit}}})}},
 // 1
 {a:'foe',f:fx('lock',{t:12})},
 {a:'now',f:(S,o)=>{const L=S.P.filter(p=>p.o&&!p.out),m=L.reduce((a,p)=>a+p.morale,0)/L.length;for(const p of L){const b=starOf(p.morale);p.morale=m;p.calm=0;const e=starOf(m);if(b!==e)S.ev('star',{own:p.o,up:e>b,n:e})}}},
 {a:'spot',r:2,f:(S,o,n,x,z)=>{for(const i of S.around(x,z,2,any(S))){S.att[i]*=1.75;S.spd[i]*=1.3}}},
 {a:'spot',r:2.2,f:ring('fire',1,{r:2.2,max:1000})},
 // 2
 {a:'mine',ok:n=>n.type===HOUSE||n.type===FORGE,f:(S,o,n)=>{n.fx.tower={t:8.5,lv:n.type===HOUSE?Math.min(4,n.lv):1}}},
 {a:'mine',ok:(n,S)=>S.isTower(n),f:fx('shell',{t:7,r:.55})},
 {a:'mine',f:next('ranks')},
 {a:'out',f:(S,o,n)=>{n.units*=.05;n.heat=1;S.ev('boom',{x:n.x,z:n.z,r:2.5,own:o});killAll(S,S.around(n.x,n.z,2.5,any(S)))}},
 // 3
 {a:'mine',ok:n=>n.type<CROWN,f:(S,o,n)=>{if(n.work){n.work.t=n.work.T;S.finish(n)}else n.fx.free={t:7}}},
 {a:'mine',f:(S,o,n)=>{S.P[o].flow={t:12,i:n.i};S.fields.push({k:'wait',own:o,x:n.x,z:n.z,r:0,t:12,T:12,f:()=>{S.P[o].flow=null}})}},
 {a:'all',ok:n=>n.own,f:(S,o,n)=>{const L=S.nodes.filter(q=>q.own===n.own&&!q.fx.pot),m=L.reduce((a,q)=>a+q.units,0)/L.length;for(const q of L)q.units=m}},
 {a:'now',f:(S,o)=>{const p=S.P[o];p.gold={t:5,was:p.gold?p.gold.was:p.morale};p.morale=R.star[5];S.ev('star',{own:o,up:true,n:5})}},
 // 4
 {a:'mine',f:fx('arms',{t:10})},
 {a:'foe',f:fx('weak',{t:10})},
 {a:'mine',ok:n=>n.type<CROWN,f:fx('gun',{t:8})},
 {a:'now',f:(S,o)=>{for(const n of S.nodes)if(n.own===o&&n.type<CROWN)n.fx.tower={t:8,lv:4}}},
 // 5
 {a:'out',f:(S,o,n)=>{const t=S.nearest(n.x,n.z,q=>q.own===o),c=Math.floor(n.units*.25);if(t&&c>0)S.streams.push({id:S.sid++,own:o,a:n.i,b:t.i,left:c,t:0,gap:.3,spd:1,att:1,mode:S.path(n.i,t.i)?0:1,kind:MAN,flag:0,n:0,born:S.time,count:c,puppet:1})}},
 {a:'mine',ok:n=>n.type<=TOWER&&n.lv>1,f:fx('life',{t:12})},
 {a:'spot',r:2,f:(S,o,n,x,z)=>{for(const i of S.around(x,z,2,i=>S.own[i]===o&&!(S.flag[i]&SAFE)))S.kind[i]=SLUG;S.fields.push({k:'slime',own:o,x,z,r:0,t:4,T:4,g:new Float32Array(28*46)})}},
 {a:'mine',f:fx('moth',{t:12,r:.5,left:80})},
 // 6 night moths
 {a:'foe',f:fx('spy',{t:7,k:.75})},
 {a:'spot',r:2.6,f:field('fog',15,{r:2.6})},
 {a:'out',f:next('puppet',5)},
 {a:'spot',r:1.7,f:field('shield',10,{r:1.7,left:150})},
 // 7
 {a:'mine',f:next('tele')},
 {a:'spot',r:2.4,f:(S,o,n,x,z)=>{for(const i of S.around(x,z,2.4,mineOf(S,o)))S.veil[i]=15}},
 {a:'spot',r:2.2,f:field('turn',4,{r:2.2})},
 {a:'mine',f:(S,o,n)=>S.fields.push({k:'gift',own:o,i:n.i,x:n.x,z:n.z,r:.8,t:7,T:7,c:100,left:100})},
 // 8
 {a:'spot',r:5,f:field('scan',9,{r:5})},
 {a:'spot',r:3.2,f:(S,o,n,x,z)=>{for(const i of S.around(x,z,3.2,foeOf(S,o)))if(S.mode[i]===0)S.s[i]=S.flag[i]&HOME?Math.min(S.path(S.a[i],S.b[i]).len-.5,S.s[i]+3.15):Math.max(.05,S.s[i]-S.speedOf(S.own[i])*S.spd[i]*3.5)}},
 {a:'mine',f:next('short')},
 {a:'spot',r:2.4,f:(S,o,n,x,z)=>{const L=near(S,S.around(x,z,30,any(S)),x,z,1);if(!L.length)return;const c=S.own[L[0]];const M=near(S,S.around(x,z,30,i=>S.own[i]===c&&!(S.flag[i]&SAFE)),x,z,100);S.ev('bolt',{x,z,own:o,pts:M.slice(0,24).map(i=>[S.x[i],S.z[i]])});killAll(S,M)}},
 // 9
 {a:'spot',r:1.9,f:field('ufo',8,{r:1.9})},
 {a:'spot',r:2.4,f:(S,o,n,x,z)=>{for(const i of S.around(x,z,2.4,mineOf(S,o)))S.spd[i]*=1.8}},
 {a:'spot',r:1.9,f:(S,o,n,x,z)=>{for(const i of S.around(x,z,1.9,mineOf(S,o)))S.flag[i]|=AURA;S.fields.push({k:'aura',own:o,x,z,r:0,t:10,T:10})}},
 {a:'spot',r:2.4,f:(S,o,n,x,z)=>{for(const i of S.around(x,z,2.4,foeOf(S,o))){S.ice[i]=4;S.flag[i]|=LIFT}S.fields.push({k:'lift',own:o,x,z,r:2.4,t:3.9,T:3.9})}},
 // 10
 {a:'spot',r:1.6,f:(S,o,n,x,z)=>{const L=S.around(x,z,1.6,i=>S.own[i]===o&&!(S.flag[i]&SAFE));for(const i of L){S.kind[i]=SEED;S.veil[i]=60;if(S.rnd()<.35)S.spawn({x:S.x[i]+(S.rnd()-.5)*.3,z:S.z[i]+(S.rnd()-.5)*.3,own:o,a:S.a[i],b:S.b[i],s:S.s[i],lane:S.lane[i],mode:S.mode[i],kind:SEED,veil:60,spd:S.spd[i],att:S.att[i]})}S.fields.push({k:'seeds',own:o,x,z,r:1.6,t:45,T:45})}},
 {a:'mine',f:next('barrier')},
 {a:'spot',r:2,f:(S,o,n,x,z)=>go(S,o,near(S,S.around(x,z,2,i=>S.own[i]===o&&!(S.flag[i]&SAFE)),x,z,40),STONE,2,1.8)},
 {a:'spot',r:2,f:(S,o,n,x,z)=>{for(const i of near(S,S.around(x,z,2,i=>S.own[i]===o&&!(S.flag[i]&SAFE)),x,z,50))S.spawn({x:S.x[i],z:S.z[i],own:o,a:S.a[i],b:S.b[i],s:S.s[i],lane:-S.lane[i],mode:S.mode[i],kind:S.kind[i],flag:S.flag[i]^HOME,spd:S.spd[i],att:S.att[i]})}},
 // 11 turquoise beetles
 {a:'mine',ok:n=>makes(n),f:fx('fast',{t:10,k:3})},
 {a:'now',f:S=>{S.silence=6}},
 {a:'out',f:fx('bare',{t:2.4,k:.08})},
 {a:'spot',r:2.1,f:(S,o,n,x,z)=>{for(const i of near(S,S.around(x,z,2.1,foeOf(S,o)),x,z,40)){S.own[i]=o;S.kind[i]=MAN;S.ev('flip',{x:S.x[i],z:S.z[i],own:o})}}},
 // 12
 {a:'foe',f:fx('ice',{t:8})},
 {a:'mine',ok:n=>n.type===HOUSE,f:next('bees')},
 {a:'spot',r:2.2,f:ring('frost',1,{r:2.2})},
 {a:'spot',r:1.6,f:field('tornado',14,{r:1.5})},
 // 13
 {a:'spot',r:2.5,f:field('vortex',7.5,{r:2.5})},
 {a:'now',f:S=>{S.still=15}},
 {a:'spot',r:3.5,f:(S,o,n,x,z)=>{for(const i of S.around(x,z,3.5,foeOf(S,o))){S.kind[i]=HEN;S.spd[i]=1;S.att[i]=.65;S.veil[i]=0;S.flag[i]&=HOME}}},
 {a:'all',f:(S,o,n)=>S.fields.push({k:'magnet',own:o,i:n.i,x:n.x,z:n.z,r:4.5,t:8.5,T:8.5})},
 // 14
 {a:'spot',r:2.4,f:field('totem',12,{r:2.4})},
 {a:'spot',r:2,f:(S,o,n,x,z)=>go(S,o,near(S,S.around(x,z,2,i=>S.own[i]===o&&!(S.flag[i]&SAFE)),x,z,40),STONE,2,1.3)},
 {a:'spot',r:2.8,f:field('rain',12,{r:2.8})},
 {a:'spot',r:2.4,f:field('sand',8,{r:2.4})},
 // 15
 {a:'all',f:fx('quick',{t:12})},
 {a:'mine',f:next('merge')},
 {a:'mine',f:next('wind')},
 {a:'out',f:fx('worm',{t:6,ate:0})},
 // 16
 {a:'foe',ok:n=>n.type<=TOWER&&n.lv>1,f:(S,o,n)=>{n.fx.low={t:12,was:n.lv,own:n.own,type:n.type};n.lv=1}},
 {a:'mine',f:next('cold')},
 {a:'now',f:(S,o)=>{for(const p of S.P)if(p.o&&!S.friend(p.o,o))p.noE=10}},
 {a:'spot',r:2.3,f:(S,o,n,x,z)=>{const cut=new Map();for(const q of S.nodes)cut.set(q.i,q.units*.45/3);S.fields.push({k:'hail',own:o,x,z,r:2.3,t:3,T:3,cut})}},
 // 17
 {a:'mine',f:(S,o,n)=>{n.units+=30;n.fx.haunt={t:12,n:30}}},
 {a:'foe',ok:n=>n.type<CROWN,f:(S,o,n)=>{const from=n.own;S.clearFx(n);n.fx.held={t:10,from,by:o};n.own=o;n.next=null;n.work=null;for(let k=S.streams.length-1;k>=0;k--)if(S.streams[k].a===n.i)S.streams.splice(k,1);S.ev('take',{i:n.i,own:o,from,lv:n.lv,back:1})}},
 {a:'mine',f:(S,o,n)=>{const t=S.nearest(n.x,n.z,q=>q.own&&!S.friend(q.own,o));if(t)n.fx.veer={t:8,to:t.i}}},
 {a:'out',f:(S,o,n)=>{const h=S.nearest(n.x,n.z,q=>q.own===o)||n,a=Math.atan2(h.x-n.x,h.z-n.z);for(let j=0;j<40;j++){const r=1.9+(j/8|0)*.32,b=a+((j%8)-3.5)*.13;S.spawn({x:n.x+Math.sin(b)*r,z:n.z+Math.cos(b)*r,own:o,a:h.i,b:n.i,mode:1,kind:GHOST,flag:SAFE})}}},
 // 18 ember wasps
 {a:'foe',ok:n=>n.type<=TOWER,f:(S,o,n)=>{n.lv=Math.max(1,n.lv-1);n.work=null;S.ev('zap',{x:n.x,z:n.z,i:n.i,own:o})}},
 {a:'mine',f:(S,o,n)=>{const c=(n.dead||[]).filter(q=>q.own===o&&S.time-q.t<5).reduce((a,q)=>a+q.c,0);n.units+=c;n.dead=[];S.ev('heal',{i:n.i,c:c|0,own:o})}},
 {a:'spot',r:2.4,f:ring('home',.5,{r:2.4})},
 {a:'foe',f:(S,o,n)=>{const own=n.own;S.fields.push({k:'wait',own:o,x:n.x,z:n.z,r:.9,t:1.2,T:1.2,f:()=>{if(n.own!==own)return;const L=S.nodes.filter(q=>q!==n&&q.own===own&&!q.fx.pot);if(!L.length)return;const c=Math.floor(n.units);L.forEach((q,j)=>{const w=Math.floor(c/L.length)+(j<c%L.length?1:0);if(w>0)S.streams.push({id:S.sid++,own,a:n.i,b:q.i,left:w,t:0,gap:.12,spd:1,att:1,mode:S.path(n.i,q.i)?0:1,kind:MAN,flag:0,n:0,born:S.time,count:w})})}})}},
 // 19
 {a:'mine',ok:(n,S)=>S.isTower(n),f:fx('soul',{t:15,k:1.5})},
 {a:'mine',f:fx('iron',{t:60,d:.5})},
 {a:'spot',r:2.4,f:ring('drag',1,{r:2.4})},
 {a:'foe',f:fx('plague',{t:16})},
 // 20
 {a:'out',ok:n=>makes(n),f:fx('defect',{t:10,acc:0})},
 {a:'mine',f:fx('charm',{t:10,left:60})},
 {a:'foe',ok:n=>n.type<CROWN,f:(S,o,n)=>{const L=S.nodes.filter(q=>q.own===o&&q.type<CROWN&&!q.fx.pot&&!q.fx.held);if(!L.length||n.fx.held)return;const m=L[S.rnd()*L.length|0],e=n.own,u=n.units;S.clearFx(n);S.clearFx(m);n.next=m.next=null;for(let k=S.streams.length-1;k>=0;k--)if(S.streams[k].a===n.i||S.streams[k].a===m.i)S.streams.splice(k,1);n.own=o;m.own=e;n.units=m.units;m.units=u;S.ev('take',{i:n.i,own:o,from:e,lv:n.lv,swap:m.i});S.ev('take',{i:m.i,own:e,from:o,lv:m.lv,swap:n.i})}},
 {a:'out',f:fx('sum',{t:9,dmg:0})},
 // 21
 {a:'foe',f:(S,o,n)=>{for(let j=0;j<18;j++){const a=j/18*6.283,r=1.35;S.spawn({x:n.x+Math.sin(a)*r,z:n.z+Math.cos(a)*r,own:o,a:n.i,b:n.i,mode:1,kind:BONE,ice:.6})}}},
 {a:'now',steal:1,f:()=>{}},
 {a:'now',f:(S,o)=>{S.P[o].victim=10}},
 {a:'foe',ok:n=>n.type<CROWN,f:(S,o,n)=>{for(const q of S.nodes)if(q.fx.pot&&q.fx.pot.by===o)delete q.fx.pot;const from=n.own;S.clearFx(n);n.own=0;n.lv=1;n.type=HOUSE;n.units=20;n.work=null;n.next=null;n.fx.pot={t:1e9,by:o};for(let k=S.streams.length-1;k>=0;k--)if(S.streams[k].a===n.i)S.streams.splice(k,1);S.ev('take',{i:n.i,own:0,from,lv:1})}},
 // 22
 {a:'foe',f:(S,o,n)=>{n.fx.seal={t:7,per:n.units*.11}}},
 {a:'spot',r:1.8,f:(S,o,n,x,z)=>{const id=-(S.sid++);for(const i of near(S,S.around(x,z,1.8,i=>S.own[i]&&foeOf(S,o)(i)),x,z,20)){S.kind[i]=MINE;S.sw[i]=id}S.fields.push({k:'mines',id,own:o,x,z,r:0,t:14,T:14})}},
 {a:'foe',f:(S,o,n)=>{const e=S.P[n.own],m=S.P[o],q=Math.min(1,heart(e.morale));e.morale=points(heart(e.morale)-q);m.morale=points(heart(m.morale)+q);m.calm=0;S.ev('star',{own:n.own,up:false,n:starOf(e.morale)});S.ev('star',{own:o,up:true,n:starOf(m.morale)})}},
 {a:'mine',f:fx('reap',{t:12})},
 // 23 the riddle: any power of the same slot
 {a:'now',any:1,f:()=>{}},{a:'now',any:1,f:()=>{}},{a:'now',any:1,f:()=>{}},{a:'now',any:1,f:()=>{}}];
// remember who fell inside, so they can be brought back
const enter0=P.enter;P.enter=function(n,g){const own=n.own,u=n.units;enter0.call(this,n,g);if(own&&n.own===own&&n.units<u)(n.dead||(n.dead=[])).push({t:this.time,own,c:u-n.units});if(n.dead&&n.dead.length>40)n.dead.splice(0,20);if(own&&g.ill&&this.friend(g.o,own)&&!n.fx.plague)n.fx.plague={t:12,by:0}};
// ---------- casting
P.price=function(o,s){return s<4?R.price[s]:this.P[o].x[s-4].price};P.wait=function(o,s){return s<4?R.cool[s]:this.P[o].x[s-4].cool};
P.rad=function(o,k){const r=POWERS[k].r||0;return r*(k===7&&this.leg(o,'1a')?1.2:k===29&&this.leg(o,'7s')?2:k===52&&this.leg(o,'13r')?1.2:k===74&&this.leg(o,'18r')?1.35:1)};
P.powerOf=function(o,s){const p=this.P[o];if(s>3)return p.x[s-4]?p.x[s-4].k:0;let k=p.hero*4+s;if(POWERS[k].any){p.deal||(p.deal=[]);if(p.deal[s]===undefined)p.deal[s]=(this.rnd()*23|0)*4+s;k=p.deal[s]}if(POWERS[k].steal&&p.stolen!=null)k=p.stolen;return k};
P.ready=function(o,s){const p=this.P[o];return this.phase==='play'&&(s<4?s<this.slots:!!p.x[s-4])&&!p.out&&p.cd[s]<=0&&p.energy>=this.price(o,s)&&(this.silence<=0||this.loud===o)};
P.aimOk=function(o,k,i){const w=POWERS[k],n=this.nodes[i];if(w.a==='now'||w.a==='spot')return true;if(!n||n.fx.pot&&w.a!=='all')return false;if(n.type>=CROWN&&k!==15*4+0&&w.a!=='all'&&!['mine'].includes(w.a)===false&&0)return false;
 if(w.a==='mine'&&n.own!==o)return false;if(w.a==='foe'&&(!n.own||this.friend(n.own,o)))return false;if(w.a==='out'&&this.friend(n.own,o)&&n.own)return false;if(n.type>=CROWN&&w.a!=='all')return false;return!w.ok||!!w.ok(n,this)};
P.cast=function(o,s,i=-1,x=0,z=0){if(!this.ready(o,s))return false;const p=this.P[o];let k=this.powerOf(o,s);const w=POWERS[k];
 if(w.steal){const q=this.lastPower;if(!q||this.friend(q.o,o))return false;p.stolen=q.k;p.stoleSlot=s;p.energy-=this.price(o,s);p.cd[s]=1;this.ev('power',{own:o,k,s,i,x,z});return true}
 if(!this.aimOk(o,k,i))return false;const n=this.nodes[i];if(n&&w.a!=='spot'){x=n.x;z=n.z}
 this.ev('power',{own:o,k,s,i,x,z,r:this.rad(o,k)});this.again=0;w.f(this,o,n,x,z);const free=p.stolen!=null&&k===p.stolen&&s===p.stoleSlot;if(!free)p.energy-=this.price(o,s);p.cd[s]=this.again?this.again<1?this.wait(o,s)*this.again:0:this.wait(o,s);if(free)p.stolen=null;else if(k<96)this.lastPower={o,k};if(p.deal)p.deal[s]=undefined;return true};
// ---------- five more, only with a mythical weapon
POWERS.push({a:'now',f:(S,o)=>{for(let i=0;i<S.n;i++)if(S.own[i]&&!S.friend(S.own[i],o)&&!(S.flag[i]&SAFE)&&S.ice[i]<=0)S.ice[i]=10}},
 {a:'mine',f:next('giants')},{a:'spot',r:2.3,f:field('lava',5,{r:2.3})},
 {a:'out',ok:n=>n.type<CROWN,f:(S,o,n)=>{const e=n.fx.ice;if(e&&e.big&&e.by===o){delete n.fx.ice;delete n.fx.lock;return}n.lv=1;n.work=null;n.fx.ice={t:40,by:o,big:1};n.fx.lock={t:40,by:o}}},
 {a:'now',f:(S,o)=>{const p=S.P[o];p.morale=points(heart(p.morale)+2);p.calm=0;S.ev('star',{own:o,up:true,n:starOf(p.morale)})}});
// ---------- the unique pieces of the kit: each one changes one power of one commander
const plus=(k,id,f)=>{const old=POWERS[k].f;POWERS[k].f=(S,o,n,x,z)=>S.leg(o,id)?f(S,o,n,x,z,old):old(S,o,n,x,z)},lastField=(S,k)=>{for(let i=S.fields.length-1;i>=0;i--)if(S.fields[i].k===k)return S.fields[i];return{}},star1=(S,o,q=1)=>{const p=S.P[o];p.morale=points(heart(p.morale)+q);p.calm=0;S.ev('star',{own:o,up:q>0,n:starOf(p.morale)})},mineI=(S,o,x,z,r)=>S.around(x,z,r,mineOf(S,o));
plus(3,'0w',(S,o)=>{S.fields.push({k:'wait',own:o,x:0,z:0,r:0,t:2.2,T:2.2,f:()=>{const L=S.nodes.filter(n=>n.own&&!S.friend(n.own,o)&&!n.fx.pot);for(const n of L){const c=60/L.length;S.ev('raid',{i:n.i,own:o});const hit=c*S.attack(o)/S.guard(n);if(n.fx.iron)continue;n.heat=1;if(hit>n.units)S.take(n,o,hit-n.units);else n.units-=hit}}})});
plus(1,'0r',(S,o,n,x,z,old)=>{old(S,o,n,x,z);for(const i of mineI(S,o,x,z,2.5)){S.spd[i]*=1.5;S.att[i]*=1.15}});plus(2,'0e',(S,o,n,x,z,old)=>{old(S,o,n,x,z);star1(S,o)});
plus(6,'1w',(S,o,n,x,z)=>{for(const i of S.around(x,z,2,any(S))){const q=S.friend(S.own[i],o);S.att[i]*=q?1.75:.75;S.spd[i]*=q?1.3:.75}});plus(7,'1a',(S,o,n,x,z)=>S.fields.push({k:'ring',w:'fire',own:o,x,z,t:1,T:1,grow:1,back:new Map(),r:2.64,max:1000,safe:1}));plus(5,'1r',(S,o,n,x,z,old)=>{old(S,o,n,x,z);star1(S,o)});
plus(9,'2w',(S,o,n)=>{n.fx.shell={t:8.75,r:.69,by:o}});plus(8,'2r',(S,o,n)=>{n.fx.tower={t:8.5,lv:4,one:1}});
plus(13,'3w',(S,o,n,x,z,old)=>{old(S,o,n,x,z);S.P[o].flow.plus=1});plus(14,'3a',(S,o,n,x,z,old)=>{old(S,o,n,x,z);n.units=Math.max(0,n.units+(S.friend(n.own,o)?20:-20))});
plus(12,'3r',(S,o,n,x,z,old)=>{const w=!!n.work;old(S,o,n,x,z);if(w)S.second(o,n)});
plus(16,'4w',(S,o,n)=>{n.fx.arms={t:10,k:1.75,by:o}});plus(17,'4a',(S,o,n,x,z,old)=>{old(S,o,n,x,z);for(let i=0;i<S.n;i++)if(S.a[i]===n.i&&S.own[i]===n.own&&!(S.flag[i]&(HOME|SAFE))){S.att[i]*=.7;S.spd[i]*=.7}});plus(19,'4r',(S,o)=>{for(const n of S.nodes)if(n.own===o&&n.type<CROWN)n.fx.tower={t:8,lv:4,prod:1}});
plus(27,'6w',(S,o,n,x,z)=>S.fields.push({k:'shield',own:o,x,z,t:20,T:20,r:1.7,left:225,sp:1.5}));plus(25,'6a',(S,o,n,x,z,old)=>{old(S,o,n,x,z);lastField(S,'fog').sp=1.3;for(const q of S.nodes)if(!S.friend(q.own,o)&&D2(q.x,q.z,x,z)<6.8)q.fx.halt={t:3}});plus(24,'6r',(S,o)=>{for(const n of S.nodes)if(n.own&&!S.friend(n.own,o)&&!n.fx.pot)n.fx.spy={t:7,k:.75,by:o}});
plus(30,'7w',(S,o,n,x,z)=>S.fields.push({k:'turn',own:o,x,z,t:8,T:8,r:2.2,sp:2}));plus(31,'7a',(S,o,n)=>S.fields.push({k:'gift',own:o,i:n.i,x:n.x,z:n.z,r:.8,t:7,T:7,c:150,left:150}));plus(29,'7r',(S,o,n,x,z,old)=>{old(S,o,n,x,z);for(const i of mineI(S,o,x,z,2.4))S.spd[i]*=1.7});plus(29,'7s',(S,o,n,x,z)=>{for(const i of mineI(S,o,x,z,4.8)){S.veil[i]=999;S.spd[i]*=1.3}});
plus(35,'8a',(S,o,n,x,z,old)=>{const a=S.n;old(S,o,n,x,z);const c=a-S.n;if(c>0)S.nodes.filter(q=>q.own&&!S.friend(q.own,o)&&!q.fx.pot).sort((p,q)=>D2(p.x,p.z,x,z)-D2(q.x,q.z,x,z)).slice(0,3).forEach((q,j)=>{q.units=Math.max(0,q.units-c*[.5,.35,.2][j]);q.heat=1;S.ev('zap',{x,z,i:q.i,own:o})})});plus(32,'8r',(S,o,n,x,z,old)=>{old(S,o,n,x,z);lastField(S,'scan').see=1});
plus(36,'9w',(S,o,n,x,z,old)=>{old(S,o,n,x,z);lastField(S,'ufo').amp=1.25});plus(38,'9a',(S,o,n,x,z)=>{for(const i of mineI(S,o,x,z,1.9)){S.flag[i]|=AURA;S.att[i]*=1.25}S.fields.push({k:'aura',own:o,x,z,r:0,t:600,T:600});if(S.rnd()<.05)S.again=1});plus(37,'9r',(S,o,n,x,z,old)=>{old(S,o,n,x,z);for(const i of mineI(S,o,x,z,2.4))if(S.mode[i]===0&&!(S.flag[i]&HOME)){const p=S.path(S.a[i],S.b[i]);if(p&&S.s[i]<p.len*.8){S.ev('jump',{x:S.x[i],z:S.z[i],own:o,to:S.b[i]});S.s[i]=p.len*.8}}});
plus(43,'10w',(S,o,n,x,z,old)=>{const a=S.n;old(S,o,n,x,z);for(let i=a;i<S.n;i++)S.att[i]*=1.5});
plus(45,'11w',(S,o)=>{S.silence=6;S.loud=o});{const q=POWERS[45].f;POWERS[45].f=(S,o,n,x,z)=>{S.loud=0;q(S,o,n,x,z)}}plus(44,'11a',(S,o,n,x,z,old)=>{old(S,o,n,x,z);const q=S.nearest(n.x,n.z,e=>e!==n&&S.friend(e.own,o)&&makes(e));if(q)q.fx.fast={t:10,k:3,by:o}});plus(44,'11b',(S,o,n)=>{n.fx.fast={t:10,k:4.5,by:o}});
plus(47,'11r',(S,o,n,x,z)=>{const L=near(S,S.around(x,z,2.1,foeOf(S,o)),x,z,999);L.slice(0,80).forEach(i=>{S.own[i]=o;S.kind[i]=MAN;S.ev('flip',{x:S.x[i],z:S.z[i],own:o})});killAll(S,L.slice(80).filter(()=>S.rnd()<.5))});
plus(50,'12w',(S,o,n,x,z)=>{S.fields.push({k:'ring',w:'frost',own:o,x,z,t:1,T:1,grow:1,back:new Map(),r:2.2,safe:1});for(const q of S.nodes)if(!S.friend(q.own,o)&&q.type<CROWN&&D2(q.x,q.z,x,z)<4.84)q.fx.ice={t:6,by:o}});plus(51,'12a',(S,o,n,x,z,old)=>{old(S,o,n,x,z);lastField(S,'tornado').sp=1.5});
plus(53,'13w',(S,o,n,x,z,old)=>{old(S,o,n,x,z);star1(S,o);S.fields.push({k:'wait',own:o,x:0,z:0,r:0,t:15,T:15,f:()=>star1(S,o,-1)})});plus(55,'13a',(S,o,n,x,z,old)=>{old(S,o,n,x,z);const f=lastField(S,'magnet');f.r*=1.1;f.pw=1});plus(52,'13r',(S,o,n,x,z)=>S.fields.push({k:'vortex',own:o,x,z,t:11.25,T:11.25,r:3,ours:1}));
plus(58,'14w',(S,o,n,x,z,old)=>{old(S,o,n,x,z);for(const p of S.P)if(p.o&&!p.out)p.mk2={t:12,k:S.friend(p.o,o)?1.3:.7}});plus(56,'14r',(S,o,n,x,z)=>S.fields.push({k:'totem',own:o,x,z,t:15.6,T:15.6,r:2.4,lv:2}));
plus(60,'15r',(S,o,n)=>{n.fx.quick={t:12,by:o,sp:1.25}});plus(67,'16a',(S,o,n,x,z,old)=>{old(S,o,n,x,z);lastField(S,'hail').more=1.5});plus(66,'16r',(S,o,n,x,z,old)=>{old(S,o,n,x,z);for(const p of S.P)if(p.o&&!S.friend(p.o,o))p.halt=10});
plus(71,'17w',(S,o,n,x,z,old)=>{const a=S.n;old(S,o,n,x,z);for(let i=a;i<S.n;i++)S.spd[i]*=2});
plus(73,'18w',(S,o,n,x,z,old)=>{old(S,o,n,x,z);n.units+=25;S.again=.75});plus(75,'18a',(S,o,n,x,z,old)=>{const a=S.streams.length,own=n.own;old(S,o,n,x,z);const w=lastField(S,'wait'),g=w.f;w.f=()=>{const b=S.streams.length;g();for(let k=b;k<S.streams.length;k++){const s=S.streams[k];if(s.own===own){s.own=o;s.kind=BONE;s.att=1.25;s.puppet=1}}}});
plus(74,'18r',(S,o,n,x,z)=>{S.fields.push({k:'ring',w:'home',own:o,x,z,t:.5,T:.5,grow:.5,back:new Map(),r:3.24});if(S.rnd()<.2)S.again=1});plus(72,'18e',(S,o,n,x,z,old)=>{old(S,o,n,x,z);if(S.rnd()<.25)n.lv=1});
plus(76,'19w',(S,o,n)=>{n.fx.soul={t:15,k:2.025,by:o}});plus(79,'19a',(S,o,n)=>{n.fx.plague={t:16,r:8,by:o};if(S.rnd()<.3){const q=S.nearest(n.x,n.z,e=>e!==n&&e.own&&!S.friend(e.own,o)&&!e.fx.pot);if(q)q.fx.plague={t:16,r:8,by:o}}});plus(77,'19r',(S,o,n)=>{n.fx.iron={t:60,d:10,by:o}});
plus(82,'20w',(S,o,n,x,z,old)=>{const was=S.nodes.map(q=>q.own);old(S,o,n,x,z);S.nodes.forEach((q,i)=>{if(q.own!==was[i])q.fx[q.own===o?'amp':'sap']={t:10,k:q.own===o?1.25:.75}})});plus(81,'20a',(S,o,n)=>{n.fx.charm={t:17,left:102,by:o}});plus(80,'20r',(S,o,n)=>{n.fx.defect={t:13,acc:0,sp:1.5,by:o}});
plus(84,'21w',(S,o,n)=>{for(let j=0;j<27;j++){const a=j/27*6.283,r=1.35;S.spawn({x:n.x+Math.sin(a)*r,z:n.z+Math.cos(a)*r,own:o,a:n.i,b:n.i,mode:1,kind:BONE,ice:.3})}});plus(87,'21a',(S,o,n,x,z,old)=>{const q=S.nodes.find(e=>e.fx.pot&&e.fx.pot.by===o);old(S,o,n,x,z);if(q&&q!==n&&S.rnd()<.5)S.take(q,o,q.units,null)});
plus(90,'22w',(S,o,n,x,z,old)=>{const e=S.P[n.own],m=S.P[o],q=Math.min(2,heart(e.morale));e.morale=points(heart(e.morale)-q);m.morale=points(heart(m.morale)+q);m.calm=0;S.ev('star',{own:n.own,up:false,n:starOf(e.morale)});S.ev('star',{own:o,up:true,n:starOf(m.morale)})});plus(88,'22a',(S,o,n)=>{const q=S.nearest(n.x,n.z,e=>e!==n&&e.own&&!S.friend(e.own,o)&&!e.fx.pot);for(const e of[n,q])if(e)e.fx.seal={t:7,per:e.units*.13,by:o}});plus(89,'22r',(S,o,n,x,z,old)=>{old(S,o,n,x,z);lastField(S,'mines').area=1});
export{points};
