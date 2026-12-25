// تجميع الشخصيات: جسم ورأس وفك وعينان وأطراف تتحرك كل منها وحدها
import * as T from 'three';
import M from './models.js';
const dec=(s,K)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new K(u.buffer)};
const eyes={lion:{x:.24,y:1.8,z:.485,r:.135,iris:0x8a4b10,gap:.02},fox:{x:.235,y:1.75,z:.40,r:.128,iris:0xd9a016},ibex:{x:.235,y:1.83,z:.355,r:.14,iris:0x4a2c14},teller:{x:.16,y:2.02,z:.325,r:.09,iris:0x4d6a7a},kid:{x:.162,y:1.33,z:.325,r:.116,iris:0x6b3d1e}};
const skin={lion:0xe3c084,fox:0xe0600f,ibex:0x6f5646,teller:0xcf9670,kid:0xf0bd95},browC={lion:0x7a4a10,fox:0x7a2a08,ibex:0x3a2c25,teller:0x6d6d6e,kid:0x4a2c1c};
function geo(d){
 const g=new T.BufferGeometry(),p=dec(d.p,Int16Array),f=new Float32Array(p.length);for(let i=0;i<p.length;i++)f[i]=p[i]/32767*d.s;
 g.setAttribute('position',new T.BufferAttribute(f,3));g.setAttribute('normal',new T.BufferAttribute(dec(d.n,Int8Array),3,true));
 const c=dec(d.c,Uint8Array),k=new Float32Array(c.length);for(let i=0;i<c.length;i++){const v=c[i]/255;k[i]=v<=.04045?v/12.92:((v+.055)/1.055)**2.4}
 g.setAttribute('color',new T.BufferAttribute(k,3));g.setIndex(new T.BufferAttribute(dec(d.i,Uint16Array),1));return g}
export function make(who){
 const root=new T.Group(),D=M[who],P={},mat=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.62,sheen:.7,sheenRoughness:.5,sheenColor:new T.Color(0xffe2b8)});
 const body=new T.Group();root.add(body);
 const head=new T.Group();head.position.set(...D.head.piv);body.add(head);
 for(const n in D){const m=new T.Mesh(geo(D[n]),mat);m.castShadow=m.receiveShadow=true;const v=D[n].piv;P[n]=m;
  if(['head','jaw','mane','horns'].includes(n)){m.position.set(v[0]-D.head.piv[0],v[1]-D.head.piv[1],v[2]-D.head.piv[2]);head.add(m)}
  else{m.position.set(...v);body.add(m)}}
 // باطن الفم
 const mouth=new T.Mesh(new T.SphereGeometry(1,20,14),new T.MeshStandardMaterial({color:0x5a1216,roughness:.5}));
 const mz={lion:[0,1.385,.52,.17,.07,.2],fox:[0,1.45,.58,.085,.05,.25],ibex:[0,1.33,.62,.14,.06,.17],teller:[0,1.745,.26,.13,.05,.15],kid:[0,1.105,.375,.07,.05,.022]}[who];mouth.position.set(mz[0],mz[1]-D.head.piv[1],mz[2]);mouth.scale.set(...mz.slice(3));head.add(mouth);
 const tongue=new T.Mesh(new T.SphereGeometry(1,16,10),new T.MeshStandardMaterial({color:0xe4717a,roughness:.4}));tongue.scale.set(mz[3]*.62,.03,mz[5]*.75);tongue.position.set(0,D.jaw.piv[1]*0+(mz[1]-D.jaw.piv[1])-.03,mz[2]-D.jaw.piv[2]+.03);P.jaw.add(tongue);
 // العيون والجفون والحواجب
 const e=eyes[who],lids=[],pup=[],brows=[],hy=D.head.piv[1];
 for(const s of[-1,1]){
  const kid=who==='kid',g=new T.Group();g.position.set(e.x*s,e.y-hy,e.z);if(kid)g.scale.set(.92,1.12,.62);g.rotation.y=s*(who==='kid'?.34:.16);head.add(g);
  const ball=new T.Mesh(new T.SphereGeometry(e.r,28,20),new T.MeshPhysicalMaterial({color:0xffffff,roughness:.12,clearcoat:1}));g.add(ball);
  const look=new T.Group();g.add(look);pup.push(look);
  const ir=new T.Mesh(new T.SphereGeometry(e.r*1.02,28,16,0,7,0,kid?.8:.62),new T.MeshPhysicalMaterial({color:e.iris,roughness:.15,clearcoat:1}));ir.rotation.x=Math.PI/2;look.add(ir);
  const pu=new T.Mesh(new T.SphereGeometry(e.r*1.035,24,12,0,7,0,kid?.5:.36),new T.MeshPhysicalMaterial({color:0x120a08,roughness:.1,clearcoat:1}));pu.rotation.x=Math.PI/2;look.add(pu);
  const gl=new T.Mesh(new T.SphereGeometry(e.r*(kid?.25:.17),12,8),new T.MeshBasicMaterial({color:0xffffff}));gl.position.set(-e.r*.27,e.r*.3,e.r*.94);gl.lookAt(gl.position.clone().multiplyScalar(2));gl.scale.z=.3;look.add(gl);
  const lid=new T.Mesh(new T.SphereGeometry(e.r*1.1,28,14,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:skin[who],roughness:.6,side:2}));g.add(lid);lids.push(lid);
  const b=new T.Mesh(kid?new T.TorusGeometry(e.r*1.05,e.r*.085,8,20,1.25):new T.CapsuleGeometry(e.r*.2,e.r*1.25,6,12),new T.MeshStandardMaterial({color:browC[who],roughness:.8}));b.rotation.z=kid?(Math.PI-1.25)/2:Math.PI/2;if(kid)b.position.y=-e.r*1.02;const bg=new T.Group();bg.position.set(e.x*s*(kid?1.05:1),e.y-hy+e.r*(kid?1.5:1.42),e.z+e.r*(kid?.42:.62));bg.add(b);head.add(bg);brows.push(bg)}
 if(who==='teller'){const g=new T.Group(),cv=new T.MeshStandardMaterial({color:0x7c2413,roughness:.5}),pg=new T.MeshStandardMaterial({color:0xfff3d6,roughness:.9});
  const a=new T.Mesh(new T.BoxGeometry(.36,.46,.1),cv),b=new T.Mesh(new T.BoxGeometry(.34,.43,.085),pg);b.position.x=.02;b.scale.z=1.06;b.scale.y=.97;b.scale.x=1.0;g.add(a,b);a.scale.z=1.25;b.position.set(.022,0,0);g.position.set(.1,-.52,.42);g.rotation.set(-.5,-.3,.25);a.castShadow=true;P.armL.add(g)}
 if(who==='kid'){P.jaw.visible=false;const sm=new T.Mesh(new T.TorusGeometry(.095,.0125,10,28,Math.PI*.72),new T.MeshStandardMaterial({color:0x8e3b30,roughness:.6}));sm.rotation.set(.12,0,Math.PI*1.14);sm.position.set(0,1.185-hy,.378);head.add(sm);root.smile=sm;const th=new T.Mesh(new T.SphereGeometry(1,16,8,0,7,0,1.1),new T.MeshStandardMaterial({color:0xffffff,roughness:.4}));th.scale.set(.8,.55,1.25);th.position.y=.42;mouth.add(th)}
 const base={};for(const n in P)base[n]={p:P[n].position.clone(),r:P[n].rotation.clone()};
 root.userData={who,body,head,P,base,lids,pup,brows,mouth,blink:0,talk:0,mood:'calm',seed:Math.random()*9};
 return root}
