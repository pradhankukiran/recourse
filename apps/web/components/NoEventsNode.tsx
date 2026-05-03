"use client";

export type NoEventsData = {
  message: string;
  detail: string;
} & Record<string, unknown>;

export function NoEventsNode({ data }: { data: NoEventsData }) {
  return (
    <div className="w-[420px] border-2 border-edge bg-bg-surface p-4 shadow-brutal">
      <div className="mb-2 inline-block border-2 border-edge bg-accent-whatif px-2 py-0.5 text-[10px] font-black uppercase tracking-widest text-ink">
        Empty timeline
      </div>
      <p className="text-sm font-bold leading-snug text-ink">{data.message}</p>
      <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">
        {data.detail}
      </p>
    </div>
  );
}
