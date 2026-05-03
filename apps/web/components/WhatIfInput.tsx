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
      className="pointer-events-auto absolute bottom-6 left-1/2 z-10 w-[640px] max-w-[calc(100%-3rem)] -translate-x-1/2"
    >
      <div className="flex items-center gap-2 rounded-xl border border-edge bg-bg-elevated p-2 shadow-2xl">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={pending}
          placeholder="What if… (e.g. notice was sent on March 5)"
          className="flex-1 bg-transparent px-2 py-1.5 text-sm text-ink outline-none placeholder:text-ink-dim disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={pending || !value.trim()}
          className="flex items-center gap-1.5 rounded-lg bg-accent-whatif px-3 py-1.5 text-sm font-medium text-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Forking…</span>
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" />
              <span>Fork</span>
            </>
          )}
        </button>
      </div>
      {error && (
        <p className="mt-2 text-center text-xs text-risk-high">{error}</p>
      )}
      {pending && !error && (
        <p className="mt-2 text-center text-xs text-ink-dim">
          Building alternate timeline. Usually 30–60 seconds.
        </p>
      )}
    </form>
  );
}
