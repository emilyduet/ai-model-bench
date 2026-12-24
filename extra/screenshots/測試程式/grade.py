import json,re,glob,sys
from pathlib import Path
K=json.loads(Path('key.json').read_text(encoding='utf-8')); fs=sorted(p.name for p in Path('img').glob('*.png')); inv={v:k for k,v in K['key'].items()}
for f in sorted(glob.glob('out/find*_*.json')):
    R=json.loads(Path(f).read_text(encoding='utf-8')); ok=tr=0; bad=[]
    for x in R:
        m=re.search(r'\d+',x['t']); n=int(m[0]) if m else -1; g=inv.get(fs[n-1],'?') if 1<=n<=60 else ''
        if x['a']: ok+=g==x['a']
        else: tr+=n==0
        if g!=x['a'] or n<0: bad.append(f"{x['q']}→{g or n}")
    print(Path(f).stem,f'找對 {ok}/30　陷阱 {tr}/6　平均 {sum(x["sec"] for x in R)/len(R):.2f} 秒',' '.join(bad) if '-v' in sys.argv else '')
for f in sorted(glob.glob('out/idx_[AB]*.json')):
    I=json.loads(Path(f).read_text(encoding='utf-8')); print(Path(f).stem,f'每張 {sum(x["sec"] for x in I.values())/60:.2f} 秒　全部 {sum(x["sec"] for x in I.values()):.0f} 秒　沒寫完 {sum(x["why"]!="stop" for x in I.values())}')
