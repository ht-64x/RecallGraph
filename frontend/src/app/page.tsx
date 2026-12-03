"use client";

import React from "react";
import { CompanionWorkspace } from "@/features/companion/CompanionWorkspace";
import { LibraryWorkspace } from "@/features/library/LibraryWorkspace";
import { MemoryMapWorkspace } from "@/features/memory-map/MemoryMapWorkspace";
import { PracticeWorkspace } from "@/features/practice/PracticeWorkspace";
import { ReviewWorkspace } from "@/features/review/ReviewWorkspace";
import { PlanReflectDrawer } from "@/shared/components/PlanReflectDrawer";
import { Sidebar } from "@/shared/components/Sidebar";
import { useWorkspace, WorkspaceProvider } from "@/shared/store/WorkspaceContext";

function WorkspaceShell() {
  const { activePage } = useWorkspace();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)] md:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1">
        {activePage === "companion" && <CompanionWorkspace />}
        {activePage === "practice" && <PracticeWorkspace />}
        {activePage === "review" && <ReviewWorkspace />}
        {activePage === "memory-map" && <MemoryMapWorkspace />}
        {activePage === "library" && <LibraryWorkspace />}
      </main>
      <PlanReflectDrawer />
    </div>
  );
}

export default function HomePage() {
  return (
    <WorkspaceProvider>
      <WorkspaceShell />
    </WorkspaceProvider>
  );
}
