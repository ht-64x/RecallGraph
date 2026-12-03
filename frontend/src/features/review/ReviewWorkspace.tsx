"use client";

import React, { useState } from "react";
import { BookOpen, ClipboardCheck, Film, Image as ImageIcon, RotateCcw } from "lucide-react";
import { PageHeader } from "@/shared/components/PageHeader";
import { useWorkspace } from "@/shared/store/WorkspaceContext";
import { ExplainFormat } from "@/shared/types/workspace";

export const ReviewWorkspace: React.FC = () => {
  const { showWireframePreview, setShowWireframePreview } = useWorkspace();
  const [selectedSlot, setSelectedSlot] = useState(0);
  const [mode, setMode] = useState<"explain" | "drill">("explain");
  const [explainFormat, setExplainFormat] = useState<ExplainFormat>("text");

  const wireframeQueue = [
    { title: "薄弱知识点占位 1", tag: "需优先复习" },
    { title: "薄弱知识点占位 2", tag: "今日到期" },
    { title: "薄弱知识点占位 3", tag: "近期易错" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 sm:py-12">
      <PageHeader
        title="薄弱复习"
        subtitle="针对记忆衰退与历史错题较多的知识点，提供定制讲解与巩固出题"
      />

      {!showWireframePreview ? (
        <div className="dt-card flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--sidebar)] text-[var(--muted-foreground)]">
            <RotateCcw className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-[16px] font-semibold text-[#37352F]">暂无待复习的薄弱知识点</h2>
          <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-[var(--muted-foreground)]">
            当你开始做题并产生错题或记忆记录后，系统会按遗忘曲线自动排期到这里。现在可以预览复习工作台的交互白模。
          </p>
          <button
            type="button"
            onClick={() => setShowWireframePreview(true)}
            className="dt-btn mt-5 rounded-lg border border-[var(--border-strong)] bg-white px-4 py-2 text-[13px] font-medium text-[#37352F] hover:bg-[var(--hover)]"
          >
            预览薄弱复习白模
          </button>
        </div>
      ) : (
        <div className="dt-enter grid gap-6 lg:grid-cols-12">
          {/* Left: Due Queue Wireframe */}
          <aside className="space-y-2.5 lg:col-span-4">
            <div className="px-1 text-[12px] font-semibold text-[var(--muted-foreground)]">
              待复习队列（白模占位）
            </div>
            {wireframeQueue.map((item, idx) => (
              <button
                key={item.title}
                type="button"
                onClick={() => setSelectedSlot(idx)}
                className={`dt-card dt-btn w-full p-3.5 text-left ${
                  selectedSlot === idx
                    ? "border-[var(--primary)] bg-[var(--primary-soft)]"
                    : "hover:bg-[var(--hover)]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[13.5px] font-medium text-[#37352F]">{item.title}</span>
                  <span className="rounded bg-white px-2 py-0.5 text-[11px] text-[var(--muted-foreground)]">
                    {item.tag}
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full rounded-full bg-black/5">
                  <div className="h-full w-1/3 rounded-full bg-black/15" />
                </div>
                <div className="mt-1.5 text-[11.5px] text-[var(--muted-foreground)]">
                  掌握度与错因摘要占位
                </div>
              </button>
            ))}
          </aside>

          {/* Right: Dual-Mode Reinforcement Studio (Explain + Drill) */}
          <section className="dt-card space-y-5 p-6 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
              <div>
                <h2 className="text-[16px] font-semibold text-[#37352F]">
                  {wireframeQueue[selectedSlot]?.title}
                </h2>
                <p className="mt-1 text-[12.5px] text-[var(--muted-foreground)]">
                  历史犯错摘要占位：显示学生此前在这个知识点具体做错过的题目与错因
                </p>
              </div>

              {/* Switch between Targeted Explain and Targeted Drill */}
              <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--sidebar)] p-1 text-[12.5px]">
                <button
                  type="button"
                  onClick={() => setMode("explain")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                    mode === "explain"
                      ? "bg-white text-[#37352F] shadow-2xs"
                      : "text-[var(--muted-foreground)] hover:text-[#37352F]"
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  针对性讲解
                </button>
                <button
                  type="button"
                  onClick={() => setMode("drill")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                    mode === "drill"
                      ? "bg-white text-[#37352F] shadow-2xs"
                      : "text-[var(--muted-foreground)] hover:text-[#37352F]"
                  }`}
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  巩固出题
                </button>
              </div>
            </div>

            {mode === "explain" ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[12px] text-[var(--muted-foreground)]">讲解形式：</span>
                  {(
                    [
                      ["text", "文字纠偏", BookOpen],
                      ["animation", "动画演示", Film],
                      ["image", "图解对照", ImageIcon],
                    ] as const
                  ).map(([id, label, Icon]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setExplainFormat(id)}
                      className={`dt-btn inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[12px] font-medium ${
                        explainFormat === id
                          ? "border-[var(--primary-border)] bg-[var(--primary-soft)] text-[var(--primary)]"
                          : "border-[var(--border)] bg-white text-[var(--muted-foreground)] hover:text-[#37352F]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </button>
                  ))}
                </div>

                {explainFormat !== "text" && (
                  <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--sidebar)] text-[13px] text-[var(--muted-foreground)]">
                    {explainFormat === "animation"
                      ? "薄弱点动画讲解插槽（针对易错步骤做动态拆解）"
                      : "薄弱点结构图解插槽（高亮易混淆边界与条件）"}
                  </div>
                )}

                <div className="space-y-2.5 rounded-xl border border-dashed border-[var(--border-strong)] bg-white p-5">
                  <div className="text-[12.5px] font-medium text-[#37352F]">
                    AI 针对性讲解正文占位区
                  </div>
                  <div className="h-3 w-3/4 rounded bg-[var(--surface-subtle)]" />
                  <div className="h-3 w-full rounded bg-[var(--surface-subtle)]" />
                  <div className="h-3 w-4/5 rounded bg-[var(--surface-subtle)]" />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--sidebar)] p-5">
                  <div className="text-[12.5px] font-medium text-[#37352F]">
                    专项巩固题占位区（针对当前薄弱点自动出题 / 推变式题）
                  </div>
                  <div className="mt-3 space-y-2">
                    <div className="h-3.5 w-4/5 rounded bg-black/5" />
                    <div className="h-3.5 w-1/2 rounded bg-black/5" />
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-[var(--border)] px-4 py-3 text-[12.5px] text-[var(--muted-foreground)]">
                  <span>作答提交后：更新掌握度并自动重新安排下次复习时间</span>
                  <button
                    type="button"
                    className="dt-btn rounded-lg bg-[var(--primary)] px-3.5 py-1.5 text-[12px] font-medium text-white"
                  >
                    提交巩固答案（占位）
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
