import * as T from 'three';
import {make as makeP,pose as poseP} from './cast.js';
import {make as makeD,pose as poseD,load as loadD,relief,readDepth,picture} from './drawn.js';
import {names,story,intro,levels,guess,again,bye,at} from './story.js';
const $=i=>document.getElementById(i),wait=ms=>new Promise(r=>setTimeout(r,ms)),ease=x=>1-(1-x)**3,back=x=>1+2.4*(x-1)**3+1.4*(x-1)**2;
/* ---------- المشهد ---------- */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,alpha:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.05;
const S=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,80);
S.add(new T.HemisphereLight(0xe9f7ff,0xc79a62,1.55));
const sun=new T.DirectionalLight(0xfff0d2,2.7);sun.position.set(4,9,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-6,near:1,far:26});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;S.add(sun);
const rim=new T.DirectionalLight(0x8fe6ff,1.6);rim.position.set(-5,5,-6);S.add(rim);
const glow=new T.PointLight(0xffd37a,0,14,1.4);glow.position.set(0,.5,.5);S.add(glow);
/* ---------- الكتاب ---------- */
const PW=5.4,PH=7.2,curve=x=>.42*Math.exp(-(((x-1.5)/1.7)**2))*(1-Math.exp(-x*2.2))+.02;
function page(side,tex){const g=new T.PlaneGeometry(PW,PH,40,1);g.rotateX(-Math.PI/2);g.translate(PW/2,0,0);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,curve(p.getX(i)));
 if(side<0){for(let i=0;i<p.count;i++)p.setX(i,-p.getX(i));const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i));const k=g.index.array;for(let i=0;i<k.length;i+=3)[k[i],k[i+1]]=[k[i+1],k[i]]}
 g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({map:tex,roughness:.92}));m.receiveShadow=true;return m}
const book=new T.Group();S.add(book);
function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
let pics=[];const pic=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=u});
function build(){
 // صفحتا الدرس من كتاب الأستاذة، بنسبتهما الأصلية
 const tx=(im,right)=>canvas(im.naturalWidth,im.naturalHeight,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(im,0,0,w,h);const l=g.createLinearGradient(right?0:w,0,right?w*.16:w*.84,0);l.addColorStop(0,'#6b573055');l.addColorStop(1,'#6b573000');g.fillStyle=l;g.fillRect(0,0,w,h)});
 const rt=tx(pics[0],true),lt=tx(pics[1],false);
 const r=page(1,rt),l=page(-1,lt);book.add(r,l);
 const cov=new T.Mesh(new T.BoxGeometry(PW*2+.7,.16,PH+.5),new T.MeshStandardMaterial({color:0x7c2413,roughness:.55}));cov.position.y=-.52;cov.receiveShadow=true;book.add(cov);
 const st=new T.MeshStandardMaterial({color:0xefe0bd,roughness:1});for(let i=0;i<8;i++){const y=-.44+i*.058,b=new T.Mesh(new T.BoxGeometry(PW*2+.02-i*.035,.05,PH+.02-(i%2)*.03),i%2?st:new T.MeshStandardMaterial({color:0xd9c597,roughness:1}));b.position.y=y;book.add(b)}
 const sh=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.35}));sh.rotation.x=-Math.PI/2;sh.position.y=-.62;sh.receiveShadow=true;S.add(sh);
 props()}
/* ---------- مشهدا الكتاب ينتصبان ---------- */
const pops=[];let art;
function props(){for(const[k,x,w,ang,f,d]of[['a',0,7.4,-.16,.1,.15],['b',0,8.4,.12,.17,.45]]){const t=art[k],h=w*t.r,g=relief(t.z,w,h,190,130,k==='a'?1.25:1,f,1.15);
  const m=new T.Mesh(g,new T.MeshStandardMaterial({map:t.c,alphaTest:.02,transparent:true,roughness:.9,emissive:0xffffff,emissiveMap:t.c,emissiveIntensity:.32}));m.castShadow=false;
  const piv=new T.Group;piv.position.set(0,.06,-3.05);const yaw=new T.Group;yaw.rotation.y=ang;m.position.x=k==='a'?0:-w;yaw.add(m);piv.add(yaw);piv.rotation.x=-Math.PI/2+.01;piv.visible=false;piv.userData.d=d;book.add(piv);pops.push(piv)}}
