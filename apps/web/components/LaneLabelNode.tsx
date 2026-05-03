"use client";

import type { TimelineBranch } from "@recourse/shared";

export type LaneLabelData = {
  branch: TimelineBranch;
  isMain: boolean;
} & Record<string, unknown>;

export function LaneLabelNode({ data }: { data: LaneLabelData }) {
  const { branch, isMain } = data;
  return (
    <div
      className={[
        "w-[170px] border-2 border-edge p-3 shadow-brutal-sm",
        isMain ? "bg-accent-main text-bg-surface" : "bg-accent-whatif text-ink",
      ].join(" ")}
    >
      <div className="text-[10px] font-black uppercase tracking-widest">
        {isMain ? "Main timeline" : "What-if branch"}
      </div>
      {!isMain && branch.hypothetical && (
        <div className="mt-1.5 line-clamp-3 text-[11px] font-semibold leading-snug">
          {branch.hypothetical}
        </div>
      )}
      <div className="mt-2 text-[10px] font-bold opacity-80">
        {branch.events.length} event{branch.events.length === 1 ? "" : "s"}
      </div>
    </div>
  );
}
