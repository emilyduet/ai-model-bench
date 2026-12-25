import * as T from 'three';
// 晚上的巷口：回收車、垃圾車、廚餘桶。yard(renderer, 寬, 高) → {draw(秒,{卡,去,走,亮,彈}), size}。作者 EmilyDuet｜https://github.com/emilyduet/ai-model-bench｜CC BY-NC 4.0
export function yard(r,W,H){
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.25;
const s=new T.Scene();s.background=new T.Color('#1b2a4a');s.fog=new T.Fog('#1b2a4a',22,60);const cam=new T.PerspectiveCamera(40,W/H,.1,200);
const m=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.6,...o});let G=s;
const add=(g,mt,x,y,z,sh=1)=>{const e=new T.Mesh(g,typeof mt=='string'?m(mt):mt);e.position.set(x,y,z);e.castShadow=!!sh;e.receiveShadow=true;G.add(e);return e},box=(w,h,d,c,x,y,z,sh)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,sh),cyl=(a,b,h,c,x,y,z,n=28)=>add(new T.CylinderGeometry(a,b,h,n),c,x,y,z);
const rbox=(w,h,d,q,c,x,y,z)=>{const p=new T.Shape(),a=w/2-q,b=h/2-q;p.absarc(a,b,q,0,Math.PI/2);p.absarc(-a,b,q,Math.PI/2,Math.PI);p.absarc(-a,-b,q,Math.PI,Math.PI*1.5);p.absarc(a,-b,q,Math.PI*1.5,Math.PI*2);const g=new T.ExtrudeGeometry(p,{depth:d,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:3,curveSegments:10});g.translate(0,0,-d/2);return add(g,c,x,y,z)};
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
s.add(new T.HemisphereLight('#9fb4ea','#4a4238',1.35));const moon=new T.DirectionalLight('#cfdcff',1.5);moon.position.set(-7,13,11);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-12,right:12,top:12,bottom:-6,far:50});moon.shadow.bias=-.0006;s.add(moon);
// 路面、人行道、房子
box(60,.2,40,m('#3b414d',{roughness:.95}),0,-.1,0,0);box(60,.3,3,'#8b8f98',0,.05,-9.2,0);
const RN=(q=>()=>(q=(q*16807)%2147483647)/2147483647)(31),wall=['#8a5f52','#6d7488','#8b7a5e','#5d7269','#7d6680'];
for(let i=0,x=-22;i<9;i++){const w=4.4+RN()*1.4,h=8+RN()*5,c=wall[i%5];box(w,h,3,c,x+w/2,h/2,-12,0);for(let a=0;a<3;a++)for(let b=0;b<Math.floor(h/2.4);b++){const on=RN()>.42;const e=box(w/3-.45,1.15,.1,on?m('#ffd98a',{emissive:'#ffb648',emissiveIntensity:.95}):m('#2a3550'),x+w*(a+.5)/3,1.9+b*2.3,-10.47,0)}
  box(w,.12,.7,'#3d4456',x+w/2,3.35,-10.2);x+=w+.08}
for(const x of [-8.6,8.6]){cyl(.07,.09,6.4,'#596273',x,3.2,-6.6);const l=cyl(.32,.42,.24,m('#fff2cc',{emissive:'#ffe6a0',emissiveIntensity:2.2}),x,6.4,-6.6);const p=new T.PointLight('#ffdc9a',38,17,1.7);p.position.set(x,6,-6);s.add(p)}
const LB={};const sign=(k,txt,bg,x,y,z,w=2.7)=>{const t=tex(640,200,(c,a,b)=>{c.fillStyle='#fff';c.beginPath();c.roundRect(0,0,a,b,40);c.fill();c.fillStyle=bg;c.beginPath();c.roundRect(12,12,a-24,b-24,30);c.fill();c.fillStyle='#fff';c.font='900 122px "Noto Sans TC","Microsoft JhengHei"';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,a/2,b/2+6)});
  const e=new T.Mesh(new T.PlaneGeometry(w,w*200/640),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,fog:false}));e.position.set(x,y,z);s.add(e);LB[k]=e};
