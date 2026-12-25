/* 2027 年 1～4 月，16 個景點哪天有開。資料：各館官網，2026-12-25 查。EmilyDuet，CC BY-NC 4.0 */
(function(g){
const D=s=>new Date(s+'T00:00:00'),W=s=>D(s).getDay(),wk='日一二三四五六',md=s=>+s.slice(5,7)+'/'+ +s.slice(8);
const HOL=['2027-01-01','2027-02-04','2027-02-05','2027-02-06','2027-02-07','2027-02-08','2027-02-09','2027-02-10','2027-02-28','2027-03-01','2027-04-04','2027-04-05','2027-04-06','2027-04-30'];
const hol=s=>HOL.includes(s),off=s=>hol(s)||W(s)==0||W(s)==6,NY=s=>s>='2027-02-04'&&s<='2027-02-10';
const X=(s,w)=>({s:'休',w,by:'日期'}),O=(w,by='規則')=>({s:'開',w,by}),Q=w=>({s:'問',w,by:'規則'});
const ntpc=s=>['2027-01-04','2027-02-01','2027-02-05','2027-02-06','2027-03-02','2027-04-07'].includes(s)?X(s,s=='2027-02-05'?'除夕':s=='2027-02-06'?'初一':s=='2027-03-02'?'每月第一個星期一休，3/1 補假有開，改休隔天':s=='2027-04-07'?'清明連假有開，改休隔天':'每月第一個星期一'):O('官網公布的休館日沒有這天','日期');
const mon=(s,holOpen=1)=>W(s)==1&&!(holOpen&&hol(s));
const V=[
{id:'chimei',n:'奇美博物館',a:/奇美/,p:'臺南',h:()=>['09:30','17:30'],u:'https://www.chimeimuseum.org/visit/calendar',r:'每週三、除夕',f:s=>s=='2027-02-04'?X(s,'小年夜，官網年表寫休館'):s=='2027-02-05'?X(s,'除夕'):s=='2027-02-10'?O('雖然是星期三，春節照開','日期'):W(s)==3?X(s,'每週三休館'):O('官網年表寫開館','日期')},
{id:'nmtl',n:'國立臺灣文學館',a:/文學館/,p:'臺南',h:()=>['09:00','18:00'],u:'https://www.nmtl.gov.tw/News_Content.aspx?n=3891&s=266228',r:'每週一、除夕、初一、連假隔天',f:s=>({'2027-02-05':X(s,'除夕'),'2027-02-06':X(s,'初一'),'2027-02-11':X(s,'春節連假結束，隔天休館'),'2027-03-02':X(s,'228 連假結束，隔天休館'),'2027-04-07':X(s,'清明連假結束，隔天休館')})[s]||(mon(s)?X(s,'每週一休館'):O(hol(s)?'連假照開':'',hol(s)?'日期':'規則'))},
{id:'nmth',n:'國立臺灣歷史博物館',a:/臺灣歷史博物館|台灣歷史博物館|臺史博|台史博/,p:'臺南',h:()=>['09:00','17:00'],u:'https://www.nmth.gov.tw/cp.aspx?n=4088',r:'每週一、除夕、初一、連假隔天',f:s=>s=='2027-02-05'?X(s,'除夕'):s=='2027-02-06'?X(s,'初一'):['2027-02-11','2027-03-02','2027-04-07'].includes(s)?{s:'休',w:'規定是連假結束後休一天',by:'規則'}:mon(s)?X(s,'每週一休館'):O('')},
{id:'tnam',n:'臺南市美術館',a:/[臺台]南市?美術館|南美館/,p:'臺南',h:s=>['10:00',W(s)==6?'21:00':'18:00'],u:'https://www.tnam.museum/visit/hours_tickets',r:'每週一、除夕',f:s=>s=='2027-02-05'?X(s,'除夕'):mon(s)?X(s,'每週一休館'):O(hol(s)?'國定假日照開':'')},
{id:'nstm',n:'國立科學工藝博物館',a:/科學工藝|科工館/,p:'高雄',h:s=>['09:00',NY(s)?'18:00':'17:00'],u:'https://www.nstm.gov.tw/Reference/VisitorInformation/Price.htm',r:'每週一、除夕、初一',f:s=>s=='2027-02-05'?X(s,'除夕'):s=='2027-02-06'?X(s,'初一'):NY(s)?O('春節開到 18:00','日期'):mon(s)?X(s,'每週一休館'):O(hol(s)?'補假日照開':'')},
{id:'nmmba',n:'屏東海生館',a:/海生館|海洋生物博物館/,p:'屏東',h:s=>['09:00',s>='2027-02-06'&&s<='2027-02-10'?'18:00':'17:00'],u:'https://www.nmmba.gov.tw/cp.aspx?n=A6476B49BA86BBD5',r:'每週二（寒暑假、國定假日照開）',f:s=>s=='2027-02-05'?O('除夕也有開，到 17:00','日期'):s>='2027-02-06'&&s<='2027-02-10'?O('春節開到 18:00','日期'):s=='2027-04-06'?O('雖然是星期二，國定假日照開','日期'):W(s)==2?(s>='2027-01-19'&&s<='2027-02-16'?Q('寒假的星期二有開，哪天算寒假要問館方'):X(s,'每週二休館')):O('')},
{id:'nmns',n:'國立自然科學博物館',a:/自然科學博物館|科博館/,p:'臺中',h:()=>['09:00','17:00'],u:'https://www.nmns.edu.tw/ch/visit/hours/',r:'每週一、除夕、初一',f:s=>s=='2027-02-05'?X(s,'除夕'):s=='2027-02-06'?X(s,'初一'):['2027-02-08','2027-03-01','2027-04-05'].includes(s)?O('雖然是星期一，官網寫這天照開','日期'):W(s)==1?X(s,'每週一休館'):O('')},
{id:'ntmofa',n:'國立臺灣美術館',a:/國立[臺台]灣美術館|國美館/,p:'臺中',h:s=>['09:00',off(s)&&(W(s)==0||W(s)==6)?'18:00':'17:00'],u:'https://www.ntmofa.gov.tw/News_Content.aspx?n=1383&s=266146',r:'每週一、除夕、初一',f:s=>s=='2027-02-05'?X(s,'除夕'):s=='2027-02-06'?X(s,'初一'):s=='2027-03-01'?X(s,'228 補假，但剛好星期一，休館'):['2027-01-01','2027-02-04','2027-02-07','2027-02-08','2027-02-09','2027-02-10','2027-02-28','2027-04-04','2027-04-05'].includes(s)?O('官網寫這天開館','日期'):W(s)==1?X(s,'每週一休館'):O('')},
{id:'yingge',n:'鶯歌陶瓷博物館',a:/鶯歌陶瓷|陶瓷博物館/,p:'新北',h:s=>['09:30',off(s)?'18:00':'17:00'],u:'https://www.ceramics.ntpc.gov.tw/xmdoc/cont?xsmsid=0L196418676818644838&sid=0L196422589861814951',r:'每月第一個星期一、除夕、初一',f:ntpc},
{id:'gold',n:'黃金博物館',a:/黃金博物館/,p:'新北',h:s=>['09:30',off(s)?'18:00':'17:00'],u:'https://www.gep.ntpc.gov.tw/xmdoc/cont?xsmsid=0G246368552167800609',r:'每月第一個星期一、除夕、初一',f:ntpc},
{id:'sshm',n:'十三行博物館',a:/十三行/,p:'新北',h:s=>['09:30',off(s)?'18:00':'17:00'],u:'https://www.sshm.ntpc.gov.tw/xmdoc/cont?xsmsid=0G244537366769376687',r:'每月第一個星期一、除夕、初一',f:ntpc},
{id:'tamsui',n:'淡水紅毛城',a:/紅毛城/,p:'新北',h:s=>['09:30',off(s)?'18:00':'17:00'],u:'https://www.tshs.ntpc.gov.tw/xmdoc/cont?xsmsid=0G245643771715011728',r:'每月第一個星期一、除夕、初一',f:ntpc},
{id:'zoo',n:'臺北市立動物園',a:/[臺台]北市?立?動物園|木柵動物園/,p:'臺北',h:()=>['09:00','17:00'],u:'https://www.zoo.gov.taipei/cp.aspx?n=7D54CBE2525F75B8',r:'除夕（室內館另外輪流休）',f:s=>s=='2027-02-05'?X(s,'除夕'):s=='2027-02-11'?O('企鵝館、穿山甲館這天休','日期'):s=='2027-03-02'?O('大貓熊館這天休','日期'):O(W(s)==1&&!hol(s)?'有室內館輪休，先看官網':'')},
{id:'ncfta',n:'宜蘭傳藝園區',a:/傳藝|傳統藝術中心/,p:'宜蘭',h:()=>['09:00','18:00'],u:'https://www.px-sunmake.org.tw/time',r:'除夕',f:s=>s=='2027-02-05'?X(s,'除夕'):O(W(s)==1?'部分展館早上不開':'')},
{id:'lym',n:'蘭陽博物館',a:/蘭陽博物館|蘭博/,p:'宜蘭',h:()=>['09:00','17:00'],u:'https://www.lym.gov.tw/ch/audience-service/visit/lym/',r:'每週三、小年夜、除夕',f:s=>s=='2027-02-04'?X(s,'除夕前一天'):s=='2027-02-05'?X(s,'除夕'):s=='2027-02-10'?Q('星期三通常休，春節補假這天官網沒寫'):W(s)==3?X(s,'每週三休館'):O('')},
{id:'nmmst',n:'基隆海科館',a:/海科館|海洋科技博物館/,p:'基隆',h:()=>['09:00','17:00'],u:'https://www.nmmst.gov.tw/chhtml/content/215',r:'每週一、小年夜、除夕',f:s=>s=='2027-02-04'?X(s,'官網寫除夕前一天休'):s=='2027-02-05'?X(s,'除夕'):mon(s)?X(s,'每週一休館'):O(hol(s)?'連假照開':'')}
];
const MIN='2027-01-01',MAX='2027-04-30',ok=s=>s>=MIN&&s<=MAX;
const status=(id,s)=>{const v=V.find(x=>x.id==id);return ok(s)?{...v.f(s),h:v.h(s)}:null};
/* 往後找最近有開的一天 */
const nextOpen=(id,s)=>{const d=D(s);for(let i=0;i<12;i++){d.setDate(d.getDate()+1);const x=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;if(!ok(x))return null;if(status(id,x).s=='開')return x}return null};
/* 把 AI 排的行程貼進來，拆成一站一站 */
const mm=t=>{const a=t.split(':');return a[0]*60+ +a[1]},hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const GO=/開車|車程|前往|搭車|搭公車|搭火車|轉車|返回|回程|→|回到|步行|出發/;
function parse(t){const o=[];for(let l of t.split('\n')){
  l=l.replace(/：/g,':').replace(/[（]/g,'(').replace(/[）]/g,')').replace(/\*\*|`/g,'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1');
  const m=[...l.matchAll(/(上午|下午|晚上)?\s*(\d{1,2}):(\d{2})/g)].map(x=>{let h=+x[2];if(/下午|晚上/.test(x[1]||'')&&h<12)h+=12;return {t:h*60+ +x[3],i:x.index,e:x.index+x[0].length}});
  if(!m.length||m[0].i>14||m[0].t>=1440)continue;
  const two=m[1]&&m[1].i-m[0].e<=6?m[1]:null,rest=l.slice((two||m[0]).e).replace(/^[\s|｜:\-–—~～,，、.]+/,'').replace(/[|｜]\s*$/,'').replace(/\s*[|｜]\s*/g,'｜').trim();
  if(!rest)continue;o.push({a:m[0].t,b:two?two.t:null,n:rest.slice(0,60),go:0})}
  o.forEach(r=>{const v=V.find(x=>x.a.test(r.n)),k=v?r.n.search(v.a):0;r.mv=v?/搭|開車|騎車|前往|車程|返回|轉乘|步行/.test(r.n.slice(0,k)):GO.test(r.n.slice(0,12));if(r.b==null){r.auto=1;r.pt=/出發|離開|抵達|到達|回到|返抵|解散|結束/.test(r.n)}});return settle(o)}
/* 沒寫幾點離開的：出發、抵達算一個時間點；其他就當作待到非走不可 */
function settle(o){o.forEach((r,i)=>{if(r.auto){const n=o[i+1];r.b=r.pt||!n?r.a:Math.max(r.a,n.a-(+r.go||0))}});return o}
/* rows=[{a,b,n,go}]，go＝到下一站要幾分鐘 */
function check(rows,date){const E=[];const add=(i,k,s,lv=2)=>E.push({i,k,s,lv});
  rows.forEach((r,i)=>{const v=V.find(x=>x.a.test(r.n)),st=v&&date&&!r.mv?status(v.id,date):null,nx=rows[i+1];
    if(st){if(st.s=='休'){const d=nextOpen(v.id,date);add(i,'沒開',`${v.n}這天休館，${st.w}${d?`。${md(d)}（${wk[W(d)]}）有開`:''}`)}else if(st.s=='問')add(i,'先問',`${v.n}：${st.w}`,1);
      else{if(r.a<mm(st.h[0]))add(i,'還沒開門',`${v.n} ${st.h[0]} 才開`);if(r.b>mm(st.h[1]))add(i,'已經關門',`${v.n} ${st.h[1]} 就關了`)}}
    if(r.b<r.a)add(i,'時間寫反',`${hm(r.a)} 到，${hm(r.b)} 就離開`);
    if(nx){if(nx.a<r.b)add(i+1,'時間重疊',`上一站 ${hm(r.b)} 才結束，這一站 ${hm(nx.a)} 就開始`);else if(r.go&&r.b+ +r.go>nx.a)add(i+1,'趕不上',`${hm(r.b)} 離開，路上 ${r.go} 分鐘，最快 ${hm(r.b+ +r.go)} 到`)}});
  return E}
/* 趕不上就往後順，每一站停留的時間不變 */
function shift(rows){const R=rows.map(r=>({...r}));for(let i=1;i<R.length;i++){const p=R[i-1],e=p.b+ +(p.go||0);if(R[i].a<e){const d=e-R[i].a;R[i].a+=d;R[i].b+=d}}return R}
const K={V,status,nextOpen,settle,parse,check,shift,hm,mm,ok,MIN,MAX,wk,W,md,hol};if(typeof module!='undefined')module.exports=K;else g.Open=K;
})(this);
