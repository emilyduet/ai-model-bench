# 換分工：AI 看圖抄字、程式找、AI 再看圖確認
import json,math,re,sys,time
from pathlib import Path
import run; from run import ask,O,lock,unlock,ME
P3='把這張手機截圖上看得到的字，照順序全部抄下來，一個字都不要漏。只要抄字，不要說明。'
P4='這張手機截圖是什麼？先用一句話說明它是什麼、可以做什麼用，再列出 8 個一般人想找它的時候會說的詞。用繁體中文。'
E1='有人想從手機截圖裡找一張圖，他說：「{q}」。\n那張截圖上面可能會出現哪些字？列出 8 個詞，用頓號隔開，不要說明。用繁體中文。'
V1='看這張手機截圖。它的內容，能不能幫上想找「{q}」的人？只回答「能」或「不能」。'
def yes(t): return t.strip(' 「').startswith('能')
STOP='的了是在我你他她它們那這哪一上下要有沒多少什麼幾和與個張想找看可以'
def grams(s):
    g=set()
    for w in re.findall(r'[\u4e00-\u9fff]+',s): g|={w[i:i+2] for i in range(len(w)-1)}|{c for c in w if c not in STOP}
    return g|set(re.findall(r'[a-z0-9]{2,}',s.lower()))
def rank(words,docs):           # words：[(詞, 權重)]；回傳照分數排好的檔名
    G={k:grams(v) for k,v in docs.items()}; df={}
    for g in G.values():
        for x in g: df[x]=df.get(x,0)+1
    sc={k:0 for k in docs}
    for s,w in words:
        for x in grams(s):
            if x in df:
                i=math.log(1+len(docs)/df[x])*(1 if len(x)>1 else .35)*w
                for k in docs:
                    if x in G[k]: sc[k]+=i
    return sorted(((round(v,2),k) for k,v in sc.items()),key=lambda t:(-t[0],t[1]))
def main(rounds,t0=False):
    fs=sorted(Path('img').glob('*.png')); SETS=[('舊',json.loads(Path('key.json').read_text(encoding='utf-8'))['Q']),('新',json.loads(Path('q2.json').read_text(encoding='utf-8')))]; P={p.name:p for p in fs}
    for r in rounds:
        f=O/f'idx_C{r}.json'
        if not f.exists(): f.write_text(json.dumps({p.name:dict(txt=ask(P3,p,r),say=ask(P4,p,r)) for p in fs},ensure_ascii=False,indent=0),encoding='utf-8')
        I=json.loads(f.read_text(encoding='utf-8')); D={k:v['txt']['t']+'\n'+v['say']['t'] for k,v in I.items()}
        for nm,Q in SETS:
            g=O/f'prog{nm}{"零" if t0 else ""}_{r}.json'; R=[]
            if g.exists(): continue
            for q,a in Q:
                k0=rank([(q,1)],D); e=ask(E1.format(q=q),None,r,120,t0); k1=rank([(q,1),(e['t'],.4)],D); V=[]
                for s,n in k1[:3]:
                    v=ask(V1.format(q=q),P[n],r,120,t0); V.append([n,v['t'],v['sec']])
                R.append(dict(q=q,a=a,k0=k0[:5],exp=e['t'],esec=e['sec'],k1=k1[:5],v=V,pick=next((n for n,t,_ in V if yes(t)),None)))
            g.write_text(json.dumps(R,ensure_ascii=False,indent=0),encoding='utf-8'); print(g.stem,time.strftime('%T'),flush=True)
if __name__=='__main__':
    lock(ME); print('開始',time.strftime('%T'),flush=True)
    try: N=[int(x) for x in sys.argv[1]]; run.main(['A1','B1','B2','A1z','B1z','B2z'],N); main(N); main(N,True)
    finally:
        try: run.urllib.request.urlopen(run.urllib.request.Request('http://localhost:11434/api/generate',json.dumps(dict(model=run.MODEL,keep_alive=0)).encode(),{'Content-Type':'application/json'}),timeout=60).read()
        finally: unlock(ME)
