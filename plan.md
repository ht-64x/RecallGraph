# AI 助学 Agent 项目——生产级分步执行计划（Windows 适配修正版 `plan.md`）

> **文档用途**：按原子窗口（`W01`–`W13`）顺序推进的个人执行清单 + AI 编程助手的**单窗口原子执行协议**（不绑定具体天数，按验收标准逐个闭环）。
> **核心目标**：面向 **Agent 开发实习岗**，构建开源可自部署的理科自适应助学 Agent（混合检索 RAG + 独立进程 MCP + LangGraph 状态机 + L1/L2/L3 记忆与 FSRS + 上下文/护栏治理 + 量化 Eval）。
> **里程碑划分**：Phase 2（`W08` 结束）交付本地可完整演示的 **v1.0 成品**（可用于同步投递简历）；Phase 3–4（`W09`–`W13`）补齐轻量动画 MCP、上下文工程、可观测性、自动化 Eval 与公网演示部署。

## 0. 核心范围、分级部署与 Windows 本地开发硬约束

### 0.1 分级部署定位（Core vs Optional）

- **Core Profile（默认档，一键自部署）**：`PostgreSQL(pgvector)` + `FastAPI` + `MCP Server`（含教材检索、防 OOM 验算沙箱、记忆读写、浏览器端 SVG/HTML 交互动画工具）。零重型依赖，普通笔记本与 2 核 2G 演示服务器均可流畅运行。
- **Optional Profile（v2.0 扩展档）**：重型能力（如 Manim/FFmpeg 服务端视频渲染 `mcp-manim`、本地 VLM 解析服务等）通过独立 MCP Server 与 Docker Compose `profiles` 按需插件化接入，绝不耦合进核心后端。

### 0.2 本地开发环境硬约束（Windows 避坑红线）

以下 4 条在启动 `W01` 前定死，避免中后期因异步模型或系统差异大规模返工：

1. **运行环境选择（强烈推荐 WSL2）**：
   - **推荐路径（零坑）**：在 Windows 上安装 **WSL2（Ubuntu 22.04/24.04）+ Docker Desktop（开启 WSL2 Integration）**，把代码仓库放在 WSL2 文件系统内（如 `~/projects/recallgraph`），用 IDE 的 Remote-WSL 打开开发。这样可以直接兼容 `psycopg` 异步事件循环与 `W05` 的 Linux `resource.setrlimit` 沙箱，与 `W12` 生产 Linux 服务器 100% 一致。
   - **备选路径（原生 Windows PowerShell）**：若暂时只在原生 Windows 跑后端，必须同时遵守三条补丁规则：
     - Python 异步入口必须显式切换为 `WindowsSelectorEventLoopPolicy`（否则 `psycopg` 异步连接池会因默认的 `ProactorEventLoop` 直接报错）；
     - 终端测试 SSE 必须使用 `curl.exe -N`（PowerShell 默认把 `curl` 映射为 `Invoke-WebRequest`，不支持原生流式参数）；
     - `W05` 沙箱中的 `resource.setrlimit` 在 Windows 上不存在，本地开发时需在代码中做平台降级分支，并在 Docker 容器中验证防 OOM 验收标准。
2. **Python 版本与包管理锁定**：锁定 **Python 3.11 或 3.12**（不要用 3.13+ 踩二进制包兼容坑），统一使用 **`uv`** 管理虚拟环境与 `pyproject.toml` / `uv.lock`，禁止混用全局 `pip`。
3. **全链路异步统一**：FastAPI 是异步框架，`W01` 起全链路统一 `async/await` + `psycopg_pool.AsyncConnectionPool`，对应 `W07` 的 `AsyncPostgresSaver`，严禁在异步路由里混写同步阻塞数据库调用。
4. **编码与行尾规范**：所有代码与配置文件统一 `UTF-8`（无 BOM），行尾统一 `LF`（仓库根目录配置 `.gitattributes` 为 `* text=auto eol=lf`），防止 `W12` 打包 Linux 容器时因 Windows `CRLF` 报错。

### 0.3 前端策略与 v1.0 范围边界

- **前端处理策略（后端契约优先）**：现有 `frontend/` 白模仅用于事先确认产品功能与交互原型，**保留并冻结**，`W01`–`W07` 严禁修改前端代码，也**不迁就现有前端 Mock 数据字段**；所有 REST 与 SSE 接口契约以**后端领域模型与本文档 `0.4` 节为唯一真源（Single Source of Truth）**；`W08` 联调时由前端适配并重构对接真实后端 API，未实现项置灰隐藏。
- **v1.0 核心闭环（`W01`–`W08`）**：
  1. 教材上传（异步入库）+ 公式保护切分 + 中文混合检索与 Rerank；
  2. 独立 MCP Server（教材检索 + 防 OOM Python 验算沙箱 + 记忆读写）；
  3. LangGraph 三模式状态机：`study`（教材伴学讲解）、`practice`（出题自纠错与批改归因）、`review`（基于历史错因定向出变式题检验）；
  4. 学习地图（按章节聚合的掌握度 + 可视化错题台账）。
