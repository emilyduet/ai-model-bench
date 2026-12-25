# 5 個步驟，用 AI 做一支聖誕 MV

〈台灣沒有煙囪〉的每一步，提示詞都在這裡，可以直接抄、改成你自己的故事。影片版：https://youtu.be/qXXzTrnctvA 。歌、遊戲、繪本、桌布：https://emilyduet.github.io/ai-model-bench/xmas/

![四個角色的定裝照](img/sheet.jpg)

| 步驟 | 用什麼 | 花多久（NVIDIA RTX 5090，32 GB） |
|---|---|---|
| 1 歌詞 | Claude Opus 5.6 | 聊天 |
| 2 做歌 | ACE Music v1 Flash | 8 首歌＋2 段配樂，8 分鐘（含載入） |
| 3 畫圖 | Qwen-Image 2.1 | 一張大約 15 秒 |
| 4 讓圖動起來 | MiniMax H3 | 一段 5～7 秒，等 72～104 秒 |
| 5 剪接、跳舞的舞台 | Claude Code、three.js、ffmpeg | 程式在 [dance](../dance/) |

沒有這種顯示卡：畫圖可以用 ChatGPT，唱歌和動畫找網頁版服務，先看免費幾次、能不能公開用。

## 1 歌詞

可以這樣跟 AI 說（整理過的說法，歌詞是 Claude 直接寫的）：

> 幫我寫一首聖誕歌，兩分鐘以內。一句 7 到 10 個字，唱得完。副歌重複兩次，小朋友聽一次就會。副歌裡放兩個跳舞的動作。故事發生在（你家附近），要好笑，最後很溫暖。用 [Verse 1]、[Pre-Chorus]、[Chorus] 分段。

這是我們最後用的歌詞：

```
[Intro]
鈴鈴鈴 鈴鈴鈴

[Verse 1]
聖誕老人飛到台灣
繞了三圈 找不到煙囪
鐵窗卡住他的大肚子
麋鹿在水塔旁邊吹風

[Pre-Chorus]
阿嬤打開窗戶笑著說
門沒有鎖 進來坐

[Chorus]
台灣沒有煙囪 沒關係
禮物放陽台 我們愛你
左邊跳一跳 右邊轉一圈
拍拍手 一起說 聖誕快樂

[Verse 2]
火雞連夜逃到嘉義
以為這裡 最安全
抬頭看見一塊招牌
火雞肉飯 開到半夜

[Pre-Chorus]
快跑快跑 咕嚕咕嚕
快跑快跑 咕嚕咕嚕

[Chorus]
台灣沒有煙囪 沒關係
熱湯喝一碗 再飛上去
左邊跳一跳 右邊轉一圈
拍拍手 一起說 聖誕快樂

[Chorus]
台灣沒有煙囪 沒關係
明年走大門 我等你
左邊跳一跳 右邊轉一圈
拍拍手 一起說 聖誕快樂

[Outro]
聖誕快樂
```

## 2 做歌

同一份歌詞，換三種曲風，一共做 8 首。再用聽寫軟體 Whisper 聽一遍，和歌詞比，挑對上最多的那一首（86%；最差的只有 52%）。曲風是這樣寫的：

- **親子版（用這個）**：`Playful Mandarin Christmas party song for the whole family, warm friendly female vocal with children choir in the chorus, very clear pronunciation, jingle bells percussion, claps, bouncy bass, accordion and brass, bright and silly, 120 BPM, 4/4`
- **流行版**：`Upbeat Mandarin Christmas pop dance song, bright cheerful young female lead vocal, very clear pronunciation, catchy sing-along chorus with a group of friends singing, sleigh bells, hand claps, punchy drums, brass stabs, ukulele, piano, funny and warm, 124 BPM, 4/4`
- **City Pop**：`Mandarin city pop Christmas dance track, sweet female vocal, very clear pronunciation, funky bass, sleigh bells, claps, synth brass, disco drums, joyful chorus with backing vocals, 122 BPM, 4/4`

不要指名模仿哪一位歌手。

## 3 畫角色

先畫定裝照，之後每一張圖都把它附上去：

> 高品質 3D 動畫電影畫面，柔和的電影光、細緻的布料和羽毛質感、暖黃色窗光配深藍色夜空，畫面乾淨，下著小雪的聖誕夜。四個角色的定裝照，並排站在純淺灰色背景前，全身、正面、間隔分開：第一個是聖誕老人：矮胖圓滾滾、紅色絨布衣服白色毛邊、大大的白鬍子、紅鼻子、短手短腿、大肚子、黑色靴子；第二個是火雞：圓滾滾的深棕色身體、紅橘黃三層的扇形大尾巴、紅色肉垂、黃色嘴巴、細長的腳、大大的眼睛、頭上戴一頂小小的紅色聖誕帽；第三個是麋鹿：淺棕色、紅鼻子、鹿角上掛著彩色小燈泡、圍著綠色圍巾，用兩隻腳站著；第四個是阿嬤：灰色捲髮包頭、圓框眼鏡、大紅花布上衣、米色圍裙、藍白拖，笑得很慈祥。沒有任何文字。

再畫每一個鏡頭。前面都加上「參考圖一裡的角色長相要完全一樣。」和風格：「高品質 3D 動畫電影畫面，柔和的電影光、細緻的布料和羽毛質感、暖黃色窗光配深藍色夜空，畫面乾淨，下著小雪的聖誕夜」。

### 飛過屋頂

