"use client";

import Link from "next/link";
import { ProposalForm } from "@/components/ProposalForm";
import { GenerationPreview } from "@/components/GenerationPreview";
import { ProposalEditor } from "@/components/ProposalEditor";
import { useProposalStream } from "@/lib/useProposalStream";

export default function Studio() {
  const { phase, steps, previewText, finalMarkdown, error, generate } =
    useProposalStream();

  const isStreaming = phase === "streaming";
  const showEditor = phase === "done" && finalMarkdown;

  return (
    <div className="w-full overflow-x-hidden lg:grid lg:h-screen lg:grid-cols-[clamp(340px,30vw,420px)_1fr] lg:overflow-hidden">
      {/* ── Workbench: the brief ─────────────────────────────────────────── */}
      <aside className="thin-scroll flex flex-col bg-rail text-white lg:h-screen lg:overflow-y-auto">
        <Link
          href="/"
          className="flex items-center gap-2.5 px-7 pt-7 pb-6 transition-opacity hover:opacity-80"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-accent text-[13px] font-bold text-rail">
            P
          </span>
          <span className="font-serif text-[1.6rem] leading-none text-white">
            Proposer
          </span>
        </Link>

        <div className="px-7 pb-8">
          <p className="eyebrow text-accent">Step 1 — The brief</p>
          <h1 className="mt-2 font-serif text-[1.7rem] leading-tight text-white">
            Tell me about the job.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-soft">
            A few details is all it takes. I&apos;ll draft the scope, timeline, and
            pricing — then you make it yours.
          </p>
        </div>

        <div className="px-7 pb-8">
          <ProposalForm onGenerate={generate} disabled={isStreaming} />
        </div>

        <div className="mt-auto px-7 pb-7 pt-4 text-xs text-muted-soft/70">
          Drafts are estimates you can edit before sending.
        </div>
      </aside>

      {/* ── Workspace: the paper ─────────────────────────────────────────── */}
      <main className="thin-scroll bg-workspace px-4 py-8 sm:px-8 lg:h-screen lg:overflow-y-auto lg:py-12">
        {showEditor ? (
          <ProposalEditor markdown={finalMarkdown} />
        ) : isStreaming || phase === "error" ? (
          <GenerationPreview
            phase={phase}
            steps={steps}
            previewText={previewText}
            error={error}
          />
        ) : (
          <EmptyCanvas />
        )}
      </main>
    </div>
  );
}

function EmptyCanvas() {
  return (
    <div className="sheet animate-rise grid min-h-[60vh] place-items-center px-8 py-16 text-center">
      <div className="max-w-sm">
        <div className="mx-auto mb-5 grid h-12 w-12 place-items-center rounded-full border border-line text-muted">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M7 3h7l5 5v13a0 0 0 0 1 0 0H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
            <path d="M14 3v5h5" />
            <path d="M9 13h6M9 17h4" strokeLinecap="round" />
          </svg>
        </div>
        <p className="eyebrow text-muted-soft">Your proposal</p>
        <h2 className="mt-2 font-serif text-2xl text-ink">A blank sheet, for now</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Fill in the brief on the left and press{" "}
          <span className="font-medium text-ink">Draft proposal</span>. It&apos;ll
          take shape right here.
        </p>
      </div>
    </div>
  );
}
