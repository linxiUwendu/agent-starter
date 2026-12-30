# Agent Harness（旅游垂直运行时）

本仓库把 **Harness** 定义为包在模型外面的运行时：编排、工具、循环策略、会话/记忆、SSE 协议、Mock/fallback、以及评测。模型只负责某一步的规划 JSON 或最终 Markdown。

```text
User → Harness (Nest TravelService)
         ├─ runId
         ├─ Tool Loop + 重复调用 finish
         ├─ RAG / POI
         ├─ memory
         └─ Model adapter (cursor-agent / Mock / fallback)
       → SSE start/phase/context/delta/done
```

## 当前已启用

| 能力 | 实现 |
|------|------|
| 编排 | `streamTravelChat` → `runToolLoop` → 生成 |
| 工具运行时 | `TRAVEL_TOOL_REGISTRY` + `executeTravelTool` |
| 循环上限 | `finish`、rules 第二轮停、`TRAVEL_TOOL_LOOP_MAX_ITERATIONS`、agent 规划轮次上限 |
| **runId** | 每轮聊天生成 UUID，写入 SSE `start` / `context` / `done` / `error` 与后端日志 |
| **重复工具 finish** | 连续两轮 `tool_calls` 指纹相同则 `finish`，reason=`duplicate_tool_calls`，不再二次执行 |
| 模型适配 | `CursorAgentService`；`MOCK_AGENT`；`TRAVEL_ANSWER=fallback` |
| 记忆 | SQLite `user_memory.content_md`，prompt 截断 |
| 协议 | SSE 分阶段事件 |
| **Golden eval** | 20 条用例，`pnpm eval`（Mock/rules，打真实 `travel.db`）。洛阳/扬州暂无城市 KB，用例不强制 RAG 命中 |

## 怎么跑

```bash
# 单元/集成测试（含 golden-eval.spec）
pnpm test

# 只跑 20 条 golden eval，打印通过/失败摘要
pnpm eval
```

`pnpm eval` 默认 `MOCK_AGENT=true`、`TRAVEL_TOOL_PLANNER=rules`，不调用 cursor-agent。

SSE 里看 `runId`：

```text
event: start
data: {"runId":"..."}

event: done
data: {"answer":"...","runId":"...","conversationId":"..."}
```

后端日志关键字：`travel chat runId=`。

## 明确不做（本阶段）

- 不引入 LangChain / 通用多 Agent 平台
- 不把聊天主链路从 SSE 改成双向流
- 轨迹表、护栏扫描、`clientMessageId` 幂等：见下方「下一步」

## 下一步行动

1. **Phase 2 轨迹落库**：`agent_runs` / `agent_run_steps`，按 `runId` 回放 Tool Loop。
2. **Phase 4 护栏**：上传文档 PII/密钥扫描；记忆不写敏感信息；eval 增加负例。
3. **Phase 5 幂等**：请求带 `clientMessageId`，重试不双写会话。
4. **Phase 6 多模型**：DeepSeek/OpenAI 只替换 generate/plan，工具仍由 harness 执行。
5. **Eval 加严**：答案约束（忌口）、延迟 P95；CI 继续跑 `golden-eval.spec`。

面试口述见 [INTERVIEW.md](./INTERVIEW.md) 的 Harness 小节。