const wheel=(x,y,z)=>{const a=cyl(.52,.52,.36,'#171a20',x,y,z);a.rotation.z=Math.PI/2;const b=cyl(.24,.24,.38,'#aeb6c2',x,y,z);b.rotation.z=Math.PI/2};
const lamp=(x,y,z,c,k=1.6)=>{const e=add(new T.SphereGeometry(.13,18,12),m(c,{emissive:c,emissiveIntensity:k}),x,y,z);e.castShadow=false;return e};
const ST=tex(512,64,(c,a,b)=>{c.fillStyle='#f5c518';c.fillRect(0,0,a,b);c.fillStyle='#20242c';for(let i=-1;i<9;i++){c.beginPath();c.moveTo(i*64,b);c.lineTo(i*64+32,b);c.lineTo(i*64+64,0);c.lineTo(i*64+32,0);c.fill()}}),bump=z=>box(2.6,.2,.16,new T.MeshStandardMaterial({map:ST,roughness:.6}),0,.86,z);
// 垃圾車（車尾朝鏡頭）
const A=new T.Group();s.add(A);G=A;const Y=m('#f2b90f',{roughness:.42}),Y2='#d99a06',DK='#20242c';
rbox(2.7,2.7,4.6,.25,Y,0,2.25,-3.2);box(2.72,.18,4.7,'#e8472b',0,1.35,-3.2);box(1.5,.36,7,DK,0,.74,-3);bump(-.02);box(2.5,2.1,1.7,Y,0,1.75,-6.4);
rbox(2.76,2.55,1.1,.3,Y,0,2.35,-.75);const hop=box(2.2,1.25,.5,m('#0d0f13',{roughness:1}),0,1.72,-.32,0);box(2.44,.16,.75,Y2,0,1.02,-.05);box(.16,1.5,.6,Y2,-1.2,1.72,-.1);box(.16,1.5,.6,Y2,1.2,1.72,-.1);box(2.5,.2,.6,Y2,0,2.44,-.1);
for(const x of [-1.05,1.05]){wheel(x,.52,-.75);wheel(x,.52,-1.95);wheel(x,.52,-5.6);lamp(x*1.05,2.95,-.15,'#ff3b2f',2.2);lamp(x*1.12,.86,.1,'#ff5a3c',1.4)}
const beacon=lamp(0,3.78,-.8,'#ffb020',3);const bl=new T.PointLight('#ffb020',18,9,1.8);bl.position.set(0,4,-.2);A.add(bl);A.position.set(1.15,0,-1.2);
// 廚餘桶（藍色，掛在垃圾車後面）
const F=new T.Group();s.add(F);G=F;const BL=m('#1f6fd0',{roughness:.45});cyl(.62,.5,1.35,BL,0,.76,0);const rim=add(new T.TorusGeometry(.62,.07,12,36),'#3f8ff0',0,1.44,0);rim.rotation.x=Math.PI/2;const inn=cyl(.56,.56,.05,'#3f3a20',0,1.36,0);for(const x of [-.66,.66]){const h=box(.16,.1,.4,'#1a5aac',x,1.18,0)}for(const x of [-.35,.35]){const w=cyl(.13,.13,.12,'#14171c',x,.13,.32);w.rotation.z=Math.PI/2}F.position.set(4.05,0,.55);
// 回收車（綠白，後斗打開）
const B=new T.Group();s.add(B);G=B;const GR=m('#2f9e5b',{roughness:.45});box(1.5,.36,7,DK,0,.74,-3);bump(-.1);box(2.5,2.3,1.8,'#f3f5f7',0,1.95,-6.3);box(2.76,.22,5,GR,0,1,-2.6);box(.14,2.5,5,GR,-1.31,2.3,-2.6);box(.14,2.5,5,GR,1.31,2.3,-2.6);box(2.76,.16,5,GR,0,3.6,-2.6);box(2.6,2.5,.12,'#1f7a43',0,2.3,-5);
for(const x of [-1.05,1.05]){wheel(x,.52,-.75);wheel(x,.52,-1.95);wheel(x,.52,-5.6);lamp(x*1.12,.86,.02,'#ff5a3c',1.4)}
const CM=['#d8b27a','#c79a5d','#9ec9e8','#cfe6f5','#e8e8ea','#7fb2d6'];for(let i=0;i<34;i++){const x=(RN()-.5)*2.1,z=-.5-RN()*3.6,y=1.3+RN()*(.5+Math.min(1.3,-z*.42)),q=.28+RN()*.32;const e=RN()>.45?box(q*1.5,q,q*1.2,CM[i%2],x,y,z):cyl(.12,.12,.5,m(CM[2+i%4],{roughness:.25}),x,y,z,14);e.rotation.set(RN()*3,RN()*3,RN()*3)}
const bl2=new T.PointLight('#fff1cf',14,6,1.7);bl2.position.set(0,3.2,-.9);B.add(bl2);B.position.set(-2.75,0,-1.2);
G=s;sign('車','回收車','#1f8a4c',-2.75,4.55,.1);sign('垃','垃圾車','#c77c00',1.0,4.75,.1);sign('廚','廚餘桶','#1f6fd0',4.05,2.45,.6,1.9);
const GO={車:[-2.75,2.1,-1.6],垃:[1.15,1.75,-1.7],廚:[4.05,1.15,.55]};
// 會飛的卡片
const cg=new T.Group(),cm=new T.MeshBasicMaterial({toneMapped:false,fog:false}),fr=new T.Mesh(new T.PlaneGeometry(2.24,2.24),new T.MeshBasicMaterial({color:'#fff',toneMapped:false,fog:false,side:T.DoubleSide})),pc=new T.Mesh(new T.PlaneGeometry(2.08,2.08),cm);pc.position.z=.012;cg.add(fr,pc);s.add(cg);cg.visible=false;
const halo=new T.PointLight('#fff',0,7,1.4);s.add(halo);const ez=x=>x<.5?2*x*x:1-(2-2*x)**2/2;
let N=0;const size=(w,h)=>{const a=w/h;cam.aspect=a;const half=5.6,d=Math.max(half/Math.tan(20*Math.PI/180)/a,9.4);cam.position.set(.55,3.1+Math.max(0,d-10)*.12,d+.6);cam.lookAt(.55,a<1.25?1.75:2.2,-1);cam.updateProjectionMatrix();N=d};size(W,H);
const home=()=>cam.aspect<1.25?new T.Vector3(.55,1.42,3.8):new T.Vector3(.65,1.68,4.2),K=()=>cam.aspect<1.25?1.5:.82;
return{s,cam,size,GO,LB,draw(t,o={}){const {卡,去,走=0,亮,彈}=o;bl.intensity=9+9*Math.sin(t*5.2);beacon.material.emissiveIntensity=1.8+1.6*Math.sin(t*5.2);
  for(const k in LB){const on=亮===k;LB[k].scale.setScalar(on?1.12+.05*Math.sin(t*9):1)}halo.intensity=亮?26:0;if(亮)halo.position.set(GO[亮][0],GO[亮][1]+.8,GO[亮][2]+2.2);
  cg.visible=!!卡&&走<1;if(cg.visible){if(cm.map!==卡){cm.map=卡;cm.needsUpdate=true}const a=home(),b=new T.Vector3(...GO[去||'垃']);let p=ez(Math.min(1,走));if(彈){const q=走<.5?走*2:2-走*2;p=ez(q)*.62}const c=a.clone().lerp(b,p);c.y+=Math.sin(p*Math.PI)*1.9;cg.position.copy(c);cg.scale.setScalar(K()*(1-p*(彈?.4:.66)));cg.rotation.set(-p*.6,Math.sin(t*1.6)*.12*(1-p),彈?Math.sin(走*18)*.25*走:p*2.6)}
  F.rotation.z=亮==='廚'?Math.sin(t*22)*.02:0;A.position.y=Math.sin(t*31)*.006;B.position.y=Math.sin(t*29+1)*.006;r.render(s,cam)},card:(f,sz=640)=>tex(sz,sz,f)}
}
