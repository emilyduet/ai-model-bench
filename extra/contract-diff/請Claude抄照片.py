"""請 Claude Code 把照片上的合約抄成文字。先裝好 Claude Code、登入，再把這個檔案和照片（.jpg）放在同一個資料夾。
用法：python 請Claude抄照片.py　→ 對方的版本.txt，再放進「合約找不同」網頁        EmilyDuet · CC BY-NC 4.0"""
import glob,json,shutil,subprocess,sys,time
sys.stdout.reconfigure(encoding='utf-8'); t=time.time(); say=lambda s:print(f'[{time.time()-t:3.0f} 秒] {s}',flush=True)
Q='''把照片上的內容，一個字一個字抄下來。
照片寫什麼就抄什麼，就算看起來寫錯了，也照抄，不要幫我改。
一條（或表格一列）一行，編號、項目、數字、備註都要抄。頁尾和印章不用抄。
看不清楚的字，寫「〔看不清楚〕」，不要猜。
只要回我抄好的文字，不要加別的話。
照片在這個資料夾裡，請打開來看：'''+'、'.join(sorted(glob.glob('*.jpg')))
p=subprocess.Popen([shutil.which('claude'),'-p','--model','opus','--tools','Read','--allowedTools','Read','--setting-sources','','--output-format','stream-json','--verbose'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,encoding='utf-8')
p.stdin.write(Q); p.stdin.close(); say('請 Claude Opus 5.6 抄照片，不告訴它我原本寫什麼')
for l in p.stdout:
    try: x=json.loads(l)
    except ValueError: continue
    if x.get('type')=='assistant':
        for c in x['message']['content']:
            if c.get('type')=='tool_use': say('看照片　'+str(c['input'].get('file_path','')).replace('\\','/').split('/')[-1])
    if x.get('type')=='result':
        say('抄好了，存成 對方的版本.txt'); print(); print(x['result']); open('對方的版本.txt','w',encoding='utf-8').write(x['result'])
