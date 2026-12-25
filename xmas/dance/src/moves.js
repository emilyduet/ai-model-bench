// 舞步：u＝這個動作開始後過了幾拍，全部都是「拍點到位→定格→預備→下一個」
import {P,mir,key,I,N} from './pose.js';
import {clamp,lerp,ss,fract,mod,PI,TAU} from './util.js';
const wt=(s,k=1)=>({bx:.13*s*k,pr:.12*s*k,cz:-.13*s*k,hz:-.07*s*k});
const dip=u=>{const f=fract(u);return Math.exp(-f*5)*(1-Math.exp(-f*30))+(f>.8?0:0)};           // 每一拍踩下去
const bounce=(p,u,a=.06)=>{a*=1.25;const f=fract(u),d=f<.22?ss(0,.22,f):1-ss(.22,.85,f);p[I.by]-=a*d;p[I.sq]-=a*.55*d;p[I.hx]+=a*.9*d;return p};
const four=(a,b)=>[a,b,mir(a),mir(b)];
const hop=(p,u,a,b,h)=>{if(u>a&&u<b){const k=(u-a)/(b-a);p[I.jy]+=h*4*k*(1-k);p[I.sq]+=.07*Math.sin(PI*k);p[I.lfp]+=.45*Math.sin(PI*k);p[I.rfp]+=.45*Math.sin(PI*k)}return p};
const land=(p,u,t,a=.15)=>{const d=u-t;if(d>=0&&d<.8){const k=(d<.12?ss(0,.12,d):Math.exp(-(d-.12)*6));p[I.by]-=a*k;p[I.sq]-=a*.55*k}return p};
export const M={
 idle:u=>bounce(P({FW:.02}),u,.04),
 // 1 搖鈴鐺
 bells(u){const a=P({R:[.42,.86,.35],L:[.1,-.42,.28],le:.25,FW:.05},wt(-1),{hy:-.2}),b=P({R:[.62,.55,.4],L:[.1,-.42,.28],le:.25,FW:.05},wt(-1,.4),{by:-.08,hy:-.1});const p=bounce(key(u,four(a,b)),u,.05),s=Math.sin(u*TAU*4)*.05;p[I.rx]+=s;p[I.lx]+=s;p[I.lb]=p[I.rb]=s*5;return p},
 // 2 側點步＋彈指
 step(u){const a=P({R:[.75,.2,.35],L:[-.35,.05,.75],FW:.17,cy:-.2,hy:.1},wt(-1,1.1)),b=P({R:[.55,.72,.35],L:[-.2,.45,.7],lfx:-.1,rfx:.17,lfp:.35,cy:-.25,hy:-.25,by:-.08},wt(-1,1.2));return bounce(key(u,four(a,b)),u,.05)},
 // 3 沒有煙囪：雙手打叉→攤手
 cross(u){return bounce(key(u,[P({B:[-1.28,.12,.72],by:-.13,hx:.12,cx:.1,FW:.1,br:-.6,sm:1}),P({B:[-1.28,.18,.74],by:-.06,hy:.38,FW:.1,br:-.6}),P({B:[.72,.0,.45],lb:.6,rb:.6,FW:.1,hx:-.12,br:1},wt(-1,1.1)),P({B:[.8,.16,.42],lb:.6,rb:.6,FW:.1,br:1},wt(1,1.1))]),u,.05)},
 // 4 沒關係：揮揮手＋扭屁股
 nope(u){const a=P({L:[.75,.55,.35],R:[.1,-.38,.25],re:.3,FW:.1,cy:.1},wt(1,1.35)),b=P({L:[.28,.92,.32],R:[.1,-.38,.25],re:.3,FW:.1,cy:-.1},wt(-1,1.35));const p=bounce(key(u,[a,b,a,b]),u,.05);p[I.eh]=1;return p},
 // 5 禮物放陽台：蹲下抱起→舉高送出去
 gift(u){return hop(bounce(key(u,[P({B:[-.52,-.62,.85],by:-.24,cx:.42,hx:-.25,FW:.13}),P({B:[-.52,-.12,.95],by:-.03,cx:-.06,FW:.13,hx:.15}),P({B:[-.5,.06,1.2],by:.0,cx:-.1,hx:-.18,FW:.13,sq:.04,br:1}),P({B:[-.5,.0,1.2],by:-.07,FW:.13,br:1,cx:.08},wt(1,.6))]),u,.04),u,1.62,2,.1)},
 // 6 我們愛你：頭上大愛心
 heart(u){const a=P({B:[-.3,1.18,.12],e:.55,FW:.12,eh:1,hy:.12},wt(1,1.35)),b=P({B:[-.3,1.18,.12],e:.55,FW:.12,eh:1,hy:-.12},wt(-1,1.35));return bounce(key(u,[b,a]),u,.07)},
 // 7 左邊跳一跳（位移在走位軌道裡）
 hopL(u){const s=P({B:[.3,-.3,.4],FW:.05}),c=P({L:[.0,-.5,.45],R:[.5,-.5,-.05],by:-.2,cx:.28,FW:.05,cz:-.1,hx:-.2}),g=P({L:[.1,.75,.4],R:[.95,.45,.15],by:-.03,FW:.05,cz:.16,hz:.1,br:1}),t=P({L:[.05,.62,.45],R:[.9,.3,.2],by:-.05,FW:.05,cz:.12,hz:.12,hy:-.2,eh:1});
  let p=key(u,[s,c,g,t,s,c,g,t],{rate:2,lead:.7,cyc:false});p=hop(hop(p,u,.55,1,.3),u,2.55,3,.34);return land(land(p,u,1),u,3)},
 // 8 右邊轉一圈（轉身在走位軌道裡）
 spinR(u){const p=key(u,[P({L:[-.7,.1,.7],R:[.5,.1,-.1],cy:-.5,hy:-.2,by:-.14,FW:-.02}),P({B:[.72,.3,.2],cy:.2,hy:.35,by:-.0,sq:.04,FW:-.04}),P({B:[.7,.42,.2],cy:.15,hy:.25,by:.0,sq:.04,FW:-.04}),P({L:[.62,.85,.2],R:[.1,-.4,.25],re:.3,FW:.1,eh:1,by:-.08},wt(1,1.2)),P({L:[.62,.85,.2],R:[.1,-.4,.25],re:.3,FW:.1,eh:1},wt(1,1.2))],{cyc:false});return land(p,u,3,.1)},
 // 9 拍拍手
 clap(u){const k=mod(Math.floor(u+.0001),4),Y=[-.12,-.02,.08,.18],ks=[];for(let i=0;i<4;i++){const s=i%2?1:-1;ks.push(P({B:[-1,Y[i],.95],FW:.1,eh:1},wt(s,1.1),{by:-.09}),P({B:[.12,Y[i]+.1,.85],FW:.1,eh:1},wt(s,.2),{by:-.0,hx:-.08}))}return bounce(key(u,ks,{rate:2,lead:.75,over:.05,anti:.3}),u,.04)},
 // 10 一起說聖誕快樂：蹲→跳→雙手舉高搖
 cheer(u){const up=s=>P({B:[.42,1.12,.1],FW:.13,eh:1,hx:-.16,sq:.02,mo:0},wt(s,1.15));let p;if(u<1)p=key(u,[P({B:[-.45,-.16,.8],by:-.24,cx:.3,FW:.13,hx:.05}),up(-1)],{cyc:false,lead:.6});else p=bounce(key(u,[up(1),up(-1)]),u,.06);return land(hop(p,u,.45,1,.34),u,1,.12)},
 // 11 咕嚕咕嚕：手臂捲捲捲
 roll(u){const lv=mod(Math.floor(u/4+1e-6),2),d=ss(0,3.6,mod(u,4)),h=lv?1-d:d;const s=Math.sin(u*PI),p=P({FW:.12,by:-.05-.17*h,cx:.1+.12*h,hx:-.1-.1*h,e:.35},wt(s,.9));const a=u*TAU*1.5;p[I.lx]=p[I.rx]=-.98;p[I.ly]=.02+.2*Math.sin(a);p[I.lz]=.98+.16*Math.cos(a);p[I.ry]=.02-.2*Math.sin(a);p[I.rz]=.98-.16*Math.cos(a);p[I.eh]=1;return bounce(p,u,.03)},
 // 12 小雞舞：夾翅膀＋扭屁股＋點頭
 flap(u){const f=.5+.5*Math.cos(u*TAU*2),s=Math.sin(u*PI),p=P({B:[.08+.16*f,-.2+.1*f,.16],FW:.12,by:-.13,cx:.22,hx:-.2},wt(s,.9));p[I.le]=p[I.re]=-.5+1.7*f;p[I.pt]=.22*Math.sin(u*TAU);p[I.cy]=-.15*Math.sin(u*TAU);const g=fract(u);p[I.hx]+=.34*(g<.25?ss(0,.25,g):1-ss(.25,.7,g));return bounce(p,u,.05)},
 // 13 扭扭舞
 twist(u){const s=Math.sin(u*PI),s2=Math.sign(s)*Math.abs(s)**.6,lo=.5-.5*Math.cos(clamp(mod(u,8)/8)*TAU);const p=P({FW:.1,by:-.06-.17*lo,cx:.05+.1*lo});p[I.pt]=.55*s2;p[I.cy]=-.8*s2;p[I.hy]=.25*s2;p[I.lfr]=.42*s2;p[I.rfr]=-.42*s2;p[I.lfp]=p[I.rfp]=.16;p[I.lx]=.12-.1*s2;p[I.rx]=.12+.1*s2;p[I.ly]=p[I.ry]=-.12;p[I.lz]=.7+.25*s2;p[I.rz]=.7-.25*s2;p[I.bx]=.05*s2;p[I.eh]=1;return bounce(p,u,.03)},
 // 14 迪斯可指天指地
 point(u){const a=P({R:[.8,.95,.2],L:[.1,-.4,.25],le:.3,FW:.15,cz:.2,hy:-.4,hx:-.25,rfp:0,lfp:.3},{bx:-.1,pr:-.1}),b=P({R:[-1.25,-.42,.75],L:[.1,-.4,.25],le:.3,FW:.15,cz:-.12,cy:.3,hy:.2,hx:.15,by:-.13},{bx:.1,pr:.1});const ks=[a,b,a,b,mir(a),mir(b),mir(a),mir(b)];return bounce(key(u,ks),u,.04)},
 // 15 踢腿
 kick(u){const m=P({B:[.1,-.38,.24],e:.2,by:-.1,FW:.0}),a=P({B:[.1,-.38,.24],e:.2,by:.0,rfy:.42,rfz:.55,rfp:-.6,cx:-.14,sq:.03,hx:.05,eh:1},{bx:.1,cz:-.08});let p=key(u,[a,m,mir(a),m],{lead:.6});p=hop(p,u,Math.floor(u)+.5,Math.floor(u)+.98,.05);return p},
 // 16 抖肩蹲下去
 shimmy(u){const d=.5-.5*Math.cos(clamp(mod(u,4)/4)*TAU),q=Math.sin(u*TAU*2),p=P({B:[.72,-.08,.42],lb:.5,rb:.5,FW:.14,by:-.04-.17*d,cx:-.12+.1*d,eh:1});p[I.cy]=.24*q;p[I.pt]=-.12*q;p[I.hy]=-.2*q*.6;p[I.hz]=.1*Math.sin(u*PI);p[I.ly]+=.08*q;p[I.ry]-=.08*q;return bounce(p,u,.03)},
 // 17 空氣吉他
 guitar(u){const s=Math.sin(u*TAU),p=P({L:[.62,.12,.6],R:[-.55,-.42,.72],FW:.17,cx:-.1,cz:.12,by:-.08},{bx:.06});p[I.ry]+=.2*s;p[I.rz]+=.05*s;p[I.hx]=.22*Math.cos(u*TAU);p[I.lfr]=.2;p[I.eh]=1;p[I.bx]+=.05*Math.sin(u*PI);return bounce(p,u,.06)},
 // 18 找煙囪：手遮眉毛左看右看
 look(u){const a=P({R:[-.42,.42,.62],re:.35,L:[.1,-.42,.24],le:.2,cx:.22,cy:-.35,hy:-.5,FW:.1,by:-.1,br:.8,sm:1},{bx:-.1}),b=P({R:[-.42,.46,.62],re:.35,L:[.1,-.42,.24],le:.2,cx:.05,cy:-.3,hy:-.6,FW:.1,br:.8});return bounce(key(u,[a,b,mir(a),mir(b)]),u,.03)},
 lookUp(u){const p=P({L:[.55,.8,.35],R:[.1,-.42,.24],re:.2,FW:.08,cx:-.12,hx:-.5,br:1,ew:.5},wt(1,.6));p[I.hy]=.3*Math.sin(u*PI/2);p[I.lx]+=.1*Math.sin(u*TAU);return bounce(p,u,.05)},
 dizzy(u){const a=u*TAU*.375*2,p=P({B:[.5,.1,.35],FW:.12,cx:-.08,hx:-.32,ew:.8});p[I.hy]=.6*Math.sin(a);p[I.hz]=.25*Math.cos(a);p[I.cz]=.14*Math.cos(a);p[I.bx]=.1*Math.sin(a);p[I.cy]=.25*Math.sin(a);return bounce(p,u,.04)},
 // 19 坐雪橇
 ride(u){const f=Math.sin(u*TAU);return P({L:[-.35,.0+.05*f,.85],R:[.6,.85+.08*f,.3],by:.02*f,cx:-.1,hx:-.05,br:1,eh:0,rb:.4*f})},
 rideLook(u){const p=M.look(u);p[I.by]=.0;p[I.cx]*=.4;p[I.mo]=0;return p},
 fly(u){const a=u*TAU,p=P({B:[.05,.05,.85],cx:.25,hx:-.3,eh:1});p[I.ly]+=.35*Math.sin(a);p[I.ry]-=.35*Math.sin(a);p[I.lfz]=.28*Math.sin(a);p[I.rfz]=-.28*Math.sin(a);p[I.lfy]=.16+.1*Math.cos(a);p[I.rfy]=.16-.1*Math.cos(a);p[I.lfp]=.8;p[I.rfp]=.8;p[I.jy]=.05*Math.sin(a*2);return p},
 // 20 卡在鐵窗：每拍蹬一下腳
 stuck(u){const a=u*PI,k=Math.sin(a*2),e=dip(u*2),p=P({L:[.55,.5+.2*k,.45],R:[.55,.5-.2*k,.45],hy:.62,hx:.05,hz:.08*k,br:1,ew:.6,mo:0,sm:-1});p[I.sq]=.05*e-.03;p[I.lfx]=.16+.3*k;p[I.rfx]=.16-.3*k;p[I.lfy]=-.1+.1*Math.max(0,k);p[I.rfy]=-.1+.1*Math.max(0,-k);p[I.lfz]=.28*Math.sin(a*2+.6)+.08;p[I.rfz]=-.28*Math.sin(a*2+.6)+.08;p[I.lfp]=.4+.5*k;p[I.rfp]=.4-.5*k;p[I.pr]=.16*k;p[I.cz]=-.12*k;p[I.pt]=.12*k;return p},
 stuckPush(u){const f=fract(u/2),k=f<.5?ss(0,.5,f):1-ss(.5,.65,f);const p=M.stuck(u*1.5);p[I.sq]+=.1*k;p[I.lx]=p[I.rx]=.15;p[I.ly]=p[I.ry]=.55+.25*k;p[I.lz]=p[I.rz]=.7;p[I.br]=-.9;p[I.ew]=0;p[I.hz]+=.12*Math.sin(u*TAU*3)*k;return p},
 // 21 水塔旁吹風
 windy(u){const a=P({L:[.75,.35,.1],R:[.1,-.4,.25],re:.25,FW:.08,hy:-.35,hx:-.15,eh:1},wt(1,1.0)),b=P({L:[.75,.35,.1],R:[-.45,.55,.6],re:.3,FW:.08,hy:-.1,hx:-.2,eh:1,by:-.09},wt(1,.5));return bounce(key(u,[a,a,b,b]),u,.05)},
 shiver(u){const q=Math.sin(u*TAU*5)*.02,p=P({B:[-1.2,-.05,.72],by:-.13,cx:.15,FW:-.03,ew:.4,br:1,sm:-1});p[I.bx]+=q;p[I.hy]+=q*3;p[I.hz]=.1*Math.sin(u*PI);return bounce(p,u,.03)},
 // 22 推窗
 push(u){const w=ss(.1,1.9,u);const p=P({B:[lerp(-.6,.75,w),.1,lerp(.75,.7,w)],cx:.1*w,by:-.05,hx:-.05,FW:.08,br:1,eh:w>.7?1:0});return bounce(p,u,.03)},
 wave(u){const a=P({L:[.55,.9,.3],R:[-.2,-.3,.6],FW:.1,eh:1},wt(1,.8)),b=P({L:[.9,.7,.3],R:[-.2,-.3,.6],FW:.1,eh:1},wt(-1,.8));return bounce(key(u,[a,b],{rate:1}),u,.05)},
 // 23 招手「進來坐」：手心朝下撥兩下
 beckon(u){const f=.5+.5*Math.cos(u*TAU),a=P({L:[.25,.38,.85],R:[.1,-.42,.24],re:.2,FW:.1,eh:1,cx:.12},wt(1,.8)),b=P({L:[.25,.38,.85],R:[.1,-.42,.24],re:.2,FW:.1,eh:1,cx:.05},wt(-1,.6));const p=key(u/2,[a,b]);p[I.ly]+=-.05+.32*f;p[I.lz]-=.22*f;p[I.lb]=1.0-1.5*f;p[I.hx]+=.15*(1-f);return bounce(p,u,.04)},
 // 24 狂奔（腳貼著會後退的地面）
 run(u,s){const T=s.T||1,ph=u/T,d=.32,v=s.v||2.4,A=v*d*T/2,p=P({cx:.28,by:-.05,hx:-.22,br:1,ew:s.scared?1:.2});for(let i=0;i<2;i++){const f=fract(ph+(i?.5:0)),o=i?I.rfx:I.lfx,k=(s.leg||.46)/.46;let z,y=0,pt=0;if(f<d){z=lerp(A,-A,f/d);pt=lerp(-.25,.5,f/d)}else{const q=(f-d)/(1-d);z=lerp(-A,A,ss(0,1,q));y=.26*Math.sin(PI*q)**.8;pt=lerp(.9,-.3,ss(0,1,q))}p[o+2]=z/k;p[o+1]=y;p[o+3]=pt;p[o]=-.06}
  const b=fract(ph*2);p[I.jy]=.09*Math.sin(PI*b)+0;p[I.lfy]+=-p[I.jy]/((s.leg||.46)/.46);p[I.rfy]+=-p[I.jy]/((s.leg||.46)/.46);p[I.by]-=.05*Math.cos(TAU*b);const a=ph*TAU,q=Math.sin(a+.6);p[I.pt]=-.18*q;p[I.cy]=.28*q;p[I.pr]=.07*Math.cos(a);
  if(s.arms==='flail'){p[I.lx]=.5;p[I.rx]=.5;p[I.ly]=.82+.2*Math.sin(a*2);p[I.ry]=.82-.2*Math.sin(a*2);p[I.lz]=p[I.rz]=.1;p[I.hy]=.35*Math.sin(u*PI/2);p[I.cx]=.12}
  else if(s.arms==='reach'){p[I.lx]=p[I.rx]=-.1;p[I.ly]=.12+.14*q;p[I.ry]=.12-.14*q;p[I.lz]=p[I.rz]=1.05}
  else if(s.arms==='raise'){p[I.lx]=.5;p[I.ly]=.9+.12*Math.sin(a*2);p[I.lz]=.35;p[I.lb]=.5*Math.sin(a*2);p[I.rx]=.1;p[I.ry]=-.25;p[I.rz]=.4-.45*q;p[I.br]=-.8;p[I.ew]=0}
  else{p[I.lx]=p[I.rx]=.08;p[I.ly]=p[I.ry]=-.2;p[I.lz]=.3+.5*q;p[I.rz]=.3-.5*q}return p},
 // 25 鬆一口氣：擦汗→得意
 phew(u){const a=P({R:[-.55,.62,.55],re:.4,L:[.1,-.42,.24],FW:.08,cx:-.05,hz:.12,eh:1,by:-.06},wt(-1,.7)),b=P({R:[.45,.35,.55],re:.4,L:[.1,-.42,.24],FW:.08,cx:.12,hx:.15,by:-.13,eh:1},wt(-1,.7));return bounce(key(u,[a,b],{cyc:false}),u,.04)},
 // 跨年：數數→伸懶腰醒過來（u 走 0～8）
 count(u){const a=P({R:[.32,1.12,.3],L:[.1,-.4,.26],le:.3,FW:.13,hx:-.12,eh:1},wt(-1,1.1)),b=mir(a),c=P({B:[-.62,.5,.62],e:.6,FW:.08,by:-.12,cx:.14,hx:.2,ew:-.2}),d=P({B:[.78,1.0,-.02],FW:.14,cx:-.16,hx:-.3,sq:.05,ew:.9,br:1,mo:.4}),e=P({B:[.62,1.08,.1],FW:.14,cx:-.08,hx:-.2,sq:.02,ew:.6,br:1},wt(1,.8));return bounce(key(u,[a,b,a,b,c,d,e,d],{cyc:false}),u,.055)},
 // 跨年：數一下蹲低一點，蹲到最低憋住
 down(u){const n=clamp(Math.floor(u+1e-6),0,3),f=clamp(u-n),g=x=>-.07-.058*x,by=u<4?lerp(g(n-1),g(n),ss(0,.3,f)):g(3)-.01,k=clamp((-by-.05)/.2),s=Math.sin(u*PI),p=P({B:[-.12,-.3-.1*k,.62],e:.35,FW:.14,by,cx:.12+.3*k,hx:-.08-.2*k,sm:u>4?-1:1},wt(n%2?1:-1,u<4?.7:0));if(u>=4){const q=Math.sin(u*TAU*4);p[I.bx]+=.018*q;p[I.hy]=.38*s;p[I.ew]=.7;p[I.br]=.6;p[I.sq]=-.03+.015*q;p[I.tl]=1}else p[I.hy]=.2*(n%2?1:-1);return p},
 // 跨年：蹲→大跳→雙手揮
 jump(u){const up=s=>P({B:[.5,1.12,.08],FW:.14,eh:1,hx:-.2,sq:.03,mo:.5},wt(s,1.1)),w=u-1.62;let p;if(w<0){const n=u<1?0:1,q=Math.sin(u*TAU*4);p=P({B:[-.14,-.4-.04*n,.62],e:.35,FW:.14,by:-.25-.02*n*ss(0,.2,u%1),cx:.42,hx:-.22,eh:1,ew:.5},wt(n?1:-1,.5));p[I.bx]+=.014*q}else if(w<2)p=key(w,[P({B:[-.2,-.44,.6],by:-.28,cx:.46,FW:.14,hx:-.1}),up(1),up(-1)],{cyc:false,lead:.62});else p=bounce(key(w,[up(1),up(-1)]),u,.06);p=hop(p,w,.38,1.2,.66);if(w>1.2)p=hop(p,mod(w-1.2,2),1.3,1.85,.2);return land(p,w,1.2,.16)},
 // 請多指教：站好→鞠躬→抬頭笑
 bow(u){const a=P({B:[.05,-.56,.24],FW:.02,by:-.02}),b=P({B:[-.12,-.6,.5],FW:.02,by:-.1,cx:.82,hx:.32,eh:1}),c=P({B:[-.5,-.05,.78],e:.3,FW:.06,eh:1,hx:-.08},wt(1,.7)),d=P({B:[-.5,-.05,.78],e:.3,FW:.06,eh:1,hx:-.08},wt(-1,.7));return bounce(key(u/2,[a,b,c,d,c],{cyc:false,lead:.6}),u,.02)},
 // 26 嚇到
 shock(u){const q=Math.sin(u*TAU*6)*.018,k=ss(0,.35,u),p=P({B:[-.12,.42,.55],e:.1,FW:.16,by:-.12*(1-k)-.02,cx:-.18*k,hx:-.12*k,ew:1.1,br:1,mo:.95,sm:-1,sq:-.08*(1-k)+.05*k,tl:1});p[I.bx]+=q;p[I.hy]+=q*3;return hop(p,u,-.3,.12,.18)},
 faint(u){const p=P({B:[.85,.25,-.05],FW:.05,ew:.9,br:1,mo:.5,sm:-1,hx:-.2,cx:-.12});const d=ss(.55,1.15,u),q=.1*Math.sin(u*TAU*2)*Math.exp(-Math.max(0,u-1.1)*.7)*d;p[I.lfz]=.62*d+q;p[I.rfz]=.62*d-q;p[I.lfy]=.2*d;p[I.rfy]=.2*d;p[I.lfp]=p[I.rfp]=-.5*d;p[I.lfx]=p[I.rfx]=.05+.08*d;return p},
 // 27 結尾：預備→跳→定格敬禮
 finale(u){const f=P({L:[.55,1.05,.15],R:[.62,.95,.2],FW:.15,eh:1,hx:-.12},wt(1,.7));if(u<1)return land(hop(key(u,[P({B:[-.3,-.1,.7],by:-.24,cx:.28,FW:.15}),f],{cyc:false,lead:.6}),u,.45,1,.36),u,1);const p=land(key(u,[P({B:[.5,1.08,.12],FW:.15,eh:1,hx:-.12},wt(-1,.9)),f],{rate:.5}),u,1);return bounce(p,u,.045)}
};
