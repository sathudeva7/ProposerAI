"use client";

import { useEffect, useRef } from "react";
import type { Phase, StepStatus } from "@/lib/useProposalStream";

interface Props {
  phase: Phase;
  steps: StepStatus[];
  previewText: string;
  error: string | null;
}

const PIPELINE = ["Scope", "Timeline", "Pricing", "Assembling"];

export function GenerationPreview({ phase, steps, previewText, error }: Props) {
  const scrollRef = useRef<HTMLPreElement>(null);
  const reached = new Set(steps.map((s) => s.label));
  const activeIndex = PIPELINE.findIndex((l) => !reached.has(l));

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [previewText]);

  if (error) {
    return (
      <div className="sheet animate-rise grid min-h-[50vh] place-items-center px-8 py-16 text-center">
        <div className="max-w-sm">
          <p className="eyebrow text-accent-ink">Couldn&apos;t finish</p>
          <h2 className="mt-2 font-serif text-2xl text-ink">The draft stalled</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{error}</p>
          <p className="mt-4 text-sm text-muted">
            This is usually momentary — try drafting again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="sheet animate-rise overflow-hidden">
      {/* Pipeline header */}
      <div className="border-b border-line px-8 pb-5 pt-7">
        <p className="eyebrow text-accent-ink">Drafting your proposal</p>
        <ol className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
          {PIPELINE.map((label, i) => {
            const done = reached.has(label);
            const active = i === activeIndex;
            return (
              <li key={label} className="flex items-center gap-2 text-sm">
                <span
                  className={[
                    "grid h-5 w-5 place-items-center rounded-full text-[11px] font-semibold transition-colors",
                    done
                      ? "bg-ink text-white"
                      : active
                        ? "border-2 border-accent text-accent"
                        : "border border-line text-muted-soft",
                  ].join(" ")}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span
                  className={
                    done ? "text-ink" : active ? "font-medium text-ink" : "text-muted-soft"
                  }
                >
                  {label}
                </span>
                {active && (
                  <span className="ml-0.5 inline-flex gap-0.5">
                    <Dot /> <Dot delay="0.15s" /> <Dot delay="0.3s" />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Live draft */}
      <pre
        ref={scrollRef}
        className="thin-scroll max-h-[52vh] overflow-y-auto whitespace-pre-wrap px-8 py-6 font-mono text-xs leading-relaxed text-muted"
      >
        {previewText || "Reading the brief…"}
      </pre>
    </div>
  );
}

function Dot({ delay = "0s" }: { delay?: string }) {
  return (
    <span
      className="inline-block h-1 w-1 animate-bounce rounded-full bg-accent"
      style={{ animationDelay: delay, animationDuration: "1s" }}
    />
  );
}
