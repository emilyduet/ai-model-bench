import json,glob,re,sys
from pathlib import Path
K=json.loads(Path('key.json').read_text(encoding='utf-8'))['key']; inv={v:k for k,v in K.items()}
def main(bad=True):
    for f in sorted(glob.glob('out/prog*_*.json')):
        R=json.loads(Path(f).read_text(encoding='utf-8')); c={}; B=[]; T=0; add=lambda k,v:c.__setitem__(k,c.get(k,0)+bool(v))
        for x in R:
            a=K.get(x['a']); T+=x['esec']+sum(v[2] for v in x['v']); g=x.get('pick',([n for n,t,s in x['v'] if t.startswith(('是','能'))]+[None])[0])
            if a:
                for k in ('k0','k1'):
                    L=[n for s,n in x[k]]; add(k+'第一',L[0]==a); add(k+'前三',a in L[:3])
                add('確認後對',g==a); add('沒認出來',g is None); add('認錯',g not in (a,None))
            else: add('陷阱對',g is None)
            if g!=a: B.append(f"{x['q']}(程式 {inv[x['k1'][0][1]]})→{inv.get(g)}")
        print(Path(f).stem,c,f'每題 {T/len(R):.2f} 秒'); bad and print('   '+'　'.join(B))
if __name__=='__main__': main('-m' not in sys.argv)
