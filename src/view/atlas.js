// Every wall, door, lattice and cloth is painted here once, on two canvases: the colour, and what glows.
import*as THREE from'three';import{rng}from'../sim.js';
const S=1024;export const U={};
export function makeAtlas(){
 const C=Object.assign(document.createElement('canvas'),{width:S,height:S}),M=Object.assign(document.createElement('canvas'),{width:S,height:S}),c=C.getContext('2d'),m=M.getContext('2d'),r=rng(42);
 c.fillStyle='#777';c.fillRect(0,0,S,S);m.fillStyle='#000';m.fillRect(0,0,S,S);
 let X=0,Y=0,W=0,H=0;
 const tile=(n,x,y,w,h,f)=>{X=x;Y=y;W=w;H=h;const e=1.5;U[n]=[(x+e)/S,(y+e)/S,(x+w-e)/S,(y+h-e)/S];for(const g of[c,m]){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y)}m.fillStyle='#008000';m.fillRect(0,0,w,h);f(w,h);c.restore();m.restore()};
 const fill=(col,x=0,y=0,w=W,h=H)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const speck=(n,cols,a,s0=1,s1=4)=>{for(let i=0;i<n;i++){c.globalAlpha=a*(.4+r()*.6);c.fillStyle=cols[r()*cols.length|0];const s=s0+r()*(s1-s0);c.fillRect(r()*W-2,r()*H-2,s*(1+r()*2),s)}c.globalAlpha=1};
 const wash=(top,bot)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);c.fillStyle=g;c.fillRect(0,0,W,H)};
 const rr=(g,x,y,w,h,q)=>{g.beginPath();g.roundRect(x,y,w,h,q);g.fill()};
 const arch=(g,x,y,w,h,pt=0)=>{const R=w/2;g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+R*(1+pt*.3));if(pt){g.quadraticCurveTo(x,y+R*.35,x+R,y);g.quadraticCurveTo(x+w,y+R*.35,x+w,y+R*(1+pt*.3))}else g.arc(x+R,y+R,R,Math.PI,0);g.lineTo(x+w,y+h);g.closePath();g.fill()};
 // an opening that lights up: v 0..1 is how late it lights on its floor
 const lit=(draw,v,a=1)=>{m.fillStyle=`rgb(${Math.round(255*a)},${Math.round(v*255)},0)`;draw(m)};
 const col=(x,w,v)=>{m.fillStyle=`rgb(0,${Math.round(v*255)},0)`;m.fillRect(x,0,w,H)};
 // ---- plaster and beams of old Jeddah
 const plaster=()=>{fill('#e6d6ba');speck(420,['#fff3da','#cdb892','#d9c7a4','#b9a27d'],.4,1,5);for(const y of[4,H*.54]){fill('#6b4a33',0,y,W,7);fill('#8a6446',0,y,W,2);fill('rgba(60,36,30,.35)',0,y+7,W,3)}};
 const shutter=(x,y,w,h,k,v)=>{c.fillStyle='#4a3226';rr(c,x-5,y-5,w+10,h+9,3);c.fillStyle='#141a38';c.fillRect(x,y,w,h);c.fillStyle=k;c.fillRect(x-1,y,w*.24,h);c.fillRect(x+w*.77,y,w*.24,h);c.fillStyle='rgba(0,0,0,.25)';for(let q=y+3;q<y+h;q+=6){c.fillRect(x-1,q,w*.24,2);c.fillRect(x+w*.77,q,w*.24,2)}c.fillStyle=k;c.fillRect(x+w*.24,y+h*.46,w*.53,3);lit(g=>{g.fillRect(x+w*.25,y+1,w*.51,h*.44);g.fillRect(x+w*.25,y+h*.5,w*.51,h*.46)},v)};
 tile('jWall',0,0,256,128,()=>plaster());
 tile('jWin',256,0,256,128,()=>{plaster();col(0,86,.1);col(86,84,.75);col(170,86,.4);shutter(28,30,40,58,'#3f9a90',.1);shutter(108,30,40,58,'#3f9a90',.75);shutter(188,30,40,58,'#3f9a90',.4)});
 const rawshan=(wood,lite,dark)=>(w,h)=>{fill(wood);speck(160,[lite,dark],.35,1,3);fill(dark,0,0,w,8);fill(lite,0,8,w,4);
  c.fillStyle=dark;for(let x=0;x<w;x+=16){c.beginPath();c.moveTo(x,12);c.lineTo(x+16,12);c.lineTo(x+8,24);c.fill()}
  const n=3,cw=w/n;for(let i=0;i<n;i++){const v=[.15,.8,.45][i];col(i*cw,cw,v);for(let j=0;j<2;j++){const x=i*cw+7,y=30+j*62,ww=cw-14,hh=52;c.fillStyle=dark;arch(c,x-3,y-3,ww+6,hh+5,1);c.fillStyle='#161b3a';arch(c,x,y,ww,hh,1);lit(g=>arch(g,x,y,ww,hh,1),v);
   for(const g of[c,m]){g.strokeStyle=g===c?wood:`rgb(40,${Math.round(v*255)},0)`;g.lineWidth=3;g.beginPath();for(let q=-hh;q<ww+hh;q+=13){g.moveTo(x+q,y);g.lineTo(x+q+hh,y+hh);g.moveTo(x+q+hh,y);g.lineTo(x+q,y+hh)}g.save();g.beginPath();g.rect(x,y,ww,hh);g.clip();g.beginPath();for(let q=-hh;q<ww+hh;q+=13){g.moveTo(x+q,y);g.lineTo(x+q+hh,y+hh);g.moveTo(x+q+hh,y);g.lineTo(x+q,y+hh)}g.stroke();g.restore()}}}
  fill(dark,0,h-34,w,4);c.fillStyle=lite;for(let x=8;x<w-8;x+=22){rr(c,x,h-26,16,16,3)}c.fillStyle=dark;for(let x=8;x<w-8;x+=22){c.beginPath();c.arc(x+8,h-18,4,0,7);c.fill()}fill(dark,0,h-5,w,5)};
 tile('jRaw',0,128,192,192,rawshan('#8d5a36','#b98253','#54311f'));
 tile('jRaw2',192,128,192,192,rawshan('#4f8f86','#86bdb0','#27514f'));
 tile('jRaw3',384,128,192,192,rawshan('#a5713f','#d3a064','#6a4026'));
 tile('jDoor',512,0,128,128,(w,h)=>{plaster();c.fillStyle='#c9b48e';arch(c,22,14,84,114,1);c.fillStyle='#5b3a26';arch(c,32,26,64,102,1);c.fillStyle='#7d5334';c.fillRect(36,60,27,68);c.fillRect(65,60,27,68);c.fillStyle='#d9a95c';for(let y=68;y<h;y+=14)for(const x of[42,54,72,84]){c.beginPath();c.arc(x,y,2.6,0,7);c.fill()}col(0,w,.02);c.fillStyle='#161b3a';arch(c,38,32,52,24,1);lit(g=>arch(g,38,32,52,24,1),.02)});
 // ---- roofs
 tile('roof',640,0,128,128,(w,h)=>{fill('#cdbd9c');speck(260,['#e6d8b8','#a8977a','#b6a688'],.4,2,8);c.strokeStyle='rgba(70,50,40,.35)';c.lineWidth=10;c.strokeRect(0,0,w,h)});
 tile('rug',768,0,128,128,(w,h)=>{fill('#cdbd9c');speck(200,['#e6d8b8','#a8977a'],.4,2,8);c.fillStyle='#9c2f38';c.fillRect(18,26,92,74);c.fillStyle='#e8c27a';c.fillRect(24,32,80,62);c.fillStyle='#7d2430';c.fillRect(29,37,70,52);c.fillStyle='#e8c27a';for(let i=0;i<4;i++){c.save();c.translate(41+i*15.5,63);c.rotate(.785);c.fillRect(-7,-7,14,14);c.fillStyle='#2f5f6b';c.fillRect(-3.4,-3.4,7,7);c.fillStyle='#e8c27a';c.restore()}c.strokeStyle='rgba(70,50,40,.35)';c.lineWidth=10;c.strokeRect(0,0,w,h)});
 tile('mud',896,0,128,128,()=>{fill('#c08a5b');speck(420,['#d8a473','#9d6c44','#b07c50','#e0b183'],.45,2,7)});
 tile('cloth',576,128,64,64,(w,h)=>{fill('#ffffff');for(let x=0;x<w;x+=32)fill('#b9b9b9',x,0,16,h);fill('rgba(0,0,0,.18)',0,h-8,w,8)});
 tile('plain',640,128,64,64,()=>{fill('#fff');speck(80,['#d8d8d8','#bbb'],.35,1,4)});
 tile('wood',704,128,64,128,(w,h)=>{fill('#7a4e31');for(let x=0;x<w;x+=16){fill('#5a3722',x,0,3,h);fill('#96653f',x+3,0,2,h)}speck(60,['#4a2c1b','#a87449'],.4,1,3)});
 tile('glow',576,192,64,64,(w,h)=>{fill('#fff');m.fillStyle='#ff0000';m.fillRect(0,0,w,h)});
 tile('brass',640,192,64,64,(w,h)=>{wash('#ffdf94','#a8712d');speck(60,['#fff0c0','#7d4f1d'],.35,1,3)});
 tile('leaf',768,128,64,128,(w,h)=>{wash('#7fa65c','#2f5d43');c.strokeStyle='#c6d98c';c.lineWidth=3;c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.stroke();c.strokeStyle='rgba(20,50,40,.55)';c.lineWidth=2;for(let y=4;y<h;y+=9){c.beginPath();c.moveTo(w/2,y);c.lineTo(0,y+14);c.moveTo(w/2,y);c.lineTo(w,y+14);c.stroke()}});
 tile('bark',832,128,64,128,(w,h)=>{fill('#7b5a3d');for(let y=0;y<h;y+=14){c.fillStyle='#55391f';for(let x=(y/14%2)*8-8;x<w;x+=16){c.beginPath();c.moveTo(x,y);c.lineTo(x+16,y);c.lineTo(x+8,y+11);c.fill()}}speck(40,['#a37c57'],.4,1,3)});
 tile('rock',896,128,128,128,()=>{fill('#7d7384');speck(300,['#9a90a0','#5f5667','#b3a9b2','#6d6375'],.5,3,14)});
 // ---- Al-Ahsa: gypsum arches
 const gyps=()=>{fill('#e9d9b4');speck(420,['#fff2cf','#cbb789','#d9c69a'],.4,1,5)};
 tile('hWall',0,320,256,128,()=>{gyps();fill('#c9b384',0,0,W,5);c.fillStyle='#c4ad7c';for(let x=6;x<W;x+=22){c.save();c.translate(x+8,20);c.rotate(.785);c.fillRect(-5,-5,10,10);c.restore()}fill('#cfbb8f',0,33,W,3)});
 tile('hArch',256,320,256,128,(w,h)=>{gyps();for(let i=0;i<4;i++){const x=i*64+8,v=[.1,.7,.35,.9][i];col(i*64,64,v);c.fillStyle='#c7ae78';arch(c,x-3,12,54,h,1);c.fillStyle='#fdf0cd';arch(c,x+1,18,46,h,1);c.fillStyle='#171c3b';arch(c,x+6,26,36,h,1);lit(g=>arch(g,x+6,26,36,h-26,1),v,.92);c.fillStyle='#a87d49';c.fillRect(x+6,h-30,36,5);m.fillStyle=`rgb(60,${v*255|0},0)`;m.fillRect(x+6,h-30,36,5)}});
 tile('hWin',512,320,256,128,(w,h)=>{gyps();for(let i=0;i<3;i++){const x=i*85+22,v=[.6,.15,.85][i];col(i*85,86,v);c.fillStyle='#bfa56d';rr(c,x-7,20,56,78,6);c.fillStyle='#f8e8c0';rr(c,x-3,24,48,70,4);c.fillStyle='#8a5b35';rr(c,x+3,30,36,58,2);c.fillStyle='#171c3b';arch(c,x+7,34,28,50,1);lit(g=>arch(g,x+7,34,28,50,1),v);c.fillStyle='#8a5b35';c.fillRect(x+20,34,3,50);m.fillStyle=`rgb(50,${v*255|0},0)`;m.fillRect(x+20,34,3,50)}});
 // ---- Najd: mud, triangles, white tips
 const mud=()=>{wash('#cf9b69','#b9824f');speck(500,['#e2b384','#a06f45','#c58f5e','#8f623c'],.42,2,6);for(let y=26;y<H;y+=34)fill('rgba(110,70,42,.25)',0,y,W,3)};
 const tri=(g,x,y,s)=>{g.beginPath();g.moveTo(x,y-s);g.lineTo(x+s*.9,y+s*.75);g.lineTo(x-s*.9,y+s*.75);g.closePath();g.fill()};
 tile('nWall',0,448,256,128,()=>{mud();fill('#f0dcc0',0,6,W,5);c.fillStyle='#8a5c39';for(let x=16;x<W;x+=24)tri(c,x,24,7)});
 tile('nWin',256,448,256,128,()=>{mud();fill('#f0dcc0',0,6,W,5);for(let i=0;i<3;i++){const x=i*85+43,v=[.2,.85,.5][i];col(i*85,86,v);for(const[a,b,s]of[[0,34,12],[-17,60,12],[0,60,12],[17,60,12],[-8.5,47,0]])if(s){c.fillStyle='#e8c79c';tri(c,x+a,b,s+3);c.fillStyle='#171b38';tri(c,x+a,b,s);lit(g=>tri(g,x+a,b,s),v)}c.fillStyle='#e8c79c';rr(c,x-15,78,30,36,2);c.fillStyle='#171b38';c.fillRect(x-11,82,22,28);lit(g=>g.fillRect(x-11,82,22,28),v);c.fillStyle='#7b4a2b';c.fillRect(x-1.5,82,3,28);m.fillStyle=`rgb(40,${v*255|0},0)`;m.fillRect(x-1.5,82,3,28)}});
 tile('nDoor',512,448,128,128,(w,h)=>{mud();c.fillStyle='#5a3620';c.fillRect(26,18,76,110);c.fillStyle='#8f5a31';c.fillRect(32,24,64,104);const P=['#c9402f','#e2b13c','#2f7c5c','#f1e3c4'];for(let y=0;y<4;y++)for(let x=0;x<3;x++){c.save();c.translate(43+x*21,38+y*25);c.fillStyle=P[(x+y)%4];c.beginPath();c.moveTo(0,-9);c.lineTo(9,0);c.lineTo(0,9);c.lineTo(-9,0);c.fill();c.fillStyle=P[(x+y+2)%4];c.beginPath();c.arc(0,0,3.4,0,7);c.fill();c.restore()}});
 tile('white',576,256,64,64,()=>{fill('#fff2dc');speck(60,['#dcc9a8'],.4,1,4)});
 // ---- Asir: stone rows, quartz, painted frames
 const stone=()=>{fill('#5f544f');for(let y=0,k=0;y<H;y+=11,k++){for(let x=-(k%2)*12-r()*8;x<W;){const w=15+r()*18,t=r();c.fillStyle=['#8a7a6e','#75675e','#9b8a7b','#6a5c55','#857468'][t*5|0];rr(c,x+1,y+1,w-2,9,2);x+=w}if(k%4===3){for(let x=2;x<W;x+=9+r()*5){c.fillStyle=r()<.5?'#fff6ea':'#e4d8cc';rr(c,x,y+2,7,6.5,2)}}}};
 tile('aWall',0,576,256,128,()=>stone());
 tile('aWin',256,576,256,128,()=>{stone();const K=['#d8452f','#e9b93a','#2d8f78','#3468b0'];for(let i=0;i<3;i++){const x=i*85+43,v=[.75,.1,.45][i];col(i*85,86,v);c.fillStyle='#fff7ea';rr(c,x-25,16,50,82,3);for(let q=0;q<9;q++){c.fillStyle=K[(q+i)%4];c.beginPath();c.moveTo(x-23,20+q*8.4);c.lineTo(x-15,24+q*8.4);c.lineTo(x-23,28+q*8.4);c.fill();c.beginPath();c.moveTo(x+23,20+q*8.4);c.lineTo(x+15,24+q*8.4);c.lineTo(x+23,28+q*8.4);c.fill()}c.fillStyle=K[i%4];c.fillRect(x-15,18,30,5);c.fillStyle='#171b38';c.fillRect(x-13,27,26,64);lit(g=>g.fillRect(x-13,27,26,64),v);c.fillStyle='#6b4327';c.fillRect(x-1.5,27,3,64);c.fillRect(x-13,56,26,3);m.fillStyle=`rgb(40,${v*255|0},0)`;m.fillRect(x-1.5,27,3,64);m.fillRect(x-13,56,26,3)}});
 tile('aBand',512,576,256,64,(w,h)=>{fill('#fff7ea');const K=['#d8452f','#e9b93a','#2d8f78','#3468b0','#1e1b2c'];fill(K[4],0,0,w,4);fill(K[4],0,h-4,w,4);for(let x=0,k=0;x<w;x+=32,k++){c.fillStyle=K[k%4];c.beginPath();c.moveTo(x,h-6);c.lineTo(x+16,8);c.lineTo(x+32,h-6);c.fill();c.fillStyle='#fff7ea';c.beginPath();c.moveTo(x+8,h-6);c.lineTo(x+16,30);c.lineTo(x+24,h-6);c.fill();c.fillStyle=K[(k+2)%4];c.beginPath();c.arc(x,14,5,0,7);c.fill()}});
 tile('aDoor',512,640,128,128,(w)=>{stone();c.fillStyle='#fff7ea';c.fillRect(26,16,76,112);c.fillStyle='#2f7c6a';c.fillRect(34,24,60,104);c.fillStyle='#1f5a4d';c.fillRect(63,24,3,104);c.fillStyle='#e9b93a';for(const[x,y]of[[48,50],[80,50],[48,84],[80,84]]){c.save();c.translate(x,y);c.rotate(.785);c.fillRect(-7,-7,14,14);c.restore()}col(0,w,.02)});
 // ---- Red Sea: whitewash, blue shutters, dhows
 const lime=()=>{fill('#f1ece0');speck(380,['#ffffff','#d5cfc2','#e2dbcc','#bfc6c8'],.42,1,6);fill('#9bb8c2',0,H-10,W,10)};
 tile('sWall',0,704,256,128,()=>lime());
 tile('sWin',256,704,256,128,()=>{lime();col(0,86,.3);col(86,84,.05);col(170,86,.8);shutter(28,28,40,60,'#2f6fae',.3);shutter(108,28,40,60,'#2f6fae',.05);shutter(188,28,40,60,'#2f6fae',.8)});
 tile('sDoor',640,640,128,128,(w,h)=>{lime();c.fillStyle='#d8cfbd';arch(c,24,14,80,114);c.fillStyle='#255a92';arch(c,33,24,62,104);c.fillStyle='#3b7fc0';c.fillRect(37,60,25,68);c.fillRect(66,60,25,68);col(0,w,.02);c.fillStyle='#171b38';arch(c,40,31,48,24);lit(g=>arch(g,40,31,48,24),.02)});
 tile('hull',0,832,256,96,(w,h)=>{wash('#9a6337','#4c2c1a');for(let y=0;y<h;y+=13){fill('rgba(40,20,12,.5)',0,y,w,2.5);fill('rgba(255,210,150,.18)',0,y+3,w,2)}fill('#f1e3c8',0,8,w,9);fill('#2f7f9a',0,19,w,7)});
 tile('sail',256,832,128,128,(w,h)=>{wash('#fff6e2','#e0cfac');c.strokeStyle='rgba(120,95,65,.4)';c.lineWidth=2;for(let x=16;x<w;x+=20){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}});
 tile('water',384,832,128,128,()=>{wash('#4fb8c4','#1d6f8c');speck(60,['#bff3f0','#8fe0e2'],.5,3,12)});
 tile('tent',512,832,128,96,(w,h)=>{fill('#2b2430');for(let y=0;y<h;y+=24){fill('#a5372f',0,y,w,8);fill('#f2e4c8',0,y+9,w,3)}});
 const tex=(k,srgb)=>{const t=new THREE.CanvasTexture(k);t.flipY=false;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.colorSpace=THREE.NoColorSpace;return t};
 return{map:tex(C),mask:tex(M),canvas:C,maskCanvas:M};
}