- **明确降级/不做（v1.0 Out of Scope）**：
  - 不在核心后端耦合 Manim/FFmpeg 视频渲染（`W09` 先落地浏览器端 SVG/HTML 交互动画 MCP；若需 Manim，后续拆为独立 `mcp-manim` 可选容器）；
  - 不做 `.docx`/`.pdf` 复杂试卷自动拆题流水线（v1.0 仅支持预置 JSON 种子题库 + Agent 现场出题验算）；
  - 不做自动抽取知识点前置依赖边（学习地图直接基于 `chapter_path` 分组展示）。

## 0.4 前后端接口契约总览（REST + SSE）

| 类型     | 接口路径                                                  | 用途                                                         | 落地窗口  |
| :------- | :-------------------------------------------------------- | :----------------------------------------------------------- | :-------- |
| **SSE**  | `POST /api/chat/stream`                                   | 核心对话/出题/伴学/复习流（支持 `mode`: `study`/`practice`/`review`） | W01 / W07 |
| **REST** | `GET /api/documents` / `DELETE /api/documents/{id}`       | 教材列表查询与删除                                           | W02       |
| **REST** | `POST /api/documents/upload` & `GET /api/tasks/{task_id}` | 异步上传入库与进度轮询                                       | W02       |
| **REST** | `GET /api/documents/{id}/chapters` & `/chunks`            | 伴学页右侧教材目录树与原文对照读取                           | W02       |
| **REST** | `GET /api/review/due`                                     | 复习页左侧：拉取 FSRS 到期薄弱点及历史错因                   | W06       |
| **REST** | `GET /api/memory/map` & `GET /api/memory/errors`          | 学习地图（章节掌握度）与可视化错题台账（支持按错因筛选）     | W06       |
| **REST** | `GET /api/threads` / `DELETE /api/threads/{thread_id}`    | 侧边栏历史会话列表与切换                                     | W07       |

### `POST /api/chat/stream` 请求体与 SSE 异常语义约定（W01 定死）

- **Request Body（JSON）**：
  - `thread_id: str`（会话 ID，前端生成 UUID 或复用历史线程）
  - `mode: Literal["study", "practice", "review"]`（默认 `"study"`）
  - `message: str`（用户输入文本，非空）
  - `document_ids: list[str] = []`（可选，限定检索的教材范围）
- **SSE 帧格式**：严格遵循 `event: <event_type>\ndata: <utf8_json>\n\n`，响应头强制携带 `Cache-Control: no-cache`、`Connection: keep-alive`、`X-Accel-Buffering: no`。
- **流内错误处理语义**：一旦进入 `StreamingResponse`，HTTP 状态码已固定为 `200`。任何发生在流开始后的错误（如 LLM 超时、API Key 无效、MCP 断开）必须被 `try/except` 捕获，输出一条 `event: error`（包含 `code` 与 `message`），严禁未捕获异常导致连接静默断开。

## Phase 1：工程底座 + 生产级中文混合检索 RAG

### `[x]` W01：Windows 环境初始化、PG 异步底座与结构化 SSE 协议（细化执行手册）

- **Target Files**：`.gitignore`, `.gitattributes`, `docker-compose.yml`, `.env.example`, `backend/pyproject.toml`, `backend/app/config.py`, `backend/app/db/session.py`, `backend/app/schemas/sse.py`, `backend/app/main.py`
- **执行原则（防止零基础陷入复制粘贴黑盒）**：**禁止一次性把整个 W01 丢给 AI 生成**。严格按下面 `W01-0` → `W01-A` → `W01-B` → `W01-C` → `W01-D` 五个原子步骤推进，每步验收通过后再进入下一步。

#### W01-0：写代码前的环境自检与基线锁定（用户亲手执行）

1. **检查并安装基础工具**（在 WSL2 Ubuntu 终端或 PowerShell 中逐条执行）：

   ```bash
   git --version
   python --version          # 必须是 3.11.x 或 3.12.x（WSL2 下用 python3 --version）
   uv --version              # 若未安装：PowerShell 执行 irm https://astral.sh/uv/install.ps1 | iex
   docker --version
   docker compose version    # 确保 Docker Desktop 已启动且绿灯
   ```

