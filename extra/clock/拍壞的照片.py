"""拍照狀況：python photo.py → exam.json 加「拍照」，img/拍照_1..3.png（電腦模擬 8 種拍壞的狀況）。mvfx_venv 跑"""
import json,random,subprocess,sys,cv2,numpy as np; from pathlib import Path; from PIL import Image,ImageDraw,ImageFont
K=['斜著拍','很遠','晃到','很暗','反光','畫質很差','從下面往上拍','深色花俏鐘']; E=json.loads(Path('exam.json').read_text(encoding='utf-8')); F=ImageFont.truetype('C:/Windows/Fonts/msjhbd.ttc',34)
def ok(h,m): d=abs((h%12*30+m/2)-m*6)%360; return min(d,360-d)>14 and m%5
for r,e in enumerate(E):
    R=random.Random(9100+r*53); k=K[:]; R.shuffle(k); hs=R.sample(range(1,13),8); A=[]
    for i,x in enumerate(k):
        while 1:
            m=R.randrange(3,58)
            if ok(hs[i],m): break
        A.append(dict(no=i+1,類=x,時=hs[i],分=m))
    e['拍照']=A
Path('exam.json').write_text(json.dumps(E,ensure_ascii=False,indent=1),encoding='utf-8'); Path('_ph').mkdir(exist_ok=True)
subprocess.run(['node','photo.js'],check=True)
def persp(g,s): return cv2.warpPerspective(g,cv2.getPerspectiveTransform(np.float32([[0,0],[800,0],[800,800],[0,800]]),np.float32(s)),(800,800),borderValue=(196,184,170),flags=cv2.INTER_AREA)
for r,e in enumerate(E):
    R=np.random.default_rng(77+r); S=Image.new('RGB',(1880,1000),'#e9edf1'); D=ImageDraw.Draw(S)
    for a in e['拍照']:
        g=cv2.imdecode(np.fromfile(f"_ph/{r+1}_{a['no']}.png",np.uint8),1); t=a['類']; H=800
        if t=='斜著拍': g=persp(g,[[250,60],[600,190],[600,610],[250,740]])
        elif t=='從下面往上拍': g=persp(g,[[230,250],[570,250],[740,580],[60,580]])
        elif t=='很遠': z=cv2.resize(g,(120,120),interpolation=cv2.INTER_AREA); g=np.full((800,800,3),(196,184,170),np.uint8); g[330:450,350:470]=z
        elif t=='晃到': q=np.zeros((41,41),np.float32); cv2.line(q,(4,12),(36,29),1,1); g=cv2.filter2D(g,-1,q/q.sum())
        elif t=='很暗': g=np.clip(g*.13+R.normal(0,7,g.shape),0,255).astype(np.uint8)
        elif t=='反光':
            y,x=np.mgrid[0:H,0:H]; w=np.exp(-(((x-y*.55-230)/120.)**2))*.93+np.exp(-(((x-560)**2+(y-250)**2)/130**2))*.9; w=np.clip(w,0,.96)[...,None]; g=(g*(1-w)+255*w).astype(np.uint8)
        elif t=='畫質很差': z=cv2.resize(g,(96,96),interpolation=cv2.INTER_AREA); z=cv2.imdecode(cv2.imencode('.jpg',z,[1,18])[1],1); g=cv2.resize(z,(800,800),interpolation=cv2.INTER_CUBIC)
        im=Image.fromarray(cv2.cvtColor(g,cv2.COLOR_BGR2RGB)).resize((440,440),Image.LANCZOS); i=a['no']-1; X,Y=20+i%4*465,20+i//4*485; S.paste(im,(X,Y+40)); D.text((X+6,Y-4),str(a['no']),fill='#1d2733',font=F)
    S.save(f'img/拍照_{r+1}.png')
for e in E: print([(a['類'],f"{a['時']}:{a['分']:02d}") for a in e['拍照']])
