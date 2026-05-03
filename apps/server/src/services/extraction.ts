import { dirname } from "node:path";
import { randomUUID } from "node:crypto";
import type { RiskFlag, TimelineBranch, TimelineEvent } from "@recourse/shared";
import { AgentError, runAgent } from "./agent.js";

export interface ExtractedTimeline {
  events: TimelineEvent[];
  risks: RiskFlag[];
  summary: string;
}

interface ClaudeExtractionPayload {
  events: Omit<TimelineEvent, "id">[];
  risks: RiskFlag[];
  summary: string;
}

const EXTRACTION_SCHEMA = {
  type: "object",
  required: ["events", "risks", "summary"],
  additionalProperties: false,
  properties: {
    events: {
      type: "array",
      items: {
        type: "object",
        required: ["date", "title", "description", "category"],
        additionalProperties: false,
        properties: {
          date: {
            type: "string",
            description: "ISO 8601 calendar date (YYYY-MM-DD).",
          },
          title: { type: "string" },
          description: { type: "string" },
          legalEffect: { type: "string" },
          sourcePage: { type: "number" },
          sourceText: { type: "string" },
          category: {
            type: "string",
            enum: [
              "obligation",
              "deadline",
              "notice",
              "breach",
              "right",
              "termination",
              "performance",
              "other",
            ],
          },
        },
      },
    },
    risks: {
      type: "array",
      items: {
        type: "object",
        required: ["level", "description", "basis"],
        additionalProperties: false,
        properties: {
          level: { type: "string", enum: ["low", "medium", "high"] },
          description: { type: "string" },
          basis: { type: "string" },
        },
      },
    },
    summary: { type: "string" },
  },
} as const;

const EXTRACTION_SYSTEM_PROMPT = `You are a legal document analyst. Your job is to read a legal document from a filesystem path and extract a structured timeline of every legally meaningful event.

For each event, return:
- date in ISO 8601 (YYYY-MM-DD).
- a short factual title and a 1-2 sentence description.
- legalEffect: how the event changes rights, obligations, or position. Optional.
- sourcePage and sourceText (a short verbatim quote) grounding the event in the document. Both optional but encouraged.
- category from the allowed enum.

Also produce:
- risks: a list of legal risks visible in the document, each with level (low | medium | high), description, and basis (where in the document it shows up).
- summary: 2-3 sentence current legal posture of the parties.

Strict rules:
- Only extract events grounded in the document text. Never invent dates, parties, obligations, or quotes.
- If a date can be computed from a clear anchor in the document (e.g. "30 days after delivery on March 1" -> March 31), include it. Otherwise omit the event.
- Use only the Read tool to read the document. Do not edit or write any files.`;

export async function extractTimeline(
  filepath: string,
): Promise<ExtractedTimeline> {
  const result = await runAgent(
    `Read the legal document at ${filepath} and extract the timeline.`,
    {
      systemPrompt: EXTRACTION_SYSTEM_PROMPT,
      tools: ["Read"],
      allowedTools: ["Read"],
      additionalDirectories: [dirname(filepath)],
      outputFormat: {
        type: "json_schema",
        schema: EXTRACTION_SCHEMA as unknown as Record<string, unknown>,
      },
    },
  );

  if (!result.structured || typeof result.structured !== "object") {
    throw new AgentError(
      "Timeline extraction returned no structured output",
      result,
    );
  }

  const data = result.structured as ClaudeExtractionPayload;

  return {
    events: data.events.map((event) => ({ ...event, id: randomUUID() })),
    risks: data.risks,
    summary: data.summary,
  };
}

const WHATIF_SYSTEM_PROMPT = `You are a legal strategy assistant. The user already has an extracted timeline of events from a legal document, and they want to explore a hypothetical "what if" change to one fact.

Produce an alternate timeline branch showing how rights, risks, and outcomes would shift if the hypothetical were true. The output schema is identical to the original timeline (events, risks, summary).

Strict rules:
- Keep events that would not change. Only modify or add events that follow from the hypothetical.
- Recalculate risks based on the alternate facts.
- Produce a 2-3 sentence summary of the alternate legal posture, contrasted briefly with the original.
- Never invent dates, parties, or quotes that don't follow from the document or the hypothetical.
- For events that came directly from the original document and are unchanged, preserve their sourceText and sourcePage.`;

export async function buildWhatIfBranch(
  baseBranch: TimelineBranch,
  hypothetical: string,
): Promise<ExtractedTimeline> {
  const prompt = [
    `Hypothetical: ${hypothetical}`,
    "",
    "Original timeline:",
    JSON.stringify(
      {
        events: baseBranch.events,
        risks: baseBranch.risks,
        summary: baseBranch.summary,
      },
      null,
      2,
    ),
  ].join("\n");

  const result = await runAgent(prompt, {
    systemPrompt: WHATIF_SYSTEM_PROMPT,
    tools: [],
    outputFormat: {
      type: "json_schema",
      schema: EXTRACTION_SCHEMA as unknown as Record<string, unknown>,
    },
  });

  if (!result.structured || typeof result.structured !== "object") {
    throw new AgentError(
      "What-if branch returned no structured output",
      result,
    );
  }

  const data = result.structured as ClaudeExtractionPayload;

  return {
    events: data.events.map((event) => ({ ...event, id: randomUUID() })),
    risks: data.risks,
    summary: data.summary,
  };
}