const moon=new T.Mesh(new T.CircleGeometry(2.6,64),new T.MeshBasicMaterial({map:canvas(512,512,g=>{const k=g.createRadialGradient(230,220,40,256,256,256);k.addColorStop(0,'#fffbe0');k.addColorStop(1,'#ffe39a');g.fillStyle=k;g.fillRect(0,0,512,512);g.fillStyle='#f2cf7a88';for(const[x,y,r]of[[150,180,46],[320,130,28],[350,330,60],[190,370,34],[270,250,22]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}}),transparent:true,toneMapped:false}));moon.visible=false;moon.position.set(1.6,4.6,-10);moon.scale.setScalar(.001);S.add(moon);
{const n=240,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([(Math.random()-.5)*46,Math.random()*22-3,-13-Math.random()*5],i*3);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));const s=new T.Points(g,new T.PointsMaterial({color:0xfff2c8,size:.09,transparent:true,opacity:.75}));}
/* ---------- الشخصيات ---------- */
const flatX={lion:-3.35,fox:-4.2,ibex:1.4,teller:-.8,kid:1.9},flatZ={lion:.35,fox:.45,ibex:3.1,teller:-1.3,kid:2.1},home={lion:-3.35,fox:-.25,ibex:3.45,teller:1.05,kid:-1.75},TREE=[-1.2,-1.75],Z={lion:.95,fox:.95,ibex:.95,teller:-1.55,kid:2.1},cast={};let shake=0;
function people(A){for(const w in home){const dr=!!A[w],c=dr?makeD(w,A):makeP(w);c.userData.pose=dr?poseD:poseP;c.userData.x=home[w];c.userData.up=0;c.userData.face=0;c.userData.z=Z[w];c.userData.k=dr?1:.96;c.visible=false;S.add(c);cast[w]=c}}
/* المسرح معكوس ليطابق الكتاب: العرين على الصفحة اليمنى والغابة على اليسرى */
function place(c){const u=c.userData,k=u.up,q=Math.max(0,1-k),x=-(u.x+(flatX[u.who]-u.x)*q);const sl=(curve(Math.abs(x)+.5)-curve(Math.abs(x)-.5))*Math.sign(x);c.position.set(x,curve(Math.abs(x))+.03+q*.1+(u.y||0),u.z+(flatZ[u.who]-u.z)*q);c.rotation.order='ZXY';c.rotation.set(-Math.PI/2*(1-k),0,Math.atan(sl)*q);if(!u.drawn)u.body.rotation.y=-u.face*k;const s=u.k;c.scale.set(s,s,s*Math.max(.012,u.vol??0));const sh=k>.05;if(u.sh!==sh){u.sh=sh;c.traverse(o=>{if(o.isMesh)o.castShadow=sh})}}
const tween=(ms,f)=>new Promise(r=>{const a=performance.now();const g=()=>{const x=Math.min(1,(performance.now()-a)/ms);f(x);x<1?requestAnimationFrame(g):r()};g()});
async function rise(w){const u=cast[w].userData;cast[w].visible=true;whoosh();burst(flatX[w],.4,flatZ[w]-.8,46);tween(1500,x=>{u.vol=x<.35?.012+ease(x/.35)*.35:.36+(back((x-.35)/.65))*.64;u.vol=Math.max(.012,u.vol)});await tween(1500,x=>{u.up=back(x);u.hop=Math.sin(Math.min(1,Math.max(0,(x-.55)/.45))*Math.PI)*.5});u.up=u.vol=1;u.hop=0;land()}
async function enter(){const u=cast.kid.userData;u.x=.55;u.z=2.1;cast.kid.visible=true;u.up=u.vol=1;whoosh();await tween(900,x=>{u.y=7*(1-x*x);u.spread=1.2*(1-x)});u.y=u.spread=0;land();burst(u.x,.4,u.z,60);await tween(420,x=>u.y=Math.sin(x*Math.PI)*.45)}
let rush=false;const awhile=async ms=>{const a=performance.now();while(performance.now()-a<ms&&!rush)await wait(50)};
/* يمشي في كل اتجاه ووجهه إلى حيث يمضي */
async function walkTo(w,x,z,ms=1300){const u=cast[w].userData,a=u.x,b=u.z,id=u.way=(u.way||0)+1;if(Math.hypot(x-a,z-b)<.08)return;const h=Math.atan2(x-a,z-b),f=u.face||0;u.walk=1;
 await tween(ms,k=>{if(u.way!==id)return;const q=k<.5?2*k*k:1-2*(1-k)**2;u.x=a+(x-a)*q;u.z=b+(z-b)*q;u.face=k<.18?f+(h-f)*k/.18:k>.85?h*(1-k)/.15:h});if(u.way===id){u.walk=0;u.face=0}}
