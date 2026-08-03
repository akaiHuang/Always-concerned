# HomeWellness Companion

## 長輩自己在家，我們真的能放心嗎？

感知・關心・通知

<p align="center">
  <img src="./HomeWellness-Companion-Submission/design/generated/lifestyle/15-cover-multigenerational-family.png" alt="一家三代在家相處的生活情境" width="100%">
</p>

這份提案從一個很日常的場景開始：看完醫生回到家，手上多了好幾袋藥。藥袋上的資訊其實都很完整，但真正要吃藥的時候，還是會開始不確定——這包是早上還是晚上？剛剛到底吃過了沒？頭有點暈，現在這顆藥還能照原本的方式吃嗎？

家人不在旁邊時，只能靠電話反覆確認。長輩覺得自己一直被管，子女也沒有因此比較放心。

我想做的不是另一個會響的鬧鐘，而是一個能陪長者把這次用藥完成，也讓家人知道何時真的需要介入的健康夥伴。

> **提醒只是一個功能。真正的價值，是讓長輩比較願意行動、比較不害怕，也讓每一次照顧留下可持續觀察的線索。**

## 我怎麼重新理解這個問題

我一開始想到的是硬體：做一個可以測重的瓶蓋，倒放藥瓶後判斷重量；時間到了，瓶蓋用家人的聲音提醒。這個想法可以處理單一藥物，卻很快遇到真實家庭的複雜度——長者通常不是只有一瓶藥，而是處方藥、外用藥、保健品與不同院所的藥袋同時存在。

我後來發現，最難的不是「提醒有沒有響」，而是家裡始終缺少一份大家都看得懂的狀況：

- 長者不知道自己有沒有完成，也擔心拿錯。
- 家人知道時間到了，卻不知道剛才發生了什麼。
- 手環留下血壓、睡眠與心率，卻和用藥紀錄分開。
- 藥單一更新，舊的提醒、舊的分裝與新的吃法可能同時存在。

因此，我把產品核心從一個藥盒，移到一支可以先獨立使用的 APP。硬體工作站保留下來，但成為需要更多實體確認時的延伸，而不是使用產品的門檻。

## 我提出的產品

HomeWellness Companion 由三個角色共同組成：長者、健康夥伴與關係人。APP 負責把感測、用藥與日常關心串在一起；DoseTogether 工作站則補上藥格、分裝影像與重量紀錄。

| 長者端 | 家中的工作站（選配） | 關係人端 |
|---|---|---|
| 看見今天真正要做的一件事 | 協助辨識、分裝與拿取正確藥格 | 看見發生原因，而不只是收到警報 |
| 用說話回報不舒服或完成狀態 | 留下影像、重量與藥單版本 | 在預先約定的條件下收到通知 |
| 保留自己的生活節奏與選擇 | 不把重量誤當成已吞服證明 | 減少沒有資訊的反覆追問 |

<table>
  <tr>
    <td width="33%" align="center"><strong>長者手機</strong></td>
    <td width="34%" align="center"><strong>Pad 與用藥工作站</strong></td>
    <td width="33%" align="center"><strong>關係人手機</strong></td>
  </tr>
  <tr>
    <td><img src="./HomeWellness-Companion-Submission/design/generated/senior-phone-interface-v2.png" alt="長者手機介面"></td>
    <td><img src="./HomeWellness-Companion-Submission/design/generated/pad-interface-v2.png" alt="Pad 與用藥工作站介面"></td>
    <td><img src="./HomeWellness-Companion-Submission/design/generated/caregiver-phone-interface-v2.png" alt="關係人手機介面"></td>
  </tr>
</table>

## 我希望產品陪長者經歷的那幾分鐘

早上八點，王先生的早餐後用藥時間到了。

**健康夥伴：**「早安，王先生。現在是早餐後的用藥時間，今天請拿週一的早藥格。昨晚睡得比平常少一點，今天精神還好嗎？」

**王先生：**「我今天頭有點暈。」

這時候，產品不該繼續催他吃藥，也不該丟出一串醫療判斷。它先請王先生坐下，讀取手環目前的血壓，再把數值與他平常的範圍放在一起看。如果資料顯示需要注意，系統會依照事前設定通知女兒或其他關係人，並在五分鐘後繼續追蹤。