2. **创建安全红线文件**：

   - 在仓库根目录创建 `.gitignore`，至少写入：`.env`、`.venv/`、`__pycache__/`、`*.pyc`、`.pytest_cache/`。
   - 在仓库根目录创建 `.gitattributes`，写入：`* text=auto eol=lf`。

3. **提交干净的 Git 初始基线**：在 IDE 的 Source Control 面板（或终端）将现有的 `plan.md`、`AGENTS.md`、`frontend/`、`.gitignore`、`.gitattributes` 提交为 `chore: initial baseline before w01`。

4. **独立验证云端 LLM API Key（隔离网络与代码问题）**：

   - 在写任何后端代码前，先用 `curl`（原生 PowerShell 必须用 `curl.exe`）直接请求一次你的 OpenAI 兼容接口（`/v1/chat/completions`），确认能收到正常回复。若这一步不通，先解决网络/代理/Key 余额问题，不要往后走。

5. **锁定后端接口契约（不以现有前端 Mock 为准）**：以本文档 `0.4` 节定义的 REST 路径、`POST /api/chat/stream` 请求体与 SSE 事件协议作为唯一契约基准，直接进入 `W01-A`；无需迁就 `frontend/` 中的原型 Mock 字段，前端统一在 `W08` 适配后端。

#### W01-A：独立拉起 PostgreSQL + pgvector 容器（零 Python 代码）

- **AI 分工**：让 AI 仅生成 `docker-compose.yml` 与 `.env.example`（你手动复制一份 `.env.example` 为 `.env` 并填入本地密码与 LLM Key）。

- **要求**：

  - 镜像固定为 `pgvector/pgvector:pg16`；
  - 启动参数配置 `shared_buffers=256MB`；
  - 挂载命名卷（如 `pgdata:/var/lib/postgresql/data`）并配置 `healthcheck`（`pg_isready`）。

- **用户验收命令**：

  ```bash
  docker compose up -d
  docker compose ps
  # 进入容器激活并校验 vector 扩展
  docker compose exec postgres psql -U postgres -d recallgraph -c "CREATE EXTENSION IF NOT EXISTS vector;"
  docker compose exec postgres psql -U postgres -d recallgraph -c "SELECT extname, extversion FROM pg_extension WHERE extname = 'vector';"
  ```

- **通过标准**：`docker compose ps` 显示 `healthy`，查询结果明确打印 `vector` 及其版本号。

#### W01-B：`uv` 初始化后端、异步连接池与 `/health`

- **AI 分工**：让 AI 生成 `backend/pyproject.toml`（或由你执行 `uv init` + `uv add`）、`backend/app/config.py`、`backend/app/db/session.py`、`backend/app/main.py`（此时只含 `lifespan` 和 `/health`）。

- **核心依赖**：`fastapi`, `uvicorn[standard]`, `psycopg[binary,pool]`, `pgvector`, `pydantic-settings`, `openai`。

- **架构硬要求**：

  - `config.py` 使用 `pydantic-settings` 从 `.env` 读取配置（`DATABASE_URL`, `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL`），缺少必填项时启动直接报错（Fail Fast）；
  - `db/session.py` 使用 `psycopg_pool.AsyncConnectionPool`（`open=False` 构造，在 FastAPI `lifespan` 启动时 `await pool.open()`，关闭时 `await pool.close()`）；
  - 若使用**原生 Windows**运行，在启动入口显式设置 `asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())`；
  - `GET /health` 真实执行 `SELECT 1` 与 `SELECT 1 FROM pg_extension WHERE extname = 'vector'`，成功返回 HTTP `200`，数据库异常时返回 HTTP `503`。

- **用户验收命令**：

  ```bash
  cd backend
  uv run uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
  # 新开一个终端验证（PowerShell 用 curl.exe）
  curl.exe -i http://127.0.0.1:8000/health
  ```

- **通过标准**：返回 `HTTP/1.1 200 OK`，JSON 中包含数据库与 `pgvector` 状态为正常。

#### W01-C：结构化 SSE 协议与 `/api/chat/stream` 流式转发

- **AI 分工**：让 AI 编写 `backend/app/schemas/sse.py`，并在 `backend/app/main.py` 中新增 `POST /api/chat/stream`。

- **架构硬要求**：

  - 在 `schemas/sse.py` 中定义 `ChatStreamRequest` 与统一的 SSE 序列化辅助函数，定死 6 类事件：
    - `event: status`（当前节点状态，如“正在检索教材”/“正在沙箱验算”）
    - `event: citation`（检索命中的教材片段与章节来源）
    - `event: tool_call`（工具调用名与执行状态）
    - `event: media`（承载浏览器端轻量 SVG/HTML 交互动画或图解的载荷）
    - `event: token`（正文流式增量文本）
    - `event: done` / `event: error`
  - `/api/chat/stream` 使用 `openai.AsyncOpenAI` 发起 `stream=True` 请求，通过异步生成器（`async def event_generator()` + `yield`）包裹在 `StreamingResponse(..., media_type="text/event-stream")` 中逐块推送。

