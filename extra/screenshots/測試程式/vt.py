# 只用舊題目挑「看圖確認」的問法。每次呼叫都換種子，兩輪；z＝溫度 0
import json,re; from pathlib import Path; from run import *; from run2 import rank,P3,P4,O
K=json.loads(Path('key.json').read_text(encoding='utf-8')); fs=sorted(Path('img').glob('*.png'))
V=dict(直接問='使用者要找的截圖是：「{q}」。\n看清楚這張截圖。它是不是使用者要找的那一張？東西、地點、方向都要符合才算。只回答「是」或「不是」。',能不能幫上忙='看這張手機截圖。它的內容，能不能幫上想找「{q}」的人？只回答「能」或「不能」。',先說再判斷='有人想找：「{q}」。\n這張手機截圖的內容，和他要找的是同一件事嗎？先用一句話說這張圖在講什麼，下一行只寫「是」或「不是」。',打分數='有人想找：「{q}」。\n這張手機截圖有多符合？完全不相關是 0，只有一部分像是 5，就是這一張是 10。只回答一個數字。')
def yes(t):
    t=re.sub(r'[\s。．.！!；;「」]+$','',t.strip()).splitlines()[-1].strip(' 「」'); return not t.endswith(('不是','不','否')) and (t.endswith('是') or t.startswith('是'))
def good(k,t):
    if k=='打分數': return int((re.findall(r'\d+',t) or [0])[0])>=8
    if k=='能不能幫上忙': return t.strip(' 「').startswith('能')
    return yes(t)
lock(ME)
try:
    for r in (1,2):
        f=O/f'idx_C{r}.json'
        if not f.exists(): f.write_text(json.dumps({p.name:dict(txt=ask(P3,p,r),say=ask(P4,p,r)) for p in fs},ensure_ascii=False,indent=0),encoding='utf-8')
        I=json.loads(f.read_text(encoding='utf-8')); D={k:v['txt']['t']+'\n'+v['say']['t'] for k,v in I.items()}; C=[(q,K['key'].get(a),[n for s,n in rank([(q,1)],D)[:3]]) for q,a in K['Q']]
        for z in (False,True):
            for k,p in V.items():
                ok=tr=no=wr=0
                for q,a,L in C:
                    g=next((n for n in L if good(k,ask(p.format(q=q),'img/'+n,r,120,z)['t'])),None)
                    if a: ok+=g==a; no+=g is None; wr+=g not in (a,None)
                    else: tr+=g is None
                print(r,'溫度0' if z else '預設',k,f'找對 {ok}/30　沒認出來 {no}　認錯 {wr}　陷阱 {tr}/6　（前三張裡有 {sum(a in L for q,a,L in C if a)}）',flush=True)
finally: unlock(ME)
