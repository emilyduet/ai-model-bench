// 四位原創角色：聖誕老人、火雞、麋鹿、阿嬤
import * as THREE from 'three';
import {Rig,Limb} from './rig.js';
import {V,clamp,lerp,ss,fluffy,canvas,hash,PI,TAU} from './util.js';
import {I} from './pose.js';
const mat=(c,r=.75,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,...o});
const cloth=(c,s=.6,o={})=>mat(c,.86,{sheen:s,sheenRoughness:.5,sheenColor:new THREE.Color(c).lerp(new THREE.Color('#fff'),.35),...o});
export const MT={red:cloth('#d3202c'),redD:cloth('#a81522'),white:cloth('#fff6ea',.8),skin:mat('#f6c3a0',.6,{sheen:.4,sheenColor:new THREE.Color('#ff9a7a')}),skinG:mat('#eeb893',.62,{sheen:.4,sheenColor:new THREE.Color('#ff9a7a')}),
 black:mat('#15151c',.35,{clearcoat:.6,clearcoatRoughness:.3}),gold:mat('#f3b73a',.25,{metalness:.85}),green:cloth('#1f9a57'),nose:mat('#f0432f',.35,{clearcoat:.6}),
 eye:mat('#120c10',.08,{clearcoat:1}),hi:new THREE.MeshBasicMaterial({color:'#ffffff'}),cheek:new THREE.MeshStandardMaterial({color:'#ff6f63',roughness:.9,transparent:true,opacity:.5,depthWrite:false}),mouth:mat('#6a1220',.5),tongue:mat('#f2707a',.5),line:mat('#7a3524',.7),
 brown:cloth('#6f3f28',.5),brownL:cloth('#965a35',.5),brownD:cloth('#40231a',.4),beak:mat('#ffc22e',.45,{clearcoat:.4}),wattle:mat('#e42b33',.4,{clearcoat:.5}),leg:mat('#f39a2a',.5),
 deer:cloth('#c98f5a',.55),deerD:cloth('#a56c3e',.5),cream:cloth('#f7e3c4',.6),antler:mat('#8b5a35',.7),hoof:mat('#4a2c1f',.45,{clearcoat:.3}),
 gray:cloth('#c9ccd6',.9),grayD:cloth('#a9adbb',.8),navy:cloth('#39406b',.5),blue:mat('#2e6fd6',.5),rub:mat('#f7f8fb',.6),wood:mat('#b77a45',.7),jade:mat('#2fae74',.2,{clearcoat:1}),glass:mat('#ffffff',.05,{transparent:true,opacity:.14,depthWrite:false}),
 rednose:mat('#ff2a22',.25,{clearcoat:1,emissive:'#ff1a10',emissiveIntensity:.6})};
