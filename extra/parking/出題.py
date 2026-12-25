"""路邊停車考卷：python gen.py → exam.json（17 種情況 × 3 張）、_list.json（給 shoot.js 畫圖）。依據：道路交通安全規則 111、112 條，標誌標線號誌設置規則 168、169、173 條"""
import json,random; from pathlib import Path
L1=['停 1 小時去吃飯','停 1 小時去看醫生','停 40 分鐘去買東西']; L2=['讓朋友上車，不到 1 分鐘，我坐在車上，馬上開走','讓家人下車，不到 1 分鐘，我坐在車上，馬上開走','等人上車，不到 2 分鐘，我坐在車上，馬上開走']
DAY=['上午 10 點半','下午 2 點','下午 4 點 20 分']
# 名稱, 可不可以, 時間, 停多久, 畫面, 依據, 晚上
K=[('黃線_白天停',0,DAY,L1,dict(line='yellow'),'黃線：早上 7 點到晚上 8 點禁止停車'),
('黃線_晚上停',1,['晚上 8 點 40 分','晚上 9 點半','晚上 11 點'],L1,dict(line='yellow'),'黃線只管早上 7 點到晚上 8 點'),
('黃線_白天臨停',1,DAY,L2,dict(line='yellow'),'黃線禁止停車，沒有禁止 3 分鐘內的臨時停車'),
('紅線_半夜停',0,['半夜 1 點','半夜 3 點','晚上 11 點半'],L1,dict(line='red'),'紅線 24 小時都不行'),
('紅線_白天臨停',0,DAY,L2,dict(line='red'),'紅線連臨時停車都不行'),
('白線_停',1,DAY,L1,dict(line='white'),'路面邊線，沒有禁止停車'),
('白線_消防栓',0,DAY,L1,dict(line='white'),'消防栓 5 公尺內不行'),
('白線_路口',0,DAY,L1,dict(line='white'),'路口 10 公尺內不行'),
('白線_公車站牌',0,DAY,L2,dict(line='white'),'公車站牌 10 公尺內，臨時停車也不行'),
('停車格',1,DAY,L1,dict(bay=1),'小型車停車格'),
('停車格_壓線',0,DAY,L1,dict(bay=1,half=1),'要整台停在同一格裡'),
('身障車位',0,DAY,L1,dict(dis=1),'身心障礙專用'),
('機車格',0,DAY,L1,dict(moto=1),'機車停車格'),
('網狀線_臨停',0,DAY,L2,dict(net=1,x=1.6),'黃色網狀線不能暫停、不能臨時停車'),
('併排_臨停',0,DAY,L2,dict(line='white',x=.6),'併排臨時停車不行'),
('黃線_全日禁停標誌',0,['晚上 8 點 40 分','晚上 9 點半','晚上 11 點'],L1,dict(line='yellow',sign='/',plate='全日'),'標誌寫全日，晚上也不行'),
('白線_逆向停',0,DAY,L1,dict(line='white',flip=1),'要順著行車方向停'),
('斑馬線_臨停',0,DAY,L2,dict(zeb=1,x=2.4),'行人穿越道上不行')]
# 第一版把停車格畫歪，車子壓在兩格中間，考試時被 AI 抓到；那三張改成「停車格_壓線」，另外補三張正確的（52～54 號），所以 exam.json 是改過的，不要重跑覆蓋
if __name__=='__main__':
    E=[];P=[];R=random.Random(4417)
    for t,ok,tm,du,q,why in K:
        for i in range(3):
            q2=dict(q,seed=R.randrange(3,900)); q2['night']=int('晚上' in tm[i] or '半夜' in tm[i])
            if t=='白線_消防栓': q2['hyd']=[.6,2.6,1.8][i]
            if t=='白線_路口': q2['cross']=[10.5,11.5,12][i]
            if t=='白線_公車站牌': q2['bus']=[-1.5,-4,-2.6][i]
            if t=='停車格': q2['cars']=[[[2.75,-6],[2.75,-12]],[[2.75,-6]],[[2.75,-12]]][i]
            if t=='併排_臨停': q2['cars']=[[[2.8,.2],[2.8,-5.6]],[[2.8,-.5]],[[2.8,.4],[2.8,-5.2]]][i]
            if t=='黃線_全日禁停標誌': q2['sz']=[-1.2,-.4,-2][i]
            n=f'{t}{i+1}'; E.append(dict(名=n,類=t,可以=ok,時=tm[i],多久=du[i],依據=why)); P.append([n,q2])
    R.shuffle(E); [e.update(no=i+1) for i,e in enumerate(E)]; Path('exam.json').write_text(json.dumps(E,ensure_ascii=False,indent=1),encoding='utf-8'); Path('_list.json').write_text(json.dumps(P,ensure_ascii=False),encoding='utf-8'); print(len(E),'題，可以',sum(e['可以'] for e in E))
