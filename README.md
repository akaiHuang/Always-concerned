# HomeWellness Companion

> **長輩自己在家，我們真的能放心嗎？**<br>
> 感知・關心・通知——陪長者完成用藥，也讓關係人掌握真正需要介入的時刻。

<p align="center">
  <img src="./HomeWellness-Companion-Submission/design/generated/lifestyle/15-cover-multigenerational-family.png" alt="HomeWellness Companion 多世代家庭情境" width="100%">
</p>

**提醒只是一個功能，真正的價值是改變長輩的行為與感受。**

HomeWellness Companion 是一個以 APP 為核心的主動式健康陪伴與用藥管理 PoC。它不只在時間到時發出通知，而是把感測事件、用藥排程、AI Memory、Tool Calling、安全規則與關係人通知串成一個可以完成、追蹤與回顧的流程。

## 快速入口

| 內容 | 說明 |
|---|---|
| [PDF 產品報告](./HomeWellness-Companion-Submission/HomeWellness-Companion.pdf) | 19 頁、16:9 完整提案 |
| [HTML 動態簡報](./HomeWellness-Companion-Submission/presentation/HomeWellness-Companion.html) | 含動態 Demo；下載 repository 後以瀏覽器開啟 |
| [macOS App PoC](./HomeWellness-Companion-Submission/app/dosetogether.app) | Agent、長者、關係人三個獨立視窗，透過本機 WebSocket 同步 |
| [Langflow 工作流 JSON](./HomeWellness-Companion-Submission/langflow/HomeWellness-Companion-Agent.json) | 13 nodes、12 edges，可匯入 Langflow |
| [Langflow 測試資料](./HomeWellness-Companion-Submission/langflow/demo-inputs.json) | 頭暈低血壓、定時用藥、感測資料過期三種情境 |
| [完整交付說明](./HomeWellness-Companion-Submission/README.md) | 啟動方式、展示順序與 PoC 邊界 |

## 問題：資料很多，但家裡仍不知道下一步

台灣進入超高齡社會後，真正的風險點不只在診間，也在每天的家裡：處方、保健品與外用藥散落在不同包裝；感測器提供數字，卻沒有個人基線與可行動的解釋；鬧鐘能說「時間到了」，但不能回答「拿對了嗎、完成了嗎、現在需要誰介入」。

產品要處理的不是單一提醒，而是完整的家庭用藥斷點：

1. 忘記、重複或吃錯藥。
2. 時間、劑量或藥單版本不一致。
3. 頭暈、睡不好等症狀與感測資料無法連在一起。
4. 關係人平時只能反覆追問，真正需要介入時又缺乏可信紀錄。

## 解法：APP 是核心，工作站是選配延伸

| APP 主動關懷 | DoseTogether 工作站（選配） | 關係人即時同步 |
|---|---|---|
| 串接心率、睡眠與血壓資料 | 雙鏡頭記錄分裝過程 | 依事前設定自動通知家人、醫師或居服員 |
| 主動對話與定時用藥提醒 | 凹槽秤重盤、早中晚藥格 | 顯示事件原因、時間、下一步與追蹤結果 |
| AI Memory 保存健康與用藥歷史 | 補足實體藥格與版本紀錄 | 不讓長者在不舒服時重複做通知決定 |

<table>
  <tr>
    <td width="33%" align="center"><strong>長者 APP</strong></td>
    <td width="34%" align="center"><strong>Pad／工作站延伸</strong></td>
    <td width="33%" align="center"><strong>關係人 APP</strong></td>
  </tr>
  <tr>
    <td><img src="./HomeWellness-Companion-Submission/design/generated/senior-phone-interface-v2.png" alt="長者 APP 介面"></td>
    <td><img src="./HomeWellness-Companion-Submission/design/generated/pad-interface-v2.png" alt="Pad 與用藥工作站介面"></td>
    <td><img src="./HomeWellness-Companion-Submission/design/generated/caregiver-phone-interface-v2.png" alt="關係人 APP 介面"></td>
  </tr>
</table>

## User Journey：同時接住「該吃藥」與「身體不對勁」

```mermaid
flowchart LR
    A1["用藥排程到點"] --> B["驗證來源、時間與藥單版本"]
    A2["感測值偏離個人基線"] --> B
    A3["長者主動說不舒服"] --> B
    B --> C["一次說明一個觀察\n一次提供一個安全行動"]
    C --> D{"需要即時資料？"}
    D -- 是 --> E["呼叫 IoT Tool\n讀取當前血壓"]
    D -- 否 --> F["指定藥格或關懷下一步"]
    E --> G{"Safety Gate"}
    F --> G
    G -- 可繼續 --> H["依事前設定通知關係人"]
    G -- 高風險／資料過期／衝突 --> I["停止一般自動化\n切換固定安全流程"]
    H --> J["持續追蹤並寫入事件紀錄"]
    I --> J
```

對話設計遵守四個原則：用名字與具體觀察開場、一次只做一件事、說清楚資料來源與時間、不假裝 AI 已經知道答案。

## AWS 與 AI 系統架構

