// حيوانات الكتاب نفسها: الرسم الأصلي ينتفخ مجسمًا، وله رأس وفك وأرجل تتحرك
import * as T from 'three';
const img=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=u});
const px=i=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);return{d:g.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height}};
const tex=i=>{const t=new T.Texture(i);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t};
const at=(p,u,v,k)=>{const x=u*(p.w-1),y=v*(p.h-1),a=x|0,b=y|0,fx=x-a,fy=y-b,A=Math.min(a+1,p.w-1),B=Math.min(b+1,p.h-1),g=(X,Y)=>p.d[(Y*p.w+X)*4+k];return((g(a,b)*(1-fx)+g(A,b)*fx)*(1-fy)+(g(a,B)*(1-fx)+g(A,B)*fx)*fy)/255};
// الارتفاع، جهة الرسم الأصلية، محور الرأس، مقدار فتح الفم، محور القدمين
const S={lion:{h:2.4,dir:1,piv:[.64,.50],jaw:.12,yaw:.4,deep:.7,ax:.62,foot:.93,step:0,tail:.1},fox:{h:2.3,dir:-1,piv:[.42,.36],jaw:.05,yaw:.55,deep:.7,ax:.5,foot:.935,step:0,tail:.05},ibex:{h:2.35,dir:-1,piv:[.25,.48],jaw:.06,ax:.55,foot:.965,step:.3,tail:0}};
export async function load(){const o={};await Promise.all(Object.keys(S).map(async n=>{const[c,b,z,w]=await Promise.all(['d_'+n+'.webp','b_'+n+'.webp','z_'+n+'.png','w_'+n+'.png'].map(img));o[n]={c:tex(c),b:tex(b),z:px(z),w:px(w),a:px(c),r:c.naturalWidth/c.naturalHeight}}));return o}
export function relief(z,w,h,nx,ny,dep,fold,bend){ // مشهد الكتاب بارزا، وأسفله ينثني على الصفحة
 const g=new T.PlaneGeometry(w,h,nx,ny);g.translate(w/2,h/2,0);const p=g.attributes.position,uv=g.attributes.uv,fy=fold*h;for(let i=0;i<p.count;i++){const u=uv.getX(i),v=1-uv.getY(i),y=p.getY(i),d=at(z,u,v,0)*dep;if(y<fy){p.setZ(i,(fy-y)*bend+d*.35);p.setY(i,.05+d*.25)}else{p.setZ(i,d);p.setY(i,y-fy+.05)}}g.computeVertexNormals();return g}
export const readDepth=async u=>px(await img(u)),picture=async u=>tex(await img(u));
export function make(who,A){
 const q=S[who],D=A[who],H=q.h,W=H*D.r,nx=120,ny=Math.round(120/D.r),V=[],U=[],K=[],I=[],id=new Map;
 for(const s of[1,-1])for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny;V.push((u-q.ax)*W,(q.foot-v)*H,s*at(D.z,u,v,0)*.8*(q.deep||1)*H/2.35);U.push(u,1-v);K.push(at(D.w,u,v,0),at(D.w,u,v,1),at(D.w,u,v,2)*2-1)}
 const N=(nx+1)*(ny+1);for(const s of[0,1])for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let any=0;for(const[a,b]of[[0,0],[.5,.5],[1,0],[0,1],[1,1]])any+=at(D.a,(i+a)/nx,(j+b)/ny,3);if(any<.05)continue;const a=s*N+j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;s?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('aW',new T.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();
 const un={uJaw:{value:0},uHead:{value:0},uYaw:{value:0},uStep:{value:0},uTail:{value:0},uPiv:{value:new T.Vector2((q.piv[0]-q.ax)*W,(q.foot-q.piv[1])*H)}};
 const pre=`attribute vec3 aW;uniform float uJaw,uHead,uYaw,uStep,uTail;uniform vec2 uPiv;\n`,body=`vec3 transformed=position;transformed.y-=uJaw*aW.y;transformed.x+=uStep*aW.z;transformed.y+=uTail*aW.z;{vec2 k=transformed.xy-uPiv;float a=uHead*aW.x,c=cos(a),s=sin(a);k=vec2(c*k.x-s*k.y,s*k.x+c*k.y);float y=uYaw*aW.x,cy=cos(y),sy=sin(y),z=transformed.z;transformed=vec3(uPiv.x+k.x*cy+z*sy,uPiv.y+k.y,z*cy-k.x*sy);}`;
 const inj=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,un);s.vertexShader=pre+s.vertexShader.replace('#include <begin_vertex>',body)};m.customProgramCacheKey=()=>'drawn';return m};
 const mat=inj(new T.MeshStandardMaterial({map:D.c,alphaTest:.5,roughness:.82,emissive:0xffffff,emissiveMap:D.c,emissiveIntensity:.3}));
 const mesh=new T.Mesh(g,mat);mesh.castShadow=mesh.receiveShadow=true;mesh.customDepthMaterial=inj(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:D.c,alphaTest:.5}));mesh.frustumCulled=false;
 const root=new T.Group,body3=new T.Group,spin=new T.Group;spin.add(mesh);body3.add(spin);root.add(body3);
 root.userData={who,drawn:1,body:body3,spin,mat,D,un,q,talk:0,mood:'calm',seed:Math.random()*9,mouth:{},side:who==='ibex'?1:-1};return root}
