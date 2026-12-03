"use client";

import React, { useState } from "react";
import {
  ArrowUp,
  BookOpen,
  ChevronDown,
  ChevronRight,
  FileText,
  Film,
  Image as ImageIcon,
  PanelRightClose,
  PanelRightOpen,
  Plus,
} from "lucide-react";
import { useWorkspace } from "@/shared/store/WorkspaceContext";
import { ExplainFormat } from "@/shared/types/workspace";

const EXPLAIN_FORMATS: Array<{
  id: ExplainFormat;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "text", label: "文字讲解", icon: FileText },
  { id: "animation", label: "动画讲解", icon: Film },
  { id: "image", label: "图解说明", icon: ImageIcon },
];

const STARTER_CHIPS = [
  "讲解这一章的核心概念",
  "用动画演示这个变化过程",
  "画一张图梳理公式的适用条件",
];

export const CompanionWorkspace: React.FC = () => {
  const {
    resources,
    selectedTextbookId,
    setSelectedTextbookId,
    messages,
    sendWireframePrompt,
    setActivePage,
  } = useWorkspace();

  const textbooks = resources.filter((r) => r.kind === "textbook");
  const selectedTextbook = textbooks.find((t) => t.id === selectedTextbookId) ?? null;

  const [input, setInput] = useState("");
  const [format, setFormat] = useState<ExplainFormat>("text");
  const [showReaderPane, setShowReaderPane] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [expandedRefs, setExpandedRefs] = useState<Record<string, boolean>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendWireframePrompt(input, format);
    setInput("");
  };

  const renderComposer = (compact: boolean) => (
    <form
      onSubmit={handleSubmit}
      className="relative rounded-2xl border border-[var(--border-strong)] bg-white p-3.5 transition focus-within:border-[#37352F]/35"
      style={{ boxShadow: "var(--shadow-composer)" }}
    >
      <textarea
        rows={compact ? 2 : 3}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (input.trim()) {
              sendWireframePrompt(input, format);
              setInput("");
            }
          }
        }}
        placeholder={
          selectedTextbook
            ? `基于《${selectedTextbook.name}》提问，例如：讲一下这一节的推导思路...`
            : "输入你想学的章节、概念或问题..."
        }
        className="w-full resize-none bg-transparent text-[14.5px] leading-relaxed text-[#37352F] placeholder:text-[var(--subtle-foreground)] focus:outline-none"
      />

      {/* Bottom Toolbar inside Composer */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Attach / Select Textbook */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setPickerOpen((v) => !v)}
              className={`dt-btn inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium ${
                selectedTextbook
                  ? "border-[var(--primary-border)] bg-[var(--primary-soft)] text-[var(--primary)]"
                  : "border-[var(--border)] bg-[var(--sidebar)] text-[#37352F] hover:bg-[var(--hover)]"
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="max-w-[140px] truncate">
                {selectedTextbook ? selectedTextbook.name : "选择教材"}
              </span>
            </button>

            {pickerOpen && (
              <div className="absolute bottom-full left-0 z-20 mb-2 w-64 rounded-xl border border-[var(--border-strong)] bg-white p-2 shadow-lg">
                <div className="px-2 py-1 text-[11px] font-medium text-[var(--muted-foreground)]">
                  关联教材上下文
                </div>
                {textbooks.length === 0 ? (
                  <div className="p-2 text-[12px] text-[var(--muted-foreground)]">
                    <p>当前未导入教材。</p>
                    <button
                      type="button"
                      onClick={() => {
                        setPickerOpen(false);
                        setActivePage("library");
                      }}
                      className="mt-2 inline-flex items-center rounded-md bg-[#37352F] px-2.5 py-1 text-[11.5px] font-medium text-white"
                    >
                      去资料库导入教材 →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {textbooks.map((tb) => (
                      <button
                        key={tb.id}
                        type="button"
                        onClick={() => {
                          setSelectedTextbookId(tb.id);
                          setPickerOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] ${
                          tb.id === selectedTextbookId
                            ? "bg-[var(--active)] font-medium text-[#37352F]"
                            : "text-[#37352F] hover:bg-[var(--hover)]"
                        }`}
                      >
                        <span className="truncate">{tb.name}</span>
                        <span className="ml-2 shrink-0 text-[11px] text-[var(--muted-foreground)]">
                          {tb.ext}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mx-1 h-4 w-px bg-[var(--border)]" />

          {/* Explanation Format Selector (Text / Animation / Image) */}
          {EXPLAIN_FORMATS.map((item) => {
            const Icon = item.icon;
            const active = format === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFormat(item.id)}
                className={`dt-btn inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12px] font-medium ${
                  active
                    ? "bg-[var(--active)] text-[#37352F]"
                    : "text-[var(--muted-foreground)] hover:bg-[var(--hover)] hover:text-[#37352F]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="submit"
          disabled={!input.trim()}
          className="dt-btn inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-white disabled:bg-[#37352F]/15 disabled:text-[var(--subtle-foreground)]"
          aria-label="发送问题"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </div>
    </form>
  );

  return (
    <div className="flex min-h-[calc(100vh-48px)] md:min-h-screen">
      {/* Main Chat / Study Column */}
      <div className="flex flex-1 flex-col">
        {/* Minimal Top Utility Bar */}
        <div className="flex h-13 items-center justify-between border-b border-[var(--border)] px-6">
          <div className="flex items-center gap-2 text-[13px] text-[var(--muted-foreground)]">
            <BookOpen className="h-4 w-4" />
            <span>
              {selectedTextbook ? `当前教材：${selectedTextbook.name}` : "伴学对话 · 尚未挂载教材"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowReaderPane((v) => !v)}
            className={`dt-btn inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium ${
              showReaderPane
                ? "border-[var(--primary-border)] bg-[var(--primary-soft)] text-[var(--primary)]"
                : "border-[var(--border)] bg-white text-[#37352F] hover:bg-[var(--hover)]"
            }`}
          >
            {showReaderPane ? (
              <>
                <PanelRightClose className="h-3.5 w-3.5" />
                收起教材对照
              </>
            ) : (
              <>
                <PanelRightOpen className="h-3.5 w-3.5" />
                教材对照栏
              </>
            )}
          </button>
        </div>

        {/* Empty Centered Launchpad (DeepTutor / Claude style) OR Conversation Wireframe */}
        {messages.length === 0 ? (
          <div className="dt-enter mx-auto flex w-full max-w-[740px] flex-1 flex-col justify-center px-6 py-12">
            <div className="mb-7 text-center">
              <h1 className="text-[28px] font-bold tracking-[-0.025em] text-[#37352F] sm:text-[32px]">
                今天想学哪一节？
              </h1>
              <p className="mt-2 text-[14px] text-[var(--muted-foreground)]">
                导入你的教材后，AI 会依据原文为你做文字梳理、动态动画或结构图解
              </p>
            </div>

            {renderComposer(false)}

            {/* 3 Clean Starter Chips */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {STARTER_CHIPS.map((chip, idx) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() =>
                    sendWireframePrompt(chip, idx === 1 ? "animation" : idx === 2 ? "image" : "text")
                  }
                  className="dt-btn rounded-full border border-[var(--border)] bg-[var(--sidebar)] px-3.5 py-1.5 text-[12px] text-[var(--muted-foreground)] hover:border-[var(--border-strong)] hover:text-[#37352F]"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col justify-between">
            <div className="mx-auto w-full max-w-[760px] flex-1 space-y-6 px-6 py-8">
              {messages.map((msg) =>
                msg.role === "user" ? (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-[var(--surface-subtle)] px-4 py-2.5 text-[14px] leading-relaxed text-[#37352F]">
                      {msg.text}
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="dt-enter space-y-3">
                    {/* Collapsible Reference / Reasoning Slot */}
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--sidebar)] text-[12.5px]">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedRefs((prev) => ({
                            ...prev,
                            [msg.id]: !prev[msg.id],
                          }))
                        }
                        className="flex w-full items-center justify-between px-3.5 py-2 text-[var(--muted-foreground)] hover:text-[#37352F]"
                      >
                        <span>教材检索与引用位置（白模折叠槽）</span>
                        {expandedRefs[msg.id] ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </button>
                      {expandedRefs[msg.id] && (
                        <div className="border-t border-[var(--border)] px-3.5 py-2.5 text-[12px] text-[var(--muted-foreground)]">
                          {msg.attachedResourceName
                            ? `将展示从《${msg.attachedResourceName}》检索到的章节原文片段与页码定位。`
                            : "尚未关联教材；接入后端后，此处展示检索命中的教材章节与原文段落。"}
                        </div>
                      )}
                    </div>

                    {/* Encapsulated Animation / Image Explainer Wireframe Container */}
                    {msg.format === "animation" && (
                      <div className="dt-card overflow-hidden p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#37352F]">
                            <Film className="h-4 w-4 text-[var(--primary)]" />
                            <span>动画讲解容器（白模插槽）</span>
                          </div>
                          <span className="rounded bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] text-[var(--muted-foreground)]">
                            播放 / 暂停 / 单步控制条
                          </span>
                        </div>
                        <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--sidebar)] text-center text-[13px] text-[var(--muted-foreground)]">
                          动画演示画布占位区（用于呈现动态推导过程与同步旁白）
                        </div>
                      </div>
                    )}

                    {msg.format === "image" && (
                      <div className="dt-card overflow-hidden p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#37352F]">
                            <ImageIcon className="h-4 w-4 text-[var(--primary)]" />
                            <span>图片讲解容器（白模插槽）</span>
                          </div>
                          <span className="rounded bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] text-[var(--muted-foreground)]">
                            可点击标注 / 放大查看
                          </span>
                        </div>
                        <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--sidebar)] text-center text-[13px] text-[var(--muted-foreground)]">
                          教学结构图 / 概念关系图占位区（支持编号热点与局部放大）
                        </div>
                      </div>
                    )}

                    {/* Text Explanation Wireframe Skeleton */}
                    <div className="space-y-2.5 py-1">
                      <div className="text-[12px] font-medium text-[var(--muted-foreground)]">
                        AI 伴学文字讲解区（白模骨架）
                      </div>
                      <div className="space-y-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-white p-4">
                        <div className="h-3 w-3/4 rounded bg-[var(--surface-subtle)]" />
                        <div className="h-3 w-full rounded bg-[var(--surface-subtle)]" />
                        <div className="h-3 w-5/6 rounded bg-[var(--surface-subtle)]" />
                        <p className="pt-1 text-[12px] text-[var(--muted-foreground)]">
                          接入后端大模型与教材检索后，此处将流式输出针对你提问的公式推导、概念拆解与易错提醒。
                        </p>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>

            <div className="sticky bottom-0 border-t border-[var(--border)] bg-white/95 px-6 py-4 backdrop-blur-xs">
              <div className="mx-auto max-w-[760px]">{renderComposer(true)}</div>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Right Textbook Reader Drawer */}
      {showReaderPane && (
        <aside className="hidden w-[340px] shrink-0 flex-col border-l border-[var(--border)] bg-[var(--sidebar)] lg:flex">
          <div className="flex h-13 items-center justify-between border-b border-[var(--border)] px-4">
            <span className="text-[13px] font-semibold text-[#37352F]">教材原文对照</span>
            {selectedTextbook && (
              <span className="rounded bg-white px-2 py-0.5 text-[11px] text-[var(--muted-foreground)]">
                {selectedTextbook.ext}
              </span>
            )}
          </div>

          <div className="flex flex-1 flex-col justify-center p-5">
            {selectedTextbook ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-[var(--border)] bg-white p-3.5">
                  <div className="text-[13px] font-semibold text-[#37352F]">
                    {selectedTextbook.name}
                  </div>
                  <div className="mt-1 text-[12px] text-[var(--muted-foreground)]">
                    文件大小 {selectedTextbook.sizeLabel} · 已挂载到当前对话
                  </div>
                </div>
                <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-white/70 p-4 text-[12.5px] leading-relaxed text-[var(--muted-foreground)]">
                  章节目录与教材切片占位区：接入文档解析后端后，点击 AI
                  回复中的引用标注可自动定位到对应页码与公式段落。
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-white/70 p-5 text-center">
                <p className="text-[13px] text-[var(--muted-foreground)]">
                  暂未选择教材。请先去资料库导入 PDF、Word 或 Markdown 教材。
                </p>
                <button
                  type="button"
                  onClick={() => setActivePage("library")}
                  className="dt-btn mt-3 rounded-lg bg-[#37352F] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#37352F]/90"
                >
                  前往教材与题库
                </button>
              </div>
            )}
          </div>
        </aside>
      )}
    </div>
  );
};
