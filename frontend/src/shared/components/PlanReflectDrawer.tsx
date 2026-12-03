"use client";

import React from "react";
import { AlertCircle, CheckCircle2, FileCode2, X } from "lucide-react";
import { useWorkspace } from "@/shared/store/WorkspaceContext";
import { NavPage } from "@/shared/types/workspace";

interface PlanReflectionSpec {
  pageTitle: string;
  coveredWindows: string[];
  gaps: string[];
}

const PLAN_MAPPING: Record<NavPage, PlanReflectionSpec> = {
  companion: {
    pageTitle: "伴学对话",
    coveredWindows: [
      "W01：结构化 SSE 事件流（status / citation / tool_call / token / done）",
      "W02–W04：教材切分、混合检索与 Rerank 引用定位",
      "W08：对话主区 + 折叠引用与教材对照栏",
    ],
    gaps: [
      "缺口 1：plan.md 当前只有纯文字 token 流，未定义动画讲解（如 Manim/SVG 帧协议）与图片讲解的生成节点及 SSE media 事件契约。",
      "缺口 2：W07 LangGraph 状态机主要覆盖「出题自纠错」和「作答诊断」，缺少独立的「教材伴学讲解」子图路由。",
      "缺口 3：未规划独立接口查询已导入教材的目录树（chapters）与原文切片，右侧教材对照栏目前无后端 GET 接口。",
    ],
  },
  practice: {
    pageTitle: "刷题练习",
    coveredWindows: [
      "W05：独立 MCP Server 沙箱验算（verify_answer_python）",
      "W07：出题自纠错环（generate_question → verify_sandbox）与作答诊断流",
    ],
    gaps: [
      "缺口 1：plan.md 的 W02 仅建了教材表（documents / doc_chunks），缺少套题库与题目结构化存储表（question_banks / questions）。",
      "缺口 2：W08 仅按章节出题，未支持按导入套题整套顺序刷题、单选/填空/解答多题型判题标准。",
      "缺口 3：做题错因后回到「动画/图片再讲一遍」的跳转链路，在 W07 尚未设计统一上下文传递。",
    ],
  },
  review: {
    pageTitle: "薄弱复习",
    coveredWindows: [
      "W06：L1/L2/L3 分层记忆与 py-fsrs 遗忘曲线调度",
      "W06 MCP 工具：get_due_review_points 与 update_learning_memory",
    ],
    gaps: [
      "缺口 1：plan.md 未给前端暴露 REST 查询接口（如 GET /api/review/due）来直接拉取待复习队列与 FSRS 状态。",
      "缺口 2：复习模式需要同时具备「针对错因定制讲解（含动画/图片）」与「巩固出题」双模式，W07 尚无专门的复习入口状态。",
    ],
  },
  "memory-map": {
    pageTitle: "长期学习地图",
    coveredWindows: [
      "W06：attempt_traces（L1）、error_facts（L2 错因枚举）与 knowledge_mastery（L3 掌握度）",
      "W08：侧栏错因记录与复习时间展示",
    ],
    gaps: [
      "缺口 1：W06 仅定义了单点 knowledge_mastery 表，缺少知识点之间的「前置依赖关系边表」用于绘制学习地图拓扑。",
      "缺口 2：缺少前端读取全局掌握度分布、按错因/章节筛选历史错题的查询 API（如 GET /api/memory/map）。",
      "缺口 3：导入新教材后，缺少自动从章节目录抽取知识节点写入图谱的初始化任务。",
    ],
  },
  library: {
    pageTitle: "教材与题库",
    coveredWindows: [
      "W02：MinerU 解析 adapter + Markdown+LaTeX 公式保护切分",
      "W09：FastAPI BackgroundTasks 异步上传与 ingest_tasks 进度轮询",
    ],
    gaps: [
      "缺口 1：W02/W09 只面向教材文档（PDF/Markdown），未区分「教材导入」与「套题/试卷导入」两种解析流水线。",
      "缺口 2：缺少教材/套题的列表查询、切换激活与删除管理 API（GET / DELETE /api/documents）。",
      "缺口 3：W08（Day 13-14）前端联调时异步上传尚未到 W09（Day 15-16）才实现，排期顺序存在前置阻塞。",
    ],
  },
};

export const PlanReflectDrawer: React.FC = () => {
  const { activePage, planDrawerOpen, setPlanDrawerOpen } = useWorkspace();
  if (!planDrawerOpen) return null;

  const spec = PLAN_MAPPING[activePage];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/20"
        onClick={() => setPlanDrawerOpen(false)}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--border)] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <div className="flex items-center gap-2">
            <FileCode2 className="h-4 w-4 text-[var(--primary)]" />
            <h2 className="text-[14px] font-semibold text-[#37352F]">
              对照 plan.md 反思 · {spec.pageTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setPlanDrawerOpen(false)}
            className="dt-btn rounded-md p-1 text-[var(--muted-foreground)] hover:bg-[var(--hover)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5 text-[13px] leading-relaxed">
          <div>
            <div className="mb-2.5 flex items-center gap-1.5 text-[12px] font-semibold text-[#37352F]">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              plan.md 已规划的能力对应
            </div>
            <ul className="space-y-2">
              {spec.coveredWindows.map((w) => (
                <li
                  key={w}
                  className="rounded-lg border border-[var(--border)] bg-[var(--sidebar)] px-3 py-2 text-[12.5px] text-[#37352F]"
                >
                  {w}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-2.5 flex items-center gap-1.5 text-[12px] font-semibold text-[#37352F]">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              白模对照发现的 plan.md 待完善缺口
            </div>
            <ul className="space-y-2.5">
              {spec.gaps.map((g) => (
                <li
                  key={g}
                  className="rounded-lg border border-amber-200/80 bg-amber-50/40 px-3 py-2.5 text-[12.5px] text-[#37352F]"
                >
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
};
