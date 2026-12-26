// one campaign battle with a stand-in for the player
import{Sim}from'../src/sim.js';import'../src/powers.js';import{Mind,mind}from'../src/ai.js';import{CAMPAIGN}from'../src/levels.js';
export const HAND={new:{...mind(.75),every:3,idle:.15,over:1.3,power:.15},mid:{...mind(1.75),every:2,power:.5},pro:{...mind(3),every:1.15}};
export const ALLY=[1.3,1.7,2.2,2.6],GRID=[0,.5,1,1.5,2,2.5,3,3.5,4];
const P={};export function fight(i,hand,d,ally,seed){const L=CAMPAIGN[i],h=L.heroes.slice();h[1]=i<10?0:(seed*5)%Math.max(1,Math.min(23,i>>1)+1);const S=new Sim(L,{seed,heroes:h,paths:P[i]});P[i]=S.paths;const M=[new Mind(1,HAND[hand],seed)];for(let q=2;q<=S.sides;q++)M.push(new Mind(q,mind(S.friend(q,1)?ally:d),seed+q*31));while(S.phase==='play'&&S.time<900){for(const m of M)m.step(S);S.step()}return{w:S.phase==='over'&&S.won?1:0,t:S.time,n:S.phase!=='over'}}
