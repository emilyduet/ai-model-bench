"""AI 寫春聯，程式把關：字數、平仄、重複的字、要放的字，沒過的退回去重寫。
用法：python AI寫春聯.py "牛肉麵店，店名叫好日子" 好日
      （後面兩個字是上聯、下聯的第一個字，可以不給）
需要先裝好 Claude Code（claude 指令）。同一個資料夾要有 tone.json。
EmilyDuet 製作，CC BY-NC 4.0，https://github.com/emilyduet/ai-model-bench"""
import json, re, shutil, subprocess, sys
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
D = json.loads(Path(__file__).with_name('tone.json').read_text(encoding='utf-8'))
KIND = {c: k for k in ('平', '仄', '入', '入仄', '兩') for c in D[k]}
han = lambda s: ''.join(re.findall(r'[\u4e00-\u9fff]', s))

def check(up, down, top, head=''):
    """回傳沒過的地方，空的就是全過"""
    bad = []
    if len(up) != 7 or len(down) != 7: bad.append(f'上下聯要各七個字，現在是 {len(up)} 和 {len(down)} 個')
    if len(top) != 4: bad.append('橫批要四個字')
    if up and KIND.get(up[-1]) in (None, '平'): bad.append(f'上聯最後一個字「{up[-1]}」不是仄聲')
    if down and KIND.get(down[-1]) not in ('平', '兩'): bad.append(f'下聯最後一個字「{down[-1]}」不是平聲')
    same = sorted(set(up) & set(down))
    if same: bad.append('上下聯都用了「' + '、'.join(same) + '」')
    if len(head) == 2 and (up[:1] != head[0] or down[:1] != head[1]): bad.append(f'第一個字要是「{head[0]}」和「{head[1]}」')
    return bad

def ask(q):
    exe = shutil.which('claude')
    if not exe: sys.exit('找不到 claude 指令，請先安裝 Claude Code。')
    r = subprocess.run([exe, '-p', '--tools', '', '--model', 'sonnet', '--setting-sources', ''], input=q, capture_output=True, encoding='utf-8')
    if r.returncode: sys.exit('Claude 沒有回答：' + (r.stderr or r.stdout)[:300])
    return r.stdout

def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    who, head = sys.argv[1], han(sys.argv[2]) if len(sys.argv) > 2 else ''
    base = (f'幫我寫三副不一樣的春聯，要貼在：{who}。上下聯各七個字，橫批四個字，用台灣的正體字，要原創。'
            + (f'上聯第一個字是「{head[0]}」，下聯第一個字是「{head[1]}」。' if len(head) == 2 else '')
            + '上聯最後一個字要是仄聲，下聯最後一個字要是平聲，上下聯不要用到同一個字，同一個位置的詞要相對。'
              '\n一副一行，格式是「上聯｜下聯｜橫批」，不要寫別的。')
    good, note = [], ''
    for n in range(1, 4):
        for line in ask(base + note).splitlines():
            p = [han(x) for x in re.split('[|｜]', line) if han(x)]
            if len(p) != 3: continue
            bad = check(*p, head)
            print(f'第 {n} 次  {p[0]}／{p[1]}（{p[2]}）', '退回：' + '；'.join(bad) if bad else '過關')
            if bad: note += f'\n上次寫的「{p[0]}／{p[1]}」不行：' + '；'.join(bad) + '。'
            elif p not in good: good.append(p)
        if len(good) >= 3: break
    print('\n可以用的：')
    for u, d, t in good: print(f'  右邊（上聯）{u}　左邊（下聯）{d}　橫批 {t}')
    if not good: print('  三次都沒有寫好，換個說法再試一次。')

if __name__ == '__main__': main()