- **用户验收命令**（PowerShell 务必用 `curl.exe -N`，WSL2/Git Bash 用 `curl -N`）：

  ```bash
  curl.exe -N -X POST http://127.0.0.1:8000/api/chat/stream ^
    -H "Content-Type: application/json" ^
    -d "{\"thread_id\":\"test-1\",\"mode\":\"study\",\"message\":\"用两句话解释牛顿第二定律\"}"
  ```

- **通过标准**：终端**逐字实时**打印 `event: status` → 多个 `event: token` → `event: done`，而非卡顿数秒后整段输出。

#### W01-D：反黑盒故障注入测试与 W01 闭环提交

1. **故障测试 1（断库测试）**：执行 `docker compose stop postgres`，请求 `/health`，验证返回 `503` 且服务未崩溃；随后 `docker compose start postgres` 恢复。
2. **故障测试 2（错误 Key 测试）**：临时将 `.env` 中 `LLM_API_KEY` 改错一位并重启后端，调用 `/api/chat/stream`，验证流内正确吐出 `event: error` 而非静默断开；测试完改回正确 Key。
3. **代码自查（必须能口头讲清）**：
   - 为什么数据库连接池要放在 FastAPI `lifespan` 中初始化与关闭，而不是写成全局单例？
   - `StreamingResponse` 配合 `async def` + `yield` 是如何做到“边生成边发送”的？
   - 为什么 `curl` 必须加 `-N`，且后端要加 `X-Accel-Buffering: no`？
4. **安全与提交检查**：运行 `git status`，确认 `.env` 和 `.venv/` **绝对没有**出现在待提交列表中，提交 `feat(w01): init pgvector, async db pool, health check and structured sse`。

- **Interview Check**：为什么 Agent 场景普遍用 SSE 而不是 WebSocket？结构化 SSE 事件契约如何解耦多节点 Agent 与前端渲染？为什么 HTTP 流式响应一旦开始输出就无法再修改状态码？

### `[ ]` W02：Markdown+LaTeX 公式保护切分、异步入库与教材只读 API

- **Target Files**：`backend/app/db/models.py`, `backend/app/rag/chunker.py`, `backend/app/rag/ingest.py`, `backend/app/api/documents.py`
- **AI 分工**：建表与 REST 接口由 AI 写；**`chunker.py` 中的按标题层级切分与 `$$...$$` 公式块完整性保护逻辑设为 `[USER_TODO]`**。
- **Atomic Tasks**：
  1. 准备 1 份 15–30 页理科章节教材，通过 MinerU（离线 Colab 或云端 API）转为标准 Markdown+LaTeX 存入 `data/`（UTF-8 编码）。
  2. 在 PG 创建 `documents`、`doc_chunks`（含 `chapter_path`, `content`, `embedding vector(1536)`, `content_tsv tsvector` 及 HNSW / GIN 索引）与 `ingest_tasks`（异步任务状态表）。
  3. 实现 `chunker.py`：解析 Markdown 标题树生成 `chapter_path`，按阈值 + Overlap 切分，**严禁在 `$$...$$` 或 `$...$` 中间截断**。
  4. 引入 `jieba`，入库时将中文 `content` 经 `jieba.cut_for_search` 转为空格分隔词串，写入 `to_tsvector('simple', tokenized_text)`，同时批量写入 `embedding`（统一使用 `W01` 的异步连接池）。
  5. 使用 `FastAPI BackgroundTasks` + `ingest_tasks` 表实现 `POST /api/documents/upload`（200ms 内返回 `task_id`）及 `GET /api/tasks/{task_id}`，并补齐 `GET/DELETE /api/documents` 与 `GET /api/documents/{id}/chapters`、`/chunks`。
- **Acceptance Criteria**：
  - 上传 Markdown 教材接口在 200ms 内返回 `task_id`，后台异步完成入库。
  - 单元测试验证跨行 `$$...$$` 公式块未被腰斩；`GET /api/documents/{id}/chapters` 正常返回目录树。
- **Interview Check**：为什么原版 PostgreSQL 不能直接对中文做 `tsvector` 全文检索？应用层 `jieba` 预分词相比编译 `zhparser` 有什么工程取舍？

### `[ ]` W03：PostgreSQL 混合检索（Hybrid Search）与手写 RRF 融合