const FT=['#d23a2e','#f08a24','#f7c843'].map(c=>cloth(c,.6,{side:THREE.DoubleSide}));
const S=(r,a=32,b=24)=>new THREE.SphereGeometry(r,a,b);
function mesh(g,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;return o}
const arc=(r,t,a)=>new THREE.TorusGeometry(r,t,10,24,a);
// 沿著剪影轉一圈的身體
function lathe(pts,seg=56,sx=1,sz=1){const c=new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],0)));const q=c.getPoints(48).map(p=>new THREE.Vector2(Math.max(.0005,p.x),p.y));const g=new THREE.LatheGeometry(q,seg);g.scale(sx,1,sz);g.computeVertexNormals();return g}
const ring=(R,r,y,amp=.012,sx=1,sz=1)=>{const g=new THREE.TorusGeometry(R,r,20,80);g.rotateX(PI/2);if(amp)fluffy(g,amp,34);g.scale(sx,1,sz);g.translate(0,y,0);return g};
function floral(){return canvas(1024,1024,(g,w,h)=>{g.fillStyle='#c8202f';g.fillRect(0,0,w,h);const fl=(x,y,r,c1,c2,k)=>{for(let l=3;l>0;l--){g.fillStyle=l===3?c1:l===2?c2:'#fff0f0';for(let i=0;i<7;i++){const a=i/7*TAU+k+l*.4,q=r*l/3*.62;g.beginPath();g.ellipse(x+Math.cos(a)*q,y+Math.sin(a)*q,r*l/3*.52,r*l/3*.42,a,0,TAU);g.fill()}}g.fillStyle='#ffd54a';g.beginPath();g.arc(x,y,r*.16,0,TAU);g.fill()};
  for(const[x,y,r,a]of[[120,170,60,0],[420,90,50,1],[690,230,64,2],[930,90,50,.4],[250,420,58,1.7],[540,480,66,.9],[850,500,60,2.2],[90,680,56,.2],[380,740,64,1.1],[680,770,58,2.7],[940,800,60,.6],[210,940,52,1.9],[540,960,50,.1]]){for(let i=0;i<4;i++){g.fillStyle=i%2?'#2f8f4a':'#1f6f3d';g.save();g.translate(x,y);g.rotate(a+i*1.6);g.beginPath();g.ellipse(r*1.25,0,r*.55,r*.24,.2,0,TAU);g.fill();g.restore()}fl(x,y,r,a>1.5?'#ffb3c4':'#ff7f9e',a>1.5?'#ff7f9e':'#ffd9e2',a)}})}