/* الثعلب يدور حول الوعل: يمينا ويسارا ثم لفة كاملة، والوعل يتبعه بنظره */
async function tempt(keys,ms){const F=cast.fox.userData,I=cast.ibex.userData,c=[I.x,I.z],P=d=>{const a=d*Math.PI/180;return[c[0]+2.2*Math.cos(a),c[1]+1.35*Math.sin(a)]};
 F.mood='sly';await walkTo('fox',...P(keys[0]),500);const L=[0];for(let i=1;i<keys.length;i++)L.push(L[i-1]+Math.abs(keys[i]-keys[i-1]));const all=L.at(-1);F.walk=1;
 let k=0,t0=performance.now(),px=F.x,pz=F.z;while(k<1){await new Promise(requestAnimationFrame);const n=performance.now();k=Math.min(1,k+(n-t0)/ms*(rush?5:1));t0=n;const d=k*all;let i=1;while(i<keys.length-1&&d>L[i])i++;let q=(d-L[i-1])/(L[i]-L[i-1]);q=q*q*(3-2*q);
  const[x,z]=P(keys[i-1]+(keys[i]-keys[i-1])*q),dx=x-px,dz=z-pz;F.x=x;F.z=z;px=x;pz=z;if(Math.hypot(dx,dz)>.002){let h=Math.atan2(dx,dz),e=h-F.face;e=Math.atan2(Math.sin(e),Math.cos(e));F.face+=e*.25}F.armL=.7+Math.sin(k*40)*.4;
  const g=Math.max(-1.15,Math.min(1.15,Math.atan2(x-I.x,Math.max(.25,z-I.z))));I.face+=(g-I.face)*.09;I.nod=Math.sin(k*30)*.06}
 F.walk=0;F.armL=0;const f0=Math.atan2(Math.sin(F.face),Math.cos(F.face)),i0=I.face;await tween(350,x=>{F.face=f0*(1-x);I.face=i0*(1-x)});I.nod=0}
async function flat(w){const u=cast[w].userData;await tween(900,x=>{u.up=1-ease(x);u.vol=Math.max(.012,1-ease(x))});burst(flatX[w],.3,flatZ[w]-.8,30);cast[w].visible=false}
async function go(w,x,ms=1100){const u=cast[w].userData,a=u.x,d=Math.sign(x-a);if(Math.abs(x-a)<.05)return;await tween(220,k=>u.face=d*1.1*k);u.walk=1;await tween(ms,k=>u.x=a+(x-a)*(k<.5?2*k*k:1-2*(1-k)**2));u.walk=0;await tween(260,k=>u.face=d*1.1*(1-k))}
/* ---------- ريشة الراوي ---------- */
const quill=new T.Group();{const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(.46,.7,.2,2.05);s.quadraticCurveTo(.02,2.35,-.1,1.9);s.quadraticCurveTo(-.36,.8,0,0);
 const g=new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,curveSegments:20}),m=new T.MeshPhysicalMaterial({color:0xffc941,metalness:.45,roughness:.3,emissive:0x8a5200,emissiveIntensity:.5,side:2});const f=new T.Mesh(g,m);f.castShadow=true;quill.add(f);
 const r=new T.Mesh(new T.CylinderGeometry(.028,.012,2.7,8),new T.MeshStandardMaterial({color:0xfff3c4,metalness:.3,roughness:.4}));r.position.set(.03,.75,.03);r.rotation.z=-.03;quill.add(r);quill.scale.setScalar(.72);quill.position.set(0,9,0);S.add(quill)}
