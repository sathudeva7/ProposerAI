import Link from "next/link";

export default function Landing() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-workspace">
      {/* ── Nav ──────────────────────────────────────────────────────────── */}
      <header className="bg-rail">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-accent text-[13px] font-bold text-rail">
              P
            </span>
            <span className="font-serif text-[1.6rem] leading-none text-white">
              Proposer
            </span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#how" className="hidden text-sm text-muted-soft transition-colors hover:text-white sm:inline">
              How it works
            </a>
            <Link
              href="/studio"
              className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-rail transition-colors hover:bg-accent-ink"
            >
              Draft a proposal
            </Link>
          </div>
        </nav>
      </header>

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="bg-rail">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-24 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:pb-32 lg:pt-16">
          <div>
            <p className="eyebrow animate-fade text-accent">For freelancers who&apos;d rather be building</p>
            <h1 className="mt-5 font-serif text-[2.9rem] leading-[1.05] text-white sm:text-[3.6rem]">
              The proposal{" "}
              <span className="italic text-accent">writes itself.</span>
            </h1>
            <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-muted-soft">
              Tell Proposer about the job. It drafts the scope, timeline, and an
              itemized price — you edit anything, then send a clean PDF.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3 text-sm font-semibold text-rail transition-colors hover:bg-accent-ink"
              >
                Draft a proposal <span aria-hidden>→</span>
              </Link>
              <a
                href="#how"
                className="inline-flex items-center rounded-md border border-rail-line px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-rail-soft/40"
              >
                See how it works
              </a>
            </div>
            <p className="eyebrow mt-8 text-muted-soft/70">Brief in · polished pdf out · about a minute</p>
          </div>

          {/* Hero artifact: a proposal drafting itself on paper */}
          <HeroSheet />
        </div>
      </section>

      {/* ── How it works (a real sequence) ──────────────────────────────── */}
      <section id="how" className="mx-auto max-w-6xl px-6 py-20 lg:py-28">
        <p className="eyebrow text-accent-ink">How it works</p>
        <h2 className="mt-3 max-w-xl font-serif text-3xl text-ink sm:text-4xl">
          Three steps between you and a sent proposal.
        </h2>
        <ol className="mt-12 grid gap-10 sm:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n}>
              <div className="font-mono text-sm text-accent-ink">{s.n}</div>
              <div className="mt-3 h-px w-full bg-line" />
              <h3 className="mt-4 font-serif text-xl text-ink">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── What's in every draft ───────────────────────────────────────── */}
      <section className="border-y border-line bg-paper">
        <div className="mx-auto max-w-6xl px-6 py-20 lg:py-28">
          <p className="eyebrow text-accent-ink">In every draft</p>
          <h2 className="mt-3 max-w-xl font-serif text-3xl text-ink sm:text-4xl">
            The three things a client actually reads.
          </h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {PARTS.map((p) => (
              <div key={p.label}>
                <p className="eyebrow text-muted-soft">{p.label}</p>
                <h3 className="mt-2 font-serif text-xl text-ink">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
              </div>
            ))}
          </div>

          {/* Capability strip */}
          <div className="mt-14 flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-8">
            {CAPS.map((c) => (
              <span key={c} className="flex items-center gap-2 text-sm text-muted">
                <span className="text-accent-ink">✦</span> {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ───────────────────────────────────────────────────── */}
      <section className="bg-rail">
        <div className="mx-auto max-w-6xl px-6 py-24 text-center lg:py-28">
          <h2 className="mx-auto max-w-2xl font-serif text-3xl leading-tight text-white sm:text-[2.7rem]">
            Your next proposal is a minute away.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-muted-soft">
            Skip the blank page. Start with a draft and make it yours.
          </p>
          <Link
            href="/studio"
            className="mt-8 inline-flex items-center gap-2 rounded-md bg-accent px-7 py-3.5 text-sm font-semibold text-rail transition-colors hover:bg-accent-ink"
          >
            Draft a proposal <span aria-hidden>→</span>
          </Link>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer className="bg-rail">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-rail-line px-6 py-7 text-sm text-muted-soft/70 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-accent text-[10px] font-bold text-rail">
              P
            </span>
            <span className="font-serif text-base text-white">Proposer</span>
          </div>
          <p>Drafts are estimates you can edit before sending.</p>
        </div>
      </footer>
    </div>
  );
}

const STEPS = [
  {
    n: "01",
    title: "Write the brief",
    body: "Client, project, budget, deadline. A few lines is all Proposer needs to start.",
  },
  {
    n: "02",
    title: "Get a draft",
    body: "Scope, a phased timeline, and an itemized price table — assembled in about a minute.",
  },
  {
    n: "03",
    title: "Edit and export",
    body: "Tweak any line right on the page, then download a clean, client-ready PDF.",
  },
];

const PARTS = [
  {
    label: "Scope",
    title: "What's in, what's out",
    body: "Clear deliverables and explicit exclusions, so nothing important is left to assumption.",
  },
  {
    label: "Timeline",
    title: "Phases that fit the deadline",
    body: "Milestones broken into phases that map to the time you actually have.",
  },
  {
    label: "Pricing",
    title: "An itemized table, grounded",
    body: "Line items with a clear total — ranges checked against real market rates, not guessed.",
  },
];

const CAPS = [
  "Editable on the page",
  "One-click PDF",
  "Researched estimates",
  "Any currency",
];

/** The hero artifact: a miniature proposal that "drafts itself" on load. */
function HeroSheet() {
  return (
    <div className="animate-float lg:justify-self-end">
      <div className="sheet animate-rise w-full max-w-md -rotate-1 px-8 py-7">
        <div className="animate-rise" style={{ animationDelay: "0.15s" }}>
          <p className="font-serif text-2xl text-ink">Project Proposal</p>
          <p className="mt-0.5 text-sm text-muted">RideNow Inc. — ride-hailing app</p>
          <div className="mt-3 h-[2px] w-full origin-left animate-draw bg-accent" />
        </div>

        <div className="animate-rise mt-5" style={{ animationDelay: "0.4s" }}>
          <p className="eyebrow text-muted-soft">Scope</p>
          <div className="mt-2 space-y-1.5">
            <Bar w="92%" />
            <Bar w="78%" />
            <Bar w="85%" />
          </div>
        </div>

        <div className="animate-rise mt-5" style={{ animationDelay: "0.65s" }}>
          <p className="eyebrow text-muted-soft">Pricing</p>
          <table className="mt-2 w-full text-[11px]">
            <tbody className="text-muted">
              <tr className="border-b border-line">
                <td className="py-1.5">Design &amp; UX</td>
                <td className="py-1.5 text-right">$18k – 24k</td>
              </tr>
              <tr className="border-b border-line">
                <td className="py-1.5">Apps &amp; backend</td>
                <td className="py-1.5 text-right">$62k – 78k</td>
              </tr>
              <tr className="font-semibold text-ink">
                <td className="py-1.5">Total</td>
                <td className="py-1.5 text-right">$96k – 120k</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Bar({ w }: { w: string }) {
  return <div className="h-2 rounded-full bg-line" style={{ width: w }} />;
}
