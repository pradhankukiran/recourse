"use client";

import { Handle, Position } from "@xyflow/react";
import type { TimelineBranch, TimelineEvent } from "@recourse/shared";

export type EventNodeData = {
  event: TimelineEvent;
  branch: TimelineBranch;
} & Record<string, unknown>;

const CATEGORY_STYLES: Record<TimelineEvent["category"], string> = {
  obligation: "bg-blue-500/15 text-blue-300 border-blue-500/40",
  deadline: "bg-amber-500/15 text-amber-300 border-amber-500/40",
  notice: "bg-cyan-500/15 text-cyan-300 border-cyan-500/40",
  breach: "bg-red-500/15 text-red-300 border-red-500/40",
  right: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  termination: "bg-rose-500/15 text-rose-300 border-rose-500/40",
  performance: "bg-purple-500/15 text-purple-300 border-purple-500/40",
  other: "bg-neutral-500/15 text-neutral-300 border-neutral-500/40",
};

function formatDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function EventNode({ data }: { data: EventNodeData }) {
  const { event, branch } = data;
  const categoryClass = CATEGORY_STYLES[event.category] ?? CATEGORY_STYLES.other;
  const isMain = branch.kind === "main";

  return (
    <div
      className={[
        "w-[220px] rounded-lg border bg-bg-elevated p-3 shadow-md",
        isMain ? "border-edge" : "border-accent-whatif/40",
      ].join(" ")}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !border-0 !bg-edge-strong"
      />
      <div className="mb-2 flex items-center justify-between gap-2">
        <span
          className={[
            "rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide",
            categoryClass,
          ].join(" ")}
        >
          {event.category}
        </span>
        <span className="text-[10px] text-ink-dim">{formatDate(event.date)}</span>
      </div>
      <p className="text-sm font-medium leading-snug text-ink">{event.title}</p>
      {event.description && (
        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-ink-muted">
          {event.description}
        </p>
      )}
      {event.sourcePage !== undefined && (
        <p className="mt-1.5 text-[10px] text-ink-dim">p. {event.sourcePage}</p>
      )}
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border-0 !bg-edge-strong"
      />
    </div>
  );
}
