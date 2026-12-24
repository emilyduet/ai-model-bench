# 300 張：60 張考題＋240 張不相干的遊戲畫面。溫度 0，題目一樣
import json,re,sys,time; from pathlib import Path; import run; from run import *; from run2 import rank,yes,V1,E1,P3,P4
D3=Path('img300'); fs=sorted(D3.glob('*.png')); SETS=[('舊',json.loads(Path('key.json').read_text(encoding='utf-8'))['Q']),('新',json.loads(Path('q2.json').read_text(encoding='utf-8')))]
b0=json.dumps; 
def big(p,r):
    b=b0(dict(model=MODEL,messages=[dict(role='user',content=p)],stream=False,think=False,keep_alive='5m',options=dict(num_ctx=49152,num_predict=30,temperature=0,seed=r))).encode()
    t=time.time(); x=json.loads(urllib.request.urlopen(urllib.request.Request('http://localhost:11434/api/chat',b,{'Content-Type':'application/json'}),timeout=300).read())
    return dict(t=x['message']['content'].strip(),sec=round(time.time()-t,2),inp=x.get('prompt_eval_count'),why=x.get('done_reason'))
def J(f,x): f.write_text(json.dumps(x,ensure_ascii=False,indent=0),encoding='utf-8')
def L(f): return json.loads(f.read_text(encoding='utf-8'))
lock(ME); print('開始',time.strftime('%T'),flush=True)
try:
    for r in [int(x) for x in sys.argv[1]]:
        fa,fc=O/f'big_idxA{r}.json',O/f'big_idxC{r}.json'
        if not fa.exists():
            A=L(O/f'idx_A{r}.json'); J(fa,{p.name:A.get(p.name) or ask(P1,p,r) for p in fs})
        if not fc.exists():
            C=L(O/f'idx_C{r}.json'); J(fc,{p.name:C.get(p.name) or dict(txt=ask(P3,p,r),say=ask(P4,p,r)) for p in fs})
        print('看完圖',r,time.strftime('%T'),flush=True)
        A,C=L(fa),L(fc); l='\n'.join(f'【{i}】{" ".join(A[p.name]["t"].split())}' for i,p in enumerate(fs,1)); D={k:v['txt']['t']+'\n'+v['say']['t'] for k,v in C.items()}
        for nm,Q in SETS:
            J(O/f'big_pick{nm}_{r}.json',[dict(q=q,a=a,**big(F1.format(l=l,q=q),r)) for q,a in Q]); R=[]
            for q,a in Q:
                k0=rank([(q,1)],D); e=ask(E1.format(q=q),None,r,120,True); k1=rank([(q,1),(e['t'],.4)],D); V=[]
                for s,n in k1[:3]:
                    v=ask(V1.format(q=q),D3/n,r,120,True); V.append([n,v['t'],v['sec']])
                R.append(dict(q=q,a=a,k0=k0[:5],exp=e['t'],esec=e['sec'],k1=k1[:5],v=V,pick=next((n for n,t,_ in V if yes(t)),None)))
            J(O/f'big_prog{nm}_{r}.json',R); print(nm,r,time.strftime('%T'),flush=True)
finally:
    try: urllib.request.urlopen(urllib.request.Request('http://localhost:11434/api/generate',b0(dict(model=MODEL,keep_alive=0)).encode(),{'Content-Type':'application/json'}),timeout=60).read()
    finally: unlock(ME)