let telling=0,qk=0;
/* ---------- الغبار الذهبي ---------- */
const N=520,pp=new Float32Array(N*3),pv=[],pl=new Float32Array(N);for(let i=0;i<N;i++){pp[i*3+1]=-50;pv.push([0,0,0]);}
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));
const dot=canvas(64,64,g=>{const k=g.createRadialGradient(32,32,0,32,32,32);k.addColorStop(0,'#fff');k.addColorStop(.3,'#ffe28a');k.addColorStop(1,'#ffb30000');g.fillStyle=k;g.fillRect(0,0,64,64)});
const pts=new T.Points(pg,new T.PointsMaterial({map:dot,size:.24,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));pts.frustumCulled=false;S.add(pts);let pi=0;
function spark(x,y,z,vx,vy,vz,l){pp.set([-x,y,z],pi*3);pv[pi]=[vx,vy,vz];pl[pi]=l;pi=(pi+1)%N}
function burst(x,y,z,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=.6+Math.random()*2;spark(x,y,z,Math.cos(a)*s,1.6+Math.random()*3.4,Math.sin(a)*s*.7,1+Math.random())}}
/* ---------- الكاميرا ---------- */
const shot={x:0,w:12,h:3.6,y:1.3},cur={x:0,d:20,y:1.2,e:1};let elev=1;
function frame(s){const l=s==='all'?['lion','fox','ibex']:s.split(' '),xs=l.map(w=>cast[w].userData.tx??cast[w].userData.x);shot.x=(Math.min(...xs)+Math.max(...xs))/2;shot.w=Math.max(...xs)-Math.min(...xs)+(l.length>1?3.6:3.5);const tall=l.some(w=>w==='ibex'||w==='all')||s==='all';shot.y=tall?1.85:1.62;shot.h=tall?4.5:3.9}
let ph=0;
function camera(dt){const w=innerWidth,h=innerHeight,ui=$('ui').hidden?0:$('ui').offsetHeight;ph+=(ui-ph)*(1-Math.exp(-dt*6));const free=Math.max(h*.3,h-ph-46),t=Math.tan(cam.fov*Math.PI/360);
 const d=Math.max(shot.w/(2*t*w/h),shot.h*h/(2*t*free))+1;const f=1-Math.exp(-dt*3.2);cur.x+=(shot.x-cur.x)*f;cur.d+=(d-cur.d)*f;cur.y+=(shot.y-cur.y)*f;cur.e+=(elev-cur.e)*f*.8;
 const a=.2+cur.e*.68,sw=Math.sin(performance.now()/5200)*.05;cam.aspect=w/h;cam.position.set(-cur.x+Math.sin(sw)*cur.d,cur.y+Math.sin(a)*cur.d,Math.cos(a)*cur.d+.6);if(shake>.01){cam.position.x+=(Math.random()-.5)*shake*.35;cam.position.y+=(Math.random()-.5)*shake*.35;shake*=Math.exp(-dt*4)}cam.lookAt(-cur.x,cur.y,.6);
 cam.setViewOffset(w,h,0,(ph-46)/2,w,h);cam.updateProjectionMatrix()}
