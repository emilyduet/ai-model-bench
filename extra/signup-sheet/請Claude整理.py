"""請 Claude Code 整理報名表，並把每一步印出來。先裝好 Claude Code、登入，再把這個檔案、提示詞.txt、報名表.csv 放在同一個資料夾。
用法：python 請Claude整理.py        EmilyDuet · CC BY-NC 4.0"""
import json,shutil,subprocess,sys,time
sys.stdout.reconfigure(encoding='utf-8'); t=time.time(); say=lambda s:print(f'[{time.time()-t:3.0f} 秒] {s}',flush=True)
p=subprocess.Popen([shutil.which('claude'),'-p','--model','opus','--tools','Read,Write,Edit,Bash','--allowedTools','Read,Write,Edit,Bash','--append-system-prompt','每個指令的說明都用繁體中文寫。','--setting-sources','','--output-format','stream-json','--verbose'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,encoding='utf-8')
p.stdin.write(open('提示詞.txt',encoding='utf-8').read()); p.stdin.close(); say('把提示詞交給 Claude Opus 5.6')
for l in p.stdout:
    try: x=json.loads(l)
    except ValueError: continue
    if x.get('type')=='assistant':
        for c in x['message']['content']:
            if c.get('type')!='tool_use': continue
            i=c['input']; n=c['name']; f=str(i.get('file_path','')).replace('\\','/').split('/')[-1]
            say({'Read':f'讀檔案　{f}','Write':f'寫檔案　{f}','Edit':f'修改　　{f}'}.get(n) or '執行　　'+(i.get('description') or n)[:46])
    if x.get('type')=='result': print(); say('做完了'); print(); print(x['result'])
