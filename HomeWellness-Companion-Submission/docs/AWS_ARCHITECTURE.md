# HomeWellness Companion：Technical Architecture & AI Workflow

本文件是簡報 P13–P14 的單一事實來源，直接對齊 `TPM Assignment.pdf` 的第二部分：

1. 使用 Langflow 編排具備 Memory 與 Tool Calling 的 AI Agent。
2. 長者說「我今天頭有點暈」時，Agent 觸發 IoT 手環血壓 Tool。
3. IoT 裝置資料透過 AWS IoT Core、Lambda、DynamoDB 與 Langflow backend 即時協作。

## 1. 架構結論

- **裝置資料先可信，才交給 Agent。** IoT 事件先經過 schema、時間、新鮮度、裝置身分與冪等驗證。
- **健康 Memory 與聊天 Memory 分開。** DynamoDB 保存結構化健康史、用藥版本與事件；Langflow session memory 只保存短期對話上下文。
- **模型可以選 Tool，不能自行執行任何 URL。** 後端只接受 allowlist 中的 Tool，並再次驗證輸入、身分、裝置綁定與輸出 schema。
- **安全規則與通報政策不交給模型決定。** Step Functions／Go rules 驗證可撤回的事前授權、觸發條件、通知對象與人工接手機制。
- **所有回應可追溯。** 原始事件、載入的 Memory 版本、模型請求、Tool trace、通報政策版本、路由與送達結果分開保存。

## 2. AWS 即時事件架構

```mermaid
flowchart LR
  subgraph HOME["家庭端"]
    BAND["IoT 手環\n心率 睡眠 血壓"]
    HUB["Home Gateway\nGo Edge Adapter"]
    APPS["長者 App\n關係人 App"]
    BAND --> HUB
  end

  subgraph AWS["AWS Cloud / VPC"]
    IOT["AWS IoT Core\nMQTT mTLS + Device Shadow"]
    INGEST["Lambda Ingest\nschema freshness idempotency"]
    DB[("DynamoDB\nHealth Memory + Event Log")]
    BUS["EventBridge\nevent routing"]
    GATE["Step Functions\nEvent + Safety Gate"]
    LF["Langflow on ECS Fargate\nAgent Orchestration"]
    MODEL["Amazon Bedrock\nTool-capable model"]
    TOOL["Lambda Tool Router\nread_current_blood_pressure"]
    WS["API Gateway WebSocket\nreal-time dialogue"]
    SNS["Amazon SNS\nrelationship delivery"]
    STOP["Fail closed\n固定安全流程"]
  end

  HUB -->|"1. MQTT mTLS"| IOT
  IOT -->|"2. IoT Rule"| INGEST
  INGEST -->|"3. normalized event"| DB
  INGEST -->|"4. trigger"| BUS --> GATE
  GATE -->|"5. safe event"| LF
  LF -->|"6. authorized context"| DB
  LF -->|"7. inference"| MODEL
  LF -->|"8. allowlisted function"| TOOL
  TOOL -->|"fresh reading / request"| IOT
  TOOL -->|"tool_result"| LF
  LF -->|"9. response"| WS --> APPS
  GATE -->|"10. policy active + trigger matched"| SNS --> APPS
  GATE -->|"policy missing invalid or out of scope"| STOP
```

### 2.1 資料路徑

| 步驟 | 服務 | 責任 | 失敗策略 |
| --- | --- | --- | --- |
| 1 | IoT device／Home Gateway | 以裝置憑證送出 telemetry；離線時只保留本機安全提示與待同步事件 | 不在裝置端執行生成式診斷 |
| 2 | AWS IoT Core | MQTT mTLS、Thing policy、Device Shadow 與 IoT Rule | 未授權 topic 拒絕；裝置狀態與健康事件使用不同 topic |
| 3 | Lambda Ingest | 驗證 schema、`measured_at`、`event_id`、裝置綁定與新鮮度 | 不合法事件進 DLQ／監控，不交給 Agent |
| 4 | DynamoDB | 保存結構化 Memory、事件、Tool trace、通報政策版本與稽核紀錄 | 寫入使用 idempotency key；敏感影像另存 S3 |
| 5 | EventBridge／Step Functions | 路由事件，執行確定性 Safety Gate，並讀取有效的事前通報設定 | 高風險或資料衝突時停止推論；政策無效或超出範圍時不分享資料 |
| 6 | Langflow on ECS Fargate | 組合 prompt、Memory、Tool registry 與模型回應 | Fargate 在私有子網；任務角色採最小權限 |
| 7 | API Gateway WebSocket／SNS | 即時對話；依有效政策自動通知預設關係人 | 保存每位收件人的送達狀態；無法聯繫時切換備援流程，不把送出視為送達 |

## 3. Langflow AI Agent 工作流

### 3.1 正式版邏輯

