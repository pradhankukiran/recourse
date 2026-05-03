import type {
  DocumentTimeline,
  TimelineBranch,
  WhatIfRequest,
} from "@recourse/shared";

// The Claude Agent SDK reuses local OAuth credentials from ~/.claude/, so
// this server runs against the developer's Claude Pro/Max subscription quota.
// import { query } from "@anthropic-ai/claude-agent-sdk";

export async function extractTimeline(
  _pdf: Buffer,
  _filename: string,
): Promise<DocumentTimeline> {
  throw new Error("extractTimeline not implemented");
}

export async function buildWhatIfBranch(
  _timeline: DocumentTimeline,
  _request: WhatIfRequest,
): Promise<TimelineBranch> {
  throw new Error("buildWhatIfBranch not implemented");
}
