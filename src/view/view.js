// The camera, the light pass and everything that is drawn each frame.
import*as THREE from'three';import{makeAtlas}from'./atlas.js';import{W,LF,mistMat,rtShadow}from'./mats.js';import{Stage,SIDE}from'./stage.js';import{Army}from'./army.js';import{Fx}from'./fx.js';import{houseMat}from'./mats.js';
const PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export class View{
 constructor(canvas){const gl=this.gl=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',stencil:false});gl.outputColorSpace=THREE.LinearSRGBColorSpace;gl.autoClear=false;gl.setClearColor(0x0b0d24,1);gl.sortObjects=true;
  this.atlas=makeAtlas();W.uMap.value=this.atlas.map;W.uMask.value=this.atlas.mask;this.shadow=rtShadow();W.uSh.value=this.shadow.depthTexture;
  this.depthMat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,colorWrite:false});
  const m=W.uSun.value,s=this.sun=new THREE.OrthographicCamera(-10.5,10.5,13.5,-13.5,1,60);s.position.copy(m).multiplyScalar(30);s.lookAt(0,0,0);s.updateMatrixWorld();s.updateProjectionMatrix();W.uShM.value.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse);
  this.mist=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mistMat());this.mist.frustumCulled=false;this.ms=new THREE.Scene();this.ms.add(this.mist);this.fc=new THREE.Camera();this.hurt=0;this.edge=[0,0,0,0];
  this.cam=new THREE.PerspectiveCamera(24,1,1,140);this.pose={p:55*PI/180,d:40,z:0,x:0,dy:0};this.vp=new THREE.Matrix4();this.w=this.h=1;this.air=new THREE.Scene();this.top=new THREE.Scene();this.army=new Army(this);this.houseMat=houseMat;this.fx=new Fx(this)}
 size(w,h,dpr){this.w=w;this.h=h;this.dpr=dpr;this.gl.setPixelRatio(dpr);this.gl.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
 load(L,o){if(this.stage)this.stage.dispose();this.fx.clear();this.army.clear();this.stage=new Stage(this,L,o);return this.stage}
 // somebody was hit: red mist at the edges, a little more on the side where it happened. It never covers the middle.
 pain(k,x,z){this.hurt=Math.min(.8,this.hurt+k*(1-this.hurt*.6));if(x===undefined)return;const p=this.project(x,.4,z,{}),u=p.x/this.w,v=p.y/this.h,e=this.edge;e[0]=Math.max(e[0],1-u);e[1]=Math.max(e[1],u);e[2]=Math.max(e[2],v);e[3]=Math.max(e[3],1-v)}
 calmDown(dt){this.hurt=Math.max(0,this.hurt-dt*(.30+.55*this.hurt));for(let i=0;i<4;i++)this.edge[i]*=Math.exp(-dt*1.4)}
 // find the camera that shows the whole map between the two bars
 fit(top,bot,o={}){const w=this.w,h=this.h,free=h-top-bot,N=this.stage?this.stage.L.nodes:[],ax=Math.max(3.1,...N.map(n=>Math.abs(n.x)+1.24)),zz=N.map(n=>n.z),lo0=Math.min(-3.6,...zz),hi0=Math.max(3.6,...zz),X=o.x||Math.min(4.95,ax),z0=o.z0??lo0-.75,z1=o.z1??hi0+1.35,hh=o.hh??1.75,mz=(z0+z1)/2,PTS=N.length?N.flatMap(n=>[[Math.min(4.95,Math.abs(n.x)+1.2),0,n.z+1.32],[Math.min(4.95,Math.abs(n.x)+1.05),1.2,n.z],[n.x,2.62,n.z-.2]]).concat([[Math.min(X,3.4),0,mz]]):[[X,0,z1],[X,hh*.5,z1],[X,0,z0],[X,hh,z0]],cam=this.cam,v=new THREE.Vector3();cam.fov=o.fov||24;cam.clearViewOffset();cam.updateProjectionMatrix();
  const ext=(p,d)=>{this.put({p,d,z:mz,x:0,dy:0});let x=0,a=9,b=-9;for(const q of PTS){v.set(...q).project(cam);x=Math.max(x,Math.abs(v.x));a=Math.min(a,v.y);b=Math.max(b,v.y)}return[x,a,b]};
  let best=null;for(let deg=o.p0||47;deg<=(o.p1||56);deg+=1){const p=deg*PI/180;let lo=o.near||21,hi=130;for(let i=0;i<26;i++){const d=(lo+hi)/2,[x,a,b]=ext(p,d);if(x<=1&&(b-a)/2*h<=free)hi=d;else lo=d}const[x,a,b]=ext(p,hi),score=x*x+((b-a)/2*h/free)-Math.abs(deg-54)*.008;if(!best||score>best.s)best={s:score,p,d:hi,a,b}}
  const mid=(best.a+best.b)/2,want=1-(top+free/2)/h*2;return{p:best.p,d:best.d,z:mz,x:0,dy:(want-mid)*h/2}}
 put(q){const c=this.cam;this.pose=q;const lx=q.x||0,ly=q.y||0;const yw=q.yaw||0,cp=Math.cos(q.p)*q.d;c.position.set(lx+Math.sin(yw)*cp,ly+Math.sin(q.p)*q.d,q.z+Math.cos(yw)*cp);c.up.set(0,1,0);c.lookAt(lx,ly,q.z);if(q.dy)c.setViewOffset(this.w,this.h,0,q.dy,this.w,this.h);else if(c.view&&c.view.enabled)c.clearViewOffset();c.updateMatrixWorld();c.updateProjectionMatrix();this.vp.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);W.uEye.value.copy(c.position)}
 project(x,y,z,o={}){const e=this.vp.elements,q=e[3]*x+e[7]*y+e[11]*z+e[15];o.x=((e[0]*x+e[4]*y+e[8]*z+e[12])/q*.5+.5)*this.w;o.y=(.5-(e[1]*x+e[5]*y+e[9]*z+e[13])/q*.5)*this.h;o.w=q;return o}
 // where a finger touches the ground (height y)
 ground(px,py,y=0){const v=new THREE.Vector3(px/this.w*2-1,1-py/this.h*2,.5).unproject(this.cam),c=this.cam.position,t=(y-c.y)/(v.y-c.y);return{x:c.x+(v.x-c.x)*t,z:c.z+(v.z-c.z)*t}}
 render(time){const gl=this.gl,s=this.stage;W.uTime.value=time;if(!s)return;s.bake();const f=W.uFog.value;gl.setClearColor(new THREE.Color(Math.pow(f.r,.4545),Math.pow(f.g,.4545),Math.pow(f.b,.4545)),1);gl.clear();gl.render(s.scene,this.cam);gl.render(this.air,this.cam);gl.render(this.top,this.cam);
  if(this.hurt>.015){const u=this.mist.material.uniforms;u.uA.value=1-(1-this.hurt)**1.6;u.uE.value.set(...this.edge);u.uR.value=this.w/this.h;gl.render(this.ms,this.fc)}}
}