- **Target Files**：`backend/app/rag/retriever.py`, `tests/test_rrf.py`
- **AI 分工**：SQL 封装由 AI 辅助；**RRF 融合排序核心函数设为 `[USER_TODO]`**。
- **Atomic Tasks**：
  1. 实现 `vector_search(query_embedding, top_k=20)`（`pgvector` 余弦距离 `<=>`）。
  2. 实现 `keyword_search(query_text, top_k=20)`：查询词经 `jieba.cut_for_search` 分词后，使用 `plainto_tsquery('simple', ...)` 配合 `ts_rank` 检索。
  3. 手写 RRF 融合公式 $\text{score}(d) = \sum \frac{1}{k + \text{rank}_i(d)}$（$k=60$），合并两路召回并去重排序。
  4. 暴露调试接口 `POST /api/rag/search`。
- **Acceptance Criteria**：
  - 针对含专有名词/定理名/公式符号的查询，混合检索排序明显优于单一向量检索。
  - `uv run pytest tests/test_rrf.py` 通过空结果、单路命中、双路重复合并等边界测试。
- **Interview Check**：为什么需要“向量 + 关键词”混合检索？RRF 相比直接将两路相似度分数加权求和有什么工程优势？

### `[ ]` W04：云端 Rerank API 接入（含降级）与 10 题基线验证

- **Target Files**：`backend/app/rag/reranker.py`, `eval/rag_baseline_check.py`
- **AI 分工**：API 客户端由 AI 生成；用户设计 10 个真实理科考点 Query 并核对召回质量。
- **Atomic Tasks**：
  1. 封装云端 Rerank API（SiliconFlow / Jina / Cohere），使用 `httpx.AsyncClient` 对 RRF Top-20 精排取 Top-5。
  2. 增加超时（3s）与异常降级：Rerank 失败时自动无感回退至 RRF Top-5，并记录 Warning 日志。
  3. 运行 `eval/rag_baseline_check.py`，对比“纯向量 Top-5” vs “混合+Rerank Top-5”命中情况并记录基线。
- **Acceptance Criteria**：
  - 模拟 Rerank 断网/报错时，`/api/rag/search` 正常返回 200 及 RRF 降级结果。
  - 产出第一组 10 题基线对比记录。
- **Interview Check**：Bi-Encoder（双塔向量检索）与 Cross-Encoder（Rerank 精排）在计算复杂度、延迟和语义交互深度上有什么本质区别？

## Phase 2：独立 MCP + 分层记忆 + LangGraph 编排 → v1.0 成品

### `[ ]` W05：独立 MCP Server（Streamable HTTP/SSE）与防 OOM 验算沙箱

- **Target Files**：`backend/app/mcp_server/server.py`, `backend/app/mcp_server/sandbox.py`, `backend/app/mcp_server/client_test.py`
- **AI 分工**：MCP 协议样板由 AI 生成；**`sandbox.py` 的进程资源限制、模块白名单与输出捕获设为 `[USER_TODO]`**。
- **Atomic Tasks**：
  1. 使用官方 Python `mcp` SDK 搭建独立进程 MCP Server，采用 **Streamable HTTP（或 SSE）传输协议** 监听本地 `8001` 端口。
  2. 注册工具 1：`search_textbook_kb(query, chapter_filter)`，封装 Phase 1 混合检索 + Rerank 链路。
  3. 注册工具 2：`verify_answer_python(code_snippet)`，在隔离 Python 子进程中执行理科验算脚本：
     - 仅允许 `math`/`sympy`/`numpy` 白名单，禁用 `os`/`sys`/`subprocess`/`socket`/`open`；
     - **Windows 兼容策略**：在 Linux / WSL2 / Docker 环境下，子进程 `preexec_fn` 中使用 `resource.setrlimit` 强制锁死 **内存上限（`RLIMIT_AS=256MB`）** 与 **CPU 时间（`RLIMIT_CPU=3s`）**，主进程兜底 `timeout=4s`；若在原生 Windows 调试，通过 `sys.platform != "win32"` 跳过 `resource` 导入并打印明确 Warning，但**最终防 OOM 验收必须在 WSL2 或 Docker 容器内完成**。
  4. 编写 `client_test.py` 通过 HTTP/SSE 连接 MCP Server 独立验证两个工具。
- **Acceptance Criteria**：
  - 在 WSL2 或 Docker 环境中传入死循环 `while True: pass` 或内存炸弹 `a = [0] * (10**9)` 时，沙箱在限制内安全终止并返回明确错误，主进程与 PG 内存不受影响。
  - `client_test.py` 成功拉取 Tool Schema 并跑通教材检索与数学验算。
