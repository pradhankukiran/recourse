"use client";

export type DateAxisTickData = {
  label: string;
  sublabel?: string;
  isMajor: boolean;
} & Record<string, unknown>;

export function DateAxisTickNode({ data }: { data: DateAxisTickData }) {
  return (
    <div className="pointer-events-none flex -translate-x-1/2 flex-col items-center">
      <div
        className={[
          "w-px",
          data.isMajor ? "h-4 bg-ink" : "h-2 bg-ink-muted",
        ].join(" ")}
      />
      <div
        className={[
          "mt-1 whitespace-nowrap font-mono text-[10px] font-black uppercase tracking-widest",
          data.isMajor ? "text-ink" : "text-ink-dim",
        ].join(" ")}
      >
        {data.label}
      </div>
      {data.sublabel && (
        <div className="mt-0.5 whitespace-nowrap font-mono text-[9px] font-bold uppercase tracking-widest text-ink-dim">
          {data.sublabel}
        </div>
      )}
    </div>
  );
}