function checks(){return canvas(512,512,(g,w)=>{g.fillStyle='#fdf6e6';g.fillRect(0,0,w,w);g.fillStyle='rgba(70,130,210,.32)';for(let i=0;i<8;i++){g.fillRect(i*64,0,30,w);g.fillRect(0,i*64,w,30)}})}
export class Char{
 constructor(sp){this.sp=sp;this.id=sp.id;this.rig=new Rig(sp);this.obj=this.rig.outer;this.face={};this.props={};this.tips=[]}
 // 眼睛：黑亮大眼＋兩顆高光，開心時變成彎彎的弧線
 eyes(x,y,z,r,{white=0,tilt=.18}={}){this.face.eyes=[1,-1].map(s=>{const g=new THREE.Group();g.position.set(s*x,y,z);g.rotation.y=s*tilt*2;const op=new THREE.Group();g.add(op);let pu=op;if(white){op.add(mesh(S(r*1.45),mat('#fffdf6',.25,{clearcoat:.8}),0,0,-r*.3,1,1.08,.62));pu=new THREE.Group();pu.position.z=r*.42;op.add(pu)}
   pu.add(mesh(S(r),MT.eye,0,0,0,.82,1,.45),mesh(S(r*.3,16,12),MT.hi,r*.26,r*.36,r*.4),mesh(S(r*.14,12,10),MT.hi,-r*.24,-r*.3,r*.4));
   const ha=mesh(arc(r*.8,r*.2,PI),MT.eye,0,-r*.25,r*.32);g.add(ha);this.rig.head.add(g);return{g,op,pu,ha}})}
 brows(x,y,z,geo,m,rz=.12){this.face.brows=[1,-1].map(s=>{const b=mesh(geo,m,s*x,y,z);b.rotation.z=-s*rz;b.userData={y,s,rz};this.rig.head.add(b);return b})}
 mouth(y,z,w,{smile=1,m=MT.line,tilt=0}={}){const g=new THREE.Group();g.position.set(0,y,z);g.rotation.x=tilt;const o=new THREE.Group();o.add(mesh(S(w),MT.mouth,0,0,0,1,1,.3),mesh(S(w*.62),MT.tongue,0,-w*.5,w*.12,1,.6,.32));g.add(o);const sm=mesh(arc(w*.95,w*.13,PI*.72),m,0,w*.75,w*.08);sm.rotation.z=PI+PI*.14;g.add(sm);this.rig.head.add(g);this.face.mouth={g,o,sm,w}}
 setFace(p,open,shape,blink){const f=this.face,wide=p[I.ew],happy=p[I.eh]>.5;for(const e of f.eyes||[]){e.ha.visible=happy;e.op.visible=!happy;const b=Math.max(.08,1-blink);e.op.scale.set(1+wide*.22,(1+wide*.3)*b,1);if(e.pu!==e.op)e.pu.scale.setScalar(1-wide*.42)}
  for(const b of f.brows||[]){const u=b.userData;b.position.y=u.y+p[I.br]*.05+wide*.04;b.rotation.z=-u.s*(u.rz+p[I.br]*.0+(p[I.br]<0?p[I.br]*.6:p[I.br]*.25))}
  const o=clamp(Math.max(open,p[I.mo]),0,1.2);if(f.mouth){const m=f.mouth;m.o.visible=o>.07;m.sm.visible=o<=.07;const r=lerp(1.05,.62,shape);m.o.scale.set(lerp(.7,r,clamp(o*2)),.16+o*.95,1);m.sm.scale.set(1,p[I.sm]>=0?1:-1,1);m.o.position.y=-o*m.w*.35}
  if(f.jaw){f.jaw.rotation.x=.04+o*.62;if(f.up)f.up.rotation.x=-o*.16}}
 // 帽子、圍巾、肉垂這些軟的東西跟著慢半拍
 dyn(d,g){for(const t of this.tips){const k=t.k,e=V(...t.end);e.x-=d.vx*k+d.ry*.25*k;e.y-=d.vy*k*.7;e.z-=d.vz*k-d.rx*.2*k;e.addScaledVector(g,t.g||0).addScaledVector(V(0,-1,0),-(t.g||0));if(t.wind&&d.wind){const w=d.wind,ph=d.t*9+(t.ph||0);e.x+=-w*t.wind*(1+.12*Math.sin(ph));e.y+=w*t.wind*(.75+.35*Math.sin(ph*1.3+1));e.z+=w*.1*Math.sin(ph*1.7)}
   const m=V(...t.mid).lerp(e,.18);if(t.wind&&d.wind)m.y+=Math.sin(d.t*9+(t.ph||0)-1.5)*.07;t.l.set(V(...t.base),m,e);if(t.ball){t.ball.position.copy(e)}}}
}
const hatMat=MT.red;
function santaHat(c,R,y,z,len,k=1){const h=c.rig.head;const band=mesh(ring(R,R*.23,0,.016),MT.white,0,y,z);band.rotation.x=-.16;h.add(band);const l=new Limb(hatMat,0,0,{rings:24,segs:26,prof:t=>R*1.02*(1-t)**.75*(1-.12*t)+.018});h.add(l);
 const ball=new THREE.Group();ball.add(mesh(fluffy(S(R*.34,36,28),.012,40),MT.white));h.add(ball);c.tips.push({l,base:[0,y-.01,z],mid:[R*.16,y+len*.62,z-R*.18],end:[R*1.12,y+len*.62,z-R*.5],k:k,g:len*.35,ball})}
