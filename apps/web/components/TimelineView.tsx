"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import type { DocumentTimeline, TimelineBranch } from "@recourse/shared";
import { ApiError, getTimeline } from "@/lib/api";
import { MultiverseFlow } from "@/components/MultiverseFlow";
import { Sidebar } from "@/components/Sidebar";
import { TimelineStats } from "@/components/TimelineStats";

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
        <div className="border-2 border-edge bg-bg-surface p-4 shadow-brutal-sm">
          <Loader2 className="h-6 w-6 animate-spin text-ink" strokeWidth={2.5} />
        </div>
      </div>
    );
  }

  if (state.kind === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="border-2 border-edge bg-bg-surface p-6 text-center shadow-brutal">
          <p className="font-semibold text-ink">{state.message}</p>
          <Link
            href="/"
            className="mt-4 inline-flex items-center gap-2 border-2 border-edge bg-accent-whatif px-3 py-1.5 text-sm font-semibold text-ink shadow-brutal-sm transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-brutal-press"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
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
      <header className="flex items-center gap-4 border-b-2 border-edge bg-bg-surface px-6 py-3">
        <Link
          href="/"
          className="border-2 border-edge bg-bg-surface p-1.5 text-ink shadow-brutal-sm transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-accent-whatif hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-brutal-press"
          aria-label="Back to upload"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-bold text-ink">
            {timeline.documentName}
          </h1>
          <p className="text-xs font-medium text-ink-muted">
            {timeline.branches.length} branch
            {timeline.branches.length === 1 ? "" : "es"} · uploaded{" "}
            {new Date(timeline.uploadedAt).toLocaleString()}
          </p>
        </div>
        <div className="border-2 border-edge bg-ink px-3 py-1 text-xs font-black uppercase tracking-widest text-bg-surface">
          Recourse
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-1 flex-col">
          <TimelineStats
            timeline={timeline}
            selectedBranchId={selectedBranchId}
          />
          <div className="relative flex-1">
            <MultiverseFlow timeline={timeline} />
          </div>
        </div>
        <Sidebar
          timeline={timeline}
          selectedBranchId={selectedBranchId}
          onSelectBranch={setSelectedBranchId}
          onBranchCreated={handleBranchCreated}
        />
      </div>
    </main>
  );
}
