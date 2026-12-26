/* 五線譜：把音符畫成 SVG，也負責唱名、簡譜、發聲用的頻率。EmilyDuet，CC BY-NC 4.0
   一個音＝{s:第幾級（0＝中央 Do，1＝Re……7＝高音 Do）, d:拍數}。STAFF.parse('c d e f g- c+ ') 小寫字母＝中央那一組，後面加 + 高八度，加 2 是二拍，加 . 是附點，加 _ 是半拍 */
const STAFF=(()=>{
const SO=['Do','Re','Mi','Fa','So','La','Si'],L='cdefgab',SEMI=[0,2,4,5,7,9,11];
const parse=t=>t.trim().split(/\s+/).map(x=>{if(x=='|')return{bar:1};if(x.includes('/')){const a=x.split('/').map(y=>parse(y)[0]);return{...a[0],c:a.slice(1).map(y=>y.s)}}const s=L.indexOf(x[0])+(x.includes('+')?7:0)-(x.split(',').length-1)*7;return{s,a:x.includes('#')?'#':x.includes('!')?'b':'',d:x.includes('4')?4:x.includes('2')?2:x.includes('.')?1.5:x.includes('_')?.5:1}});
const name=n=>SO[(n.s%7+7)%7],num=n=>'1234567'[(n.s%7+7)%7]+(n.s>6?'\u0307':n.s<0?'\u0323':''),midi=n=>60+12*Math.floor(n.s/7)+SEMI[(n.s%7+7)%7],freq=n=>440*2**((midi(n)-69)/12);
/* g＝兩條線的距離。回傳 {svg,w,h,pos:[每個音的 x,y]} */
function draw(N,o={}){const g=o.g||22,ink=o.ink||'#111',top=o.top||g*4,x0=o.x0||g*1,B=o.clef=='F'?12:0,Y=s=>top+g*4-(s+B-2)*g/2,n=N.length;let x=x0+g*(o.sig===0?4.4:6.6),out='',pos=[];const dx=o.dx||g*3.1;
 const w0=o.w,cnt=N.reduce((a,b)=>a+(b.bar?.55:1),0),W=w0||x+cnt*dx+g*1.2,step=w0?(W-x-g*1.6)/cnt:dx;
 for(let i=0;i<5;i++)out+=`<line x1="${x0}" x2="${W-g*.6}" y1="${top+i*g}" y2="${top+i*g}" stroke="${ink}" stroke-width="${g*.09}"/>`;
 out+=B?`<text x="${x0+g*.35}" y="${top+g*(o.fy||3.02)}" font-family="Segoe UI Symbol" font-size="${g*(o.fs||4.0)}" fill="${ink}">\u{1D122}</text>`:`<text x="${x0+g*.35}" y="${top+g*3.02}" font-family="Segoe UI Symbol" font-size="${g*4.55}" fill="${ink}">\u{1D11E}</text>`;
 if(o.sig!==0)for(const[i,t]of[[0,'4'],[1,'4']])out+=`<text x="${x0+g*4.6}" y="${top+g*(1.93+i*2)}" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="900" font-size="${g*2.6}" style="font-variant-numeric:lining-nums" fill="${ink}">${t}</text>`;
 N.forEach((a,k)=>{if(a.bar){const bx=x+step*.12;out+=`<line x1="${bx}" x2="${bx}" y1="${top}" y2="${top+g*4}" stroke="${ink}" stroke-width="${g*.1}"/>`;x+=step*.55;return}
  const cx=x+step*.4,cy=Y(a.s),c=(o.color&&o.color(pos.length,a))||ink,all=[a.s,...(a.c||[])],hi=Math.max(...all),up=a.s+hi+2*B<12,hollow=a.d>=2,rx=g*.63,ry=g*.45;
  const lk=o.led?o.led(pos.length):ink;for(let s=0-B;s>=a.s;s-=2)out+=`<line x1="${cx-g}" x2="${cx+g}" y1="${Y(s)}" y2="${Y(s)}" stroke="${lk}" stroke-width="${g*.09}"/>`;for(let s=12-B;s<=hi;s+=2)out+=`<line x1="${cx-g}" x2="${cx+g}" y1="${Y(s)}" y2="${Y(s)}" stroke="${lk}" stroke-width="${g*.09}"/>`;
  if(a.a)out+=`<text x="${cx-g*1.35}" y="${cy+g*(a.a=='#'?.72:.5)}" text-anchor="middle" font-family="Segoe UI Symbol" font-size="${g*2.1}" fill="${c}">${a.a=='#'?'\u266F':'\u266D'}</text>`;
  for(const q of all)out+=`<ellipse cx="${cx}" cy="${Y(q)}" rx="${hollow?rx*.93:rx}" ry="${hollow?ry*.86:ry}" transform="rotate(-20 ${cx} ${Y(q)})" fill="${hollow?'none':c}" stroke="${c}" stroke-width="${hollow?g*.17:0}"/>`;
  if(a.d<4){const sx=up?cx+rx*.93:cx-rx*.93,y1=Y(up?a.s:hi)+(up?-g*.12:g*.12),y2=Y(up?hi:a.s)+(up?-3.4:3.4)*g;out+=`<line x1="${sx}" x2="${sx}" y1="${y1}" y2="${y2}" stroke="${c}" stroke-width="${g*.13}"/>`;if(a.d==.5)out+=up?`<path d="M${sx} ${y2}c${g*.1} ${g*.9} ${g*1.15} ${g*.95} ${g*.6} ${g*2.2}c${g*.2} ${-g*.9} ${-g*.3} ${-g*1.2} ${-g*.6} ${-g*1.3}z" fill="${c}"/>`:`<path d="M${sx} ${y2}c${g*.1} ${-g*.9} ${g*1.15} ${-g*.95} ${g*.6} ${-g*2.2}c${g*.2} ${g*.9} ${-g*.3} ${g*1.2} ${-g*.6} ${g*1.3}z" fill="${c}"/>`}
  if(a.d==1.5)out+=`<circle cx="${cx+g*1.15}" cy="${cy-(a.s%2?0:g*.28)}" r="${g*.17}" fill="${c}"/>`;
  if(o.under)out+=`<text x="${cx}" y="${top+g*(o.uy||7.2)}" text-anchor="middle" font-family="'Microsoft JhengHei',sans-serif" font-weight="900" font-size="${g*1.15}" fill="${c}">${o.under(a,pos.length)}</text>`;
  pos.push([cx,cy]);x+=step});
 out+=`<line x1="${W-g*.6}" x2="${W-g*.6}" y1="${top}" y2="${top+g*4}" stroke="${ink}" stroke-width="${g*.3}"/>`;
 const H=o.h||top+g*(o.under?8:7);return{svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out}</svg>`,w:W,h:H,pos}}
return{parse,draw,name,num,midi,freq,SO}})();if(typeof module!='undefined')module.exports=STAFF;
