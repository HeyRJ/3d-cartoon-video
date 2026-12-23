// People: a big head, a soft body, noodle arms and legs. Height 1 from the ground to the top of the head.
import {T,clamp,lerp,smooth,smin,smax,ell,ball,cap,box,melt,clay,plain,mesh,mixc,rng} from './kit.js';
import {makeFace,noodle,faceState} from './parts.js';
import {animalHead} from './animals.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PI=Math.PI;
const headShape=(o)=>(p)=>{const f=o.old?.012:0;let d=ell(p,[0,.806,-.004],[.166,.172,.160]);d=smin(d,ell(p,[0,.735-f*.4,.022],[.128,.100+f*.6,.118]),.07);
  for(const s of[-1,1]){d=smin(d,ball(p,[s*.082,.742,.088],.052),.05);d=smin(d,ell(p,[s*.170,.776,-.008],[.024,.040,.030]),.018);}
  return smin(d,ell(p,[0,.768,.158],[.024+f,.022+f,.030+f*.8]),.022);};
const face=(d,p,w=1,k=.03)=>smax(d,-ell(p,[0,.752,.152],[.156*w,.142,.150]),k);
const LO=[-.27,.38,-.27],HI=[.27,1.10,.25];
// hair and hats: each gives pieces {f, c, lo, hi, r}
const HAIR={
  bald:()=>[],
  short:()=>[{f:(p)=>{let d=ell(p,[0,.848,-.026],[.184,.158,.178]);d=smax(d,-ell(p,[0,.765,.150],[.158,.135,.150]),.035);for(let i=0;i<6;i++){const a=-1.05+i*.36;d=smin(d,ell(p,[Math.sin(a)*.135+.02,.925,.055+Math.cos(a)*.062],[.052,.036,.060]),.03);}return d;}}],
  side:()=>[{f:(p)=>{let d=face(ell(p,[0,.852,-.022],[.186,.156,.180]),p,1.04);return smin(d,cap(p,[-.105,.925,.085],[.120,.905,.090],.040,.030),.04);}}],
  spiky:()=>[{f:(p)=>{let d=face(ell(p,[0,.846,-.026],[.180,.150,.174]),p,1.02);for(let i=0;i<13;i++){const a=i*2.399,r=.16*Math.sqrt((i+.6)/13);const x=Math.cos(a)*r,z=Math.sin(a)*r-.02;d=smin(d,cap(p,[x*.8,.925-r*.35,z*.8],[x*1.55,1.045-r*.55,z*1.5+.02],.046,.007),.02);}return d;}}],
  bob:()=>[{f:(p)=>{let d=ell(p,[0,.838,-.026],[.192,.162,.184]);d=smin(d,cap(p,[0,.80,-.045],[0,.705,-.040],.176,.168),.04);d=smax(d,p[2]-.055-Math.max(0,p[1]-.735)*2.2,.03);return face(d,p,1.0);}}],
  long:()=>[{f:(p)=>{let d=ell(p,[0,.842,-.026],[.188,.160,.182]);d=smin(d,cap(p,[0,.80,-.075],[0,.55,-.105],.150,.100),.05);d=smax(d,p[2]-.030-Math.max(0,p[1]-.740)*2.2,.03);return smax(d,-ell(p,[0,.735,.150],[.146,.172,.170]),.03);}}],
  bun:()=>[{f:(p)=>{let d=ell(p,[0,.838,-.028],[.182,.158,.176]);d=smax(d,-ell(p,[0,.752,.152],[.150,.150,.150]),.03);return smin(d,ball(p,[0,.940,-.150],.074),.03);}}],
  curly:()=>{const r=rng(5),B=[];for(let i=0;i<44;i++){const a=r()*6.283,b=r()*1.45,x=Math.sin(b)*Math.cos(a),z=Math.sin(b)*Math.sin(a),y=Math.cos(b);if(z>.55&&y<.70)continue;B.push([x*.172,.842+y*.150,-.026+z*.165]);}return[{f:(p)=>{let d=ell(p,[0,.850,-.030],[.176,.150,.172]);for(const b of B)d=smin(d,ball(p,b,.044),.016);return smax(d,-ell(p,[0,.752,.160],[.150,.138,.150]),.02);}}];},
  wild:()=>{const r=rng(9),B=[];for(let i=0;i<40;i++){const a=r()*6.283,b=.25+r()*1.75,x=Math.sin(b)*Math.cos(a),z=Math.sin(b)*Math.sin(a),y=Math.cos(b);if(z>.45&&y<.75)continue;const q=1.18+r()*.24;B.push([[x*.15,.83+y*.13,-.03+z*.14],[x*.178*q,.83+y*.165*q-.02,-.03+z*.17*q]]);}return[{f:(p)=>{let d=ell(p,[0,.842,-.030],[.182,.156,.178]);for(const b of B)d=smin(d,cap(p,b[0],b[1],.042,.008),.018);return face(d,p,.98);}}];},
  grey_sides:()=>[{f:(p)=>{let d=1;for(const s of[-1,1])d=Math.min(d,ell(p,[s*.158,.815,-.035],[.032,.066,.085]));return smin(d,smax(ell(p,[0,.800,-.075],[.166,.075,.108]),-ell(p,[0,.80,.05],[.150,.2,.13]),.02),.03);}}],
  ghost:()=>[{f:(p)=>{let d=ell(p,[0,.842,-.020],[.192,.164,.188]);d=smin(d,cap(p,[0,.80,-.070],[0,.40,-.100],.160,.100),.05);d=smax(d,-ell(p,[.012,.725,.165],[.085,.190,.150]),.02);for(let i=0;i<4;i++){const x=[-.115,-.08,.095,.125][i];d=smin(d,cap(p,[x*.9,.92,.115],[x,.50+i*.03,.150],.020,.007),.018);}return d;}}],
  ghoonghat:(o)=>[{f:(p)=>{let d=ell(p,[0,.835,-.020],[.205,.182,.205]);d=smin(d,cap(p,[0,.80,-.045],[0,.52,-.060],.185,.165),.05);return smax(d,-ell(p,[0,.728,.185],[.135,.170,.185]),.02);},c:o.hat_color,r:.85,band:(x,y,z)=>z>.075&&y>.70&&Math.hypot(x/.150,(y-.735)/.185)<1.16?'#e0a526':null},...HAIR.side()],
  cap:(o)=>[...HAIR.grey_sides(),{f:(p)=>smin(ell(p,[0,.945,-.008],[.190,.060,.185]),ell(p,[0,.900,-.010],[.172,.050,.168]),.02),c:o.hat_color,r:.7,band:(x,y)=>y<.905?mixc(o.hat_color,'#1a1512',.55):null},{f:(p)=>smax(smax(ell(p,[0,.885,.105],[.150,.026,.120]),-(p[2]-.10),.01),-ell(p,[0,.855,.09],[.16,.026,.13]),.004),c:'#1a1512',r:.25},{f:(p)=>ell(p,[0,.945,.172],[.022,.026,.012]),c:'#e7b93c',r:.3}],
  pilot:(o)=>[...HAIR.grey_sides(),{f:(p)=>smin(ell(p,[0,.950,-.008],[.198,.050,.190]),ell(p,[0,.900,-.010],[.172,.050,.168]),.02),c:'#f4f1ea',r:.7,band:(x,y)=>y<.915?mixc(o.hat_color,'#1a1512',.2):null},{f:(p)=>smax(smax(ell(p,[0,.885,.105],[.150,.026,.120]),-(p[2]-.10),.01),-ell(p,[0,.855,.09],[.16,.026,.13]),.004),c:'#1a1512',r:.25},{f:(p)=>ell(p,[0,.905,.168],[.034,.016,.012]),c:'#e7b93c',r:.3}],
  turban:(o)=>[{f:(p)=>{let d=smax(ell(p,[0,.905,-.012],[.212,.120,.205]),-(p[1]-.848+.16*Math.max(0,p[2])),.03);const a=Math.atan2(p[0],p[2]);d+=.008*Math.sin((p[1]*46)+a*2.2);return smin(d,ell(p,[.05,1.01,.02],[.07,.035,.07]),.05);},c:o.hat_color,r:.85,band:(x,y,z)=>Math.sin(y*46+Math.atan2(x,z)*2.2)<-.55?mixc(o.hat_color,'#3a1010',.25):null}],
  topi:(o)=>[...HAIR.short(),{f:(p)=>smax(ell(p,[0,.915,-.01],[.176,.110,.172]),-(p[1]-.905),.02),c:o.hat_color||'#f6efe0',r:.85}],
  helmet:(o)=>[{f:(p)=>{let d=ell(p,[0,.830,-.012],[.218,.200,.215]);d=smax(d,-ell(p,[0,.770,.190],[.160,.125,.170]),.02);return smax(d,-(p[1]-.700),.02);},c:o.hat_color,r:.28,band:(x,y)=>Math.abs(x)<.022&&y>.9?'#fff4e2':null}],
  hardhat:(o)=>[...HAIR.grey_sides(),{f:(p)=>{let d=smax(ell(p,[0,.905,-.010],[.196,.125,.192]),-(p[1]-.895),.01);d=smin(d,ell(p,[0,.897,.030],[.215,.014,.225]),.012);return smin(d,cap(p,[0,1.02,-.12],[0,1.02,.10],.016),.02);},c:o.hat_color,r:.3}],
  crown:()=>[...HAIR.short(),{f:(p)=>{const r=Math.hypot(p[0],p[2]+.01),a=Math.atan2(p[0],p[2]+.01),h=.985+.045*Math.pow(Math.abs(Math.cos(a*3.5)),2);return Math.max(Math.abs(r-.150-(p[1]-.93)*.18)-.011,.925-p[1],p[1]-h);},c:'#efb928',r:.25,m:.5}],
  pirate:(o)=>[...HAIR.long(),{f:(p)=>{const a=Math.atan2(p[0],p[2]),up=.045+.055*Math.abs(Math.cos(a*1.5));let d=smax(ell(p,[0,.930,-.01],[.185,.095,.182]),-(p[1]-.905),.01);const r=Math.hypot(p[0],p[2]);return smin(d,Math.max(Math.abs(r-.195-(p[1]-.92)*.25)-.012,.900-p[1],p[1]-.92-up),.02);},c:o.hat_color,r:.8,band:(x,y,z)=>Math.hypot(x,z)>.16&&y>.955+.055*Math.abs(Math.cos(Math.atan2(x,z)*1.5))?'#e7b93c':null}],
  soldier:(o)=>[...HAIR.grey_sides(),{f:(p)=>{let d=smax(ell(p,[0,.895,-.012],[.205,.135,.205]),-(p[1]-.880),.01);return smin(d,ell(p,[0,.882,0],[.222,.016,.226]),.016);},c:o.hat_color,r:.6}],
  knight:(o)=>[{f:(p)=>{let d=Math.abs(ell(p,[0,.810,-.004],[.200,.200,.195]))-.012;d=smax(d,-box(p,[0,.800,.18],[.115,.052,.12],.03),.012);d=smax(d,-box(p,[0,.72,.2],[.05,.10,.12],.02),.012);return smin(d,cap(p,[0,1.01,-.10],[0,1.02,.08],.018),.02);},c:o.hat_color,r:.25,m:.75}],
  astronaut:()=>[...HAIR.short(),{f:(p)=>{const r=Math.hypot(p[0],p[2]);return Math.hypot(r-.150,(p[1]-.632)*1.1)-.026;},c:'#c9ced6',r:.3,m:.5}],
  chef:()=>[...HAIR.grey_sides(),{f:(p)=>{let d=Math.max(Math.hypot(p[0],p[2]+.01)-.166,.885-p[1],p[1]-.985)-.008;for(let i=0;i<7;i++){const a=i*.898;d=smin(d,ball(p,[Math.cos(a)*.115,1.025,Math.sin(a)*.115-.01],.078),.03);}return d;},c:'#fbf8f1',r:.9,hi:[.27,1.2,.25]}],
  beanie:(o)=>[{f:(p)=>{let d=smax(ell(p,[0,.880,-.014],[.192,.165,.188]),-(p[1]-.885),.015);return smin(d,(()=>{const r=Math.hypot(p[0],p[2]+.012);return Math.hypot(r-.182,(p[1]-.893)*.8)-.024;})(),.01);},c:o.hat_color,r:.95}],
  tophat:(o)=>[...HAIR.short(),{f:(p)=>{const r=Math.hypot(p[0],p[2]+.01);return smin(Math.max(r-.135,.93-p[1],p[1]-1.15)-.006,Math.max(r-.225,Math.abs(p[1]-.935)-.006)-.004,.012);},c:o.hat_color,r:.35,hi:[.27,1.2,.25],band:(x,y,z)=>y>.945&&y<.985&&Math.hypot(x,z)<.16?'#a8242f':null}],
  graduate:(o)=>[...HAIR.short(),{f:(p)=>smin(smax(ell(p,[0,.905,-.01],[.180,.100,.176]),-(p[1]-.90),.01),box(p,[0,1.0,-.01],[.205,.010,.205],.006),.012),c:o.hat_color,r:.7},{f:(p)=>smin(cap(p,[.02,1.015,0],[.195,1.012,.10],.007),cap(p,[.195,1.012,.10],[.200,.90,.11],.007,.015),.006),c:'#e7b93c',r:.5}],
  wizard:(o)=>[...HAIR.long(),{f:(p)=>{const t=clamp((p[1]-.93)/.34);return smin(Math.max(Math.hypot(p[0]-.03*t*t,p[2]+.01)-lerp(.150,.006,t),.93-p[1],p[1]-1.28)-.006,Math.max(Math.hypot(p[0],p[2]+.01)-.245,Math.abs(p[1]-.932)-.006)-.004,.02);},c:o.hat_color,r:.8,hi:[.27,1.32,.25],band:(x,y,z)=>y>.945&&y<.98&&Math.hypot(x,z)<.17?'#e7b93c':null}],
  cowboy:(o)=>[...HAIR.short(),{f:(p)=>{const r=Math.hypot(p[0]*.86,p[2]+.01);let d=smax(ell(p,[0,.955,-.01],[.140,.115,.155]),-(p[1]-.925),.01);d=smax(d,-ell(p,[0,1.085,-.01],[.035,.045,.13]),.03);return smin(d,Math.max(r-.225,Math.abs(p[1]-.930-p[0]*p[0]*1.5)-.006)-.004,.02);},c:o.hat_color,r:.85}],
  pharaoh:()=>[{f:(p)=>{let d=smax(ell(p,[0,.835,-.020],[.208,.175,.196]),-ell(p,[0,.745,.165],[.146,.150,.150]),.02);for(const s of[-1,1])d=smin(d,cap(p,[s*.165,.78,.02],[s*.125,.53,.085],.050,.042),.04);return d;},c:'#e8b52c',r:.45,band:(x,y)=>Math.sin(y*92)>.1?'#24539b':null}],
  scarf:(o)=>[{f:(p)=>{let d=ell(p,[0,.830,-.016],[.200,.180,.196]);d=smin(d,cap(p,[0,.72,.0],[0,.63,-.01],.150,.135),.04);return smax(d,-ell(p,[0,.748,.180],[.128,.140,.165]),.02);},c:o.hat_color,r:.9}],
};
const HATS=['cap','pilot','turban','topi','helmet','hardhat','crown','pirate','soldier','chef','beanie','tophat','graduate','wizard','cowboy','scarf'];
const R=[[-.165,.360,.045],[.165,.360,.045]];
const ARMS={rest:R,stand:R,hips:[[-.128,.425,.030],[.128,.425,.030]],shrug:[[-.255,.520,.120],[.255,.520,.120]],cheer:[[-.225,.860,.030],[.225,.860,.030]],wave:[R[0],[.262,.800,.070]],point:[R[0],[.370,.600,.110]],point_left:[[-.370,.600,.110],R[1]],point_up:[R[0],[.205,.920,.050]],stop:[R[0],[.110,.620,.290]],give:[R[0],[.150,.500,.280]],open:[[-.300,.540,.120],[.300,.540,.120]],sit:[[-.085,.415,.190],[.085,.415,.190]],sit_floor:[[-.120,.400,.170],[.120,.400,.170]],kneel:R,think:[[-.010,.455,.140],[.050,.650,.178]],hold:[[-.075,.470,.185],[.075,.470,.185]],phone:[R[0],[.085,.560,.215]],call:[R[0],[.182,.755,.060]],eat:[R[0],[.030,.660,.200]],facepalm:[R[0],[.040,.815,.185]],cry:[[-.066,.775,.180],[.066,.775,.180]],namaste:[[-.014,.560,.165],[.014,.560,.165]],pray:[[-.014,.560,.165],[.014,.560,.165]],clap:[[-.045,.540,.190],[.045,.540,.190]],type:[[-.065,.450,.215],[.065,.450,.215]],write:[[-.060,.440,.200],[.060,.450,.205]],carry:[[-.175,.930,.040],[.175,.930,.040]],shy:[[-.022,.410,.140],[.022,.410,.140]],selfie:[R[0],[.290,.790,.210]],shout:[[-.100,.700,.175],[.100,.700,.175]],salute:[R[0],[.155,.850,.110]],hug:[[.030,.500,.175],[-.020,.560,.185]],run:R,dance:R};
// a picture of the surface, unrolled round the upright axis: every point asks the paint function for its colour
function wrap(g,f,col,y0,y1,W=300,Hh=420){const cv=document.createElement('canvas');cv.width=W;cv.height=Hh;const cx=cv.getContext('2d'),im=cx.createImageData(W,Hh),c=new T.Color(),memo=new Map();
  for(let j=0;j<Hh;j++){const y=y1-(j+.5)/Hh*(y1-y0);let r=.2;for(let i=0;i<W;i++){const a=(i+.5)/W*2*PI-PI,sx=Math.sin(a),sz=Math.cos(a);r=Math.min(.27,r+.02);for(let k=0;k<14;k++){const d=f([sx*r,y,sz*r]);if(d<.0008)break;r-=Math.max(d*.9,.0008);if(r<.004)break;}const q=col(sx*r,y,sz*r);let v=memo.get(q);if(!v){c.set(q);const h=c.getHex();v=[h>>16&255,h>>8&255,h&255];memo.set(q,v);}const o=(j*W+i)*4;im.data[o]=v[0];im.data[o+1]=v[1];im.data[o+2]=v[2];im.data[o+3]=255;}}
  cx.putImageData(im,0,0);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;wrap.last=t;const p=g.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=(Math.atan2(p.getX(i),p.getZ(i))+PI)/(2*PI);uv[i*2+1]=(p.getY(i)-y0)/(y1-y0);}g.setAttribute('uv',new T.BufferAttribute(uv,2));g.deleteAttribute('color');return g;}
