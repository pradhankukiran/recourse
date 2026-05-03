"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { AlertCircle, FileText, Upload } from "lucide-react";
import { ApiError, uploadDocument } from "@/lib/api";

const EXTRACTION_PHASES = [
  "Reading the document…",
  "Identifying dates, events, and obligations…",
  "Mapping rights and risks…",
  "Building your timeline…",
];

function ExtractionPending({ filename }: { filename: string }) {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const phaseInterval = setInterval(() => {
      setPhaseIndex((i) => (i + 1) % EXTRACTION_PHASES.length);
    }, 5000);
    const tickInterval = setInterval(() => {
      setElapsed((s) => s + 1);
    }, 1000);
    return () => {
      clearInterval(phaseInterval);
      clearInterval(tickInterval);
    };
  }, []);

  return (
    <div className="rounded-xl border border-edge bg-bg-surface p-10 text-center">
      <FileText className="mx-auto mb-4 h-8 w-8 animate-pulse text-accent-main" />
      <p className="text-sm text-ink">{EXTRACTION_PHASES[phaseIndex]}</p>
      <p className="mt-2 text-xs text-ink-dim">
        Working on <span className="font-medium">{filename}</span>. Typically
        30–60 seconds. <span className="tabular-nums">{elapsed}s</span> elapsed.
      </p>
    </div>
  );
}

type Status =
  | { kind: "idle" }
  | { kind: "uploading"; filename: string }
  | { kind: "error"; message: string };

export function UploadCard() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [isDragging, setIsDragging] = useState(false);

  async function handleFile(file: File) {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setStatus({ kind: "error", message: "Only PDF files are supported." });
      return;
    }
    setStatus({ kind: "uploading", filename: file.name });
    try {
      const timeline = await uploadDocument(file);
      router.push(`/timelines/${timeline.id}`);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Upload failed.";
      setStatus({ kind: "error", message });
    }
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  }

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
  }

  if (status.kind === "uploading") {
    return <ExtractionPending filename={status.filename} />;
  }

  return (
    <div>
      <label
        onDragEnter={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={[
          "flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed p-12 text-center transition-colors",
          isDragging
            ? "border-accent-main bg-bg-surface"
            : "border-edge bg-bg-surface hover:border-edge-strong",
        ].join(" ")}
      >
        <Upload className="h-7 w-7 text-ink-muted" />
        <div>
          <p className="text-sm font-medium text-ink">
            Drop a legal document or click to browse
          </p>
          <p className="mt-1 text-xs text-ink-dim">PDF only · up to 20 MB</p>
        </div>
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={onChange}
        />
      </label>
      {status.kind === "error" && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-risk-high/30 bg-risk-high/10 p-3 text-sm text-risk-high">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{status.message}</span>
        </div>
      )}
    </div>
  );
}
