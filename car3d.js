import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const GLB='modelos/gt3rs.glb', GLB_ROT=0; // si tu modelo sale de lado, prueba GLB_ROT=Math.PI/2
const sec=document.getElementById('escena'),stage=sec.querySelector('.stage'),text=document.getElementById('sceneText'),cv=document.getElementById('gl'),zero=document.getElementById('zero');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;
const sc=new THREE.Scene();
sc.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(40,1,.1,100);
const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(4,6,3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-16,right:16,top:8,bottom:-8,far:30});sun.shadow.camera.updateProjectionMatrix();sc.add(sun);

// carretera con rayas que se mueven
sc.fog=new THREE.Fog(0xd6a46a,12,75);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshStandardMaterial({color:0x3f6b4f,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.02;sc.add(ground);
const road=new THREE.Mesh(new THREE.PlaneGeometry(400,12),new THREE.MeshStandardMaterial({color:0x2a2a2a,roughness:.9}));
road.rotation.x=-Math.PI/2;road.receiveShadow=true;sc.add(road);
const SPEED=20,RANGE=120,movers=[];
for(let i=0;i<40;i++){const d=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.14),new THREE.MeshBasicMaterial({color:0xeeeeee}));d.rotation.x=-Math.PI/2;d.position.set(i*3-60,.01,0);sc.add(d);movers.push(d)}
for(let i=0;i<20;i++){const t=new THREE.Group(),h=1.5+(i*7%4)*.4;
  const tr=new THREE.Mesh(new THREE.CylinderGeometry(.1,.14,.8,8),new THREE.MeshStandardMaterial({color:0x5b3a29}));tr.position.y=.4;
  const co=new THREE.Mesh(new THREE.ConeGeometry(.7,h,10),new THREE.MeshStandardMaterial({color:0x2f7d4f}));co.position.y=.8+h/2;t.add(tr,co);
  t.position.set(i*6-60,0,(i%2?1:-1)*(7+(i*7%5)));sc.add(t);movers.push(t)}

// ---- Porsche 911 GT3 RS procedural (se sustituye si existe modelos/gt3rs.glb) ----
const car=new THREE.Group();sc.add(car);
const cRed=new THREE.Color(0xd1495b),cTeal=new THREE.Color(0x00a6a6);
const paint=new THREE.MeshPhysicalMaterial({color:cRed,metalness:.6,roughness:.25,clearcoat:1,clearcoatRoughness:.05});
const dark=new THREE.MeshStandardMaterial({color:0x111111,roughness:.35,metalness:.5});
const glass=new THREE.MeshPhysicalMaterial({color:0x080c10,roughness:.05,metalness:.3,clearcoat:1});
const rimM=new THREE.MeshStandardMaterial({color:0xc9c9c9,metalness:1,roughness:.2});
function ext(pts,w,mat,b){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],0)),true,'catmullrom',.5);
  const s=new THREE.Shape(c.getPoints(90).map(p=>new THREE.Vector2(p.x,p.y)));
  const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:6});g.translate(0,0,-w/2);
  const m=new THREE.Mesh(g,mat);m.castShadow=true;return m}
const box=(x,y,z,w,h,d,mat,p)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);p.add(m);return m};
const proc=new THREE.Group();car.add(proc);
proc.add(ext([[-2.28,.35],[-2.25,.8],[-1.7,1],[-1,1.24],[0,1.32],[.75,1.06],[1.6,.8],[2.2,.62],[2.3,.42],[2.1,.26],[1.4,.22],[-1.4,.22],[-2.1,.26]],1.75,paint,.06));
proc.add(ext([[-1.05,1.1],[-.4,1.26],[.3,1.29],[.7,1.07],[-.2,1.05]],1.95,glass,.01));
const wing=box(-2.2,1.4,0,.45,.04,1.9,dark,proc);wing.rotation.z=.08;
[-.95,.95].forEach(z=>box(-2.2,1.3,z,.5,.3,.03,dark,proc));
[-.55,.55].forEach(z=>box(-2.12,1.2,z,.05,.32,.04,dark,proc));
box(2.3,.17,0,.5,.04,1.8,dark,proc);
box(-2.3,.8,0,.03,.05,1.5,new THREE.MeshBasicMaterial({color:0xff2030}),proc);
[-.55,.55].forEach(z=>{const l=new THREE.Mesh(new THREE.SphereGeometry(.1,16,16),new THREE.MeshBasicMaterial({color:0xffffff}));l.position.set(2.18,.58,z);l.scale.set(.6,1,1.4);proc.add(l)});
let wheels=[];
[[1.25,.92],[1.25,-.92],[-1.25,.92],[-1.25,-.92]].forEach(([x,z])=>{
  const w=new THREE.Group();w.position.set(x,.36,z);
  const t=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.32,32),dark);t.rotation.x=Math.PI/2;w.add(t);
  const r=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.34,32),rimM);r.rotation.x=Math.PI/2;w.add(r);
  for(let i=0;i<5;i++){const s=box(0,0,0,.05,.46,.36,dark,w);s.rotation.z=i*Math.PI/5}
  proc.add(w);wheels.push(w)});