export function pose(c,t,dt){
 const u=c.userData,{un,q,body,spin}=u,s=u.seed,w=u.walk||0,f=1-Math.exp(-dt*9);u.K=(u.K||0)+((u.talk||0)-(u.K||0))*f;
 const face=-(u.face||0),turn=-(u.turn||0);if(w&&Math.abs(Math.sin(face))>.3)u.side=Math.sign(Math.sin(face));else if(!w&&Math.abs(turn)>.15)u.side=Math.sign(turn);
 const goal=u.side===q.dir?0:Math.PI;u.ry=(u.ry??goal)+(goal-(u.ry??goal))*(1-Math.exp(-dt*20));
 const br=Math.sin(t*2+s),st=t*9,hop=q.step?.05:.2;spin.rotation.y=u.ry+Math.sin(t*.8+s)*.16+u.K*Math.sin(t*2.3+s)*.2*(q.yaw||1);
 const m={sick:-.05,sad:-.09,angry:.05,wow:.07,happy:.03}[u.mood]||0;u.M=(u.M||0)+(m-(u.M||0))*f;
 body.scale.set(1+br*.006,1+br*.014-(u.mood==='sick'?.03:0),1);body.position.y=Math.abs(Math.sin(st))*hop*w+(u.hop||0)+u.K*Math.abs(Math.sin(t*4.2))*.05;
 // الميل يتبع الجهة التي ينظر إليها
 const L=u.armL||0,dir=u.side;body.rotation.z=Math.sin(st)*.045*w-dir*L*.17+dir*u.M*-.35;
 un.uHead.value=(u.M*q.dir*1.1+Math.sin(t*1.2+s)*.025+u.K*Math.sin(t*5.1+s)*.055+(u.nod||0)*-q.dir)*1;un.uYaw.value=(Math.sin(t*.9+s)*.09+u.K*Math.sin(t*2.7)*.16)*(q.yaw||1);
 const o=u.open!=null?u.open:u.K*Math.max(0,.45+.55*Math.sin(t*17+Math.sin(t*7)*2));u.J=(u.J||0)+(Math.min(1,o)-(u.J||0))*(1-Math.exp(-dt*28));un.uJaw.value=u.J*q.jaw*(q.h/2.35);
 un.uStep.value=q.step*w*Math.sin(st);un.uTail.value=q.tail*Math.sin(t*2.2+s);
 u.next??=t+2;if(t>u.next){u.bl=t;u.next=t+2+Math.random()*3.2}const shut=u.bl!=null&&t-u.bl<.13||(u.mood==='sick'&&Math.sin(t*.9+s)>.86);const mp=shut?u.D.b:u.D.c;if(u.mat.map!==mp){u.mat.map=mp;u.mat.emissiveMap=mp}}
