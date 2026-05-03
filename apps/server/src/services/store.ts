import { randomUUID } from "node:crypto";
import type { DocumentTimeline, TimelineBranch } from "@recourse/shared";

const timelines = new Map<string, DocumentTimeline>();

export function saveTimeline(timeline: DocumentTimeline): DocumentTimeline {
  timelines.set(timeline.id, timeline);
  return timeline;
}

export function getTimeline(id: string): DocumentTimeline | undefined {
  return timelines.get(id);
}

export function addBranch(
  timelineId: string,
  branch: TimelineBranch,
): DocumentTimeline | undefined {
  const timeline = timelines.get(timelineId);
  if (!timeline) return undefined;
  timeline.branches.push(branch);
  return timeline;
}

export function newId(): string {
  return randomUUID();
}
