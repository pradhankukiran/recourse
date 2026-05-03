"use client";

import { Handle, Position } from "@xyflow/react";

export type DocumentNodeData = {
  documentName: string;
  thumbnailUrl: string;
  anchorDate: string | null;
} & Record<string, unknown>;

export function DocumentNode({ data }: { data: DocumentNodeData }) {
  const { documentName, thumbnailUrl, anchorDate } = data;

  return (
    <div className="w-[200px] border-2 border-edge bg-bg-surface shadow-brutal">
      <div className="flex items-center justify-between border-b-2 border-edge bg-ink px-2 py-1.5">
        <span className="font-mono text-[10px] font-black uppercase tracking-widest text-bg-surface">
          T₀ // SOURCE
        </span>
        <span className="h-2 w-2 border border-bg-surface bg-accent-whatif" />
      </div>
      <div className="p-2">
        <div className="aspect-[3/4] overflow-hidden border-2 border-edge bg-bg-tint">
          <img
            src={thumbnailUrl}
            alt={documentName}
            className="h-full w-full object-cover"
            draggable={false}
          />
        </div>
        <p className="mt-2 line-clamp-2 text-[12px] font-bold leading-snug text-ink">
          {documentName}
        </p>
        {anchorDate && (
          <p className="mt-1 font-mono text-[10px] font-medium uppercase tracking-wider text-ink-muted">
            ANCHOR · {anchorDate}
          </p>
        )}
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-3 !w-3 !border-2 !border-edge !bg-bg-surface"
      />
    </div>
  );
}