- **Interview Check**：MCP 的 `stdio` 和 `Streamable HTTP/SSE` 两种传输模式分别适用什么场景？为什么 Web 后端集成 MCP 必须用长连接或 HTTP 模式？

### `[ ]` W06：L1/L2/L3 分层记忆、`py-fsrs` 调度与学习地图 API

- **Target Files**：`backend/app/db/memory_models.py`, `backend/app/memory/service.py`, `backend/app/api/memory.py`, `backend/app/mcp_server/server.py`
- **AI 分工**：建表与 REST 接口由 AI 生成；**`service.py` 中根据错因枚举映射 FSRS Rating 并更新记忆状态的逻辑设为 `[USER_TODO]`**。
- **Atomic Tasks**：
  1. 在 PG 建表：`attempt_traces`（L1 原始作答轨迹，含题干/用户答案/正确答案）、`error_facts`（L2 错因枚举：`careless` / `calculation` / `concept` + 具体错误描述）、`knowledge_mastery`（L3 知识点掌握度、关联 `chapter_path` 与 FSRS 参数 `difficulty`, `stability`, `due_at`）。
  2. 安装 `fsrs`（`py-fsrs`），实现更新策略：答对拉长间隔淡化；`careless` 轻度微调；`concept` 重置稳定性并立即安排复习。
  3. 将 `update_learning_memory` 和 `get_due_review_points`（**同时返回到期考点及其最近 L2 错因记录**）注册为 MCP Server 的工具 3 和工具 4。
  4. 暴露前端只读 REST API：`GET /api/review/due`（待复习队列）、`GET /api/memory/map`（按章节聚合的掌握度与错题数）、`GET /api/memory/errors`（支持按错因类型筛选的可视化错题台账）。
- **Acceptance Criteria**：
  - 单元测试模拟同一知识点“概念错 1 次 → 连续答对 3 次”，验证 `due_at` 从即时复习逐步拉长至数天/数周。
  - `GET /api/memory/map` 与 `GET /api/memory/errors` 能正确返回结构化错题记录。
- **Interview Check**：为什么 Agent 长期记忆需要分层（原始轨迹 vs 提炼事实 vs 衰减画像）？不做记忆衰减会导致什么工程问题？

### `[ ]` W07：LangGraph 三模式状态机（PG 异步持久化）+ 原生循环对照

- **Target Files**：`backend/app/agent/state.py`, `backend/app/agent/graph.py`, `backend/app/agent/raw_loop_demo.py`, `backend/app/api/threads.py`, `backend/app/main.py`
- **AI 分工**：**`graph.py` 中的条件边路由函数（模式分发 / 验算重试 / 错因分支）以及 `raw_loop_demo.py` 全文设为 `[USER_TODO]`**。
- **Atomic Tasks**：
  1. 在 FastAPI `lifespan` 中初始化 MCP Client 长连接与 LangGraph **`AsyncPostgresSaver` Checkpointer**（复用 `W01` 的异步 PG 连接池，按 `thread_id` 持久化），并暴露 `GET/DELETE /api/threads` 会话管理接口。
  2. 定义 `AgentState` 并构建基于 `mode` 分发的三条核心路径：
     - **`study`（教材伴学讲解）**：`retrieve_kb` → 结合教材原文流式精讲并推送 `citation`；
     - **`practice`（出题自纠错 + 作答诊断）**：`retrieve_kb` → `generate_question`（Pydantic 强约束 JSON）→ `verify_sandbox`（失败且 `retry_count < 3` 回环重写）；作答后执行 `grade_and_diagnose` → `update_memory` → 按错因分支讲解；
     - **`review`（错题记忆强化复习）**：调用 `get_due_review_points` 拉取该考点历史 L2 错因 → **定向生成针对该错因的同类变式题** → `verify_sandbox` 验算 → 学生作答检验并更新 FSRS 状态。
  3. 编写 `raw_loop_demo.py`：不依赖任何框架，手写 50 行原生 `while` 循环完成“LLM 思考 → 解析 `tool_calls` → 执行工具 → 拼回消息”闭环。
- **Acceptance Criteria**：
  - 构造易算错变式题，日志可观察到 `verify_sandbox` 拦截失败 → 自动回环重写 → 验算通过。
  - `mode="review"` 下，Agent 能读取用户历史错题记录并生成针对性同类变式题。
  - 重启 FastAPI 服务后，使用相同 `thread_id` 仍能续接对话；`raw_loop_demo.py` 独立运行成功。
- **Interview Check**：LangGraph 的 Checkpointer 底层是如何实现状态持久化与断点续传的？手写原生 Agent `while` 循环在生产环境下最大的工程痛点是什么？

