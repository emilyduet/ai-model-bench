"""加考題：python more.py → exam2.json（盤點、舉手）、img/拍壞_*.png、img/小張_*.png。mvfx_venv 跑（先跑過 pic.js）"""
import json,random,math,subprocess,cv2,numpy as np; from pathlib import Path; from PIL import Image,ImageDraw
import sys; sys.argv=['x']; E=json.loads(Path('exam.json').read_text(encoding='utf-8')); W,H=1200,900; Q={}
IT=[('🔩','螺絲'),('🔋','電池'),('💡','燈泡'),('🔑','鑰匙'),('🧷','別針'),('✂️','剪刀')]
def place(R,n,r):
    while 1:
        P=[]
        for _ in range(80000):
            if len(P)==n: return P
            x,y=R.uniform(r+8,W-r-8),R.uniform(r+8,H-r-8)
            if all(math.hypot(x-a,y-b)>2.05*r for a,b in P): P.append((round(x,1),round(y,1)))
        r*=.96
for z in range(3):
    R=random.Random(8800+z*17); c=[R.randint(7,27) for _ in IT]; L=[i for i,k in enumerate(c) for _ in range(k)]; R.shuffle(L); P=place(R,len(L),40)
    Q[f'盤點{z+1}']=dict(數={IT[i][1]:c[i] for i in range(6)},點=[(x,y,IT[i][0],R.randint(-35,35)) for (x,y),i in zip(P,L)],字=52)
    n=R.randint(38,56); u=R.randint(11,24); L=['🙋']*u+['🧍']*(n-u); R.shuffle(L); P=place(R,n,56); Q[f'舉手{z+1}']=dict(數=dict(舉手=u,全部=n),點=[(x,y,L[i],0) for i,(x,y) in enumerate(P)],字=92)
Path('exam2.json').write_text(json.dumps(Q,ensure_ascii=False),encoding='utf-8')
Path('more.js').write_text('''const {chromium}=require('playwright'),Q=JSON.parse(require('fs').readFileSync('exam2.json','utf8'));
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:900}});for(const k in Q){await p.setContent('<style>body{margin:0;background:#eef0ea;font-family:"Segoe UI Emoji"}i{position:absolute;font-style:normal;line-height:1}</style>'+Q[k].點.map(([x,y,e,r])=>`<i style="left:${x}px;top:${y}px;font-size:${Q[k].字}px;transform:translate(-50%,-50%) rotate(${r}deg)">${e}</i>`).join(''));await p.screenshot({path:`img/${k}.png`})}await b.close()})()''',encoding='utf-8')
subprocess.run(['node','more.js'],check=True)
rd=lambda f:cv2.imdecode(np.fromfile(f,np.uint8),1)
def sv(f,g): cv2.imencode('.png',g)[1].tofile(f)
KD=['斜著拍','拍太遠','晃到','很暗','反光','畫質很差']
for z in range(3):
    o=next(o for o in E[z] if o['類']=='快一百顆'); g0=rd(f"img/橘子_{z+1}{o['no']}.png"); R=np.random.default_rng(40+z)
    for i,t in enumerate(KD):
        g=g0
        if t=='斜著拍': g=cv2.warpPerspective(g,cv2.getPerspectiveTransform(np.float32([[0,0],[W,0],[W,H],[0,H]]),np.float32([[330,250],[900,250],[1180,840],[20,840]])),(W,H),borderValue=(90,100,110),flags=cv2.INTER_AREA)
        elif t=='拍太遠': s=cv2.resize(g,(420,315),interpolation=cv2.INTER_AREA); g=np.full((H,W,3),(90,100,110),np.uint8); g[290:605,390:810]=s
        elif t=='晃到': q=np.zeros((31,31),np.float32); cv2.line(q,(4,8),(26,22),1,1); g=cv2.filter2D(g,-1,q/q.sum())
        elif t=='很暗': g=np.clip(g*.13+R.normal(0,7,g.shape),0,255).astype(np.uint8)
        elif t=='反光': y,x=np.mgrid[0:H,0:W]; w=np.clip(np.exp(-(((x-y*.55-420)/120.)**2))*.86+np.exp(-(((x-860)**2+(y-280)**2)/150**2))*.86,0,.9)[...,None]; g=(g*(1-w)+255*w).astype(np.uint8)
        else: s=cv2.imdecode(cv2.imencode('.jpg',cv2.resize(g,(300,225),interpolation=cv2.INTER_AREA),[1,22])[1],1); g=cv2.resize(s,(W,H),interpolation=cv2.INTER_CUBIC)
        sv(f'img/拍壞_{z+1}{i+1}.png',g)
# 切成 6 張：框外變淡，壓到上、左（紅線）的不算，壓到下、右（綠線）的算
C={}; M=70
for r in range(4,7):
    for o in E[r-1]:
        g=rd(f"img/橘子_{r}{o['no']}.png")
        for k in range(6):
            X,Y=k%3*400,k//3*450; big=np.full((450+2*M,400+2*M,3),255,np.uint8); x0,y0,x1,y1=max(0,X-M),max(0,Y-M),min(W,X+400+M),min(H,Y+450+M); big[y0-Y+M:y1-Y+M,x0-X+M:x1-X+M]=g[y0:y1,x0:x1]
            m=np.ones(big.shape[:2],bool); m[M:M+450,M:M+400]=False; big[m]=(big[m]*.25+255*.75).astype(np.uint8); a,b,c,d=(M,M),(M+400,M),(M+400,M+450),(M,M+450); cv2.line(big,a,b,(0,0,230),3); cv2.line(big,a,d,(0,0,230),3); cv2.line(big,d,c,(40,150,0),3); cv2.line(big,b,c,(40,150,0),3)
            sv(f"img/小張_{r}{o['no']}{k}.png",cv2.resize(big,None,fx=1.6,fy=1.6,interpolation=cv2.INTER_CUBIC))
            C[f"{r}{o['no']}{k}"]=sum(1 for x,y,q in o['橘'] if (X<x<=X+400 or k%3==0 and x<=X) and (Y<y<=Y+450 or k//3==0 and y<=Y)) if 0 else sum(1 for x,y,q in o['橘'] if (k%3==0 or x-q>X) and (k%3==2 or x-q<=X+400) and (k//3==0 or y-q>Y) and (k//3==1 or y-q<=Y+450))
        assert sum(C[f"{r}{o['no']}{k}"] for k in range(6))==o['數']
Path('exam3.json').write_text(json.dumps(C),encoding='utf-8'); print({k:v['數'] for k,v in Q.items()}); print(max(C.values()),min(C.values()))
