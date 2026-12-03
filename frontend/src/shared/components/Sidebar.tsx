"use client";

import React from "react";
import {
  BookOpen,
  ClipboardList,
  FileCode2,
  FolderOpen,
  Map as MapIcon,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { useWorkspace } from "@/shared/store/WorkspaceContext";
import { NavPage } from "@/shared/types/workspace";

const NAV_ITEMS: Array<{
  id: NavPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "companion", label: "伴学对话", icon: BookOpen },
  { id: "practice", label: "刷题练习", icon: ClipboardList },
  { id: "review", label: "薄弱复习", icon: RotateCcw },
  { id: "memory-map", label: "长期学习地图", icon: MapIcon },
  { id: "library", label: "教材与题库", icon: FolderOpen },
];

export const Sidebar: React.FC = () => {
  const {
    activePage,
    setActivePage,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
    resources,
    resetCompanionThread,
    planDrawerOpen,
    setPlanDrawerOpen,
  } = useWorkspace();

  const textbookCount = resources.filter((r) => r.kind === "textbook").length;
  const bankCount = resources.filter((r) => r.kind === "question_bank").length;

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col justify-between bg-[var(--sidebar)] px-3 py-3 text-[var(--foreground)] select-none">
      {/* Top: Brand + Collapse + New Thread */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1.5 pt-0.5">
          {(!sidebarCollapsed || isMobile) && (
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#37352F] text-xs font-bold text-white">
                R
              </div>
              <span className="text-[14px] font-semibold tracking-tight text-[#37352F]">
                RecallGraph
              </span>
            </div>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="dt-btn rounded-md p-1.5 text-[var(--muted-foreground)] hover:bg-[var(--hover)] hover:text-[#37352F]"
              aria-label="关闭导航"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="dt-btn rounded-md p-1.5 text-[var(--muted-foreground)] hover:bg-[var(--hover)] hover:text-[#37352F]"
              title={sidebarCollapsed ? "展开侧边栏" : "收起侧边栏"}
              aria-label={sidebarCollapsed ? "展开侧边栏" : "收起侧边栏"}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* New Learning Session button */}
        <button
          type="button"
          onClick={() => {
            resetCompanionThread();
            setActivePage("companion");
          }}
          className={`dt-btn flex w-full items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-white px-2.5 py-2 text-[13px] font-medium text-[#37352F] shadow-2xs hover:bg-[#fcfcfb] ${
            sidebarCollapsed && !isMobile ? "justify-center px-0" : ""
          }`}
          title="新建学习对话"
        >
          <Plus className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
          {(!sidebarCollapsed || isMobile) && <span>开始新学习</span>}
        </button>

        {/* Primary Workspace Navigation */}
        <nav className="space-y-0.5 pt-1" aria-label="学习工作区导航">
          {(!sidebarCollapsed || isMobile) && (
            <div className="px-2 pb-1 text-[11px] font-medium text-[var(--subtle-foreground)]">
              学习空间
            </div>
          )}

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                title={sidebarCollapsed && !isMobile ? item.label : undefined}
                className={`dt-btn flex w-full items-center justify-between rounded-[7px] px-2.5 py-2 text-[13px] ${
                  active
                    ? "bg-[var(--active)] font-medium text-[#37352F]"
                    : "text-[#37352F]/80 hover:bg-[var(--hover)] hover:text-[#37352F]"
                } ${sidebarCollapsed && !isMobile ? "justify-center px-0" : ""}`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-[var(--primary)]" : "text-[var(--muted-foreground)]"
                    }`}
                  />
                  {(!sidebarCollapsed || isMobile) && <span>{item.label}</span>}
                </span>

                {(!sidebarCollapsed || isMobile) && item.id === "library" && resources.length > 0 && (
                  <span className="rounded bg-[var(--active)] px-1.5 py-0.5 text-[11px] text-[var(--muted-foreground)]">
                    {resources.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quick Resource Summary when expanded */}
        {(!sidebarCollapsed || isMobile) && (
          <div className="mt-4 border-t border-[var(--border)] pt-3">
            <div className="px-2 pb-1.5 text-[11px] font-medium text-[var(--subtle-foreground)]">
              已载入资料
            </div>
            {resources.length === 0 ? (
              <button
                type="button"
                onClick={() => setActivePage("library")}
                className="w-full rounded-lg px-2 py-1.5 text-left text-[12px] text-[var(--muted-foreground)] hover:bg-[var(--hover)]"
              >
                暂未导入教材或套题 →
              </button>
            ) : (
              <div className="space-y-1 px-2 text-[12px] text-[var(--muted-foreground)]">
                <div>教材：{textbookCount} 份</div>
                <div>套题：{bankCount} 份</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom: Restrained Plan Reflection Drawer trigger (kept unobtrusive for normal users) */}
      <div className="border-t border-[var(--border)] pt-2.5">
        <button
          type="button"
          onClick={() => setPlanDrawerOpen(!planDrawerOpen)}
          title="对照 plan.md 计划结构"
          className={`dt-btn flex w-full items-center gap-2 rounded-[7px] px-2.5 py-1.5 text-[12px] ${
            planDrawerOpen
              ? "bg-[var(--active)] font-medium text-[#37352F]"
              : "text-[var(--muted-foreground)] hover:bg-[var(--hover)] hover:text-[#37352F]"
          } ${sidebarCollapsed && !isMobile ? "justify-center px-0" : ""}`}
        >
          <FileCode2 className="h-3.5 w-3.5 shrink-0" />
          {(!sidebarCollapsed || isMobile) && <span>对照 plan.md</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="sticky top-0 z-30 flex h-12 items-center justify-between border-b border-[var(--border)] bg-white px-4 md:hidden">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-md p-1.5 text-[#37352F] hover:bg-[var(--hover)]"
            aria-label="打开导航"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="text-sm font-semibold text-[#37352F]">RecallGraph</span>
        </div>
        <button
          type="button"
          onClick={() => setPlanDrawerOpen(!planDrawerOpen)}
          className="rounded-md px-2 py-1 text-xs text-[var(--muted-foreground)] hover:bg-[var(--hover)]"
        >
          对照 plan.md
        </button>
      </div>

      {/* Desktop Fixed/Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[var(--border)] md:block transition-[width] duration-200 ease-out ${
          sidebarCollapsed ? "w-[60px]" : "w-[244px]"
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/25"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full w-64 border-r border-[var(--border)] bg-[var(--sidebar)]">
            {sidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
};
