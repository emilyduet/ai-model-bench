// 年終實拿試算核心（EmilyDuet，CC BY-NC 4.0）。全部用整數算，避免小數誤差。
// 出處：財政部 116 年度薪資所得扣繳稅額表（起扣 90,501 元）、健保署補充保險費實務手冊 115.01 版第 15～20 頁
const DEF={start:90501,rate:211}; // rate 是萬分之幾：211＝2.11%
function bonus(now,ins,before=0,o=DEF){
  const tax=now>=o.start?Math.floor((now*5+50)/100):0,over=Math.max(0,before+now-ins*4),base=Math.min(over,now,10000000),fee=Math.floor((base*o.rate+5000)/10000);
  return {tax,fee,net:now-tax-fee,base,over,four:ins*4,sum:before+now};
}
// 和公司的明細對一下：回傳為什麼可能不一樣
function why(now,ins,before,cTax,cFee,o=DEF){
  const g=bonus(now,ins,before,o),out=[],near=(a,b)=>Math.abs(a-b)<=1,all=Math.floor((now*o.rate+5000)/10000);
  if(near(cTax,g.tax))out.push(['ok','所得稅一樣。']);
  else if(!g.tax&&near(cTax,now*5/100))out.push(['ask',`年終不到 ${o.start.toLocaleString()} 元，可以不用先扣，公司先扣了 5%。報稅時會算回來。`]);
  else if(g.tax&&near(cTax,(now-o.start)*5/100))out.push(['bad','公司只拿超過門檻的部分算 5%。規定是整筆一起算。']);
  else if(g.tax&&!cTax)out.push(['bad',`年終到了 ${o.start.toLocaleString()} 元，公司卻沒有先扣 5%。`]);
  else out.push(['ask',`所得稅差 ${Math.abs(cTax-g.tax).toLocaleString()} 元，問人資是怎麼算的。`]);
  if(near(cFee,g.fee))out.push(['ok','補充保費一樣。']);
  else if(near(cFee,all))out.push(['bad',`公司拿整筆年終去乘 ${o.rate/100}%，沒有先減掉投保金額的 4 倍。多扣了 ${(cFee-g.fee).toLocaleString()} 元。`]);
  else out.push(['ask',`補充保費差 ${Math.abs(cFee-g.fee).toLocaleString()} 元。先確認投保金額，還有今年領過多少獎金，再問人資。`]);
  return out;
}
if(typeof module!=='undefined')module.exports={bonus,why,DEF};
