import type { DocumentTimeline, TimelineBranch } from "@recourse/shared";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:3001";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    cache: "no-store",
    ...init,
  });
  const text = await res.text();
  let data: unknown;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const message =
      data && typeof data === "object" && "error" in data
        ? String((data as { error: unknown }).error)
        : `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status);
  }
  return data as T;
}

export async function uploadDocument(file: File): Promise<DocumentTimeline> {
  const form = new FormData();
  form.append("document", file);
  return request<DocumentTimeline>("/api/documents", {
    method: "POST",
    body: form,
  });
}

export async function getTimeline(id: string): Promise<DocumentTimeline> {
  return request<DocumentTimeline>(`/api/timelines/${id}`);
}

export async function createWhatIfBranch(
  timelineId: string,
  hypothetical: string,
  parentBranchId?: string,
): Promise<TimelineBranch> {
  return request<TimelineBranch>(`/api/timelines/${timelineId}/branches`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ hypothetical, parentBranchId }),
  });
}

export function documentThumbnailUrl(timelineId: string): string {
  return `${BACKEND_URL}/api/documents/${timelineId}/thumbnail`;
}
