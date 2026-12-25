// 營養標示照片：用 three.js 畫零食袋、瓶子、盒子，背面貼上營養標示。EmilyDuet，CC BY-NC 4.0
import * as T from 'three';
const RND=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
export const N=v=>String(Math.round(v*10)/10);
export function sheet(d,W=900){ // 畫一張營養標示，回傳 canvas
  const R=d.rows,H=Math.round(W*(.335+R.length*.093)),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),f=(z,b)=>g.font=`${b||500} ${z}px "Noto Sans TC","Microsoft JhengHei"`,m=W*.035;
  g.fillStyle='#fff';g.fillRect(0,0,W,H);g.strokeStyle='#111';g.fillStyle='#111';g.lineWidth=W*.008;g.strokeRect(m/2,m/2,W-m,H-m);g.textBaseline='middle';
  let y=m+W*.045;f(W*.062,700);g.textAlign='center';g.fillText('營養標示',W/2,y);y+=W*.062;f(W*.044);g.textAlign='left';g.fillText(`每一份量 ${N(d.serv)} ${d.unit}`,m*1.6,y);y+=W*.054;g.fillText(`本包裝含 ${d.cnt} 份`,m*1.6,y);y+=W*.036;
  const L=(yy,w)=>{g.lineWidth=w;g.beginPath();g.moveTo(m/2,yy);g.lineTo(W-m/2,yy);g.stroke()};L(y,W*.006);y+=W*.036;f(W*.042);const x1=W*.66,x2=W*.955;g.textAlign='right';g.fillText('每份',x1,y);if(d.col2.length>7)f(W*.034);g.fillText(d.col2,x2,y);y+=W*.036;L(y,W*.004);
  for(const [n,a,b,sub] of R){y+=W*.0465;f(W*.046);g.textAlign='left';g.fillText(n,m*1.6+(sub?W*.05:0),y);g.textAlign='right';g.fillText(a,x1,y);g.fillText(b,x2,y);y+=W*.0465}
  return c}
function face(p,W,H){ // 包裝背面：底色、品名、標示
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,p.c1);q.addColorStop(1,p.c2);g.fillStyle=q;g.fillRect(0,0,W,H);
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=`900 ${W*.105}px "Noto Sans TC"`;g.fillText(p.name,W/2,H*(p.ty??.115));g.font=`500 ${W*.042}px "Noto Sans TC"`;g.fillText(p.net,W/2,H*(p.ty??.115)+W*.095);
  const s=sheet(p),w=W*(p.lw??.72),h=w*s.height/s.width;g.drawImage(s,(W-w)/2,H*(p.ly??.24),w,h);return c}
const tex=(c,r)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=r.capabilities.getMaxAnisotropy();return t};
function bag(p,r){const w=3,h=4.1,geo=new T.PlaneGeometry(w,h,150,200),P=geo.attributes.position,R=RND(p.seed*97+5);
  const K=[...Array(11)].map(()=>[R()*6.28,1.5+R()*4.5,R()*6.28,.012+R()*.022]),C=[...Array(7)].map(()=>[(R()-.5)*w,(R()-.5)*h,R()*3.14,.05+R()*.06]);
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),u=1-(2*x/w)**2,v=1-(2*y/h)**4;let z=.34*Math.sqrt(Math.max(0,u))*Math.max(0,v);
    for(const [a,k,b,s] of K)z+=s*Math.sin((x*Math.cos(a)+y*Math.sin(a))*k+b)*p.bump;
    for(const [cx,cy,a,s] of C){const q=(x-cx)*Math.cos(a)+(y-cy)*Math.sin(a),t=-(x-cx)*Math.sin(a)+(y-cy)*Math.cos(a);z+=s*p.bump*Math.max(0,1-Math.abs(q)/.22)*Math.exp(-t*t/.9)}
    const e=h/2-Math.abs(y);if(e<.24)z=.02+.03*Math.sin(y*70);P.setZ(i,z)}geo.computeVertexNormals();
  const m=new T.Mesh(geo,new T.MeshPhysicalMaterial({map:tex(face(p,1500,2050),r),roughness:.42,clearcoat:.35,clearcoatRoughness:.35,side:T.DoubleSide}));m.castShadow=true;return m}
