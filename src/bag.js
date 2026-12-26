// What the player owns: pieces, gold, shards, the level of the workshop. Everything is earned by playing.
import{store,save}from'./store.js';import{make,sum,uniq,CRAFT,SHARDS,XP,CXP,lvOf,priceOf,LEG}from'./gear.js';import{rng}from'./rules.js';import{famOf}from'./ui/faces.js';
const MAXB=60,K=()=>store.kit;
export const items=()=>K().items,byUid=u=>K().items.find(q=>q.i===u)||null,worn=k=>(K().eq[k]||[0,0,0,0]).map(u=>u?byUid(u):null),wearer=u=>{for(const k in K().eq)if(K().eq[k].includes(u))return+k;return-1};
// a unique piece only works for its own commander
export const fits=(it,k)=>!it.u||it.q===5||uniq(it.u).k===k;
export const kitOf=k=>sum(worn(k).filter(it=>it&&fits(it,k)));
export const hasKit=k=>worn(k).some(Boolean);
export function wear(k,u){const it=byUid(u);if(!it||!fits(it,k))return false;const E=K().eq,w=wearer(u);if(w>=0)E[w][it.s]=0;(E[k]||(E[k]=[0,0,0,0]))[it.s]=u;delete it.nw;save();return true}
export function off(k,s){const E=K().eq[k];if(E){E[s]=0;save()}}
export function gain(list,gold=0){const got=[];for(const it of list){if(K().items.length>=MAXB){const w=K().items.filter(q=>wearer(q.i)<0).sort((a,b)=>a.q-b.q)[0];if(!w)break;scrap(w.i,true)}it.nw=1;K().items.push(it);got.push(it)}K().gold+=gold;save();return got}
// breaking a piece gives shards of the next colour, or gold for the top ones
export const worth=it=>it.q<3?{sh:(SHARDS[it.q][0]+SHARDS[it.q][1])>>1,q:it.q+1,g:0}:{sh:0,q:0,g:[0,0,0,20000,60000,90000][it.q]};
export function scrap(u,quiet){const it=byUid(u);if(!it)return null;const w=wearer(u);if(w>=0)K().eq[w][it.s]=0;const v=worth(it);if(v.sh)K().sh[v.q]+=v.sh;K().gold+=v.g;K().xp+=XP[it.q];K().items=K().items.filter(q=>q.i!==u);if(!quiet)save();return v}
export const level=()=>lvOf(K().xp);
export const canCraft=q=>{const[l]=level(),c=CRAFT[q];return l<c.lv?'lv':K().sh[q]<c.sh?'sh':K().gold<priceOf(q,l)?'g':''};
export function craft(q,s){if(canCraft(q))return null;const[l]=level(),r=rng(Math.random()*1e9|0);K().sh[q]-=CRAFT[q].sh;K().gold-=priceOf(q,l);K().xp+=CXP[q];let c=q;if(c<3&&r()<l*.002)c++;const it=make(r,c,s,{more:l*.01});it.nw=1;K().items.push(it);save();return it}
export const seen=()=>{let c=0;for(const it of K().items)if(it.nw){delete it.nw;c=1}if(c)save()};
export const fresh=()=>K().items.filter(q=>q.nw).length;
// the commanders of a region, for the piece a big mission gives
export const ofRegion=r=>LEG.map(e=>e.k).filter((k,i,a)=>famOf(k)===[0,1,1,3,2][r]&&a.indexOf(k)===i);
