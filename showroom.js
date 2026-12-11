import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {prep} from './car3d.js';

// Si la cámara no queda en el asiento, ajusta estos números [x, y, z] (x = hacia el morro, y = altura, z = lateral)
const INSIDE=[-0.1,0.82,-0.32], LOOK_IN=[3,0.8,-0.3], MODEL='modelos/tesla.glb', MODEL_ROT=0;

const sec=document.getElementById('inicio'),stage=sec.querySelector('.stage'),cv=document.getElementById('showroom');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const sc=new THREE.Scene();sc.background=new THREE.Color(0x08080a);sc.fog=new THREE.Fog(0x08080a,12,34);
sc.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
const cam=new THREE.PerspectiveCamera(30,1,.05,80);

// suelo brillante (espejo + capa oscura)
const mir=new Reflector(new THREE.PlaneGeometry(80,80),{textureWidth:1024,textureHeight:1024,color:0x777777,clipBias:.003});
mir.rotation.x=-Math.PI/2;sc.add(mir);
const dim=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshStandardMaterial({color:0x0a0a0b,roughness:.35,metalness:.6,transparent:true,opacity:.8}));
dim.rotation.x=-Math.PI/2;dim.position.y=.003;dim.receiveShadow=true;sc.add(dim);

// focos con haz visible
const beamMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vUv;void main(){float a=pow(vUv.y,1.6)*.11;gl_FragColor=vec4(.92,.95,1.,a);}'});
[[0,8,0,0xffffff,420,true],[-6,6,5,0xffffff,260],[6,6,-4,0xcfdcff,260]].forEach(([x,y,z,col,I,sh])=>{
  const s=new THREE.SpotLight(col,I,0,.42,.85,2);s.position.set(x,y,z);s.target.position.set(0,.5,0);sc.add(s,s.target);
  if(sh){s.castShadow=true;s.shadow.mapSize.set(1024,1024);s.shadow.bias=-.0004}
  const d=new THREE.Vector3(-x,.5-y,-z),h=d.length(),r=Math.tan(.42)*h*.85;
  const g=new THREE.CylinderGeometry(.06,r,h,40,1,true);g.translate(0,-h/2,0);
  const b=new THREE.Mesh(g,beamMat);b.position.set(x,y,z);b.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),d.normalize());sc.add(b)});

// polvo en los haces
const N=240,pp=new Float32Array(N*3);for(let i=0;i<N;i++){pp[i*3]=(Math.random()-.5)*10;pp[i*3+1]=Math.random()*6;pp[i*3+2]=(Math.random()-.5)*10}
const dust=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(pp,3)),new THREE.PointsMaterial({size:.025,color:0xffffff,transparent:true,opacity:.35,depthWrite:false}));sc.add(dust);

// coche
const car=new THREE.Group();sc.add(car);
new GLTFLoader().load(MODEL,g=>{const m=g.scene;prep(m,MODEL_ROT,4.75);
  m.traverse(o=>{if(o.isMesh){o.castShadow=true;[].concat(o.material).forEach(t=>{if(t)t.envMapIntensity=.45})}});car.add(m)},undefined,()=>console.warn('No se encuentra '+MODEL));

function resize(){const w=cv.clientWidth,h=cv.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
const S=new THREE.Vector3(0,1.05,9),I=new THREE.Vector3(...INSIDE),L0=new THREE.Vector3(0,.55,0),L1=new THREE.Vector3(...LOOK_IN),pos=new THREE.Vector3(),look=new THREE.Vector3();
let T=0,last=performance.now();
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
  const r=sec.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  const p=cl(-r.top/(r.height-innerHeight)),e=sm(cl((p-.1)/.62)),e2=sm(cl((p-.42)/.3));
  pos.lerpVectors(S,I,e);pos.x+=(mx*1.2+Math.sin(T*.35)*.25)*(1-e);pos.y+=-my*.3*(1-e);
  look.lerpVectors(L0,L1,e2);cam.position.copy(pos);cam.lookAt(look);
  cam.fov=lerp(30,68,e*e);cam.updateProjectionMatrix();
  const a=dust.geometry.attributes.position;for(let i=0;i<N;i++){a.array[i*3+1]+=dt*.05;if(a.array[i*3+1]>6)a.array[i*3+1]=0}a.needsUpdate=true;
  stage.style.setProperty('--hero',1-cl(p/.1));
  stage.style.setProperty('--veil',cl((p-.78)/.18));
  stage.style.setProperty('--msg',cl((p-.84)/.1)*(1-cl((p-.97)/.03)));
  renderer.render(sc,cam)}
requestAnimationFrame(loop);
