"use client";

import { useMemo } from "react";
import {
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { DocumentTimeline } from "@recourse/shared";
import { EventNode, type EventNodeData } from "./EventNode";

const nodeTypes = { event: EventNode };

const LANE_HEIGHT = 180;
const MIN_NODE_GAP = 240;
const TARGET_TIMELINE_WIDTH = 1800;
const MAX_DAY_PIXELS = 8;

function dateMs(iso: string): number {
  return new Date(iso + "T00:00:00").getTime();
}

function buildGraph(timeline: DocumentTimeline): {
  nodes: Node[];
  edges: Edge[];
} {
  const allEvents = timeline.branches.flatMap((b) => b.events);
  if (allEvents.length === 0) return { nodes: [], edges: [] };

  const dayMs = 1000 * 60 * 60 * 24;
  const earliest = Math.min(...allEvents.map((e) => dateMs(e.date)));
  const latest = Math.max(...allEvents.map((e) => dateMs(e.date)));
  const totalDays = Math.max(1, (latest - earliest) / dayMs);
  const dayPx = Math.min(MAX_DAY_PIXELS, TARGET_TIMELINE_WIDTH / totalDays);

  const ordered = [...timeline.branches].sort((a, b) => {
    if (a.id === timeline.rootBranchId) return -1;
    if (b.id === timeline.rootBranchId) return 1;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });

  const nodes: Node[] = [];
  const edges: Edge[] = [];

  ordered.forEach((branch, laneIndex) => {
    const sorted = [...branch.events].sort(
      (a, b) => dateMs(a.date) - dateMs(b.date),
    );
    const laneY = laneIndex * LANE_HEIGHT;
    let lastX = -Infinity;

    sorted.forEach((event, i) => {
      const rawX = ((dateMs(event.date) - earliest) / dayMs) * dayPx;
      const x = Math.max(rawX, lastX + MIN_NODE_GAP);
      lastX = x;

      const id = `${branch.id}::${event.id}`;
      nodes.push({
        id,
        type: "event",
        position: { x, y: laneY },
        data: { event, branch } satisfies EventNodeData,
      });

      if (i > 0) {
        const prev = sorted[i - 1];
        const stroke =
          branch.kind === "main" ? "#60a5fa" : "#f59e0b";
        edges.push({
          id: `${branch.id}::${prev.id}->${event.id}`,
          source: `${branch.id}::${prev.id}`,
          target: id,
          type: "smoothstep",
          animated: branch.kind !== "main",
          style: { stroke, strokeWidth: 2 },
          markerEnd: { type: MarkerType.ArrowClosed, color: stroke },
        });
      }
    });
  });

  return { nodes, edges };
}

export function MultiverseFlow({ timeline }: { timeline: DocumentTimeline }) {
  const { nodes, edges } = useMemo(() => buildGraph(timeline), [timeline]);

  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        proOptions={{ hideAttribution: true }}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        minZoom={0.2}
        maxZoom={1.5}
        nodesDraggable={false}
        nodesConnectable={false}
      >
        <Background gap={24} size={1} color="#1f1f1f" />
        <Controls
          showInteractive={false}
          className="!rounded-md !border !border-edge !bg-bg-surface"
        />
      </ReactFlow>
    </div>
  );
}
