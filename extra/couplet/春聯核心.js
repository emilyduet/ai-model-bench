// 春聯：哪一張貼右邊、有沒有錯字。沒有用到 AI。讀音資料：Unicode Unihan（Unicode License v3）
const Couplet=(()=>{const D=/*DATA*/null||(typeof require!=='undefined'?JSON.parse(require('fs').readFileSync(__dirname+'/tone.json','utf8')):null);
const K={},Y={};for(const k of ['平','仄','入','入仄','兩'])for(const c of D[k])K[c]=k;for(const w of D.音.split(' ')){const m=w.match(/^([a-zêv]+)(\d)(.*)$/u);if(m)for(const c of m[3])Y[c]=[m[1],+m[2]]}
const clean=s=>[...String(s||'')].filter(c=>/\p{Script=Han}/u.test(c)).join('');
const N=['','一聲','二聲','三聲','四聲','輕聲'];
const info=c=>{const k=K[c],y=Y[c];return{c,k,平:k==='平'||k==='兩',仄:!!k&&k!=='平',入:k==='入'||k==='入仄',音:y?N[y[1]]:'',說:!k?'字表沒有這個字':k==='兩'?'平仄兩種念法都有':k==='入'?`國語${y?N[y[1]]:'念平聲'}，但是入聲字，算仄聲`:(y?`國語${N[y[1]]}，`:'')+(k==='平'?'平聲':'仄聲')}};
// 兩張紙，哪一張是上聯（貼右邊）
function side(a,b){a=clean(a);b=clean(b);if(!a||!b)return null;const x=info(a.at(-1)),y=info(b.at(-1)),A=x.仄&&y.平,B=y.仄&&x.平;let up=null,sure=false;if(A&&!B){up='a';sure=x.k!=='兩'&&y.k!=='兩'}else if(B&&!A){up='b';sure=x.k!=='兩'&&y.k!=='兩'}
return{up,sure,x,y,why:up?'':A&&B?'兩張最後一個字都有兩種念法':!x.k||!y.k?'最後一個字不在字表裡':x.平?'兩張最後一個字都是平聲':'兩張最後一個字都是仄聲'}}
const P=`恭賀新禧 萬事如意 五福臨門 春回大地 吉祥如意 財源廣進 生意興隆 財源茂盛 四季平安 歲歲平安 年年有餘 大吉大利 招財進寶 金玉滿堂 花開富貴 富貴春 竹報平安 平安日 一帆風順 步步高升 步步高 國泰民安 風調雨順 迎春接福 闔家平安 闔家歡樂 福壽雙全 三羊開泰 三陽開泰 萬象更新 萬象新 大展鴻圖 鴻圖大展 心想事成 龍馬精神 馬到成功 出入平安 平安喜樂 福如東海 壽比南山 不老松 長流水 春滿乾坤 福滿乾坤 福滿門 天增歲月 人增壽 通四海 達三江 門迎春夏 秋冬福 戶納東西 南北財 萬里晴空 鳥語花香 山明水秀 爆竹一聲 除舊歲 桃符萬戶 換新春 春滿人間 春暖花開 喜氣洋洋 喜氣盈門 富貴吉祥 吉星高照 福星高照 百福臨門 千祥雲集 瑞氣盈門 瑞雪兆豐年 五穀豐登 五穀豐收 六畜興旺 人壽年豐 日進斗金 黃金萬兩 客似雲來 貴客盈門 近悅遠來 高朋滿座 開工大吉 開張大吉 開市大吉 駿業宏開 金榜題名 學業進步 身體健康 長命百歲 松柏長青 子孫滿堂 天官賜福 福祿壽喜 和氣生財 家和萬事興 一元復始 否極泰來 張燈結綵 新春大吉 新年快樂 恭喜發財 財運亨通 事事順心 事業有成 春風得意 春風滿面 笑口常開 平步青雲 前程似錦 向陽門第 春常在 積善人家 慶有餘 近水樓臺 先得月 向陽花木 早逢春 海闊憑魚躍 天高任鳥飛 書山有路 勤為徑 學海無涯 苦作舟 芳草綠 杏花紅 報三多 開五福 萬戶春 千家喜 雨後春筍 百花開 歲寒三友 一家和樂 一門吉慶 大地回春 物華天寶 人傑地靈`.split(/\s+/);
const LOOK='春舂 貴責 泰秦 天大 天夫 友反 福褔 未末 日曰 己已 財材 祥詳 禧喜 臨監 門們 進近 晴睛 圓園 興與 樂藥 氣汽 千干 平乎 今令 東束 西酉 吉古 金全 戶尸 開問 寶賓 茂戊 萬方 里裡 后後 松鬆 乾幹 乾干 坤坪 髮發 麵面 鬥斗 穀谷 雲云 鐘鍾 復複 餘余 餘徐 徵征 錦綿 綵彩 闔閤 歲崴'.split(' ');
const near=(a,b)=>LOOK.some(w=>w[0]===a&&w[1]===b||w[1]===a&&w[0]===b);
const sound=(a,b)=>Y[a]&&Y[b]&&Y[a][0]===Y[b][0];
const RULE=[[/[十百千萬]裡/,'裡','里','路程的「里」'],[/(?<![皇太王天母])后/,'后','後','前後的「後」'],[/[青老蒼勁寒古]鬆/,'鬆','松','松樹的「松」'],[/幹坤/,'幹','乾','乾坤的「乾」'],[/[五稻]谷/,'谷','穀','稻穀的「穀」'],[/有余|余慶|慶余/,'余','餘','剩餘的「餘」'],[/褔/,'褔','福','示字旁的「福」']];
function typo(s){s=clean(s);const o=[];const add=(i,a,b,w)=>{if(!o.some(x=>x.i===i))o.push({i,錯:a,對:b,因:w})};
for(const p of P){const n=[...p].length;if(n<3)continue;for(let i=0;i+n<=s.length;i++){const t=s.slice(i,i+n);if(t===p||P.includes(t))continue;const d=[...p].map((c,j)=>c!==t[j]?j:-1).filter(j=>j>=0);if(d.length===1&&(near(t[d[0]],p[d[0]])||n>=4&&sound(t[d[0]],p[d[0]])))add(i+d[0],t[d[0]],p[d[0]],'常見的是「'+p+'」')}}
for(const[r,a,b,w]of RULE){const m=s.match(r);if(m)add(m.index+m[0].indexOf(a),a,b,w)}
return o.sort((x,y)=>x.i-y.i)}
function check(u,d){u=clean(u);d=clean(d);const both=[...new Set(u)].filter(c=>d.includes(c));return{字數:[u.length,d.length],上尾:u?info(u.at(-1)):null,下尾:d?info(d.at(-1)):null,重複:both,上錯:typo(u),下錯:typo(d)}}
return{side,check,typo,info,clean,P}})();if(typeof module!=='undefined')module.exports=Couplet;
