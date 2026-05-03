"use client";

import type { ReactNode } from "react";
import { Calendar, GitBranch, ListChecks, ShieldAlert } from "lucide-react";
import type { DocumentTimeline } from "@recourse/shared";

interface Props {
  timeline: DocumentTimeline;
  selectedBranchId: string;
}

function dateMs(iso: string): number {
  return new Date(iso + "T00:00:00").getTime();
}

function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function durationLabel(days: number): string {
  if (days <= 1) return "1 day";
  if (days < 60) return `${days} days`;
  const months = Math.round(days / 30);
  if (months < 12) return `${months} months`;
  const years = Math.round((days / 365) * 10) / 10;
  return `${years} years`;
}

export function TimelineStats({ timeline, selectedBranchId }: Props) {
  const allEvents = timeline.branches.flatMap((b) => b.events);
  const branch = timeline.branches.find((b) => b.id === selectedBranchId);
  const dates = allEvents.map((e) => dateMs(e.date));
  const earliest = dates.length ? Math.min(...dates) : null;
  const latest = dates.length ? Math.max(...dates) : null;
  const days =
    earliest !== null && latest !== null
      ? Math.round((latest - earliest) / (1000 * 60 * 60 * 24))
      : 0;

  const risks = branch?.risks ?? [];
  const highRisks = risks.filter((r) => r.level === "high").length;
  const branchCount = timeline.branches.length;

  return (
    <div className="grid grid-cols-4 border-b-2 border-edge bg-bg-surface">
      <Cell
        icon={<Calendar className="h-3.5 w-3.5" strokeWidth={2.5} />}
        label="Timeline"
      >
        {earliest !== null && latest !== null ? (
          <>
            <div className="text-2xl font-black leading-none tracking-tight text-ink">
              {durationLabel(days)}
            </div>
            <div className="mt-1.5 text-[11px] font-medium text-ink-muted">
              {formatDate(earliest)}{" "}
              <span className="text-ink-dim">→</span> {formatDate(latest)}
            </div>
          </>
        ) : (
          <div className="text-sm font-medium text-ink-dim">
            No dates extracted
          </div>
        )}
      </Cell>
      <Cell
        icon={<ListChecks className="h-3.5 w-3.5" strokeWidth={2.5} />}
        label="Events"
        border
      >
        <div className="text-2xl font-black leading-none tracking-tight text-ink">
          {branch?.events.length ?? 0}
        </div>
        <div className="mt-1.5 text-[11px] font-medium text-ink-muted">
          on this branch
        </div>
      </Cell>
      <Cell
        icon={<GitBranch className="h-3.5 w-3.5" strokeWidth={2.5} />}
        label="Branches"
        border
      >
        <div className="text-2xl font-black leading-none tracking-tight text-ink">
          {branchCount}
        </div>
        <div className="mt-1.5 text-[11px] font-medium text-ink-muted">
          {branchCount === 1
            ? "main only"
            : `${branchCount - 1} what-if`}
        </div>
      </Cell>
      <Cell
        icon={<ShieldAlert className="h-3.5 w-3.5" strokeWidth={2.5} />}
        label="Risks"
        border
      >
        <div className="flex items-center gap-2">
          <span className="text-2xl font-black leading-none tracking-tight text-ink">
            {risks.length}
          </span>
          {highRisks > 0 && (
            <span className="border-2 border-edge bg-risk-high px-1.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-bg-surface">
              {highRisks} high
            </span>
          )}
        </div>
        <div className="mt-1.5 text-[11px] font-medium text-ink-muted">
          flagged on branch
        </div>
      </Cell>
    </div>
  );
}

function Cell({
  icon,
  label,
  children,
  border,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
  border?: boolean;
}) {
  return (
    <div
      className={["px-5 py-3", border ? "border-l-2 border-edge" : ""].join(
        " ",
      )}
    >
      <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-ink-muted">
        <span className="text-ink">{icon}</span>
        {label}
      </div>
      {children}
    </div>
  );
}
