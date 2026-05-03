"use client";

import type { TimelineBranch } from "@recourse/shared";

export type LaneLabelData = {
  branch: TimelineBranch;
  isMain: boolean;
  code: string;
} & Record<string, unknown>;

export function LaneLabelNode({ data }: { data: LaneLabelData }) {
  const { branch, isMain, code } = data;
  return (
    <div
      className={[
        "w-[180px] border-2 border-edge shadow-brutal-sm",
        isMain ? "bg-accent-main text-bg-surface" : "bg-accent-whatif text-ink",
      ].join(" ")}
    >
      <div className="flex items-baseline gap-2 border-b-2 border-edge px-3 py-2">
        <span className="font-mono text-3xl font-black leading-none">
          {code}
        </span>
        <span className="font-mono text-[10px] font-black uppercase tracking-widest opacity-80">
          TIMELINE
        </span>
      </div>
      <div className="px-3 py-2">
        <div className="text-[11px] font-black uppercase tracking-widest">
          {isMain ? "Main" : "What-if"}
        </div>
        {!isMain && branch.hypothetical && (
          <div className="mt-1 line-clamp-3 text-[11px] font-semibold leading-snug">
            {branch.hypothetical}
          </div>
        )}
        <div className="mt-2 font-mono text-[10px] font-bold opacity-80">
          {branch.events.length} event{branch.events.length === 1 ? "" : "s"}
        </div>
      </div>
    </div>
  );
}