const HS=(p)=>{let d=ell(p,[0,-.022,0],[.034,.038,.024]);d=smin(d,cap(p,[.022,-.012,.006],[.040,-.034,.014],.012,.010),.012);for(let i=0;i<4;i++)d=smin(d,cap(p,[-.022+i*.0145,-.040,0],[-.024+i*.016,-.066+Math.abs(i-1.5)*.004,.004],.0105,.0095),.007);return d;};
// what the story engine says (hands, mood, look, steps) turned into one pose
export function acting(setBody){
  const mixH=(a,b,k)=>a.map((h,i)=>h.map((v,j)=>lerp(v,b[i][j],k)));
  // st comes from the story engine: what the hands do, the mood, where it looks, how it walks
  const armsAt=(n,t,ph,run)=>{let h=(ARMS[n]||R).map((q)=>[...q]);const s=Math.sin;if(n==='wave')h[1][0]+=.045*s(t*11);if(n==='clap'){const q=.022+.055*Math.abs(s(t*9));h[0][0]=-q;h[1][0]=q;}if(n==='type'){h[0][1]+=.012*s(t*23);h[1][1]+=.012*s(t*27+1);}if(n==='write')h[1][0]+=.018*s(t*13);if(n==='cheer'){h[0][1]+=.022*s(t*9);h[1][1]+=.022*s(t*9+.6);}if(n==='dance'){const q=s(t*7.5);h=[[-.24,.62+.20*q,.09],[.24,.62-.20*q,.09]];}if(n==='shout')h[0][1]=h[1][1]=.70+.006*s(t*17);if(n==='eat')h[1][1]+=.020*Math.max(0,s(t*6));return h;};
  return function pose(st){const m=faceState(st),t=st.t,s=Math.sin;let h=armsAt(st.g,t);if(st.mix<1)h=mixH(armsAt(st.was,t),h,Math.min(1.12,st.mix));
    const q={...m,nod:.03*s(t*1.3)-st.look[1]*-.10,turn:st.look[0]*.18,roll:.025*s(t*.9)+(st.tilt||0)*PI/180,lean:0,side:.012*s(t*1.1),bob:.0035*s(t*2.6),hands:h,feet:[[-.062,0,.01],[.062,0,.01]]};
    if(st.walk){const p=st.phase,run=st.g==='run',a=run?.17:.115,hi=run?.10:.055;q.feet=[0,1].map((i)=>{const f=p+i*PI;return[(i?1:-1)*.056,Math.max(0,Math.cos(f))*hi,a*s(f),-.5*s(f)*.6];});q.bob=Math.abs(s(p))*(run?.030:.014);q.lean=run?.22:.05;q.side=.025*s(p);if(st.g==='rest'||st.g==='run'){const z=run?.17:.12,y=run?.48:.375;q.hands=[0,1].map((i)=>{const f=p+i*PI+PI;return[(i?1:-1)*(run?.15:.165),y+.03*Math.abs(s(f)),.04+z*s(f)];});}}
    if(st.g==='dance'){q.bob=.018*Math.abs(s(t*7.5));q.side=.10*s(t*7.5);q.feet=[[-.075,.035*Math.max(0,s(t*7.5)),.02],[.075,.035*Math.max(0,-s(t*7.5)),.02]];q.roll=.10*s(t*7.5);}
    if(st.sit>0){const k=st.sit;q.drop=.150*k;q.feet=[[-.070,0,lerp(.01,.215,k)],[.070,0,lerp(.01,.215,k)]];q.knee=lerp(1,.35,k);}
    if(st.g==='sit_floor'){q.drop=.305;q.feet=[[.070,.010,.175],[-.070,.010,.150]];q.knee=.2;}if(st.g==='kneel'){q.drop=.175;q.feet=[[-.075,.0,-.150,.9],[.075,0,-.150,.9]];q.knee=1.6;}
    if(st.g==='think')q.roll+=.07;if(st.g==='facepalm')q.nod=.20;if(st.g==='cry')q.nod=.16;if(st.g==='namaste')q.nod=.14;if(st.g==='shy'){q.nod=.12;q.roll+=.10;}if(st.g==='write'||st.g==='type')q.nod+=.10;if(st.g==='cheer')q.nod-=.08;if(st.shiver)q.side+=.02*s(t*60);
    setBody(q);};
}
export const handGeo=(paint)=>melt(HS,[-.05,-.09,-.04],[.06,.03,.04],.0068,paint);
export const shoeGeo=(paint)=>melt((p)=>{let d=ell(p,[0,.026,.030],[.042,.036,.074]);d=smin(d,ell(p,[0,.045,-.012],[.037,.042,.040]),.02);return smax(d,-(p[1]-.004),.008);},[-.06,-.01,-.07],[.06,.10,.12],.0085,paint);
export const hatParts=(o)=>(HAIR[o.hair]||(()=>[]))(o).filter((q)=>q.c);
export function person(o={}){
  const out=new T.Group(),g=new T.Group(),body=new T.Group(),head=new T.Group();out.add(g);g.add(body);body.add(head);head.position.y=.68;const H=new T.Group();H.position.y=-.68;head.add(H);
  const w=o.wear||'shirt',skin=o.skin,kid=!!o.kid,stick=w==='stick',hairC=o.hair_color,top=o.top,bot=o.bottom;
  const skinM=clay({roughness:.55}),sh=headShape(o),blush=mixc(skin,'#e8604a',.24),deep=mixc(skin,'#8a3a26',.18);
  const paint=(x,y,z)=>{let k=0;for(const s of[-1,1])k=Math.max(k,smooth(.075,.02,Math.hypot(x-s*.098,y-.745,(z-.105)*.8)));k=Math.max(k,smooth(.05,.012,Math.hypot(x,y-.768,z-.18))*.8,smooth(.150,.180,Math.abs(x))*.75);return mixc(mixc(skin,blush,k),deep,smooth(.70,.65,y)*.4);};
  if(!o.head)H.add(mesh(melt(sh,[-.23,.60,-.20],[.23,1.0,.23],.0125,paint),skinM));
  if(!o.head||HATS.includes(o.hair))for(const q of(HAIR[o.hair]||HAIR.short)(o)){if(o.head&&!q.c)continue;const c=q.c||hairC,lo=q.lo||LO,hi=q.hi||HI;H.add(mesh(melt(q.f,lo,hi,.0135,(x,y,z)=>q.band?.(x,y,z)||(q.c?c:mixc(c,mixc(c,'#c98a68',.22),smooth(.86,1.0,y)*.6))),clay({roughness:q.r??.45,metalness:q.m||0})));}
  if(o.hair==='astronaut'){const b=new T.Mesh(new T.SphereGeometry(.232,36,26),new T.MeshStandardMaterial({color:'#dff1ff',transparent:true,opacity:.20,roughness:.05,metalness:.1,depthWrite:false}));b.position.set(0,.822,0);b.renderOrder=5;H.add(b);}
  const extra=(f,c,lo,hi,h=.011,r=.5,m=0)=>H.add(mesh(melt(f,lo,hi,h,c),clay({roughness:r,metalness:m})));
  const beardC=typeof o.beard==='string'?o.beard:hairC;
  if(o.beard)extra((p)=>{let d=ell(p,[0,.695,.045],[.140,.095,.130]);for(const s of[-1,1])d=smin(d,ell(p,[s*.140,.755,.030],[.030,.065,.050]),.03);d=smin(d,ell(p,[0,.640,.095],[.060,.050,.050]),.04);d=smax(d,-ell(p,[0,.722,.200],[.056,.026,.070]),.012);return smax(d,-ell(p,[0,.80,.16],[.115,.062,.12]),.02);},beardC,[-.2,.55,-.12],[.2,.86,.22],.0115,.85);
  if(o.moustache)extra((p)=>{let d=1;for(const s of[-1,1]){d=smin(d,cap(p,[s*.010,.744,.176],[s*.058,.736,.160],.016,.008),.012);}return d;},beardC,[-.09,.70,.12],[.09,.78,.21],.0065,.8);
  if(o.glasses){const m=plain(stick?'#1d1a1c':'#241c1a',{roughness:.3}),gl=new T.MeshStandardMaterial({color:'#e9f6ff',transparent:true,opacity:.16,roughness:.05});for(const s of[-1,1]){const r=mesh(new T.TorusGeometry(.053,.0062,8,30),m,false);r.position.set(s*.0615,.797,.172);r.rotation.y=s*.16;H.add(r);const q=new T.Mesh(new T.CircleGeometry(.050,24),gl);q.position.copy(r.position);q.rotation.copy(r.rotation);H.add(q);const a=mesh(new T.CylinderGeometry(.005,.005,.17,6),m,false);a.rotation.x=PI/2;a.rotation.z=0;a.position.set(s*.150,.800,.090);a.rotation.y=0;H.add(a);}const b=mesh(new T.CylinderGeometry(.005,.005,.030,6),m,false);b.rotation.z=PI/2;b.position.set(0,.803,.184);H.add(b);}
  if(o.bindi){const b=mesh(new T.SphereGeometry(.0095,10,8),plain('#c51f2b',{roughness:.4}),false);b.position.set(0,.858,.158);b.scale.z=.5;H.add(b);}
  if(o.earrings)for(const s of[-1,1]){const b=mesh(new T.SphereGeometry(.012,10,8),plain('#efb928',{roughness:.25,metalness:.5}),false);b.position.set(s*.176,.728,.004);H.add(b);}
  const F=o.head?animalHead(o.head,H,o):makeFace({H,sdf:sh,lid:mixc(skin,'#9a4a30',.14),brow:o.hair==='bald'&&!o.old?'#241a16':hairC,lip:o.lipstick?'#b3202e':mixc(skin,'#5a1712',.72),lipWidth:o.lipstick?13:9,mouth:[.709,.156,.107,o.beard?.010:.0024]});
  // clothes: how far the skirt goes down, how long the sleeves are, and which colour is where
  const cut={kurta:{sk:.215,sl:.95},saree:{sk:.035,sl:.34},dress:{sk:.235,sl:.30,bare:1},gown:{sk:.035,sl:.96},robe:{sk:.045,sl:.98,wide:1.35},coat:{sk:.215,sl:.96},suit:{sl:.96},hoodie:{sl:.96,fat:.010},tshirt:{sl:.36},vest:{sl:0},apron:{sl:.96},uniform:{sl:.40},space:{sl:.97,fat:.022,wide:1.28},armor:{sl:.95},fur:{sl:0,sk:.250,bare:1},stick:{sl:.97,thin:1},shirt:{sl:.42}}[w]||{sl:.42};
  const sk=cut.sk,fat=cut.fat||0,gold='#e0a526',lite=mixc(top,'#ffffff',.55),dim=mixc(top,'#000000',.28),whiteC='#fbf7ec',tie=o.tie;
  const str=(o.pattern||'').startsWith('stripes'),dots=(o.pattern||'').startsWith('dots');
  const col=(x,y,z)=>{const front=z>.02,ax=Math.abs(x);
    if(!stick&&(y>.630||(y>.600&&Math.hypot(x,z-.03)<.055&&w!=='space'&&w!=='hoodie'&&w!=='robe')))return mixc(skin,deep,.4);
    if(w==='saree'){const s=x*.9+(y-.30)*.75;if(y<.075)return gold;if(y>.40&&s>.055&&s<.175)return s>.160||s<.068?gold:top;if(y>.468)return bot;return top;}
    if(w==='kurta')return y<sk+.018?dim:top;if(w==='dress'||w==='gown')return y<sk+.020?(w==='dress'?lite:dim):(y>.440&&y<.462&&w==='dress'?lite:top);
    if(w==='robe')return y<.085?gold:front&&ax<.022?gold:top;if(w==='coat')return front&&ax<.034+(y-.45)*.25?(y<.39?bot:tie&&ax<.014?tie:mixc('#8cc3de','#ffffff',.25)):top;
    if(w==='suit'){if(y<.388)return bot;const v=clamp((y-.455)/.12)*.052;return front&&y>.455&&ax<v?(tie&&ax<.0135?tie:whiteC):front&&y>.455&&ax<v+.016?dim:top;}
    if(w==='vest')return y<.388?bot:(ax>.066&&y>.56?mixc(skin,deep,.2):front&&ax<.012?dim:top);if(w==='apron')return front&&ax<.085&&y<.560?'#fdfbf5':y<.388?bot:top;
    if(w==='fur'){const q=Math.sin(x*61+y*23)*Math.sin(y*67-z*31);return y>.50&&x>(.60-y)*.9-.02?mixc(skin,deep,.15):q>.55?mixc(top,'#3a2212',.55):top;}
    if(w==='space')return y<.405&&y>.385?'#8d97a5':front&&ax<.058&&y>.470&&y<.545?(ax<.018?'#d9432f':ax<.040?'#3a86c8':'#c9ced6'):top;if(w==='armor')return Math.abs((y*19)%1)<.12?mixc(top,'#20262d',.5):top;
    if(w==='hoodie')return y<.388?bot:front&&y<.470&&ax<.066&&y>.405?dim:top;
    if(stick)return y>.60?skin:top;
    if(y<.388)return bot;if(tie&&front&&ax<.0135&&y>.42)return tie;if(str&&Math.abs(((y+x*.02)*24)%1)<.45)return o.pattern_color||lite;if(dots&&Math.sin(x*95)*Math.sin(y*95)>.55)return o.pattern_color||lite;return top;};
  const th=stick?.62:1;const bs=(p)=>{let d=cap(p,[0,.405,0],[0,.545,.004],(.100+fat)*th,(.078+fat)*th);d=smin(d,cap(p,[-.086*th,.575,0],[.086*th,.575,0],(.042+fat)*th),.05);d=smin(d,cap(p,[0,.58,0],[0,.68,0],stick?.026:.044),.03);
    if(sk!=null){const y=clamp((.46-p[1])/(.46-sk)),r=lerp(.100,w==='kurta'||w==='coat'?.124:.152,y);d=smin(d,Math.max(Math.hypot(p[0],p[2]*1.12)-r,sk-p[1],p[1]-.46)-.012,.04);}else d=smin(d,ell(p,[0,.392,0],[.104*th,.056,.084*th]),.035);
    if(w==='hoodie')d=smin(d,(()=>{const r=Math.hypot(p[0],p[2]+.035);return Math.hypot(r-.075,p[1]-.625)-.030;})(),.03);if(w==='saree')d=smin(d,cap(p,[.075,.585,-.05],[.105,.24,-.10],.040,.050),.03);return d;};
  body.add(mesh(wrap(melt(bs,[-.23,Math.min(.27,(sk??1)-.03),-.20],[.23,.70,.20],.0105,'#ffffff'),bs,col,Math.min(.27,(sk??1)-.03),.70),new T.MeshStandardMaterial({map:wrap.last,roughness:w==='armor'?.28:w==='space'?.5:.80,metalness:w==='armor'?.65:0})));
  if(['shirt','kurta','suit'].includes(w)&&!tie)for(let i=0;i<3;i++){const b=mesh(new T.SphereGeometry(.0078,10,8),plain(w==='suit'?'#2a2422':'#fff7e6'),false);b.position.set(0,(w==='suit'?.470:.555)-i*(w==='suit'?.036:.050),(w==='suit'?.0985:.0815)+i*.0068);b.scale.z=.5;body.add(b);}
  if(['shirt','uniform','coat','suit','apron'].includes(w))for(const s of[-1,1]){const c=mesh(melt((p)=>cap(p,[s*.008,.612,.052],[s*.052,.632,.016],.014,.018),[-.09,.57,-.03],[.09,.67,.09],.0072,w==='suit'||w==='coat'?whiteC:lite),clay({roughness:.8}));body.add(c);}
  if(o.badge){const b=mesh(new T.BoxGeometry(.040,.052,.006),plain('#fbf7ec'),false);b.position.set(.045,.500,.094);b.rotation.x=.06;body.add(b);const c=mesh(new T.BoxGeometry(.026,.016,.008),plain('#3a86c8'),false);c.position.set(.045,.508,.095);body.add(c);}
  // arms and legs
  const tube=(seg)=>noodle({seg,rough:w==='armor'?.3:.72,metal:w==='armor'?.6:0});
  const glove=w==='space'?'#c9ced6':w==='armor'?top:null,handC=glove||skin,handG=handGeo((x,y)=>glove||mixc(skin,blush,smooth(-.04,-.075,y)*.35)),bare=o.shoes===skin;
  const shoeG=shoeGeo((x,y)=>y<.014&&!bare&&!stick?'#f3ead9':o.shoes);
  const arms=[],legs=[];for(const s of[-1,1]){const a=tube(20),h=mesh(handG,skinM);if(s<0)h.scale.x=-1;const hp=new T.Group();hp.add(h);body.add(a,hp);arms.push({s,a,h:hp});const l=tube(16),sm=mesh(shoeG,clay({roughness:.5}));g.add(l,sm);legs.push({s,l,sh:sm});}
  const sleeveC=w==='saree'||w==='apron'?(w==='apron'?top:bot):w==='coat'?top:top,wide=cut.wide||1,trouser=cut.bare?mixc(skin,deep,.2):(w==='kurta'?bot:w==='robe'||w==='gown'||w==='saree'?top:w==='space'||w==='armor'||stick?top:bot);
  const A=V(),B=V(),D=V(),E=V(),Mi=V();
  function setBody(st){const {hands=R,bend=[1,1],feet=[[-.062,0,.01],[.062,0,.01]],lean=0,side=0,roll=0,nod=0,turn=0,bob=0,drop=0,knee=1}=st;
    body.position.y=bob-drop;body.rotation.set(lean,0,side);head.rotation.set(nod,turn,roll);
    F.set(st);
    arms.forEach((m,i)=>{const s=m.s,L=.30;A.set(s*.088*th,.574,0);B.set(...hands[i]);D.copy(B).sub(A);const n=D.length();if(n>L*.985)B.copy(A).addScaledVector(D,L*.985/n);Mi.copy(A).add(B).multiplyScalar(.5);const h=Math.sqrt(Math.max(0,L*L-A.distanceToSquared(B)))*.62*bend[i];D.copy(B).sub(A).normalize();E.set(s*.8,-.55,-.35);E.addScaledVector(D,-D.dot(E)).normalize();Mi.addScaledVector(E,h*1.5);
      m.a.set(A,Mi,B,(t)=>t<cut.sl?(w==='robe'&&t>cut.sl-.08?gold:w==='space'&&Math.abs(t-.5)<.03?'#8d97a5':sleeveC):mixc(skin,deep,.12),(t)=>(t<.10?lerp(.010,.046,Math.sqrt(t/.10)):t<cut.sl?lerp(.046,.041,t/Math.max(.01,cut.sl))*wide:lerp(.031,.024,t))*(stick?.46:1));m.h.position.copy(B);D.copy(B).sub(Mi).normalize();m.h.quaternion.setFromUnitVectors(V(0,-1,0),D);m.h.scale.setScalar(stick?.62:1);});
    legs.forEach((m,i)=>{const s=m.s,f=feet[i];A.set(s*.055*th,.385+bob-drop,0);B.set(f[0],f[1]+.048,f[2]-.012);Mi.copy(A).add(B).multiplyScalar(.5);const L=.335,h=Math.sqrt(Math.max(0,L*L-A.distanceToSquared(B)))*.7*knee;Mi.z+=h*1.4+.006;Mi.y+=drop*.55;
      m.l.set(A,Mi,B,(t)=>t<.94?trouser:mixc(skin,deep,.2),(t)=>lerp(.053,.038,t)*(stick?.44:w==='space'?1.3:1));m.sh.position.set(f[0],f[1],f[2]);m.sh.rotation.y=s*.16;m.sh.rotation.x=f[3]||0;m.sh.scale.setScalar(stick?.72:1);});
  }
  const pose=acting(setBody);
  head.scale.setScalar(kid?1.24:1);g.scale.setScalar(kid?.925:1);
  return{g:out,head,eyes:F.eyes,hands:arms.map((a)=>a.h),pose,setBody,top:o.hair==='tophat'||o.hair==='chef'||o.hair==='wizard'?1.18:1.0};
}
