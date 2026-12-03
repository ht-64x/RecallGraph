# AGENTS.md — AI 助学 Agent 项目工程规范与协作协议

本文件为本仓库的全局最高约束。所有 AI 编程助手在读取代码、设计方案或生成代码前，必须严格遵守以下规则。

## 1. 项目定位与文档分工

* **项目目标**：开源可自部署的理科自适应 AI 助学 Agent（混合检索 RAG + 独立进程 MCP + LangGraph 状态机 + L1/L2/L3 分层记忆与 FSRS + 自动化 Eval）。
* **分级部署原则**：
  * **Core Profile（默认档）**：最小依赖，一键 `docker compose up -d` 即可在普通笔记本或轻量云主机运行。
  * **Optional Profile（扩展档）**：重型能力（如 Manim 服务端视频渲染、本地 VLM）必须通过独立 MCP Server 与 Docker Compose `profiles` 插件化扩展，严禁耦合进核心后端。
* **文档职责**：
  * `AGENTS.md`（本文件）：静态架构红线、编码契约、协作模式与校验命令。
  * `plan.md`：分阶段原子窗口排期（W01–W13）、接口契约、验收标准（DoD）与进度勾选。

## 2. 架构硬约束（NEVER 列表）

以下红线在核心仓库（Core Profile）任何窗口下均不可违背：

* **禁止在 Core Profile 中引入 Redis / Celery / ARQ**：所有状态持久化与异步任务（`ingest_tasks`）统一收敛至 PostgreSQL + FastAPI `BackgroundTasks`，降低开源自部署门槛。
* **禁止在核心后端引入重型推理或视频渲染依赖**：所有 LLM / Embedding / Rerank / 文档解析一律通过云端 API 适配器调用，严禁引入 `torch`、`transformers`、`manim`、`ffmpeg` 等重型库。动画讲解默认通过 MCP 生成浏览器端 SVG/HTML5 交互代码。
* **禁止用 `pdfplumber` 解析理科公式**：RAG 输入源统一为标准 Markdown+LaTeX，切分器严禁切断 `$$...$$` 与 `$...$` 公式块。
* **禁止依赖 PostgreSQL 原生中文分词**：中文全文检索必须在 Python 应用层使用 `jieba.cut_for_search` 预分词为空格分隔词串，再写入 `to_tsvector('simple', ...)`。
* **禁止在请求内 fork `stdio` MCP 子进程**：MCP Server 必须作为独立进程通过 Streamable HTTP / SSE（端口 `8001`）提供服务，FastAPI 在 `lifespan` 中维护长连接 Client。
* **禁止裸跑未隔离的 Python 代码**：验算沙箱必须运行在独立子进程中，使用 `resource.setrlimit` 强制限制内存（`RLIMIT_AS <= 256MB`）与 CPU 时间（`RLIMIT_CPU <= 3s`），仅开放 `math`/`sympy`/`numpy` 白名单。
* **禁止在应用代码中使用内存 Checkpointer**：LangGraph 状态持久化必须接入 `PostgresSaver`，按 `thread_id` 隔离会话。
* **禁止在 W01–W07 期间修改 `frontend/`**：现有前端白模处于冻结状态，仅作为需求原型参考，统一在 W08 联调阶段对接真实 API。

## 3. 协作与带教执行协议

1. **单窗口原子隔离**：每次对话只执行用户明确指定的 1 个窗口（如 `W03`）。严禁提前实现后续窗口功能，严禁顺手重构无关文件。
2. **契约先行**：修改任何代码前，先用 3–5 句话说明本窗口的数据流向、接口 Schema 变更与边界风险，**等待用户确认后再写代码**。
3. **代码分工边界**：
   * **AI 全权代工**：`frontend/` 联调代码、`Dockerfile`、`docker-compose*.yml`、`deploy/nginx.conf`、数据库建表样板、常规只读 REST API、测试脚手架。
   * **用户亲手实现（`[USER_TODO]`）**：凡 `plan.md` 中标注为 `[USER_TODO]` 的核心逻辑（公式保护切分、RRF 融合、沙箱资源限制、FSRS 权重更新、LangGraph 条件边路由、上下文摘要与熔断、结构化输出自修正），AI **只能搭建函数签名、类型注解与步骤注释，留出核心 10–25 行 `# TODO` 由用户补全**。严禁替用户直接写完核心逻辑。
   * **严格 Review**：用户补全 `# TODO` 后，AI 必须从边界条件、异常吞没、异步阻塞、内存安全四个维度做 Code Review。
4. **窗口闭环**：只有跑通本窗口全部 `Acceptance Criteria` 且用户通过 `Interview Check` 后，才允许将 `plan.md` 中对应窗口标记为 `[x]`。

## 4. 目录结构与边界

```text
backend/app/
├── main.py            # FastAPI 入口、lifespan、CORS 与 SSE 路由
├── config.py          # pydantic-settings 配置，严禁硬编码密钥
├── schemas/           # SSE 事件协议与 LLM 结构化输出 Pydantic 模型
├── api/               # 常规 REST 路由（documents / memory / threads）
├── db/                # PostgreSQL(pgvector) 异步连接池与表模型
├── rag/               # Markdown+LaTeX 切分、jieba 预分词、RRF、Rerank
├── mcp_server/        # 独立 MCP Server（8001 端口）、验算沙箱与动画工具
├── memory/            # L1/L2/L3 分层记忆与 py-fsrs 调度
├── agent/             # LangGraph 三模式状态机、上下文压缩、护栏、原生循环对照
└── observability/     # agent_traces 记录、重试与降级封装
frontend/              # Next.js + Tailwind + KaTeX（W01–W07 冻结，W08 联调）
eval/                  # Ground Truth 数据集与自动化评测脚本
```

## 5. 编码规范与核心接口契约

* **Python 版本与风格**：Python 3.11+，所有函数必须有完整 Type Hints；使用 `pydantic` v2 定义所有入参、出参与 LLM Structured Output。
* **异步规范**：数据库查询（`psycopg` async pool）与外部 API 请求（`httpx.AsyncClient` / `AsyncOpenAI`）必须使用 `async/await`，严禁在 `async def` 路由中调用阻塞式 `requests` 或 `time.sleep`。
* **统一 SSE 事件协议**：`/api/chat/stream` 只能按以下事件类型推送 JSON 载荷，严禁吐裸文本：
  * `status`（节点执行状态） / `citation`（教材引用片段） / `tool_call`（工具调用状态） / `media`（轻量动画/图解载荷） / `token`（正文增量） / `done` / `error`
* **错误处理**：严禁 `except Exception: pass`。外部 API 调用（Rerank、LLM、MCP）必须设置显式超时与降级逻辑，并在降级时输出结构化 Warning 日志。
* **安全红线**：严禁将 `.env`、API Key、服务器密码写入任何代码或提交至 Git。

## 6. 本地开发与验证命令

完成代码修改后，必须按需运行以下命令验证无回归：

* 启动数据库：`docker compose up -d postgres`
* 启动 MCP Server：`uvicorn backend.app.mcp_server.server:app --port 8001 --reload`
* 启动后端 API：`uvicorn backend.app.main:app --port 8000 --reload`
* 运行单元测试：`pytest tests/ -v`
* 代码格式检查（如已安装）：`ruff check backend/`