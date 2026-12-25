"""數數考卷：python gen.py → exam.json（3 份 × 8 張圖，每顆橘子的位置都是亂數）"""
import json,random,math; from pathlib import Path
K=[('少',7,12),('二十幾顆',22,29),('五十顆上下',43,57),('快一百顆',85,105),('排整齊，缺幾顆',0,0),('疊在一起',24,33),('混紅包',18,26),('大小不一樣',30,40)]; W,H=1200,900
def place(R,n,r,f,old=(),vary=None):
    while 1:
        P=[]; 
        for _ in range(60000):
            if len(P)==n: return P
            q=r*(R.uniform(*vary) if vary else 1); x,y=R.uniform(q+14,W-q-14),R.uniform(q+14,H-q-14)
            if all(math.hypot(x-a,y-b)>(q+c)*f for a,b,c in P+list(old)): P.append((round(x,1),round(y,1),round(q,1)))
        r*=.95
E=[]
K2=[('150 顆上下',140,165),('200 顆上下',190,215),('300 顆上下',285,320),('400 顆上下',385,420),('600 顆上下',585,620),('疊起來 60 顆',54,66),('疊起來 100 顆',92,110),('混紅包 80 顆',75,88)]
for z in range(6):      # 1～3 份簡單，4～6 份難
    R=random.Random(5200+z*41); k=(K if z<3 else K2)[:]; R.shuffle(k); L=[]
    for i,(t,a,b) in enumerate(k):
        o=dict(no=i+1,類=t,橘=[],包=[])
        if t.startswith('排整齊'):
            rows,cols=R.choice([(7,10),(8,11),(7,11),(8,10)]); miss=set(R.sample(range(rows*cols),R.randrange(4,10))); sx,sy=W/(cols+.4),H/(rows+.4); r=min(sx,sy)*.42
            o['橘']=[(round(sx*(c+.7),1),round(sy*(q+.7),1),round(r,1)) for q in range(rows) for c in range(cols) if q*cols+c not in miss]
        else:
            pile=t.startswith('疊'); n=R.randint(a,b); r=min(95,math.sqrt(W*H*(.30 if not pile else .52 if z<3 else .78)/n/math.pi)); o['橘']=place(R,n,r,.66 if t=='疊在一起' else .5 if pile else 1.04,vary=(.55,1.35) if t=='大小不一樣' else None)
            if t.startswith('混紅包'): r=min(r,60) if z<3 else 32; o['橘']=place(R,n,r,1.04); o['包']=place(R,R.randint(12,18) if z<3 else R.randint(45,60),r*.9,1.04,o['橘'])
        o['數']=len(o['橘']); L.append(o)
    E.append(L)
Path('exam.json').write_text(json.dumps(E,ensure_ascii=False),encoding='utf-8')
for e in E: print([(x['類'],x['數'],len(x['包'])) for x in e])
