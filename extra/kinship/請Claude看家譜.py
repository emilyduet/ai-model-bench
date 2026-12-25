"""請 Claude Code 看家譜圖，列出每個人要怎麼叫。先裝好 Claude Code、登入，再把這個檔案和 家譜圖.png 放在同一個資料夾。
用法：python 請Claude看家譜.py        EmilyDuet · CC BY-NC 4.0"""
import json,shutil,subprocess,sys,time
sys.stdout.reconfigure(encoding='utf-8'); t=time.time(); say=lambda s:print(f'[{time.time()-t:3.0f} 秒] {s}',flush=True)
Q='''這是我們家的家譜圖（家譜圖.png，請打開來看），紅框那個人是我，我是男生。藍色是男生，粉紅色是女生，名字下面是出生年。
圖上標了編號的人，我要叫他什麼？請用台灣的稱謂。
每一行寫：編號、名字、他跟我中間隔了誰、稱謂。照編號排，不要表格，不要別的話。
如果光看圖有兩種以上的叫法，全部寫出來，並說明要看什麼才能決定。'''
p=subprocess.Popen([shutil.which('claude'),'-p','--model','opus','--tools','Read','--allowedTools','Read','--setting-sources','','--output-format','stream-json','--verbose'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,encoding='utf-8')
p.stdin.write(Q); p.stdin.close(); say('請 Claude Opus 5.6 看家譜圖：這 14 個人，我要叫什麼？')
for l in p.stdout:
    try: x=json.loads(l)
    except ValueError: continue
    if x.get('type')=='assistant':
        for c in x['message']['content']:
            if c.get('type')=='tool_use': say('打開　'+str(c['input'].get('file_path','')).replace('\\','/').split('/')[-1])
    if x.get('type')=='result': say('好了'); print(); print(x['result'])
