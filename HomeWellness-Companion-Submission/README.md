# HomeWellness Companion 交付包

HomeWellness Companion 是一個以 APP 為核心的居家健康陪伴與用藥管理 PoC。產品不只提醒長者吃藥，而是串接感測事件、用藥排程、健康 Memory、Safety Gate 與關係人通知，陪伴長者完成行動並留下可持續觀察的紀錄。

## 產品核心觀點

**提醒只是一個功能，真正的價值是改變長輩的行為與感受。**

HomeWellness Companion 的核心不是「提醒長者吃藥」，而是「陪長者把這次藥安全地吃完」。系統把用藥排程、長者回應、IoT Tool 結果、關係人通知與後續狀況串成可持續觀察的資料，讓關心不只停留在一次提醒，而能逐步理解長者的生活與健康變化。

### 熟悉的聲音，是 AI 時代的新陪伴介面

自己的聲音與家人的聲音，能把機械式提醒轉成更熟悉、較願意回應的陪伴。VoxCPM 2 類型的語音複製與生成技術提供了這種可能性，但「像不像」不能排在「願不願意」與「安不安全」前面。

聲音功能必須遵守以下界線：

- 長者與聲音擁有者分別主動同意，不能把家庭關係視為永久授權。
- 僅限事前約定的陪伴與用藥提醒用途，清楚標示為 AI 合成聲音。
- 可隨時停用、撤回與刪除錄音或聲音模型，不影響基本提醒功能。
- 採資料最小化、加密保存與存取紀錄；能在裝置端完成的處理，優先留在本機。
- 不用於診斷、自行調藥、緊急醫療指示，也不能在未授權下代替本人對外通話或傳訊。

本交付包的 WAV 是語音體驗樣本，用來展示「熟悉聲音陪伴」的產品概念；不宣稱它由 VoxCPM 2 生成，也不代表已取得任何聲音複製的永久授權。

## 資料夾內容

```text
HomeWellness-Companion-Submission/
├── README.md
├── HomeWellness-Companion.pdf
├── presentation/
│   ├── HomeWellness-Companion.html
│   └── assets/
├── design/
│   ├── generated/
│   └── aws-icons/
├── media/
│   ├── demo-medication-reminder.gif
│   ├── demo-proactive-care.gif
│   ├── 提醒用藥.mov
│   └── 主動關懷.mov
├── audio/
│   └── chinese-20260803-121725-408.wav
├── langflow/
│   ├── HomeWellness-Companion-Agent.json
│   ├── demo-inputs.json
│   └── README.md
├── app/
│   └── dosetogether.app
└── docs/
    ├── ASSIGNMENT_ALIGNMENT.md
    ├── AWS_ARCHITECTURE.md
    ├── PRODUCT_UX_PRD.md
    └── VIBE_CODING_DEMO.md
```

## 1. 開啟 HTML 簡報

直接開啟：

```bash
open presentation/HomeWellness-Companion.html
```

簡報共有 19 頁，支援以下操作：

- `←` / `→`：切換頁面
- `Space`：下一頁
- `F`：全螢幕
- `N`：顯示講者備註
- `Home` / `End`：第一頁／最後一頁

請保留 `presentation`、`design`、`langflow` 與 `docs` 的相對位置，否則 HTML 內的圖片與下載連結可能失效。

## 2. PDF 版本

`HomeWellness-Companion.pdf` 是 19 頁、16:9 的靜態版本，適合寄送、列印或無法執行 HTML 時使用。

PDF 只會保留 GIF 的單一畫面；完整動畫請使用 HTML 簡報或 `media/` 內的 GIF／MOV。

## 3. Demo GIF 與原始影片

| 情境 | GIF | 原始影片 | 長度 |
|---|---|---|---:|
| 定時提醒用藥 | `media/demo-medication-reminder.gif` | `media/提醒用藥.mov` | 約 21.7 秒 |
| IoT 主動關懷 | `media/demo-proactive-care.gif` | `media/主動關懷.mov` | 約 20.8 秒 |

兩段 Demo 都同時展示 Agent、長者與關係人畫面，不需要在單一視窗內切換頁面。

## 4. 匯入 Langflow JSON

使用 Langflow 的 **Upload a flow** 匯入：

```text
langflow/HomeWellness-Companion-Agent.json
```

匯入內容包含：

- 13 個 nodes
- 12 條 edges
- AWS IoT Core Event Mock
- Lambda Normalize Mock
- Deterministic Safety Gate
- 血壓 Tool、DynamoDB Memory Mock、SNS Notify Mock
- Deterministic Demo Agent
- 三組測試資料：`dizziness_low_bp`、`medication_due`、`stale_sensor_data`

本機 Demo 不需要執行 qwen3。Production LLM Agent 保留在畫布作為正式版架構參考，但未連接 Demo Output。

## 5. macOS App Demo

需求：Apple Silicon Mac（arm64）。

啟動方式：

```bash
open app/dosetogether.app
```

App 是 ad-hoc signed 的本機 PoC，未經 Apple notarization。若 macOS 第一次阻擋啟動，請在 Finder 對 App 按右鍵並選擇「打開」，再確認執行。

Demo 會開啟三個獨立視窗：

1. Agent／Memory／Tool Trace
2. 長者手機畫面
3. 關係人手機畫面

三個視窗透過本機 WebSocket 同步；血壓 Tool 的本機 HTTP bridge 使用模擬值並明確標示 `simulated: true`。

## 6. 建議展示順序

1. 開啟 HTML 簡報，說明市場、User Journey 與產品定位。
2. 在架構章節展示 AWS 目標架構與 Langflow 畫布／JSON。
3. 啟動 `dosetogether.app`，執行定時用藥或主動關懷情境。
4. 播放語音樣本，說明「熟悉聲音」帶來的陪伴感，以及同意、撤回與隱私界線。
5. 最後播放簡報第 19 頁的雙情境 GIF，快速重播完整流程。

## 7. 語音體驗樣本

檔案：`audio/chinese-20260803-121725-408.wav`

- 長度：約 14.56 秒
- 格式：WAV、PCM 16-bit、48 kHz、單聲道
- 用途：展示長者用藥提醒中的熟悉聲音與陪伴感

播放方式：

```bash
open audio/chinese-20260803-121725-408.wav
```

此檔僅供 PoC 體驗展示。若進一步使用聲音複製或生成技術，必須重新取得明確同意、限定用途，並提供停用、撤回與刪除機制。

## PoC 邊界

- AWS IoT Core、Lambda、DynamoDB 與 SNS 節點目前是明確標示的 Mock，沒有宣稱已部署真實 AWS 帳號。
- 血壓、睡眠與通知資料為 Demo 資料，不可用於診斷或自行調整藥物。
- 重量、藥格移動或畫面確認不能單獨證明藥物已吞服。
- 擬真聲音功能必須經長者與聲音擁有者主動同意，並提供用途限定、撤回與刪除機制。

## 驗證狀態

- HTML：19 頁與所有本機素材路徑已檢查
- PDF：19 頁、16:9，已渲染檢查
- Langflow JSON：13 nodes／12 edges，JSON 格式有效
- App：arm64 app bundle，`codesign --verify --deep --strict` 通過
- GIF：兩段皆可循環播放，並保留原始 MOV
- Audio：WAV PCM 16-bit、48 kHz、單聲道，約 14.56 秒
