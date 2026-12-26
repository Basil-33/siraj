// The four regions and their colours. A side of the battle takes the region of its commander.
const lin=v=>Math.pow(v,2.2);
const mk=(hex,on,dark)=>{const d=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);return{hex,on,dark,light:d,cloth:d.map(lin),win:d.map(v=>lin(v)*.72+.28)}};
// neutral, Hijaz saffron, Riyadh red, Red Sea blue, southern green: checked against each other for colour blind eyes too
export const TEAM=[mk('#A08A70','#ffffff','#6a5a48'),mk('#FFA31A','#2a1600','#a85e00'),mk('#CB1231','#ffffff','#7c0719'),mk('#2468F2','#ffffff','#123d96'),mk('#00A374','#ffffff','#00614a')];
export const SIDE=TEAM.map(t=>({...t,reg:0}));SIDE.forEach((s,i)=>s.reg=i);
// give every side its own region; two commanders from one region: the second borrows a free colour
export function setSides(regs){const used=new Set(),out=[0];regs.forEach((g,i)=>{if(i&&g&&!used.has(g)){used.add(g);out[i]=g}});regs.forEach((g,i)=>{if(i&&!out[i])for(let k=1;k<5;k++)if(!used.has(k)){used.add(k);out[i]=k;break}});for(let i=1;i<5;i++)if(!out[i])for(let k=1;k<5;k++)if(!used.has(k)){used.add(k);out[i]=k;break}for(let i=1;i<5;i++)Object.assign(SIDE[i],TEAM[out[i]],{reg:out[i]});if(typeof document!=='undefined'){const s=document.documentElement.style;for(let i=1;i<5;i++){s.setProperty('--s'+i,SIDE[i].hex);s.setProperty('--on'+i,SIDE[i].on);s.setProperty('--dk'+i,SIDE[i].dark)}}return out}
