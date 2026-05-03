"use client";

import type { ReactNode } from "react";
import { GitBranch, ShieldAlert, Sparkles } from "lucide-react";
import type {
  DocumentTimeline,
  RiskFlag,
  TimelineBranch,
} from "@recourse/shared";

interface SidebarProps {
  timeline: DocumentTimeline;
  selectedBranchId: string;
  onSelectBranch: (id: string) => void;
}

const RISK_STYLES: Record<RiskFlag["level"], { dot: string; label: string }> = {
  high: { dot: "bg-risk-high", label: "text-risk-high" },
  medium: { dot: "bg-risk-medium", label: "text-risk-medium" },
  low: { dot: "bg-risk-low", label: "text-risk-low" },
};

export function Sidebar({
  timeline,
  selectedBranchId,
  onSelectBranch,
}: SidebarProps) {
  const branch = timeline.branches.find((b) => b.id === selectedBranchId);
  if (!branch) return null;

  const orderedBranches = [...timeline.branches].sort((a, b) => {
    if (a.id === timeline.rootBranchId) return -1;
    if (b.id === timeline.rootBranchId) return 1;
    return (
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  });

  return (
    <aside className="flex h-full w-[360px] shrink-0 flex-col gap-5 overflow-y-auto border-l border-edge bg-bg-surface p-4">
      <Section icon={<GitBranch className="h-3.5 w-3.5" />} label="Branches">
        <ul className="flex flex-col gap-1">
          {orderedBranches.map((b) => (
            <BranchRow
              key={b.id}
              branch={b}
              isMain={b.id === timeline.rootBranchId}
              isActive={b.id === selectedBranchId}
              onClick={() => onSelectBranch(b.id)}
            />
          ))}
        </ul>
      </Section>

      <Section icon={<Sparkles className="h-3.5 w-3.5" />} label="Posture">
        <p className="text-sm leading-relaxed text-ink-muted">{branch.summary}</p>
      </Section>

      {branch.risks.length > 0 && (
        <Section
          icon={<ShieldAlert className="h-3.5 w-3.5" />}
          label="Risks"
        >
          <ul className="flex flex-col gap-4">
            {branch.risks.map((risk, i) => (
              <li key={i}>
                <div className="flex items-center gap-2">
                  <span
                    className={[
                      "h-2 w-2 rounded-full",
                      RISK_STYLES[risk.level].dot,
                    ].join(" ")}
                  />
                  <span
                    className={[
                      "text-[10px] font-medium uppercase tracking-wide",
                      RISK_STYLES[risk.level].label,
                    ].join(" ")}
                  >
                    {risk.level}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-ink">
                  {risk.description}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-dim">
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
      <div className="mb-2 flex items-center gap-2 text-[10px] font-medium uppercase tracking-wider text-ink-dim">
        {icon}
        {label}
      </div>
      {children}
    </div>
  );
}

function BranchRow({
  branch,
  isMain,
  isActive,
  onClick,
}: {
  branch: TimelineBranch;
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
          "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors",
          isActive
            ? "bg-bg-hover text-ink"
            : "text-ink-muted hover:bg-bg-hover hover:text-ink",
        ].join(" ")}
      >
        <span
          className={[
            "h-2 w-2 shrink-0 rounded-full",
            isMain ? "bg-accent-main" : "bg-accent-whatif",
          ].join(" ")}
        />
        <span className="truncate">
          {isMain ? "Main timeline" : branch.hypothetical ?? "What-if branch"}
        </span>
      </button>
    </li>
  );
}