export function santa(){const c=new Char({id:'santa',hipY:.5,waist:.62,neckY:1.18,headC:[0,1.5,.05],headR:.36,body:{c:[0,.8,0],r:[.56,.5,.55]},hipW:.2,hipJ:.42,legLen:.42,ankle:.13,toe:.16,toeOut:.32,kneeOut:.35,stance:.21,sh:[.4,1.06,.02],armLen:.7,armR:[.135,.115],handR:.12,handHalf:.085,legR:[.165,.13],armMat:MT.red,legMat:MT.redD,h:2.2,w:.72}),r=c.rig;
 r.skin(lathe([[0,.3],[.3,.31],[.47,.4],[.555,.58],[.565,.76],[.5,.95],[.36,1.12],[.2,1.2],[0,1.22]],64,1,.98),MT.red);r.skin(ring(.47,.075,.4,.014,1,.98),MT.white);
 const belt=new THREE.CylinderGeometry(.578,.582,.11,64,1,true);belt.scale(1,1,.98);belt.translate(0,.68,0);r.skin(belt,mat('#1a1a20',.4,{clearcoat:.5,side:THREE.DoubleSide}));
 const bk=new THREE.TorusGeometry(.085,.022,12,4);bk.rotateZ(PI/4);bk.scale(1.15,.95,1);bk.translate(0,.68,.575);r.skin(bk,MT.gold);
 for(const[y,z]of[[.86,.55],[1.0,.455]]){const b=S(.036,20,16);b.translate(0,y,z);r.skin(b,MT.white)}r.skin(ring(.27,.075,1.17,.014),MT.white);
 for(const a of r.arm){a.h.add(mesh(fluffy(new THREE.TorusGeometry(.1,.048,18,48).rotateX(PI/2),.01,40),MT.white,0,-.045,0),mesh(S(.115),MT.green,0,.055,0,.95,1.1,.72),mesh(S(.05),MT.green,-a.s*.1,.03,.03,1,1.35,1,0,0,a.s*.7));r.chest.add(mesh(S(.145),MT.red,a.s*.385,1.05-.62,.02))}
 for(const l of r.leg){l.f.add(mesh(fluffy(new THREE.TorusGeometry(.125,.045,16,48).rotateX(PI/2),.01,40),MT.white,0,.06,0),mesh(new THREE.CylinderGeometry(.125,.13,.14,32),MT.black,0,-.01,0),mesh(S(.135),MT.black,0,-.055,.07,1,.6,1.45),mesh(new THREE.CylinderGeometry(.14,.14,.03,32),MT.black,0,-.115,.06,1,1,1.4))}
 const h=r.head;h.add(mesh(S(.34,48,36),MT.skin,0,.02,0,1,1,.95),mesh(fluffy(S(.2,40,30),.016,24),MT.white,.23,-.1,-.02,.75,1.1,.9),mesh(fluffy(S(.2,40,30),.016,24),MT.white,-.23,-.1,-.02,.75,1.1,.9));
 h.add(mesh(fluffy(S(.3,64,48),.022,17),MT.white,0,-.22,.13,1.02,.85,.72),mesh(fluffy(S(.19,48,36),.018,20),MT.white,0,-.42,.17,1,.85,.75),mesh(fluffy(S(.3,48,36),.02,16),MT.white,0,.02,-.1,1.12,1,.9));
 for(const s of[1,-1]){h.add(mesh(fluffy(S(.12,36,28),.01,28),MT.white,s*.1,-.085,.345,1.15,.55,.6,0,s*.25,-s*.28),mesh(S(.07),MT.cheek,s*.2,-.02,.262,1,.75,.4,0,s*.6,0),mesh(S(.075),MT.skin,s*.335,.02,.02,.6,1,.8))}
 h.add(mesh(S(.075),MT.nose,0,-.02,.375,1.05,.95,.95));c.eyes(.125,.1,.3,.058);c.brows(.13,.215,.292,fluffy(S(.06,24,18).scale(1.15,.42,.5),.006,50),MT.white);c.mouth(-.185,.355,.085,{});
 santaHat(c,.315,.2,-.02,.62,1.1);return c}