function size(){R.setSize(innerWidth,innerHeight,false)}addEventListener('resize',size);size();
/* ---------- الصوت ---------- */
let AC,out,muted=false;const buf={};
const pend={},packs={};
const pack=f=>packs[f]??=fetch(f+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(e=>{delete packs[f];throw e});
function load(k){const[f,a,b]=at[k];return pend[k]??=pack(f).then(d=>AC.decodeAudioData(d.slice(a,b))).then(b=>buf[k]=b).catch(()=>{delete pend[k]})}
function audio(){if(AC)return;try{AC=new AudioContext;out=AC.createGain();out.connect(AC.destination);
 const all=[...intro.map(l=>l[2]),...story.map(l=>l[2]),...levels.flatMap(l=>l.q.flatMap(q=>[q.q[1],q.h[1],...q.a.map(x=>x[2])])),...[...guess,...again,...bye].map(x=>x[2])];let i=0;const run=async()=>{while(i<all.length)await load(all[i++])};for(let n=0;n<5;n++)run()}catch{}}
function tone(f,t,d,type='sine',v=.12,f2){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),w=AC.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,w);if(f2)o.frequency.exponentialRampToValueAtTime(f2,w+d);g.gain.setValueAtTime(.0001,w);g.gain.exponentialRampToValueAtTime(v,w+.015);g.gain.exponentialRampToValueAtTime(.0001,w+d);o.connect(g).connect(out);o.start(w);o.stop(w+d)}
const whoosh=()=>{tone(180,0,.9,'sine',.16,900);[523,659,784,1047,1319].forEach((f,i)=>tone(f,.25+i*.09,.5,'triangle',.07))},land=()=>tone(120,0,.18,'sine',.3,55),good=()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.08,.35,'triangle',.14)),bad=()=>{tone(230,0,.16,'triangle',.16);tone(165,.14,.3,'triangle',.16)};
const beat=n=>{for(let i=0;i<n;i++){tone(58,i*.42,.16,'sine',.32,40);tone(52,i*.42+.14,.14,'sine',.2,38)}},growl=()=>{tone(85,0,.8,'sawtooth',.12,48);tone(62,.05,.9,'square',.06,40)};
/* ---------- الكلام ---------- */
let token=0;
function words(t){$('txt').replaceChildren(...t.split(' ').flatMap(w=>{const i=document.createElement('i');i.textContent=w;return[i,' ']}))}
async function speak(w,t,a){
 skip?.();const my=++token,u=cast[w]?.userData;$('ui').hidden=false;$('who').textContent=names[w]+(w==='kid'&&turn>=0?` (المجموعة ${turn+1})`:'');$('card').style.setProperty('--c',`var(--${w})`);words(t);const W=[...$('txt').children];
 for(const k in cast)cast[k].userData.talk=0;telling=w==='teller'?1:0;if(u){u.talk=1;for(const k in cast)if(k!==w)cast[k].userData.look=w}
 if(a&&AC&&!buf[a])await Promise.race([load(a),wait(4000)]);if(my!==token)return false;
 let dur=t.replace(/[\u064b-\u0670]/g,'').length*68+300,src,an,data;
 if(a&&buf[a]&&AC){dur=buf[a].duration*1000;src=AC.createBufferSource();src.buffer=buf[a];an=AC.createAnalyser();an.fftSize=512;data=new Float32Array(512);src.connect(an).connect(out);src.start()}
 const s=performance.now();let nb=0,done=false;skip=()=>{done=true;try{src?.stop()}catch{}};
 while(!done&&my===token){const e=performance.now()-s;if(e>dur)break;const n=Math.ceil(e/dur*W.length*1.05);W.forEach((x,i)=>i<n&&x.classList.add('on'));
  if(an&&u){an.getFloatTimeDomainData(data);let q=0;for(const v of data)q+=v*v;u.open=Math.min(1,Math.sqrt(q/512)*4.6)}
  await wait(30)}
 if(my===token){W.forEach(x=>x.classList.add('on'));if(u){u.open=null;u.talk=0}telling=0;skip=null;return !done}return false}
let skip=null;
function btns(...l){return new Promise(r=>$('row').replaceChildren(...l.map(([t,c,v])=>{const b=document.createElement('button');b.className=c;b.textContent=t;b.onclick=()=>{r(v)};return b})))}
const moods=o=>{for(const k in o||{})cast[k].userData.mood=o[k]};
async function act(a){const L=cast.lion.userData,F=cast.fox.userData,I=cast.ibex.userData;
 if(a==='animals'){await wait(2300);for(const w of['lion','fox','ibex']){rise(w);await wait(420)}await wait(1100)}
 if(a==='enter')await enter();
 if(a==='tree')await walkTo('kid',...TREE,1900);
 if(a==='tempt'){shot.x=3;shot.w=7;await awhile(2600);await tempt([180,35,150,-180],6200)}
 if(a==='leap'){I.mood='happy';F.mood='sly';cast.fox.userData.z=Z.fox;await awhile(2700);beat(6);walkTo('fox',.75,2.2,900);await go('ibex',-.1,2100);L.mood='angry';growl();shake=1.2;tween(620,x=>{L.x=home.lion+x*1.1;L.y=Math.sin(x*Math.PI)*1.3;L.armL=L.armR=Math.sin(x*Math.PI)*1.9});await wait(230);I.mood=cast.kid.userData.mood='wow';const a0=I.x;await tween(760,x=>{I.x=a0+(home.ibex-a0)*ease(x);I.y=Math.sin(x*Math.PI)*1.5});land();burst(L.x,.3,1.2,24);go('lion',home.lion,900)}
 if(a==='flat'){I.mood='calm';await tempt([180,30,150,30,180],4300);await awhile(500);beat(9);walkTo('fox',.75,2.2,600);await go('ibex',-.1,2300);L.mood='angry';growl();shake=1.4;await tween(520,x=>{L.x=home.lion+x*1.1;L.y=Math.sin(x*Math.PI)*.9;L.armL=L.armR=Math.sin(x*Math.PI)*1.9});I.mood=cast.kid.userData.mood='wow';bad();await flat('ibex');I.x=home.ibex;walkTo('fox',home.fox,Z.fox,900);await go('lion',home.lion,800)}
 if(a==='rise'){I.x=home.ibex;await rise('ibex')}}
