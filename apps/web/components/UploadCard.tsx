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
    <div className="border-2 border-edge bg-bg-surface p-10 text-center shadow-brutal">
      <div className="mx-auto mb-4 inline-flex border-2 border-edge bg-accent-main p-3 shadow-brutal-sm">
        <FileText className="h-6 w-6 animate-pulse text-bg-surface" strokeWidth={2.5} />
      </div>
      <p className="text-base font-bold text-ink">
        {EXTRACTION_PHASES[phaseIndex]}
      </p>
      <p className="mt-2 text-sm text-ink-muted">
        Working on <span className="font-semibold text-ink">{filename}</span>.
        Typically 30–60 seconds.{" "}
        <span className="font-mono tabular-nums text-ink">{elapsed}s</span> elapsed.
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
          "flex cursor-pointer flex-col items-center gap-4 border-2 border-edge bg-bg-surface p-12 text-center transition-all",
          isDragging
            ? "translate-x-1 translate-y-1 bg-accent-whatif/30 shadow-brutal-press"
            : "shadow-brutal hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal-hover",
        ].join(" ")}
      >
        <div className="inline-flex border-2 border-edge bg-accent-whatif p-3 shadow-brutal-sm">
          <Upload className="h-6 w-6 text-ink" strokeWidth={2.5} />
        </div>
        <div>
          <p className="text-base font-bold text-ink">
            Drop a legal document or click to browse
          </p>
          <p className="mt-1 text-sm text-ink-muted">PDF only · up to 20 MB</p>
        </div>
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={onChange}
        />
      </label>
      {status.kind === "error" && (
        <div className="mt-4 flex items-center gap-2 border-2 border-edge bg-risk-high px-3 py-2 text-sm font-semibold text-bg-surface shadow-brutal-sm">
          <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2.5} />
          <span>{status.message}</span>
        </div>
      )}
    </div>
  );
}
