"use client";

import React from "react";
import { Eye, EyeOff } from "lucide-react";
import { useWorkspace } from "@/shared/store/WorkspaceContext";

interface PageHeaderProps {
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  showPreviewToggle?: boolean;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  actions,
  showPreviewToggle = true,
}) => {
  const { showWireframePreview, setShowWireframePreview } = useWorkspace();

  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[28px] font-bold tracking-[-0.025em] text-[#37352F] leading-tight">
          {title}
        </h1>
        <p className="mt-1.5 text-[14px] text-[var(--muted-foreground)]">{subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {showPreviewToggle && (
          <button
            type="button"
            onClick={() => setShowWireframePreview(!showWireframePreview)}
            className={`dt-btn inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-[12.5px] font-medium ${
              showWireframePreview
                ? "border-[var(--primary-border)] bg-[var(--primary-soft)] text-[var(--primary)]"
                : "border-[var(--border-strong)] bg-white text-[#37352F] hover:bg-[var(--hover)]"
            }`}
          >
            {showWireframePreview ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                收起结构白模
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                预览结构白模
              </>
            )}
          </button>
        )}
        {actions}
      </div>
    </div>
  );
};
