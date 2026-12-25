/* 這手牌，聽哪幾張？｜製作：EmilyDuet（YouTube）https://www.youtube.com/channel/UC3T-DiCgDp4_JdcTGE6ZIFQ ｜原版 https://emilyduet.github.io/ai-model-bench/mahjong/ ｜CC BY-NC 4.0，分享請標示 EmilyDuet，不可以商業使用 */
const $=i=>document.getElementById(i),N=MJ.N,AI={"易": [["Claude Opus 5.6", 100], ["Claude Sonnet 5.6", 100], ["Claude Fable 5.2", 100], ["Claude Haiku 5.5", 90]], "中": [["Claude Opus 5.6", 100], ["Claude Sonnet 5.6", 100], ["Claude Fable 5.2", 88], ["Claude Haiku 5.5", 0]], "難": [["Claude Opus 5.6", 100], ["Claude Sonnet 5.6", 100], ["Claude Fable 5.2", 100], ["Claude Haiku 5.5", 38]], "打": [["Claude Opus 5.6", 100], ["Claude Sonnet 5.6", 92], ["Claude Fable 5.2", 83], ["Claude Haiku 5.5", 50]]};
const R=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(r,a)=>a[Math.floor(r()*a.length)],list=c=>c.flatMap((n,i)=>Array(n).fill(i));
function full(r,suits,honor,seq){for(;;){const c=Array(34).fill(0);let ok=1;const add=(...t)=>t.forEach(x=>{if(++c[x]>4)ok=0});
  for(let i=0;i<5;i++){if(honor&&r()<.18){const z=27+Math.floor(r()*7);add(z,z,z)}else{const s=pick(r,suits)*9;if(r()<seq){const a=Math.floor(r()*7);add(s+a,s+a+1,s+a+2)}else{const a=Math.floor(r()*9);add(s+a,s+a,s+a)}}}
  const p=honor&&r()<.3?27+Math.floor(r()*7):pick(r,suits)*9+Math.floor(r()*9);add(p,p);if(ok)return c}}
function deal(k,seed){const r=R(seed*7919+101);for(let i=0;i<60000;i++){
  if(k=='打'){const c=full(r,[0,1,2],1,.62);c[pick(r,list(c))]--;const q=Math.floor(r()*27);if(c[q]>3)continue;c[q]++;if(MJ.win(c))continue;const d=MJ.drops(c);if(d.length>=2&&d[0].張>d[1].張){const h=list(c);h.splice(h.indexOf(q),1);return{h:[...h,q],d}}continue}
  const c=k=='難'?full(r,[Math.floor(r()*3)],0,.55):full(r,[0,1,2],1,.62);c[pick(r,list(c))]--;
  if(k=='中'&&seed%6==0){c[pick(r,list(c))]--;const q=Math.floor(r()*34);if(c[q]>3)continue;c[q]++;if(MJ.waits(c).length)continue;return{h:list(c),w:[]}}
  const w=MJ.waits(c);if(k=='易'?w.length==1||w.length==2:k=='中'?w.length==3:w.length>=4)return{h:list(c),w}}}
const tl=(t,cls='',tag='span')=>`<${tag} class="t ${cls}" ${tag=='button'?`type="button" data-t="${t}" aria-label="${N[t]}"`:`role="img" aria-label="${N[t]}"`} style="background-position:${t%9*12.5}% ${Math.floor(t/9)*100/3}%"></${tag}>`;
const nm=w=>w.map(t=>N[t]).join('、');
const how=(h,w)=>w.map(t=>{const c=MJ.cnt(h);c[t]++;const s=MJ.split(c);let done=0;const G=s.map(g=>`<span class="gp">${g.map(x=>{const y=!done&&x==t?(done=1,'win'):'';return tl(x,y)}).join('')}</span>`).join('');return`<div class="row"><b>摸到${N[t]}</b>${G}</div>`}).join('');
let Q,S,sel,over,t0,good=0,all=0,lv='易';
function start(k,seed){lv=k;$('lv').value=k;S=seed;Q=deal(k,seed);sel=new Set;over=0;t0=Date.now();const hit=k=='打';
  $('hand').innerHTML=Q.h.map((t,i)=>tl(t,hit&&i==16?'last':'',hit?'button':'span')).join('');$('pal').hidden=hit;$('pal').style.display=hit?'none':'';$('no').style.display=$('ok').style.display=hit?'none':'';
  $('pal').innerHTML=N.map((_,t)=>tl(t,'','button')).join('');$('msg').textContent=hit?'打掉哪一張，聽的張數最多？直接點桌上的牌。最右邊是剛摸到的。':'點出你覺得會胡的牌，再按「對答案」。';$('why').innerHTML='';$('ai').textContent='';$('ok').disabled=$('no').disabled=$('show').disabled=false;st()}
