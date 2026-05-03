"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Loader2, Sparkles } from "lucide-react";
import type { TimelineBranch } from "@recourse/shared";
import { ApiError, createWhatIfBranch } from "@/lib/api";

interface Props {
  timelineId: string;
  parentBranchId: string;
  onBranchCreated: (branch: TimelineBranch) => void;
}

const SUGGESTIONS = [
  "Notice was sent on time",
  "The breach was discovered earlier",
  "Termination happened today",
  "The cure period was missed",
];

export function ForkComposer({
  timelineId,
  parentBranchId,
  onBranchCreated,
}: Props) {
  const [value, setValue] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e?: FormEvent) {
    e?.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || pending) return;
    setPending(true);
    setError(null);
    try {
      const branch = await createWhatIfBranch(
        timelineId,
        trimmed,
        parentBranchId,
      );
      setValue("");
      onBranchCreated(branch);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Could not create branch.";
      setError(message);
    } finally {
      setPending(false);
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      void submit();
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        disabled={pending}
        rows={3}
        placeholder="Notice was sent earlier, the contract was extended, party A breached first…"
        className="w-full resize-none border-2 border-edge bg-bg-surface p-3 text-sm font-medium text-ink outline-none placeholder:text-ink-dim disabled:opacity-50"
      />
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTIONS.map((s) => (
          <button
            type="button"
            key={s}
            onClick={() => setValue(s)}
            disabled={pending}
            className="border-2 border-edge bg-bg-surface px-2 py-1 text-[11px] font-semibold text-ink transition-all hover:bg-accent-whatif active:translate-x-0.5 active:translate-y-0.5 disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>
      <button
        type="submit"
        disabled={pending || !value.trim()}
        className="flex items-center justify-center gap-2 border-2 border-edge bg-accent-whatif px-3 py-2 text-sm font-bold text-ink shadow-brutal-sm transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-brutal-press disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-brutal-sm"
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
            <span>Forking timeline…</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" strokeWidth={2.5} />
            <span>Generate branch</span>
          </>
        )}
      </button>
      {error && (
        <div className="border-2 border-edge bg-risk-high px-3 py-2 text-xs font-semibold text-bg-surface shadow-brutal-sm">
          {error}
        </div>
      )}
      {pending && !error && (
        <p className="text-center text-[11px] font-medium text-ink-muted">
          Usually 30–60 seconds.
        </p>
      )}
    </form>
  );
}