// ---- modelos reales: Porsche (sale) y Tesla (entra) ----
const GLB_T='modelos/tesla.glb',GLB_ROT_T=0; // Tesla: si sale de lado o al revés, prueba Math.PI/2 o Math.PI
const tesla=new THREE.Group();tesla.visible=false;sc.add(tesla);let wheelsT=[],teslaOK=false;
function prep(m,rot,len){ // alinea con la carretera (eje largo = X, morro hacia +X), escala y apoya en el suelo
  m.updateMatrixWorld(true);const P=[],v=new THREE.Vector3();
  m.traverse(o=>{if(o.isMesh){const pa=o.geometry.attributes.position;for(let i=0;i<pa.count;i+=5){v.fromBufferAttribute(pa,i).applyMatrix4(o.matrixWorld);P.push([v.x,v.y,v.z])}}});
  let mx=0,mz=0;P.forEach(p=>{mx+=p[0];mz+=p[2]});mx/=P.length;mz/=P.length;
  let sxx=0,szz=0,sxz=0;P.forEach(p=>{const dx=p[0]-mx,dz=p[2]-mz;sxx+=dx*dx;szz+=dz*dz;sxz+=dx*dz});
  const al=.5*Math.atan2(2*sxz,sxx-szz),ca=Math.cos(al),sa=Math.sin(al);
  const U=P.map(p=>[(p[0]-mx)*ca+(p[2]-mz)*sa,p[1]]).sort((a,b)=>a[0]-b[0]),q=Math.floor(U.length/4);
  const avg=a=>a.reduce((t,u)=>t+u[1],0)/a.length;
  m.rotation.y=al+(avg(U.slice(0,q))<avg(U.slice(-q))?Math.PI:0)+rot;
  let b=new THREE.Box3().setFromObject(m),s=b.getSize(new THREE.Vector3());m.scale.setScalar(len/Math.max(s.x,s.y,s.z));
  b=new THREE.Box3().setFromObject(m);const c=b.getCenter(new THREE.Vector3());m.position.set(-c.x,-b.min.y,-c.z);
  m.traverse(o=>{if(o.isMesh)o.castShadow=true})}
function findWheels(m,grp,list){
  const under=(o,p)=>{for(let n=o.parent;n;n=n.parent)if(n===p)return true;return false},pick=[];
  m.traverse(o=>{console.log('pieza:',o.name);
    if(/wheel|rim|tyre|tire|llanta|rueda/i.test(o.name)&&!/caliper|brake|disc|pinza|freno|arch|well|fender|guard|liner|cover/i.test(o.name)&&!pick.some(p=>under(o,p)))pick.push(o)});
  pick.forEach(o=>{const bx=new THREE.Box3().setFromObject(o),sz=bx.getSize(new THREE.Vector3()),big=Math.max(sz.x,sz.y,sz.z);
    const rd=[sz.x,sz.y,sz.z].sort((a,b)=>b-a);
    if(big<.45||big>1.0||rd[2]>rd[0]*.7||rd[0]-rd[1]>rd[0]*.25)return; // solo piezas con forma de disco
    console.log('rueda detectada:',o.name);
    const ax=new THREE.Vector3(0,0,1); // el eje de la rueda es el lateral del coche
    const piv=new THREE.Group();piv.position.copy(bx.getCenter(new THREE.Vector3()));grp.add(piv);piv.attach(o);list.push({piv,ax})})}
