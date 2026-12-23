import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const MAT=(color,metalness=.25,roughness=.38)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
function box(g,m,x,y,z,w,h,d){const p=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);p.position.set(x,y,z);g.add(p);return p;}
function instancedBoxes(g,m,items,w,h,d){
 const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(w,h,d),m,items.length);const mat=new THREE.Matrix4();
 items.forEach(([x,y,z],i)=>{mesh.setMatrixAt(i,mat.makeTranslation(x,y,z));});mesh.instanceMatrix.needsUpdate=true;g.add(mesh);return mesh;
}
function cylinder(g,m,x,y,z,r,h){const p=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,24),m);p.position.set(x,y,z);g.add(p);return p;}
function tube(g,mat,pts,r=.055){
 const curve=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'centripetal');
 const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,40,r,8,false),mat);g.add(mesh);return curve;
}
// Batch immobile room geometry by material. No moving fan or selectable part
// joins the batch, keeping raycast and animation behavior independent.
function batchRoom(group){
 group.updateMatrixWorld(true);
 const buckets=new Map();
 for(const mesh of [...group.children]){
  if(!mesh.isMesh||mesh.isInstancedMesh)continue;
  if(!buckets.has(mesh.material))buckets.set(mesh.material,[]);
  const geo=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();
  geo.applyMatrix4(mesh.matrix);buckets.get(mesh.material).push(geo);
  group.remove(mesh);mesh.geometry.dispose();
 }
 for(const [material,geos] of buckets){
  const merged=mergeGeometries(geos);geos.forEach(g=>g.dispose());
  if(merged)group.add(new THREE.Mesh(merged,material));
 }
}
function sign(group,lines,x,y,z,w,h){
 const c=document.createElement('canvas');c.width=512;c.height=256;
 const ctx=c.getContext('2d');if(!ctx)return;
 ctx.fillStyle='#18272f';ctx.fillRect(0,0,512,256);
 ctx.fillStyle='#a7d8dc';ctx.fillRect(0,0,512,12);
 ctx.font='600 30px system-ui';ctx.fillText(lines[0],30,58);
 ctx.font='bold 64px system-ui';ctx.fillStyle='#f2f5e9';ctx.fillText(lines[1],30,137);
 ctx.font='500 23px system-ui';ctx.fillStyle='#c3d5d9';ctx.fillText(lines[2],30,195);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));mesh.position.set(x,y,z);group.add(mesh);
}
// The player stands at the equipment in a service alcove, not above a diorama.
function room(world){
 const scene=new THREE.Group();world.add(scene);
 const concrete=MAT(0x283039,.05,.93),wall=MAT(0x303b44,.08,.85),trim=MAT(0x111b22,.35,.65),metal=MAT(0x4e626d,.6,.45);
 const floor=box(scene,concrete,0,-.85,0,24,.2,18);
 box(scene,wall,0,3,-3.5,17,8,.2);box(scene,wall,-8.5,3,1, .2,8,12);box(scene,wall,8.5,3,1,.2,8,12);
 // Concrete seams and wall dado, behind the equipment.
 instancedBoxes(scene,trim,Array.from({length:9},(_,i)=>[-8+i*2,-.735,0]),.018,.012,17);
 instancedBoxes(scene,trim,Array.from({length:9},(_,i)=>[0,-.735,-8+i*2]),17,.012,.018);
 box(scene,trim,0,-.39,-3.35,17,.7,.13);
 box(scene,metal,0,2.65,-3.34,17,.035,.12);
 // Utility conduit, disconnect enclosures and a service-door frame.
 const pipe=MAT(0x818c8c,.6,.4);
 tube(scene,pipe,[[-7.2,3.5,-3.15],[-7.2,3.9,-3.15],[0,3.9,-3.15],[6.4,3.9,-3.15],[6.4,2.2,-3.15]],.045);
 for(let x=-6;x<=6;x+=3)box(scene,trim,x,3.9,-3.13,.13,.23,.12);
 for(const x of [-5.4,5.5]){
  box(scene,trim,x,1.55,-3.18,1.05,3.8,.24);box(scene,metal,x,1.55,-3.00,.88,3.55,.16);
  box(scene,trim,x+.28,1.1,-2.9,.06,.35,.06);
  for(let j=0;j<5;j++)box(scene,trim,x,2.7-j*.12,-2.90,.62,.035,.025);
 }
 // Steel shelf and supplies at the outer edges. Keep the diagnostic rig unobscured.
 const carton=MAT(0x6f6251,.05,.85),can=MAT(0x454f54,.05,.85);
 for(const x of [-6.1,6.1]){
  for(const x2 of [-.8,.8])for(const z of [-2.7,-1.7])box(scene,metal,x+x2,.85,z,.07,3.35,.07);
  for(const y of [-.55,.55,1.8,2.5])box(scene,trim,x,y,-2.16,1.8,.08,1.18);
  for(let j=0;j<3;j++){box(scene,j%2?carton:can,x-.55+j*.55,.85,-2.15,.46,.48,.56);}
 }
 const fixture=MAT(0xa6d2df,.1,.55);fixture.emissive.set(0x95c3ce);fixture.emissiveIntensity=.5;
 for(const x of [-3.3,3.3]){box(scene,trim,x,4.9,-.6,3.7,.15,.38);box(scene,fixture,x,4.80,-.6,3.5,.04,.3);}
 // Local task light along the back of the bench.
 box(scene,trim,0,2.97,-2.15,8.6,.13,.33);box(scene,fixture,0,2.87,-2.05,8.05,.055,.22);
 batchRoom(scene);sign(scene,['NORTH MARKET','COLD ROOM 01','RESTRICTED SERVICE AREA'],0,2.12,-3.35,2.2,1.1);
}
function machine(scene){
 const steel=MAT(0x64778a,.8,.35),dark=MAT(0x182733,.65,.4),black=MAT(0x202c36,.35,.46),silver=MAT(0xa0b2bf,.8,.28),copper=MAT(0xb66e40,.72,.36);
 const low=MAT(0x3c8bb9,.65,.35),high=MAT(0xb67938,.65,.35);
 const desk=new THREE.Group();scene.add(desk);
 box(desk,dark,0,-.13,0,8.4,.26,4.5);
 box(desk,steel,0,.025,0,8.2,.06,4.3);
 // Closed lower equipment cabinet, with a recessed toe kick.
 box(desk,black,0,-.45,0,8.15,.58,4.12);box(desk,dark,0,-.4,2.09,8.14,.38,.06);
 for(const x of [-2.7,0,2.7])box(desk,silver,x,-.31,2.14,.45,.045,.065);
 for(const x of [-3.7,3.7])for(const z of [-1.85,1.85])box(desk,black,x,-.35,z,.35,.45,.35);
 const groups={},fans=[],paths=[];
 const station=(id,x,z)=>{const g=new THREE.Group();g.position.set(x,0,z);g.userData.component=id;groups[id]=g;desk.add(g);return g;};
 const coil=(id,x,z,col)=>{
  const g=station(id,x,z);
  box(g,dark,0,1.1,0,2.05,2.15,.48);
  box(g,black,0,1.09,.26,1.83,1.92,.10);
  instancedBoxes(g,silver,Array.from({length:21},(_,i)=>[-.85+i*.085,1.1,.33]),.025,1.82,.13);
  instancedBoxes(g,col,Array.from({length:7},(_,i)=>[0,.32+i*.26,.43]),1.69,.045,.07);
  for(const px of [-1,1])box(g,steel,px,1.1,0,.10,2.23,.59);
  const shroud=cylinder(g,dark,0,1.1,.56,.82,.10);shroud.rotation.x=Math.PI/2;
  const disc=cylinder(g,black,0,1.1,.64,.73,.10);disc.rotation.x=Math.PI/2;
  const rot=new THREE.Group();rot.position.set(0,1.1,.72);g.add(rot);fans.push({id,rot});
  for(let j=0;j<5;j++){const b=box(rot,silver,0,.39,0,.21,.59,.045);b.rotation.z=-.3;const pivot=new THREE.Group();rot.remove(b);pivot.add(b);pivot.rotation.z=j*2*Math.PI/5;rot.add(pivot);}
  const hub=cylinder(g,steel,0,1.1,.77,.16,.10);hub.rotation.x=Math.PI/2;
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.83,.028,7,36),silver);rim.position.set(0,1.1,.70);g.add(rim);
  box(g,dark,0,.06,0,2.25,.10,.8);
  batchRoom(g);return g;
 };
 coil('evaporator',-2.65,-.8,low);coil('condenser',2.65,-.8,high);
 const comp=station('compressor',0,.67);
 box(comp,steel,0,.12,0,1.65,.16,1.2);
 const shell=cylinder(comp,black,0,.88,0,.64,1.25);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(.64,24,12),black);crown.position.y=1.42;crown.scale.y=.46;comp.add(crown);
 const seam=new THREE.Mesh(new THREE.TorusGeometry(.641,.045,8,32),steel);seam.rotation.x=Math.PI/2;seam.position.y=.8;comp.add(seam);
 box(comp,dark,.45,.79,.47,.45,.40,.23);
 box(comp,silver,-.19,.93,.631,.52,.25,.025);
 for(let i=0;i<4;i++)box(comp,black,-.19,.87+i*.038,.652,.40,.009,.008);
 for(const x of [-.6,.6])cylinder(comp,steel,x,.22,0,.085,.1);
 batchRoom(comp);
 const drier=station('drier',1.68,1.35);
 const capsule=cylinder(drier,copper,0,.43,0,.17,.78);capsule.rotation.z=Math.PI/2;
 for(const x of [-.44,.44]){const p=cylinder(drier,silver,x,.43,0,.13,.10);p.rotation.z=Math.PI/2;}
 box(drier,black,0,.17,0,.25,.22,.32);
 batchRoom(drier);
 const ctrl=station('control',-2.15,1.28);box(ctrl,dark,0,.5,0,1.28,.85,.48);box(ctrl,black,0,.62,.26,1.01,.32,.06);
 const display=MAT(0x54e5c8,.1,.45);display.emissive.set(0x1b7f65);display.emissiveIntensity=.6;
 box(ctrl,display,-.18,.62,.30,.44,.075,.025);for(let i=0;i<3;i++)cylinder(ctrl,steel,-.35+.35*i,.31,.29,.07,.08).rotation.x=Math.PI/2;
 batchRoom(ctrl);
 // Stylized circuit: compressor discharge -> condenser -> drier -> metering
 // -> evaporator -> suction. The two sides remain color distinguishable.
 paths.push({curve:tube(desk,high,[[.27,1.62,.65],[.55,1.91,.55],[1.45,1.91,.25],[1.65,1.6,-.72],[1.70,1.44,-.8]]),color:0xffb069});
 paths.push({curve:tube(desk,copper,[[3.67,.45,-.8],[3.90,.43,-.4],[3.9,.43,1.34],[2.12,.43,1.35]]),color:0xffb069});
 paths.push({curve:tube(desk,copper,[[1.24,.43,1.35],[.72,.43,1.35],[.5,.43,1.74],[-.78,.43,1.74],[-1.18,.46,.6],[-1.58,.52,-.8]]),color:0xffc486});
 // Metering device at the indoor coil inlet.
 const meter=cylinder(desk,copper,-1.20,.42,.62,.13,.31);meter.rotation.z=Math.PI/2;
 paths.push({curve:tube(desk,low,[[-3.65,1.66,-.8],[-3.9,1.66,-.25],[-3.85,1.25,.55],[-3.13,1.25,1.88],[-.85,1.25,1.88],[-.35,1.48,.76]]),color:0x74d6ff});
 batchRoom(desk);
 const dots=paths.flatMap(({curve,color})=>Array.from({length:5},(_,i)=>{
  const mat=new THREE.MeshBasicMaterial({color});const dot=new THREE.Mesh(new THREE.SphereGeometry(.065,8,6),mat);desk.add(dot);return {curve,dot,offset:i/5};
 }));
 const obstructions={};
 for(const [id,x] of [['evaporator',-2.65],['condenser',2.65]]){
  const block=new THREE.Group();block.position.set(x,0,-.8);desk.add(block);obstructions[id]=block;
  const m=MAT(id==='condenser'?0x886b49:0x527994,.08,.9);
  for(let i=0;i<8;i++){const p=box(block,m,-.72+(i%4)*.46,.55+Math.floor(i/4)*.8,.83,.38,.58,.14);p.rotation.z=(i%3-1)*.08;}
  block.visible=false;
 }
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.73,.04,8,32),new THREE.MeshBasicMaterial({color:0x84deff}));ring.rotation.x=-Math.PI/2;ring.position.y=.11;ring.visible=false;desk.add(ring);
 // Manifold sits on the work surface; its dials update when connected.
 const hoses=new THREE.Group();desk.add(hoses);
 tube(hoses,low,[[.80,.34,1.65],[.70,.18,1.90],[.15,.18,1.93],[-.6,.21,1.60],[-.85,1.25,1.88]],.028);
 tube(hoses,high,[[1.18,.34,1.65],[1.28,.18,1.9],[1.50,.2,1.93],[2,.32,1.28],[2.12,.43,1.35]],.028);hoses.visible=false;
 const manifold=new THREE.Group();manifold.position.set(.98,.24,1.60);manifold.userData.component='gauges';desk.add(manifold);
 box(manifold,dark,0,.12,0,.70,.24,.26);
 const needles=[];
 for(const [i,c] of [[0,0x5eaed8],[1,0xdf925c]]){
  const x=(i-.5)*.38;
  const dial=cylinder(manifold,MAT(c,.4,.35),x,.40,0,.18,.11);dial.rotation.x=Math.PI/2;
  const face=cylinder(manifold,black,x,.40,.066,.145,.025);face.rotation.x=Math.PI/2;
  const needle=new THREE.Group();needle.position.set(x,.40,.09);box(needle,silver,0,.066,0,.014,.15,.012);manifold.add(needle);needles.push(needle);
 }
 batchRoom(manifold);
 return {groups,fans,dots,ring,obstructions,manifold,needles,hoses};
}
export default function Bench({selected,focusSerial,arriving,onSelect,onConnect,readings,running=true,healthy=false,fanStopped=false,fault=null}){
 const host=useRef(null),state=useRef({selected,focusSerial,arriving,onSelect,onConnect,readings,running,healthy,fanStopped,fault}),[fallback,setFallback]=useState(false);
 state.current={selected,focusSerial,arriving,onSelect,onConnect,readings,running,healthy,fanStopped,fault};
 useEffect(()=>{
  const el=host.current;if(!el||fallback)return;
  let renderer,frame,resize,visibility,down,disposed=false;
  const m=matchMedia('(prefers-reduced-motion: reduce)');
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch{setFallback(true);return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,innerWidth<768?1:1.35));renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  const canvas=renderer.domElement;canvas.setAttribute('aria-hidden','true');el.appendChild(canvas);
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x121c23);scene.fog=new THREE.Fog(0x121c23,11,29);
  const camera=new THREE.PerspectiveCamera(61,1,.05,45);
  const light=new THREE.HemisphereLight(0xdceeff,0x252930,1.7);scene.add(light);
  const key=new THREE.DirectionalLight(0xcde6ff,2.7);key.position.set(-4,7,5);scene.add(key);
  const rim=new THREE.DirectionalLight(0xffbe83,1.4);rim.position.set(5,4,-5);scene.add(rim);
  room(scene);
  const model=machine(scene),ray=new THREE.Raycaster(),mouse=new THREE.Vector2();
  let x=0,targetX=0,z=6.4,targetZ=6.4,y=2.1,targetY=2.1, lookY=1.05,targetLookY=1.05,last=performance.now(),elapsed=0,previousState=null,dirty=true,visible=true,slowFrames=0,qualityLowered=false;
  const moving=()=>Math.abs(x-targetX)+Math.abs(z-targetZ)+Math.abs(y-targetY)+Math.abs(lookY-targetLookY)>.005;
  function pose(){camera.position.set(x,y,z);camera.lookAt(x,lookY,.45);}
  function approach(id){const p=model.groups[id]?.position;targetX=p?.x??0;targetZ=p?Math.max(3.4,p.z+2.9):state.current.arriving?6.4:4.8;targetY=id==='drier'||id==='control'?1.30:1.95;targetLookY=id==='drier'||id==='control' ? .43:.85;dirty=true;}
  function fit(){const w=el.clientWidth||1,h=el.clientHeight||1;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();pose();dirty=true;}
  resize=new ResizeObserver(fit);resize.observe(el);fit();visibility=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;dirty=true;});visibility.observe(el);
  function animate(now){if(disposed)return;const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;
   if(!document.hidden&&visible){const s=state.current;
    if(s.running&&!m.matches&&!qualityLowered){slowFrames=dt>.023?slowFrames+1:Math.max(0,slowFrames-1);if(slowFrames>16){qualityLowered=true;renderer.setPixelRatio(.78);fit();}}
    const changed=!previousState||s.selected!==previousState.selected||s.running!==previousState.running||s.healthy!==previousState.healthy||s.fault!==previousState.fault||s.readings!==previousState.readings||s.arriving!==previousState.arriving;
    if(!previousState||s.selected!==previousState.selected||s.focusSerial!==previousState.focusSerial||s.arriving!==previousState.arriving)approach(s.selected);
    if(!dirty&&!changed&&!moving()&&(!s.running||m.matches)){frame=requestAnimationFrame(animate);return;}
    previousState=s;dirty=false;
    const step=(v,t)=>m.matches||down?t:v+(t-v)*Math.min(1,dt*13);
    x=step(x,targetX);z=step(z,targetZ);y=step(y,targetY);lookY=step(lookY,targetLookY);pose();
    model.hoses.visible=Boolean(s.readings);model.needles.forEach((needle,i)=>{const val=i?s.readings?.high:s.readings?.low;needle.rotation.z=val==null?2:-((val/100)*4-2);});
    if(!m.matches&&s.running)elapsed+=dt;
    for(const {id,rot} of model.fans)if(s.running&&!m.matches&&!(id==='evaporator'&&s.fanStopped&&!s.healthy))rot.rotation.z-=dt*9;
    for(const d of model.dots){d.dot.visible=s.running&&Boolean(s.selected);if(d.dot.visible)d.dot.position.copy(d.curve.getPoint((elapsed*.24+d.offset)%1));}
    for(const [id,b] of Object.entries(model.obstructions))b.visible=!s.healthy&&s.fault===id;
    model.ring.visible=Boolean(model.groups[s.selected]);if(model.ring.visible){const p=model.groups[s.selected].position;model.ring.position.set(p.x,.115,p.z);}
    renderer.render(scene,camera);
   }frame=requestAnimationFrame(animate);
  }
  function pointerDown(e){down={x:e.clientX,y:e.clientY,targetX,x0:x,z0:z};canvas.setPointerCapture?.(e.pointerId);}
  function pointerMove(e){if(down){dirty=true;targetX=Math.max(-3.7,Math.min(3.7,down.x0-(e.clientX-down.x)*.014));targetZ=Math.max(3.25,Math.min(7.2,down.z0+(e.clientY-down.y)*.011));}}
  function pointerUp(e){if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;
   if(Math.hypot(dx,dy)>8)return;const b=canvas.getBoundingClientRect();mouse.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(mouse,camera);
   const hit=ray.intersectObjects([...Object.values(model.groups),model.manifold],true)[0];let o=hit?.object;while(o&&!o.userData.component)o=o.parent;if(o){const id=o.userData.component;if(id==='gauges')state.current.onConnect?.();else state.current.onSelect(id);}
  }
  function cancel(){down=null;}
  function lost(e){e.preventDefault();setFallback(true);}
  canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('webglcontextlost',lost);
  frame=requestAnimationFrame(animate);
  return()=>{disposed=true;cancelAnimationFrame(frame);resize.disconnect();visibility.disconnect();canvas.removeEventListener('pointerdown',pointerDown);canvas.removeEventListener('pointermove',pointerMove);canvas.removeEventListener('pointerup',pointerUp);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('webglcontextlost',lost);scene.traverse(o=>{o.geometry?.dispose();if(o.material)for(const a of Array.isArray(o.material)?o.material:[o.material]){a.map?.dispose();a.dispose();}});renderer.dispose();renderer.forceContextLoss();canvas.remove();};
 },[fallback]);
 if(fallback)return <svg viewBox="0 0 360 170" className="sc-fallback" role="img" aria-label="Simplified refrigeration circuit, selectable named components below">
  <defs><linearGradient id="scmetal"><stop stopColor="#293c50"/><stop offset="1" stopColor="#6b8195"/></linearGradient></defs>
  <path d="M76 38H172V54M192 54V38H284V130H76V38" fill="none" stroke="#dda15f" strokeWidth="5" strokeLinejoin="round"/>
  <path d="M76 130H172V111" stroke="#50c8ef" fill="none" strokeWidth="6"/>
  <rect x="26" y="30" width="82" height="104" rx="7" fill="url(#scmetal)"/><rect x="252" y="30" width="82" height="104" rx="7" fill="url(#scmetal)"/>
  {[0,1,2,3,4,5].map(i=><g key={i}><path d={'M35 '+(45+15*i)+'h64'} stroke="#7dd3fc" strokeWidth="2"/><path d={'M261 '+(45+15*i)+'h64'} stroke="#f8b76c" strokeWidth="2"/></g>)}
  <rect x="151" y="52" width="58" height="65" rx="22" fill="#233447" stroke="#7992aa" strokeWidth="3"/><rect x="210" y="122" width="32" height="15" rx="7" fill="#ac754d"/>
  <text x="67" y="152" textAnchor="middle" fill="#bdeaff" fontSize="10">EVAPORATOR</text><text x="293" y="152" textAnchor="middle" fill="#ffd5a0" fontSize="10">CONDENSER</text>
  <text x="180" y="92" textAnchor="middle" fill="white" fontSize="8">COMPRESSOR</text>
 </svg>;
 return <div ref={host} className="sc-bench-canvas" aria-label="First-person 3D refrigeration service room"/>;
}
