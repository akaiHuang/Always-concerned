# Langflow workflow deliverable

`HomeWellness-Companion-Agent.json` is generated from Langflow's official current `Simple Agent` starter project and keeps the full component payload needed by the visual editor.

## Import and run

1. Start the local demo tool bridge:

   ```bash
   go run ./cmd/langflow-bridge
   ```

2. In Langflow, choose **Upload a flow** and import `HomeWellness-Companion-Agent.json`.
3. The local interview path is deterministic and does not require a model or API key. The disconnected **Production LLM Agent** remains on the canvas only to explain the future LangChain/Langflow orchestration design.
4. `demo-inputs.json` 提供三組可重複執行的輸入：`dizziness_low_bp`、`medication_due`、`stale_sensor_data`。
5. 不操作 Langflow 畫布，直接從終端機執行完整 Flow API：

   ```bash
   node tools/run_langflow_demo.mjs dizziness_low_bp
   node tools/run_langflow_demo.mjs medication_due
   node tools/run_langflow_demo.mjs stale_sensor_data
   ```

6. Confirm that the deterministic Demo Agent receives the Safety Gate and Tool results, reports the simulated `96/62 mmHg` reading, and follows the preauthorized relationship-contact policy. AWS IoT Core, Lambda, DynamoDB, and SNS are clearly labeled mocks in this local PoC; only the Go blood-pressure bridge is a live local HTTP Tool.

The production Agent node is not connected to the local Demo Output, so running these cases never loads `qwen3:4b`. Production notification routing must remain deterministic in the Safety Gate/backend rather than relying only on a model to call SNS.

The Go bridge is a deterministic interview PoC, not a medical device or diagnosis service. Its `simulated: true` field must remain visible in the Agent response.

Regenerate the export with:

```bash
node tools/generate_langflow_export.mjs
```