### `[ ]` W08：现有前端白模对接真实 API → 里程碑：v1.0 成品交付

- **Target Files**：`frontend/`（基于现有白模联调）
- **AI 分工**：**前端联调代码 100% 由 AI 修改**；用户负责验收界面、配置后端 CORS 与 F12 排查联调问题。
- **Atomic Tasks**：
  1. FastAPI 开启 CORS，允许本地前端与后续 Vercel 域名访问。
  2. **以前端适配后端契约为原则**，重写前端 API 客户端与类型定义，将现有白模中的 Mock 数据全部替换为真实后端接口（必要时调整前端数据结构，严禁反向妥协后端设计）：
     - 资料库页对接上传/轮询/列表 API；
     - 伴学/做题/复习页消费 `/api/chat/stream` 结构化 SSE（渲染 KaTeX 公式、折叠展示 `tool_call` 与 `citation`）；
     - 学习地图页对接 `GET /api/memory/map` 与 `GET /api/memory/errors` 展示可视化错题记录；
     - 暂未实现的动画按钮置灰标注“W09 上线”。
  3. 端到端走通完整演示链路并录屏留档。
- **Acceptance Criteria**：
  - **v1.0 里程碑达成**：本地浏览器完整跑通“上传教材 → 伴学讲解 → 出题验算 → 故意答错记录错因 → 复习模式出同类变式题检验 → 学习地图查看错题记录”，无控制台报错，可正式开始投递实习简历。
- **Interview Check**：前后端分离下，浏览器 CORS 预检请求（OPTIONS）在什么条件下会触发？

## Phase 3：轻量动画 MCP + 上下文治理 + 自动化评测 Eval

### `[ ]` W09：浏览器端动画 MCP 工具 + 上下文工程与护栏熔断

- **Target Files**：`backend/app/mcp_server/animation_tool.py`, `backend/app/agent/context_manager.py`, `backend/app/agent/guardrails.py`
- **AI 分工**：前端 `event: media` 沙箱 iframe 渲染容器由 AI 补齐；**上下文滚动摘要节点与步数/Token 熔断逻辑设为 `[USER_TODO]`**。
- **Atomic Tasks**：
  1. **轻量动画讲解 MCP 工具（工具 5）**：在 MCP Server 中新增 `generate_concept_animation(concept, key_steps)`，输出自包含的 **SVG/HTML5 交互动画代码**（零服务端视频渲染、低延迟、支持交互，由前端 `sandbox="allow-scripts"` iframe 安全渲染），通过 `W01` 预留的 `event: media` 推送至伴学/复习页。
  2. **上下文工程**：在 LangGraph 中增加 `summarize_context` 节点：当 `messages` 超过阈值（10 轮或 4000 Tokens）时，将早期历史压缩为结构化摘要存入 State，仅保留最近 4 轮原文。
  3. **护栏与熔断**：强制配置 `recursion_limit`（最大节点步数 12 步）与单次请求 Token 预算熔断，超限时优雅返回兜底提示。
- **Acceptance Criteria**：
  - 伴学或复习模式下触发动画讲解，前端正常渲染可交互的轻量理科动画，首帧延迟可控且服务器负载无明显波动。
  - 连续 15 轮对话自动触发上下文摘要，Prompt Token 稳定在阈值内；工具连续失败时 `recursion_limit` 强制熔断。
- **Interview Check**：多轮 Agent 对话变长后，为什么不能无脑把全部历史塞进 Context Window？滑动窗口截断和滚动摘要（Rolling Summary）各有什么优缺点？

### `[ ]` W10：结构化输出自修正、工具熔断与轻量可观测性（Tracing）

- **Target Files**：`backend/app/observability/tracer.py`, `backend/app/agent/retry.py`
- **AI 分工**：Trace 表模型由 AI 生成；**Pydantic 校验失败自修正重试与工具降级策略设为 `[USER_TODO]`**。
- **Atomic Tasks**：
  1. 为所有 LLM 结构化输出封装统一校验重试器：Pydantic 校验失败时，将具体 ValidationError 拼回 Prompt 让模型自修正（最多 2 次）。
  2. 为 MCP 工具调用加统一超时控制与降级文案（如检索失败降级为纯模型回答并标注“未检索到教材”）。
  3. 落地轻量 Tracing：在 PG 中新建 `agent_traces` 表，记录每次请求的 `trace_id`、`ttft_ms`（首字延迟）、各节点耗时、输入/输出 Token 数、工具调用成功/失败状态，提供统计查询接口。
- **Acceptance Criteria**：
  - 模拟 LLM 返回非法 JSON 或 MCP Server 临时宕机，系统自动重试或优雅降级，不返回 500。
  - 可直接从 `agent_traces` 查出平均 TTFT 与工具调用成功率。