圖：遠景俯瞰，畫面裡只有一隻麋鹿、一個聖誕老人。聖誕老人坐著木雪橇，前面由唯一的一隻紅鼻子麋鹿拉著，飛過台灣舊城區密密麻麻的公寓頂樓，到處是銀色不鏽鋼水塔、鐵皮屋頂和天線，遠方有城市燈光，完全沒有煙囪。聖誕老人拿著地圖一臉困惑

動起來：`Wide aerial shot. Santa in a wooden sleigh pulled by a red-nosed reindeer glides forward over snowy Taiwanese rooftops with steel water tanks. Santa scratches his head and looks at a map, turning his head left and right. Snow falls, camera slowly tracks alongside.`

### 卡在鐵窗

圖：中景，老公寓三樓外牆的白色鐵窗花，聖誕老人的大肚子卡在鐵窗的小開口裡，上半身在外面，雙手撐著鐵窗，臉漲紅、表情好笑又慌張，旁邊有冷氣機和盆栽，窗戶透出暖黃燈光

動起來：`Medium shot. Santa is stuck by his big belly in an old apartment iron window grille. He wiggles, pushes with both hands, puffs his cheeks and kicks, his belly jiggles, snow falls from the grille. Comedic, camera holds with a slight push in.`

### 水塔旁邊吹風

圖：頂樓夜景，紅鼻子麋鹿圍著綠色圍巾，縮著脖子坐在銀色大水塔旁邊發抖，旁邊停著木雪橇，風把圍巾吹得飄起來，背景是公寓和招牌的光

動起來：`The reindeer sits shivering beside a big steel water tank on a snowy rooftop at night, green scarf flapping in the strong wind, colorful bulbs on his antlers blinking. He sneezes and hugs himself. Static camera.`

### 阿嬤開窗

圖：中景，畫面裡只有一位阿嬤，沒有其他人。阿嬤從公寓裡面打開窗戶，探出上半身開心大笑，一隻手指向窗戶右邊、開著一點縫的紅色大門，門口沒有人，暖黃燈光從屋裡照出來，窗台有盆栽

動起來：`Grandma opens the window, leans out laughing warmly and waves her hand to invite someone in, then points at the open red door beside her. Warm light spills out, snow falls. Gentle push in.`

### 火雞逃命

圖：低角度，火雞揹著小小的花布包袱，在深夜的鄉間公路上拼命狂奔，翅膀張開、羽毛亂飛、眼睛瞪大，後面是稻田、檳榔樹和很遠的城市燈光，路上有一點雪

動起來：`Low angle tracking shot. The turkey sprints desperately down a country road at night toward the camera, wings flapping, feathers flying, bundle bouncing on its back, eyes wide with panic. Rice fields and palm trees rush by with motion blur.`

### 火雞肉飯招牌

圖：低角度仰視，火雞站在小鎮街道上抬頭往上看，嘴巴張大、眼睛瞪得超大，上方是一塊巨大的紅底黃字發光招牌，招牌上清楚寫著四個大字「火雞肉飯」，小吃店裡冒著熱氣，紅黃色的燈光照在火雞臉上

動起來：`The turkey slowly looks up at the huge glowing sign, its beak drops open, its eyes grow huge, its knees shake, then it faints and falls backward onto the snow. Neon light flickers. Camera slowly tilts and holds.`

### 圍爐喝湯

圖：溫暖的台灣老公寓客廳，圓桌上有一大鍋冒煙的熱湯和水果，聖誕老人、火雞、麋鹿、阿嬤圍著圓桌坐，每個人捧著一碗熱湯開心大笑，火雞圍著紅色圍巾，牆邊有一棵小聖誕樹，窗外下雪

動起來：`Four characters sit around a round table with a steaming pot of soup in a cozy Taiwanese apartment. They raise their bowls, laugh and sip hot soup. The turkey sighs with relief, steam rises, Christmas tree lights blink. Slow push in.`

### 再見

圖：夜空中，一台木雪橇飛離公寓，雪橇上坐著一個聖誕老人和一隻火雞，聖誕老人在前座回頭開心揮手，火雞坐在後座揮翅膀，前面由一隻紅鼻子麋鹿拉著。整個畫面裡只有一隻火雞、一隻麋鹿、一個聖誕老人。下方是台灣公寓的平屋頂，屋頂上有銀色不鏽鋼水塔和曬衣架，沒有煙囪，阿嬤站在屋頂上揮著手帕道別，天空下著雪，遠方有小小的煙火

動起來：`Santa and the turkey sit in the sleigh pulled by the reindeer, flying up away from the rooftop, looking back and waving happily. Grandma waves goodbye from the rooftop below. Small fireworks burst in the snowy sky. Camera follows upward.`

### 畫壞了怎麼辦

![阿嬤多了一個](img/bad-granny.jpg)

四個角色的參考圖很容易讓 AI 多畫、畫混。補一句「畫面裡只有一位阿嬤，沒有其他人」，多畫兩三張再挑。

## 4 讓圖動起來

說明用英文寫，一次只寫一兩個動作，鏡頭怎麼動也寫一句。英文就是上面每個鏡頭的「動起來」。

## 5 對著拍子剪

先找出歌的速度（這首是每分鐘 119 拍），換畫面剛好落在拍子上。跳舞的舞台是程式畫的，每個動作都跟著拍子算，看 [dance/src/choreo.js](../dance/src/choreo.js)。

---

這是一次實際做片的紀錄，不是模型評比。製作：[EmilyDuet](https://www.youtube.com/channel/UC3T-DiCgDp4_JdcTGE6ZIFQ)，2026 年 12 月 25 日，用 Claude Code（Opus 5.6）。授權 CC BY-NC 4.0，請標示 EmilyDuet 並附上連結，不可以商業使用。各個模型的授權請看它們自己的網頁。
