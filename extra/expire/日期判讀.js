// 食物上印的日期 → 所有可能的讀法。EmilyDuet，CC BY-NC 4.0
// read('27.01.26',今天) → [{d:Date,how:'年／月／日'},…]；只寫到月的算到月底（食品安全衛生管理法施行細則第 13 條）
const EXPIRE=(()=>{
const MON={JAN:1,FEB:2,MAR:3,APR:4,MAY:5,JUN:6,JUL:7,AUG:8,SEP:9,OCT:10,NOV:11,DEC:12},pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,D=(y,m,d)=>{const x=new Date(y,m-1,d);return m>=1&&m<=12&&d>=1&&x.getMonth()===m-1&&x.getDate()===d?x:null},end=(y,m)=>m>=1&&m<=12?new Date(y,m,0):null;
const day0=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()),left=(d,now)=>Math.round((day0(d)-day0(now))/864e5);
const wide=s=>s.replace(/[０-９Ａ-Ｚａ-ｚ．／－]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/　/g,' ').toUpperCase();
function one(s,now){const R=[],Y=now.getFullYear(),ok=d=>d&&d.getFullYear()>=Y-4&&d.getFullYear()<=Y+6,add=(d,how)=>{ok(d)&&!R.some(r=>iso(r.d)===iso(d))&&R.push({d,how})},y2=n=>2000+n;let m;
  s=wide(s).replace(/有效日期|有效期限|賞味期限|消費期限|保存期限|製造日期|BEST BEFORE|BBE|USE BY|EXP(IRY|IRES)?( DATE)?|MFG|END|[:：]/g,' ').trim();
  if(m=s.match(/(?:令和|R)\s*(\d{1,2})\D+(\d{1,2})(?:\D+(\d{1,2}))?/)){const y=2018+ +m[1];add(m[3]?D(y,+m[2],+m[3]):end(y,+m[2]),m[3]?'日本令和年／月／日':'日本令和年／月，算到月底');return R}
  if(m=s.match(/(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*/)){const mo=MON[m[1]],a=(s.slice(0,m.index).match(/\d+/g)||[]).map(String),b=(s.slice(m.index+m[0].length).match(/\d+/g)||[]).map(String),n=[...a,...b],yr=x=>x.length===4?+x:y2(+x);
    if(n.length===1)add(end(yr(n[0]),mo),'月／年，算到月底');else if(n.length>1){if(n[0].length===4)add(D(+n[0],mo,+n[1]),'年／月／日');else if(n[1].length===4)add(D(+n[1],mo,+n[0]),'日／月／年');else{add(D(y2(+n[1]),mo,+n[0]),'日／月／年');a.length&&add(D(y2(+n[0]),mo,+n[1]),'年／月／日')}}return R}
  s=s.replace(/民國|中華民國/g,'');const N=s.match(/\d+/g)||[];
  if(N.length===1){const x=N[0],c=(...p)=>{let i=0;return p.map(k=>+x.slice(i,i+=k))};
    if(x.length===8){const[a,b,e]=c(4,2,2);add(D(a,b,e),'年／月／日');const[p,q,r]=c(2,2,4);add(D(r,q,p),'日／月／年');add(D(r,p,q),'月／日／年')}
    if(x.length===7){const[a,b,e]=c(3,2,2);add(D(a+1911,b,e),'民國年／月／日')}
    if(x.length===6){const[a,b]=c(4,2);if(a>=2000)add(end(a,b),'年／月，算到月底');const[p,q,r]=c(2,2,2);add(D(y2(p),q,r),'年／月／日');add(D(y2(r),q,p),'日／月／年');add(D(y2(r),p,q),'月／日／年')}
    if(x.length===5&&x[0]==='1'){const[a,b]=c(3,2);add(end(a+1911,b),'民國年／月，算到月底')}}
  if(N.length===2){const[a,b]=N;if(a.length===4)add(end(+a,+b),'年／月，算到月底');else if(b.length===4)add(end(+b,+a),'月／年，算到月底');else if(a.length===3)add(end(+a+1911,+b),'民國年／月，算到月底')}
  if(N.length>=3){const[a,b,e]=N,[x,y,z]=[+a,+b,+e];if(a.length===4)add(D(x,y,z),'年／月／日');else if(a.length===3)add(D(x+1911,y,z),'民國年／月／日');else if(e.length===4){add(D(z,y,x),'日／月／年');add(D(z,x,y),'月／日／年')}else{add(D(y2(x),y,z),'年／月／日');add(D(y2(z),y,x),'日／月／年');add(D(y2(z),x,y),'月／日／年')}}
  return R}
// ?＝磨掉的數字，0～9 都試一遍
function read(s,now=new Date()){let L=[wide(s).replace(/[■□＿_*？]/g,'?')];for(let k=0;k<2;k++)L=L.flatMap(x=>x.includes('?')?[...'0123456789'].map(c=>x.replace('?',c)):[x]);if(L[0].includes('?'))return[];const R=[];for(const x of L)for(const r of one(x,now))if(!R.some(q=>iso(q.d)===iso(r.d)))R.push(r);return R.sort((a,b)=>a.d-b.d)}
const plus=(d,n,u)=>{const x=new Date(d);if(u==='天')x.setDate(x.getDate()+n);else{const t=x.getDate();x.setDate(1);x.setMonth(x.getMonth()+n*(u==='年'?12:1));x.setDate(Math.min(t,new Date(x.getFullYear(),x.getMonth()+1,0).getDate()))}return x};
// 看有效日期，或是製造日期＋可以放多久
function judge({s,made=false,n=0,u='個月'},now=new Date()){let R=read(s,now);if(!R.length)return{v:'讀不懂',R};if(made){if(!n)return{v:'看不出來',R,why:'只有製造日期，沒寫可以放多久'};R=R.map(r=>({...r,d:plus(r.d,+n,u)}))}const k=R.map(r=>left(r.d,now)),v=k.every(x=>x>=0)?'沒過期':k.every(x=>x<0)?'過期':'看不出來';return{v,R:R.map((r,i)=>({...r,left:k[i]})),min:Math.min(...k),max:Math.max(...k)}}
return{read,judge,iso,left,plus}})();
if(typeof module!=='undefined')module.exports=EXPIRE;
