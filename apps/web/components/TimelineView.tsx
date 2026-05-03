"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import type { DocumentTimeline } from "@recourse/shared";
import { ApiError, getTimeline } from "@/lib/api";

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

  const { timeline } = state;
  const mainBranch = timeline.branches.find(
    (b) => b.id === timeline.rootBranchId,
  );

  return (
    <main className="flex min-h-screen flex-col">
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
        <section className="flex-1 p-8">
          <div className="rounded-lg border border-dashed border-edge p-12 text-center text-sm text-ink-dim">
            Timeline canvas coming next…
          </div>
          {mainBranch && (
            <div className="mt-6 rounded-lg border border-edge bg-bg-surface p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-dim">
                Current posture
              </p>
              <p className="mt-2 text-sm text-ink-muted">{mainBranch.summary}</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
