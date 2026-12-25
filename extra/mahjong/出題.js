// 出題：node 出題.js → 題目和答案.json。每一題自己的亂數；答案由 mj.js 算。
const M=require('./mj.js'),fs=require('fs');const R=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
function full(r,suits,honor,seq=.62){for(;;){const c=Array(34).fill(0);let ok=1;const add=(...t)=>t.forEach(x=>{if(++c[x]>4)ok=0});
  for(let i=0;i<5;i++){if(honor&&r()<.18){const z=27+Math.floor(r()*7);add(z,z,z)}else{const s=pick(r,suits)*9;if(r()<seq){const a=Math.floor(r()*7);add(s+a,s+a+1,s+a+2)}else{const a=Math.floor(r()*9);add(s+a,s+a,s+a)}}}
  const p=honor&&r()<.3?27+Math.floor(r()*7):pick(r,suits)*9+Math.floor(r()*9);add(p,p);if(ok)return c}}
const list=c=>c.flatMap((n,i)=>Array(n).fill(i));
function make(kind,seed){const r=R(seed*7919+13);for(let k=0;k<400000;k++){
  if(kind=='易'){const c=full(r,[0,1,2],1);const h=list(c);c[pick(r,h)]--;const w=M.waits(c);if(w.length==1||w.length==2)return{手:list(c),聽:w}}
  if(kind=='中'){const c=full(r,[0,1,2],1);const h=list(c);c[pick(r,h)]--;const w=M.waits(c);if(w.length==3)return{手:list(c),聽:w}}
  if(kind=='難'){const s=Math.floor(r()*3),c=full(r,[s],0,.55);const h=list(c);c[pick(r,h)]--;const w=M.waits(c);if(w.length>=4&&w.length<=7)return{手:list(c),聽:w}}
  if(kind=='沒'){const c=full(r,[0,1,2],1),h=list(c);c[pick(r,h)]--;const h2=list(c);c[pick(r,h2)]--;const q=Math.floor(r()*34);if(c[q]>3)continue;c[q]++;if(M.waits(c).length)continue;const o=M.cnt(list(c));let near=0;for(let t=0;t<34&&!near;t++)if(o[t]<4){o[t]++;if(M.drops(o).length)near=1;o[t]--}if(near)return{手:list(c),聽:[]}}
  if(kind=='打'){const c=full(r,[0,1,2],1);const h=list(c);c[pick(r,h)]--;const q=Math.floor(r()*27);if(c[q]>3)continue;c[q]++;if(M.win(c))continue;const d=M.drops(c);if(d.length>=3&&d[0].張>d[1].張&&d[0].張>=5)return{手:list(c),摸:q,打:d}}
 }throw kind}
const E=[];const seen=new Set();[['易',10],['中',8],['難',8],['沒',6],['打',12]].forEach(([k,n],a)=>{for(let i=1,s=0;i<=n;s++){const e=make(k,(a+1)*1000+s),key=e.手.join();if(seen.has(key))continue;if(k=='中'&&[...E].filter(x=>x.類=='中'&&x.聽.join()==e.聽.join()).length)continue;seen.add(key);E.push({名:k+i,類:k,...e});i++}});
fs.writeFileSync('題目和答案.json',JSON.stringify(E));for(const e of E)console.log(e.名,e.手.map(t=>M.N[t]).join(' '),'→',e.打?e.打.slice(0,3).map(d=>M.N[d.打]+':'+d.聽.map(t=>M.N[t])+'('+d.張+')').join(' / '):e.聽.map(t=>M.N[t]).join('、')||'沒聽');
