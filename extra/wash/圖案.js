// 洗標圖案（照經濟部標準檢驗局《織品標示基準洗燙處理方法之洗標圖案》重畫）。EmilyDuet，CC BY-NC 4.0
(function(g){
const L='fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"',P=(d,x='')=>`<path d="${d}" ${L} ${x}/>`,dot=(...a)=>a.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="currentColor"/>`).join('');
const bars=(n,y=95)=>n?P(`M20 ${y}H80`)+(n>1?P(`M20 ${y+9}H80`):''):'',X=(a=8,b=10,c=92,d=92)=>P(`M${a} ${b}L${c} ${d}M${c} ${b}L${a} ${d}`),txt=(s,y,z)=>`<text x="50" y="${y}" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${z}" text-anchor="middle" fill="currentColor">${s}</text>`;
const tub=P('M10 24L21 82H79L90 24')+P('M12.500 36Q21.500 47 31 36Q40.500 47 50 36Q59.500 47 69 36Q78.500 47 87.500 36'),tri=P('M50 14L91 84H9Z'),sq=P('M14 14H86V86H14Z'),ci=P('M50 12A38 38 0 1 1 49.990 12Z'),iron=P('M34 22H82L92 82H8C11 58 26 46 44 46H86'),drum=sq+P('M50 17A33 33 0 1 1 49.990 17Z');
const hand='<path d="M36 26V60Q36 64 39.500 64T43 60V70Q43 74 46.500 74T50 70V72Q50 76 53.500 76T57 72V68Q57 72 60.500 72T64 68V46L69 54Q72 58 75 55T75 49L66 34V26" fill="var(--sb,#fff)" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M43 60V48M50 70V48M57 68V48" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/>';
const S={},M={},C={},add=(k,c,svg,m)=>{S[k]=svg;C[k]=c;M[k]=m};
for(const [t,b] of [[95,0],[70,0],[60,0],[60,1],[50,0],[50,1],[40,0],[40,1],[40,2],[30,0],[30,1],[30,2]])add('w'+t+'='.repeat(b),'水洗',tub+txt(t,71,28)+bars(b),`可以丟洗衣機，水溫最高 ${t} 度${['','，選輕柔的洗程','，選最輕柔的洗程'][b]}`);
add('wh','水洗',tub+hand,'要用手洗，水溫最高 40 度');add('wx','水洗',tub+X(8,20,92,90),'不可以水洗');
add('b','漂白',tri,'可以漂白，哪一種漂白劑都可以');add('bo','漂白',tri+P('M37 84L64 38.500M63.500 84L77.500 61.500'),'只能用含氧的漂白劑，不能用含氯的');add('bx','漂白',tri+X(12,22,88,94),'不可以漂白');
add('t2','烘乾',drum+dot([40,50],[60,50]),'可以用烘衣機，一般溫度');add('t1','烘乾',drum+dot([50,50]),'可以用烘衣機，要選低溫');add('tx','烘乾',drum+X(6,6,94,94),'不可以用烘衣機');
const V1=P('M50 28V72'),V2=P('M41 28V72M59 28V72'),H1=P('M28 52H72'),H2=P('M28 45H72M28 60H72'),sh=P('M14 46L46 14');
for(const [k,s,m] of [['v1',V1,'脫水以後，吊起來晾'],['v2',V2,'不要脫水，濕濕的直接吊起來'],['h1',H1,'脫水以後，平放晾乾'],['h2',H2,'不要脫水，濕濕的直接平放']]){add('d'+k,'晾乾',sq+s,m);add('d'+k+'s','晾乾',sq+(k[0]=='v'?s.replace(/28V/g,'32V'):s.replace(/28H/g,'30H'))+sh,m+'，要在陰涼的地方')}
add('i3','熨燙',iron+dot([34,66],[50,66],[66,66]),'可以燙，最高 200 度');add('i2','熨燙',iron+dot([42,66],[58,66]),'可以燙，最高 150 度');add('i1','熨燙',iron+dot([50,66]),'可以燙，最高 110 度，不要開蒸氣');add('ix','熨燙',iron+X(10,14,90,94),'不可以燙');
for(const [k,t,b] of [['P','P',0],['P=','P',1],['F','F',0],['F=','F',1],['W','W',0],['W=','W',1],['W==','W',2]])add('c'+k,'送洗',ci+txt(t,66,44)+bars(b,97),t=='W'?`洗衣店可以用水洗（專業濕洗）${['','，要溫和','，要極輕柔'][b]}`:`可以送乾洗${b?'，要溫和':''}`);
add('cx','送洗',ci+X(12,12,88,88),'不可以乾洗');add('cwx','送洗',ci+txt('W',66,44)+X(12,12,88,88),'不可以專業濕洗');
g.SYM={S,M,C,svg:(k,z=100,c='')=>`<svg viewBox="0 0 100 110" width="${z}" height="${z*1.1}" style="${c}">${S[k]}</svg>`,keys:Object.keys(S)};
if(typeof module!=='undefined')module.exports=g.SYM;
})(typeof window!=='undefined'?window:globalThis);
