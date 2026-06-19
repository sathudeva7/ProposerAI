"use client";

import { useCallback, useRef, useState } from "react";
import { API_BASE } from "./api";
import { sanitizeMarkdown } from "./sanitizeMarkdown";

export interface ProposalInput {
  client: string;
  project_type: string;
  budget?: string;
  deadline?: string;
  details?: string;
}

export type Phase = "idle" | "streaming" | "done" | "error";

/** Human-friendly labels for the backend step names (agent authors). */
const STEP_LABELS: Record<string, string> = {
  ScopeWriter: "Scope",
  TimelinePlanner: "Timeline",
  PricingEstimator: "Pricing",
  ProposalAssembler: "Assembling",
};

export interface StepStatus {
  key: string;
  label: string;
}

/**
 * Drives a single POST /api/proposal request and parses its Server-Sent Events.
 * EventSource can't be used here because the endpoint is POST with a JSON body,
 * so we read the response body stream manually.
 */
export function useProposalStream() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [steps, setSteps] = useState<StepStatus[]>([]);
  const [previewText, setPreviewText] = useState("");
  const [finalMarkdown, setFinalMarkdown] = useState("");
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    setSteps([]);
    setPreviewText("");
    setFinalMarkdown("");
    setError(null);
  }, []);

  const handleFrame = useCallback((event: string, data: string) => {
    let payload: Record<string, unknown> = {};
    try {
      payload = JSON.parse(data);
    } catch {
      return;
    }

    if (event === "status") {
      const step = payload.step as string | undefined;
      // Only surface the four real pipeline steps (ignore container-agent authors).
      if (step && STEP_LABELS[step]) {
        setSteps((prev) =>
          prev.some((s) => s.key === step)
            ? prev
            : [...prev, { key: step, label: STEP_LABELS[step] }]
        );
      }
    } else if (event === "token") {
      const text = payload.text as string | undefined;
      // Sanitize the accumulated text so tags split across chunks are still caught.
      if (text) setPreviewText((prev) => sanitizeMarkdown(prev + text));
    } else if (event === "done") {
      setFinalMarkdown(sanitizeMarkdown((payload.proposal as string) ?? ""));
      setPhase("done");
    } else if (event === "error") {
      setError((payload.message as string) ?? "Unknown error");
      setPhase("error");
    }
  }, []);

  const generate = useCallback(
    async (input: ProposalInput) => {
      reset();
      setPhase("streaming");

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch(`${API_BASE}/api/proposal`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "text/event-stream",
          },
          body: JSON.stringify(input),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error(`Request failed: ${res.status} ${res.statusText}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        // SSE frames are separated by a blank line ("\n\n").
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let sep: number;
          while ((sep = buffer.indexOf("\n\n")) !== -1) {
            const rawFrame = buffer.slice(0, sep);
            buffer = buffer.slice(sep + 2);

            let eventName = "message";
            const dataLines: string[] = [];
            for (const line of rawFrame.split("\n")) {
              if (line.startsWith("event:")) eventName = line.slice(6).trim();
              else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
            }
            if (dataLines.length) handleFrame(eventName, dataLines.join("\n"));
          }
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError((err as Error).message);
          setPhase("error");
        }
      }
    },
    [handleFrame, reset]
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setPhase("idle");
  }, []);

  return { phase, steps, previewText, finalMarkdown, error, generate, cancel };
}