let jump=false,hold=false;
const hopping=(w,n=3,ms=1500)=>{const u=cast[w].userData;return tween(ms,x=>u.y=Math.abs(Math.sin(x*Math.PI*n))*.45*(1-x*.4)).then(()=>u.y=0)};
const quiet=()=>{skip?.();token++;telling=0;for(const k in cast){cast[k].userData.talk=0;cast[k].userData.open=null}};
/* القصة تمشي وحدها، وزر التوقف يمسكها للمناقشة */
async function play(list,canSkip){for(const[w,t,key,o={}]of list){if(jump)return;moods(o.mood);if(o.shot)frame(o.shot);if(o.shake){shake=.9;growl()}$('opts').replaceChildren();
  let p;if(o.go)for(const k in o.go)go(k,o.go[k]);if(o.act)p=act(o.act);if(o.hop)hopping(o.hop);if(o.nod){const u=cast[o.nod].userData;tween(1500,x=>u.nod=Math.sin(x*Math.PI*6)*.22*(1-x)).then(()=>u.nod=0)}$('q').hidden=!o.q;$('q').textContent=o.q||'';
  let end;const pressed=new Promise(r=>end=r),bar=()=>{const mk=(t,c,f)=>{const b=document.createElement('button');b.textContent=t;b.className=c;b.onclick=f;return b};
   $('row').replaceChildren(mk('التالي','go',()=>end('n')),mk(hold?'أكملِ القصّة':'توقّفْ للمناقشة','soft',()=>{hold=!hold;bar();if(!hold&&said)end('n')}),...(canSkip?[mk('إلى الأسئلة','soft',()=>end('j'))]:[]))};let said=false;bar();
  Promise.all([speak(w,t,key),p]).then(async()=>{await wait(550);said=true;if(!hold)end('n')});
  const v=await pressed;quiet();if(p){$('row').replaceChildren();rush=true;await p;rush=false}if(v==='j'){jump=true;return}}}
/* ---------- أسئلة المستويات ---------- */
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const stars=[0,0,0,0];let turn=-1;
function score(){$('score').replaceChildren(...stars.map((s,i)=>{const e=document.createElement('span');e.innerHTML=`م<u>جموعة</u> ${i+1}: ${s} ★`;if(i===turn)e.className='on';return e}))}
async function reset(){if(!cast.kid.visible)enter();for(const k in cast){const u=cast[k].userData;u.y=k==='kid'?u.y:0;u.armL=u.armR=0;u.walk=0;if(u.up<1&&k!=='kid')rise(k);if(k!=='kid')walkTo(k,home[k],Z[k],600)}}
const beside=w=>home[w]+({ibex:-2.35,teller:-1.35}[w]??1.85);
async function sorting(Q,last){let order=[];cast.kid.userData.tx=home.kid;frame('all');cast.kid.userData.tx=undefined;walkTo('kid',home.kid,Z.kid,900);
 for(const[t,own]of mix(Q.sort)){if(!order.length)order=mix([0,1,2,3]);turn=order.pop();score();tone(900,0,.25,'triangle',.1);let first=true;
  $('who').textContent='المجموعة '+(turn+1);$('card').style.setProperty('--c','var(--kid)');words(t);[...$('txt').children].forEach(x=>x.classList.add('on'));$('txt').className='big';$('opts').className='three';
  await new Promise(res=>{const bs=['lion','fox','ibex'].map(w=>{const b=document.createElement('button');b.textContent=names[w];b.style.setProperty('--b',`var(--${w})`);b.onclick=async()=>{
    if(w===own){bs.forEach(z=>z.disabled=true);b.className='y';good();if(w==='lion'){shake=.5;growl()}cast[w].userData.mood='happy';burst(cast[w].userData.x,1,1.6,50);if(first){stars[turn]++;score()}await hopping(w,2,1100);res()}
    else{first=false;b.className='n';b.disabled=true;bad();cast[w].userData.mood='sad'}};return b});$('opts').replaceChildren(...bs)})}
 $('txt').className='';$('opts').replaceChildren();$('opts').className='';$('q').hidden=true;turn=-1;score();const done=btns([last?'هيّا نُكمل':'السؤالُ التالي','go',1]);
 (async()=>{for(const[c,x,k]of Q.a)if(!await speak(c,x,k))return})();await done;quiet()}
