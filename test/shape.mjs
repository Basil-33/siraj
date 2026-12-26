// is every map sound: spacing, borders, roads, sides
import{CAMPAIGN,ARENAS}from'../src/levels.js';import{Sim,makePaths}from'../src/sim.js';import'../src/powers.js';let bad=0;const say=(L,m)=>{bad++;console.log(L.id,L.name,m)};let nn=0;const names=new Set();
for(const L of[...CAMPAIGN,...ARENAS]){const N=L.nodes;nn+=N.length;if(names.has(L.name))say(L,'name twice');names.add(L.name);
 for(let i=0;i<N.length;i++){const a=N[i];if(Math.abs(a.x)>3.75||Math.abs(a.z)>7.1)say(L,'outside '+i);if(a.type===undefined||!a.lv||a.type===0&&a.lv>5||a.type===1&&a.lv>4)say(L,'kind '+i);if(a.own>L.sides)say(L,'owner '+i);for(let j=0;j<i;j++){const d=Math.hypot(a.x-N[j].x,a.z-N[j].z);if(d<1.95)say(L,`near ${j} ${i} ${d.toFixed(2)}`)}
  for(const w of L.walls)if(w.r&&Math.hypot(w.x-a.x,w.z-a.z)<w.r+.85)say(L,`rock on ${i} ${Math.hypot(w.x-a.x,w.z-a.z).toFixed(2)}`)}
 const P=makePaths(N,L.walls);let cut=0;for(let i=0;i<N.length;i++)for(let j=0;j<N.length;j++)if(i!==j&&!P[i*N.length+j])cut++;if(cut)say(L,'no road '+cut);
 for(let o=1;o<=L.sides;o++)if(!N.some(n=>n.own===o))say(L,'side without house '+o);if(L.mode==='crown'&&!N.some(n=>n.type===3))say(L,'no crown');if(L.mode==='hill'&&!N.some(n=>n.type===4))say(L,'no hill');for(let o=1;o<=L.sides;o++)if(L.heroes[o]===undefined)say(L,'no commander '+o)}
console.log(CAMPAIGN.length,'missions',ARENAS.length,'arenas',nn,'buildings',bad,'problems')
