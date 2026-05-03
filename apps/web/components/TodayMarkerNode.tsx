"use client";

export type TodayMarkerData = {
  totalHeight: number;
  label: string;
} & Record<string, unknown>;

export function TodayMarkerNode({ data }: { data: TodayMarkerData }) {
  return (
    <div
      className="pointer-events-none flex flex-col items-center"
      style={{ height: data.totalHeight }}
    >
      <div className="border-2 border-edge bg-ink px-2 py-1 text-[10px] font-black uppercase tracking-widest text-bg-surface shadow-brutal-sm">
        {data.label}
      </div>
      <div className="mt-1 w-px flex-1 border-l-2 border-dashed border-ink" />
    </div>
  );
}
