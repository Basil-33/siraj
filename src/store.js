// What the phone remembers. If it may not remember, the game still runs.
const KEY='siraj-1';const fresh=()=>({done:{},diff:'medium',hero:0,snd:1,mus:1,q:'auto',seen:{},rate:1000,played:0,won:0,arena:101,fd:'medium',fh:0,rh:-1,kit:{items:[],eq:{},sh:[0,0,0,0],gold:0,xp:0}});
export const store=fresh();try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object')for(const k in store)if(s[k]!==undefined&&typeof s[k]===typeof store[k])store[k]=s[k];const q=store.kit;if(!Array.isArray(q.items)||!q.eq||!Array.isArray(q.sh))store.kit=fresh().kit}catch(e){}
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}};
export const wipe=()=>{const k={snd:store.snd,mus:store.mus,q:store.q};Object.assign(store,fresh(),k);save()};
export const LV=['easy','medium','hard','expert'];
export const lamps=id=>{const m=store.done[id]||0;return m&12?3:m&4?3:m&2?2:m&1?1:0},crowned=id=>!!((store.done[id]||0)&8);
export const beat=(id,d)=>!!((store.done[id]||0)&(1<<LV.indexOf(d))),mark=(id,d)=>{store.done[id]=(store.done[id]||0)|1<<LV.indexOf(d);save()};
export const reached=()=>{let k=1;while(k<50&&store.done[k])k++;return k},openHero=k=>k===0||!!store.done[k*2];
