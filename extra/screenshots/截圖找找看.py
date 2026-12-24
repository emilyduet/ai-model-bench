# 截圖找找看｜EmilyDuet｜CC BY-NC 4.0
# 說一句話，從一大堆手機截圖裡找出你要的那張。全部在自己的電腦上做，圖不會上傳。
#
#   1. 先裝 Ollama（https://ollama.com），然後執行：ollama pull qwen3.5:4b
#   2. python 截圖找找看.py 截圖資料夾                      第一次：把每張圖看過一遍（以後只看新的圖）
#   3. python 截圖找找看.py 截圖資料夾 "修冷氣的師傅電話"      找圖，並打開結果網頁
#
# 分工：AI 負責看圖、抄字；找圖交給程式；最後 AI 再看前三張，確認過的打勾。
import base64,html,json,math,re,sys,time,urllib.error,urllib.request,webbrowser
from pathlib import Path
MODEL='qwen3.5:4b'; URL='http://localhost:11434/api/chat'; EXT={'.png','.jpg','.jpeg','.webp'}
STOP='的了是在我你他她它們那這哪一上下要有沒多少什麼幾和與個張想找看可以'

def ask(p,img=None,n=600,t0=False,seed=1):
    m=dict(role='user',content=p)
    if img: m['images']=[base64.b64encode(Path(img).read_bytes()).decode()]
    o=dict(num_ctx=8192,num_predict=n,seed=seed)
    if t0: o['temperature']=0
    for k in range(4):
        b=json.dumps(dict(model=MODEL,messages=[m],stream=False,think=False,keep_alive='5m',options={**o,'seed':seed+k})).encode()
        try: return json.loads(urllib.request.urlopen(urllib.request.Request(URL,b,{'Content-Type':'application/json'}),timeout=300).read())['message']['content'].strip()
        except urllib.error.HTTPError as e:
            if e.code==404: sys.exit(f'還沒有這個模型，請先執行：ollama pull {MODEL}')
            if k==3: raise
            time.sleep(1)
        except urllib.error.URLError: sys.exit('連不到 Ollama。請先把 Ollama 打開，再試一次。')

def grams(s):          # 把一段話拆成兩個字、兩個字的小片段
    g=set()
    for w in re.findall(r'[\u4e00-\u9fff]+',s): g|={w[i:i+2] for i in range(len(w)-1)}|{c for c in w if c not in STOP}
    return g|set(re.findall(r'[a-z0-9]{2,}',s.lower()))

def rank(words,docs):  # 越少圖有的字，分數越高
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
    return sorted(sc,key=lambda k:(-sc[k],k))

def build(d,f):
    I=json.loads(f.read_text(encoding='utf-8')) if f.exists() else {}
    P={p.relative_to(d).as_posix():p for p in sorted(d.rglob('*')) if p.suffix.lower() in EXT}
    I={k:v for k,v in I.items() if k in P}; new=[k for k in P if k not in I]; t=time.time()
    for i,k in enumerate(new,1):
        txt=ask('把這張手機截圖上看得到的字，照順序全部抄下來，一個字都不要漏。只要抄字，不要說明。',P[k],seed=i)
        say=ask('這張手機截圖是什麼？先用一句話說明它是什麼、可以做什麼用，再列出 8 個一般人想找它的時候會說的詞。用繁體中文。',P[k],seed=i+7)
        I[k]=dict(txt=txt,say=say); print(f'\r看圖 {i}/{len(new)}',end='',flush=True)
        if i%20==0: f.write_text(json.dumps(I,ensure_ascii=False,indent=0),encoding='utf-8')
    f.write_text(json.dumps(I,ensure_ascii=False,indent=0),encoding='utf-8')
    if new: print(f'\r看完 {len(new)} 張新圖，花了 {time.time()-t:.0f} 秒')
    return I

def find(d,I,q):
    t=time.time(); D={k:v['txt']+'\n'+v['say'] for k,v in I.items()}
    more=ask(f'有人想從手機截圖裡找一張圖，他說：「{q}」。\n那張截圖上面可能會出現哪些字？列出 8 個詞，用頓號隔開，不要說明。用繁體中文。',n=120,t0=True)
    top=rank([(q,1),(more,.4)],D)[:3]
    R=[(k,ask(f'看這張手機截圖。它的內容，能不能幫上想找「{q}」的人？只回答「能」或「不能」。',d/k,n=20,t0=True).strip(' 「').startswith('能')) for k in top]
    return R,time.time()-t

def page(d,q,R,sec,n):
    c=''.join(f'<a href="{(d/k).resolve().as_uri()}" class="{"y" if ok else ""}"><img src="{(d/k).resolve().as_uri()}"><p>{"✔ AI 看過，應該是這張" if ok else "比較像的圖"}</p><small>{html.escape(k)}</small></a>' for k,ok in sorted(R,key=lambda x:not x[1]))
    m='' if any(ok for _,ok in R) else '<h2>AI 覺得沒有這張圖。下面是最像的三張，請自己看一下。</h2>'
    f=d/'找圖結果.html'; f.write_text(f'<!doctype html><meta charset=utf-8><title>{html.escape(q)}</title><style>body{{font-family:"Microsoft JhengHei",sans-serif;background:#fdf6e3;color:#16222e;margin:0;padding:36px 48px}}h1{{margin:0 0 6px;font-size:40px}}h2{{color:#c2571a;font-size:24px}}div{{display:flex;gap:32px;margin-top:24px}}a{{color:inherit;text-decoration:none;background:#fff;border-radius:18px;padding:16px;border:6px solid #fff;box-shadow:0 6px 20px #0002;text-align:center}}a.y{{border-color:#12a05c}}a.y p{{color:#0b7a45}}img{{height:540px;border-radius:10px}}p{{font-size:21px;font-weight:700;margin:12px 0 4px}}small,footer{{color:#7a8590}}</style><h1>🔎 {html.escape(q)}</h1><span>從 {n} 張圖裡找，{sec:.1f} 秒</span>{m}<div>{c}</div><footer><br>截圖找找看・EmilyDuet・圖都留在自己的電腦</footer>',encoding='utf-8'); return f

if __name__=='__main__':
    a=[x for x in sys.argv[1:] if not x.startswith('--')]
    if not a or not Path(a[0]).is_dir(): sys.exit('用法：python 截圖找找看.py 截圖資料夾 "要找的東西"')
    d=Path(a[0]); I=build(d,d/'找圖筆記.json'); print(f'這個資料夾有 {len(I)} 張圖')
    if not I: sys.exit('沒有找到圖片。')
    for q in a[1:]:
        R,s=find(d,I,q); print(f'\n找「{q}」　{s:.1f} 秒')
        for k,ok in sorted(R,key=lambda x:not x[1]): print('  ✔ 應該是這張' if ok else '    比較像的　',k)
        if not any(ok for _,ok in R): print('  AI 覺得沒有這張圖，上面是最像的三張。')
        f=page(d,q,R,s,len(I))
        if '--no-open' not in sys.argv: webbrowser.open(f.resolve().as_uri())
