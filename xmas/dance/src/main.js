import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {Song} from './song.js';
import {santa,turkey,deer,granny,MT} from './chars.js';
import {Stage} from './stage.js';
import {NyRoof,sparkler} from './ny.js';
import {Fx} from './fx.js';
import {build,poseAt} from './choreo.js';
import {I} from './pose.js';
import {V,clamp,lerp,ss,fract,mod,hash,PI,TAU} from './util.js';
const Q=new URLSearchParams(location.search),CAP=Q.get('cap')==='1',PT=Q.get('o')==='v'||(!Q.get('o')&&innerHeight>innerWidth);
const W=+(Q.get('w')||(PT?1080:1920)),H=+(Q.get('h')||(PT?1920:1080)),SS=+(Q.get('ss')||(CAP?1.5:1));
let resolveReady,rejectReady;window.ready=new Promise((a,b)=>{resolveReady=a;rejectReady=b});
const __dbg=window.__dbg={};
async function init(){
 const song=new Song(await(await fetch('./'+(Q.get('song')||'song.json'))).json());
 const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});R.setPixelRatio(1);R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;document.body.appendChild(R.domElement);
 const fit=()=>{const k=Math.min(innerWidth/W,innerHeight/H);R.domElement.style.width=W*k+'px';R.domElement.style.height=H*k+'px'};fit();addEventListener('resize',fit);
 const scene=new THREE.Scene();scene.fog=new THREE.FogExp2('#1a2348',.0135);
 // 環境光：自己搭一個小棚
 {const e=new THREE.Scene();const b=(c,i,w,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);e.add(m)};e.background=new THREE.Color('#1a2444');b('#ffd9a8',9,5,2,.1,-3,5,8);b('#ffb070',5,.1,3,8,-9,2,0);b('#7fa8ff',5,.1,4,8,9,3,0);b('#ff6a8a',3,4,1.5,.1,4,3,-9);b('#ffe0b0',6,6,.1,3,0,9,0);b('#2a3355',1,40,.1,40,0,-4,0);const g=new THREE.PMREMGenerator(R);scene.environment=g.fromScene(e,.04).texture;scene.environmentIntensity=.42}
 const hemi=new THREE.HemisphereLight('#7c97e6','#6b4a3a',.62);scene.add(hemi);
 const key=new THREE.DirectionalLight('#ffe2bd',2.7);key.position.set(-4.2,8.5,8.5);key.castShadow=true;key.shadow.mapSize.set(4096,4096);Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-7,near:1,far:32});key.shadow.bias=-.0002;key.shadow.normalBias=.022;key.shadow.radius=3.2;scene.add(key,key.target);
 const rim=new THREE.DirectionalLight('#7fb0ff',2.4);rim.position.set(5,6,-8);scene.add(rim);const rim2=new THREE.DirectionalLight('#ff8ac0',.9);rim2.position.set(-7,4,-5);scene.add(rim2);
 const spots=[['#ff4f7a',-3.6,3.6,-2.2],['#45c8ff',3.6,3.6,-2.2],['#ffb24a',-3.8,2.6,3.2],['#7d6bff',3.8,2.6,3.2]].map(([c,x,y,z])=>{const l=new THREE.PointLight(c,10,9,1.7);l.position.set(x,y,z);scene.add(l);return l});
 const stage=new Stage(scene,PT),NY=song.theme==='ny',nr=NY?new NyRoof(scene,stage,PT,song):null,fx=new Fx(scene),ch=[santa(),turkey(),deer(),granny()];ch.forEach(c=>scene.add(c.obj));
 // 道具
 const mk=(g,m)=>{const o=new THREE.Mesh(g,m);o.castShadow=true;return o};const bellG=new THREE.LatheGeometry([[.0,.1],[.045,.095],[.06,.04],[.075,-.03],[.115,-.075],[.1,-.08],[0,-.06]].map(p=>new THREE.Vector2(...p)),32);
 const pc=[['#2f9e5a','#ffe27a'],['#e0393a','#ffffff'],['#3f78cf','#ffd23e'],['#f2b52a','#d8232f']];ch.forEach((c,i)=>{c.bell=[0,1].map(k=>{const g=new THREE.Group();const b=mk(bellG,MT.gold),s=mk(new THREE.SphereGeometry(.028,14,10),MT.gold);s.position.y=-.085;const r=mk(new THREE.TorusGeometry(.045,.02,10,20),MT.red);r.position.y=.11;g.add(b,s,r);g.position.set(0,.2,.02);g.rotation.x=PI;c.rig.arm[k].h.add(g);return g});
  const g=c.gift=new THREE.Group();const bx=mk(new THREE.BoxGeometry(.36,.32,.32),new THREE.MeshPhysicalMaterial({color:pc[i][0],roughness:.45,clearcoat:.4})),rm=new THREE.MeshPhysicalMaterial({color:pc[i][1],roughness:.35,clearcoat:.6});const r1=mk(new THREE.BoxGeometry(.075,.332,.332),rm),r2=mk(new THREE.BoxGeometry(.372,.332,.075),rm);g.add(bx,r1,r2);for(const s of[1,-1]){const l=mk(new THREE.TorusGeometry(.062,.022,10,24),rm);l.scale.set(1.25,.8,1);l.position.set(s*.07,.2,0);l.rotation.z=s*.4;g.add(l)}c.rig.root.add(g)});
 if(NY)ch.forEach(c=>{c.spark=[0,1].map(k=>{const g=sparkler();g.position.set(0,.06,.03);c.rig.arm[k].h.add(g);return g})});
 const sl=ch[3].slip=new THREE.Group();{const a=mk(new THREE.CylinderGeometry(.105,.105,.034,32),MT.rub);a.scale.set(1,1,1.75);const b=mk(new THREE.TorusGeometry(.088,.028,10,24,PI),MT.blue);b.scale.z=2;b.position.set(0,.015,.06);sl.add(a,b);sl.position.set(0,.2,.03);sl.rotation.x=PI/2;ch[3].rig.arm[0].h.add(sl)}
 if(NY)stage.moon.visible=false;const cho=build(song,PT,ch.map(c=>c.sp.stance));const LAG=[.045,0,.02,.03];
 // ---- 鏡頭：先算好每個鏡位要多遠才裝得下，下方留給字幕 ----
 const cam=new THREE.PerspectiveCamera(32,W/H,.1,260),ASP=W/H,BOT=PT?.215:.175,TOP=PT?.075:.05,US=1-BOT-TOP,SH=BOT-TOP;
 const dirOf=(y,p)=>V(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p));
 const fitBox=(pts,y,p,fov)=>{const c=V();pts.forEach(q=>c.add(q));c.multiplyScalar(1/pts.length);const d=dirOf(y,p),r=V(Math.cos(y),0,-Math.sin(y)),u=V().crossVectors(d,r),t=Math.tan(fov*PI/360);let D=8;for(let k=0;k<24;k++){let a=1e9,b=-1e9,e=1e9,f=-1e9;for(const q of pts){const w=q.clone().sub(c),z=D-w.dot(d),X=w.dot(r)/z,Y=w.dot(u)/z;a=Math.min(a,X);b=Math.max(b,X);e=Math.min(e,Y);f=Math.max(f,Y)}c.addScaledVector(r,(a+b)/2*D).addScaledVector(u,(e+f)/2*D);D*=lerp(1,Math.max((b-a)/2/(t*ASP*.95),(f-e)/2/(t*US)),.85);D=clamp(D,1.2,40)}if(PT){let e=1e9,f=-1e9;for(const q of pts){const w=q.clone().sub(c),Y=w.dot(u)/(D-w.dot(d));e=Math.min(e,Y);f=Math.max(f,Y)}c.addScaledVector(u,Math.max(0,US-(f-e)/2/t)*.8*t*D)}return{c,D}};
 const whoOf=(s,cm)=>{const M=cho.tracks.map((t,i)=>({i,...t.at(cm)}));if(PT&&/^[LR]$/.test(s.who))s={who:'front'};if(typeof s.who==='number')return[s.who];if(s.who==='all')return[0,1,2,3];if(s.who==='front')return M.sort((a,b)=>b.z-a.z||Math.abs(a.x)-Math.abs(b.x)).slice(0,2).map(m=>m.i);M.sort((a,b)=>a.x-b.x);return(s.who==='L'?M.slice(0,2):M.slice(2)).map(m=>m.i)};
 const YK=PT?.6:1;for(const s of cho.shots){if(s.cam||s.att)continue;let pts=[];if(s.pts){const[a,b]=s.pts;for(const x of[a.x,b.x])for(const y of[a.y,b.y])for(const z of[a.z,b.z])pts.push(V(x,y,z))}else{const w=whoOf(s,(s.c0+s.c1)/2);s.w=w;for(const i of w){const sp=ch[i].sp,y0=s.crop==='med'?sp.waist-.12:-.05,y1=sp.h+(s.crop==='med'?.1:.12)+(s.arms?.35:0);for(let c=s.c0+(s.span?2:0);c<=s.c1-.01;c+=1){const m=cho.tracks[i].at(c),hw=s.crop==='med'?sp.w*.98:sp.w*(PT?.92:1.0);for(const x of[-hw,hw])for(const y of[y0,y1])pts.push(V(m.x+x,y,m.z))}}}
  if(PT&&s.who==='all'&&!s.pts)s.pitch=s.pitch.map(p=>p+(p<4?5:7));const f=[0,1].map(k=>fitBox(pts,s.yaw[k]*YK*PI/180,s.pitch[k]*PI/180,s.fov));s.f=f}
 // ---- 後製：景深 → 柔光 → 調色 ----
 const rw=Math.round(W*SS),rh=Math.round(H*SS),rt=new THREE.WebGLRenderTarget(rw,rh,{type:THREE.HalfFloatType,samples:4});rt.depthTexture=new THREE.DepthTexture(rw,rh,THREE.FloatType);
 const comp=new EffectComposer(R,new THREE.WebGLRenderTarget(rw,rh,{type:THREE.HalfFloatType}));comp.renderToScreen=false;comp.setPixelRatio(1);
 const FSV=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
 const dof=new ShaderPass(new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:null},c:{value:null},d:{value:null},n:{value:.1},f:{value:260},fo:{value:8},ap:{value:1},px:{value:new THREE.Vector2(1/rw,1/rh)},mx:{value:rh/1080*(PT?.62:1)*9}},vertexShader:FSV,fragmentShader:`varying vec2 u;uniform sampler2D c,d;uniform float n,f,fo,ap,mx;uniform vec2 px;
  float Z(vec2 p){float z=texture2D(d,p).x*2.-1.;return 2.*n*f/(f+n-z*(f-n));}float C(float z){float k=(z-fo)/max(z,.01);k=sign(k)*max(0.,abs(k)-.13);return clamp(k*ap*1.5,-1.,1.)*mx;}
  void main(){float z0=Z(u),c0=abs(C(z0));vec3 a=min(texture2D(c,u).rgb,vec3(14.));float w=1.,r=.9;for(float g=0.;g<900.;g+=2.39996323){if(r>=mx)break;vec2 q=u+vec2(cos(g),sin(g))*px*r;vec3 s=min(texture2D(c,q).rgb,vec3(14.));float z=Z(q),cs=abs(C(z));if(z>z0)cs=clamp(cs,0.,c0*2.);float m=smoothstep(r-.7,r+.7,cs);a+=mix(a/w,s,m);w+=1.;r+=1.05/r*mx*.11;}
  gl_FragColor=vec4(a/w,1.);}`}));dof.uniforms.c.value=rt.texture;dof.uniforms.d.value=rt.depthTexture;comp.addPass(dof);
 const bloom=new UnrealBloomPass(new THREE.Vector2(rw,rh),.34,.62,.92);comp.addPass(bloom);const out=new OutputPass();comp.addPass(out);
 const fq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:null},fl:{value:0},px:{value:new THREE.Vector2(.25/W,.25/H)},fd:{value:1}},depthTest:false,depthWrite:false,toneMapped:false,vertexShader:FSV,fragmentShader:`varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float fl,fd;void main(){vec3 c=(texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+vec2(px.x,-px.y)).rgb+texture2D(t,u+vec2(-px.x,px.y)).rgb)*.25;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c+=vec3(.012,.004,.02)*(1.-l);vec2 v=(u-.5)*vec2(1.,1.);c*=1.-.42*smoothstep(.32,.85,length(v));c+=fl*vec3(1.,.93,.8);gl_FragColor=vec4(c*fd,1.);}`}));fq.frustumCulled=false;const fs=new THREE.Scene();fs.add(fq);const fc=new THREE.Camera();
 // ---- 每一格 ----
 const mats=ch.map(()=>new THREE.Matrix4()),ID=new THREE.Matrix4(),Yv=V(0,1,0);
 const frameOn=(p,q,roll)=>{const f=q.clone().sub(p);if(f.lengthSq()<1e-9)f.set(0,0,1);f.normalize();const x=V().crossVectors(Yv,f).normalize(),y=V().crossVectors(f,x);return new THREE.Matrix4().makeBasis(x,y,f).setPosition(p).multiply(new THREE.Matrix4().makeRotationZ(roll))};
 const line=t=>{for(const l of song.lines||[])if(t>=l.t0-.1&&t<l.t1+.15)return l;return null};
 const FWC=['#ff5a6a','#ffd23e','#5fe08a','#6ab8ff','#ff8ae0','#ffa03e'];
 const fwl=cho.fw.map((c,i)=>({t:song.time(c),x:NY?(i%2?1:-1)*(PT?.5+hash(i*3.3)*6:1.5+hash(i*3.3)*13):(i%2?1:-1)*(1+hash(i*3.3)*(PT?4:6.5)),y:(NY?10:13.5)+hash(i+7)*(NY?8:5),z:-33-hash(i+2)*3,s:7.5+hash(i+5)*4,c:FWC[i%6],c2:FWC[(i+2)%6]})),cfl=cho.conf.map((c,i)=>({t:song.time(c),x:(i%2?1:-1)*(PT?2.6:4.1),y:.5,z:1.6,vx:i%2?-1:1})),htl=cho.hearts.map(c=>({t:song.time(c),at:cho.tracks.map((k,i)=>{const m=k.at(c+2);return[m.x,ch[i].sp.h-.35,m.z-.15]})}));
 const RED=[MT.rednose];let cur=null;
 function renderAt(t,view){t=Math.max(0,+t||0);const c=song.count(t),S=cho.scenes;let si=0;while(si+1<S.length&&S[si+1].c0<=c+1e-6)si++;const s=S[si];let hi=0;while(hi+1<cho.shots.length&&cho.shots[hi+1].c0<=c+1e-6)hi++;const h=cho.shots[hi];
  const en=clamp(song.en(t)),b=fract(c),hit=Math.exp(-b*4.5),vo=song.voc(t),sing=s.sing(c),L=line(t);
  const o={set:s.set,energy:en,scroll:s.scroll?s.scroll(c):0,neighbors:s.last?clamp((c-cho.scenes.find(q=>q.last).c0)/5):0,party:s.party||0,open:s.open?s.open(c):0,door:s.door?s.door(c):0,sign:s.sign?s.sign(c):0,sub:s.sub?s.sub(c):0,sleigh:null};
  if(s.fly){const p=s.path(c),q=s.path(c+.04),q2=s.path(c+.3);const yw=a=>Math.atan2(a.x,a.z),d1=q.clone().sub(p),d2=q2.clone().sub(s.path(c+.26));let dy=mod(yw(d2)-yw(d1)+PI,TAU)-PI;o.sleigh=frameOn(p,q,clamp(-dy*1.1,-.4,.4)+.03*Math.sin(c*PI));const p2=s.off(c),q3=s.off(c+.04);o.deer=frameOn(p2,q3,clamp(-dy*1.0,-.35,.35)).multiply(new THREE.Matrix4().makeTranslation(0,.25,0))}
  if(NY&&o.set==='street'){o.set='party';o.sleigh=nr.park}stage.rein.forEach(r=>r.visible=s.fly!=='circle'&&!NY);stage.update(t,c,o);if(NY)nr.update(t,c,en);
  // 角色
  const syl=L?clamp((t-L.t0)/(L.t1-L.t0)):0,sn=L?Math.floor(syl*L.text.replace(/\s/g,'').length):0,shape=hash(sn*3.7+(L?L.t0:0));
  const vis=s.visf?s.visf(c):s.vis;ch.forEach((k,i)=>{k.obj.visible=!!vis[i];if(!vis[i])return;const c1=Math.max(c-LAG[i],s.cut?s.c0:-1e9),fo=view&&view.force?[{c0:0,c1:1e9,m:view.force,k:1,T:.8,v:2.6,arms:view.arms||'flail'}]:null,{p,s:sg}=poseAt(fo||cho.segs[i],c1),m=fo?{x:[-.8,-2.4,2.4,.8][i],z:0,yaw:(view.yaw||0),feet:[1,-1].map(q=>({x:[-.8,-2.4,2.4,.8][i]+q*k.sp.stance*Math.cos(view.yaw||0),z:-q*k.sp.stance*Math.sin(view.yaw||0),yaw:view.yaw||0,lift:0}))}:cho.tracks[i].at(c1);const cp=Math.max(c1-.2,s.cut?s.c0:-1e9),pp=poseAt(fo||cho.segs[i],cp).p;
   if(m.mv){p[I.by]-=.035;p[I.jy]+=0;const cy=Math.cos(m.yaw),sy=Math.sin(m.yaw),lx=m.vx*cy-m.vz*sy,lz=m.vx*sy+m.vz*cy;p[I.pr]+=clamp(-lx*.4,-.12,.12);p[I.cx]+=clamp(lz*.5,-.1,.14)}
   let om=ID;if(s.outer&&s.outer[i])om=s.outer[i](c)||ID;if(s.fly&&i===0)om=o.sleigh.clone().multiply(new THREE.Matrix4().makeTranslation(0,.34,-.18));if(s.fly&&i===2)om=o.deer;k.obj.matrix.copy(om);k.obj.matrixWorldNeedsUpdate=true;
   k.rig.pose(p,{...m,air:s.fly||(s.outer&&s.outer[i]&&om!==ID)});
   const g=V(0,-1,0).applyMatrix3(new THREE.Matrix3().setFromMatrix4(om.clone().invert())),e=1.4;const dy=((p[I.by]+p[I.jy])-(pp[I.by]+pp[I.jy]))*e,dw={vx:(p[I.bx]-pp[I.bx])*e+(m.vyaw||0)*.35,vy:dy,vz:(s.run||s.fly?.34+.05*Math.sin(c*TAU):0),rx:(p[I.hx]-pp[I.hx]),ry:(p[I.hy]-pp[I.hy])+(p[I.cy]-pp[I.cy]),wind:s.wind||(s.fly&&i===2?.0:0),t};k.dyn(dw,g);
   const per=3.1+i*.7,bp=mod(t+i*1.37+hash(Math.floor((t+i*1.37)/per)+i*9)*1.2,per),blink=bp<.16?Math.sin(bp/.16*PI):0;k.setFace(p,sing[i]?vo:0,shape,blink);
   k.bell.forEach((q,j)=>{q.visible=sg.prop==='bell'&&!NY});if(k.spark)k.spark.forEach(q=>{q.visible=sg.prop==='bell';if(q.visible)q.tick(t+i*.37,rh)});k.gift.visible=sg.prop==='gift'&&c1-sg.c0>.35/sg.k;if(k.gift.visible){const[a,bq]=k.rig.handPos;k.gift.position.copy(a).add(bq).multiplyScalar(.5).add(V(0,.03,.05));k.gift.rotation.y=p[I.cy];k.gift.scale.setScalar(Math.max(.001,ss(.35,.8,(c1-sg.c0)*sg.k)*ss(.42,.7,sg.c1-c1)*1.02))}if(k.slip)k.slip.visible=sg.prop==='slipper';
   if(k.tail){const vx=(p[I.pt]-pp[I.pt])+(p[I.bx]-pp[I.bx])*1.5+(m.vyaw||0)*.5,open=.86+.1*hit+.3*p[I.tl]-(s.run?.22:0);k.tail.rotation.set(-.22-dy*.5-(s.run?.3:0),0,-vx*.7);for(const f of k.fe){const u=f.userData;f.rotation.z=u.a*(2.75-u.L*.12)*open+.03*Math.sin(t*9+u.a*9)*(1+(p[I.ew]||0)*2)}}
   if(k.neckL)k.neckL.set(V(0,1.12-.72,.06),V(0,.6+(k.rig.neck.position.y-.46),.14),k.rig.head.position.clone().applyEuler(k.rig.neck.rotation).add(k.rig.neck.position).add(V(0,-.06,-.02)));
   if(k.bulbs)k.bulbs.forEach((q,j)=>q.emissiveIntensity=mod(Math.floor(c*2+1e-4)+j,2)?3.2*(.55+.45*hit):.55);if(k.bun)k.bun.rotation.set(-dy*.8,0,-(p[I.hz]-pp[I.hz])*.7-(p[I.bx]-pp[I.bx])*.6)});
  __dbg.last={sc:s.c0+(s.visf?vis.join():''),key:s.key,outer:!!s.outer,fly:!!s.fly,run:!!s.run,scroll:o.scroll,mv:cho.segs.map(g=>poseAt(g,c).s.m)};if(view==='sim')return;
 MT.rednose.emissiveIntensity=.55+.7*hit;
  // 特效
  fx.snowU.t.value=t;fx.snowU.wind.value=s.wind?-1.5:.3;fx.snow.visible=!NY;fx.confetti(t,cfl);fx.fireworks(t,s.set==='street'&&(s.last||NY)?fwl:[]);fx.heart(t,s.set==='street'?htl:[]);const pal=['#ff4f7a','#ffc24a','#45c8ff','#8a6bff','#4fe08a'];fx.beam(c,s.set==='street'&&(s.party||s.last)?(s.last?.2:.13)*(.6+.6*en):0,pal);
  const inS=s.set==='street'||s.set==='shop',pn=Math.floor(c/2+1e-4);spots.forEach((l,i)=>{l.color.set(pal[(i+pn)%5]);l.intensity=(inS?9:s.set==='roof'?4:3)*(.5+.75*hit*(.4+en))});key.intensity=(s.set==='roof'?2.0:s.fly?2.3:2.65)+.12*hit;
  if(fx.fw.visible){const f=fwl.reduce((a,q)=>a+(t>q.t?Math.exp(-(t-q.t)*3):0),0);hemi.intensity=.62+.25*Math.min(1.5,f)}else hemi.intensity=.62;
  if(song.dawn){const w=ss(song.dawn[0],song.dawn[1],t);stage.skyM.uniforms.dawn.value=w;scene.fog.color.set('#1a2348').lerp(new THREE.Color('#c47a62'),w);hemi.color.set('#7c97e6').lerp(new THREE.Color('#ffc2a0'),w);hemi.intensity+=.5*w;if(w>0)stage.moon.material.opacity=1-w}
  // 鏡頭
  const u=clamp((c-h.c0)/(h.c1-h.c0)),e=lerp(u,ss(0,1,u),.6);let pos,look,fov=h.fov||34,foc;
  if(h.cam){const q=h.cam(u);({pos,look,fov}=q);foc=q.focus}else if(h.att){pos=V(...h.att).applyMatrix4(o.sleigh);look=V(...h.to).applyMatrix4(o.sleigh);foc=h.focus}
  else{const y=lerp(h.yaw[0],h.yaw[1],e)*YK*PI/180,pi=lerp(h.pitch[0],h.pitch[1],e)*PI/180,D=Math.max(lerp(h.f[0].D,h.f[1].D,e))*lerp(h.zoom[0],h.zoom[1],e);look=h.f[0].c.clone().lerp(h.f[1].c,e);const d=dirOf(y,pi);pos=look.clone().addScaledVector(d,D);foc=D}
  if(s.set==='street'&&!h.att&&!s.fly)pos.x=clamp(pos.x,-4.3,4.3);pos.y=Math.max(.35,pos.y);
  pos.x+=.018*Math.sin(t*1.3)+.01*Math.sin(t*2.9+1);pos.y+=.014*Math.sin(t*1.7+2);if(s.run)pos.y+=.03*Math.sin(c*TAU*1.25);
  if(view&&view.pos){pos=V(...view.pos);look=V(...view.look);fov=view.fov||34;foc=pos.distanceTo(look)}
  const kick=(c>=0&&mod(Math.floor(c+1e-4),4)===0?1:.35)*Math.exp(-b*7)*.012*(.4+en);cam.fov=fov*(1-kick);cam.position.copy(pos);cam.up.set(0,1,0);cam.lookAt(look);cam.updateProjectionMatrix();if(!view)cam.projectionMatrix.elements[9]-=SH*(h.cam||h.att?.55:1);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld();
  const ce=look.clone();if(s.fly){key.target.position.set(0,1.5,0)}else key.target.position.set(clamp(look.x,-1,4)*.6,.8,0);key.position.copy(key.target.position).add(V(-.8,7.8,9));
  fx.snowU.c.value.copy(cam.position).addScaledVector(cam.getWorldDirection(V()),9);fx.snowU.px.value=rh;fx.fwU.px.value=rh;dof.uniforms.fo.value=foc;dof.uniforms.ap.value=view?0:1;
  R.setRenderTarget(rt);R.clear();R.render(scene,cam);R.setRenderTarget(null);comp.render(0);
  const fl=c<h.c0+.25&&h.c0>0&&s.party&&s.ch>=0&&h.c0===s.c0&&s.key==='c1'?.35*(1-(c-h.c0)/.25):0;fq.material.uniforms.fl.value=fl;const T1=song.duration;fq.material.uniforms.fd.value=ss(0,.7,t+.12)*(1-ss(T1-1.0,T1-.05,t));fq.material.uniforms.t.value=comp.readBuffer.texture;R.setRenderTarget(null);R.render(fs,fc);cur={t,c,scene:s.key,shot:h.name};return cur}
 window.renderAt=(t,v)=>renderAt(t,v);__dbg.sim=t=>renderAt(t,'sim');Object.assign(__dbg,{cho,song,cam,ch,R,scene,poseAt,V});
 __dbg.now=()=>cur?cur.t:0;window.meta={title:song.title,duration:song.duration,orientation:PT?'v':'h',size:[W,H],shots:cho.shots.map(s=>({t0:+Math.max(0,song.time(s.c0)).toFixed(3),t1:+Math.min(song.duration,song.time(s.c1)).toFixed(3),name:s.name})).filter(s=>s.t1>s.t0),scenes:cho.scenes.map(s=>({t0:+song.time(s.c0).toFixed(3),t1:+Math.min(song.duration,song.time(s.c1)).toFixed(3),key:s.key})),moves:cho.segs.map((g,i)=>({who:ch[i].id,list:g.map(q=>[+song.time(q.c0).toFixed(2),q.m])}))};
 renderAt(0);renderAt(Math.min(30,song.duration/2));renderAt(0);resolveReady(window.meta);
 if(!CAP){let base=performance.now(),pa=false,at=+(Q.get('t')||0);base-=at*1000;addEventListener('keydown',e=>{if(e.code==='Space'){pa=!pa;if(pa)at=(performance.now()-base)/1000;else base=performance.now()-at*1000;e.preventDefault()}const j=e.code==='ArrowRight'?5:e.code==='ArrowLeft'?-5:0;if(j){if(pa)at=clamp(at+j,0,song.duration);else base=Math.min(performance.now(),base-j*1000)}});
  const loop=()=>{let t=pa?at:(performance.now()-base)/1000;if(t>song.duration){base=performance.now();t=0}renderAt(t);requestAnimationFrame(loop)};loop()}
}
init().catch(e=>{console.error(e.stack||e);rejectReady(e)});