function bottle(p,r){const g=new T.Group(),R=1.02,h=3.3,th=2.5; // 標籤貼在瓶身，中間是營養標示
  const pts=[[0,0],[.9,0],[1,.1],[1,3.5],[.93,3.9],[.42,4.7],[.4,5.1],[0,5.1]].map(a=>new T.Vector2(...a)),liq=new T.Mesh(new T.LatheGeometry(pts,96),new T.MeshPhysicalMaterial({color:p.liq,roughness:.12,clearcoat:1,transparent:true,opacity:.93}));liq.position.y=-2.05;liq.castShadow=true;g.add(liq);
  const lab=new T.Mesh(new T.CylinderGeometry(R,R,h,140,1,true,-th/2,th),new T.MeshPhysicalMaterial({map:tex(face({...p,ty:.085,ly:.19,lw:.66},1500,Math.round(1500*h/(R*th))),r),roughness:.5,clearcoat:.25,side:T.DoubleSide}));lab.position.y=-.25;g.add(lab);
  const cap=new T.Mesh(new T.CylinderGeometry(.46,.46,.42,40),new T.MeshStandardMaterial({color:p.c2,roughness:.5}));cap.position.y=3.15;g.add(cap);return g}
function box(p,r){const w=2.9,h=3.9,d=1,s=new T.MeshStandardMaterial({color:p.c2,roughness:.7});const m=new T.Mesh(new T.BoxGeometry(w,h,d),[s,s,new T.MeshStandardMaterial({color:p.c1,roughness:.7}),s,new T.MeshStandardMaterial({map:tex(face(p,1500,Math.round(1500*h/w)),r),roughness:.62}),s]);m.castShadow=true;return m}
export async function shot(r,Q,W,H){ // Q：{p:[包裝…],ax,ay,z,roll,light}
  await Promise.all(['500','700','900'].map(w=>document.fonts.load(`${w} 40px "Noto Sans TC"`,'營養標示')));
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.NoToneMapping;const s=new T.Scene();s.background=new T.Color(Q.bg||'#cfc4b4');
  s.add(new T.HemisphereLight('#fff','#b9a78e',1.9));const k=new T.DirectionalLight('#fff4e2',2.0*(Q.light??1));k.position.set(-4,6,7);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-6,right:6,top:6,bottom:-6});k.shadow.radius=5;s.add(k);
  const wall=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({color:Q.bg||'#cfc4b4',roughness:.95}));wall.position.z=-1.3;wall.receiveShadow=true;s.add(wall);
  const n=Q.p.length;Q.p.forEach((p,i)=>{const o=(p.kind=='bag'?bag:p.kind=='bottle'?bottle:box)(p,r);o.position.x=(i-(n-1)/2)*(p.kind=='bottle'?2.6:3.3);o.rotation.z=(p.roll||0);o.rotation.y=(p.ry||0);s.add(o);if(p.tag){const c=document.createElement('canvas');c.width=c.height=200;const g=c.getContext('2d');g.fillStyle='#fff';g.beginPath();g.arc(100,100,92,0,7);g.fill();g.lineWidth=14;g.strokeStyle='#111';g.stroke();g.fillStyle='#111';g.font='900 128px "Noto Sans TC"';g.textAlign='center';g.textBaseline='middle';g.fillText(p.tag,100,106);const t=new T.Mesh(new T.PlaneGeometry(.62,.62),new T.MeshBasicMaterial({map:tex(c,r),transparent:true}));t.position.set(o.position.x,-1.62,1.25);s.add(t)}});
  const c=new T.PerspectiveCamera(32,W/H,.1,100);c.position.set(Q.ax||0,Q.ay||0,Q.z||7.6);c.lookAt(Q.lx||0,Q.ly||0,0);r.render(s,c)}