const st=()=>$('st').textContent=all?`答對 ${good}／${all} 題`:'';
const ai=()=>{const a=AI[lv];$('ai').textContent=a&&a.length?'同樣難度，AI 的成績：'+a.map(x=>`${x[0].replace(/Claude |GPT-/g,m=>m=='Claude '?'':m)} ${x[1]}% 答對`).join('、')+'。':''};
function end(ans,look){if(over)return;over=1;const s=Math.round((Date.now()-t0)/1000);$('ok').disabled=$('no').disabled=$('show').disabled=true;
  if(lv=='打'){const b=Q.d[0],m=Q.d.find(d=>d.打==ans);if(!look){all++;if(ans==b.打)good++}
    $('msg').textContent=(look?'':ans==b.打?`答對了，花了 ${s} 秒。`:m?`打${N[ans]}也能聽牌，可是只聽 ${m.張} 張。`:`打${N[ans]}，就不能聽牌了。`)+`最好的是打${N[b.打]}，聽${nm(b.聽)}，一共 ${b.張} 張。`;
    const h=Q.h.slice();h.splice(h.indexOf(b.打),1);$('why').innerHTML=how(h,b.聽)}
  else{const W=new Set(Q.w),ok=!look&&ans.size==W.size&&[...ans].every(t=>W.has(t));if(!look){all++;if(ok)good++}
    document.querySelectorAll('#pal .t').forEach((e,t)=>{e.classList.remove('on');if(W.has(t))e.classList.add(!look&&!ans.has(t)?'miss':'y');else if(!look&&ans.has(t))e.classList.add('n')});
    $('msg').textContent=(look?'':ok?`答對了，花了 ${s} 秒。`:'差一點。')+(Q.w.length?`聽 ${Q.w.length} 種：${nm(Q.w)}，還剩 ${MJ.left(MJ.cnt(Q.h),Q.w)} 張。`:'這一手還沒聽牌。');$('why').innerHTML=how(Q.h,Q.w)}
  st();ai()}
$('pal').onclick=e=>{const b=e.target.closest('.t');if(!b||over)return;const t=+b.dataset.t;sel.has(t)?sel.delete(t):sel.add(t);b.classList.toggle('on')};
$('hand').onclick=e=>{const b=e.target.closest('button.t');if(b&&!over)end(+b.dataset.t)};
$('ok').onclick=()=>sel.size?end(sel):$('msg').textContent='先點一張以上的牌，或是按「還沒聽牌」。';$('no').onclick=()=>end(new Set);$('show').onclick=()=>end(null,1);
$('new').onclick=()=>start($('lv').value,1+Math.floor(Math.random()*99999));$('lv').onchange=()=>$('new').click();
$('share').onclick=async()=>{const u=location.href.split('#')[0]+'#'+encodeURIComponent(lv)+'-'+S;try{if(navigator.share&&matchMedia('(pointer:coarse)').matches)await navigator.share({title:'這手牌，聽哪幾張？',url:u});else{await navigator.clipboard.writeText(u);$('msg').textContent='連結複製好了，朋友打開就是同一手牌。'}}catch(e){}};
// 自己的牌
let H=[];const L2=$('p2');L2.innerHTML=N.map((_,t)=>tl(t,'','button')).join('');
function own(){H.sort((a,b)=>a-b);$('h2').innerHTML=H.map(t=>tl(t,'','button')).join('');const c=MJ.cnt(H),n=H.length;L2.querySelectorAll('.t').forEach((e,t)=>e.disabled=c[t]>3||n>16);let m='',w='';
  if(!n)m='點下面的牌，放到桌上。';else if(n%3==1){const x=MJ.waits(c);m=x.length?`${n} 張，聽 ${x.length} 種：${nm(x)}，還剩 ${MJ.left(c,x)} 張。`:`${n} 張，還沒聽牌。`;w=how(H,x)}
  else if(n%3==2){if(MJ.win(c)){m='這樣已經胡了。';w=how2(c)}else{const d=MJ.drops(c);m=d.length?`打${N[d[0].打]}最好，聽${nm(d[0].聽)}，還剩 ${d[0].張} 張。`:`${n} 張，打哪一張都還不能聽牌。`;w=d.map(x=>`<div class="row"><b>打${N[x.打]}</b><span>聽${nm(x.聽)}，還剩 ${x.張} 張</span></div>`).join('')}}
  else m=`${n} 張，再點 1 張就可以算。`;$('ms2').textContent=m;$('w2').innerHTML=w}
const how2=c=>`<div class="row">${MJ.split(c).map(g=>`<span class="gp">${g.map(x=>tl(x)).join('')}</span>`).join('')}</div>`;
L2.onclick=e=>{const b=e.target.closest('.t');if(b&&!b.disabled){H.push(+b.dataset.t);own()}};$('h2').onclick=e=>{const b=e.target.closest('.t');if(b){H.splice(H.indexOf(+b.dataset.t),1);own()}};
$('clr').onclick=()=>{H=[];own()};$('demo').onclick=()=>{H=[2, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8];own()};own();
$('cp').onclick=async()=>{try{await navigator.clipboard.writeText($('ptx').textContent);$('cok').textContent='複製好了'}catch(e){const r=document.createRange();r.selectNodeContents($('ptx'));getSelection().removeAllRanges();getSelection().addRange(r);$('cok').textContent='幫你選起來了，按複製'}};
const hs=()=>{const m=decodeURIComponent(location.hash).match(/^#([易中難打])-(\d+)$/);m?start(m[1],+m[2]):start('易',1+Math.floor(Math.random()*99999))};addEventListener('hashchange',hs);hs();
