// Turns the flat drawings of the 2D engine into thick, bevelled pieces: a pop-up stage for the places, solid toys for the things.
import {T,clamp,lerp,mesh,plain} from './kit.js';
import {mergeGeometries} from './merge.js';
export const VIEW={fov:28,hc:.4825,unit:2.5};VIEW.f=.5/Math.tan(VIEW.fov*Math.PI/360);VIEW.d0=VIEW.unit*VIEW.f;   // one picture height is 2.5 units on the main plane, a grown-up is 1 unit
const C=new T.Color();
const area=(p)=>{let a=0;for(let i=0,n=p.length;i<n;i++){const q=p[(i+1)%n];a+=p[i][0]*q[1]-q[0]*p[i][1];}return a/2;};
const bb=(p)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of p){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);}return[a,b,c,d];};
const inside=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r;}return r;};
function thin(p,e){const o=[];for(const q of p){const l=o[o.length-1];if(!l||Math.hypot(q[0]-l[0],q[1]-l[1])>e)o.push(q);}while(o.length>3&&Math.hypot(o[0][0]-o[o.length-1][0],o[0][1]-o[o.length-1][1])<e)o.pop();return o;}
export function paintGeo(g,c){const n=g.attributes.position.count,a=new Float32Array(n*3);C.set(c);for(let i=0;i<n;i++){a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b;}g.setAttribute('color',new T.BufferAttribute(a,3));for(const k of Object.keys(g.attributes))if(!'position normal color'.includes(k))g.deleteAttribute(k);if(g.index)g=g.toNonIndexed();return g;}
function slab(pts,thick,bevel,c,seg=1){const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));const b=Math.min(bevel,thick*.45);const g=new T.ExtrudeGeometry(s,{depth:Math.max(.0001,thick-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:b*.9,bevelOffset:-b*.9,bevelSegments:seg,curveSegments:1});g.translate(0,0,-(thick-b));return paintGeo(g,c);}   // its front face is at z=0
const strip=(p,w,closed)=>{const q=closed?[...p,p[0]]:p,L=[],R=[];for(let i=0;i<q.length;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;L.push([q[i][0]-dy/l*w/2,q[i][1]+dx/l*w/2]);R.push([q[i][0]+dy/l*w/2,q[i][1]-dx/l*w/2]);}return[...L,...R.reverse()];};
export function textMesh(o,k){const cv=document.createElement('canvas'),x=cv.getContext('2d'),S=96;x.font=`800 ${S}px Baloo,"Noto Sans Devanagari",sans-serif`;const w=Math.ceil(x.measureText(o.s).width)+16;cv.width=w;cv.height=S*1.4;x.font=`800 ${S}px Baloo,"Noto Sans Devanagari",sans-serif`;x.fillStyle=o.c;x.textAlign='center';x.textBaseline='middle';x.fillText(o.s,w/2,S*.74);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const h=o.z*1.4*k,m=new T.Mesh(new T.PlaneGeometry(h*w/(S*1.4),h),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-1}));m.position.set(o.x*k,-o.y*k,0);m.rotation.z=-o.r*Math.PI/180;m.receiveShadow=true;return m;}
// one drawing as a solid: k = units per drawing pixel, thick = how deep the lowest piece is
export function relief(ops,{k=1/768,thick=.1,step=.012,bevel=.008,min=3,rough=.72,seg=1,keep=null,shine=0}={}){
  const g=new T.Group(),geo=[],base=[];let n=0;
  for(const o of ops){if(keep&&!keep(o,n)){n++;continue;}n++;
    if(o.k==='t'){let lv=0,cx=o.x,cy=o.y;for(const b of base)if(inside(b.p,cx,cy))lv=Math.max(lv,b.lv+1);const m=textMesh(o,k);m.position.z=lv*step+.004;g.add(m);continue;}
    let p=o.k==='i'?strip(thin(o.p,2),Math.max(4,o.w),o.o):o.p;p=thin(p,min);if(p.length<3||Math.abs(area(p))<14)continue;const[a,b,c,d]=bb(p),cx=(a+c)/2,cy=(b+d)/2;
    let lv=0;for(const q of base){if(cx>q.b[0]&&cx<q.b[2]&&cy>q.b[1]&&cy<q.b[3]&&(inside(q.p,cx,cy)||inside(q.p,p[0][0],p[0][1])))lv=Math.max(lv,q.lv+1);}
    if(o.k==='p')base.push({p,b:[a,b,c,d],lv});
    const w=p.map(([x,y])=>[x*k,-y*k]);if(area(w)<0)w.reverse();const small=Math.min(c-a,d-b)*k,th=lv===0?Math.min(thick,Math.max(small*.8,.02)):step*(o.k==='p'?1.7:1.15);
    let per=0;for(let i=0;i<w.length;i++){const v=w[(i+1)%w.length];per+=Math.hypot(v[0]-w[i][0],v[1]-w[i][1]);}const round=12.57*Math.abs(area(w))/(per*per);   // 1 for a circle, small for a star
    const s=slab(w,th,o.k==='p'?Math.min(bevel,small*.16)*(round<.35?0:1):0,o.k==='f'&&o.a<.95?mixOver(base,o):o.c,seg);s.translate(0,0,lv*step+(o.k==='p'?0:.003)+Math.min(n,60)*step*.02);geo.push(s);}   // what was drawn later lies a hair further in front
  if(geo.length){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:rough});if(shine)m.onBeforeCompile=(q)=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*'+shine.toFixed(2)+';');};g.add(mesh(mergeGeometries(geo,false),m));}return g;
}
function mixOver(base,o){return o.c;}
// a whole place: every sheet stands at its own distance, the floor lies flat
export function stage(d){   // d.name 'plain' is a studio: wall and floor in one colour
  const g=new T.Group(),k=VIEW.unit/1920,cx=d.w/2,W=d.w;let floor='#d8b48a',floorPar=0,sky=null;const flat=[];
  const toFloor=([x,y])=>{const v=Math.max(y/1920-.5,.012),z=VIEW.hc*VIEW.f/v;return[(x-cx)/1920*z/VIEW.f,z];};   // where the line of sight through this point meets the floor
  const far4=(p)=>{const[a,,c]=bb(p);if(c-a<W*.98)return p;return p.map(([x,y])=>[x<=a+3?x-3400:x>=c-3?x+3400:x,y]);};
  const items=[];let under=null,low=1152;
  for(const L of d.layers){const par=Math.max(L.par,.11),stand=[];let q=VIEW.d0/par,edge=0;
    for(const o of L.ops){if(par<=.12&&o.k==='p'&&!sky){const[a,b,c,e]=bb(o.p);if(c-a>=W&&e-b>=1920){sky=o.c;continue;}}if(o.k==='p'||o.k==='f'){const[a,b,c,e]=bb(o.p);if(c-a>=W*.98&&e>=1890&&b>1920*.57&&L.par<=1.12&&L.par>=floorPar){floor=o.c;floorPar=L.par;edge=low=b;flat.length=0;continue;}if(L.par>=.95&&L.par<=1.12&&b>low-30&&floorPar&&!(c-a>60&&e-b>(c-a)*.9)){flat.push(o);continue;}}stand.push(o);}
    for(const o of L.ops)if(o.k==='p'&&L.par>=.3&&L.par<=1.12&&inside(o.p,cx+9,1885))under=o.c;   // what the picture shows at its lower edge
    if(edge)q=VIEW.hc*VIEW.f/Math.max(edge/1920-.5,.03);   // a skirting board stands where the floor ends
    if(par<=1.001)q=Math.max(q,VIEW.d0+.34);   // nobody stands inside the furniture
    if(stand.length)items.push({par,q,stand,boxes:stand.filter((o)=>o.p&&o.k!=='i').map((o)=>bb(o.p))});}
  // in a room the wall stands where the floor ends, and nothing is further away than the wall
  const wall=items.find((i)=>i.par>=.3&&i.par<.9&&i.boxes.some((u)=>u[2]-u[0]>=W*.98&&u[3]-u[1]>=1800));if(wall&&floorPar){const qe=VIEW.hc*VIEW.f/Math.max(low/1920-.5,.03);for(const i of items)if(i.par<=1.001&&i.par>=.3)i.q=Math.min(i.q,Math.max(qe,VIEW.d0+.34));}
  // the drawing puts later sheets on top of earlier ones: where two overlap, the earlier one is moved further back
  for(let i=items.length-2;i>=0;i--)for(let j=i+1;j<items.length;j++){const a=items[i],b=items[j];if(a.q<b.q+.07&&a.boxes.some((u)=>b.boxes.some((v)=>u[0]<v[2]&&u[2]>v[0]&&u[1]<v[3]&&u[3]>v[1])))a.q=b.q+.07;}
  for(const{par,q,stand}of items){const s=q/VIEW.d0,far=par<=.12;const m=relief(stand.map((o)=>o.k==='t'?{...o,x:o.x-cx,y:o.y}:{...o,p:far4(o.p).map(([x,y])=>[x-cx,y])}),{k,thick:far?.02:par<.45?.10:.16,step:far?.004:.014,bevel:far?0:.010,min:par<.5?5:3,shine:par<.2?.42:par<.45?.16:0});
    m.scale.setScalar(s);m.position.set(0,VIEW.hc+.5*VIEW.unit*s,-(q-VIEW.d0));m.userData.par=par;if(far)m.traverse((x)=>{x.castShadow=x.receiveShadow=false;});g.add(m);}
  if(d.name==='plain'){let w=sky;for(const L of d.layers)for(const o of L.ops)if(!w&&o.k==='p'){const[a,b,c,e]=bb(o.p);if(c-a>=W*.98&&e-b>=900)w=o.c;}if(w)floor='#'+new T.Color(w).multiplyScalar(.90).getHexString();}else if(!floorPar&&under)floor=under;   // a studio: wall and floor in one colour
  const fl=mesh(new T.PlaneGeometry(120,120),plain(floor,{roughness:.92}),false);fl.rotation.x=-Math.PI/2;if(d.name!=='sky')g.add(fl);
  const fg=[];flat.forEach((o,i)=>{const p=thin(o.p.map(toFloor),.004);if(p.length<3)return;const w=p.map(([x,z])=>[x,z-VIEW.d0]);const s=new T.ShapeGeometry(new T.Shape(w.map(([x,z])=>new T.Vector2(x,-z))));s.rotateX(-Math.PI/2);s.translate(0,.002+i*.0004,0);fg.push(paintGeo(s,o.c));});
  if(fg.length){const m=mesh(mergeGeometries(fg,false),new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide}),false);g.add(m);}
  g.userData.sky=sky||'#bfe0ee';return g;
}
