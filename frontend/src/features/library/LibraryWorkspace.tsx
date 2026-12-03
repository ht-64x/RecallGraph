"use client";

import React, { useRef, useState } from "react";
import { BookOpen, ClipboardList, FileText, Trash2, UploadCloud } from "lucide-react";
import { PageHeader } from "@/shared/components/PageHeader";
import { useWorkspace } from "@/shared/store/WorkspaceContext";
import { ResourceKind } from "@/shared/types/workspace";

const ACCEPTED_EXTS = [".pdf", ".docx", ".doc", ".md", ".markdown", ".txt", ".json"];

export const LibraryWorkspace: React.FC = () => {
  const { resources, addResourceFile, removeResource, setActivePage } = useWorkspace();

  const [activeKind, setActiveKind] = useState<ResourceKind>("textbook");
  const [dragging, setDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const filteredList = resources.filter((r) => r.kind === activeKind);

  const handleFiles = (files: FileList | null) => {
    setErrorMsg(null);
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const lower = file.name.toLowerCase();
      const valid = ACCEPTED_EXTS.some((ext) => lower.endsWith(ext));
      if (!valid) {
        setErrorMsg(`「${file.name}」暂不支持，请上传 PDF、Word(.docx)、Markdown(.md)、TXT 或 JSON。`);
        return;
      }
      addResourceFile(file, activeKind);
    });
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 sm:py-12">
      <PageHeader
        title="教材与题库"
        subtitle="导入你的教材或套题文件（支持 PDF、Word、Markdown 等常见格式），用于伴学讲解与做题练习"
        showPreviewToggle={false}
      />

      {/* Kind Switcher */}
      <div className="mb-6 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveKind("textbook")}
          className={`dt-btn inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-[13px] font-medium ${
            activeKind === "textbook"
              ? "border-[#37352F] bg-[#37352F] text-white"
              : "border-[var(--border-strong)] bg-white text-[#37352F] hover:bg-[var(--hover)]"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          教材资料
        </button>
        <button
          type="button"
          onClick={() => setActiveKind("question_bank")}
          className={`dt-btn inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-[13px] font-medium ${
            activeKind === "question_bank"
              ? "border-[#37352F] bg-[#37352F] text-white"
              : "border-[var(--border-strong)] bg-white text-[#37352F] hover:bg-[var(--hover)]"
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          套题 / 题库
        </button>
      </div>

      {/* Drag & Drop Upload Box */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileRef.current?.click()}
        className={`dt-btn cursor-pointer rounded-2xl border-2 border-dashed px-6 py-12 text-center transition ${
          dragging
            ? "border-[var(--primary)] bg-[var(--primary-soft)]"
            : "border-[var(--border-strong)] bg-[var(--sidebar)] hover:border-[#37352F]/35"
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          multiple
          accept={ACCEPTED_EXTS.join(",")}
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-[#37352F]">
          <UploadCloud className="h-5 w-5" />
        </div>
        <div className="mt-3 text-[14.5px] font-semibold text-[#37352F]">
          点击选择或拖拽{activeKind === "textbook" ? "教材文件" : "套题文件"}到此处
        </div>
        <p className="mt-1 text-[12.5px] text-[var(--muted-foreground)]">
          支持 .pdf · .docx · .md · .txt · .json（白模原型阶段：本地挂载文件结构，待接后端解析入库）
        </p>
      </div>

      {errorMsg && (
        <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-[12.5px] text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* Imported Resource List */}
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[13px] font-semibold text-[#37352F]">
            {activeKind === "textbook" ? "已添加的教材" : "已添加的套题"}（{filteredList.length}）
          </h2>
        </div>

        {filteredList.length === 0 ? (
          <div className="rounded-xl border border-[var(--border)] bg-white px-5 py-10 text-center text-[13px] text-[var(--muted-foreground)]">
            当前还没有导入{activeKind === "textbook" ? "教材" : "套题"}，你可以拖入一个本地文件测试效果。
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredList.map((item) => (
              <div
                key={item.id}
                className="dt-card dt-card-interactive flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--sidebar)] text-[#37352F]">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[13.5px] font-medium text-[#37352F]">
                      {item.name}
                    </div>
                    <div className="mt-0.5 text-[12px] text-[var(--muted-foreground)]">
                      {item.ext} · {item.sizeLabel} · 添加于 {item.addedAt} · 待接入后端解析
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePage(activeKind === "textbook" ? "companion" : "practice")
                    }
                    className="dt-btn rounded-lg border border-[var(--border-strong)] bg-white px-3 py-1.5 text-[12px] font-medium text-[#37352F] hover:bg-[var(--hover)]"
                  >
                    {activeKind === "textbook" ? "去伴学讲解" : "去做题练习"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeResource(item.id)}
                    className="dt-btn rounded-lg p-1.5 text-[var(--muted-foreground)] hover:bg-rose-50 hover:text-rose-600"
                    title="移除"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
