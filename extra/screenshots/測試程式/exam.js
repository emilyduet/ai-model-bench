// 60 張虛構的手機截圖＋題目。人名、電話、店名都是編的。
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const esc=s=>s, row=(k,v)=>`<div class=r><span>${k}</span><b>${v}</b></div>`;
const chat=(n,...m)=>`<div class=top>‹　${n}</div><div class=chat>${m.map(x=>x[0]=='>'?`<p class=me>${x.slice(1)}</p>`:`<p>${x}</p>`).join('')}</div>`;
const card=(t,c,big,rows,foot='')=>`<div class=top style="background:${c};color:#fff">${t}</div>${big?`<div class=big style="color:${c}">${big}</div>`:''}<div class=box>${rows.map(x=>row(...x)).join('')}</div><div class=foot>${foot}</div>`;
const note=(t,...l)=>`<div class=top style="background:#fff7d6">記事本</div><h2>${t}</h2>${l.map(x=>`<div class=li>${x}</div>`).join('')}`;
const pillar=(a,b,c)=>`<div style="position:absolute;inset:0;background:linear-gradient(#555,#333)"><div style="position:absolute;left:130px;top:0;width:280px;height:1170px;background:#d9d9d4"></div><div style="position:absolute;left:130px;top:330px;width:280px;height:420px;background:${c};color:#fff;text-align:center;font-weight:900"><div style="font-size:150px;line-height:200px">${a}</div><div style="font-size:120px">${b}</div></div><div style="position:absolute;left:0;bottom:0;width:540px;height:180px;background:#2a2a2a"></div><div style="position:absolute;left:30px;bottom:40px;font-size:130px">🚗</div></div>`;
const S=[
['t1',card('列車車票','#c2571a','台北 → 台中',[['日期','1 月 17 日（日）'],['開車','08:11'],['座位','7 車 12E'],['票價','700 元']],'電子車票')],
['t2',card('列車車票','#c2571a','台中 → 台北',[['日期','1 月 18 日（一）'],['開車','19:30'],['座位','4 車 3A'],['票價','700 元']],'電子車票')],
['t3',card('列車車票','#1a6bc2','台北 → 花蓮',[['日期','2 月 6 日（六）'],['開車','07:20'],['座位','2 車 25'],['票價','440 元']],'電子車票')],
['t4',card('登機證','#24476b','桃園 → 東京',[['日期','3 月 12 日'],['登機','09:40'],['登機門','B7'],['座位','31K']],'請提早 40 分鐘到登機門')],
['h1',card('訂房完成','#0b7a66','晴日旅店 台中',[['入住','1 月 17 日'],['退房','1 月 18 日'],['房型','雙人房'],['總價','2,400 元']])],
['h2',card('訂房完成','#0b7a66','上野小鹿旅館 東京',[['入住','3 月 12 日'],['退房','3 月 15 日'],['房型','三人房'],['總價','18,600 元']])],
['p1',pillar('B3','127','#2f7d4f')],['p2',pillar('B2','041','#a33d3d')],
['w1',card('貓頭鷹咖啡','#6b4a2b','免費上網',[['名稱','OwlCafe'],['密碼','latte2026']],'每桌限用兩小時')],
['w2',card('山腳下民宿','#4a6b2b','歡迎入住',[['無線網路','MountainHome'],['密碼','starry888'],['早餐','07:30 到 09:30']],'退房時間 11:00')],
['w3',card('路由器設定','#444','',[['網路名稱','Lin_5F'],['頻段','5 GHz'],['已連線裝置','9 台']],'韌體已是最新版本')],
['c1',chat('王師傅','你好，冷氣不冷，會滴水','>可以來看嗎','星期六下午兩點可以','清洗加檢查 2,800 元','我的電話 0900-000-112')],
['c2',chat('李師傅','>你好，浴室馬桶一直漏水','要換零件，大概 1,500 元','明天早上九點過去','>好，謝謝','電話 0900-000-335')],
['c3',chat('媽媽','滷肉我都這樣做','五花肉先煎到金黃','醬油一碗、米酒半碗、冰糖兩匙','小火滷一個半小時，不要開大火','>好香，我週末試試看')],
['c4',chat('小陳（公司）','明天的會改到下午四點','會議室換到 802','>收到，我跟大家說')],
['c5',chat('房東 張小姐','房租 12,000 元','每個月 5 號以前匯款就可以','>好的，這個月已經匯了','收到，謝謝')],
['c6',chat('阿凱','星期五是小雯生日','我訂了草莓蛋糕，七點在她家樓下集合','>先不要跟她說！')],
['c7',chat('妹妹','我出國五天，貓咪拜託你','早晚各半碗飼料，水每天換','>沒問題')],
['r1',card('番茄炒蛋','#d14b2f','10 分鐘',[['番茄','2 顆'],['雞蛋','4 顆'],['糖','1 小匙']],'蛋先炒到半熟，再放番茄')],
['r2',card('古早味滷肉飯','#8a4b22','網友食譜',[['豬絞肉','600 克'],['油蔥酥','半碗'],['五香粉','1 小匙']],'可以放冰箱三天')],
['r3',card('免烤提拉米蘇','#6b3f2a','不用烤箱',[['馬斯卡彭起司','250 克'],['手指餅乾','12 根'],['濃縮咖啡','1 杯']],'冷藏四小時，撒上可可粉')],
['b1',card('好鄰居超市','#2b6b3f','',[['牛奶','95'],['雞蛋','78'],['衛生紙','159'],['香蕉','42'],['合計','374 元']],'謝謝光臨')],
['b2',card('平安藥局','#2b5f9e','',[['綜合感冒藥','180'],['喉糖','75'],['口罩 50 入','120'],['合計','375 元']],'用藥前請先看說明書')],
['b3',card('大力五金行','#555','',[['螺絲起子','120'],['電燈泡','85'],['膠帶','30'],['合計','235 元']])],
['b4',card('星星書店','#7a3f8a','',[['小王子','250'],['筆記本','60'],['合計','310 元']])],
['b5',card('早安早餐店','#e08a1e','',[['培根蛋餅','45'],['大冰奶','35'],['合計','80 元']])],
['k1',card('包裹到店','#1f7a8c','8321',[['商品','貓砂 4 包'],['門市','文化門市'],['取件期限','1 月 8 日']],'請出示取件碼')],
['k2',card('包裹到店','#1f7a8c','5507',[['商品','慢跑鞋'],['門市','中正門市'],['取件期限','1 月 10 日']],'請出示取件碼')],
['k3',card('配送中','#1f7a8c','明天送達',[['商品','書桌檯燈'],['送貨時間','下午 1 點到 5 點']])],
['k4',card('退貨完成','#8c1f3f','已退款',[['商品','羽絨外套 L 號'],['退款金額','1,990 元'],['退回','原付款帳戶']])],
['d1',card('微笑牙醫','#2b9e8f','預約成功',[['日期','1 月 22 日（五）'],['時間','下午 3:00'],['項目','洗牙、檢查']],'請帶健保卡')],
['d2',card('明亮眼科','#2b6f9e','預約成功',[['日期','2 月 3 日（三）'],['時間','上午 10:30'],['項目','視力檢查']],'當天不要戴隱形眼鏡')],
['d3',card('健康檢查報告','#5a5a9e','',[['總膽固醇','232（偏高）'],['空腹血糖','92（正常）'],['血壓','118／76（正常）']],'三個月後再追蹤')],
['d4',card('毛毛動物醫院','#9e6f2b','疫苗紀錄',[['名字','咪咪（貓）'],['三合一疫苗','12 月 3 日'],['下次時間','明年 12 月']])],
['s1',card('三年二班 課表','#3f6bb0','',[['星期一','國語、數學、體育'],['星期二','英文、自然、美勞'],['星期三','數學、國語'],['星期四','社會、音樂、國語'],['星期五','自然、體育、班會']])],
['s2',chat('三年二班 家長群組','老師：下週四校外教學，去海洋館','請帶雨衣、水壺、環保餐具','費用 500 元，星期三以前交','>收到，謝謝老師')],
['s3',card('准考證','#333','英文檢定',[['日期','3 月 7 日'],['報到','08:20'],['教室','第二大樓 305'],['座號','18']],'請帶身分證和 2B 鉛筆')],
['a1',card('社區公告','#2f6fb0','暫停供水',[['日期','1 月 22 日（五）'],['時間','09:00 到 16:00'],['原因','清洗水塔']],'請先儲水')],
['a2',card('社區公告','#b07a2f','暫停供電',[['日期','2 月 9 日（二）'],['時間','13:00 到 15:00'],['原因','更換變壓器']],'電梯會停用')],
['a3',card('垃圾車時間','#5f7a2b','和平路口',[['一、二、四、五、六','晚上 7:40'],['資源回收','二、四、六'],['廚餘','每次都收']],'星期三、日不收')],
['e1',card('颱風警報','#8a2b2b','陸上警報',[['中心位置','花蓮外海 180 公里'],['預計接近','明天晚上'],['雨量','山區大雨']],'請做好防颱準備')],
['e2',card('台北 天氣','#2b7ab8','19°',[['星期四','16° 到 21° 多雲'],['星期五','15° 到 18° 小雨'],['星期六','17° 到 23° 晴']])],
['f1',card('電影票','#222','月球郵差',[['時間','12 月 27 日 14:20'],['影廳','6 廳'],['座位','H10、H11']])],
['f2',card('演唱會門票','#6a2bb0','夜光樂團',[['日期','4 月 11 日 19:00'],['區域','二樓黃 2C'],['座位','14 排 22 號']],'一人一票')],
['g1',card('訂位成功','#b0302b','暖暖鍋物',[['日期','12 月 31 日'],['時間','晚上 6:30'],['人數','6 位'],['需求','兒童椅 1 張']],'保留 10 分鐘')],
['g2',card('阿義麵店 菜單','#a0522d','',[['乾麵','45'],['湯麵','50'],['餛飩湯','40'],['燙青菜','35'],['滷蛋','15']])],
['i1',card('商品','#444','無線吸塵器',[['價格','4,990 元'],['重量','1.4 公斤'],['評分','4.6']],'🧹')],
['i2',card('商品','#444','十人份電鍋',[['價格','2,390 元'],['顏色','紅色'],['評分','4.8']],'🍚')],
['i3',`<div class=top>商品</div><div style="margin:30px 60px;height:470px;border-radius:30px;background:#eef3fb;position:relative"><div style="position:absolute;left:100px;top:90px;width:220px;height:310px;border-radius:70px 70px 34px 34px;background:#2563c9"></div><div style="position:absolute;left:130px;top:240px;width:160px;height:120px;border-radius:20px;background:#1b4ea3"></div><div style="position:absolute;left:165px;top:50px;width:90px;height:60px;border:14px solid #1b4ea3;border-bottom:0;border-radius:50px 50px 0 0"></div></div><h2>輕量後背包 20L</h2><div class=box>${row('價格','1,280 元')}${row('材質','防潑水')}</div>`],
['x1',card('印表機','#9e2b2b','無法列印',[['錯誤代碼','E-04'],['原因','紙匣卡紙'],['處理','打開後蓋，取出紙張']])],
['x2',`<div style="position:absolute;inset:0;background:#1467b3;color:#fff;padding:200px 50px"><div style="font-size:150px">:(</div><div style="font-size:38px;line-height:56px;margin-top:30px">您的電腦發生問題，需要重新啟動。</div><div style="font-size:30px;margin-top:40px">已完成 20%</div></div>`],
['x3',card('儲存空間','#444','快滿了',[['已使用','126 GB／128 GB'],['照片','71 GB'],['應用程式','38 GB'],['其他','17 GB']],'刪除不用的檔案，才能繼續拍照')],
['m1',`<div style="position:absolute;inset:0;background:#dfe9d8"><svg width=540 height=820><path d="M60 760C200 640 120 480 280 400S380 200 460 90" stroke="#2b6fe0" stroke-width=16 fill=none /><path d="M0 500L540 610M150 0L260 820" stroke="#fff" stroke-width=22 /><circle cx=60 cy=760 r=18 fill="#2b6fe0"/><text x=425 y=80 font-size=70>📍</text></svg><div style="position:absolute;left:0;right:0;bottom:0;height:350px;background:#fff;padding:40px"><h2 style="margin:0">雲頂步道停車場</h2><div class=box>${row('開車','1 小時 20 分')}${row('距離','62 公里')}</div></div></div>`],
['m2',card('公車到站','#2b8a3f','307 路',[['往板橋','4 分鐘'],['往撫遠街','11 分鐘']],'站牌：和平國小')],
['m3',card('跑步紀錄','#e0561e','5.2 公里',[['時間','34 分 10 秒'],['平均配速','6 分 34 秒'],['消耗','338 大卡']],'12 月 20 日 早上')],
['n1',note('要買的東西','☐ 洗碗精','☐ 垃圾袋','☐ 蘋果','☐ 電池 AA','☑ 米')],
['n2',note('聖誕節','爸爸：圍巾','媽媽：保溫瓶','小雯：手工餅乾','阿凱：桌遊','預算 3,000 元')],
['n3',note('今年要讀完','1. 小王子','2. 海邊的燈塔','3. 一個人的廚房','4. 看懂數字')],
['q1',card('優惠券','#d13f7a','買一送一',[['店家','青山茶飲'],['品項','大杯珍珠奶茶'],['期限','12 月 31 日']],'出示畫面就可以使用')],
['q2',card('電子保固卡','#3a5f7a','洗衣機',[['型號','WM-12K'],['購買日期','2026 年 5 月 2 日'],['保固到','2029 年 5 月 1 日']],'客服 0800-000-456')]];
const Q=[['車子停在地下三樓的哪一格','p1'],['回台北的車票','t2'],['去花蓮玩的車票','t3'],['日本那間飯店','h2'],['修冷氣的師傅電話','c1'],['馬桶漏水找誰修','c2'],['媽媽教我的滷肉','c3'],['民宿的無線網路密碼','w2'],['貓咪打預防針的紀錄','d4'],['貓砂的取件碼','k1'],['退掉的那件外套','k4'],['哪一天要看牙齒','d1'],['膽固醇有沒有太高','d3'],['小孩校外教學要帶什麼','s2'],['哪一天沒有水可以用','a1'],['倒垃圾是幾點','a3'],['跨年吃火鍋的訂位','g1'],['演唱會坐哪裡','f2'],['藍色的包包多少錢','i3'],['印表機壞掉的畫面','x1'],['手機空間不夠','x3'],['去爬山要開多久的車','m1'],['上次跑了多遠','m3'],['要送大家什麼禮物','n2'],['洗衣機保固到什麼時候','q2'],['飲料買一送一','q1'],['房租哪一天要繳','c5'],['感冒的時候買了什麼藥','b2'],['考試在哪一間教室','s3'],['甜點的做法','r3'],
['狗狗洗澡的預約',''],['去高雄的車票',''],['健身房的會員卡',''],['冰箱的保固',''],['牛肉麵的食譜',''],['小孩的游泳課幾點','']];
module.exports={S,Q};
if(require.main===module)(async()=>{if(S.length!=60)throw S.length;const ids=S.map(x=>x[0]);for(const [q,a] of Q)if(a&&!ids.includes(a))throw q;
let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,ord=S.map((x,i)=>[rnd(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);const key={};
const b=await chromium.launch(),p=await b.newPage({viewport:{width:540,height:1170}});
for(let n=0;n<60;n++){const [id,h]=S[ord[n]],f=`Screenshot_${String(1001+n)}.png`;key[id]=f;
await p.setContent(`<style>*{box-sizing:border-box}body{margin:0;width:540px;height:1170px;background:#f6f7f9;font-family:"Microsoft JhengHei";color:#222;position:relative;overflow:hidden}.st{position:relative;z-index:9;height:46px;padding:10px 26px;font-size:22px;display:flex;justify-content:space-between;background:#fff}.top{height:90px;line-height:90px;padding:0 30px;font-size:34px;font-weight:700;background:#fff}.big{font-size:58px;font-weight:900;text-align:center;margin:60px 16px 30px}.box{margin:26px 30px;background:#fff;border-radius:22px;padding:10px 28px}.r{display:flex;justify-content:space-between;font-size:29px;padding:22px 0;border-bottom:1px solid #eee}.r span{color:#777}.foot{text-align:center;font-size:26px;color:#777;margin:30px}.chat{padding:30px}.chat p{background:#fff;border-radius:24px;padding:18px 26px;font-size:30px;margin:0 0 26px;max-width:400px;width:fit-content}.chat .me{background:#9be08a;margin-left:auto}h2{font-size:44px;margin:40px 34px 20px}.li{font-size:34px;padding:20px 38px;border-bottom:1px solid #eee}</style><div class=st><span>${8+n%12}:${String(10+n*7%50)}</span><span>▂▄▆　🔋</span></div>${h}`);await p.screenshot({path:path.join(__dirname,'img',f)})}
await b.close();fs.writeFileSync(path.join(__dirname,'key.json'),JSON.stringify({key,Q},null,1));console.log(Object.keys(key).length,Q.length)})();