- **Interview Check**：线上 Agent 响应突然从 2 秒恶化到 10 秒，你如何通过 Tracing 数据快速定位瓶颈是在 RAG、MCP 工具还是 LLM 推理？

### `[ ]` W11：自动化 Eval 评测流水线（产出 3 组简历硬数据）

- **Target Files**：`eval/dataset.json`, `eval/run_eval.py`, `eval/report.md`
- **AI 分工**：评测脚本框架由 AI 生成；用户亲手构造并核对 30 条检索样本 + 20 道带标准答案的理科题。
- **Atomic Tasks**：
  1. 构建 `eval/dataset.json`：
     - 30 条教材检索 Query + 标准答案对应 `chunk_id`/章节；
     - 20 道带人工核对标准答案（Ground Truth）的理科出题/解题评测样本。
  2. 编写 `eval/run_eval.py` 自动跑通并输出 `eval/report.md`，包含 3 组核心量化指标：
     - **RAG 检索质量**：纯向量 vs 混合检索 vs 混合+Rerank 的 `Hit Rate@5` 与 `MRR`；
     - **防幻觉与真实正确率**：无沙箱直出正确率 vs 沙箱拦截自纠错后的 **Ground Truth 客观正确率** + **LLM-as-a-Judge 教材忠实度（Faithfulness）打分**；
     - **工程性能指标**：工具调用成功率、平均 TTFT 首字延迟、上下文压缩后的平均 Token 节省率。
- **Acceptance Criteria**：
  - 一键运行 `uv run python eval/run_eval.py` 产出可复现的 `eval/report.md` 数据表。
- **Interview Check**：为什么评测防幻觉不能只看“Python 沙箱是否报错”，而必须引入 Ground Truth 和 LLM-as-a-Judge？

## Phase 4：开源一键部署 + 线上演示 + 面试收尾

### `[ ]` W12：开源 Docker Compose 规范化与公网演示部署

- **Target Files**：`backend/Dockerfile`, `docker-compose.yml`, `docker-compose.prod.yml`, `deploy/nginx.conf`
- **AI 分工**：AI 生成 Dockerfile、Compose 与 Nginx 配置；**用户亲手 SSH 登录服务器执行部署与排错（严禁把密码/Key 交给 AI）**。
- **Atomic Tasks**：
  1. 基于 `uv.lock` 编写可复现的 `backend/Dockerfile`，完善开源自部署 `docker-compose.yml`（默认 Core Profile 一键启动 `postgres` + `mcp_server` + `backend`，并预留 `profiles` 注释说明如何挂载可选重型 MCP 容器）。
  2. 在演示用 2 核 2G 云服务器上配置 **2G–4G Swap**，拉起 `docker-compose.prod.yml` 并配置 Nginx 反向代理（**务必配置 SSE 关键参数**：`proxy_buffering off; proxy_cache off; chunked_transfer_encoding on;`）。
  3. 将 GitHub 仓库 `frontend/` 关联至 **Vercel**，配置 `NEXT_PUBLIC_API_URL` 指向演示后端公网地址。
- **Acceptance Criteria**：
  - 新环境拉取仓库后，配置 `.env` 并执行 `docker compose up -d` 可一键启动全部核心服务。
  - 手机/电脑打开 Vercel 公网链接，完整跑通伴学、出题、验算、复习与学习地图。
- **Interview Check**：Nginx 反向代理 SSE 流式接口时，如果不关闭 `proxy_buffering` 会导致前端出现什么现象？

### `[ ]` W13：去 AI 味文档整理 + 代码级模拟面试与简历定稿

- **Target Files**：`README.md`, `docs/architecture.md`
- **AI 分工**：AI 协助绘制 Mermaid 架构图，并扮演大厂面试官进行 2 轮代码级压力深挖。
- **Atomic Tasks**：
  1. 重写 `README.md`（彻底去 AI 味）：只保留系统架构图、开源一键部署步骤、核心技术权衡、MCP 工具契约、`eval/report.md` 真实对比表与线上演示地址。
  2. 将核心代码（`chunker.py`, `retriever.py`, `sandbox.py`, `graph.py`, `context_manager.py`）交给 AI 做 2 轮大厂 Agent 实习模拟面试，整理高频追问清单。
  3. 提炼 3–4 条带真实量化数据的项目经历写入简历。
- **Acceptance Criteria**：
  - 能脱稿在 3 分钟内讲清项目架构、为什么采用“确定性主干 + 局部 Agent 混合编排”、RAG/MCP/上下文工程的核心取舍以及 Eval 真实数据。