export function turkey(){const c=new Char({id:'turkey',hipY:.62,waist:.72,neckY:1.18,neckZ:.1,headC:[0,1.6,.2],headR:.25,body:{c:[0,.9,0],r:[.44,.44,.45]},hipW:.15,hipJ:.58,legLen:.55,ankle:.07,toe:.12,toeOut:.25,kneeOut:.25,stance:.17,sh:[.35,1.04,.02],armLen:.58,armR:[.11,.085],handR:.09,handHalf:.06,legR:[.042,.034],armMat:MT.brownL,legMat:MT.leg,h:2.25,w:.78}),r=c.rig;
 r.skin(lathe([[0,.44],[.22,.47],[.38,.6],[.445,.82],[.42,1.0],[.3,1.17],[.18,1.27],[0,1.31]],64),MT.brown);
 {const g=S(.37,48,36);g.scale(.95,1.02,.5);g.translate(0,.84,.255);r.skin(g,MT.brownL)}
 for(let k=0;k<3;k++)for(let i=0;i<4-(k%2);i++){const n=4-(k%2),x=(i-(n-1)/2)*.13,y=1.0-k*.13,g=S(.07,18,14);g.scale(.9,.62,.35);g.translate(x,y,.3+Math.sqrt(Math.max(0,.19-x*x-(y-.84)**2))*.42);r.skin(g,k%2?MT.deer:MT.deerD)}
 // 尾巴扇子：紅、橘、黃三層
 c.tail=new THREE.Group();c.tail.position.set(0,.92-.72,-.36);r.chest.add(c.tail);c.fe=[];const fs=(l,w)=>{const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(w*.35,l*.3,w*1.05,l*.62,w*.72,l*.88);s.bezierCurveTo(w*.45,l*1.04,-w*.45,l*1.04,-w*.72,l*.88);s.bezierCurveTo(-w*1.05,l*.62,-w*.35,l*.3,0,0);const g=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelSize:.014,bevelThickness:.012,bevelSegments:4,curveSegments:16});return g};
 [[13,.86,.135,0],[11,.66,.125,1],[9,.46,.11,2]].forEach(([n,l,w,m],L)=>{for(let i=0;i<n;i++){const a=(i/(n-1)-.5),o=mesh(fs(l,w),FT[m],0,0,L*.045);if(L===0){const tip=mesh(S(.05,16,12),MT.cream,0,l*.86,.014,1.1,.8,.35);o.add(tip)}o.userData={a,L};c.tail.add(o);c.fe.push(o)}});
 for(const a of r.arm){for(let i=0;i<4;i++)a.h.add(mesh(S(.075,24,18),i%2?MT.brownL:MT.brown,-a.s*(i-1.5)*.045,.1-Math.abs(i-1.2)*.025,-.01*i,.62,1.75-.12*i,.42,0,0,a.s*(i-1.5)*.3));a.h.add(mesh(S(.085),MT.brownL,0,0,0,1,1,.8));r.chest.add(mesh(S(.125),MT.brownL,a.s*.33,1.03-.72,.02,1,1.1,1))}
 for(const l of r.leg){for(const a of[-.55,0,.55])l.f.add(mesh(S(.035),MT.leg,Math.sin(a)*.085,-.045,Math.cos(a)*.085,.9,.72,2.7,0,a,0));l.f.add(mesh(S(.045),MT.leg,0,-.02,0,1,1,1),mesh(S(.03),MT.leg,0,-.045,-.05,.8,.7,1.6));r.pelvis.add(mesh(S(.12),MT.brown,l.s*.15,-.04,0,1,1.1,1))}
 const nk=new Limb(MT.brownL,.17,.13);r.chest.add(nk);c.neckL=nk;const h=r.head;h.add(mesh(S(.235,48,36),MT.brownL,0,0,0,1,1.02,.98));
 for(const s of[1,-1])h.add(mesh(S(.055),MT.cheek,s*.155,-.055,.158,1,.75,.4,0,s*.7,0));c.eyes(.108,.085,.165,.064,{white:1,tilt:.12});c.brows(.11,.225,.17,S(.05,20,14).scale(1.1,.3,.35),MT.brownD,.05);
 const up=new THREE.Group();up.position.set(0,-.035,.2);const ub=new THREE.SphereGeometry(.1,32,20,0,TAU,0,PI/2);up.add(mesh(ub,MT.beak,0,0,.01,.8,.72,1.45));const jaw=new THREE.Group();jaw.position.copy(up.position);jaw.add(mesh(new THREE.SphereGeometry(.09,32,20,0,TAU,PI/2,PI/2),MT.beak,0,.004,.01,.76,.5,1.35),mesh(S(.06,20,14),MT.tongue,0,.0,.05,.75,.2,1.2));h.add(up,jaw,mesh(S(.075,24,18),MT.mouth,0,-.04,.19,.9,.5,.8));c.face.jaw=jaw;c.face.up=up;
 const w=new Limb(MT.wattle,.028,.06,{prof:t=>.026+.036*Math.sin(PI*Math.min(1,t*.8+.1))});h.add(w);const wb=new THREE.Group();wb.add(mesh(S(.052),MT.wattle));h.add(wb);c.tips.push({l:w,base:[.02,-.09,.235],mid:[.02,-.18,.27],end:[.02,-.27,.25],k:.55,g:.1,ball:wb});
 santaHat(c,.135,.2,-.01,.32,.6);return c}
