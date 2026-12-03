"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import {
  ExplainFormat,
  NavPage,
  ResourceKind,
  UploadedResource,
  WireframeMessage,
} from "@/shared/types/workspace";

interface WorkspaceContextValue {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;

  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;

  /**
   * Toggle to inspect wireframe placeholder layouts without any fake data
   */
  showWireframePreview: boolean;
  setShowWireframePreview: (v: boolean) => void;

  /**
   * Optional drawer at bottom of sidebar for developer reflection against plan.md
   */
  planDrawerOpen: boolean;
  setPlanDrawerOpen: (v: boolean) => void;

  /**
   * Real local files dropped/selected by the user during prototype testing (no seed mock data)
   */
  resources: UploadedResource[];
  addResourceFile: (file: File, kind: ResourceKind) => UploadedResource;
  removeResource: (id: string) => void;
  selectedTextbookId: string | null;
  setSelectedTextbookId: (id: string | null) => void;
  selectedBankId: string | null;
  setSelectedBankId: (id: string | null) => void;

  /**
   * Companion thread wireframe turns (starts completely empty)
   */
  messages: WireframeMessage[];
  sendWireframePrompt: (text: string, format: ExplainFormat) => void;
  resetCompanionThread: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePageState] = useState<NavPage>("companion");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showWireframePreview, setShowWireframePreview] = useState(false);
  const [planDrawerOpen, setPlanDrawerOpen] = useState(false);

  const [resources, setResources] = useState<UploadedResource[]>([]);
  const [selectedTextbookId, setSelectedTextbookId] = useState<string | null>(null);
  const [selectedBankId, setSelectedBankId] = useState<string | null>(null);
  const [messages, setMessages] = useState<WireframeMessage[]>([]);

  const setActivePage = useCallback((page: NavPage) => {
    setActivePageState(page);
    setMobileMenuOpen(false);
  }, []);

  const addResourceFile = useCallback((file: File, kind: ResourceKind) => {
    const dot = file.name.lastIndexOf(".");
    const ext = dot >= 0 ? file.name.slice(dot).toUpperCase() : "FILE";
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");

    const item: UploadedResource = {
      id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: file.name,
      ext,
      sizeLabel: formatBytes(file.size),
      kind,
      addedAt: `${hh}:${mm}`,
    };

    setResources((prev) => [item, ...prev]);
    if (kind === "textbook") {
      setSelectedTextbookId(item.id);
    } else {
      setSelectedBankId(item.id);
    }
    return item;
  }, []);

  const removeResource = useCallback(
    (id: string) => {
      setResources((prev) => prev.filter((r) => r.id !== id));
      if (selectedTextbookId === id) setSelectedTextbookId(null);
      if (selectedBankId === id) setSelectedBankId(null);
    },
    [selectedTextbookId, selectedBankId]
  );

  const sendWireframePrompt = useCallback(
    (text: string, format: ExplainFormat) => {
      const clean = text.trim();
      if (!clean) return;

      const attached = resources.find((r) => r.id === selectedTextbookId)?.name;
      const userTurn: WireframeMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        text: clean,
        format,
        attachedResourceName: attached,
      };
      const assistantWireframe: WireframeMessage = {
        id: `a-${Date.now() + 1}`,
        role: "assistant",
        text: "",
        format,
        attachedResourceName: attached,
      };
      setMessages((prev) => [...prev, userTurn, assistantWireframe]);
    },
    [resources, selectedTextbookId]
  );

  const resetCompanionThread = useCallback(() => {
    setMessages([]);
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        activePage,
        setActivePage,
        sidebarCollapsed,
        setSidebarCollapsed,
        mobileMenuOpen,
        setMobileMenuOpen,
        showWireframePreview,
        setShowWireframePreview,
        planDrawerOpen,
        setPlanDrawerOpen,
        resources,
        addResourceFile,
        removeResource,
        selectedTextbookId,
        setSelectedTextbookId,
        selectedBankId,
        setSelectedBankId,
        messages,
        sendWireframePrompt,
        resetCompanionThread,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  }
  return ctx;
}
