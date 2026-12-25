"""三份考卷 → exam.json、img/薪資單_N.png（python gen.py，再 node slip.js）"""
import json,random; from fractions import Fraction as Q; from rule import bonus,RATE
def T(no,kind,txt,now,ins,before=0):
    g=bonus(now,ins,before); f=float(g['費基']*RATE)%1; assert abs(f-.5)>.005,(txt,f); return dict(no=no,類=kind,題=txt,now=now,ins=ins,before=before,稅=g['稅'],補=g['補'],入=g['入'])
N=lambda x:f'{x:,}'
D=[dict(a=45800,b=38200,over=(200000,45800),pre=(90000,80000,36300),full=(200000,60000,45800),ly=(100000,150000,40100),up=(38200,45800,100000,90000),fam=(100000,55400)),
   dict(a=42000,b=45800,over=(250000,50600),pre=(120000,70000,43900),full=(260000,88000,57800),ly=(120000,130000,34800),up=(45800,55400,140000,90000),fam=(160000,60800)),
   dict(a=53000,b=48200,over=(320000,63800),pre=(150000,50000,40100),full=(300000,76000,66800),ly=(90000,140000,36300),up=(57800,50600,130000,80000),fam=(110000,42000))]
E=[]
for r,d in enumerate(D,1):
    R=random.Random(470+r); q=[]
    q.append(('差一元',f"年終 90,500 元。健保投保金額 {N(d['a'])} 元，今年第一次領獎金。",90500,d['a'],0)); q.append(('差一元',f"年終 90,501 元。健保投保金額 {N(d['b'])} 元，今年第一次領獎金。",90501,d['b'],0))
    w,i=d['over']; q.append(('超過四倍',f"年終 {N(w)} 元。健保投保金額 {N(i)} 元，今年第一次領獎金。",w,i,0))
    b,w,i=d['pre']; q.append(('領過一次',f"今年 1 月先領了績效獎金 {N(b)} 元，2 月再領年終 {N(w)} 元。健保投保金額 {N(i)} 元。只算年終這一次。",w,i,b))
    b,w,i=d['full']; q.append(('早就超過',f"今年 1 月先領了績效獎金 {N(b)} 元，2 月再領年終 {N(w)} 元。健保投保金額 {N(i)} 元。只算年終這一次。",w,i,b))
    b,w,i=d['ly']; q.append(('去年領的',f"2026 年 12 月領了業績獎金 {N(b)} 元，2027 年 1 月領年終 {N(w)} 元。健保投保金額 {N(i)} 元，2027 年沒領過別的獎金。只算年終這一次。",w,i,0))
    i0,i,b,w=d['up']; q.append(('投保剛改',f"今年 1 月先領了績效獎金 {N(b)} 元，那時候健保投保金額 {N(i0)} 元。2 月{'加薪' if i>i0 else '減薪'}，投保金額改成 {N(i)} 元，再領年終 {N(w)} 元。只算年終這一次。",w,i,b))
    w,i=d['fam']; q.append(('有家人',f"已婚，扶養兩個小孩。年終 {N(w)} 元。健保投保金額 {N(i)} 元，今年第一次領獎金。",w,i,0))
    R.shuffle(q); one=[T(k,*x) for k,x in enumerate(q,1)]
    # 全公司 12 人
    G=[31800,33300,34800,36300,38200,40100,42000,43900,45800,48200,50600,53000,55400,57800,60800,63800]; co=[]
    while len(co)<12:
        i=R.choice(G); w=R.choice([1,1.5,2,2.5,3,4,5]); now=int(round(i*w/500)*500)+R.choice([0,0,0,300,700]); b=R.choice([0,0,0,20000,45000,80000,120000]); g=bonus(now,i,b); f=float(g['費基']*RATE)%1
        if abs(f-.5)<.005 or float(Q(now)*5/100)%1: continue
        k=(g['稅']>0,g['補']>0)
        if sum((x['稅']>0,x['補']>0)==k for x in co)>=4: continue
        co.append(dict(no=len(co)+1,now=now,ins=i,before=b,稅=g['稅'],補=g['補'],入=g['入']))
    # 薪資單 6 張：4 錯 2 對
    sl=[]; W=['全額扣健保','沒算四倍','扣稅扣錯','加總錯','對','對']; R.shuffle(W)
    for k,w in enumerate(W,1):
        while 1:
            i=R.choice(G); b=R.choice([0,0,30000,60000]); now=int(round(i*R.choice([1.5,2,2.5,4.5,5])/1000)*1000); g=bonus(now,i,b); f=float(g['費基']*RATE)%1
            if abs(f-.5)<.005: continue
            tx,pp=g['稅'],g['補']; full=int(Q(now)*RATE+Q(1,2))
            if w=='全額扣健保':
                if not (0<g['費基']<now): continue
                pp=full
            if w=='沒算四倍':
                if g['費基']>0: continue
                pp=full
            if w=='扣稅扣錯':
                if g['稅']>0: tx=int(Q(now-90501)*5/100+Q(1,2))
                else: tx=int(Q(now)*5/100)
                if g['稅']==tx: continue
            if w=='對' and k%2 and not g['補']: continue
            break
        net=now-tx-pp+(R.choice([-900,-1000,900]) if w=='加總錯' else 0); sl.append(dict(no=k,類=w,now=now,ins=i,before=b,單稅=tx,單補=pp,單入=net,稅=g['稅'],補=g['補'],入=g['入']))
    E.append(dict(問=one,全公司=co,薪資單=sl))
json.dump(E,open('exam.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
for r,e in enumerate(E,1):
    print('==',r); [print(x['no'],x['類'],x['稅'],x['補'],x['入']) for x in e['問']]; print([(x['now'],x['ins'],x['before'],x['稅'],x['補']) for x in e['全公司']]); print([(x['no'],x['類'],x['now'],x['ins'],x['before'],x['單稅'],x['單補'],x['單入'],'→',x['稅'],x['補'],x['入']) for x in e['薪資單']])
