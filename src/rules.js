// Every number the battle uses. One step on the map is 100 of the units players measure in.
export const HOUSE=0,TOWER=1,FORGE=2,CROWN=3,HILL=4;               // CROWN: domination, HILL: king of the hill
export const R={dt:1/30,speed:.9,row:8,gap:.5,lane:.2,
 cap:[0,20,40,60,80,100],rate:[0,1/3,2/3,1,4/3,5/3],def:[0,1,1.1,1.2,1.3,1.4],
 upCost:[0,5,10,20,0,0],upTime:[0,5,10,15,0,0],
 tDef:[0,1.4,1.7,1.9,2],tRange:[0,2.55,2.805,3.1875,3.57],tGap:[0,60/90,60/120,60/150,60/180],tCost:[0,20,20,20,0],tTime:[0,5,10,15,0],
 turn:30,turnTime:5,
 fDef:[1,1.25,1.35,1.45,1.5],fAtt:[1,1.5,1.75,1.9,2],
 sDef:1.1,sCap:50,sRate:4/3,hillPoints:300,
 star:[0,500,1000,2000,4000,8000],mDef:.25,mAtt:.05,mSpd:.1,idle:[10,9,8,7,6,5],fade:[10,20,25,50,100,200],
 gain:{kill:10,house:[0,40,100,160,220,300],tower:[0,80,200,320,440],forge:200,eHouse:[0,100,250,400,550,750],eTower:[0,200,500,800,1100],eForge:300,upHouse:[0,50,100,150,200,200],upTower:[0,100,200,300,400]},
 loss:{unit:10,house:[0,50,120,200,280,380],tower:[0,100,250,400,550],forge:100},
 energy:2.5,eMax:500,eLoss:.45,eK:[5,4,3,2,1,1],price:[100,200,300,400],cool:[20,40,70,100],rush:120,grace:1};
export function rng(seed){let a=seed>>>0||1;const f=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f.get=()=>a;f.set=v=>{a=v|0};return f}
export const starOf=p=>p>=8000?5:p>=4000?4:p>=2000?3:p>=1000?2:p>=500?1:0;
// between two stars the bonus grows bit by bit
export const heart=p=>{if(p>=8000)return 5;const s=starOf(p),a=R.star[s],b=R.star[s+1];return s+(p-a)/(b-a)};
export const capOf=n=>n.type===HOUSE?R.cap[n.lv]:n.type>=CROWN?R.sCap:Infinity;
export const makes=n=>n.type===HOUSE||n.type>=CROWN;
export const maxLv=n=>n.type===HOUSE?4:n.type===TOWER?4:1;
export const upCost=n=>n.type===HOUSE&&n.lv<4?R.upCost[n.lv]:n.type===TOWER&&n.lv<4?R.tCost[n.lv]:0;
export const upTime=n=>n.type===HOUSE?R.upTime[n.lv]:R.tTime[n.lv];