對我來說，這段互動最重要的不是模型講得多像真人，而是它知道什麼時候應該停下來、先做安全的事，以及什麼時候不能繼續猜。

## 從兩種日常訊號，走到同一個下一步

產品每天同時接住兩種事件：一種是「該吃藥了」，另一種是「身體和平常不太一樣」。兩條路最後都回到同一件事——先確認現在發生什麼，再陪長者完成一個安全、清楚的下一步。

```mermaid
flowchart LR
    A1["用藥時間到了"] --> B["確認時間與這次藥單"]
    A2["感測值和平常不同"] --> B
    A3["長者說身體不舒服"] --> B
    B --> C["先說清楚觀察到什麼"]
    C --> D["一次陪他做一件事"]
    D --> E{"需要讀取現在的身體數據嗎？"}
    E -- 需要 --> F["讀取手環血壓"]
    E -- 不需要 --> G["拿取正確藥格或完成關懷"]
    F --> H["安全檢查"]
    G --> H
    H -- 可以繼續 --> I["同步預先設定的關係人"]
    H -- 有風險或資料不可信 --> J["停止一般流程，改走安全處理"]
    I --> K["記錄結果並持續追蹤"]
    J --> K
```

## 我如何讓這個概念真的能被做出來

我把系統分成三層。家庭端負責感測與互動；AWS 負責接收事件、整理資料、保存紀錄與送出通知；Langflow 把歷史狀況、即時工具與對話串起來。最後是否能繼續，不交給語言模型自由判斷，而是由固定的安全規則把關。

```mermaid
flowchart LR
    subgraph HOME["家中"]
        APP["長者與關係人 APP"]
        SENSOR["手環與居家感測器"]
        STATION["DoseTogether 工作站\n選配"]
    end

    subgraph CLOUD["AWS"]
        IOT["IoT Core"]
        EVENT["EventBridge"]
        LAMBDA["Lambda\n整理事件與路由"]
        DB["DynamoDB\n健康與用藥紀錄"]
        API["API Gateway"]
        SNS["SNS\n關係人通知"]
    end

    subgraph AGENT["健康夥伴"]
        FLOW["Langflow\nMemory + Tools"]
        GATE["Safety Gate\n固定安全規則"]
        MODEL["Bedrock\n正式版語言模型"]
    end

    SENSOR --> IOT
    STATION --> IOT
    APP --> API
    IOT --> EVENT --> LAMBDA
    API --> LAMBDA
    LAMBDA <--> DB
    LAMBDA --> FLOW
    FLOW <--> DB
    FLOW --> GATE
    FLOW -. 正式版 .-> MODEL
    GATE --> SNS --> APP
```

我保留的資料不是為了「收集越多越好」，而是為了回答照護中真正會出現的問題：

| 我需要回答的問題 | 對應紀錄 |
|---|---|
| 這位長者平常的狀況是什麼？ | 個人基線、無障礙偏好與通知設定 |
| 這一次應該吃哪一版藥？ | 藥單版本、時間、劑量與藥格 |
| 手環的數字還能不能相信？ | 裝置來源、測量時間與資料新鮮度 |
| 剛才到底做到哪一步？ | 提醒、取藥、確認、未回覆與例外事件 |
| 為什麼通知這個人？ | 關係人、通知條件、管道與優先順序 |
| 系統剛才做過什麼？ | 使用過的記憶、工具結果、安全規則與最後結果 |

[完整 AWS 架構說明](./HomeWellness-Companion-Submission/docs/AWS_ARCHITECTURE.md)

## 我用 Langflow 驗證什麼

<p align="center">
  <img src="./HomeWellness-Companion-Submission/presentation/assets/langflow-workflow.png" alt="HomeWellness Companion 的 Langflow 工作流" width="100%">
</p>

我不是要在原型階段證明模型有多聰明，而是先確認整條路能不能走通：事件進來後，歷史紀錄能被找到；長者說頭暈時，系統會讀取當下血壓；資料過期或結果衝突時，流程真的會停下來；符合事前條件時，關係人能收到同一件事的摘要。