// وضعية كل لحظة: تنفّس ورمش وكلام وإيماءات
const mood={calm:{lid:-.55,br:0,by:0},sly:{lid:-.24,br:.32,by:-.01},angry:{lid:-.18,br:.45,by:-.03},sad:{lid:-.28,br:-.38,by:.01},happy:{lid:-.75,br:-.1,by:.05},wow:{lid:-1.1,br:-.18,by:.09},sick:{lid:-.2,br:-.3,by:-.01}};
export function pose(c,t,dt){
 const u=c.userData,{P,base,head,body}=u,s=u.seed,k=u.talk,w=u.walk||0,q0=mood[u.mood]||mood.calm,q=u.who==='kid'?{lid:Math.min(-.95,q0.lid-.5),br:q0.br*.45,by:q0.by*.6+.005}:q0;
 u.L??=q.lid;u.B??=0;u.Y??=0;u.K??=0;const f=1-Math.exp(-dt*9);u.L+=(q.lid-u.L)*f;u.B+=(q.br-u.B)*f;u.Y+=(q.by-u.Y)*f;u.K+=(k-u.K)*f;
 const br=Math.sin(t*2+s);body.scale.set(1+br*.006,1+br*.012,1+br*.01);
 const step=t*9;body.position.y=Math.abs(Math.sin(step))*.09*w+(u.hop||0);body.rotation.z=Math.sin(step)*.05*w;
 head.rotation.x=Math.sin(t*1.1+s)*.025+u.K*Math.sin(t*5.3+s)*.05+(u.nod||0);head.rotation.y=Math.sin(t*.7+s)*.07+(u.turn||0)+u.K*Math.sin(t*2.1)*.09;head.rotation.z=Math.sin(t*.9+s*2)*.03+u.K*Math.sin(t*3.1+s)*.05;
 // الفم يفتح بإيقاع المقاطع
 const o=u.open!=null?u.open:u.K*Math.max(0,.45+.55*Math.sin(t*17+Math.sin(t*7)*2));P.jaw.rotation.x=o*.42;u.mouth.visible=o>.03||u.K>.05;
 if(u.who==='kid'){const j=Math.min(1,o);u.mouth.visible=o>.06;u.mouth.scale.set(.062+.018*j,.018+.05*j,.022);c.smile.visible=!u.mouth.visible;c.smile.scale.y=u.mood==='sad'?.55:u.mood==='wow'?.7:1}
 u.next??=t+2;if(t>u.next){u.bl=t;u.next=t+2+Math.random()*3.5}const b=u.bl!=null?Math.max(0,1-Math.abs(t-u.bl-.09)/.09):0;
 u.lids.forEach((l,i)=>l.rotation.x=u.L+(1.35-u.L)*b);u.pup.forEach(p=>{p.rotation.y=(u.lookX||0);p.rotation.x=(u.lookY||0)});
 u.brows.forEach((g,i)=>{const d=i?1:-1;g.rotation.z=d*u.B;g.position.y=(g.y0??=g.position.y)+u.Y+u.K*Math.sin(t*4)*.012});
 const A=u.K;P.armL.rotation.set(-A*(.35+.35*Math.sin(t*3.3+s))-(u.armL||0)+Math.sin(step)*.7*w,0,A*(.25+.2*Math.sin(t*2.7))+br*.02+(u.spread||0));
 P.armR.rotation.set(-A*(.2+.3*Math.sin(t*2.9+s+2))-(u.armR||0)-Math.sin(step)*.7*w,0,-A*(.2+.2*Math.sin(t*2.3+1))-br*.02-(u.spread||0));
 P.legL.rotation.x=-Math.sin(step)*.6*w;P.legR.rotation.x=Math.sin(step)*.6*w;
 if(P.tail){P.tail.rotation.y=Math.sin(t*1.9+s)*.18;P.tail.rotation.z=Math.sin(t*1.3+s)*.06}}
