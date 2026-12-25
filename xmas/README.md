# 台灣沒有煙囪：7 款 AI 聖誕遊戲、火雞大逃亡、原創聖誕歌

**打開就能玩：https://emilyduet.github.io/ai-model-bench/xmas/**

聖誕老人飛到台灣，找不到煙囪，要怎麼送禮物？同一段話，請 7 個 AI 各做一款 3D 手機遊戲。

| 編號 | 哪個 AI | 做多久 | 照官方 API 價錢換算 | 第一次交出來 |
|---|---|---|---|---|
| [1](https://emilyduet.github.io/ai-model-bench/xmas/1/) | GPT-6.1 Terra | 87 秒 | 1.7 元 | 沒有錯 |
| [2](https://emilyduet.github.io/ai-model-bench/xmas/2/) | Claude Opus 5.6 | 14 分 52 秒 | 96.6 元 | 沒有錯 |
| [3](https://emilyduet.github.io/ai-model-bench/xmas/3/) | GPT-6 Luna | 3 分 31 秒＋修 75 秒 | 0.5 元（含修） | 滑不動、自動示範不會開始 |
| [4](https://emilyduet.github.io/ai-model-bench/xmas/4/) | Claude Sonnet 5.6 | 4 分 20 秒 | 22.9 元 | 沒有錯 |
| [5](https://emilyduet.github.io/ai-model-bench/xmas/5/) | Claude Haiku 5.5 | 21 分 25 秒 | 5.2 元 | 沒有錯，但禮物會用完 |
| [6](https://emilyduet.github.io/ai-model-bench/xmas/6/) | GPT-6.3 Astra | 7 分 5 秒＋修 152 秒 | 56.4 元（含修） | time is not defined，不能玩 |
| [7](https://emilyduet.github.io/ai-model-bench/xmas/7/) | Claude Fable 5.2 | 24 分 27 秒 | 218.5 元 | 沒有錯 |

- 每個 AI 只做一次，思考強度都是 medium，不能提問、不能先試玩。只代表這一題，不是排行榜。
- 價錢是用官方 API 牌價和 2026 年 12 月 25 日的匯率（1 美元＝33.03 台幣）換算的，我用的是訂閱，沒有另外付這些錢。
- 第一次交的壞版本也留著：[GPT-6.3 Astra](https://emilyduet.github.io/ai-model-bench/xmas/first/astra/)、[GPT-6 Luna](https://emilyduet.github.io/ai-model-bench/xmas/first/luna/)。把看到的狀況貼回去，各修一次。
- 整段話：[prompts/g3_3d.full.txt](../prompts/g3_3d.full.txt)
- 收錄時只改 three.js 的路徑、加上 EmilyDuet 署名，其他程式碼都是 AI 的原樣。
- [火雞大逃亡](https://emilyduet.github.io/ai-model-bench/xmas/turkey/)、[3D 舞台](https://emilyduet.github.io/ai-model-bench/xmas/dance/) 是 Claude Opus 5.6 做的，有反覆測試和修改，不算在比較裡。
- [聖誕點唱機](https://emilyduet.github.io/ai-model-bench/xmas/songs/)：20 首原創台灣聖誕歌，可以聽、跟唱、下載。歌詞和做法在 [songs/](songs/)。
- 歌詞是 Claude 寫的；唱歌和配樂用 [ACE Music](https://acemusic.ai) v1 Flash，在自己的電腦上產生，是 AI 生成的歌。

自己打開：`python -m http.server 8000`，再用瀏覽器開 http://localhost:8000/xmas/ 。

授權：[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hant)，請標示 EmilyDuet 並附上連結，不可以商業使用。three.js 是 MIT 授權。
