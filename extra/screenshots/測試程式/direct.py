# 直接拿「正確的那張圖」問兩種問法（溫度 0），看它敢不敢說是
import json; from pathlib import Path; from run import *
K=json.loads(Path('key.json').read_text(encoding='utf-8')); Q=[(q,a) for q,a in K['Q']+json.loads(Path('q2.json').read_text(encoding='utf-8')) if a]; lock(ME)
A='使用者要找的截圖是：「{q}」。\n看清楚這張截圖。它是不是使用者要找的那一張？東西、地點、方向都要符合才算。只回答「是」或「不是」。'; B='看這張手機截圖。它的內容，能不能幫上想找「{q}」的人？只回答「能」或「不能」。'; R=[]
try:
    for q,a in Q: R.append([q,a,ask(A.format(q=q),'img/'+K['key'][a],1,8,True)['t'],ask(B.format(q=q),'img/'+K['key'][a],1,8,True)['t']])
finally: unlock(ME)
Path('out/direct.json').write_text(json.dumps(R,ensure_ascii=False,indent=0),encoding='utf-8')
print('是不是',sum(r[2].startswith('是') for r in R),'能不能',sum(r[3].startswith('能') for r in R),'/',len(R)); print('　'.join(r[0]+r[2]+'/'+r[3] for r in R if not r[2].startswith('是'))[:900])
