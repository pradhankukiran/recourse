import { query, type Options, type SDKMessage } from "@anthropic-ai/claude-agent-sdk";

export class AgentError extends Error {
  details?: unknown;
  constructor(message: string, details?: unknown) {
    super(message);
    this.name = "AgentError";
    this.details = details;
  }
}

export interface AgentRunResult {
  text: string;
  structured: unknown;
  costUsd: number;
  durationMs: number;
  sessionId: string;
}

export async function runAgent(
  prompt: string,
  options: Options = {},
): Promise<AgentRunResult> {
  const stream = query({ prompt, options });

  let lastResult: AgentRunResult | null = null;

  for await (const message of stream as AsyncIterable<SDKMessage>) {
    if (message.type !== "result") continue;

    if (message.subtype === "success") {
      lastResult = {
        text: message.result,
        structured: message.structured_output,
        costUsd: message.total_cost_usd,
        durationMs: message.duration_ms,
        sessionId: message.session_id,
      };
      continue;
    }

    throw new AgentError(`Agent run failed: ${message.subtype}`, message);
  }

  if (!lastResult) {
    throw new AgentError("Agent finished without a result message");
  }

  return lastResult;
}
