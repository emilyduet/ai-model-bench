import base64,json,sys,time,urllib.request,urllib.error
from pathlib import Path
lock=unlock=lambda me:None   # 自己電腦的排隊程式，公開版不需要
MODEL='qwen3.5:4b'; ME='model_bench-截圖測試'; O=Path('out')
P1='這張手機截圖是什麼？用一句話說明。'
P2='''這是一張手機截圖。請用繁體中文，照下面三行回答，不要加別的：
說明：這是什麼畫面，可以拿來做什麼
文字：把畫面上看得到的字全部抄下來，用空格隔開
搜尋詞：一般人想找這張圖的時候，會打的 5 個詞'''
F1='下面是手機截圖的清單，前面是編號。\n\n{l}\n\n我要找：{q}\n哪一張最符合？只回答編號。都沒有就回答 0。'
F2='下面是手機截圖的清單，前面是編號。\n\n{l}\n\n我要找：{q}\n\n先看對象、地點、日期這些條件，每一個都要符合，不能拿類似的來湊。只回答編號。只要沒有完全符合的，就回答 0。'
CNT=[0]
RETRY=[0]
def ask(p,img=None,seed=1,n=600,t0=False):
    for k in range(4):
        try: return ask1(p,img,seed,n,t0)
        except urllib.error.HTTPError as e:      # 偶爾回答格式怪異，Ollama 會回 500；換種子重問，並記錄次數
            RETRY[0]+=1; print('重問',RETRY[0],e.code,flush=True); time.sleep(1)
            if k==3: raise
def ask1(p,img=None,seed=1,n=600,t0=False):      # 每一次呼叫都換亂數種子（固定同一個種子會讓整輪一起偏掉）
    CNT[0]+=1; seed=seed*1000003+CNT[0]
    m=dict(role='user',content=p)
    if img: m['images']=[base64.b64encode(Path(img).read_bytes()).decode()]
    b=json.dumps(dict(model=MODEL,messages=[m],stream=False,think=False,keep_alive='5m',options=dict(num_ctx=24576,num_predict=n,seed=seed,**(dict(temperature=0) if t0 else {})))).encode()
    t=time.time(); r=json.loads(urllib.request.urlopen(urllib.request.Request('http://localhost:11434/api/chat',b,{'Content-Type':'application/json'}),timeout=300).read())
    return dict(t=r['message']['content'].strip(),sec=round(time.time()-t,2),out=r.get('eval_count'),inp=r.get('prompt_eval_count'),why=r.get('done_reason'))
def main(kinds,rounds):
    fs=sorted(Path('img').glob('*.png')); SETS=[('',json.loads(Path('key.json').read_text(encoding='utf-8'))['Q']),('新',json.loads(Path('q2.json').read_text(encoding='utf-8')))]
    for r in rounds:
        for k in 'AB':
            f=O/f'idx_{k}{r}.json'
            if not f.exists(): f.write_text(json.dumps({p.name:ask(P1 if k=='A' else P2,p,r) for p in fs},ensure_ascii=False,indent=0),encoding='utf-8')
        for nm,Q in SETS:
          for k in kinds:                       # A1＝一句話清單＋一般問法；B1＝完整清單＋一般問法；B2＝完整清單＋嚴格問法
            f=O/f'find{nm}_{k}{r}.json'
            if f.exists(): continue
            I=json.loads((O/f'idx_{k[0]}{r}.json').read_text(encoding='utf-8')); l='\n\n'.join(f'【{i}】{I[p.name]["t"]}' for i,p in enumerate(fs,1))
            f.write_text(json.dumps([dict(q=q,a=a,**ask((F1 if k[1]=='1' else F2).format(l=l,q=q),None,r,30,k.endswith('z'))) for q,a in Q],ensure_ascii=False,indent=0),encoding='utf-8')
            print(f.stem,time.strftime('%T'),flush=True)
if __name__=='__main__':
    lock(ME); print('開始',time.strftime('%T'),flush=True)
    try: main(sys.argv[1].split(','),[int(x) for x in sys.argv[2]])
    finally:
        try: urllib.request.urlopen(urllib.request.Request('http://localhost:11434/api/generate',json.dumps(dict(model=MODEL,keep_alive=0)).encode(),{'Content-Type':'application/json'}),timeout=60).read()
        finally: unlock(ME)
