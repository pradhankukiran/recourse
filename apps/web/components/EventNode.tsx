"use client";

import { Handle, Position } from "@xyflow/react";
import type { TimelineBranch, TimelineEvent } from "@recourse/shared";

export type EventNodeData = {
  event: TimelineEvent;
  branch: TimelineBranch;
} & Record<string, unknown>;

const CATEGORY_COLORS: Record<TimelineEvent["category"], string> = {
  obligation: "bg-category-obligation",
  deadline: "bg-category-deadline",
  notice: "bg-category-notice",
  breach: "bg-category-breach",
  right: "bg-category-right",
  termination: "bg-category-termination",
  performance: "bg-category-performance",
  other: "bg-category-other",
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
  const isMain = branch.kind === "main";
  const categoryClass = CATEGORY_COLORS[event.category] ?? CATEGORY_COLORS.other;

  return (
    <div
      className={[
        "w-[220px] border-2 border-edge p-3 shadow-brutal-sm",
        isMain ? "bg-bg-surface" : "bg-accent-whatif/25",
      ].join(" ")}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-3 !w-3 !border-2 !border-edge !bg-bg-surface"
      />
      <div className="mb-2 flex items-center justify-between gap-2">
        <span
          className={[
            "border-2 border-edge px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-ink",
            categoryClass,
          ].join(" ")}
        >
          {event.category}
        </span>
        <span className="text-[10px] font-bold text-ink">
          {formatDate(event.date)}
        </span>
      </div>
      <p className="text-sm font-bold leading-snug text-ink">{event.title}</p>
      {event.description && (
        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-ink-muted">
          {event.description}
        </p>
      )}
      {event.sourcePage !== undefined && (
        <p className="mt-1.5 text-[10px] font-black uppercase tracking-wider text-ink-dim">
          p. {event.sourcePage}
        </p>
      )}
      <Handle
        type="source"
        position={Position.Right}
        className="!h-3 !w-3 !border-2 !border-edge !bg-bg-surface"
      />
    </div>
  );
}
