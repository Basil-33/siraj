// Every wall, door, lattice and cloth is painted here once, on two canvases: the colour, and what is glass or takes the team colour.
import*as THREE from'three';import{rng}from'../sim.js';
const S=1024;export const U={};
export function makeAtlas(){
 const C=Object.assign(document.createElement('canvas'),{width:S,height:S}),M=Object.assign(document.createElement('canvas'),{width:S,height:S}),c=C.getContext('2d'),m=M.getContext('2d'),r=rng(42);
 c.fillStyle='#bbb';c.fillRect(0,0,S,S);m.fillStyle='#000';m.fillRect(0,0,S,S);
 let X=0,Y=0,W=0,H=0;
 const tile=(n,x,y,w,h,f)=>{X=x;Y=y;W=w;H=h;const e=1.5;U[n]=[(x+e)/S,(y+e)/S,(x+w-e)/S,(y+h-e)/S];for(const g of[c,m]){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y)}m.fillStyle='#008000';m.fillRect(0,0,w,h);f(w,h);c.restore();m.restore()};
 const fill=(col,x=0,y=0,w=W,h=H)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const speck=(n,cols,a,s0=1,s1=4)=>{for(let i=0;i<n;i++){c.globalAlpha=a*(.4+r()*.6);c.fillStyle=cols[r()*cols.length|0];const s=s0+r()*(s1-s0);c.fillRect(r()*W-2,r()*H-2,s*(1+r()*2),s)}c.globalAlpha=1};
 const wash=(top,bot)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);c.fillStyle=g;c.fillRect(0,0,W,H)};
 const rr=(g,x,y,w,h,q)=>{g.beginPath();g.roundRect(x,y,w,h,q);g.fill()};
 const arch=(g,x,y,w,h,pt=0)=>{const R=w/2;g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+R*(1+pt*.3));if(pt){g.quadraticCurveTo(x,y+R*.35,x+R,y);g.quadraticCurveTo(x+w,y+R*.35,x+w,y+R*(1+pt*.3))}else g.arc(x+R,y+R,R,Math.PI,0);g.lineTo(x+w,y+h);g.closePath();g.fill()};
 // an opening that fills up: v 0..1 is how late it fills on its floor
 const lit=(draw,v,a=1)=>{m.fillStyle=`rgb(${Math.round(255*a)},${Math.round(v*255)},0)`;draw(m)};
 const col=(x,w,v)=>{m.fillStyle=`rgb(0,${Math.round(v*255)},0)`;m.fillRect(x,0,w,H)};
 // painted wood or cloth in the colour of the team
 const team=(draw,k=1,v=.5)=>{m.fillStyle=`rgb(0,${Math.round(v*255)},${Math.round(255*k)})`;draw(m)};
 const GL='#232a44';
 // ---- white coral plaster and beams of old Jeddah
 const plaster=()=>{fill('#f7f0e1');speck(300,['#fffaf0','#e6dac2','#efe5d0'],.4,1,5);for(const y of[4,H*.54]){fill('#cbb38a',0,y,W,5);fill('#e3d2b0',0,y,W,2);fill('rgba(120,90,60,.16)',0,y+5,W,3)}};
 const shutter=(x,y,w,h,v)=>{c.fillStyle='#d9ccb4';rr(c,x-6,y-6,w+12,h+11,3);c.fillStyle=GL;c.fillRect(x,y,w,h);const L=g=>{g.fillRect(x-3,y-1,w*.29,h+2);g.fillRect(x+w*.75,y-1,w*.29,h+2)};c.fillStyle='#fdfaf4';L(c);c.fillStyle='rgba(60,40,40,.28)';for(let q=y+3;q<y+h;q+=7){c.fillRect(x-3,q,w*.29,2);c.fillRect(x+w*.75,q,w*.29,2)}c.fillStyle='#f3ece0';c.fillRect(x+w*.26,y+h*.46,w*.49,3);lit(g=>{g.fillRect(x+w*.27,y+1,w*.47,h*.44);g.fillRect(x+w*.27,y+h*.5,w*.47,h*.46)},v);team(L,1,v)};
 tile('jWall',0,0,256,128,()=>plaster());
 tile('jWin',256,0,256,128,()=>{plaster();col(0,86,.1);col(86,84,.75);col(170,86,.4);shutter(28,30,40,58,.1);shutter(108,30,40,58,.75);shutter(188,30,40,58,.4)});
 // the wooden bay window, painted in the team colour, with real lattice
 const rawshan=(k)=>(w,h)=>{const L=['#ffffff','#f4efe6','#ffffff'][k],D=['#b3a89a','#a89c8e','#bcb2a4'][k];fill(L);team(g=>g.fillRect(0,0,w,h));speck(90,['#fff','#ddd4c6'],.35,1,3);fill(D,0,0,w,7);fill('#fff',0,7,w,4);
  c.fillStyle=D;for(let x=0;x<w;x+=16){c.beginPath();c.moveTo(x,12);c.lineTo(x+16,12);c.lineTo(x+8,24);c.fill()}
  const n=3,cw=w/n;for(let i=0;i<n;i++){const v=[.15,.8,.45][i];m.fillStyle=`rgb(0,${v*255|0},255)`;m.fillRect(i*cw,0,cw,h);for(let j=0;j<2;j++){const x=i*cw+7,y=30+j*62,ww=cw-14,hh=52;c.fillStyle=D;arch(c,x-3,y-3,ww+6,hh+5,1);c.fillStyle=GL;arch(c,x,y,ww,hh,1);lit(g=>arch(g,x,y,ww,hh,1),v);
   for(const g of[c,m]){g.strokeStyle=g===c?L:`rgb(0,${Math.round(v*255)},255)`;g.lineWidth=3.4;g.save();g.beginPath();g.rect(x,y,ww,hh);g.clip();g.beginPath();for(let q=-hh;q<ww+hh;q+=13){g.moveTo(x+q,y);g.lineTo(x+q+hh,y+hh);g.moveTo(x+q+hh,y);g.lineTo(x+q,y+hh)}g.stroke();g.restore()}}}
  fill(D,0,h-34,w,4);c.fillStyle='#fff';for(let x=8;x<w-8;x+=22)rr(c,x,h-26,16,16,3);c.fillStyle=D;for(let x=8;x<w-8;x+=22){c.beginPath();c.arc(x+8,h-18,4,0,7);c.fill()}fill(D,0,h-5,w,5)};
 tile('jRaw',0,128,192,192,rawshan(0));tile('jRaw2',192,128,192,192,rawshan(1));tile('jRaw3',384,128,192,192,rawshan(2));
 tile('jDoor',512,0,128,128,(w,h)=>{plaster();c.fillStyle='#e2d3b5';arch(c,22,14,84,114,1);const D=g=>{g.fillRect(36,60,27,68);g.fillRect(65,60,27,68)};c.fillStyle='#8a6a4c';arch(c,32,26,64,102,1);c.fillStyle='#fbf6ee';D(c);c.fillStyle='rgba(50,30,30,.3)';for(let y=68;y<h;y+=14)for(const x of[42,54,72,84]){c.beginPath();c.arc(x,y,2.6,0,7);c.fill()}col(0,w,.02);team(D);c.fillStyle=GL;arch(c,38,32,52,24,1);lit(g=>arch(g,38,32,52,24,1),.02)});
 // ---- roofs: tiles in the team colour, a woven rug
 tile('roof',640,0,128,128,(w,h)=>{fill('#fbf8f2');team(g=>g.fillRect(0,0,w,h));c.fillStyle='rgba(60,40,50,.13)';for(let y=0;y<h;y+=32)for(let x=(y/32%2)*16-16;x<w;x+=32){c.fillRect(x,y,2.5,32);c.fillRect(x,y,32,2.5)}c.strokeStyle='rgba(50,30,40,.24)';c.lineWidth=11;c.strokeRect(0,0,w,h)});
 tile('rug',768,0,128,128,(w,h)=>{fill('#fbf8f2');team(g=>g.fillRect(0,0,w,h));c.strokeStyle='rgba(50,30,40,.24)';c.lineWidth=11;c.strokeRect(0,0,w,h);const Z=(g,k)=>{g.fillStyle=k;g.fillRect(20,28,88,72)};Z(c,'#fff6e2');Z(m,'rgb(0,128,0)');const D=g=>{g.fillRect(27,35,74,58)};c.fillStyle='#fff';D(c);team(D);for(let i=0;i<4;i++)for(const[g,a,b]of[[c,'#fff6e2','#fff'],[m,'rgb(0,128,0)','rgb(0,128,255)']]){g.save();g.translate(39.5+i*16.5,64);g.rotate(.785);g.fillStyle=a;g.fillRect(-8,-8,16,16);g.fillStyle=b;g.fillRect(-4,-4,8,8);g.restore()}});
 tile('mud',896,0,128,128,()=>{fill('#e6bf92');speck(300,['#f2d2a8','#d3a775','#dcb486'],.45,2,7)});
 tile('cloth',576,128,64,64,(w,h)=>{fill('#ffffff');fill('rgba(0,0,0,.10)',0,h-8,w,8)});
 tile('stripe',0,960,128,64,(w,h)=>{fill('#fffdf6');const L=g=>{for(let x=0;x<w;x+=32)g.fillRect(x,0,16,h)};c.fillStyle='#fff';L(c);team(L);fill('rgba(0,0,0,.10)',0,h-7,w,7)});
 tile('plain',640,128,64,64,()=>{fill('#fff');speck(60,['#e6e6e6','#d4d4d4'],.35,1,4)});
 tile('wood',704,128,64,128,(w,h)=>{fill('#b98a5e');for(let x=0;x<w;x+=16){fill('#96693f',x,0,3,h);fill('#cfa273',x+3,0,2,h)}speck(50,['#a37548','#d9b084'],.4,1,3)});
 tile('glow',576,192,64,64,(w,h)=>{fill('#e9e2d4');m.fillStyle='#ff0000';m.fillRect(0,0,w,h)});
 tile('brass',640,192,64,64,(w,h)=>{wash('#ffe08a','#d99a34');speck(50,['#fff3c4','#b57a24'],.35,1,3)});
 tile('leaf',768,128,64,128,(w,h)=>{wash('#a9cf74','#5d9a5c');c.strokeStyle='#dff0ae';c.lineWidth=3;c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.stroke();c.strokeStyle='rgba(50,100,60,.45)';c.lineWidth=2;for(let y=4;y<h;y+=9){c.beginPath();c.moveTo(w/2,y);c.lineTo(0,y+14);c.moveTo(w/2,y);c.lineTo(w,y+14);c.stroke()}});
 tile('bark',832,128,64,128,(w,h)=>{fill('#b08a64');for(let y=0;y<h;y+=14){c.fillStyle='#8a6440';for(let x=(y/14%2)*8-8;x<w;x+=16){c.beginPath();c.moveTo(x,y);c.lineTo(x+16,y);c.lineTo(x+8,y+11);c.fill()}}speck(40,['#c9a57c'],.4,1,3)});
 tile('rock',896,128,128,128,()=>{fill('#c4b9ab');speck(220,['#d9cfc2','#aa9e90','#b7ab9d'],.5,3,14)});
 // ---- Al-Ahsa: gypsum arches
 const gyps=()=>{fill('#f9efd4');speck(320,['#fffaea','#e8d9b2','#f1e4c4'],.4,1,5)};
 tile('hWall',0,320,256,128,()=>{gyps();fill('#e2d0a2',0,0,W,5);const L=g=>{for(let x=6;x<W;x+=22){g.save();g.translate(x+8,20);g.rotate(.785);g.fillRect(-5,-5,10,10);g.restore()}};c.fillStyle='#fff';L(c);team(L);fill('#e2d0a2',0,33,W,3)});
 tile('hArch',256,320,256,128,(w,h)=>{gyps();for(let i=0;i<4;i++){const x=i*64+8,v=[.1,.7,.35,.9][i];col(i*64,64,v);const A=g=>arch(g,x-3,12,54,h,1);c.fillStyle='#fff';A(c);team(A,1,v);c.fillStyle='#fffaf0';arch(c,x+2,19,44,h,1);m.fillStyle=`rgb(0,${v*255|0},0)`;arch(m,x+2,19,44,h,1);c.fillStyle=GL;arch(c,x+6,26,36,h,1);lit(g=>arch(g,x+6,26,36,h-26,1),v);c.fillStyle='#d9b27c';c.fillRect(x+6,h-30,36,5);m.fillStyle=`rgb(0,${v*255|0},0)`;m.fillRect(x+6,h-30,36,5)}});
 tile('hWin',512,320,256,128,(w,h)=>{gyps();for(let i=0;i<3;i++){const x=i*85+22,v=[.6,.15,.85][i];col(i*85,86,v);const A=g=>rr(g,x-7,20,56,78,6);c.fillStyle='#fff';A(c);team(A,1,v);c.fillStyle='#fffaf0';rr(c,x-2,25,46,68,4);m.fillStyle=`rgb(0,${v*255|0},0)`;rr(m,x-2,25,46,68,4);c.fillStyle='#d9b27c';rr(c,x+3,30,36,58,2);c.fillStyle=GL;arch(c,x+7,34,28,50,1);lit(g=>arch(g,x+7,34,28,50,1),v);c.fillStyle='#d9b27c';c.fillRect(x+20,34,3,50);m.fillStyle=`rgb(0,${v*255|0},0)`;m.fillRect(x+20,34,3,50)}});
 // ---- Najd: mud, triangles, white tips
 const mud=()=>{wash('#efcda2','#e2b887');speck(360,['#f6dab6','#d3a574','#e6bf92'],.42,2,6);for(let y=26;y<H;y+=34)fill('rgba(150,100,60,.16)',0,y,W,3)};
 const tri=(g,x,y,s)=>{g.beginPath();g.moveTo(x,y-s);g.lineTo(x+s*.9,y+s*.75);g.lineTo(x-s*.9,y+s*.75);g.closePath();g.fill()};
 const band=()=>{const B=g=>g.fillRect(0,0,W,10);c.fillStyle='#fff';B(c);team(B);fill('#fff4dc',0,10,W,4)};
 tile('nWall',0,448,256,128,()=>{mud();band();const T=g=>{for(let x=16;x<W;x+=24)tri(g,x,28,7)};c.fillStyle='#fff';T(c);team(T)});
 tile('nWin',256,448,256,128,()=>{mud();band();for(let i=0;i<3;i++){const x=i*85+43,v=[.2,.85,.5][i];col(i*85,86,v);const B=g=>g.fillRect(i*85,0,86,10);team(B,1,v);for(const[a,b,s]of[[0,34,12],[-17,60,12],[0,60,12],[17,60,12],[-8.5,47,0]])if(s){c.fillStyle='#fff4dc';tri(c,x+a,b,s+3.5);c.fillStyle=GL;tri(c,x+a,b,s);lit(g=>tri(g,x+a,b,s),v)}const D=g=>rr(g,x-15,78,30,36,2);c.fillStyle='#fff';D(c);team(D,1,v);c.fillStyle=GL;c.fillRect(x-11,82,22,28);lit(g=>g.fillRect(x-11,82,22,28),v);c.fillStyle='#fff';c.fillRect(x-1.5,82,3,28);m.fillStyle=`rgb(0,${v*255|0},255)`;m.fillRect(x-1.5,82,3,28)}});
 tile('nDoor',512,448,128,128,(w,h)=>{mud();c.fillStyle='#8a5c36';c.fillRect(26,18,76,110);const D=g=>g.fillRect(32,24,64,104);c.fillStyle='#fdf6ea';D(c);team(D);for(let y=0;y<4;y++)for(let x=0;x<3;x++)for(const[g,a,b]of[[c,'#fff4dc','#fff'],[m,'rgb(0,128,0)','rgb(0,128,255)']]){g.save();g.translate(43+x*21,38+y*25);g.fillStyle=a;g.beginPath();g.moveTo(0,-9);g.lineTo(9,0);g.lineTo(0,9);g.lineTo(-9,0);g.fill();g.fillStyle=b;g.beginPath();g.arc(0,0,3.4,0,7);g.fill();g.restore()}});
 tile('white',576,256,64,64,()=>{fill('#fffaf0');speck(50,['#ece2d0'],.4,1,4)});
 // ---- Asir: stone rows, quartz, painted frames
 const stone=()=>{fill('#a2958a');for(let y=0,k=0;y<H;y+=11,k++){for(let x=-(k%2)*12-r()*8;x<W;){const w=15+r()*18,t=r();c.fillStyle=['#cbbfb2','#bdb0a3','#d8cdc1','#b3a698','#c5b8aa'][t*5|0];rr(c,x+1,y+1,w-2,9,2);x+=w}if(k%4===3){for(let x=2;x<W;x+=9+r()*5){c.fillStyle='#fffdf8';rr(c,x,y+2,7,6.5,2)}}}};
 tile('aWall',0,576,256,128,()=>stone());
 tile('aWin',256,576,256,128,()=>{stone();for(let i=0;i<3;i++){const x=i*85+43,v=[.75,.1,.45][i];col(i*85,86,v);c.fillStyle='#fffaf0';rr(c,x-26,15,52,84,3);const T=g=>{g.beginPath();for(let q=0;q<5;q++){const y=20+q*15.6;g.moveTo(x-24,y);g.lineTo(x-15,y+7.8);g.lineTo(x-24,y+15.6);g.moveTo(x+24,y);g.lineTo(x+15,y+7.8);g.lineTo(x+24,y+15.6)}g.fill();g.fillRect(x-15,18,30,6)};c.fillStyle='#fff';T(c);team(T,1,v);c.fillStyle=GL;c.fillRect(x-13,27,26,64);lit(g=>g.fillRect(x-13,27,26,64),v);c.fillStyle='#fffaf0';c.fillRect(x-1.5,27,3,64);c.fillRect(x-13,56,26,3);m.fillStyle=`rgb(0,${v*255|0},0)`;m.fillRect(x-1.5,27,3,64);m.fillRect(x-13,56,26,3)}});
 // the wall painting of the south: triangles in the team colour, black line, small bright diamonds
 tile('aBand',512,576,256,64,(w,h)=>{fill('#fffaf0');fill('#2b2438',0,0,w,4);fill('#2b2438',0,h-4,w,4);const T=g=>{g.beginPath();for(let x=0;x<w;x+=32){g.moveTo(x,h-6);g.lineTo(x+16,8);g.lineTo(x+32,h-6)}g.fill()};c.fillStyle='#fff';T(c);team(T);for(let x=0;x<w;x+=32){c.fillStyle='#fffaf0';m.fillStyle='rgb(0,128,0)';for(const g of[c,m]){g.beginPath();g.moveTo(x+8,h-6);g.lineTo(x+16,30);g.lineTo(x+24,h-6);g.fill()}c.fillStyle='#ffcf3a';m.fillStyle='rgb(0,128,0)';for(const g of[c,m]){g.beginPath();g.arc(x,15,5,0,7);g.fill()}}});
 tile('aDoor',512,640,128,128,(w)=>{stone();c.fillStyle='#fffaf0';c.fillRect(26,16,76,112);const D=g=>g.fillRect(34,24,60,104);c.fillStyle='#fff';D(c);col(0,w,.02);team(D,1,.02);c.fillStyle='rgba(30,20,40,.35)';c.fillRect(63,24,3,104);for(const[x,y]of[[48,50],[80,50],[48,84],[80,84]])for(const[g,k]of[[c,'#ffcf3a'],[m,'rgb(0,5,0)']]){g.save();g.translate(x,y);g.rotate(.785);g.fillStyle=k;g.fillRect(-7,-7,14,14);g.restore()}});
 // ---- Red Sea: whitewash, shutters in the team colour, dhows
 const lime=()=>{fill('#fcf9f2');speck(260,['#ffffff','#ece6da','#f2ece0'],.42,1,6);fill('#d3e2e6',0,H-10,W,10)};
 tile('sWall',0,704,256,128,()=>lime());
 tile('sWin',256,704,256,128,()=>{lime();col(0,86,.3);col(86,84,.05);col(170,86,.8);shutter(28,28,40,60,.3);shutter(108,28,40,60,.05);shutter(188,28,40,60,.8)});
 tile('sDoor',640,640,128,128,(w,h)=>{lime();c.fillStyle='#e6dcc8';arch(c,24,14,80,114);const D=g=>{g.fillRect(37,60,25,68);g.fillRect(66,60,25,68)};c.fillStyle='#fff';arch(c,33,24,62,104);col(0,w,.02);team(g=>arch(g,33,24,62,104),1,.02);c.fillStyle='rgba(20,20,60,.18)';D(c);c.fillStyle=GL;arch(c,40,31,48,24);lit(g=>arch(g,40,31,48,24),.02)});
 tile('hull',0,832,256,96,(w,h)=>{wash('#c98d56','#8a5630');for(let y=0;y<h;y+=13){fill('rgba(80,44,20,.35)',0,y,w,2.5);fill('rgba(255,226,180,.3)',0,y+3,w,2)}fill('#fff6e2',0,8,w,9);const L=g=>g.fillRect(0,19,w,9);c.fillStyle='#fff';L(c);team(L)});
 tile('sail',256,832,128,128,(w,h)=>{wash('#ffffff','#f0e6d0');c.strokeStyle='rgba(150,125,90,.35)';c.lineWidth=2;for(let x=16;x<w;x+=20){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}});
 tile('water',384,832,128,128,()=>{wash('#8fe0ea','#4fb4d4');speck(60,['#dffcff','#b4eef4'],.5,3,12)});
 tile('tent',512,832,128,96,(w,h)=>{fill('#3a2f3c');for(let y=0;y<h;y+=24){fill('#fff',0,y,w,8);m.fillStyle='rgb(0,128,255)';m.fillRect(0,y,w,8);fill('#f2e4c8',0,y+9,w,3)}});
 const tex=k=>{const t=new THREE.CanvasTexture(k);t.flipY=false;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.colorSpace=THREE.NoColorSpace;return t};
 return{map:tex(C),mask:tex(M),canvas:C,maskCanvas:M};
}
