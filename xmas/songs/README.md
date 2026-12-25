# 聖誕點唱機：20 首原創台灣聖誕歌

**打開就能聽、跟著唱：https://emilyduet.github.io/ai-model-bench/xmas/songs/**

垃圾車來了，聖誕老人剛好降落在後面；雪橇壞了，只好騎機車，還要兩段式左轉。每一首都有自己的故事、曲風和畫面。

- 點一首，歌詞會跟著亮；可以下載 MP3 和直接看影片
- 影片播放清單：https://www.youtube.com/playlist?list=PLTxeIRQILcX8

| 歌 | 曲風 | 畫面怎麼做 | 影片 |
|---|---|---|---|
| 垃圾車來了 | 斯卡 | AI 畫圖＋本機動畫 | [看影片](https://www.youtube.com/shorts/pYwdJDhJRFo) |
| 貓咪與聖誕樹 | 交響金屬 | AI 畫圖＋本機動畫 | [看影片](https://www.youtube.com/shorts/yoUngf_Wf6o) |
| 兩段式左轉 | 衝浪搖滾 | AI 畫圖＋本機動畫 | [看影片](https://www.youtube.com/shorts/4ARZ1v0UcI4) |
| 又是馬克杯 | 流行龐克 | AI 畫圖＋本機動畫 | [看影片](https://www.youtube.com/shorts/krXvHiE6bN4) |
| 像素聖誕 | 8-bit 電玩 | 全部寫程式 | [看影片](https://www.youtube.com/shorts/7giS_7g5mTs) |
| 麋鹿請假單 | 迪斯可放克 | AI 畫圖＋本機動畫 | [看影片](https://www.youtube.com/shorts/ks1bsISHf1Q) |
| 聖誕火鍋 | 嘻哈 | AI 畫圖＋本機動畫 | [看影片](https://www.youtube.com/shorts/9ID8ZDaxcoo) |
| 薑餅人不要吃我 | 洛卡比里 | AI 畫圖＋本機動畫 | [看影片](https://www.youtube.com/shorts/azc0CNxUaWE) |
| 掃地機器人的平安夜 | 電子搖擺 | 全部寫程式 | [看影片](https://www.youtube.com/shorts/Q3JrlYElack) |
| 爸爸的鬍子是棉花 | 兒歌 | 全部寫程式 | [看影片](https://www.youtube.com/shorts/x499lxDjwew) |
| 十個聖誕英文單字 | 英文兒歌 | AI 貼紙圖＋寫程式 | [看影片](https://www.youtube.com/shorts/4QJO7bvDASI) |
| 十二生肖聖誕派對 | 派對兒歌 | AI 貼紙圖＋寫程式 | [看影片](https://www.youtube.com/shorts/STlvitUaq6E) |
| 十國聖誕快樂 | 世界流行 | 全部寫程式 | [看影片](https://www.youtube.com/shorts/i_6osn5W4KA) |
| 發票中兩百 | City Pop | 全部寫程式 | [看影片](https://www.youtube.com/shorts/2ciAy-SeK4M) |
| 雪人在墾丁 | 雷鬼 | AI 畫圖＋本機動畫 | [看影片](https://www.youtube.com/shorts/P_L6_X0bXKw) |
| 阿公的收音機 | 老派搖擺 | AI 畫圖＋本機動畫 | [看影片](https://www.youtube.com/shorts/-0DAs_Lrb0Q) |
| 一個人的便利商店 | 深夜 lo-fi | AI 畫圖＋本機動畫 | [看影片](https://www.youtube.com/shorts/Dx7Tbhpvi_A) |
| 平安夜外送 | 抒情 R&B | AI 畫圖＋本機動畫 | [看影片](https://www.youtube.com/shorts/aUE0JYlaUas) |
| 最後一盞燈 | 鋼琴抒情 | 全部寫程式 | [看影片](https://www.youtube.com/shorts/-GqXHXS9gxk) |
| 八音盒 | 搖籃曲 | 全部寫程式 | [看影片](https://www.youtube.com/shorts/pcQdHwNDix0) |

## 怎麼做的

1. **歌詞**：Claude Opus 5.6 寫的，全部原創。
2. **唱歌和配樂**：[ACE Music](https://acemusic.ai) v1 Flash，在自己的電腦上產生（RTX 5090）。每首至少做兩個版本，再用語音辨識聽寫，選漏字最少的那一版；三首漏了句子，重做過。
3. **畫面**：11 首由 OpenAI 的 gpt-image-2.6 畫分鏡，再用 MiniMax H3 在自己的電腦上動起來。另外 9 首是寫程式做的動畫（2D 畫布或 three.js），其中兩首的角色貼紙圖也是 gpt-image-2.6 畫的。
4. **字幕**：語音辨識抓每個字的時間，再對回原本的歌詞。

想自己做一首，看這份步驟：[做 MV 的完整教學](../how/)。

## 要知道的缺點

- 歌聲是 AI 生成的，有幾個字含糊，請以歌詞為準。〈十國聖誕快樂〉的德文和荷蘭文最不清楚。
- 〈發票中兩百〉的發票號碼是編的；〈兩段式左轉〉是搞笑歌，實際規定請看現場標誌。

## 歌詞和曲風文字

「曲風文字」就是給唱歌模型的那一段，可以直接拿去改。

<details><summary>垃圾車來了</summary>

曲風文字（58 秒）：

```text
Fast funny Mandarin ska song, cheeky young male lead vocal with crowd shouts, trumpet and trombone riffs, offbeat guitar, sleigh bells, tuba, 152 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
叮叮噹 叮叮噹 巷口有音樂
阿嬤拖鞋 沒穿好 提著就衝
隔壁阿伯 手裡一包 跑得比風快
聖誕老人 剛落地 嚇了一大跳

[Chorus]
等一下 等一下 我還沒有倒
廚餘這桶 回收那包 全都放上來
等一下 等一下 你先不要跑
麋鹿揹著 十二包 眼淚掉下來

[Verse 2]
老人說 我是送禮物 不是垃圾車
阿嬤說 年輕人 你今天比較早

[Outro]
禮物留下 垃圾帶走
明天同一個時間 記得再來
```

</details>

<details><summary>貓咪與聖誕樹</summary>

曲風文字（58 秒）：

```text
Epic symphonic metal song in Mandarin, dramatic operatic female lead vocal, choir, distorted guitars, double kick drums, orchestra strings, church bells, over the top and comedic, 150 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
三個小時 掛好燈泡 掛好金色球
星星放上 最高地方 終於完成了
轉身倒水 只有三秒 背後靜悄悄
兩顆眼睛 從樹裡面 慢慢亮起來

[Chorus]
倒下來了 倒下來了 我的聖誕樹
喵 喵 喵 喵 牠還在上面
倒下來了 倒下來了 滿地的球球
喵 喵 喵 喵 牠說不是我

[Outro]
算了算了 躺著也很漂亮
明年掛在 天花板上
```

</details>

<details><summary>兩段式左轉</summary>

曲風文字（58 秒）：

```text
Mandarin surf rock song, playful male lead vocal, twangy reverb guitar, driving drums, sleigh bells, group backing vocals, 144 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
雪橇壞了 借來一台 小小的機車
麋鹿後座 抱著禮物 安全帽歪歪
導航說 前面路口 左轉就會到
老人一轉 警察伯伯 慢慢吹哨子

[Chorus]
兩段式左轉 兩段式左轉
先到對面 等綠燈 不要太心急
兩段式左轉 兩段式左轉
聖誕快樂 也要有 駕照給我看

[Verse 2]
老人翻遍 大紅袋子 找不到駕照
麋鹿舉手 我有我有 去年剛考過

[Outro]
換你騎 換我抱 慢慢騎回家
兩段式左轉 平安到你家
```

</details>

<details><summary>又是馬克杯</summary>

曲風文字（58 秒）：

```text
Energetic Mandarin pop punk song, young male lead vocal, power chords, fast drums, gang vocals in the chorus, sleigh bells, 170 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
交換禮物 三百塊錢 我用心準備
抽到一個 方方盒子 心裡有預感
輕輕搖搖 聽聽聲音 拜託不要是
打開一看 一隻熊熊 在對我微笑

[Chorus]
又是馬克杯 又是馬克杯
家裡已經 有十八個 一個人喝水
又是馬克杯 又是馬克杯
明年換我 包起來 送給下一位

[Verse 2]
隔年聚餐 又抽到了 方方的盒子
打開一看 那隻熊熊 你怎麼回來

[Outro]
又是馬克杯 我們回家吧
```

</details>

<details><summary>像素聖誕</summary>

曲風文字（58 秒）：

```text
Mandarin chiptune 8-bit video game pop song, cute energetic female lead vocal, square wave melody, arpeggios, fast electronic drums, 160 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
按下開始 只有三條命 準備出發
跳過煙囪 躲開雪球 吃到金幣
第二關是 夜市大道 敵人都很香
吃太飽了 跳不起來 少一條命

[Chorus]
再來一次 再來一次 不要關機
禮物還有 九十九個 沒有送到
再來一次 再來一次 你最可以
最後魔王 是鬧鐘 明天要上班

[Outro]
破關畫面 只有一行字
謝謝你 陪我玩
```

</details>

<details><summary>麋鹿請假單</summary>

曲風文字（60 秒）：

```text
Mandarin funk disco song, charismatic deep male lead vocal, slap bass, wah guitar, brass section, disco strings, claps, sleigh bells, 116 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
十二月的 二十四號 我想請個假
理由寫上 鼻子過敏 一直亮紅燈
老闆看看 摸摸鬍子 說我再想想
代理人要 會飛會拉 不怕高的人

[Chorus]
我要請假 我要請假 我是一隻鹿
一年上班 只有一天 剛好是今天
我要請假 我要請假 准不准一句話
老闆蓋章 退回重寫 理由不成立

[Verse 2]
好啦好啦 上班就上班 鼻子點亮了
飛到一半 老闆偷偷 塞給我紅包

[Outro]
明年請假 我提早說
提早三百 六十四天
```

</details>

<details><summary>聖誕火鍋</summary>

曲風文字（60 秒）：

```text
Mandarin hip hop song, confident playful male rapper with sung group chorus, boom bap drums, funky bass, brass hits, erhu riff, 96 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
別人家的 聖誕大餐 是一隻火雞
我們家的 聖誕大餐 是一鍋紅湯
高麗菜先 玉米切段 豆腐放旁邊
肉片七秒 數到七 筷子要快一點

[Chorus]
滾滾滾 滾起來 聖誕火鍋
燙燙燙 吹一吹 全家一鍋
滾滾滾 滾起來 聖誕火鍋
誰把我的 魚丸 夾走了

[Outro]
火雞坐在 我的旁邊
牠說還好 你們吃火鍋
```

</details>

<details><summary>薑餅人不要吃我</summary>

曲風文字（58 秒）：

```text
Mandarin rockabilly song, energetic comedic male lead vocal, slapping double bass, twang guitar, honky tonk piano, hand claps, 164 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
烤箱叮了 門一打開 香味跑出來
薑餅先生 動動手腳 跳下了烤盤
他對孩子 敬個禮說 早安你好嗎
孩子張開 大大嘴巴 啊

[Chorus]
不要吃我 不要吃我 我還沒穿褲子
不要吃我 不要吃我 我還沒有結婚
不要吃我 不要吃我 旁邊那個比較甜
餅乾同學 全部轉頭 你說什麼

[Verse 2]
孩子笑了 拿出糖霜 幫他畫西裝
糖果當作 小小扣子 牽來薑餅新娘

[Outro]
新郎新娘 請入場
配一杯 熱牛奶
```

</details>

<details><summary>掃地機器人的平安夜</summary>

曲風文字（60 秒）：

```text
Mandarin electro swing song, cute sweet female lead vocal, swing brass samples, clarinet, bouncy electronic beat, vinyl crackle, jingle bells, 124 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
大家睡了 只剩下我 小小的輪子
今天任務 特別重要 我要送禮物
把糖果紙 推到床邊 當作小星星
把貓載著 繞過桌腳 牠是我的鹿

[Chorus]
嗡嗡嗡 轉個彎 撞到桌子不痛
嗡嗡嗡 再轉彎 撞到牆壁不痛
嗡嗡嗡 往前走 前面是樓梯
嗡 嗡 嗡 差一點點

[Verse 2]
天快亮了 電快沒了 找不到回家路
主人把我 輕輕抱起 放回充電座

[Outro]
辛苦了 小聖誕老人
晚安 聖誕快樂
```

</details>

<details><summary>爸爸的鬍子是棉花</summary>

曲風文字（60 秒）：

```text
Adorable Mandarin children song, cute little girl lead vocal with kids choir, ukulele, glockenspiel, recorder, hand claps, warm and funny, 112 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
今年聖誕老人 來到我們家
他的眼鏡 很眼熟 跟爸爸一樣
他的襪子 破一個洞 跟爸爸一樣
一打噴嚏 鬍子飛走 跟爸爸一樣

[Chorus]
噓 噓 噓 我都知道
可是我不說 因為他好努力
噓 噓 噓 假裝不知道
抱抱他說 謝謝聖誕老人

[Outro]
爸爸回來 滿頭大汗
我說你錯過了 他好帥喔
```

</details>

<details><summary>十個聖誕英文單字</summary>

曲風文字（64 秒）：

```text
Catchy bilingual English and Mandarin kids learning song, bright cheerful female teacher vocal with children echo, xylophone, claps, bouncy bass, 120 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
Santa Santa 聖誕老人
Reindeer Reindeer 是麋鹿
Snowman Snowman 是雪人
Stocking Stocking 聖誕襪
Present Present 是禮物

[Verse 2]
Chimney Chimney 是煙囪
Candle Candle 是蠟燭
Angel Angel 是天使
Turkey Turkey 是火雞
Sleigh Sleigh 是雪橇

[Chorus]
十個單字 唱一遍 你就記起來
One more time One more time
Merry Christmas
```

</details>

<details><summary>十二生肖聖誕派對</summary>

曲風文字（58 秒）：

```text
Festive Mandarin children party song, cheerful female lead vocal with kids choir, Chinese drums and gongs mixed with sleigh bells, suona and brass, bouncy, 128 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
老鼠送來 一顆花生 牛搬來沙發
老虎負責 切蛋糕 兔子吹氣球
龍把蠟燭 一口點亮 蛇當作彩帶
馬和羊 帶著猴子 跳上了餐桌

[Chorus]
十二個朋友 一個都不能少
擠一擠 抱一抱 拍一張大合照
十二個朋友 一個都不能少
誰還沒到 數一數 雞 狗 豬

[Outro]
雞說 早安 天亮了
小豬說 蛋糕我吃完了
```

</details>

<details><summary>十國聖誕快樂</summary>

曲風文字（64 秒）：

```text
Cheerful world pop Christmas song, bright friendly female lead vocal, multilingual, group choir, accordion, hand claps, ukulele, sleigh bells, 118 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
英國說 Merry Christmas
法國說 Joyeux Noël
西班牙 Feliz Navidad
德國說 Frohe Weihnachten

[Verse 2]
義大利 Buon Natale
荷蘭說 Vrolijk kerstfeest
葡萄牙 Feliz Natal
日本說 メリークリスマス
韓國說 메리 크리스마스

[Chorus]
全世界 同一天 說一樣的話
台灣說 聖誕快樂
全世界 同一天 說一樣的話
你也說 聖誕快樂
```

</details>

<details><summary>發票中兩百</summary>

曲風文字（62 秒）：

```text
Mandarin city pop song, smooth stylish female lead vocal, funky slap bass, shimmering synths, disco drums, saxophone solo, night city mood, 112 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
今年聖誕 沒有大餐 沒有交換禮物
打開抽屜 厚厚一疊 一張一張對
頭獎不是 二獎不是 心跳慢慢停
最後三個 數字對上 我跳了起來

[Chorus]
發票中兩百 發票中兩百
這是今年 最好的 聖誕禮物
發票中兩百 發票中兩百
請你喝杯 珍珠奶茶 加一份雞排

[Outro]
結帳一看 兩百一十
沒關係 聖誕快樂
```

</details>

<details><summary>雪人在墾丁</summary>

曲風文字（60 秒）：

```text
Relaxed Mandarin reggae song, warm laid-back male vocal, offbeat guitar skank, deep bass, steel drums, ukulele, ocean mood, 88 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
北方來的 小小雪人 戴上太陽眼鏡
聽說台灣 冬天也有 暖暖的沙灘
走到海邊 才兩分鐘 鼻子掉下來
胡蘿蔔被 一隻海鷗 叼著就飛走

[Chorus]
慢慢融化 慢慢融化 沒有關係啦
變成一灘 涼涼的水 陪你看夕陽
慢慢融化 慢慢融化 不要為我哭
明年冬天 山上下雪 我們再見面

[Outro]
請把我裝進 你的水壺裡
帶我去看 更遠的地方
```

</details>

<details><summary>阿公的收音機</summary>

曲風文字（64 秒）：

```text
Vintage 1950s Mandarin big band waltz swing ballad, nostalgic crooner male vocal, muted trumpet, clarinet, upright bass, brushed drums, warm old radio sound, 92 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
阿公的收音機 只有一個台
每年今天 會唱一首 很老的歌
他說那年 在舞會上 遇見一個人
她穿紅裙 踩到了他 新買的皮鞋

[Chorus]
再跳一支舞 再跳一支舞
腳慢一點 沒有關係 我牽著你
再跳一支舞 再跳一支舞
頭髮白了 你還是 那年的你

[Outro]
阿嬤笑他 你又踩到我
收音機沙沙沙 聖誕快樂
```

</details>

<details><summary>一個人的便利商店</summary>

曲風文字（64 秒）：

```text
Mandarin lo-fi R&B song, soft intimate female vocal, mellow electric piano, dusty drums, vinyl crackle, warm bass, late night cozy mood, 80 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
十二點的 便利商店 燈光白白的
一杯熱茶 一顆茶葉蛋 一個人過節
窗邊有個 不認識的人 也是一個人
他的桌上 也有一杯 冒煙的熱茶

[Chorus]
聖誕快樂 陌生的人
我們沒有說話 點一點頭
聖誕快樂 今晚的人
原來一個人 也不是一個人

[Outro]
店員偷偷 放了一首歌
門開了 叮咚 歡迎光臨
```

</details>

<details><summary>平安夜外送</summary>

曲風文字（64 秒）：

```text
Emotional Mandarin R&B ballad, tender soulful male vocal, soft piano, warm electric guitar, gentle beat, strings swell in the chorus, rain mood, 76 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
雨下整晚 手機又響 還有最後一單
八樓沒有 電梯的家 慢慢走上去
門打開了 小小女孩 穿著紅襪子
她說叔叔 你是不是 聖誕老人

[Chorus]
我說我不是 我只是路過
雨衣也是紅的 只是有點濕
她把糖果 放進我手裡
說聖誕老人 也要有禮物

[Outro]
最後一單 送到自己家
燈還亮著 有人在等我
```

</details>

<details><summary>最後一盞燈</summary>

曲風文字（68 秒）：

```text
Heartfelt Mandarin piano ballad, warm sincere female vocal, solo piano then strings and soft choir, intimate and moving, 72 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
這條巷子 一盞一盞 燈都睡著了
只有三樓 還亮著一盞 小小的黃
媽媽坐著 電視沒關 飯菜蓋好了
她說沒有 在等誰 只是還不睏

[Chorus]
最後一盞燈 是為你留的
不管多晚 不管多遠
推開門 有人說 你回來啦
這就是我 最想要的禮物

[Outro]
燈關了 天也快亮了
聖誕快樂 早點睡
```

</details>

<details><summary>八音盒</summary>

曲風文字（66 秒）：

```text
Gentle Mandarin lullaby, soft breathy female vocal, music box melody, celesta, light strings, very quiet and slow, sleepy winter night, 66 BPM, very clear Mandarin pronunciation, 4/4, original song
```

歌詞：

```text
[Verse]
轉三圈 放開手 雪慢慢落下
小小的 跳舞人 轉呀轉不停
今天的 委屈都 放進盒子裡
今天的 煩惱都 蓋上小被子

[Chorus]
睡吧睡吧 聖誕夜很長
有人替你 看著星星
睡吧睡吧 音樂慢下來
夢裡有雪 不會冷

[Outro]
一圈 半圈 停
晚安
```

</details>

授權：[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hant)，可以分享和改作，請標示 [EmilyDuet](https://www.youtube.com/channel/UC3T-DiCgDp4_JdcTGE6ZIFQ) 並附上連結，不可以商業使用。