function findWheelsGeo(m,grp,list){ // detecta ruedas por forma y posición (no depende de los nombres)
  const ms=[];m.traverse(o=>{if(o.isMesh)ms.push(o)});
  ms.forEach(o=>{const bx=new THREE.Box3().setFromObject(o);if(bx.isEmpty())return;
    const sz=bx.getSize(new THREE.Vector3()),c=bx.getCenter(new THREE.Vector3()),rd=[sz.x,sz.y,sz.z].sort((a,b)=>b-a);
    if(rd[0]<.3||rd[0]>1.0||rd[2]>rd[0]*.7||rd[0]-rd[1]>rd[0]*.25)return;   // forma de disco
    if(Math.abs(c.x)<.8||Math.abs(c.z)<.6||c.y<.2||c.y>.5)return;            // en un extremo del eje, a ras de suelo
    const piv=new THREE.Group();piv.position.copy(c);grp.add(piv);piv.attach(o);list.push({piv,ax:new THREE.Vector3(0,0,1)})});
  console.log('piezas de rueda detectadas:',list.length);return list.length}
function atOrigin(grp,fn){ // mide las ruedas con el coche en el origen (si no, se descolocan al girar)
  const p=grp.position.clone(),r=grp.rotation.clone();grp.position.set(0,0,0);grp.rotation.set(0,0,0);grp.updateMatrixWorld(true);
  const n=fn();grp.position.copy(p);grp.rotation.copy(r);return n}
const loader=new GLTFLoader();
loader.load(GLB,g=>{const m=g.scene;prep(m,GLB_ROT,4.57);car.remove(proc);wheels=[];car.add(m);m.updateMatrixWorld(true);atOrigin(car,()=>findWheels(m,car,wheels))},undefined,()=>{});
loader.load(GLB_T,g=>{const m=g.scene;prep(m,GLB_ROT_T,4.75);tesla.add(m);m.updateMatrixWorld(true);atOrigin(tesla,()=>findWheelsGeo(m,tesla,wheelsT)||findWheels(m,tesla,wheelsT));tesla.position.x=-40;tesla.visible=true;teslaOK=true},undefined,()=>console.warn('No se encuentra modelos/tesla.glb'));

// ---- humo ----
const puffs=[];for(let i=0;i<30;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.2,12,12),new THREE.MeshBasicMaterial({color:0x555555,transparent:true}));m.userData={a:i/30*1.8};sc.add(m);puffs.push(m)}
const grey=new THREE.Color(0x555555),green=new THREE.Color(0x66a182),LIFE=1.8;

function resize(){const w=cv.clientWidth,h=cv.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join();
let last=performance.now(),T=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
  const r=sec.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  const p=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight))),t=Math.min(1,Math.max(0,(p-.4)/.3));
  stage.style.setProperty('--sky1',`rgb(${mix([141,141,141],[56,189,248],t)})`);
  const s2=`rgb(${mix([214,164,106],[190,255,214],t)})`;stage.style.setProperty('--sky2',s2);sc.fog.color.set(s2);
  const sw=teslaOK?t:0; // 0 = Porsche, 1 = Tesla
  text.textContent=(teslaOK?sw:t)<.5?'Así circulamos hoy…':'…y así podríamos hacerlo.';
  car.position.x=30*sw**3;car.visible=sw<1;tesla.position.x=-30*(1-sw)**3;tesla.visible=teslaOK&&sw>0;
  if(zero)zero.classList.toggle('on',sw>.92);
  paint.color.lerpColors(cRed,cTeal,t);
  const th=.78*Math.PI-p*.66*Math.PI,R=7.5*Math.max(1,1.5/cam.aspect);
  cam.position.set(Math.cos(th)*R,1.5+Math.sin(p*Math.PI)*1,Math.sin(th)*R);cam.lookAt(0,.7,0);
  const v=SPEED*dt,ang=v/.36,spin=w=>w.piv?w.piv.rotateOnAxis(w.ax,-ang):w.rotation.z-=ang;wheels.forEach(spin);wheelsT.forEach(spin);
  movers.forEach(d=>{d.position.x-=v;if(d.position.x<-60)d.position.x+=RANGE});
  car.position.y=Math.sin(T*22)*.006;car.rotation.z=Math.sin(T*7)*.006;car.rotation.x=Math.sin(T*5)*.004;tesla.position.y=Math.sin(T*20)*.004;
  puffs.forEach(m=>{const u=m.userData;u.a+=dt;if(u.a>LIFE){u.a=0;u.z=(Math.random()-.5)*.25;u.x0=car.position.x}
    const k=u.a/LIFE;m.position.set((u.x0||0)-2.4-k*3,.45+k*1.1,u.z||0);m.scale.setScalar(.3+k*1.6);
    const gone=teslaOK?Math.min(1,sw*2.5):(t>.85?1:0);m.material.opacity=(1-k)*.35*(1-gone);m.material.color.lerpColors(grey,green,teslaOK?0:t)});
  renderer.render(sc,cam)}
requestAnimationFrame(loop);