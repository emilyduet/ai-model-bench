// 骨架：骨盆＋胸＋頭，手腳是會彎的軟管（IK 解手肘膝蓋），腳踩在世界座標上所以不會滑
import * as THREE from 'three';
import {clamp,lerp,ss,V,fluffy,PI,TAU} from './util.js';
import {I} from './pose.js';
const _a=V(),_b=V(),_c=V(),_d=V(),_t=V(),_n=V(),_bn=V(),_pt=V(),_pn=V(),UP=V(0,1,0);
export class Limb extends THREE.Mesh{
 constructor(mat,r0,r1,{rings=18,segs=16,prof=null,flat=1}={}){const g=new THREE.BufferGeometry(),n=(rings+1)*(segs+1);
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));
  const uv=new Float32Array(n*2),ix=[];for(let i=0;i<=rings;i++)for(let j=0;j<=segs;j++){const k=i*(segs+1)+j;uv[k*2]=j/segs;uv[k*2+1]=i/rings;if(i<rings&&j<segs)ix.push(k,k+1,k+segs+1,k+1,k+segs+2,k+segs+1)}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(ix);super(g,mat);this.rings=rings;this.fl=flat;this.segs=segs;this.r=t=>prof?prof(t):lerp(r0,r1,t);this.frustumCulled=false;this.castShadow=this.receiveShadow=true;this.end=V(0,-1,0)}
 set(H,K,A){const R=this.rings,S=this.segs,p=this.geometry.attributes.position.array,nn=this.geometry.attributes.normal.array;
  const cx=2*K.x-(H.x+A.x)/2,cy=2*K.y-(H.y+A.y)/2,cz=2*K.z-(H.z+A.z)/2;let first=true;
  for(let i=0;i<=R;i++){const t=i/R,u=1-t;_pt.set(u*u*H.x+2*u*t*cx+t*t*A.x,u*u*H.y+2*u*t*cy+t*t*A.y,u*u*H.z+2*u*t*cz+t*t*A.z);
   _t.set(u*(cx-H.x)+t*(A.x-cx),u*(cy-H.y)+t*(A.y-cy),u*(cz-H.z)+t*(A.z-cz));if(_t.lengthSq()<1e-9)_t.set(0,-1,0);_t.normalize();
   if(first){_n.set(0,0,1);if(Math.abs(_t.z)>.9)_n.set(1,0,0);first=false}_n.addScaledVector(_t,-_n.dot(_t)).normalize();_bn.crossVectors(_t,_n);
   const r=this.r(t);for(let j=0;j<=S;j++){const a=j/S*TAU,ca=Math.cos(a),sa=Math.sin(a),k=(i*(S+1)+j)*3;const w=this.fl,cb=ca*w,x=_n.x*cb+_bn.x*sa,y=_n.y*cb+_bn.y*sa,z=_n.z*cb+_bn.z*sa;p[k]=_pt.x+x*r;p[k+1]=_pt.y+y*r;p[k+2]=_pt.z+z*r;if(w===1){nn[k]=x;nn[k+1]=y;nn[k+2]=z}else{const sb=sa*w,q=1/Math.hypot(ca,sb);nn[k]=(_n.x*ca+_bn.x*sb)*q;nn[k+1]=(_n.y*ca+_bn.y*sb)*q;nn[k+2]=(_n.z*ca+_bn.z*sb)*q}}}
  this.end.copy(_t);this.geometry.attributes.position.needsUpdate=true;this.geometry.attributes.normal.needsUpdate=true}}
export function ik(H,A,l1,l2,pole,K){_a.subVectors(A,H);let L=_a.length();if(L<1e-4){_a.set(0,-1,0);L=1e-4}else _a.divideScalar(L);const mx=(l1+l2)*.985;if(L>mx){const s=L/mx;l1*=s;l2*=s}
 const x=clamp((l1*l1+L*L-l2*l2)/(2*L),-l1,l1),h=Math.sqrt(Math.max(0,l1*l1-x*x));_b.copy(pole).addScaledVector(_a,-pole.dot(_a));if(_b.lengthSq()<1e-6)_b.set(0,0,1);_b.normalize();return K.copy(H).addScaledVector(_a,x).addScaledVector(_b,h)}
