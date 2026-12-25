// 親戚稱謂核心｜EmilyDuet 製作，CC BY-NC 4.0
(function(R){'use strict';
const isM=p=>p.g==='M';
// 從 p 往上找祖先：id -> 經過的人（含自己）
function ups(p,max=4){const o=new Map([[p.id,[p]]]);let L=[[p]];for(let i=0;i<max;i++){const N=[];for(const c of L){const t=c[c.length-1];for(const q of [t.f,t.m])if(q&&!o.has(q.id)){const n=[...c,q];o.set(q.id,n);N.push(n)}}L=N}return o}
// 血親路徑：a＝往上幾代，b＝往下幾代，U＝我這邊的線，D＝對方那邊的線
function blood(me,x){const A=ups(me),B=ups(x);let best=null;for(const [k,u] of A)if(B.has(k)){const d=B.get(k),n=u.length+d.length;if(!best||n<best.n||(n===best.n&&u[u.length-1].g==='M'))best={n,a:u.length-1,b:d.length-1,U:u,D:d.slice().reverse()}}return best}
const T=(...ok)=>({t:ok[0],ok});
const os=(x,ref,a,b,c,d)=>isM(x)?(x.y<ref.y?a:b):(x.y<ref.y?c:d);
function bloodTerm(me,x,r){const {a,b,U,D}=r,m=isM(x),k=a+','+b,p=U[1],c=D[1];
 switch(k){
 case'0,0':return T('我自己','自己','我','本人');
 case'1,0':return m?T('爸爸','父親','爸','阿爸'):T('媽媽','母親','媽','阿母');
 case'2,0':return isM(p)?(m?T('爺爺','阿公','祖父','內公'):T('奶奶','阿嬤','祖母','阿媽','內嬤')):(m?T('外公','阿公','外祖父'):T('外婆','阿嬤','外祖母','阿媽','外嬤','姥姥'));
 case'3,0':{const w=!isM(U[1])||!isM(U[2]);return m?T(w?'外曾祖父':'曾祖父','阿祖','曾祖父','外曾祖父','曾外祖父','曾祖'):T(w?'外曾祖母':'曾祖母','阿祖','曾祖母','外曾祖母','曾外祖母','曾祖')}
 case'0,1':return m?T('兒子'):T('女兒');
 case'0,2':return isM(c)?(m?T('孫子','內孫'):T('孫女')):(m?T('外孫','外孫子'):T('外孫女'));
 case'0,3':{const w=!isM(D[1])||!isM(D[2]);return m?T(w?'外曾孫':'曾孫','曾孫','曾外孫','外曾孫'):T(w?'外曾孫女':'曾孫女','曾孫女','曾外孫女','外曾孫女')}
 case'1,1':return os(x,me,T('哥哥'),T('弟弟'),T('姊姊'),T('妹妹'));
 case'2,1':if(isM(p))return m?(x.y<p.y?T('伯伯','伯父','阿伯'):T('叔叔','叔父','阿叔')):T('姑姑','姑媽','姑母','阿姑');return m?T('舅舅','舅父','阿舅','母舅'):T('阿姨','姨媽','姨母');
 case'3,1':{const g=U[2],w=!isM(p);if(isM(g))return m?(x.y<g.y?T('伯公','伯祖父','伯祖','外伯公','外伯祖父','伯外公'):T('叔公','叔祖父','叔祖','外叔公','外叔祖父','叔外公')):T('姑婆','姑祖母','姑奶奶','外姑婆','姑外婆');return m?T('舅公','舅祖父','舅祖','舅爺爺','舅外公','外舅公'):T('姨婆','姨祖母','姨奶奶','姨外婆')}
 case'1,2':return isM(c)?(m?T('姪子','姪兒','姪仔','姪'):T('姪女')):(m?T('外甥','甥子','外甥子'):T('外甥女','甥女'));
 case'1,3':return isM(c)?(m?T('姪孫','姪孫子'):T('姪孫女','姪孫')):(m?T('外甥孫','甥孫','姪孫'):T('外甥孫女','甥孫女','外甥孫','甥孫','姪孫女'));
 case'2,2':{const h=isM(p)&&isM(c)?'堂':'表';return os(x,me,T(h+'哥',h+'兄'),T(h+'弟'),T(h+'姊'),T(h+'妹'))}
 case'2,3':{const h=isM(p)&&isM(c)?'堂':'表',q=D[2];return isM(q)?(m?T(h+'姪子',h+'姪',h+'姪兒'):T(h+'姪女')):(m?T(h+'外甥',h+'甥'):T(h+'外甥女',h+'甥女'))}
 case'3,2':{const h=isM(U[2])&&isM(c)?'堂':'表';if(isM(p))return m?(x.y<p.y?T(h+'伯',h+'伯父',h+'伯伯'):T(h+'叔',h+'叔叔',h+'叔父')):T(h+'姑',h+'姑姑',h+'姑媽',h+'姑母');return m?T(h+'舅',h+'舅舅',h+'舅父'):T(h+'姨',h+'阿姨',h+'姨媽',h+'姨母')}
 case'3,3':{const z=isM(p)&&isM(U[2])&&isM(c)&&isM(D[2])?'堂':'表';const n=os(x,me,'哥','弟','姊','妹');return T('遠房'+z+n,z+n,'從堂'+n,'再從'+n)}}
 return null}
function spTerm(me,x,r,q){ // x＝q 的另一半，q 是我的血親
 const {a,b,U,D}=r,m=isM(x),k=a+','+b,p=U[1],c=D[1];
 switch(k){
 case'0,0':return m?T('老公','先生','丈夫'):T('太太','老婆','妻子');
 case'0,1':return m?T('女婿'):T('媳婦','兒媳婦','兒媳');
 case'0,2':return isM(c)?(m?T('孫女婿','孫婿'):T('孫媳婦','孫媳')):(m?T('外孫女婿','外孫婿'):T('外孫媳婦','外孫媳'));
 case'1,1':return m?(q.y<me.y?T('姊夫'):T('妹夫','妹婿')):(q.y<me.y?T('嫂嫂','大嫂','嫂子','阿嫂','兄嫂'):T('弟媳','弟妹','弟婦','弟媳婦'));
 case'2,1':if(isM(p))return m?T('姑丈','姑父','姑爹'):(q.y<p.y?T('伯母','阿姆','伯娘','大伯母'):T('嬸嬸','嬸母','阿嬸','叔母','嬸嬸'));return m?T('姨丈','姨父','姨夫','姨爹'):T('舅媽','舅母','阿妗','妗妗');
 case'3,1':{const g=U[2];if(isM(g))return m?T('姑丈公','姑公','丈公','姑爺爺','姑祖父','姑老爺','姑外公'):(q.y<g.y?T('伯婆','姆婆','伯祖母','外伯婆','外伯祖母'):T('嬸婆','叔婆','叔祖母','外叔婆','外嬸婆','外叔祖母'));return m?T('姨丈公','姨公','丈公','姨爺爺','姨祖父','姨外公'):T('妗婆','舅婆','舅祖母','舅奶奶','舅嬤','舅媽婆','舅外婆')}
 case'1,2':return isM(c)?(m?T('姪女婿','姪婿'):T('姪媳婦','姪媳')):(m?T('外甥女婿','外甥婿','甥女婿','甥婿'):T('外甥媳婦','外甥媳','甥媳婦','甥媳'));
 case'2,2':{const h=isM(p)&&isM(c)?'堂':'表',o=q.y<me.y;return m?(o?T(h+'姊夫'):T(h+'妹夫',h+'妹婿')):(o?T(h+'嫂',h+'大嫂',h+'嫂嫂',h+'兄嫂'):T(h+'弟媳',h+'弟妹',h+'弟婦',h+'弟媳婦'))}
 case'3,2':{const h=isM(U[2])&&isM(c)?'堂':'表';if(isM(p))return m?T(h+'姑丈',h+'姑父'):(q.y<p.y?T(h+'伯母',h+'伯娘',h+'姆'):T(h+'嬸',h+'嬸嬸',h+'嬸母',h+'叔母'));return m?T(h+'姨丈',h+'姨父'):T(h+'舅媽',h+'舅母',h+'妗')}
 case'2,3':{const h=isM(p)&&isM(c)?'堂':'表',z=isM(D[2])?'姪':'外甥';return m?T(h+z+'女婿',h+z+'婿'):T(h+z+'媳婦',h+z+'媳')}}
 return null}
function inlaw(me,x){ // 另一半那邊
 const s=me.sp;if(!s)return null;const w=!isM(s),m=isM(x),r=blood(s,x);
 if(r){const k=r.a+','+r.b;
  if(k==='1,0')return w?(m?T('岳父','丈人','岳父大人','丈人爸'):T('岳母','丈母娘','丈姆')):(m?T('公公','大官'):T('婆婆','大家'));
  if(k==='1,1'){const o=x.y<s.y;return w?(m?(o?T('大舅子','內兄','大舅','妻舅','婦兄'):T('小舅子','內弟','小舅','妻舅','妻弟')):(o?T('大姨子','大姨','姨姊'):T('小姨子','小姨','姨妹'))):(m?(o?T('大伯','大伯子','大伯仔'):T('小叔','小叔子')):(o?T('大姑','大姑子','大姑姊'):T('小姑','小姑子')))}
  if(k==='2,0')return w?(m?T('太太的阿公（跟著叫阿公）','丈人公','岳祖父','阿公','外公','爺爺'):T('太太的阿嬤（跟著叫阿嬤）','丈人媽','岳祖母','阿嬤','外婆','奶奶')):(m?T('老公的阿公（跟著叫阿公）','太公公','阿公','外公','爺爺'):T('老公的阿嬤（跟著叫阿嬤）','太婆婆','阿嬤','外婆','奶奶'));
  if(k==='1,2')return w?(isM(r.D[1])?(m?T('內姪','外甥','姪子','內姪子'):T('內姪女','外甥女','姪女')):(m?T('外甥','姨甥'):T('外甥女','姨甥女'))):(isM(r.D[1])?(m?T('姪子','姪兒'):T('姪女')):(m?T('外甥'):T('外甥女')));
 }
 if(r&&r.b>r.a&&r.a>0||r&&r.a===2&&r.b===2){const t=bloodTerm(s,x,r);if(t)return t} // 其他晚輩：跟著另一半叫
 if(x.sp){const q=blood(s,x.sp);if(q&&q.a===1&&q.b===1){const y=x.sp,o=y.y<s.y;return w?(m?T(o?'連襟（跟著叫姊夫）':'連襟（跟著叫妹夫）','連襟','同門',o?'姊夫':'妹夫','襟兄','襟弟','姨丈'):T(o?'大舅嫂（跟著叫大嫂）':'小舅子的太太（跟著叫弟妹）',...(o?['大舅嫂','舅嫂','嫂嫂','大嫂','兄嫂','內嫂','大舅媽']:['弟媳','弟妹','舅弟媳','小舅媽','妗仔','內弟媳','弟婦','弟媳婦','小舅媳婦']))):(m?T(o?'大姑丈（跟著叫姊夫）':'小姑丈（跟著叫妹夫）',o?'姊夫':'妹夫',o?'大姑丈':'小姑丈','妹婿','姑丈'):T(o?'妯娌（跟著叫大嫂）':'妯娌（跟著叫弟妹）','妯娌',...(o?['大嫂','嫂嫂','嫂子','阿嫂']:['弟媳','弟妹','弟婦','小嬸','嬸嬸','弟媳婦'])))}}
 return null}
function term(me,x){const r=blood(me,x);if(r)return Object.assign({kind:'血親',r},bloodTerm(me,x,r)||{t:null,ok:[]});
 if(x.sp){const q=blood(me,x.sp);if(q){const t=spTerm(me,x,q,x.sp);if(t)return Object.assign({kind:'姻親',r:q},t)}}
 const i=inlaw(me,x);if(i)return Object.assign({kind:'姻親'},i);
 for(const c of me.ch||[])if(c.sp&&(c.sp.f===x||c.sp.m===x))return Object.assign({kind:'姻親'},isM(x)?T('親家公','親家','親家翁'):T('親家母','親家','親姆'));
 return {t:null,ok:[]}}
// 走一步
const sib=p=>p.f?p.f.ch.filter(q=>q!==p):[];
const one=x=>x?[x]:[];
const STEP={爸爸:p=>one(p.f),媽媽:p=>one(p.m),哥哥:p=>sib(p).filter(q=>isM(q)&&q.y<p.y),弟弟:p=>sib(p).filter(q=>isM(q)&&q.y>p.y),姊姊:p=>sib(p).filter(q=>!isM(q)&&q.y<p.y),妹妹:p=>sib(p).filter(q=>!isM(q)&&q.y>p.y),兄弟:p=>sib(p).filter(isM),姊妹:p=>sib(p).filter(q=>!isM(q)),兒子:p=>p.ch.filter(isM),女兒:p=>p.ch.filter(q=>!isM(q)),小孩:p=>p.ch.slice(),太太:p=>isM(p)?one(p.sp):[],老公:p=>isM(p)?[]:one(p.sp)};
const run=(ps,k)=>[...new Set(ps.flatMap(p=>STEP[k](p)))];
const walk=(me,path)=>path.reduce((s,k)=>run(s,k),[me]);
// ---- 推理：從一句關係，列出所有可能的人（不靠抽樣） ----
let N=0;const mk=(g,y)=>({id:N++,g,y,f:null,m:null,sp:null,ch:[]});
function clone(st){const M=new Map();const c=p=>{if(!p)return p;if(M.has(p))return M.get(p);const q={id:p.id,g:p.g,y:p.y,tag:p.tag,f:null,m:null,sp:null,ch:[]};M.set(p,q);q.f=c(p.f);q.m=c(p.m);q.sp=c(p.sp);q.ch=p.ch.map(c);return q};return {me:c(st.me),cur:c(st.cur),M}}
const par=p=>{if(!p.f){const f=mk('M',p.y-30),m=mk('F',p.y-28);f.sp=m;m.sp=f;p.f=f;p.m=m;f.ch.push(p);m.ch.push(p)}};
const wed=p=>{if(!p.sp){const s=mk(isM(p)?'F':'M',p.y+.01);p.sp=s;s.sp=p;s.ch=p.ch.slice()}return p.sp};
function born(st,g,ok,base){ // 在兄弟姊妹之間插進一個新的人，每個可能的位置都試；base(st) 給出父或母
 const out=[],ks=base(st).ch.slice().sort((a,b)=>a.y-b.y);const ys=[];for(let i=0;i<=ks.length;i++)ys.push(!ks.length?base(st).y+28:i===0?ks[0].y-2:i===ks.length?ks[i-1].y+2:(ks[i-1].y+ks[i].y)/2);
 for(const y of ys){const n=clone(st),b=base(n),x=mk(g,y);if(!ok(y,n))continue;const f=isM(b)?b:wed(b),m=isM(b)?wed(b):b;x.f=f;x.m=m;f.ch.push(x);if(!m.ch.includes(x))m.ch.push(x);n.cur=x;out.push(n)}return out}
// 堂哥、表妹這種一個詞就跳三步的
const COUS=k=>{const z=/哥|弟/.test(k)?'兒子':'女兒',t=/哥|姊/.test(k)?-1:1,A=k[0]==='堂'?[['爸爸','哥哥'],['爸爸','弟弟']]:[['爸爸','姊姊'],['爸爸','妹妹'],['媽媽','哥哥'],['媽媽','弟弟'],['媽媽','姊姊'],['媽媽','妹妹']];return {A:A.map(a=>[...a,z]),t}};
// 阿姨可能比媽媽大、也可能比媽媽小：這種詞兩種都要走
const TWO={阿姨:['媽媽 姊姊','媽媽 妹妹'],舅舅:['媽媽 哥哥','媽媽 弟弟'],姑姑:['爸爸 姊姊','爸爸 妹妹'],姪子:['哥哥 兒子','弟弟 兒子'],姪女:['哥哥 女兒','弟弟 女兒'],外甥:['姊姊 兒子','妹妹 兒子'],外甥女:['姊姊 女兒','妹妹 女兒']};
function step(st,k){const p=st.cur;
 if(TWO[k])return TWO[k].flatMap(a=>a.split(' ').reduce((S,z)=>S.flatMap(s=>step(s,z)),[st]));
 if(/^[堂表]/.test(k)){const {A,t}=COUS(k);return A.flatMap(a=>a.reduce((S,z)=>S.flatMap(s=>step(s,z)),[st])).filter(s=>s.cur!==s.me).map(s=>{s.cur.tag=t;return s})}
 if(k==='爸爸'||k==='媽媽'){const n=clone(st);par(n.cur);n.cur=k==='爸爸'?n.cur.f:n.cur.m;return[n]}
 if(k==='太太'||k==='老公'){if(isM(p)!==(k==='太太'))return[];const n=clone(st);n.cur=wed(n.cur);return[n]}
 const g=/哥|弟|兒子/.test(k)?'M':'F',out=[];
 if(k==='兒子'||k==='女兒'){for(const c of p.ch)if(c.g===g){const n=clone(st);n.cur=n.M.get(c);out.push(n)}return out.concat(born(st,g,()=>true,s=>s.cur))}
 const s0=clone(st);par(s0.cur);const q=s0.cur,old=/哥|姊/.test(k),fit=y=>old?y<q.y:y>q.y;
 for(const c of q.f.ch)if(c!==q&&c.g===g&&fit(c.y)){const n=clone(s0);n.cur=n.M.get(c);out.push(n)}
 return out.concat(born(s0,g,y=>fit(y),s=>s.cur.f))}
const known=q=>{if(q.tag)return q.tag;for(const s of q.f?q.f.ch:[])if(s.tag&&s!==q){if(s.tag<0&&q.y<s.y)return-1;if(s.tag>0&&q.y>s.y)return 1}return 0};
const AGE={'2,2':1,'3,2':1};
function say(me,x){ // 這個人其實是我的誰
 const via=(r)=>{const {a,b,U,D}=r,o=[];const up=a&&b?U.slice(1,-1):U.slice(1);for(const p of up)o.push(isM(p)?'爸爸':'媽媽');if(a&&b){const s=D[1],t=U[a-1];o.push(isM(s)?(s.y<t.y?'哥哥':'弟弟'):(s.y<t.y?'姊姊':'妹妹'))}for(const p of (a&&b?D.slice(2):D.slice(1)))o.push(isM(p)?'兒子':'女兒');return o};
 let r=blood(me,x);if(r)return via(r);if(x.sp&&(r=blood(me,x.sp)))return[...via(r),isM(x)?'老公':'太太'];const s=me.sp;if(s&&(r=blood(s,x)))return[isM(s)?'老公':'太太',...via(r)];if(s&&x.sp&&(r=blood(s,x.sp)))return[isM(s)?'老公':'太太',...via(r),isM(x)?'老公':'太太'];return null}
function solve(g,path,rev){N=1;const me=mk(g,0);let S=[{me,cur:me}];for(const k of path){S=S.flatMap(s=>step(s,k));if(!S.length)return[]}
 const O=new Map();const add=(t,w,ex)=>{const k=t.t||'';if(!O.has(k))O.set(k,{t:t.t,ok:t.ok,when:new Set(),path:new Set()});const v=O.get(k);if(w)v.when.add(w);if(ex)v.path.add(ex)};
 for(const s of S){const x=s.cur,m=s.me,r0=blood(m,x)||(x.sp&&blood(m,x.sp)),key=r0?r0.a+','+r0.b:'';const ex=(say(m,x)||[]).join('的');
  const q=blood(m,x)?x:x.sp,[A,B]=rev?[x,m]:[m,x];
  if(r0&&AGE[key]){const ref=key==='2,2'?m:r0.U[1],nm=key==='2,2'?'你':(isM(r0.U[1])?'你爸爸':'你媽媽'),who=q===x?(isM(x)?'他':'她'):(isM(q)?'她老公':'他太太');const keep=q.y,kn=key==='2,2'?known(q):0;for(const older of [true,false]){if(kn&&(kn<0)!==older)continue;q.y=ref.y+(older?-.5:.5);add(term(A,B),`${who}比${nm}${older?'大':'小'}`,ex)}q.y=keep}
  else if(rev&&r0&&(key==='1,2'||key==='2,3'||key==='1,3')){add(term(A,B),'',ex)}
  else add(term(A,B),'',ex)}
 const L=[...O.values()].map(v=>({t:v.t,ok:v.ok,when:[...v.when],path:[...v.path]}));return L}
R.Kin={TWO,solve,step,say,term,blood,walk,STEP,run,isM};
})(typeof module!=='undefined'?module.exports:window);
