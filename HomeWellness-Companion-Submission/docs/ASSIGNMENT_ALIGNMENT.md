# TPM Assignment 對照與驗收表

來源：`/Users/akaihuangm1/Downloads/TPM Assignment.pdf`（2 pages）。此表用來避免簡報或 Demo 再偏離題目。

| PDF 要求 | 簡報位置 | 可操作證據 | 狀態 |
|---|---|---|---|
| IoT data 觸發 AI Agent 主動對話 | P7、P8、P13、P14、P16 | Agent 視窗按「送出 IoT 主動關懷事件」 | 已完成 |
| 長者溫暖、可信任的 Vibe | P7 | 完整對話樣本＋溫暖、安心、可信、尊重四原則 | 已完成 |
| Core User Story＋PRD snippet | P8 | 四階段 User Journey、核心 User Story、Must Have 與例外處理 | 已完成 |
| LangChain／Langflow 或同等框架 | P13、P14、P16 | 可匯入的 5-node／3-edge `langflow/HomeWellness-Companion-Agent.json` | 已完成 |
| Memory 保存歷史健康與用藥紀錄 | P8、P14、P16 | 三層 Memory 設計；Demo session/context 隔離；正式版由 DynamoDB Context service 載入 | 已完成 |
| 頭暈時呼叫穿戴式裝置即時血壓 Tool | P14、P16 | `read_current_blood_pressure` → 96/62 mmHg、patient/device、來源、時間、新鮮度、`simulated=true` | 已完成 |
| AWS IoT Core／Lambda／DynamoDB／Langflow backend 即時路徑 | P13 | AWS reference architecture 與 `docs/AWS_ARCHITECTURE.md` | 已完成 |
| 可運作 PoC | P15–P16 | `bin/dosetogether.app`，三個獨立 Wails 視窗＋WebSocket；`docs/VIBE_CODING_DEMO.md` | 已完成 |
| 短對話：用藥提醒／昨晚睡眠 | P14、P16 | 主動訊息包含昨晚 5.9h、低於基線 1.2h、08:00 用藥 | 已完成 |
| PPT／PDF | P1–P16 | HTML deck＋16:9 PDF | 已完成 |
| Langflow JSON 或 GitHub Repo | P16 | 本機 Git Repo、Langflow JSON 下載連結與 Demo Runbook | 已完成 |
| 15 分鐘簡報＋3–5 分鐘 Demo | P1、P2、P15、P16 | 簡報節奏與五步 Demo script | 已完成 |

## 3–5 分鐘 Demo 驗收順序

1. 開啟 `bin/dosetogether.app`，三個視窗必須同時可見。
2. Agent 視窗觸發 IoT 主動關懷；長者視窗立即顯示睡眠與用藥對話。
3. 長者視窗回報「我今天頭有點暈」；Agent 先顯示坐下／避免突然站立。
4. 長者端顯示 3 秒手環讀取動畫，結束後自動呼叫血壓 Tool，顯示 function、input、96/62 output、來源與模擬標記。
5. 長者端顯示 10 秒「取消通知」倒數；確認倒數期間家屬端仍看不到資料，未取消時才自動收到摘要與分享依據。

任何一步無法完成，都不能把 Demo 標示為已驗證。
