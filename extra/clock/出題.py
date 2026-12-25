"""看時鐘考卷：python gen.py → exam.json（3 份；讀鐘 8 顆、改作業 8 顆、畫鐘 4 個）。時間隨機，種子每份不同"""
import json,random; from pathlib import Path
KIND=['數字鐘','沒有數字','羅馬數字','有秒針','快到整點','兩根針差不多長','鏡子裡','掛歪了']; E=[]
def ok(h,m):      # 兩根針不要疊在一起，疊住連人都看不出來
    d=abs((h%12*30+m/2)-m*6)%360; return min(d,360-d)>14
for r in range(3):
    R=random.Random(4801+r*37); K=KIND[:]; R.shuffle(K); hs=R.sample(range(1,13),8); A=[]; D=[]
    for i,k in enumerate(K):
        while 1:
            h,m=hs[i],R.randrange(52,59) if k=='快到整點' else R.randrange(3,50)
            if ok(h,m) and m%5: break
        A.append(dict(no=i+1,類=k,時=h,分=m,秒=R.choice([7,13,22,38,44,51]) if k=='有秒針' else None,歪=R.choice([-40,-25,28,45]) if k=='掛歪了' else 0))
    T=['看反','多一小時','分針念數字','差五分']+['對']*4; R.shuffle(T); hs=R.sample(range(1,13),8)
    for i,t in enumerate(T):
        while 1:
            h=hs[i]; m=R.randrange(8,12)*5 if t=='多一小時' else R.randrange(1,12)*5
            if t=='看反': w=(m//5,h%12*5)
            elif t=='多一小時': w=(h%12+1,m)
            elif t=='分針念數字': w=(h,m//5)
            elif t=='差五分': w=(h,m+R.choice([-5,5]))
            else: w=(h,m)
            if ok(h,m) and 0<=w[1]<60 and (t=='對')==(w==(h,m)) and w[0]>0: break
        D.append(dict(no=i+1,類=t,時=h,分=m,寫=w))
    P=[]
    for lo,hi in ((8,28),(31,48),(50,58),(1,9)):
        while 1:
            h,m=R.randrange(1,13),R.randrange(lo,hi)
            if ok(h,m) and h not in [q[0] for q in P]: P.append((h,m)); break
    E.append(dict(讀=A,作業=D,畫=P))
Path('exam.json').write_text(json.dumps(E,ensure_ascii=False,indent=1),encoding='utf-8')
for e in E: print([(a['類'],f"{a['時']}:{a['分']:02d}") for a in e['讀']],[(a['類'],f"{a['時']}:{a['分']:02d}",a['寫']) for a in e['作業']],e['畫'],sep='\n ')
