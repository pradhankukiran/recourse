export type EventCategory =
  | "obligation"
  | "deadline"
  | "notice"
  | "breach"
  | "right"
  | "termination"
  | "performance"
  | "other";

export interface TimelineEvent {
  id: string;
  date: string; // ISO 8601
  title: string;
  description: string;
  legalEffect?: string;
  sourcePage?: number;
  sourceText?: string;
  category: EventCategory;
}

export type RiskLevel = "low" | "medium" | "high";

export interface RiskFlag {
  level: RiskLevel;
  description: string;
  basis: string;
}

export type BranchKind = "main" | "what-if";

export interface TimelineBranch {
  id: string;
  parentId: string | null;
  kind: BranchKind;
  hypothetical: string | null;
  events: TimelineEvent[];
  risks: RiskFlag[];
  summary: string;
  createdAt: string;
}

export interface DocumentTimeline {
  id: string;
  documentName: string;
  uploadedAt: string;
  rootBranchId: string;
  branches: TimelineBranch[];
}

export interface WhatIfRequest {
  branchId: string;
  hypothetical: string;
}
