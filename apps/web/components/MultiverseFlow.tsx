"use client";

import { useMemo } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { DocumentTimeline } from "@recourse/shared";
import { documentThumbnailUrl } from "@/lib/api";
import { branchCode } from "@/lib/branchCode";
import { DocumentNode, type DocumentNodeData } from "./DocumentNode";
import { EventNode, type EventNodeData } from "./EventNode";
import { LaneLabelNode, type LaneLabelData } from "./LaneLabelNode";
import { TodayMarkerNode, type TodayMarkerData } from "./TodayMarkerNode";

const nodeTypes = {
  event: EventNode,
  laneLabel: LaneLabelNode,
  todayMarker: TodayMarkerNode,
  document: DocumentNode,
};

const LANE_HEIGHT = 280;
const MIN_NODE_GAP = 300;
const TARGET_TIMELINE_WIDTH = 2000;
const MAX_DAY_PIXELS = 8;
const LANE_LABEL_WIDTH = 200;
const DOC_NODE_OFFSET = 460;

function dateMs(iso: string): number {
  return new Date(iso + "T00:00:00").getTime();
}

function startOfTodayMs(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatAnchorDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function firstEventInBranch(branch: DocumentTimeline["branches"][number]) {
  return [...branch.events].sort(
    (a, b) => dateMs(a.date) - dateMs(b.date),
  )[0];
}

function buildGraph(timeline: DocumentTimeline): {
  nodes: Node[];
  edges: Edge[];
} {
  const allEvents = timeline.branches.flatMap((b) => b.events);
  if (allEvents.length === 0) return { nodes: [], edges: [] };

  const dayMs = 1000 * 60 * 60 * 24;
  const today = startOfTodayMs();
  const eventDates = allEvents.map((e) => dateMs(e.date));
  const earliestEvent = Math.min(...eventDates);
  const latestEvent = Math.max(...eventDates);
  const earliest = Math.min(earliestEvent, today);
  const latest = Math.max(latestEvent, today);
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

    nodes.push({
      id: `lane::${branch.id}`,
      type: "laneLabel",
      position: { x: -LANE_LABEL_WIDTH, y: laneY },
      data: {
        branch,
        isMain: branch.id === timeline.rootBranchId,
        code: branchCode(laneIndex),
      } satisfies LaneLabelData,
      selectable: false,
      draggable: false,
    });

    sorted.forEach((event, i) => {
      const rawX = ((dateMs(event.date) - earliest) / dayMs) * dayPx;
      const x = Math.max(rawX, lastX + MIN_NODE_GAP);
      lastX = x;

      const id = `${branch.id}::${event.id}`;
      const dayOffset = Math.round(
        (dateMs(event.date) - earliestEvent) / dayMs,
      );
      nodes.push({
        id,
        type: "event",
        position: { x, y: laneY },
        data: { event, branch, dayOffset } satisfies EventNodeData,
      });

      if (i > 0) {
        const prev = sorted[i - 1];
        const stroke = branch.kind === "main" ? "#3b82f6" : "#f59e0b";
        edges.push({
          id: `${branch.id}::${prev.id}->${event.id}`,
          source: `${branch.id}::${prev.id}`,
          target: id,
          type: "smoothstep",
          animated: branch.kind !== "main",
          style: { stroke, strokeWidth: 3 },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: stroke,
            width: 18,
            height: 18,
          },
        });
      }
    });
  });

  const todayX = ((today - earliest) / dayMs) * dayPx + 110;
  const totalHeight = ordered.length * LANE_HEIGHT + 90;
  nodes.push({
    id: "today-marker",
    type: "todayMarker",
    position: { x: todayX, y: -70 },
    data: {
      totalHeight,
      isoDate: todayIso(),
    } satisfies TodayMarkerData,
    selectable: false,
    draggable: false,
    zIndex: -1,
  });

  const docCenterY = (ordered.length * LANE_HEIGHT) / 2 - 180;
  nodes.push({
    id: "doc-origin",
    type: "document",
    position: { x: -DOC_NODE_OFFSET, y: docCenterY },
    data: {
      documentName: timeline.documentName,
      thumbnailUrl: documentThumbnailUrl(timeline.id),
      anchorDate: formatAnchorDate(earliestEvent),
    } satisfies DocumentNodeData,
    selectable: false,
    draggable: false,
  });

  ordered.forEach((branch) => {
    const first = firstEventInBranch(branch);
    if (!first) return;
    edges.push({
      id: `doc-origin->${branch.id}`,
      source: "doc-origin",
      target: `${branch.id}::${first.id}`,
      type: "smoothstep",
      style: {
        stroke: "#0a0a0a",
        strokeWidth: 2,
        strokeDasharray: "6 4",
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: "#0a0a0a",
        width: 14,
        height: 14,
      },
    });
  });

  return { nodes, edges };
}

export function MultiverseFlow({ timeline }: { timeline: DocumentTimeline }) {
  const { nodes, edges } = useMemo(() => buildGraph(timeline), [timeline]);

  return (
    <div className="h-full w-full bg-bg">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        proOptions={{ hideAttribution: true }}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        minZoom={0.2}
        maxZoom={1.5}
        nodesDraggable={false}
        nodesConnectable={false}
      >
        <Background
          id="minor"
          variant={BackgroundVariant.Dots}
          gap={25}
          size={1}
          color="#e5e7eb"
        />
        <Background
          id="major"
          variant={BackgroundVariant.Cross}
          gap={100}
          size={6}
          color="#cbd5e1"
        />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
