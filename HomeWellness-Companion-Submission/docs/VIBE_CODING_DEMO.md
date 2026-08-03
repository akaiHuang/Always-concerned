# Vibe Coding Prototype｜面試 Demo Runbook

本文件對應 TPM Assignment 第 3 部分：以一個可運作、可重播的 PoC，演出兩個情境：AI 主動關心後依既有規則通知家屬，以及定時用藥時同步通知長者與關係人。

## 一句話定位

這不是商用醫療產品，也不是影片或假畫面；它是已打包的 Go／Wails macOS App。AI Agent、長者手機與家屬手機是三個獨立視窗，透過本機 WebSocket 共用同一筆狀態。

## Demo 前 2 分鐘檢查

在 Repo 根目錄執行：

```bash
go test ./...
open -n bin/dosetogether.app
```

啟動後應同時看到三個視窗：

1. `AI 健康伴侶`：事件、Memory、對話、Tool trace 與安全 Gate。
2. `長者手機`：接收主動關懷或定時用藥提醒、回報頭暈與本人服藥狀態。
3. `家屬手機`：只在長者預先授權的事件範圍內，自動顯示最小必要摘要。

本機 hub 僅監聽 `127.0.0.1:34115`。若連接埠已被占用，先用 `lsof -nP -iTCP:34115 -sTCP:LISTEN` 找出舊 Demo，再正常結束舊 App 後重開。正式上台前按一次「重置示範」。

## Demo A｜AI 主動關心

| 時間 | 操作 | 畫面應出現 | 要說的重點 |
|---|---|---|---|
| 0:00–0:30 | 打開三個視窗並按「重置示範」 | Agent 顯示 `waiting-for-iot`；家屬端沒有健康資料 | 三端不是同一頁籤；狀態由 Go hub 經 WebSocket 同步 |
| 0:30–1:15 | Agent 按「送出 IoT 主動關懷事件」 | 長者端收到睡眠 5.9h、低於 7 日基線 1.2h | IoT 事件主動觸發，不必等長者先開口 |
| 1:15–2:00 | 長者按「我今天頭有點暈」 | Agent 先說「請先坐下，不要突然站起來」；長者端開始 3 秒手環讀取動畫 | 先做確定性安全處理，不讓模型猜測診斷 |
| 2:00–2:45 | 等待 3 秒自動讀取 | `read_current_blood_pressure` 回傳 96/62、裝置、來源、時間、新鮮度、`request_id`、`simulated=true` | Go bridge 執行工具並回傳結構化結果，不需人工再按一次 |
| 2:45–3:15 | 看長者端 10 秒倒數 | 顯示「取消通知」；倒數期間家屬端仍看不到本次健康摘要 | Standing Consent 已存在，但本人仍可取消單次傳送 |
| 3:15–3:45 | 不取消並看家屬端 | 倒數結束後，家屬才收到摘要與預先授權依據 | 前端倒數與 Go Consent Gate 共同阻止提早分享 |
| 3:30–4:00 | 回到 Agent 視窗 | 對話、Memory、Tool／Notification trace 皆為 completed | PoC 可重置、可測試，也能指出尚未真實整合的邊界 |

## Demo B｜定時用藥提醒

1. 在 Agent 視窗選擇「Demo B｜定時用藥提醒」。
2. 按「模擬 08:30 用藥時間到」；長者端只顯示全畫面來電，尚未接聽前不能看到藥品或確認按鈕。
3. 長者按「接聽來電」；接聽後才顯示早藥格與兩項藥品，女兒同步看到來電已接聽與手環心率模擬摘要。
4. 在女兒端按「模擬 5 分鐘後再次來電與通知」，長者端重新進入響鈴畫面；再次接聽後回到用藥內容。
5. 長者按「我已服藥，停止提醒」；這是本人自述，不以重量或心率宣稱已吞服，且兩端重複通知同步停止。

## Demo 對話

Agent 主動開場：

> 早安，王先生。昨晚睡了 5.9 小時，比近 7 日平均少 1.2 小時。今天精神還好嗎？若量測低於您設定的門檻，我會依之前的設定通知女兒怡君。

長者：

> 精神還可以，但我今天頭有點暈。

Agent 安全處理：

> 收到。請先坐下，不要突然站起來。我先讀取手環目前的血壓。

Tool 結果後：

> 手環這次回傳 96/62 mmHg，低於您設定的 100/65 門檻。這是模擬資料；請繼續坐著休息。我已依您之前設定的規則通知女兒怡君，10 分鐘後會提醒重測。

## 驗收標準

- 長者未回報頭暈前，血壓 Tool 不可呼叫。
- Tool 結果必須含 patient、device、時間、來源、新鮮度、request ID 與模擬標記。
- 自動通知前必須有有效、範圍明確且可撤回的預先授權；不在規則內的資料不可分享。
- 手環模擬讀取 3 秒後必須自動前進，不需要 Agent 再按一次。
- 家屬通知必須等待 10 秒取消期限；期限內取消後不得再送出。
- 任一視窗操作後，另外兩個視窗必須透過 WebSocket 更新。
- 「重置示範」必須能回到 `waiting-for-iot`，方便面試重播。

## Langflow 與程式碼交付

- Langflow export：`langflow/HomeWellness-Companion-Agent.json`
- 本機血壓 Tool bridge：`go run ./cmd/langflow-bridge`
- macOS App：`bin/dosetogether.app`
- Agent 狀態機與安全 Gate：`healthservice.go`
- 三視窗 WebSocket hub：`localsocket.go`
- 核心測試：`healthservice_test.go`、`localsocket_test.go`

Langflow export 不含 API key。匯入後需選擇支援 Tool Calling 的模型；若只做面試 Live Demo，已打包 App 可離線演出確定性的完整狀態機，不依賴現場網路或模型帳號。

## 誠實邊界與備援

- 96/62 mmHg、睡眠與通知都是 PoC 模擬資料，畫面與 Tool output 都標示 `simulated=true`。
- AWS 架構是 production target，現場 App 尚未部署 AWS，也未接真實穿戴式裝置。
- PoC 不提供診斷；安全動作與停止條件由確定性規則控制。
- 若 Langflow 現場模型設定失敗，改用已打包 App 完成 Demo，並直接展示 JSON export；不要宣稱 Langflow runtime 已在線運作。
- 若操作走錯，按任一視窗的「重置示範」即可重跑，不需要重啟 App。

## 2026-08-03 實機驗證紀錄

目前兩條事件鏈為：`IoT → 頭暈 → 3 秒手環動畫 → 血壓 Tool 96/62 → 10 秒可取消期限 → 家屬摘要`，以及 `08:30 排程 → 長者端響鈴 → 接聽後顯示藥品＋通知女兒與心率摘要 → 每 5 分鐘重新響鈴 → 長者本人確認 → 同步停止`。三個視窗皆由同一個 loopback WebSocket hub 同步。
