"use client";

import React, { useState } from "react";
import { BookOpen, Map as MapIcon, RotateCcw, X } from "lucide-react";
import { PageHeader } from "@/shared/components/PageHeader";
import { useWorkspace } from "@/shared/store/WorkspaceContext";

interface WireframeNode {
  id: string;
  label: string;
  x: number;
  y: number;
  state: "unseen" | "mastered" | "error";
  parents: string[];
}

const WIREFRAME_NODES: WireframeNode[] = [
  { id: "n1", label: "前置基础节点", x: 140, y: 150, state: "mastered", parents: [] },
  { id: "n2", label: "核心概念节点 A", x: 360, y: 95, state: "error", parents: ["n1"] },
  { id: "n3", label: "核心概念节点 B", x: 360, y: 215, state: "unseen", parents: ["n1"] },
  { id: "n4", label: "综合应用节点", x: 590, y: 150, state: "error", parents: ["n2", "n3"] },
];

export const MemoryMapWorkspace: React.FC = () => {
  const { showWireframePreview, setShowWireframePreview, setActivePage } = useWorkspace();
  const [viewMode, setViewMode] = useState<"map" | "errors">("map");
  const [errorFilter, setErrorFilter] = useState<"all" | "concept" | "calculation" | "careless">(
    "all"
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const selectedNode = WIREFRAME_NODES.find((n) => n.id === selectedNodeId) ?? null;

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 sm:py-12">
      <PageHeader
        title="长期学习地图"
        subtitle="记录你在每个章节和知识点犯过的错，长期追踪理解程度与复习节奏"
        actions={
          <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--sidebar)] p-1 text-[12.5px]">
            <button
              type="button"
              onClick={() => setViewMode("map")}
              className={`rounded-md px-3 py-1 font-medium transition ${
                viewMode === "map"
                  ? "bg-white text-[#37352F] shadow-2xs"
                  : "text-[var(--muted-foreground)] hover:text-[#37352F]"
              }`}
            >
              知识地图
            </button>
            <button
              type="button"
              onClick={() => setViewMode("errors")}
              className={`rounded-md px-3 py-1 font-medium transition ${
                viewMode === "errors"
                  ? "bg-white text-[#37352F] shadow-2xs"
                  : "text-[var(--muted-foreground)] hover:text-[#37352F]"
              }`}
            >
              错题记录
            </button>
          </div>
        }
      />

      {/* Filter Toolbar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
          <span className="text-[var(--muted-foreground)]">按错因筛选：</span>
          {(
            [
              ["all", "全部"],
              ["concept", "概念理解错"],
              ["calculation", "计算推导错"],
              ["careless", "粗心失误"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setErrorFilter(id)}
              className={`dt-btn rounded-full border px-3 py-1 transition ${
                errorFilter === id
                  ? "border-[var(--primary-border)] bg-[var(--primary-soft)] font-medium text-[var(--primary)]"
                  : "border-[var(--border)] bg-white text-[var(--muted-foreground)] hover:text-[#37352F]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-[11.5px] text-[var(--muted-foreground)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border border-emerald-500 bg-emerald-100" />
            已掌握
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border border-rose-500 bg-rose-100" />
            曾在此处犯错
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border border-slate-300 bg-slate-100" />
            未练习
          </span>
        </div>
      </div>

      {!showWireframePreview ? (
        <div className="dt-dot-grid dt-card flex min-h-[420px] flex-col items-center justify-center px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-[var(--muted-foreground)]">
            <MapIcon className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-[16px] font-semibold text-[#37352F]">
            长期学习地图尚未生成节点
          </h2>
          <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-[var(--muted-foreground)]">
            导入教材或开始刷题后，你的知识点拓扑与每一步的犯错位置都会长期沉淀在这里。现在可以预览白模地图结构。
          </p>
          <button
            type="button"
            onClick={() => setShowWireframePreview(true)}
            className="dt-btn mt-5 rounded-lg border border-[var(--border-strong)] bg-white px-4 py-2 text-[13px] font-medium text-[#37352F] hover:bg-[var(--hover)]"
          >
            预览地图与错题白模
          </button>
        </div>
      ) : viewMode === "map" ? (
        <div className="dt-enter grid gap-5 lg:grid-cols-12">
          {/* Wireframe Topology Canvas */}
          <div
            className={`dt-dot-grid dt-card overflow-x-auto p-4 ${
              selectedNode ? "lg:col-span-8" : "lg:col-span-12"
            }`}
          >
            <div className="mb-2 flex items-center justify-between px-2 text-[12px] text-[var(--muted-foreground)]">
              <span>点击任意白模节点，可打开右侧「错题位置与详情」抽屉</span>
              <span>知识依赖拓扑（白模结构）</span>
            </div>

            <svg viewBox="0 0 740 310" className="min-w-[600px] w-full">
              <defs>
                <marker
                  id="mapArrow"
                  markerWidth="8"
                  markerHeight="8"
                  refX="7"
                  refY="3.5"
                  orient="auto"
                >
                  <path d="M0,0 L0,7 L7,3.5 z" fill="rgba(55,53,47,0.35)" />
                </marker>
              </defs>

              {WIREFRAME_NODES.map((node) =>
                node.parents.map((pid) => {
                  const p = WIREFRAME_NODES.find((n) => n.id === pid);
                  if (!p) return null;
                  return (
                    <line
                      key={`${pid}-${node.id}`}
                      x1={p.x + 74}
                      y1={p.y}
                      x2={node.x - 78}
                      y2={node.y}
                      stroke="rgba(55,53,47,0.22)"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                      markerEnd="url(#mapArrow)"
                    />
                  );
                })
              )}

              {WIREFRAME_NODES.map((node) => {
                const selected = node.id === selectedNodeId;
                const stroke =
                  selected
                    ? "#2563eb"
                    : node.state === "error"
                      ? "#e11d48"
                      : node.state === "mastered"
                        ? "#10b981"
                        : "rgba(55,53,47,0.28)";
                const fill =
                  node.state === "error"
                    ? "#fff1f2"
                    : node.state === "mastered"
                      ? "#ecfdf5"
                      : "#ffffff";

                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={node.x - 74}
                      y={node.y - 26}
                      width={148}
                      height={52}
                      rx={10}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={selected ? 2.2 : 1.4}
                    />
                    <text
                      x={node.x}
                      y={node.y - 4}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="600"
                      fill="#37352F"
                    >
                      {node.label}
                    </text>
                    <text
                      x={node.x}
                      y={node.y + 13}
                      textAnchor="middle"
                      fontSize="10.5"
                      fill="#787774"
                    >
                      {node.state === "error"
                        ? "记录到错题位置"
                        : node.state === "mastered"
                          ? "掌握状态良好"
                          : "待学习节点"}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right Error-Location Detail Drawer */}
          {selectedNode && (
            <aside className="dt-card dt-enter flex flex-col justify-between p-5 lg:col-span-4">
              <div className="space-y-4">
                <div className="flex items-start justify-between border-b border-[var(--border)] pb-3">
                  <div>
                    <div className="text-[11.5px] text-[var(--muted-foreground)]">节点错题详情</div>
                    <h3 className="text-[15px] font-semibold text-[#37352F]">{selectedNode.label}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedNodeId(null)}
                    className="rounded-md p-1 text-[var(--muted-foreground)] hover:bg-[var(--hover)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--sidebar)] p-4 text-[12.5px] leading-relaxed text-[var(--muted-foreground)]">
                  此处将按时间线展示学生在该节点「哪道题、哪一步、因为什么原因」犯过错，以及目前的记忆稳定性。
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 border-t border-[var(--border)] pt-3">
                <button
                  type="button"
                  onClick={() => setActivePage("review")}
                  className="dt-btn inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--primary)] px-3 py-2 text-[12px] font-medium text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  去针对性复习
                </button>
                <button
                  type="button"
                  onClick={() => setActivePage("companion")}
                  className="dt-btn inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-[12px] font-medium text-[#37352F] hover:bg-[var(--hover)]"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  回看教材
                </button>
              </div>
            </aside>
          )}
        </div>
      ) : (
        /* Error Ledger Table Wireframe */
        <div className="dt-card dt-enter overflow-hidden">
          <div className="border-b border-[var(--border)] bg-[var(--sidebar)] px-5 py-3 text-[12.5px] font-medium text-[#37352F]">
            长期错题记录表（白模列结构）
          </div>
          <div className="divide-y divide-[var(--border)]">
            {["记录槽 1：章节位置 / 错因分类 / 错误作答与正确对比", "记录槽 2：章节位置 / 错因分类 / 纠偏入口"].map(
              (row) => (
                <div
                  key={row}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 text-[13px] text-[var(--muted-foreground)]"
                >
                  <span>{row}</span>
                  <button
                    type="button"
                    onClick={() => setActivePage("review")}
                    className="dt-btn rounded-lg border border-[var(--border-strong)] bg-white px-3 py-1 text-[12px] text-[#37352F] hover:bg-[var(--hover)]"
                  >
                    去复习巩固
                  </button>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};