async function quiz(){hold=false;let bad1=0;
 for(const L of levels){let order=[];$('lvl').textContent=L.t;
  for(let n=0;n<L.q.length;n++){const Q=L.q[n],w=Q.w,last=n===L.q.length-1;if(!order.length)order=mix([0,1,2,3]);turn=-1;score();moods({lion:'calm',fox:'sly',ibex:'calm',teller:'calm',kid:'happy'});cast[w].userData.mood='happy';
   cast.kid.userData.tx=beside(w);frame(w+' kid');cast.kid.userData.tx=undefined;walkTo('kid',beside(w),Z.kid,1100);
   $('opts').replaceChildren();$('q').hidden=!Q.show;$('q').textContent=Q.show||'';speak(w,...Q.q);await btns([Q.sort?'نبدأ':Q.all?'نُجيبُ معًا':'🎲 مَنْ يُجيبُ الآن؟','go',1]);$('row').replaceChildren();quiet();
   if(Q.sort){await sorting(Q,last);continue}
   if(!Q.all){for(let i=0;i<13;i++){turn=i%4;score();tone(600+i*20,0,.04,'square',.04);await wait(45+i*11)}turn=order.pop();score();tone(900,0,.3,'triangle',.12)}
   $('who').textContent=`${names[w]} يسأل ${turn<0?'الجميع':'المجموعة '+(turn+1)}`;$('card').style.setProperty('--c',`var(--${w})`);words(Q.q[0]);[...$('txt').children].forEach(x=>x.classList.add('on'));
   let first=true,run=0;const ask=()=>{};
   $('opts').className=[Q.ok,...Q.no].every(t=>t.replace(/[\u064b-\u0670]/g,'').length<17)?'two':'';
   await new Promise(res=>{const bs=mix([Q.ok,...Q.no]).map(t=>{const b=document.createElement('button');b.textContent=t;b.onclick=async()=>{const me=++run;
     if(t===Q.ok){$('q').hidden=true;bs.forEach(z=>z.disabled=true);b.className='y';good();burst(cast.kid.userData.x,1,2.2,50);if(first){if(turn<0)stars.forEach((_,i)=>stars[i]++);else stars[turn]++;score()}
       hopping('kid',2,1000);btns([last?'هيّا نُكمل':'السؤالُ التالي','go',1]).then(()=>{run++;quiet();res()});
       for(const[c,x,k]of Q.a){if(me!==run)return;cast[c].userData.mood=k==='r_sad'||k==='r3'?'sad':k==='r_har'?'wow':'happy';if(k==='r_har'||k==='r_rel'){shake=.7;growl()}if(c!=='kid')hopping(c,2,900);await speak(c,x,k);await wait(200)}}
     else{first=false;b.className='n';b.disabled=true;ask();const i=bad1++%2;cast.kid.userData.mood='calm';await speak(...guess[i]);if(me!==run)return;bad();cast[w].userData.mood='sad';await speak(w,...Q.h);if(me!==run)return;await wait(250);cast.kid.userData.mood='happy';hopping('kid',1,600);await speak(...again[i])}};return b});$('opts').replaceChildren(...bs)})}}
 $('lvl').textContent='';$('opts').replaceChildren();$('q').hidden=true;turn=-1;score();frame('all');moods({lion:'happy',fox:'happy',ibex:'happy',kid:'happy',teller:'happy'});walkTo('kid',home.kid,Z.kid,900);for(const k in cast){burst(cast[k].userData.x,1,1.4,50);hopping(k,3,1800)}good();
 const done=btns(['نُعيدُ القصّة','soft','s'],['نُعيدُ الأسئلة','go','q']);(async()=>{if(await speak(...bye[0]))await speak(...bye[1])})();
 const v=await done;quiet();stars.fill(0);if(v==='s'){$('score').replaceChildren();jump=false;await play(story,true);jump=false;await reset()}return quiz()}