```mermaid
flowchart TD
  INPUT["IoT 主動事件／長者語句"] --> PRE["Preflight Gate\n身分 事件新鮮度 高風險詞"]
  PRE -->|"blocked"| STOP["固定安全話術／人工或緊急流程"]
  PRE -->|"continue"| MEMORY["Load Patient Context\n健康史 用藥版本 個人基線 近期事件"]
  MEMORY --> AGENT["Langflow Agent\nBedrock model + tool registry"]
  AGENT -->|"直接回應"| POST["Post-response Safety Gate"]
  AGENT -->|"tool_use"| TOOLCHECK["Tool Policy\nallowlist schema IAM device binding"]
  TOOLCHECK -->|"rejected"| STOP
  TOOLCHECK --> BP["read_current_blood_pressure"]
  BP --> VALIDATE["Validate tool_result\nvalue unit time source freshness simulated"]
  VALIDATE -->|"invalid / stale"| STOP
  VALIDATE --> AGENT
  POST --> REPLY["長者端：解釋觀察＋一個下一步"]
  REPLY --> POLICY["Load Notification Policy\n版本 效期 對象 條件 摘要範圍"]
  POLICY -->|"有效且符合觸發條件"| NOTIFY["最小必要摘要 → 預設關係人"]
  POLICY -->|"缺少 無效 超出範圍"| NOSHARE["不分享資料／固定安全流程"]
  NOTIFY --> DELIVERY{"送達？"}
  DELIVERY -->|"是"| AUDIT["保存政策版本 路由與結果"]
  DELIVERY -->|"否"| FALLBACK["備援聯絡／固定安全流程"] --> AUDIT
  NOSHARE --> AUDIT
```

### 3.2 本次匯出 JSON 的實際節點

`langflow/HomeWellness-Companion-Agent.json` 由官方 current Simple Agent starter 產生，目前是 **5 nodes、3 edges**：

```text
Chat Input ───────────────→ Agent ───────────────→ Chat Output
                               ↑
Read Current Blood Pressure Tool

Note node：只放 Demo 說明，不參與執行
```

- Chat Input 與 Chat Output 使用 `session_id=patient-001-demo`。
- Agent 使用 `context_id=patient-001`，讀取最近 12 則對話作為短期 chat memory。
- `read_current_blood_pressure` Tool 指向本機 Go bridge：`http://127.0.0.1:34115/api/demo/blood-pressure`。
- JSON 不包含 API key；匯入後必須選擇支援 Tool Calling 的模型。
- 本機 App 的 Go 狀態機已驗證相同事件順序；Langflow 匯入端仍需模型憑證與允許本機 Tool endpoint 的開發環境設定。

## 4. Memory 設計

「Memory」不能只等於完整聊天紀錄。正式版拆成三層，並在每次執行時記錄使用了哪個版本。

| Memory layer | 內容 | 讀取方式 | 保存策略 |
| --- | --- | --- | --- |
| Patient Profile | 慢性病摘要、過敏、個人血壓門檻、語言與無障礙偏好 | `patient_id`＋授權範圍 | 版本化；變更需留下操作者與來源 |
| Medication Memory | 有效藥單版本、服用時段、最近確認與停換藥狀態 | 只載入目前有效版本及最近事件 | 不讓模型覆寫處方；原始資料與摘要分開 |
| Recent Health Context | 近 7 日睡眠／心率基線、最近症狀、量測與環境事件 | 時窗查詢＋資料新鮮度 | 事件追加寫入；過期資料不得描述成目前狀態 |
| Conversation Memory | 最近 12 則對話、未完成問題與使用者偏好 | Langflow `session_id`＋`context_id` | 每位長者與每段 session 隔離；設定 TTL |
| Tool／Notification Policy Memory | Tool input/output、來源、時間、政策版本、通知對象、觸發條件與送達結果 | `agent_session_id`／`event_id` | 稽核保存；模型不得改寫政策或原始結果 |

### 建議的 Agent Context

```json
{
  "patient_id": "patient-001",
  "profile_version": 7,
  "blood_pressure_threshold": "100/65 mmHg",
  "sleep_baseline_7d_hours": 7.1,
  "last_sleep_hours": 5.9,
  "active_medication_order_version": 3,
  "dose_due": "2026-08-03T08:00:00+08:00",
  "recent_events": ["sleep-below-baseline", "dose-due"],
  "communication_preferences": {
    "language": "zh-Hant",
    "voice_speed": "slow",
    "captions": true
  }
}
```

## 5. Tool／Function Calling

### 5.1 Tool 定義

```json
{
  "name": "read_current_blood_pressure",
  "description": "Read the current wristband blood-pressure measurement when the user reports dizziness, weakness, near-fainting, or asks for the current reading.",
  "input_schema": {
    "type": "object",
    "properties": {
      "patient_id": { "type": "string" },
      "device_id": { "type": "string" },
      "max_age_seconds": { "type": "integer", "default": 60 }
    },
    "required": ["patient_id", "device_id"]
  }
}
```

### 5.2 Tool result contract

```json
{
  "patient_id": "patient-001",
  "device_id": "wristband-001",
  "systolic": 96,
  "diastolic": 62,
  "unit": "mmHg",
  "measured_at": "2026-08-03T00:02:00Z",
  "source": "iot-device-shadow",
  "freshness_seconds": 8,
  "simulated": false,
  "request_id": "toolreq-01"
}
```

### 5.3 頭暈情境的執行順序