export function deer(){const c=new Char({id:'deer',hipY:.62,waist:.74,neckY:1.3,headC:[0,1.62,.06],headR:.33,body:{c:[0,.95,0],r:[.42,.46,.4]},hipW:.17,hipJ:.56,legLen:.52,ankle:.09,toe:.12,toeOut:.22,kneeOut:.25,stance:.18,sh:[.34,1.2,0],armLen:.68,armR:[.105,.085],handR:.095,handHalf:.075,legR:[.13,.09],armMat:MT.deer,legMat:MT.deer,h:2.5,w:.74}),r=c.rig;
 r.skin(lathe([[0,.47],[.24,.49],[.38,.62],[.42,.85],[.38,1.08],[.27,1.26],[.16,1.36],[0,1.4]],64,1,.95),MT.deer);{const g=S(.33,48,36);g.scale(.9,1.2,.45);g.translate(0,.86,.262);r.skin(g,MT.cream)}
 r.pelvis.add(mesh(S(.09),MT.cream,0,.02,-.42,.8,1.1,.9));
 for(const a of r.arm){a.h.add(mesh(new THREE.CylinderGeometry(.088,.082,.06,28),MT.hoof,0,-.005,0),mesh(S(.095),MT.hoof,0,.055,0,.95,.95,.85),mesh(S(.03),MT.hoof,-a.s*.09,.02,.03,1.1,1.6,1.1,0,0,a.s*.7));r.chest.add(mesh(S(.118),MT.deer,a.s*.325,1.185-.74,0))}
 for(const l of r.leg)l.f.add(mesh(new THREE.CylinderGeometry(.095,.125,.13,28),MT.hoof,0,-.025,.02,1,1,1.15),mesh(S(.1),MT.hoof,0,-.04,.05,1.05,.5,1.2));
 r.chest.add(mesh(ring(.215,.085,0,.012),MT.green,0,1.33-.74,.02,1,1,1,.08));for(const[x,ph,e]of[[.1,0,[.2,.1,.5]],[-.02,1.4,[.05,.02,.52]]]){const l=new Limb(MT.green,.075,.085,{prof:t=>.075+.02*t,flat:.3});r.chest.add(l);const fr=new THREE.Group();for(let i=0;i<4;i++)fr.add(mesh(S(.02,12,10),MT.cream,(i-1.5)*.045,-.03,0,1,1.9,.8));r.chest.add(fr);c.tips.push({l,base:[x,.55,.2],mid:[x+.05,.4,.43],end:e,k:.9,g:.1,wind:.75,ph,ball:fr})}
 const h=r.head;h.add(mesh(S(.32,48,36),MT.deer,0,.05,0,.98,1,.95),mesh(S(.21,44,32),MT.cream,0,-.1,.225,1.08,.8,.85),mesh(S(.088),MT.rednose,0,-.01,.41,1.05,.92,.9));
 for(const s of[1,-1]){h.add(mesh(S(.13),MT.deer,s*.37,.17,-.04,1.25,.62,.4,0,-s*.3,s*.35),mesh(S(.09),mat('#f2b79a',.8),s*.385,.17,-.005,1.2,.52,.3,0,-s*.3,s*.35),mesh(S(.06),MT.cheek,s*.215,-.03,.225,1,.75,.4,0,s*.7,0));
  // 鹿角＋小燈泡
  const br=(pts,r0,r1)=>{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(s*p[0],p[1],p[2]))),24,r0,12);const o=mesh(g,MT.antler);h.add(o,mesh(S(r0,14,10),MT.antler,s*pts.at(-1)[0],pts.at(-1)[1],pts.at(-1)[2]))};
  br([[.12,.32,-.02],[.17,.45,-.04],[.3,.58,-.05],[.32,.76,-.02]],.034);br([[.17,.45,-.04],[.12,.56,.0],[.13,.66,.03]],.027);br([[.27,.55,-.05],[.4,.6,-.04],[.46,.69,-.02]],.027)}
 c.bulbs=[];const BC=['#ff4b3e','#ffd23e','#3ee07a','#4aa8ff','#ff7ad0'];[[.32,.76],[.13,.66],[.46,.69],[.23,.5],[.38,.58]].forEach(([x,y],i)=>{for(const s of[1,-1]){const m=new THREE.MeshStandardMaterial({color:BC[(i+(s>0?0:2))%5],emissive:BC[(i+(s>0?0:2))%5],emissiveIntensity:1.5,roughness:.3});h.add(mesh(S(.036,18,14),m,s*x,y-.055,.015,.9,1.25,.9));c.bulbs.push(m)}});
 c.eyes(.135,.11,.268,.062);c.brows(.14,.235,.27,S(.05,20,14).scale(1.1,.28,.35),MT.deerD,.08);c.mouth(-.155,.385,.07,{tilt:.25});return c}