/* ---------- البداية ---------- */
async function open(){audio();AC?.resume();$('start').hidden=true;elev=.12;tween(1200,x=>glow.intensity=Math.sin(x*Math.PI)*60);tween(1800,x=>moon.scale.setScalar(Math.max(.001,back(x))));
 pops.forEach(m=>{m.visible=true;setTimeout(()=>tween(1000,x=>m.rotation.x=-Math.PI/2*(1-back(x))),m.userData.d*1800)});
 await wait(700);await rise('teller');
 await play(intro,true);if(!jump)await play(story,true);jump=false;await reset();score();await quiz()}
$('start').onclick=open;$('mute').onclick=()=>{muted=!muted;audio();if(out)out.gain.value=muted?0:1;$('mute').textContent=muted?'تشغيل الصوت':'إيقاف الصوت'};
/* ---------- الحركة ---------- */
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;
 for(const k in cast){const c=cast[k],u=c.userData;if(u.up>.02){let tx=0;for(const j in cast)if(cast[j].userData.talk&&j!==k)tx=Math.sign(cast[j].userData.x-u.x)*.55;u.turn=(u.turn||0)+(tx-(u.turn||0))*(1-Math.exp(-dt*5));if(u.drawn)u.pose(c,t,dt);else{const r=u.turn;u.turn=-r;u.pose(c,t,dt);u.turn=r}const e=Math.max(-.6,Math.min(.6,u.turn))*-.5;u.lookX=e}else if(u.mouth)u.mouth.visible=false;place(c)}
 qk+=(telling-qk)*(1-Math.exp(-dt*4));quill.position.set(-home.teller-.95+Math.sin(t*2.6)*.25*qk,2.15+(1-qk)*7+Math.sin(t*5.1)*.1,-.7+Math.cos(t*2.6)*.1);quill.rotation.set(-.15,-.35,-.55+Math.sin(t*7)*.09*qk);if(qk>.6&&Math.random()<.5)spark(-quill.position.x,quill.position.y,quill.position.z+.1,(Math.random()-.5)*.4,-.4,.1,.9);
 if(Math.random()<.12)spark((Math.random()-.5)*11,.3,(Math.random()-.5)*5,(Math.random()-.5)*.2,.35+Math.random()*.3,0,3);
 for(let i=0;i<N;i++)if(pl[i]>0){pl[i]-=dt;const v=pv[i];pp[i*3]+=v[0]*dt;pp[i*3+1]+=v[1]*dt;pp[i*3+2]+=v[2]*dt;if(v[1]>1||v[1]<0)v[1]-=3.2*dt;if(pl[i]<=0)pp[i*3+1]=-50}pg.attributes.position.needsUpdate=true;
 camera(dt);R.render(S,cam);requestAnimationFrame(loop)}
Promise.all([pic('page43.jpg').then(v=>pics[0]=v),pic('page44.jpg').then(v=>pics[1]=v),loadD().then(people),(async()=>{const[a,za,b,zb]=await Promise.all([picture('sa.webp'),readDepth('z_sa.png'),picture('sb.webp'),readDepth('z_sb.png')]);const r=t=>t.image.naturalHeight/t.image.naturalWidth;art={a:{c:a,z:za,r:r(a)},b:{c:b,z:zb,r:r(b)}}})()].concat(['700 60px Naskh','700 30px Baloo'].map(f=>document.fonts.load(f,'مخ').catch(()=>{})))).then(()=>{build();shot.w=11.4;shot.x=0;shot.y=0;shot.h=6.4;elev=1.12;cur.e=1.12;requestAnimationFrame(loop);$('sb').textContent='المسوا الكتاب!';$('start').disabled=false;window.__ready=1});

