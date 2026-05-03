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
import { DateAxisTickNode, type DateAxisTickData } from "./DateAxisTickNode";
import { DocumentNode, type DocumentNodeData } from "./DocumentNode";
import { EventNode, type EventNodeData } from "./EventNode";
import { LaneLabelNode, type LaneLabelData } from "./LaneLabelNode";
import { NoEventsNode, type NoEventsData } from "./NoEventsNode";
import { TodayMarkerNode, type TodayMarkerData } from "./TodayMarkerNode";

const nodeTypes = {
  event: EventNode,
  laneLabel: LaneLabelNode,
  todayMarker: TodayMarkerNode,
  document: DocumentNode,
  dateTick: DateAxisTickNode,
  noEvents: NoEventsNode,
};

const LANE_HEIGHT = 280;
const MIN_STRIDE = 320;
const COMPRESS_THRESHOLD_DAYS = 60;
const PROPORTIONAL_DAY_PX = 6;
const MAX_COMPRESSED_DAYS = 365;
const COMPRESSED_DAY_PX = 0.4;
const LANE_LABEL_WIDTH = 200;
const DOC_NODE_OFFSET = 460;
const DAY_MS = 1000 * 60 * 60 * 24;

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

interface TimeMap {
  timeToX: (ms: number) => number;
  totalWidth: number;
  earliestEvent: number;
}

function buildTimeMap(timeline: DocumentTimeline): TimeMap {
  const today = startOfTodayMs();
  const allEvents = timeline.branches.flatMap((b) => b.events);
  const eventDates = allEvents.map((e) => dateMs(e.date));
  const earliestEvent = eventDates.length
    ? Math.min(...eventDates)
    : today;

  const anchors = Array.from(new Set([today, ...eventDates])).sort(
    (a, b) => a - b,
  );
  const xByAnchor = new Map<number, number>();
  let canvasX = 0;
  xByAnchor.set(anchors[0], 0);

  for (let i = 1; i < anchors.length; i++) {
    const days = (anchors[i] - anchors[i - 1]) / DAY_MS;
    let stride: number;
    if (days <= COMPRESS_THRESHOLD_DAYS) {
      stride = days * PROPORTIONAL_DAY_PX;
    } else {
      stride =
        COMPRESS_THRESHOLD_DAYS * PROPORTIONAL_DAY_PX +
        Math.min(days - COMPRESS_THRESHOLD_DAYS, MAX_COMPRESSED_DAYS) *
          COMPRESSED_DAY_PX;
    }
    stride = Math.max(stride, MIN_STRIDE);
    canvasX += stride;
    xByAnchor.set(anchors[i], canvasX);
  }

  function timeToX(ms: number): number {
    const exact = xByAnchor.get(ms);
    if (exact !== undefined) return exact;
    if (ms <= anchors[0]) {
      const days = (anchors[0] - ms) / DAY_MS;
      return -days * PROPORTIONAL_DAY_PX;
    }
    if (ms >= anchors[anchors.length - 1]) {
      const days = (ms - anchors[anchors.length - 1]) / DAY_MS;
      return canvasX + days * PROPORTIONAL_DAY_PX;
    }
    for (let i = 0; i < anchors.length - 1; i++) {
      if (ms >= anchors[i] && ms <= anchors[i + 1]) {
        const t0 = anchors[i];
        const t1 = anchors[i + 1];
        const x0 = xByAnchor.get(t0) ?? 0;
        const x1 = xByAnchor.get(t1) ?? 0;
        const ratio = t1 === t0 ? 0 : (ms - t0) / (t1 - t0);
        return x0 + ratio * (x1 - x0);
      }
    }
    return canvasX;
  }

  return { timeToX, totalWidth: canvasX, earliestEvent };
}

function buildGraph(timeline: DocumentTimeline): {
  nodes: Node[];
  edges: Edge[];
} {
  const allEvents = timeline.branches.flatMap((b) => b.events);
  const hasEvents = allEvents.length > 0;

  const { timeToX, earliestEvent } = buildTimeMap(timeline);
  const today = startOfTodayMs();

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
      const x = timeToX(dateMs(event.date));
      const id = `${branch.id}::${event.id}`;
      const dayOffset = Math.round(
        (dateMs(event.date) - earliestEvent) / DAY_MS,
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

  const todayX = timeToX(today) + 110;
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

  if (!hasEvents) {
    nodes.push({
      id: "no-events",
      type: "noEvents",
      position: { x: 60, y: ordered.length * LANE_HEIGHT / 2 - 60 },
      data: {
        message: "Claude couldn't extract any dated events from this document.",
        detail:
          "Likely a template, blank form, or document where every date is a placeholder. The sidebar still shows the legal posture and risks Claude identified. Try uploading a contract with concrete dates and parties to see the multiverse fork.",
      } satisfies NoEventsData,
      selectable: false,
      draggable: false,
    });
    return { nodes, edges };
  }

  const earliestEventDate = new Date(earliestEvent);
  const latestEvent = Math.max(...allEvents.map((e) => dateMs(e.date)));
  const tickY = ordered.length * LANE_HEIGHT + 20;
  let tickCursor = new Date(
    earliestEventDate.getFullYear(),
    Math.floor(earliestEventDate.getMonth() / 3) * 3,
    1,
  );
  while (tickCursor.getTime() <= latestEvent) {
    const isYearStart = tickCursor.getMonth() === 0;
    const quarter = Math.floor(tickCursor.getMonth() / 3) + 1;
    const label = isYearStart
      ? String(tickCursor.getFullYear())
      : `Q${quarter}`;
    const sublabel = isYearStart ? "YEAR" : `${tickCursor.getFullYear()}`;
    nodes.push({
      id: `tick::${tickCursor.toISOString()}`,
      type: "dateTick",
      position: { x: timeToX(tickCursor.getTime()), y: tickY },
      data: { label, sublabel, isMajor: isYearStart } satisfies DateAxisTickData,
      selectable: false,
      draggable: false,
    });
    tickCursor = new Date(
      tickCursor.getFullYear(),
      tickCursor.getMonth() + 3,
      1,
    );
  }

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
          size={1.5}
          color="#cbd5e1"
        />
        <Background
          id="major"
          variant={BackgroundVariant.Cross}
          gap={120}
          size={10}
          color="#64748b"
        />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