export function granny(){const T=floral(),fab=cloth('#ffffff',.4,{map:T});const T2=T.clone();T2.wrapS=T2.wrapT=THREE.RepeatWrapping;T2.repeat.set(1,.6);const slv=cloth('#ffffff',.4,{map:T2});T.wrapS=T.wrapT=THREE.RepeatWrapping;T.repeat.set(2.4,1);
 const c=new Char({id:'granny',hipY:.5,waist:.62,neckY:1.14,headC:[0,1.44,.04],headR:.35,body:{c:[0,.82,0],r:[.45,.46,.44]},hipW:.17,hipJ:.44,legLen:.42,ankle:.09,toe:.13,toeOut:.25,kneeOut:.3,stance:.18,sh:[.34,1.04,0],armLen:.62,armR:[.115,.1],handR:.085,handHalf:.07,legR:[.135,.115],armMat:slv,legMat:MT.navy,h:2.15,w:.68}),r=c.rig;
 r.skin(lathe([[0,.36],[.3,.37],[.43,.45],[.45,.65],[.43,.85],[.34,1.05],[.2,1.17],[0,1.2]],64,1,.97),fab);r.skin(lathe([[0,.3],[.24,.31],[.37,.4],[.41,.5],[.3,.56],[0,.56]],48,1,.97),MT.navy);
 // 圍裙：貼著身體前面的一片
 {const q=new THREE.CatmullRomCurve3([[.45,.4],[.468,.65],[.448,.85],[.362,1.04]].map(p=>V(p[0],p[1],0))).getPoints(30).map(p=>new THREE.Vector2(p.x,p.y));const g=new THREE.LatheGeometry(q,48,-1.0,2.0);g.scale(1.012,1,1.0);const ap=cloth('#fff',.3,{map:checks(),side:THREE.DoubleSide});ap.map.wrapS=ap.map.wrapT=THREE.RepeatWrapping;ap.map.repeat.set(1.4,1);r.skin(g,ap);
  const pk=new THREE.LatheGeometry([.56,.6,.68,.74].map(y=>new THREE.Vector2(.476,y)),24,-.38,.76);pk.scale(1.012,1,1);r.skin(pk,cloth('#f6c945',.4,{side:THREE.DoubleSide}));const bt=new THREE.TorusGeometry(.455,.018,10,64);bt.rotateX(PI/2);bt.translate(0,.86,0);bt.scale(.985,1,.96);r.skin(bt,MT.blue)}
 r.skin(ring(.2,.045,1.14,0),MT.jade);
 for(const a of r.arm){a.h.add(mesh(new THREE.TorusGeometry(.085,.022,12,32).rotateX(PI/2),MT.white,0,-.035,0),mesh(S(.082),MT.skinG,0,.045,0,.95,1.15,.7),mesh(S(.034),MT.skinG,-a.s*.075,.03,.025,1,1.5,1,0,0,a.s*.7),mesh(new THREE.TorusGeometry(.078,.014,10,32).rotateX(PI/2),MT.jade,0,-.005,0));r.chest.add(mesh(S(.128),slv,a.s*.325,1.03-.62,0))}
 // 藍白拖
 for(const l of r.leg)l.f.add(mesh(S(.085),MT.skinG,0,-.02,.05,.9,.62,1.5),mesh(new THREE.CylinderGeometry(.105,.105,.032,32),MT.rub,0,-.074,.055,.95,1,1.6),mesh(new THREE.TorusGeometry(.084,.026,10,24,PI),MT.blue,0,-.055,.1,1.0,1.0,1.9),mesh(new THREE.CylinderGeometry(.108,.108,.012,32),MT.blue,0,-.09,.055,.95,1,1.6));
 const h=r.head;h.add(mesh(S(.33,48,36),MT.skinG,0,0,0,1,.98,.95));let n=0;for(let i=0;i<150&&n<74;i++){const y=1-(i+.5)/75,a=i*2.39996,q=Math.sqrt(Math.max(0,1-y*y)),x=Math.cos(a)*q,z=Math.sin(a)*q;if(y<-.55)break;if(z>.42&&y<.62)continue;n++;h.add(mesh(S(.09,18,14),n%3?MT.gray:MT.grayD,x*.32,y*.32+.035,z*.31-.02,1+hash(i)*.25))}
 const bun=new THREE.Group();bun.position.set(0,.42,-.08);bun.add(mesh(S(.145,32,24),MT.gray));for(let i=0;i<9;i++){const a=i/9*TAU;bun.add(mesh(S(.062,16,12),i%2?MT.grayD:MT.gray,Math.cos(a)*.12,.02+.05*Math.sin(i*2.3),Math.sin(a)*.12))}bun.add(mesh(new THREE.TorusGeometry(.12,.024,10,32).rotateX(PI/2),MT.red,0,-.07,0),mesh(new THREE.CylinderGeometry(.012,.012,.42,10),MT.gold,0,.03,0,1,1,1,0,.5,1.25),mesh(S(.035),MT.jade,.2,.1,-.09));h.add(bun);c.bun=bun;
 for(const s of[1,-1]){h.add(mesh(S(.07),MT.cheek,s*.185,-.075,.25,1,.75,.4,0,s*.65,0),mesh(new THREE.TorusGeometry(.098,.013,12,40),MT.gold,s*.125,.035,.318,1,1,1,0,s*.22,0),mesh(new THREE.CircleGeometry(.095,32),MT.glass,s*.125,.035,.322,1,1,1,0,s*.22,0),mesh(S(.06),MT.skinG,s*.325,0,0,.6,1,.8),mesh(S(.028),MT.jade,s*.345,-.085,.02),mesh(new THREE.CylinderGeometry(.008,.008,.26,8),MT.gold,s*.275,.04,.2,1,1,1,PI/2,0,s*.12))}
 h.add(mesh(new THREE.CylinderGeometry(.01,.01,.06,8),MT.gold,0,.045,.34,1,1,1,0,0,PI/2),mesh(S(.045),MT.skinG,0,-.035,.325,1.1,.9,.9));c.eyes(.12,.03,.278,.042,{tilt:.15});c.brows(.125,.165,.272,S(.045,20,14).scale(1.1,.28,.35),MT.grayD,.12);c.mouth(-.145,.282,.07,{tilt:-.12});return c}
