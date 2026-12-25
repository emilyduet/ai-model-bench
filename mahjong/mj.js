/* 這手牌，聽哪幾張？｜製作：EmilyDuet（YouTube）https://www.youtube.com/channel/UC3T-DiCgDp4_JdcTGE6ZIFQ ｜原版 https://emilyduet.github.io/ai-model-bench/mahjong/ ｜CC BY-NC 4.0，分享請標示 EmilyDuet，不可以商業使用 */
// 台灣 16 張麻將：聽哪幾張、打哪一張最好。EmilyDuet，CC BY-NC 4.0
// 牌用 0～33 表示：0～8 萬、9～17 筒、18～26 條、27～33 東南西北中發白。只算一般牌型：5 組（順子或刻子）加 1 對。
const MJ=(()=>{
const D='一二三四五六七八九',N=[...[...'萬筒條'].flatMap(s=>[...D].map(d=>d+s)),'東風','南風','西風','北風','紅中','發財','白板'];
const cnt=h=>{const c=Array(34).fill(0);for(const t of h)c[t]++;return c};
function melds(c,i){while(i<34&&!c[i])i++;if(i>33)return true;
  if(c[i]>2){c[i]-=3;const r=melds(c,i);c[i]+=3;if(r)return true}
  if(i<27&&i%9<7&&c[i+1]&&c[i+2]){c[i]--;c[i+1]--;c[i+2]--;const r=melds(c,i);c[i]++;c[i+1]++;c[i+2]++;if(r)return true}
  return false}
function win(c){for(let p=0;p<34;p++)if(c[p]>1){c[p]-=2;const r=melds(c,0);c[p]+=2;if(r)return true}return false}
// 一種拆法：[[牌,牌,牌]…,[對,對]]
function split(c){const go=i=>{while(i<34&&!c[i])i++;if(i>33)return[];
    if(c[i]>2){c[i]-=3;const r=go(i);c[i]+=3;if(r)return[[i,i,i],...r]}
    if(i<27&&i%9<7&&c[i+1]&&c[i+2]){c[i]--;c[i+1]--;c[i+2]--;const r=go(i);c[i]++;c[i+1]++;c[i+2]++;if(r)return[[i,i+1,i+2],...r]}
    return null};
  for(let p=0;p<34;p++)if(c[p]>1){c[p]-=2;const r=go(0);c[p]+=2;if(r)return[...r,[p,p]]}return null}
const waits=c=>{const w=[];for(let t=0;t<34;t++)if(c[t]<4){c[t]++;if(win(c))w.push(t);c[t]--}return w};
const left=(c,w)=>w.reduce((a,t)=>a+4-c[t],0);          // 還剩幾張（只看自己手上的）
function drops(c){const o=[];for(let t=0;t<34;t++)if(c[t]){c[t]--;const w=waits(c);if(w.length)o.push({打:t,聽:w,張:left(c,w)});c[t]++}return o.sort((a,b)=>b.張-a.張||b.聽.length-a.聽.length)}
return{N,cnt,win,waits,left,drops,split}})();
if(typeof module!='undefined')module.exports=MJ;
