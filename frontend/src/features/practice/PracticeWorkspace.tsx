"use client";

import React, { useState } from "react";
import { BookOpen, ClipboardList, Film, FolderOpen, Sparkles } from "lucide-react";
import { PageHeader } from "@/shared/components/PageHeader";
import { useWorkspace } from "@/shared/store/WorkspaceContext";

export const PracticeWorkspace: React.FC = () => {
  const {
    resources,
    selectedBankId,
    setSelectedBankId,
    showWireframePreview,
    setShowWireframePreview,
    setActivePage,
  } = useWorkspace();

  const banks = resources.filter((r) => r.kind === "question_bank");
  const selectedBank = banks.find((b) => b.id === selectedBankId) ?? null;

  const [questionKind, setQuestionKind] = useState<"all" | "choice" | "blank" | "solve">("all");
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [submittedWireframe, setSubmittedWireframe] = useState(false);

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 sm:py-12">
      <PageHeader
        title="刷题练习"
        subtitle="从导入的套题中出题作答，或按薄弱知识点生成专项练习"
        actions={
          <button
            type="button"
            onClick={() => setActivePage("library")}
            className="dt-btn inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-[var(--primary)]/90"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            导入套题
          </button>
        }
      />

      {/* Filter Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--sidebar)] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedBank?.id ?? ""}
            onChange={(e) => setSelectedBankId(e.target.value || null)}
            className="rounded-lg border border-[var(--border-strong)] bg-white px-3 py-1.5 text-[12.5px] text-[#37352F] outline-none"
          >
            {banks.length === 0 ? (
              <option value="">尚未导入套题文件</option>
            ) : (
              banks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))
            )}
          </select>

          <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-white p-0.5 text-[12px]">
            {(
              [
                ["all", "全部题型"],
                ["choice", "选择题"],
                ["blank", "填空题"],
                ["solve", "解答题"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setQuestionKind(id)}
                className={`rounded-md px-2.5 py-1 transition ${
                  questionKind === id
                    ? "bg-[var(--active)] font-medium text-[#37352F]"
                    : "text-[var(--muted-foreground)] hover:text-[#37352F]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowWireframePreview(true)}
          className="dt-btn inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-white px-3 py-1.5 text-[12px] font-medium text-[#37352F] hover:bg-[var(--hover)]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" />
          预览出题白模
        </button>
      </div>

      {/* Empty State vs Wireframe Question Card */}
      {!showWireframePreview ? (
        <div className="dt-card flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--sidebar)] text-[var(--muted-foreground)]">
            <ClipboardList className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-[16px] font-semibold text-[#37352F]">
            {selectedBank ? `已选中套题《${selectedBank.name}》` : "还没有待练习的题目"}
          </h2>
          <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-[var(--muted-foreground)]">
            {selectedBank
              ? "当前前端处于纯白模阶段，尚未连接题库解析后端。点击右上角「预览结构白模」可查看做题卡片与错因诊断布局。"
              : "先去「教材与题库」上传一份套题（PDF / Word / Markdown / JSON），或直接点击上方「预览出题白模」查看交互结构。"}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowWireframePreview(true)}
              className="dt-btn rounded-lg border border-[var(--border-strong)] bg-white px-4 py-2 text-[13px] font-medium text-[#37352F] hover:bg-[var(--hover)]"
            >
              预览做题界面白模
            </button>
            {!selectedBank && (
              <button
                type="button"
                onClick={() => setActivePage("library")}
                className="dt-btn rounded-lg bg-[#37352F] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#37352F]/90"
              >
                去导入套题
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="dt-enter space-y-5">
          {/* Question Card Wireframe */}
          <div className="dt-card p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3 text-[12px] text-[var(--muted-foreground)]">
              <div className="flex items-center gap-2">
                <span className="rounded bg-[var(--sidebar)] px-2 py-0.5 font-medium text-[#37352F]">
                  题目白模槽
                </span>
                <span>所属章节占位 · 考点标签占位</span>
              </div>
              <span>答案校验状态槽（自动验算）</span>
            </div>

            {/* Stem placeholder */}
            <div className="space-y-2.5 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--sidebar)] p-4">
              <div className="text-[12px] font-medium text-[var(--muted-foreground)]">
                题干展示区（支持数学公式排版与题图显示）
              </div>
              <div className="h-3.5 w-4/5 rounded bg-black/5" />
              <div className="h-3.5 w-2/3 rounded bg-black/5" />
            </div>

            {/* Interactive Answer Area Wireframe */}
            <div className="mt-5 space-y-2.5">
              <div className="text-[12px] font-medium text-[var(--muted-foreground)]">
                作答区（选择题选项 / 主观题输入框）
              </div>
              {["选项 A 占位", "选项 B 占位", "选项 C 占位", "选项 D 占位"].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedOption(opt)}
                  className={`dt-btn flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-[13.5px] ${
                    selectedOption === opt
                      ? "border-[var(--primary)] bg-[var(--primary-soft)] font-medium text-[#37352F]"
                      : "border-[var(--border)] bg-white text-[var(--muted-foreground)] hover:bg-[var(--hover)]"
                  }`}
                >
                  <span>{opt}</span>
                  <span className="text-[11px]">点击测试选中态</span>
                </button>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSubmittedWireframe((v) => !v)}
                className="dt-btn rounded-lg bg-[var(--primary)] px-4 py-2 text-[13px] font-medium text-white hover:bg-[var(--primary)]/90"
              >
                {submittedWireframe ? "重置作答白模" : "提交并查看诊断白模"}
              </button>

              <span className="text-[12px] text-[var(--muted-foreground)]">
                提交后会自动将错题归因同步到「长期学习地图」
              </span>
            </div>
          </div>

          {/* Feedback & Diagnosis Wireframe */}
          {submittedWireframe && (
            <div className="dt-card dt-enter space-y-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                <span className="text-[14px] font-semibold text-[#37352F]">
                  作答诊断与解析（白模反馈区）
                </span>
                <span className="rounded-full bg-[var(--sidebar)] px-2.5 py-0.5 text-[11.5px] text-[var(--muted-foreground)]">
                  错因标签槽：概念错误 / 计算错误 / 粗心失误
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--sidebar)] p-4">
                  <div className="text-[12px] font-medium text-[#37352F]">错因分析与复习安排</div>
                  <p className="mt-1.5 text-[12.5px] text-[var(--muted-foreground)]">
                    此处说明学生具体在哪一步出错，并显示该知识点下一次的建议复习时间。
                  </p>
                </div>
                <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--sidebar)] p-4">
                  <div className="text-[12px] font-medium text-[#37352F]">教材原理解析来源</div>
                  <p className="mt-1.5 text-[12.5px] text-[var(--muted-foreground)]">
                    此处展示完整解题步骤，并高亮对应教材章节的原文依据。
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActivePage("companion")}
                  className="dt-btn inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#37352F] hover:bg-[var(--hover)]"
                >
                  <Film className="h-3.5 w-3.5 text-[var(--primary)]" />
                  用动画再讲一遍
                </button>
                <button
                  type="button"
                  onClick={() => setActivePage("companion")}
                  className="dt-btn inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#37352F] hover:bg-[var(--hover)]"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  回到教材章节
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
