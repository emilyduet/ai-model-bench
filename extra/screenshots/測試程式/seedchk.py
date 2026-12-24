# 查原因：同一份清單、同一批題目，只換亂數種子的給法
import json; from pathlib import Path; from run import *
K=json.loads(Path('key.json').read_text(encoding='utf-8')); fs=sorted(p.name for p in Path('img').glob('*.png')); lock(ME)
try:
    for idx in ('B1','B2'):
        I=json.loads(Path(f'out/idx_{idx}.json').read_text(encoding='utf-8')); l='\n\n'.join(f'【{i}】{I[n]["t"]}' for i,n in enumerate(fs,1))
        for nm,sd in (('每題都用種子 1',lambda i:1),('每題都用種子 2',lambda i:2),('每題換種子',lambda i:5000+i)):
            ok=0
            for i,(q,a) in enumerate(K['Q'][:30]):
                t=ask(F1.format(l=l,q=q),None,sd(i),30)['t']; d=''.join(c if c.isdigit() else ' ' for c in t).split(); ok+=bool(d) and 1<=int(d[0])<=60 and fs[int(d[0])-1]==K['key'][a]
            print('清單',idx,nm,ok,'/30',flush=True)
finally: unlock(ME)
