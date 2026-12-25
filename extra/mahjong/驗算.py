"""用另一種做法（列舉所有 5 組＋1 對的組合）重算答案。python -X utf8 驗算.py"""
import json; from functools import lru_cache
S=[(i,i,i) for i in range(34)]+[(s*9+a,s*9+a+1,s*9+a+2) for s in range(3) for a in range(7)]
@lru_cache(None)
def ways(c,k,start):   # 從第 start 種組合開始，再選 k 組，剛好用完
    if k==0: return not any(c)
    for j in range(start,len(S)):
        d=list(c); ok=1
        for t in S[j]:
            d[t]-=1
            if d[t]<0: ok=0
        if ok and ways(tuple(d),k-1,j): return True
    return False
def win(c): return any(c[p]>1 and ways(tuple(x-2*(i==p) for i,x in enumerate(c)),5,0) for p in range(34))
def waits(h):
    c=[h.count(i) for i in range(34)]; return [t for t in range(34) if c[t]<4 and win([x+(i==t) for i,x in enumerate(c)])]
bad=0
for e in json.load(open('題目和答案.json',encoding='utf-8')):
    if e['類']!='打': assert len(e['手'])==16; bad+=waits(e['手'])!=e['聽']
    else:
        assert len(e['手'])==17; h=e['手']; D={}
        for t in set(h): g=list(h); g.remove(t); w=waits(g); D[t]=w
        me={d['打']:d['聽'] for d in e['打']}; bad+=me!={t:w for t,w in D.items() if w}; bad+=sum(any(d['打']==t for d in e['打']) and 4*len(w)-sum((h.count(x)-(x==t)) for x in w)!=next(d['張'] for d in e['打'] if d['打']==t) for t,w in D.items())
print('不符',bad)
