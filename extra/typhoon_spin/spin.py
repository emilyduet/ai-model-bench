"""量颱風俯視畫面的旋轉方向：光流對中心取力矩。螢幕上逆時針 = 負（y 軸朝下）"""
import cv2,sys,numpy as np
T={'a2_2d':{'opus56_low':(21,25),'opus56_high':(22.5,26),'astra63_high':(22,26),'astra63_max':(22,26),'fable52_high':(24.5,27)},
   'a2n_2d':{'opus56_low':(22,27),'opus56_high':(22.8,26.4),'astra63_low':(18,28),'astra63_high':(21,27)},
   'a2s_2d':{'opus56_low':(21.5,24),'opus56_high':(21.8,26),'astra63_low':(20.8,28),'astra63_high':(21.5,28)}}
OUT={}
for t,D in T.items():
    for c,(a,b) in D.items():
        v=cv2.VideoCapture(f'cap/{t}/{c}.mp4'); W=v.get(3); fps=v.get(5); out=[]
        if not v.isOpened(): print(t,c,'沒有影片'); continue
        for s in np.linspace(a,b,9):
            v.set(1,int(s*fps)); k,f=v.read(); k2,g=v.read()
            if not(k and k2): continue
            f,g=[cv2.cvtColor(cv2.resize(x,(960,540)),6) for x in (f,g)]
            F=cv2.calcOpticalFlowFarneback(f,g,None,.5,4,21,4,7,1.5,0); y,x=np.mgrid[:540,:960]; X,Y=x-480.,y-250.; R=np.hypot(X,Y); m=(R>50)&(R<230)&(np.hypot(F[...,0],F[...,1])>.25)
            q=(X*F[...,1]-Y*F[...,0])/R; out.append((round(float(q[m].mean()),2) if m.sum()>500 else 0, round(float((q[m]<0).mean()*100)) if m.sum()>500 else -1))
        p=np.mean([o[1] for o in out if o[1]>=0]); OUT[f'{t}/{c}']='逆' if p>60 else '順' if p<40 else '?'
        print(t,c,OUT[f'{t}/{c}'],'逆時針比例%',[o[1] for o in out],'平均',round(np.mean([o[0] for o in out]),2))
import json; json.dump(OUT,open('extra_test/spin.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