const pushEll=(p,c,r,pad)=>{const dx=(p.x-c.x)/(r.x+pad),dy=(p.y-c.y)/(r.y+pad),dz=(p.z-c.z)/(r.z+pad),d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d<1&&d>1e-4){p.x=c.x+dx/d*(r.x+pad);p.y=c.y+dy/d*(r.y+pad);p.z=c.z+dz/d*(r.z+pad)}};
export class Rig{
 constructor(sp){this.sp=sp;this.outer=new THREE.Group();this.outer.matrixAutoUpdate=false;this.root=new THREE.Group();this.outer.add(this.root);
  this.pelvis=new THREE.Bone();this.chest=new THREE.Bone();this.pelvis.position.y=sp.hipY;this.chest.position.y=sp.waist-sp.hipY;this.pelvis.add(this.chest);this.root.add(this.pelvis);
  this.neck=new THREE.Group();this.neck.position.set(0,sp.neckY-sp.waist,sp.neckZ||0);this.neck.rotation.order='YXZ';this.chest.add(this.neck);this.pelvis.rotation.order=this.chest.rotation.order='YXZ';
  this.head=new THREE.Group();this.head.position.y=sp.headC[1]-sp.neckY;this.head.position.z=(sp.headC[2]||0)-(sp.neckZ||0);this.neck.add(this.head);
  this.outer.updateMatrixWorld(true);this.skel=new THREE.Skeleton([this.pelvis,this.chest]);
  this.arm=[1,-1].map(s=>{const l=new Limb(sp.armMat,sp.armR[0],sp.armR[1]);this.root.add(l);const h=new THREE.Group();this.root.add(h);h.matrixAutoUpdate=false;return{s,l,h}});
  this.leg=[1,-1].map(s=>{const l=new Limb(sp.legMat,sp.legR[0],sp.legR[1],sp.legOpt);this.root.add(l);const f=new THREE.Group();f.rotation.order='YXZ';this.root.add(f);return{s,l,f}});
  this.cM=new THREE.Matrix4();this.G=V(0,-1,0);this.tips=[];this.handPos=[V(),V()];
  this.bodyC=V(...sp.body.c);this.bodyC.y-=sp.waist;this.bodyR=V(...sp.body.r);this.headCc=V(0,sp.headC[1]-sp.waist,sp.headC[2]||0)}
 // 依高度分配骨盆／胸口權重，身體扭動時會自然彎
 skin(geo,mat,y0=this.sp.hipY-.02,y1=this.sp.waist+.32){const p=geo.attributes.position,n=p.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){const w=ss(y0,y1,p.getY(i));si[i*4]=0;si[i*4+1]=1;sw[i*4]=1-w;sw[i*4+1]=w}
  geo.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));const m=new THREE.SkinnedMesh(geo,mat);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;this.root.add(m);m.bind(this.skel,new THREE.Matrix4());return m}
 pose(p,m){const sp=this.sp,k=sp.legLen/.46,air=m.air;this.root.position.set(m.x,0,m.z);this.root.rotation.y=m.yaw;
  const cy=Math.cos(-m.yaw),sy=Math.sin(-m.yaw);const F=this._F||(this._F=[V(),V()]),FY=[0,0],FP=[0,0];
  for(let i=0;i<2;i++){const s=i?-1:1,o=i?I.rfx:I.lfx,f=m.feet[i],dx=f.x-m.x,dz=f.z-m.z;let x=dx*cy+dz*sy,z=-dx*sy+dz*cy;const lift=p[o+1]*k+f.lift;FP[i]=p[o+3]+Math.min(.7,f.lift*2.2);
   F[i].set(x+s*p[o]*k,sp.ankle+lift+p[I.jy]+Math.max(0,Math.sin(FP[i]))*sp.toe,z+p[o+2]*k);FY[i]=f.yaw-m.yaw+s*(sp.toeOut+p[o+4])}
  const sq=1+p[I.sq],iq=1/Math.sqrt(sq);this.pelvis.position.set(p[I.bx],sp.hipY+p[I.by]*k+p[I.jy],p[I.bz]);this.pelvis.rotation.set(p[I.pp],p[I.pt],p[I.pr]);this.pelvis.scale.set(iq,sq,iq);
  this.chest.rotation.set(p[I.cx],p[I.cy],p[I.cz]);this.neck.rotation.set(p[I.hx],p[I.hy],p[I.hz]);this.neck.scale.set(1/iq**.6,1/sq**.6,1/iq**.6);
  // 腿：骨盆太高就壓低，腳離地太遠就拉回來
  const H=[_c,_d],mx=sp.legLen*(air?1.45:1.1);for(let it=0;it<3;it++){this.pelvis.updateMatrix();for(let i=0;i<2;i++){const s=i?-1:1,h=H[i].set(s*sp.hipW,sp.hipJ-sp.hipY,0).applyMatrix4(this.pelvis.matrix);const d=h.distanceTo(F[i]);if(d>mx){if(p[(i?I.rfx:I.lfx)+1]+m.feet[i].lift+p[I.jy]>.03||air)F[i].sub(h).multiplyScalar(mx/d).add(h);else this.pelvis.position.y-=(d-mx)*.85}}}
  this.pelvis.updateMatrix();const K=_pn;for(let i=0;i<2;i++){const s=i?-1:1,h=H[i].set(s*sp.hipW,sp.hipJ-sp.hipY,0).applyMatrix4(this.pelvis.matrix);ik(h,F[i],sp.legLen*.5,sp.legLen*.5,V(s*sp.kneeOut+Math.sin(FY[i])*.5,0,1),K);const L=this.leg[i];L.l.set(h,K,F[i]);L.f.position.copy(F[i]);L.f.rotation.set(FP[i],FY[i],0)}
  this.chest.updateMatrix();this.cM.multiplyMatrices(this.pelvis.matrix,this.chest.matrix);
  for(let i=0;i<2;i++){const s=i?-1:1,o=i?I.rx:I.lx,aL=sp.armLen,S=sp.sh,a=this.arm[i];const v=p[o];const sh=V(s*S[0],S[1]-sp.waist,S[2]||0);
   const X=v>=0?S[0]+v*aL:v>=-1?lerp(sp.handHalf,S[0],1+v):sp.handHalf+(v+1)*aL;const T=V(s*X,sh.y+p[o+1]*aL,sh.z+p[o+2]*aL);
   pushEll(T,this.bodyC,this.bodyR,sp.handR*.75);pushEll(T,this.headCc,V(sp.headR,sp.headR,sp.headR),sp.handR*.8);
   const dd=T.distanceTo(sh),mxA=aL*1.32;if(dd>mxA)T.sub(sh).multiplyScalar(mxA/dd).add(sh);
   const el=V(),le=p[o+5];ik(sh,T,aL*.52,aL*.5,V(s*.8,lerp(-.8,.8,le),-.35),el);pushEll(el,this.bodyC,this.bodyR,sp.armR[0]*.7);pushEll(el,this.headCc,V(sp.headR,sp.headR,sp.headR),sp.armR[0]*.8);
   sh.applyMatrix4(this.cM);el.applyMatrix4(this.cM);T.applyMatrix4(this.cM);a.l.set(sh,el,T);this.handPos[i].copy(T);
   const y=a.l.end.clone(),al=ss(.72,.95,Math.abs(y.z)),ref=V(0,al*Math.sign(y.z||1),1-al).normalize();const z=ref.addScaledVector(y,-ref.dot(y)).normalize(),x=V().crossVectors(y,z);a.h.matrix.makeBasis(x,y,z).setPosition(T);
   if(p[o+3]||p[o+4])a.h.matrix.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(p[o+4],p[o+3],0,'YXZ')))}
  this.headM=this.headM||new THREE.Matrix4()}
}