1. 長者說：「我今天頭有點暈。」
2. Preflight Gate 先輸出固定安全動作：「請先坐下，不要突然站起來。」
3. Agent 依 Tool description 選擇 `read_current_blood_pressure`。
4. Tool Router 驗證 `patient_id`、家庭關係、裝置綁定、allowlist 與 request schema。
5. Lambda 從 Device Shadow 取得新鮮讀值；若過期則要求裝置重新量測。
6. Tool result 通過 `value/unit/measured_at/source/freshness/simulated` 驗證後回給 Agent。
7. Agent 只能說明讀值與個人門檻，不能診斷或改藥。
8. 後端讀取可撤回的事前通報政策；若政策有效且條件符合，系統直接把最小必要摘要送給預設關係人，不在事件發生時重複詢問。
9. 保存 prompt context version、tool trace、`policy_version`、收件人路由與個別送達結果。若政策缺失、無效或超出授權範圍，系統不得自動分享。

## 6. Agent、規則與人的責任邊界

| 元件 | 可以決定 | 不可以決定 |
| --- | --- | --- |
| Langflow Agent／Bedrock | 理解語句、選擇白名單 Tool、把資料改寫成長者易懂說法 | 診斷、調藥、選擇收件人、擴大摘要範圍或繞過通報政策 |
| Lambda Tool Router | 驗證 Tool 名稱、參數、IAM、裝置綁定與輸出 schema | 產生醫療處置、修改通報政策或自行通知關係人 |
| Step Functions／Go rules | 資料新鮮度、停止條件、政策有效性、收件人路由、送達與備援流程 | 用自然語言自行補足缺失健康資料，或在政策無效時分享資料 |
| 長者／關係人 | 事前設定或撤回通報對象與條件、回報症狀、完成後續聯絡 | 透過 Agent 介面直接變更醫師處方 |

## 7. 安全、權限與可觀測性

- IoT 裝置使用獨立憑證與最小 topic policy；App 使用 Cognito 身分與家庭關係授權。
- DynamoDB、S3 與 log 使用 KMS 加密；CloudTrail 保存管理操作，CloudWatch 監控延遲、失敗與重試。
- 不把完整健康資料放入 SNS push payload；通知只帶事件 ID 與最小摘要。
- 每次 Agent 執行保存 `event_id`、`patient_id`、Memory versions、model、prompt version、Tool trace、Safety Gate、`policy_version`、收件人路由與 outcome。
- 重要指標：IoT-to-dialogue latency、Tool success/freshness、blocked unsafe action、notification-policy mismatch、delivery failure、unauthorized／over-scope share（目標 0）、cross-patient memory access（目標 0）。

## 8. PoC 與 AWS 正式版的對照

| 現在可驗證 | AWS 目標 |
| --- | --- |
| Go/Wails 狀態機與 `127.0.0.1:34115` WebSocket | IoT Core + Lambda + EventBridge／Step Functions |
| 三個獨立視窗同步 Agent／長者／單一女兒狀態 | API Gateway WebSocket + Cognito + 多關係人授權 |
| 本機 JSON state、固定個人基線與單一事前通報政策 | DynamoDB 結構化 Memory／event／notification-policy／recipient tables |
| Langflow JSON 的 Agent built-in chat memory | `patient_id` 授權後載入 DynamoDB health／medication context |
| URL Tool 回傳固定 `96/62` 且 `simulated=true` | Lambda Tool Router + Device Shadow／即時量測＋新鮮度驗證 |
| Go rules 在事前政策有效時自動通知單一女兒，並拒絕重複的手動同意指令 | Step Functions 評估 `recipients[]`、各自觸發條件與 SNS／Push 路由 |

### 8.1 已驗證範圍與正式版目標

- **目前 PoC 已驗證：** 一位固定女兒、一組可撤回的事前政策、一個低血壓觸發條件，以及三視窗 WebSocket 同步。事件發生時不再詢問「要不要通知」。
- **正式版資料模型：** `recipients[]` 每筆包含 `relation`、`contact_method`、`trigger_conditions`、`enabled` 與 `minimum_summary_scope`；可依事件嚴重度通知家人、家庭醫師或居服員。
- **安全退路：** 若沒有有效政策、事件超出授權範圍或政策版本衝突，系統不自動分享。臨時分享屬於另一條人工授權流程，不是本次 Demo 的主路徑。

## 9. 官方參考

- [Langflow Agents](https://docs.langflow.org/components-agents)
- [Langflow Memory management](https://docs.langflow.org/memory)
- [AWS IoT Device Shadow](https://docs.aws.amazon.com/iot/latest/developerguide/iot-device-shadows.html)
- [AWS IoT Rules](https://docs.aws.amazon.com/iot/latest/developerguide/iot-create-rule.html)
- [Amazon DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html)
- [Amazon ECS on AWS Fargate](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/getting-started-fargate.html)
- [API Gateway WebSocket APIs](https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-websocket-api-overview.html)
- [Step Functions callback pattern](https://docs.aws.amazon.com/step-functions/latest/dg/connect-to-resource.html)
- [Amazon Bedrock tool use](https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use.html)
