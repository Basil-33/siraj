// the three ways to win really end the battle: last one standing, all the lanterns, holding the hill
import{CAMPAIGN,ARENAS}from'../src/levels.js';import{Sim,CROWN,HILL}from'../src/sim.js';import'../src/powers.js';
let bad=0,n={war:0,crown:0,hill:0};const say=(L,m)=>{bad++;console.log('BAD',L.id,L.name,m)};
for(const L of[...CAMPAIGN,...ARENAS]){const S=new Sim(L,{seed:3,log:true});if(S.rule!==L.mode)say(L,'rule '+S.rule);n[L.mode]++;
 if(L.mode==='war'){for(const q of S.nodes)if(q.own>1){q.own=1}for(let i=0;i<60&&S.phase==='play';i++)S.step();if(S.phase!=='over'||S.why!=='war'||!S.won)say(L,'no end by war '+S.why)}
 if(L.mode==='crown'){const C=S.nodes.filter(q=>q.type===CROWN);C.slice(1).forEach(q=>q.own=1);for(let i=0;i<120;i++)S.step();if(S.phase!=='play')say(L,'ended with one lantern missing');for(const q of C){q.own=1;q.units=60}for(let i=0;i<60&&S.phase==='play';i++)S.step();if(S.why!=='crown'||!S.won)say(L,'no end by lanterns '+S.why)}
 if(L.mode==='hill'){const H=S.nodes.filter(q=>q.type===HILL);for(const q of H){q.own=1;q.units=300}const p0=S.P[1].points;let t=0;for(;t<30*400&&S.phase==='play';t++)S.step();if(S.why!=='hill'||!S.won)say(L,'no end by hill '+S.why);else if(Math.abs(t/30-p0/H.length)>1.5)say(L,`hill took ${(t/30).toFixed(1)} s, expected ${p0/H.length}`)}}
console.log('war',n.war,'lanterns',n.crown,'hill',n.hill,'bad',bad);process.exit(bad?1:0);
