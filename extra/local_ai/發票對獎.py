# 發票對獎：自己電腦上的免費 AI 只負責抄號碼，對獎交給程式算。照片只傳給自己電腦上的 Ollama。
# EmilyDuet　https://www.youtube.com/channel/UC3T-DiCgDp4_JdcTGE6ZIFQ　CC BY-NC 4.0
# 用法：先裝 Ollama，下載模型 ollama pull qwen3.5:4b，再執行  python 發票對獎.py 照片1.jpg 照片2.jpg
import base64, json, re, sys, urllib.request
from collections import Counter
from pathlib import Path

MODEL = 'qwen3.5:4b'
ASK = ('照片裡有好幾張統一發票，每一張都要抄：期別（例如 115年09-10月）、號碼（兩個英文字母和 8 個數字）。'
       '看不清楚的寫「看不清楚」，沒有的寫「沒有」。只要抄，不用對獎。')
ROW = dict(type='object', properties=dict(期別=dict(type='string'), 號碼=dict(type='string')), required=['期別', '號碼'])
SHAPE = dict(type='object', properties=dict(發票=dict(type='array', items=ROW)), required=['發票'])   # 規定回答的格式，程式才讀得懂
PRIZES = [(8, '頭獎', 200000), (7, '二獎', 40000), (6, '三獎', 10000), (5, '四獎', 4000), (4, '五獎', 1000), (3, '六獎', 200)]


def read(photo):
    """請模型抄一次，回傳 {8 碼號碼: 月份}"""
    body = dict(model=MODEL, think=False, stream=False, format=SHAPE, options=dict(num_ctx=16384, num_predict=3000, temperature=0.3),
                messages=[dict(role='user', content=ASK, images=[base64.b64encode(Path(photo).read_bytes()).decode()])])
    req = urllib.request.Request('http://localhost:11434/api/chat', json.dumps(body).encode(), {'Content-Type': 'application/json'})
    try: rows = json.loads(json.load(urllib.request.urlopen(req, timeout=600))['message']['content'])['發票']
    except (ValueError, KeyError): return {}
    out = {}
    for r in rows:
        m = re.search(r'(\d{1,2})\s*[-~～－至]\s*(\d{1,2})\s*月', r['期別']); num = re.search(r'\d{8}', re.sub(r'\s', '', r['號碼']))
        if num: out[num[0]] = f'{int(m[1]):02d}-{int(m[2]):02d}' if m else ''
    return out


def winning(path):
    """讀中獎號碼.txt：每一期寫【…月】、特別獎、特獎、頭獎"""
    book, key = {}, None
    for line in Path(path).read_text(encoding='utf-8').splitlines():
        m = re.search(r'(\d{1,2})\s*[~～\-]\s*(\d{1,2})\s*月', line) if '【' in line else None
        if m: key = f'{int(m[1]):02d}-{int(m[2]):02d}'; book[key] = {}; continue
        m = re.match(r'(特別獎|特獎|頭獎)[\s　]+([\d\s　]{8,})$', line.strip())
        if m and key: book[key][m[1]] = re.findall(r'\d{8}', m[2])
    return book


def check(month, num, book):
    if month not in book: return '沒有這一期的中獎號碼', 0
    w = book[month]
    if num in w['特別獎']: return '特別獎', 10000000
    if num in w['特獎']: return '特獎', 2000000
    for k, name, money in PRIZES:
        if any(num[-k:] == h[-k:] for h in w['頭獎']): return name, money
    return '沒中', 0


def main():
    photos = sys.argv[1:]
    if not photos: sys.exit('用法：python 發票對獎.py 照片1.jpg 照片2.jpg')
    book, total, count, doubt = winning(Path(__file__).with_name('中獎號碼.txt')), 0, 0, []
    for photo in photos:
        print(f'\n{Path(photo).name}', flush=True)
        tries = [read(photo) for _ in range(3)]   # 抄三次，兩次一樣才算數
        for num in dict.fromkeys(n for t in tries for n in t):
            month, votes = Counter(t[num] for t in tries if num in t).most_common(1)[0]
            if votes < 2: doubt.append(num); continue
            name, money = check(month, num, book); total += money; count += 1
            print(f'  {month or "?":5}  {num}  {name}' + (f'  {money:,} 元' if money else ''), flush=True)
    print(f'\n抄到 {count} 張，一共 {total:,} 元')
    if doubt: print('這幾個號碼抄得不一樣，請自己看：' + '、'.join(doubt))
    print('張數不對的，請看是不是有拍不清楚的。有打買方統編的不能領。')


if __name__ == '__main__':
    main()
