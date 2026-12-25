"""出門前，請 Claude Code 先上官網查那天有沒有開。先裝好 Claude Code、登入。
用法：python 先問公休.py 2027-03-02 屏東海生館 墾丁大街        EmilyDuet · CC BY-NC 4.0"""
import datetime,json,shutil,subprocess,sys,time
sys.stdout.reconfigure(encoding='utf-8'); d=datetime.date.fromisoformat(sys.argv[1]); P=sys.argv[2:]; t=time.time(); say=lambda s:print(f'[{time.time()-t:3.0f} 秒] {s}',flush=True)
day=f'{d.year} 年 {d.month} 月 {d.day} 日（星期{"一二三四五六日"[d.weekday()]}）'
Q=f'''我要在 {day} 去這些地方：{'、'.join(P)}。
先不要排行程。請上每個地方的官網，查那一天有沒有開。
遇到補假、連假隔天，請特別確認。查不到就寫「查不到」，不要用猜的。
每個地方寫三行，不要表格，前後都不要寫別的話，也不要附註：
地點：有開／休館／查不到
　官網寫：（官網上那句話的原文，40 個字以內）
　連結：（官網網址）'''
p=subprocess.Popen([shutil.which('claude'),'-p','--model','sonnet','--tools','WebSearch,WebFetch','--allowedTools','WebSearch,WebFetch','--setting-sources','','--output-format','stream-json','--verbose'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,encoding='utf-8')
p.stdin.write(Q); p.stdin.close(); say(f'請 Claude Sonnet 5.6 先查，{day}有沒有開')
for l in p.stdout:
    try: x=json.loads(l)
    except ValueError: continue
    if x.get('type')=='assistant':
        for c in x['message']['content']:
            if c.get('type')=='tool_use': i=c['input']; say(('搜尋　' if i.get('query') else '打開　')+str(i.get('query') or i.get('url'))[:60])
    if x.get('type')=='result': say('好了'); print(); print(x['result'])