因此，這份 Langflow 流程同時保留了正式版的模型位置，也準備了一條不需要啟動大型模型的固定 Demo 路徑。面試現場即使沒有網路，仍能重複演示頭暈低血壓、定時用藥與感測資料過期三種情境。

## 目前的原型

<table>
  <tr>
    <td width="50%" align="center"><strong>情境一：定時用藥</strong></td>
    <td width="50%" align="center"><strong>情境二：主動關心</strong></td>
  </tr>
  <tr>
    <td><img src="./HomeWellness-Companion-Submission/media/demo-medication-reminder.gif" alt="定時用藥情境"></td>
    <td><img src="./HomeWellness-Companion-Submission/media/demo-proactive-care.gif" alt="主動關心情境"></td>
  </tr>
</table>

我用 Go 製作了 macOS 原型。執行後會同時出現健康夥伴、長者手機與關係人手機三個視窗，三端透過本機 WebSocket 同步。這讓我能直接展示「同一件事如何在不同角色眼中發生」，而不是在單一畫面裡切換假資料。

這個原型目前能證明的是流程、角色關係與安全中斷點；它還不能證明醫療成效，也不能把模擬的 AWS 節點說成已上線的醫療系統。

## 關於家人的聲音

最早的瓶蓋構想裡，我就希望提醒不是冰冷的提示音，而是長者熟悉的聲音。到了可以生成擬真語音的時代，這件事變得可行，也變得更需要小心。

我認為 VoxCPM 2 這類技術真正有價值的地方，不是複製得多像，而是能不能在長者願意的情況下，讓提醒比較容易被接受。但家人的聲音不能因為「是家人」就被默認為永久授權。長者與聲音擁有者都應該清楚知道聲音會在哪裡出現、可以用多久，並且能隨時停用、撤回與刪除。

我也不會讓擬真聲音用來診斷、自行調藥、發出緊急醫療指示，或在本人不知道的情況下對外通話。熟悉感應該降低焦慮，而不是模糊真實與合成之間的界線。

[語音體驗樣本](./HomeWellness-Companion-Submission/audio/chinese-20260803-121725-408.wav)

## 這份提案目前還有清楚的邊界

- 血壓、睡眠、AWS 服務與通知結果仍是 Demo 資料，不是醫療部署。
- 秤重與藥格移動能留下行動線索，但不能證明藥物已經吞下。
- 系統不替醫師或藥師調整處方，也不自行判斷跨院所交互作用。
- 真正進入家庭前，還需要長者、家屬、藥師與照護人員共同測試語氣、通知門檻與例外流程。

## 從這裡開始看

| 內容 | 檔案 |
|---|---|
| 完整產品提案 | [19 頁 PDF](./HomeWellness-Companion-Submission/HomeWellness-Companion.pdf) |
| 動態版本 | [HTML 簡報](./HomeWellness-Companion-Submission/presentation/HomeWellness-Companion.html) |
| 可匯入工作流 | [Langflow JSON](./HomeWellness-Companion-Submission/langflow/HomeWellness-Companion-Agent.json) |
| 三組情境資料 | [Demo inputs](./HomeWellness-Companion-Submission/langflow/demo-inputs.json) |
| macOS 原型 | [dosetogether.app](./HomeWellness-Companion-Submission/app/dosetogether.app) |
| 完整交付說明 | [Submission README](./HomeWellness-Companion-Submission/README.md) |

## 研究過程

我另外整理了 [100 位合成長者旅程](./資料收集/100位合成長者旅程.md)，用來探索北、中、南部與不同疾病條件下可能出現的生活情境。這些資料不是訪談，也不是臨床證據；它的作用是幫助我更早看見產品可能漏掉的例外，再透過真正的使用者研究逐一驗證。

- [市場與需求分析](./資料收集/市場與需求分析.md)
- [研究方法與限制](./資料收集/研究方法與限制.md)
- [產品與 UX 規格](./HomeWellness-Companion-Submission/docs/PRODUCT_UX_PRD.md)
- [Vibe Coding Demo 說明](./HomeWellness-Companion-Submission/docs/VIBE_CODING_DEMO.md)

---

**我想做的不是提醒長者吃藥，而是陪他把藥安全地吃完，也讓每一次關心成為下一次照護真正用得上的資料。**
