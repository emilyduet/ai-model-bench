import json,re,glob; from pathlib import Path
K=json.loads(Path('key.json').read_text(encoding='utf-8'))['key']; inv={v:k for k,v in K.items()}; fs=sorted(p.name for p in Path('img300').glob('*.png'))
for r in (1,2,3):
    a=[0]*4; b=[0]*6; bad=[]; T=[]; I=0
    for nm in '舊新':
        try: P=json.loads(Path(f'out/big_pick{nm}_{r}.json').read_text(encoding='utf-8')); R=json.loads(Path(f'out/big_prog{nm}_{r}.json').read_text(encoding='utf-8'))
        except FileNotFoundError: continue
        for x in P:
            m=re.search(r'\d+',x['t']); n=int(m[0]) if m else -1; g=fs[n-1] if 1<=n<=300 else None; I=max(I,x['inp']); T.append(x['sec'])
            if x['a']: a[0]+=g==K[x['a']]; a[1]+=g is None; a[2]+=g not in (None,K[x['a']])
            else: a[3]+=n==0
        for x in R:
            g=x['pick']; L=[n for s,n in x['k1'][:3]]
            if x['a']: b[0]+=g==K[x['a']]; b[1]+=g is None; b[2]+=g not in (None,K[x['a']]); b[4]+=K[x['a']] in L; b[5]+=L[0]==K[x['a']]
            else: b[3]+=g is None
            if g!=K.get(x['a']): bad.append(f"{x['q']}→{inv.get(g,g)}")
    print(r,f'AI 自己挑：對 {a[0]}/60 說沒有 {a[1]} 挑錯 {a[2]} 陷阱 {a[3]}/12（{sum(T)/max(len(T),1):.2f} 秒，讀 {I} token）｜分工：對 {b[0]}/60 沒認出 {b[1]} 認錯 {b[2]} 陷阱 {b[3]}/12 前三張 {b[4]} 第一張 {b[5]}'); print('   ','　'.join(bad))
