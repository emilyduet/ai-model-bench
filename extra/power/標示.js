// 電器背面的機身標示：three.js 畫。EmilyDuet，CC BY-NC 4.0
import * as T from 'three';
const rn=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const F=(g,z,b)=>g.font=`${b||500} ${z}px "Noto Sans TC","Microsoft JhengHei"`;
export function label(p,W=1100){const R=p.列,H=Math.round(W*(.30+R.length*.105)),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,W,H);
  if(p.銀){q.addColorStop(0,'#e3e6e9');q.addColorStop(.5,'#c9ced2');q.addColorStop(1,'#dfe2e5')}else{q.addColorStop(0,'#fdfdfb');q.addColorStop(1,'#f3f3ef')}
  g.fillStyle=q;g.fillRect(0,0,W,H);g.strokeStyle=g.fillStyle='#16191c';g.lineWidth=5;g.strokeRect(14,14,W-28,H-28);g.textBaseline='middle';F(g,W*.066,900);g.textAlign='left';g.fillText(p.名,W*.05,W*.075);F(g,W*.036);g.textAlign='right';g.fillText('型號 '+p.型,W*.95,W*.08);
  let y=W*.135;g.lineWidth=4;g.beginPath();g.moveTo(14,y);g.lineTo(W-14,y);g.stroke();
  for(const [a,b] of R){y+=W*.0525;F(g,W*.05);g.textAlign='left';g.fillText(a,W*.05,y);g.textAlign='right';F(g,W*.05,700);g.fillText(b,W*.95,y);y+=W*.0525;g.lineWidth=1.5;g.beginPath();g.moveTo(W*.04,y);g.lineTo(W*.96,y);g.stroke()}
  y+=W*.05;F(g,W*.034);g.textAlign='left';g.fillText('使用前請詳閱說明書　'+(p.名.includes('毯')?'請勿折疊使用':p.名=='快煮壺'?'水量不要超過上限':'請勿覆蓋'),W*.05,y);y+=W*.052;g.fillText('（電腦模擬的標示，不是真的商品）',W*.05,y);return c}
export async function shot(r,p,W,H){await Promise.all(['500','700','900'].map(w=>document.fonts.load(`${w} 40px "Noto Sans TC"`,'消耗電功率')));
  const R=rn(p.no*131+7);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.NoToneMapping;const s=new T.Scene();s.background=new T.Color('#8d8a86');s.add(new T.HemisphereLight('#fff','#a59d92',1.7));
  const k=new T.DirectionalLight('#fff2de',2.1);k.position.set(-3+R()*6,5,7);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-8,right:8,top:8,bottom:-8});k.shadow.radius=4;s.add(k);
  const C=['#e9e6df','#3b3f44','#dfe5e8','#c8d3d6','#f2f0ea','#4a3f3a'][p.no%6],m=new T.MeshPhysicalMaterial({color:C,roughness:.55,clearcoat:.25,clearcoatRoughness:.5}),dk=new T.MeshStandardMaterial({color:'#17191c',roughness:.9});
  const sh=new T.Shape(),w=9.6,h=8.2,q=.6;sh.moveTo(-w/2+q,-h/2);sh.lineTo(w/2-q,-h/2);sh.quadraticCurveTo(w/2,-h/2,w/2,-h/2+q);sh.lineTo(w/2,h/2-q);sh.quadraticCurveTo(w/2,h/2,w/2-q,h/2);sh.lineTo(-w/2+q,h/2);sh.quadraticCurveTo(-w/2,h/2,-w/2,h/2-q);sh.lineTo(-w/2,-h/2+q);sh.quadraticCurveTo(-w/2,-h/2,-w/2+q,-h/2);
  const b=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.8,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:5}),m);b.position.z=-.92;b.castShadow=b.receiveShadow=true;s.add(b);
  const cap=(x,y,l)=>{const o=new T.Mesh(new T.CapsuleGeometry(.085,l,6,12),dk);o.rotation.z=Math.PI/2;o.position.set(x,y,-.02);o.scale.z=.35;s.add(o)};for(let i=0;i<5;i++)for(const x of [-2.55,0,2.55])cap(x,3.55-i*.3,1.9);
  for(const [x,y] of [[-4.3,3.6],[4.3,3.6],[-4.3,-3.6],[4.3,-3.6]]){const a=new T.Mesh(new T.CylinderGeometry(.2,.2,.08,30),new T.MeshStandardMaterial({color:'#9aa0a5',metalness:.7,roughness:.35}));a.rotation.x=Math.PI/2;a.position.set(x,y,.02);a.castShadow=true;s.add(a);const z=new T.Mesh(new T.BoxGeometry(.28,.05,.03),dk);z.position.set(x,y,.07);z.rotation.z=R()*3;s.add(z)}
  const L=label(p),t=new T.CanvasTexture(L);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;const lw=5.6,lh=lw*L.height/L.width,o=new T.Mesh(new T.PlaneGeometry(lw,lh),new T.MeshPhysicalMaterial({map:t,roughness:p.銀?.35:.55,metalness:p.銀?.15:0,clearcoat:.3}));o.position.set((R()-.5)*.8,-.75,.03);o.rotation.z=(R()-.5)*.05;o.receiveShadow=true;s.add(o);
  const wall=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({color:'#a49b8e',roughness:.95}));wall.position.z=-2.4;wall.receiveShadow=true;s.add(wall);
  const c=new T.PerspectiveCamera(30,W/H,.1,100);c.position.set(p.ax??(R()-.5)*5,p.ay??-.6+(R()-.3)*3,p.z??12.2);c.lookAt(p.lx??o.position.x*.7,p.ly??-.35,0);c.rotateZ((R()-.5)*.07);r.render(s,c)}
