# -*- coding: utf-8 -*-
"""會議逐字稿：錄音 → 逐字稿（.txt、.srt）→ 待辦事項，全部在自己的電腦上做。

用法：python 會議逐字稿.py 錄音.mp3
      python 會議逐字稿.py 錄音.mp3 --todo      （再請自己電腦上的 AI 整理待辦，要先裝 Ollama 和 qwen3.5:4b）
      python 會議逐字稿.py 錄音.mp3 --simple    （不加任何技巧，拿來比較用）
同一個資料夾放「名詞表.txt」，把人名、公司名、專有名詞寫進去，會準很多。
第一次執行會下載語音模型 Whisper large-v3-turbo，大約 1.6 GB。

EmilyDuet 製作　https://github.com/emilyduet/ai-model-bench　授權 CC BY-NC 4.0
"""
import argparse, json, re, sys, time, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent


def words():
    """讀名詞表，# 開頭的是說明，不算。"""
    p = HERE / "名詞表.txt"
    if not p.exists():
        return ""
    rows = [x.strip() for x in p.read_text(encoding="utf-8-sig").splitlines()]
    return "、".join(x for x in rows if x and not x.startswith("#"))


def load(model):
    from faster_whisper import WhisperModel
    try:                                   # 有 NVIDIA 顯示卡就用顯示卡
        import ctranslate2
        if ctranslate2.get_cuda_device_count():
            return WhisperModel(model, device="cuda", compute_type="float16")
    except Exception as e:
        print("顯示卡不能用，改用處理器：", e)
    return WhisperModel(model, device="cpu", compute_type="int8")


def read(path):
    """讀錄音檔。新版的 av 套件和 faster-whisper 有時候不合，那就自己讀。"""
    from faster_whisper import decode_audio
    try:
        return decode_audio(path)
    except TypeError:
        import av, numpy as np
        rs, buf = av.AudioResampler(format="s16", layout="mono", rate=16000), []
        with av.open(path) as f:
            for frame in f.decode(audio=0):
                buf += [x.to_ndarray().reshape(-1) for x in rs.resample(frame)]
            buf += [x.to_ndarray().reshape(-1) for x in rs.resample(None)]
        return np.concatenate(buf).astype("float32") / 32768


def clock(s):
    ms = int(round(s * 1000))
    return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"


def transcribe(model, audio, simple):
    opt = dict(language="zh", beam_size=5)
    if not simple:
        opt.update(
            vad_filter=True,                     # 1. 沒有人說話的地方先切掉，才不會自己編字
            condition_on_previous_text=False,    # 2. 不要接著上一段往下寫，才不會一直重複
            hotwords="以下是台灣的會議錄音，使用繁體中文。會提到：" + words() + "。",   # 3. 每一段都給名詞表
        )
    segs, info = model.transcribe(read(audio), **opt)
    rows = [(s.start, s.end, re.sub(r"[Ａ-Ｚ�]+", "，", s.text.strip())) for s in segs]   # 標點偶爾會變成怪字
    if not simple:                               # 4. 時間超過錄音長度的，一定是編的，丟掉
        rows = [r for r in rows if r[0] < info.duration - 0.3]
    return rows, info.duration


def ask(prompt):
    body = json.dumps({"model": "qwen3.5:4b", "stream": False, "think": False,
                       "messages": [{"role": "user", "content": prompt}],
                       "options": {"num_ctx": 16384}}).encode()
    req = urllib.request.Request("http://localhost:11434/api/chat", body, {"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req, timeout=1800))["message"]["content"].strip()


def fix(text):
    """請 AI 只改同音字（賈廠商 → 甲廠商）。"""
    return ask(f"這是會議逐字稿，是電腦聽寫的，會有同音字寫錯。會提到：{words()}。\n"
               "請只改寫錯的同音字，其他一個字都不要改，數字和日期不可以改。只輸出改好的逐字稿。\n\n" + text)


def todo(text):
    return ask(f"這是會議逐字稿，是電腦聽寫的，會有同音字寫錯。會提到：{words()}。\n"
               "請列出待辦事項，一項一行，格式：誰｜做什麼｜什麼時候以前。沒有講到時間就寫「沒有說」。\n"
               "最後另外列出「決定不做的事」。不要加會議裡沒有的事。\n\n" + text)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio")
    ap.add_argument("--todo", action="store_true")
    ap.add_argument("--simple", action="store_true")
    ap.add_argument("--model", default="large-v3-turbo")
    a = ap.parse_args()
    if not Path(a.audio).exists():
        sys.exit("找不到檔案：" + a.audio)
    print("名詞表：", words() or "沒有（建議寫一份）")
    t = time.time()
    model = load(a.model)
    print(f"模型準備好了，{time.time()-t:.1f} 秒")
    t = time.time()
    rows, dur = transcribe(model, a.audio, a.simple)
    print(f"錄音 {dur:.0f} 秒，轉完花了 {time.time()-t:.1f} 秒\n")
    text = "\n".join(r[2] for r in rows)
    print(text)
    out = Path(a.audio).with_suffix("")
    Path(f"{out}_逐字稿.txt").write_text(text, encoding="utf-8")
    Path(f"{out}_字幕.srt").write_text(
        "\n".join(f"{i}\n{clock(s)} --> {clock(e)}\n{x}\n" for i, (s, e, x) in enumerate(rows, 1)), encoding="utf-8")
    if a.todo:
        print("\n── 待辦事項（請和錄音再核對一次）──")
        good = fix(text)
        Path(f"{out}_修過同音字.txt").write_text(good, encoding="utf-8")
        r = todo(good)
        print(r)
        print("\n小提醒：散會前把待辦連名字念一次，這一段會準很多。")
        Path(f"{out}_待辦.txt").write_text(r, encoding="utf-8")


if __name__ == "__main__":
    main()
