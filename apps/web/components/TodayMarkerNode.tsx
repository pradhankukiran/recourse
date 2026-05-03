"use client";

export type TodayMarkerData = {
  totalHeight: number;
  isoDate: string;
} & Record<string, unknown>;

export function TodayMarkerNode({ data }: { data: TodayMarkerData }) {
  return (
    <div
      className="pointer-events-none flex flex-col items-center"
      style={{ height: data.totalHeight }}
    >
      <div className="border-2 border-edge bg-ink shadow-brutal-sm">
        <div className="border-b border-bg-surface/20 px-3 py-1.5">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-xl font-black leading-none text-bg-surface">
              T₀
            </span>
            <span className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-accent-whatif">
              you
            </span>
          </div>
        </div>
        <div className="px-3 py-1">
          <span className="font-mono text-[10px] font-medium tracking-wider text-bg-surface/80">
            {data.isoDate}
          </span>
        </div>
      </div>
      <div className="mt-1 w-px flex-1 border-l-2 border-dashed border-ink" />
      <div className="h-2 w-2 rotate-45 border-2 border-edge bg-ink" />
    </div>
  );
}
