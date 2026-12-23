// Small modelling kit: distance shapes that melt into each other (like clay), coloured per corner, one mesh per part.
import * as T from './three.js';
export {T};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);};
export function rng(s){let a=s>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;},smax=(a,b,k)=>-smin(-a,-b,k);
export const ell=(p,c,r)=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k0=Math.hypot(x,y,z),k1=Math.hypot(x/r[0],y/r[1],z/r[2]);return k1<1e-9?-Math.min(...r):k0*(k0-1)/k1;};
export const ball=(p,c,r)=>Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])-r;
export const cap=(p,a,b,ra,rb=ra)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=p[0]-a[0],py=p[1]-a[1],pz=p[2]-a[2],t=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz||1));return Math.hypot(px-bx*t,py-by*t,pz-bz*t)-(ra+(rb-ra)*t);};
export const box=(p,c,h,r=0)=>{const x=Math.abs(p[0]-c[0])-h[0]+r,y=Math.abs(p[1]-c[1])-h[1]+r,z=Math.abs(p[2]-c[2])-h[2]+r;return Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0))+Math.min(Math.max(x,y,z),0)-r;};
const C=new T.Color();
// surface nets: turns a distance function into a smooth mesh; paint(x,y,z) gives the colour of each corner
export function melt(f,lo,hi,h,paint='#cccccc'){
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[nx,ny,nz]=n,v=new Float32Array(nx*ny*nz),at=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)v[at(i,j,k)]=f([lo[0]+i*h,lo[1]+j*h,lo[2]+k*h]);
  const id=new Int32Array(nx*ny*nz).fill(-1),pos=[],idx=[],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const c=[];let m=0;for(let q=0;q<8;q++){const d=v[at(i+(q&1),j+(q>>1&1),k+(q>>2&1))];c.push(d);if(d<0)m|=1<<q;}if(!m||m===255)continue;
    let x=0,y=0,z=0,s=0;for(const[a,b]of E){if((c[a]<0)===(c[b]<0))continue;const t=c[a]/(c[a]-c[b]);x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2&1)+((b>>2&1)-(a>>2&1))*t;s++;}
    id[at(i,j,k)]=pos.length/3;pos.push(lo[0]+(i+x/s)*h,lo[1]+(j+y/s)*h,lo[2]+(k+z/s)*h);}
  const quad=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;flip?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c);};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=v[at(i,j,k)]<0;
    if(a!==(v[at(i+1,j,k)]<0))quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],a);
    if(a!==(v[at(i,j+1,k)]<0))quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],a);
    if(a!==(v[at(i,j,k+1)]<0))quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],a);}
  const g=new T.BufferGeometry(),N=new Float32Array(pos.length),K=new Float32Array(pos.length),e=h*.5;
  for(let i=0;i<pos.length;i+=3){const p=[pos[i],pos[i+1],pos[i+2]],g0=f(p);const a=f([p[0]+e,p[1],p[2]])-g0,b=f([p[0],p[1]+e,p[2]])-g0,c=f([p[0],p[1],p[2]+e])-g0,l=Math.hypot(a,b,c)||1;N[i]=a/l;N[i+1]=b/l;N[i+2]=c/l;
    C.set(typeof paint==='function'?paint(...p):paint);K[i]=C.r;K[i+1]=C.g;K[i+2]=C.b;}
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(K,3));g.setIndex(idx);return g;
}
export const clay=(o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0,...o});
export const plain=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.6,...o});
export const mesh=(g,m,sh=true)=>{const x=new T.Mesh(g,m);x.castShadow=sh;x.receiveShadow=true;return x;};
export const mixc=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString();
