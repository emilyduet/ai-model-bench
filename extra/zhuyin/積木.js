// 注音積木（three.js）。EmilyDuet，CC BY-NC 4.0　https://github.com/emilyduet/ai-model-bench
// const b=blocks(renderer,w,h,字型); const L=b.lay('危險',['ㄨㄟˊ','ㄒㄧㄢˇ'],{t0:0}); b.draw(秒數,L)
import * as T from 'three';
const C=['#2f6fd6','#1f9a57','#e2542c','#8a4fd0'];
export const parts=z=>{let t='';if(z[0]=='˙'){t='˙';z=z.slice(1)}else if('ˊˇˋ'.includes(z.slice(-1))){t=z.slice(-1);z=z.slice(0,-1)}return [[...z],t]};
export function blocks(r,w,h,font='"DFKai-SB","BiauKai","標楷體","Noto Sans TC",sans-serif'){
 r.outputColorSpace=T.SRGBColorSpace;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.12;
 const s=new T.Scene,cam=new T.PerspectiveCamera(30,w/h,.1,100);s.background=new T.Color('#f3e6c8');s.fog=new T.Fog('#f3e6c8',16,34);
 s.add(new T.HemisphereLight('#fffaf0','#c9a878',1.5));const L=new T.DirectionalLight('#fff3dc',2.6);L.position.set(-5,9,7);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-9,right:9,top:9,bottom:-5,far:30});L.shadow.bias=-.0006;L.shadow.radius=5;s.add(L);
 const cv=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
 let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const wood=(g,n,a,b,k)=>{g.fillStyle=a;g.fillRect(0,0,n,n);g.globalAlpha=.16;g.strokeStyle=b;for(let i=0;i<k;i++){g.lineWidth=1+rnd()*3;g.beginPath();const y=rnd()*n;g.moveTo(0,y);g.bezierCurveTo(n*.3,y+rnd()*16-8,n*.7,y+rnd()*16-8,n,y+rnd()*10-5);g.stroke()}g.globalAlpha=1};
 const desk=cv(1024,(g,n)=>{wood(g,n,'#c98f55','#7a4a20',90);g.fillStyle='#8a5a2c55';for(const y of [0,n/2])g.fillRect(0,y,n,5)});desk.wrapS=desk.wrapT=T.RepeatWrapping;desk.repeat.set(4,3);
 const fl=new T.Mesh(new T.PlaneGeometry(46,34),new T.MeshStandardMaterial({map:desk,roughness:.75}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;s.add(fl);
 // 黑板
 const bd=new T.Mesh(new T.BoxGeometry(17,7.6,.2),new T.MeshStandardMaterial({map:cv(1024,(g,n)=>{g.fillStyle='#2f6b55';g.fillRect(0,0,n,n);g.fillStyle='#ffffff14';for(let i=0;i<40;i++)g.fillRect(rnd()*n,rnd()*n,rnd()*260,rnd()*26);g.fillStyle='#ffffff30';g.font='900 74px '+font;g.textAlign='center';[...'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄧㄨㄩㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥ'].forEach((c,i)=>g.fillText(c,60+i%9*113,130+Math.floor(i/9)*230))}),roughness:.95}));bd.position.set(0,5.2,-5.4);s.add(bd);
 const fr=new T.Mesh(new T.BoxGeometry(17.7,8.3,.16),new T.MeshStandardMaterial({color:'#a9713a',roughness:.7}));fr.position.set(0,5.2,-5.5);s.add(fr);
 const G=new T.BoxGeometry(1,1,1,1,1,1);// 倒角：用圓角方塊
 const rb=(()=>{const g=new T.BoxGeometry(1,1,1,8,8,8),p=g.attributes.position,v=new T.Vector3,q=.09;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const c=v.clone().clampScalar(-.5+q,.5-q),d=v.sub(c);if(d.lengthSq()>0)d.setLength(q);p.setXYZ(i,c.x+d.x,c.y+d.y,c.z+d.z)}g.computeVertexNormals();return g})();
 const M={};function mat(ch,kind,col){const k=ch+kind+col;if(M[k])return M[k];const m=t=>new T.MeshStandardMaterial({map:t,roughness:.55}),side=m(cv(256,(g,n)=>wood(g,n,kind=='字'?'#f4dfb6':'#f7e8c8','#a87b43',26)));
  const face=m(cv(512,(g,n)=>{wood(g,n,kind=='字'?'#fbecc9':'#fff7e2','#b98a50',22);g.lineWidth=n*(kind=='字'?.035:.07);g.strokeStyle=col;g.beginPath();g.roundRect(n*.08,n*.08,n*.84,n*.84,n*.09);g.stroke();g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';
   if(kind=='調'){g.lineWidth=n*.13;g.lineCap='round';g.lineJoin='round';g.beginPath();const p={'ˊ':[[.32,.68],[.68,.32]],'ˇ':[[.27,.36],[.5,.68],[.73,.36]],'ˋ':[[.32,.32],[.68,.68]]}[ch];if(p){p.forEach(([x,y],i)=>i?g.lineTo(x*n,y*n):g.moveTo(x*n,y*n));g.stroke()}else{g.arc(n/2,n/2,n*.12,0,7);g.fill()}}
   else if(ch=='ㄧ'){g.fillRect(n*.24,n*.45,n*.52,n*.1)}
   else{g.font=`${kind=='字'?'':'900 '}${n*(kind=='字'?.72:.62)}px ${kind=='字'?font:'"Noto Sans TC","Microsoft JhengHei",sans-serif'}`;g.fillText(ch,n/2,n*(kind=='字'?.53:.54))}}));
  return M[k]=[side,side,side,side,face,side]}
 const pool={};const get=(id,i)=>{const k=id+'|'+i.ch+i.kind+i.col;if(!pool[k]){const m=new T.Mesh(rb,mat(i.ch,i.kind,i.col));m.castShadow=m.receiveShadow=true;s.add(m);pool[k]=m}return pool[k]};
 const land=u=>u<0?null:(()=>{const g=26,H=6.5,t=Math.sqrt(2*H/g);if(u<t)return H-g*u*u/2;u-=t;let v=4.2;for(let i=0;i<3;i++){const d=2*v/g*1.6;if(u<d)return v*u-g/1.6*u*u/2;u-=d;v*=.36}return 0})();
 // 排字：一個詞 → 每塊積木的位置。wrong={第幾個字:{z:'ㄨㄟ',out:飛走的秒數}}，right 的那一疊會等 out 之後才掉下來
 function lay(word,zy,{t0=0,dt=.12,S=2,x=0,z=0,wrong={},only=null,hz=0,still=[]}={}){const A=[],q=S*.36,n=[...word].length,wd=S+q*2.5,X0=x-(n*wd-q*.9)/2;[...word].forEach((c,i)=>{const cx=X0+i*wd+S/2;A.push({ch:c,kind:'字',col:'#3a2a1c',x:cx,y:S/2,z,s:S,t:hz<0?-9:t0+i*dt,id:'h'+i});if(only&&!only.includes(i))return;
   const put=(zz,a,out,tag)=>{const [p,tn]=parts(zz),bx=cx+S/2+q*.56;p.forEach((k,j)=>A.push({ch:k,kind:'音',col:C[j%4],x:bx,y:q*(p.length-1-j)+q/2,z:z+S*.14,s:q*.97,t:a+(p.length-1-j)*dt,out,id:tag+i+j,k:j}));if(tn)A.push({ch:tn,kind:'調',col:'#d9480f',x:tn=='˙'?bx:bx+q*1.02,y:tn=='˙'?q*p.length+q/2:q/2,z:z+S*.14,s:q*.97,t:a+p.length*dt,out,id:tag+i+'t',k:3})};
   const a=still.includes(i)?-99:t0+n*dt+.15+i*dt*4,e=wrong[i];if(e){put(e.z,a,e.out,'w');put(zy[i],e.out+.35,undefined,'z')}else put(zy[i],a,undefined,'z')});A.W=n*wd;return A}
 function draw(t,A,o={}){for(const k in pool)pool[k].visible=false;A.forEach((i,n)=>{const u=t-i.t,y=i.t<0?0:land(u);if(y===null)return;const m=get(i.id+(i.g||''),i);m.visible=true;m.scale.setScalar(i.s);let X=i.x,Y=i.y+y,Z=i.z,rx=0,ry=0,rz=y>0?Math.sin(u*9+n)*.12*Math.min(1,y/2):0;
   if(i.out!==undefined&&t>i.out){const v=t-i.out,d=(i.k||0);X+=(5+d*1.3)*v;Y+=(5.5+d*.8)*v-9*v*v;Z+=(2.2-d*.9)*v;rz=-v*(5+d);rx=v*3;if(Y<-3||v>2.2)m.visible=false}
   m.position.set(X,Y,Z);m.rotation.set(rx,ry,rz)});
  const W=o.W||A.W||8,asp=w/h,d=Math.max((W*.56)/Math.tan(cam.fov*Math.PI/360)/asp,o.d||6.4);cam.position.set(Math.sin(t*.25)*.35,(o.cy||2.5)+d*.12,d+1.2);cam.lookAt(0,o.ly===undefined?1.15:o.ly,0);r.render(s,cam)}
 return {lay,draw,size:(a,b)=>{w=a;h=b;r.setSize(a,b,false);cam.aspect=a/b;cam.updateProjectionMatrix()}}}
