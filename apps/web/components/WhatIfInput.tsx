"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Loader2, Send } from "lucide-react";
import type { TimelineBranch } from "@recourse/shared";
import { ApiError, createWhatIfBranch } from "@/lib/api";

interface Props {
  timelineId: string;
  parentBranchId: string;
  onBranchCreated: (branch: TimelineBranch) => void;
}

export function WhatIfInput({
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

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      void submit();
    }
  }

  return (
    <form
      onSubmit={submit}
      className="pointer-events-auto absolute bottom-6 left-1/2 z-10 w-[680px] max-w-[calc(100%-3rem)] -translate-x-1/2"
    >
      <div className="flex items-center gap-3 border-2 border-edge bg-bg-surface p-2 shadow-brutal">
        <span className="ml-2 hidden border-2 border-edge bg-accent-whatif px-2 py-0.5 text-[10px] font-black uppercase tracking-widest text-ink sm:inline-block">
          What if
        </span>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={pending}
          placeholder="notice was sent on March 5, the contract was extended, party A breached first…"
          className="flex-1 bg-transparent px-2 py-1.5 text-sm font-medium text-ink outline-none placeholder:text-ink-dim disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={pending || !value.trim()}
          className="flex items-center gap-1.5 border-2 border-edge bg-accent-whatif px-3 py-1.5 text-sm font-bold text-ink shadow-brutal-sm transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-brutal-press disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-brutal-sm"
        >
          {pending ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2.5} />
              <span>Forking…</span>
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span>Fork</span>
            </>
          )}
        </button>
      </div>
      {error && (
        <div className="mt-3 border-2 border-edge bg-risk-high px-3 py-2 text-sm font-semibold text-bg-surface shadow-brutal-sm">
          {error}
        </div>
      )}
      {pending && !error && (
        <div className="mt-3 border-2 border-edge bg-bg-surface px-3 py-2 text-center text-xs font-medium text-ink-muted shadow-brutal-sm">
          Building alternate timeline. Usually 30–60 seconds.
        </div>
      )}
    </form>
  );
}
