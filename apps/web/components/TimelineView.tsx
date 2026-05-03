"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import type { DocumentTimeline, TimelineBranch } from "@recourse/shared";
import { ApiError, getTimeline } from "@/lib/api";
import { MultiverseFlow } from "@/components/MultiverseFlow";
import { Sidebar } from "@/components/Sidebar";
import { WhatIfInput } from "@/components/WhatIfInput";

type State =
  | { kind: "loading" }
  | { kind: "ready"; timeline: DocumentTimeline }
  | { kind: "error"; message: string };

export function TimelineView({ timelineId }: { timelineId: string }) {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    getTimeline(timelineId).then(
      (timeline) => {
        if (!cancelled) setState({ kind: "ready", timeline });
      },
      (err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof ApiError ? err.message : "Failed to load timeline.";
        setState({ kind: "error", message });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [timelineId]);

  if (state.kind === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-ink-muted" />
      </div>
    );
  }

  if (state.kind === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="text-center">
          <p className="text-sm text-risk-high">{state.message}</p>
          <Link
            href="/"
            className="mt-4 inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        </div>
      </div>
    );
  }

  return <LoadedTimeline timeline={state.timeline} />;
}

function LoadedTimeline({
  timeline: initial,
}: {
  timeline: DocumentTimeline;
}) {
  const [timeline, setTimeline] = useState(initial);
  const [selectedBranchId, setSelectedBranchId] = useState(initial.rootBranchId);

  useEffect(() => {
    setTimeline(initial);
    setSelectedBranchId(initial.rootBranchId);
  }, [initial]);

  function handleBranchCreated(branch: TimelineBranch) {
    setTimeline((current) => ({
      ...current,
      branches: [...current.branches, branch],
    }));
    setSelectedBranchId(branch.id);
  }

  return (
    <main className="flex h-screen flex-col">
      <header className="flex items-center gap-4 border-b border-edge bg-bg-surface px-6 py-3">
        <Link
          href="/"
          className="rounded-md p-1 text-ink-muted transition-colors hover:bg-bg-hover hover:text-ink"
          aria-label="Back to upload"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-medium text-ink">
            {timeline.documentName}
          </h1>
          <p className="text-xs text-ink-dim">
            {timeline.branches.length} branch
            {timeline.branches.length === 1 ? "" : "es"} · uploaded{" "}
            {new Date(timeline.uploadedAt).toLocaleString()}
          </p>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="relative flex-1">
          <MultiverseFlow timeline={timeline} />
          <WhatIfInput
            timelineId={timeline.id}
            parentBranchId={selectedBranchId}
            onBranchCreated={handleBranchCreated}
          />
        </div>
        <Sidebar
          timeline={timeline}
          selectedBranchId={selectedBranchId}
          onSelectBranch={setSelectedBranchId}
        />
      </div>
    </main>
  );
}