```mermaid
flowchart LR
    subgraph HOME["家庭端／Edge"]
        APP["長者與關係人 APP"]
        SENSOR["手環／居家感測器"]
        STATION["DoseTogether 工作站\n選配"]
    end

    subgraph AWS["AWS 即時資料與應用層"]
        IOT["AWS IoT Core\nMQTT / Device Shadow"]
        EVENT["Amazon EventBridge"]
        LAMBDA["AWS Lambda\nNormalize + Event Router"]
        DB["Amazon DynamoDB\nHealth Memory + Medication Events"]
        API["Amazon API Gateway"]
        SNS["Amazon SNS\n關係人通知"]
    end

    subgraph AI["AI 編排與安全層"]
        FLOW["Langflow on ECS Fargate\nMemory + Tools + Routing"]
        GATE["Deterministic Safety Gate"]
        MODEL["Amazon Bedrock\nProduction Agent"]
    end

    subgraph GOV["治理與稽核"]
        COGNITO["Amazon Cognito"]
        KMS["AWS KMS"]
        LOG["CloudWatch + CloudTrail"]
        S3["Amazon S3\n版本與稽核保存"]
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
    COGNITO -. 身分 .-> API
    KMS -. 加密 .-> DB
    LAMBDA -. trace .-> LOG
    FLOW -. 版本 .-> S3
```

架構的責任分工：AWS 負責裝置連線、事件正規化、資料保存、通知與稽核；Langflow 負責 Memory、Tool Calling 與對話編排；Safety Gate 使用確定性規則決定是否能繼續，不能交由生成模型自行放行。

### 核心資料結構

| 資料物件 | 關鍵內容 | 用途 |
|---|---|---|
| `elder_profile` | 個人基線、無障礙偏好、通知設定 | 讓對話與門檻符合個人狀況 |
| `medication_plan` | 藥單版本、時間、劑量、藥格 | 確保提醒對應正確版本 |
| `sensor_observation` | 裝置、數值、時間、資料新鮮度 | Tool Calling 與 Safety Gate 判斷 |
| `medication_event` | 提醒、取藥、確認、未回覆、例外 | 形成可持續追蹤的用藥紀錄 |
| `care_network` | 關係人、通知條件、管道與優先序 | 依事前設定自動通報 |
| `agent_trace` | Memory、Tool request/result、規則版本、結果 | 稽核 AI 做過什麼與為何這樣做 |

完整架構說明：[AWS_ARCHITECTURE.md](./HomeWellness-Companion-Submission/docs/AWS_ARCHITECTURE.md)

## Langflow 工作流

<p align="center">
  <img src="./HomeWellness-Companion-Submission/presentation/assets/langflow-workflow.png" alt="HomeWellness Companion Langflow 工作流" width="100%">
</p>

PoC 的 Langflow 畫布包含 AWS IoT Event、Lambda Normalize、DynamoDB Memory、血壓 Tool、Deterministic Safety Gate、SNS Notify Mock 與 Deterministic Demo Agent。三組測試資料可在不啟動大型模型的情況下重複驗證流程。

當長者說「我今天頭有點暈」時，Agent 的最小可驗證路徑為：

```text
症狀輸入 → 先提供坐下等安全指示 → read_current_blood_pressure
→ 回傳數值、來源與時間 → Safety Gate → 關係人通知 → 5 分鐘後追蹤
```

## 可運作 Demo

<table>
  <tr>
    <td width="50%" align="center"><strong>定時用藥提醒</strong></td>
    <td width="50%" align="center"><strong>IoT 主動關懷</strong></td>
  </tr>
  <tr>
    <td><img src="./HomeWellness-Companion-Submission/media/demo-medication-reminder.gif" alt="定時用藥提醒 Demo"></td>
    <td><img src="./HomeWellness-Companion-Submission/media/demo-proactive-care.gif" alt="IoT 主動關懷 Demo"></td>
  </tr>
</table>

macOS App 會同時開啟三個獨立視窗：Agent／Memory／Tool Trace、長者手機、關係人手機。三端以本機 WebSocket 同步，不必在單一畫面中切換角色。

```bash
open HomeWellness-Companion-Submission/app/dosetogether.app
```

## 熟悉聲音與隱私界線

自己的聲音與家人的聲音，能把機械提醒轉成更熟悉的陪伴。VoxCPM 2 類型的語音生成技術提供這種可能性，但「像不像」不能排在「願不願意」與「安不安全」前面。

- 長者與聲音擁有者必須分別主動同意。
- 僅限事前約定用途，並清楚揭露為 AI 合成聲音。
- 可隨時停用、撤回與刪除，不影響基本提醒功能。
- 不用於診斷、自行調藥、緊急醫療指示或未授權的對外通訊。

[播放 WAV 語音體驗樣本](./HomeWellness-Companion-Submission/audio/chinese-20260803-121725-408.wav)

## PoC 邊界

- AWS IoT Core、Lambda、DynamoDB、SNS 與血壓資料目前為清楚標示的 Mock，沒有宣稱已部署到真實醫療環境。
- AI 不自行調藥；跨院所重複用藥與交互作用仍交由藥師或醫療專業人員判斷。
- 秤重、藥格移動與畫面確認只能形成行動證據，不能單獨證明藥物已吞服。
- 高風險、資料過期、Tool 失敗或藥單版本衝突時，停止一般自動化並切換固定安全流程。

## 研究依據與文件

- [100 位合成長者旅程](./資料收集/100位合成長者旅程.md)：北中南、不同疾病與生活情境的探索資料。
- [市場與需求分析](./資料收集/市場與需求分析.md)
- [研究方法與限制](./資料收集/研究方法與限制.md)：合成資料不冒充真實訪談或臨床證據。
- [Product & UX PRD](./HomeWellness-Companion-Submission/docs/PRODUCT_UX_PRD.md)
- [Assignment Alignment](./HomeWellness-Companion-Submission/docs/ASSIGNMENT_ALIGNMENT.md)
- [Vibe Coding Demo Guide](./HomeWellness-Companion-Submission/docs/VIBE_CODING_DEMO.md)

---

**HomeWellness Companion 的核心不是提醒長者吃藥，而是陪長者把藥安全地吃完，並讓每一次關心都成為下一次照護可以理解的資料。**
