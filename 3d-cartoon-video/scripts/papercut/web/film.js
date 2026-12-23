// Draws one scene of the film, frame by frame. Python sends what everybody does; this puts them on the stage and takes the picture.
import {T,mesh,plain,clay,lerp,clamp,mixc} from './kit.js';
import {person} from './people.js';
import {relief,stage,VIEW} from './relief.js';
import {beast,owl,bird} from './animals.js';
import {food} from './foods.js';
const LIGHT={day:['#ffffff','#d9b48c',1.72,'#fff0d6',2.35,[2.4,4.6,4.4]],morning:['#fff4e2','#d9ab86',1.55,'#ffdcae',2.35,[-3.4,2.9,4.2]],noon:['#ffffff','#e0bd94',1.8,'#fff8e8',2.6,[.8,6,3.4]],evening:['#ffdcc0','#a9705c',1.35,'#ffab5e',2.45,[-4.2,2.2,3.6]],night:['#97abe6','#363a58',1.3,'#bccbff',1.5,[-2.2,4.4,4.0]],rain:['#e4ecf4','#8c949e',1.75,'#dfe8f2',1.05,[1.2,5,3.6]],lamps:['#ffffff','#b9ab9e',1.85,'#fff6ea',1.55,[1.4,4.4,4.6]],hot:['#fff6dc','#e6b878',1.85,'#fff0bc',2.9,[1.6,5.4,3.6]]};
let r,scene,cam,S,acts=[];
const V=new T.Vector3(),B3=new T.Box3();
export async function setup(sc){
  S=sc;VIEW.hc=(sc.place.g/1920-.5)*VIEW.unit;await Promise.all([document.fonts.load('800 40px Baloo','A'),document.fonts.load('800 40px BalooHindi','\u0915')]).catch(()=>{});
  const cv=document.getElementById('c');r=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(sc.w,sc.h,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.16;
  scene=new T.Scene();cam=new T.PerspectiveCamera(VIEW.fov,sc.w/sc.h,.08,260);
  const L=LIGHT[sc.time]||LIGHT.day;scene.add(new T.HemisphereLight(L[0],L[1],L[2]));const d=new T.DirectionalLight(L[3],L[4]);d.position.set(...L[5]);d.castShadow=true;d.shadow.mapSize.set(1536,1536);const q=sc.w>sc.h?4.2:3.1;Object.assign(d.shadow.camera,{left:-q,right:q,top:3.6,bottom:-2.4,near:.4,far:22});d.shadow.bias=-.0006;d.shadow.normalBias=.016;scene.add(d);const rim=new T.DirectionalLight('#a9d4ff',.9);rim.position.set(-3,2.6,-3.4);scene.add(rim);
  const st=stage(sc.place);scene.background=new T.Color(st.userData.sky);scene.fog=new T.Fog(st.userData.sky,VIEW.d0*1.7,VIEW.d0*9);scene.add(st);
  acts=sc.actors.map((a)=>{const o={...a};if(a.type==='none')o.g=new T.Group();else if(a.type==='person'){o.p=(a.look.food?food:person)(a.look);o.g=o.p.g;}else if(a.type==='animal'){o.p={beast,owl,bird}[a.build](a.look);o.g=o.p.g;}
    else if(a.type==='puppet'){o.g=new T.Group();o.in=new T.Group();o.g.add(o.in);o.parts=a.joints.map((j,i)=>{const v={};for(const[k,ops]of Object.entries(j.v)){if(!ops)continue;const m=relief(ops,{k:1/a.tall,thick:j.thick,step:.011,bevel:j.thick>.05?.016:.006,min:2,seg:2,rough:.66});m.matrixAutoUpdate=false;m.visible=false;o.in.add(m);v[k]=m;}return v;});}
    else{o.g=new T.Group();o.vers=a.versions.map((ops)=>{const m=relief(ops,{k:1/a.tall,thick:a.thick||.15,step:.018,bevel:.013,min:a.min||2.5,seg:2,rough:.6});m.visible=false;o.g.add(m);return m;});}
    o.g.visible=false;scene.add(o.g);if(sc.time==='night')o.g.traverse((m)=>{for(const q of[m.material].flat())if(q)lift(q,.24);});return o;});
  return{tri:r.info.render.triangles};
}
const dist=(y)=>VIEW.hc*VIEW.f/Math.max(.02,y-.5);
function put(o,f,i){
  const g=o.g;if(o.type==='none')return;g.visible=!!f;if(!f)return;const asp=S.w/S.h;let d,X,Y;const ground=!o.center&&o.y0>=.62;   // higher up it lies on a table or hangs in the air
  if(f.held){const who=acts[f.held[0]],h=who.p?who.p.hands[f.held[1]==='left'?0:1]:null;const wd=who.d||VIEW.d0;if(h){h.updateWorldMatrix(true,false);V.set(0,-.035,.02).applyMatrix4(h.matrixWorld);}else{const p=f.held[5]||[0,0];V.set((p[0]-.5)*asp*wd/VIEW.f,VIEW.hc-(p[1]-.5)*wd/VIEW.f,VIEW.d0-wd+.08);}
    const hh=f.s*wd/VIEW.f;g.position.set(V.x+(f.held[2]||0)/1000*who.hh,V.y-(f.held[3]||0)/1000*who.hh,V.z+.045*who.hh);g.scale.setScalar(hh*f.pop);g.rotation.set(0,who.g.rotation.y*.5,-(f.r+(f.held[4]||0))*Math.PI/180);}
  else{if(ground){const y=f.y>o.y0?f.y:o.y0;d=clamp(dist(y),.9,40);Y=Math.max(0,(o.y0-f.y))*d/VIEW.f;}else{d=VIEW.d0-.02;const low=f.y+(o.center?f.s*.5:0);if(low>.5+VIEW.hc/VIEW.unit)d=Math.min(d,dist(low));Y=VIEW.hc-(f.y-.5)*d/VIEW.f;}
    d-=(o.order||0)*.045*(d/VIEW.d0);X=(f.x-.5)*asp*d/VIEW.f;const hh=f.s*d/VIEW.f;o.d=d;o.hh=hh;g.position.set(X,Y,VIEW.d0-d);g.scale.set(hh*f.pop*f.kx,hh*f.pop*f.ky,hh*f.pop);g.rotation.z=-f.r*Math.PI/180;}
  if(o.p){g.rotation.y=o.build==='beast'||o.build==='bird'?f.dir*(f.st.walk?1.32:1.0)-X*.06:f.st.turn*1.12;o.p.pose(f.st);}
  else if(o.parts){g.scale.x*=f.dir;g.rotation.y=(o.frontal?f.turn*.35:.16*f.dir)-X*.05;for(const v of o.parts)for(const m of Object.values(v))m.visible=false;for(const[j,v,m,z]of f.j){const q=o.parts[j]?.[v];if(!q)continue;q.visible=true;const k=1/o.tall;q.matrix.set(m[0],-m[1],0,m[2]*k,-m[3],m[4],0,-m[5]*k,0,0,1,z,0,0,0,1);q.matrixWorldNeedsUpdate=true;}
    if(ground&&!f.held&&g.position.y<.02){g.updateWorldMatrix(true,true);B3.makeEmpty();for(const v of o.parts)for(const m of Object.values(v))if(m.visible)B3.expandByObject(m);if(B3.min.y<0&&B3.min.y>-9)g.position.y-=B3.min.y;}}   // nothing sinks into the floor
  else{if(!f.held)g.rotation.y=o.flat?0:-.20-X*.06+(f.spinY||0);o.vers.forEach((m,n)=>{m.visible=n===f.ver;});}
  if(o.shade<1)g.traverse((m)=>{if(m.isMesh&&m.material!==BLACK){if(m.material.transparent)m.visible=false;else m.material=BLACK;}});   // only the shape is left
}
// a soft extra light only for the actors, so that faces can be read at night while the room stays dark
function lift(m,k){if(!m.isMeshStandardMaterial||m.userData.lift)return;m.userData.lift=k;const f=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=(q,g)=>{f.call(m,q,g);q.fragmentShader=q.fragmentShader.replace('vec3 outgoingLight','totalEmissiveRadiance+=diffuseColor.rgb*vec3(.96,.93,1.)*'+k.toFixed(3)+';\nvec3 outgoingLight');};m.customProgramCacheKey=()=>key+'lift'+k;}
const BLACK=new T.MeshBasicMaterial({color:'#08080b',fog:false});
const pr=(v)=>{v.project(cam);return[(v.x+1)/2,(1-v.y)/2];};
function headBox(o){if(o.type==='none'||!o.g.visible)return null;if(o.p){const h=o.p.head;h.updateWorldMatrix(true,false);const c=pr(V.set(0,.14,0).applyMatrix4(h.matrixWorld)),t=pr(V.set(0,o.p.beast?o.p.headTop:o.p.top-.68,0).applyMatrix4(h.matrixWorld)),b=pr(V.set(0,o.p.beast?o.p.headLow:-.05,0).applyMatrix4(h.matrixWorld)),w=Math.abs(b[1]-t[1])*S.h/S.w*.53;const E=(o.p.eyes||[]).map(({e})=>{e.updateWorldMatrix(true,false);const m=pr(V.set(0,0,1).applyMatrix4(e.matrixWorld)),u=pr(V.set(0,1,0).applyMatrix4(e.matrixWorld)),n=pr(V.set(0,0,0).applyMatrix4(e.matrixWorld));return[m[0],m[1],Math.hypot((u[0]-n[0]),(u[1]-n[1])*S.h/S.w)];});return[c[0],t[1],c[0]-w,c[0]+w,b[1],...(E.length===2?[E[0][0],E[0][1],E[1][0],E[1][1],(E[0][2]+E[1][2])/2]:[])];}
  let m=null;if(o.parts){const i=o.joints.findIndex((j)=>j.n==='skull');for(const v of Object.values(o.parts[Math.max(0,i)]))if(v.visible)m=v;}else m=o.vers.find((q)=>q.visible);if(!m)return null;B3.setFromObject(m);const a=[1e9,1e9,-1e9,-1e9];for(let k=0;k<8;k++){const p=pr(V.set(k&1?B3.max.x:B3.min.x,k&2?B3.max.y:B3.min.y,k&4?B3.max.z:B3.min.z));a[0]=Math.min(a[0],p[0]);a[1]=Math.min(a[1],p[1]);a[2]=Math.max(a[2],p[0]);a[3]=Math.max(a[3],p[1]);}return[(a[0]+a[2])/2,a[1],a[0],a[2],a[3]];}
export function frames(list){return list.map((f)=>{const asp=S.w/S.h,[cx,cy,z,roll,ox,oy,yaw]=f.cam,X=(cx-.5)*asp*VIEW.unit+ox*asp*VIEW.unit,Y=VIEW.hc-(cy-.5)*VIEW.unit+oy*VIEW.unit,D=VIEW.d0/z;
    const order=f.a.map((q,i)=>[q&&q.held?1:0,i]).sort((a,b)=>a[0]-b[0]);for(const[,i]of order)put(acts[i],f.a[i],i);
    cam.position.set(X+Math.sin(yaw)*D,Y+.02,Math.cos(yaw)*D);cam.up.set(Math.sin(roll*Math.PI/180),Math.cos(roll*Math.PI/180),0);cam.lookAt(X,Y,0);cam.updateMatrixWorld();r.render(scene,cam);
    return[r.domElement.toDataURL('image/jpeg',.93).slice(23),acts.map(headBox),r.info.render.triangles];});}
window.film={setup,frames};window.ready=true;
