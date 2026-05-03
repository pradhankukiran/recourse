"use client";

import { Handle, Position } from "@xyflow/react";
import type { TimelineBranch, TimelineEvent } from "@recourse/shared";

export type EventNodeData = {
  event: TimelineEvent;
  branch: TimelineBranch;
  dayOffset: number;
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
  const { event, branch, dayOffset } = data;
  const isMain = branch.kind === "main";
  const categoryClass =
    CATEGORY_COLORS[event.category] ?? CATEGORY_COLORS.other;
  const offsetLabel = `T${dayOffset >= 0 ? "+" : ""}${dayOffset}d`;

  return (
    <div
      className={[
        "w-[280px] border-2 border-edge p-3 shadow-brutal-sm",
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
        <div className="flex flex-col items-end leading-tight">
          <span className="font-mono text-[10px] font-black uppercase tracking-wider text-ink">
            {offsetLabel}
          </span>
          <span className="font-mono text-[10px] font-medium text-ink-muted">
            {formatDate(event.date)}
          </span>
        </div>
      </div>

      <p className="text-sm font-bold leading-snug text-ink">{event.title}</p>

      {event.description && (
        <p className="mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-ink-muted">
          {event.description}
        </p>
      )}

      {event.legalEffect && (
        <div className="mt-2 border-2 border-edge bg-bg-tint px-2 py-1.5">
          <div className="text-[9px] font-black uppercase tracking-widest text-ink-dim">
            Legal effect
          </div>
          <p className="mt-0.5 line-clamp-3 text-[11px] leading-relaxed text-ink">
            {event.legalEffect}
          </p>
        </div>
      )}

      {event.sourceText && (
        <div className="mt-2 border-l-4 border-edge pl-2">
          <p className="line-clamp-2 text-[10px] italic leading-snug text-ink-muted">
            “{event.sourceText}”
          </p>
        </div>
      )}

      {event.sourcePage !== undefined && (
        <div className="mt-2 text-[10px] font-black uppercase tracking-widest text-ink-dim">
          p. {event.sourcePage}
        </div>
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="!h-3 !w-3 !border-2 !border-edge !bg-bg-surface"
      />
    </div>
  );
}
