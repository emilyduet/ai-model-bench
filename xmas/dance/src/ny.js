// 跨年的頂樓：磚地、水塔、鐵皮屋、燈串、停好的雪橇、城市夜景、跟著歌詞倒數的 LED 看板
import * as THREE from 'three';
import {Batch,std,tex,mk,glow} from './stage.js';
import {V,hash,canvas,FONT,clamp,lerp,ss,mod,fract,TAU,PI} from './util.js';
export const BOARD={x:0,y:3.3,z:-3.9,w:4.8,h:1.8};
export class NyRoof{
 constructor(scene,stage,pt,song){this.st=stage;this.song=song;const g=stage.sets.party=new THREE.Group();scene.add(g);const M=stage.M,B=new Batch();this.g=g;
  const brick=tex(512,512,(c,w)=>{c.fillStyle='#4a3632';c.fillRect(0,0,w,w);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const k=.86+hash(i*7+j*31)*.28;c.fillStyle=`rgb(${[150,78,62].map(v=>Math.round(v*k)).join()})`;c.fillRect(i*64+2,j*64+2,60,60);c.fillStyle='rgba(255,255,255,.05)';c.fillRect(i*64+2,j*64+2,60,8)}});
  const fl=mk(std('#ffffff',.62,{map:brick}),2.4),W=pt?18:22;B.box(fl,W,.3,17,0,-.15,1.8);
  // 矮牆＋欄杆
  B.box(M.wall[1],W,.85,.24,0,.42,-5.6);B.box(M.conc,W+.1,.1,.36,0,.88,-5.6);for(const s of[-1,1]){B.box(M.wall[1],.24,.85,12,s*W/2,.42,-.2);B.box(M.conc,.36,.1,12,s*W/2,.88,-.2)}
  for(let i=0;i<=22;i++)B.cyl(M.rail,.02,.02,.55,-W/2+i*W/22,1.18,-5.6,8);B.box(M.rail,W,.05,.05,0,1.46,-5.6);
  // 不鏽鋼水塔兩座
  const tank=(x,z,k)=>{for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])B.box(M.rail,.09,.9*k,.09,x+a*.6*k,.45*k,z+b*.6*k);B.box(M.rail,1.5*k,.08,1.5*k,x,.9*k,z);B.add(M.steel,new THREE.CylinderGeometry(.82*k,.82*k,1.75*k,56),x,1.82*k,z);for(const y of[1.2,1.82,2.44])B.add(M.steel,new THREE.TorusGeometry(.825*k,.03,8,56).rotateX(PI/2),x,y*k,z);B.add(M.steel,new THREE.SphereGeometry(.82*k,48,16,0,TAU,0,PI/2).scale(1,.4,1),x,2.7*k,z);B.cyl(M.steel,.2*k,.2*k,.14,x,3.06*k,z)};
  tank(-5.5,-3.4,1.05);tank(-7.4,-3.9,.9);
  // 鐵皮樓梯間＋紅門
  B.box(M.wall[3],2.6,2.5,2.2,6.4,1.25,-4.0);B.box(M.roof,3.0,.1,2.6,6.4,2.62,-3.95,0,.06);B.box(M.red,1.0,1.95,.08,6.0,.98,-2.87);B.box(M.steel,.06,.2,.08,5.62,1.0,-2.8);B.box(M.winA[1],.6,.6,.06,7.1,1.6,-2.88);
  // 盆栽
  for(let i=0;i<9;i++){const x=(i<5?-3.9-i*.62:4.3+(i-5)*.62),z=-5.1+hash(i)*.35,k=.8+hash(i+4)*.5;B.cyl(M.pot,.2*k,.15*k,.32*k,x,.16*k,z,18);for(let j=0;j<4;j++)B.add(M.leaf,new THREE.SphereGeometry(.17*k,12,9),x+(hash(i*5+j)-.5)*.3*k,.42*k+hash(i+j*3)*.24*k,z+(hash(i*3+j)-.5)*.2*k)}
  // 小桌子和四碗泡麵
  const tx=pt?3.0:4.6,tz=-2.4;B.cyl(std('#e8574a',.5),.62,.62,.05,tx,.72,tz,40);B.cyl(M.rail,.04,.04,.7,tx,.36,tz,10);B.cyl(M.rail,.3,.34,.04,tx,.03,tz,24);
  const cup=std('#f4efe2',.5),soup=std('#e8a23a',.35),egg=std('#ffffff',.5),yolk=std('#ffb02e',.4);for(let i=0;i<4;i++){const a=i/4*TAU+.5,x=tx+Math.cos(a)*.34,z=tz+Math.sin(a)*.34;B.cyl(cup,.13,.09,.17,x,.83,z,24);B.cyl(soup,.118,.118,.02,x,.912,z,24);B.add(egg,new THREE.SphereGeometry(.05,14,10).scale(1,.4,1),x+.03,.925,z);B.add(yolk,new THREE.SphereGeometry(.026,12,8).scale(1,.6,1),x+.03,.94,z)}
  // 燈串：四條，從牆邊桿子拉到桿子
  const pole=(x,z)=>B.cyl(M.rail,.045,.045,4.6,x,2.3,z,12);const X=pt?3.6:5.0;for(const s of[-1,1]){pole(s*X,-4.9);pole(s*X,1.9)}
  const wire=(a,b,sag,n)=>{let p=null;for(let i=0;i<=n;i++){const u=i/n,q=a.clone().lerp(b,u);q.y-=sag*4*u*(1-u);if(i&&i<n){B.add(stage.bulb[i%4],new THREE.SphereGeometry(.062,14,10),q.x,q.y-.07,q.z);B.cyl(M.dark,.022,.022,.05,q.x,q.y-.015,q.z,8)}if(p){const d=q.clone().sub(p),L=d.length(),c=new THREE.CylinderGeometry(.009,.009,L,6);c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));const m=p.clone().add(q).multiplyScalar(.5);B.add(M.dark,c,m.x,m.y,m.z)}p=q}};
  for(const s of[-1,1])wire(V(s*X,4.55,-4.9),V(s*X,4.55,1.9),.4,15);wire(V(-X,4.55,-4.9),V(X,4.55,1.9),.5,24);wire(V(X,4.55,-4.9),V(-X,4.55,1.9),.5,24);
  // 看板
  const b=BOARD;for(const s of[-1,1]){B.box(M.rail,.16,b.y+b.h/2,.16,s*(b.w/2-.5),(b.y+b.h/2)/2,b.z-.2);}B.box(M.dark,b.w+.3,b.h+.3,.22,b.x,b.y,b.z-.1);
  g.add(B.build());
  this.cv=document.createElement('canvas');this.cv.width=1152;this.cv.height=432;this.sm=document.createElement('canvas');this.sm.width=128;this.sm.height=48;this.tx=new THREE.CanvasTexture(this.cv);this.tx.colorSpace=THREE.SRGBColorSpace;this.tx.anisotropy=8;this.bm=glow('#ffffff',1.05,{emissiveMap:this.tx});const s=new THREE.Mesh(new THREE.PlaneGeometry(b.w,b.h),this.bm);s.position.set(b.x,b.y,b.z+.02);g.add(s);
  this.bl=new THREE.PointLight('#ffb24a',6,14,1.4);this.bl.position.set(0,b.y,b.z+1.4);g.add(this.bl);
  // 城市：近處矮房子、遠處高樓、一座最高的樓
  const cw=tex(512,512,(c,w)=>{c.fillStyle='#0a0f20';c.fillRect(0,0,w,w);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const k=hash(x*3.1+y*17.7);if(k>.45){c.fillStyle=k>.9?'#8fd0ff':k>.7?'#ffd28a':'#c98a3f';c.fillRect(x*32+7,y*32+8,17,15)}}});const S=new Batch(),cm=mk(new THREE.MeshStandardMaterial({color:'#1a2238',emissive:'#fff',emissiveMap:cw,emissiveIntensity:.8,roughness:.9}),9),beacon=glow('#ff4a4a',2.4);
  for(let i=0;i<46;i++){const a=(i/45-.5)*2.9,r=22+hash(i)*20,h=6+hash(i+40)*11,x=Math.sin(a)*r,z=-Math.cos(a)*r;S.box(cm,3+hash(i+3)*2.5,h,3,x,h/2-8+hash(i+8)*2,z,-a);if(hash(i+60)>.7)S.add(beacon,new THREE.SphereGeometry(.09,8,6),x,h-8+hash(i+8)*2+.15,z)}
  const Tx=pt?-6.5:-12.5,Tz=-34;for(let i=0;i<9;i++){const w=3.1-i*.17;S.box(cm,w,2.0,w,Tx,-5+i*2.02,Tz,.3);S.box(this.tl=this.tl||glow('#ffd27a',1.6),w+.12,.09,w+.12,Tx,-4+i*2.02,Tz,.3)}S.cyl(M.steel,.05,.16,3.2,Tx,14.2,Tz,10);S.add(beacon,new THREE.SphereGeometry(.16,10,8),Tx,15.9,Tz);g.add(S.build(false));
  // 雪橇停在水塔旁邊
  this.park=new THREE.Matrix4().makeRotationY(-.62).setPosition(pt?-3.1:-4.7,.0,-1.9)}
 draw(key,fn){if(this.k===key)return;this.k=key;const c=this.sm.getContext('2d',{willReadFrequently:true});c.fillStyle='#000';c.fillRect(0,0,128,48);fn(c);const d=c.getImageData(0,0,128,48).data,g=this.cv.getContext('2d');g.fillStyle='#07080d';g.fillRect(0,0,1152,432);for(let y=0;y<48;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4,a=d[i]+d[i+1]+d[i+2];g.fillStyle=a>40?`rgb(${d[i]},${d[i+1]},${d[i+2]})`:'#14161f';g.beginPath();g.arc(x*9+4.5,y*9+4.5,a>40?4.1:2.4,0,TAU);g.fill()}this.tx.needsUpdate=true}
 text(s,col,px){return c=>{c.textAlign='center';c.textBaseline='middle';c.font=`900 ${px}px ${FONT}`;if(Array.isArray(col)){const w=c.measureText(s).width;let x=64-w/2;c.textAlign='left';[...s].forEach((q,i)=>{c.fillStyle=col[i%col.length];c.fillText(q,x,26);x+=c.measureText(q).width})}else{c.fillStyle=col;c.fillText(s,64,26)}}}
 update(t,c,en){const m=(this.song.marks||[]).filter(q=>t>=q.t&&t<q.t1).at(-1);let hot=0;
  if(m){const n=+m.s,num=/^\d+$/.test(m.s)&&n<=10;hot=Math.exp(-(t-m.t)*5);if(num)this.draw('n'+m.s,this.text(m.s,n>6?'#ffd23e':n>3?'#ff9a2e':'#ff4530',50));else this.draw('w'+m.s,this.text(m.s,m.s==='2027'?'#ffd23e':['#ff5a6a','#ffd23e','#5fe08a','#6ab8ff'],m.s.length>4?20:m.s==='2027'?48:30))}
  else{const q=Math.floor(t*15);this.draw('e'+q,k=>{for(let i=0;i<16;i++){const u=q/15,h=Math.round(clamp((.25+.75*en)*(.35+.65*Math.abs(Math.sin(u*(2.1+hash(i)*3)+i*1.7))))*11);for(let j=0;j<h;j++){k.fillStyle=j>8?'#ff4a5a':j>5?'#ffc23e':'#3fd08a';k.fillRect(i*8+1,44-j*4,6,3)}}})}
  const b=fract(c);this.bm.emissiveIntensity=.95+.9*hot+.12*Math.exp(-b*4.5);this.bl.intensity=5+16*hot;this.bl.color.set(m?'#ffb24a':'#6ad0a0')}
}
// 仙女棒：火花只看時間
export function sparkler(){const g=new THREE.Group(),r=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.42,6),std('#6b6f78',.5,{metalness:.6}));r.position.y=.2;g.add(r);const n=70,p=new Float32Array(n*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(p,3));const u={px:{value:1080},t:{value:0}};const m=new THREE.Points(geo,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`uniform float px;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(2.,.075*projectionMatrix[1][1]*px*.5/-m.z);}`,fragmentShader:`void main(){float d=length(gl_PointCoord-.5)*2.,s=smoothstep(1.,0.,d);gl_FragColor=vec4(vec3(1.6,1.05,.45)*(s*s*1.2+pow(s,8.)*2.2),s);}`}));m.frustumCulled=false;m.position.y=.42;g.add(m);
 g.tick=(t,px)=>{u.px.value=px;const k=Math.floor(t*30);for(let i=0;i<n;i++){const a=hash(i*3+k*.71)*TAU,z=hash(i*5+k*1.31)*2-1,q=Math.sqrt(1-z*z),R=.03+.2*hash(i*7+k*.37)**1.6;p[i*3]=Math.cos(a)*q*R;p[i*3+1]=z*R;p[i*3+2]=Math.sin(a)*q*R}geo.attributes.position.needsUpdate=true};return g}
