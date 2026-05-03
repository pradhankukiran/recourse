"use client";

import type { ReactNode } from "react";
import { GitBranch, GitFork, ShieldAlert, Sparkles } from "lucide-react";
import type {
  DocumentTimeline,
  RiskFlag,
  TimelineBranch,
} from "@recourse/shared";
import { branchCode } from "@/lib/branchCode";
import { ForkComposer } from "./ForkComposer";

interface SidebarProps {
  timeline: DocumentTimeline;
  selectedBranchId: string;
  onSelectBranch: (id: string) => void;
  onBranchCreated: (branch: TimelineBranch) => void;
}

const RISK_BG: Record<RiskFlag["level"], string> = {
  high: "bg-risk-high",
  medium: "bg-risk-medium",
  low: "bg-risk-low",
};

const RISK_TEXT: Record<RiskFlag["level"], string> = {
  high: "text-bg-surface",
  medium: "text-ink",
  low: "text-ink",
};

export function Sidebar({
  timeline,
  selectedBranchId,
  onSelectBranch,
  onBranchCreated,
}: SidebarProps) {
  const branch = timeline.branches.find((b) => b.id === selectedBranchId);
  if (!branch) return null;

  const orderedBranches = [...timeline.branches].sort((a, b) => {
    if (a.id === timeline.rootBranchId) return -1;
    if (b.id === timeline.rootBranchId) return 1;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });

  return (
    <aside className="flex h-full w-[400px] shrink-0 flex-col gap-5 overflow-y-auto border-l-2 border-edge bg-bg-surface p-5">
      <Section
        icon={<GitFork className="h-3.5 w-3.5" strokeWidth={2.5} />}
        label="Fork a branch"
      >
        <ForkComposer
          timelineId={timeline.id}
          parentBranchId={selectedBranchId}
          onBranchCreated={onBranchCreated}
        />
      </Section>

      <Section
        icon={<GitBranch className="h-3.5 w-3.5" strokeWidth={2.5} />}
        label="Branches"
      >
        <ul className="flex flex-col gap-2">
          {orderedBranches.map((b, i) => (
            <BranchRow
              key={b.id}
              branch={b}
              code={branchCode(i)}
              isMain={b.id === timeline.rootBranchId}
              isActive={b.id === selectedBranchId}
              onClick={() => onSelectBranch(b.id)}
            />
          ))}
        </ul>
      </Section>

      <Section
        icon={<Sparkles className="h-3.5 w-3.5" strokeWidth={2.5} />}
        label="Posture"
      >
        <div className="border-2 border-edge bg-bg-tint p-3">
          <p className="text-sm leading-relaxed text-ink">{branch.summary}</p>
        </div>
      </Section>

      {branch.risks.length > 0 && (
        <Section
          icon={<ShieldAlert className="h-3.5 w-3.5" strokeWidth={2.5} />}
          label="Risks"
        >
          <ul className="flex flex-col gap-3">
            {branch.risks.map((risk, i) => (
              <li
                key={i}
                className="border-2 border-edge bg-bg-surface p-3 shadow-brutal-sm"
              >
                <span
                  className={[
                    "inline-block border-2 border-edge px-2 py-0.5 text-[10px] font-black uppercase tracking-wider",
                    RISK_BG[risk.level],
                    RISK_TEXT[risk.level],
                  ].join(" ")}
                >
                  {risk.level}
                </span>
                <p className="mt-2 text-sm font-medium leading-relaxed text-ink">
                  {risk.description}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  {risk.basis}
                </p>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </aside>
  );
}

function Section({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-ink">
        <span className="inline-flex border-2 border-edge bg-accent-whatif p-1">
          {icon}
        </span>
        {label}
      </div>
      {children}
    </div>
  );
}

function BranchRow({
  branch,
  code,
  isMain,
  isActive,
  onClick,
}: {
  branch: TimelineBranch;
  code: string;
  isMain: boolean;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={[
          "flex w-full items-center gap-2 border-2 border-edge px-2 py-2 text-left text-sm transition-all",
          isActive
            ? "bg-ink font-semibold text-bg-surface shadow-brutal-sm"
            : "bg-bg-surface font-medium text-ink hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-accent-whatif/30 hover:shadow-brutal-sm",
        ].join(" ")}
      >
        <span
          className={[
            "flex h-7 w-7 shrink-0 items-center justify-center border-2 font-mono text-sm font-black",
            isActive ? "border-bg-surface" : "border-edge",
            isMain ? "bg-accent-main text-bg-surface" : "bg-accent-whatif text-ink",
          ].join(" ")}
        >
          {code}
        </span>
        <span className="truncate">
          {isMain ? "Main timeline" : branch.hypothetical ?? "What-if branch"}
        </span>
      </button>
    </li>
  );
}
