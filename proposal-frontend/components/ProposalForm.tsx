"use client";

import { useRef, useState } from "react";
import type { ProposalInput } from "@/lib/useProposalStream";

interface Props {
  onGenerate: (input: ProposalInput) => void;
  disabled?: boolean;
}

// Four briefs across different businesses — the example button cycles through them.
const EXAMPLES: ProposalInput[] = [
  {
    client: "RideNow Inc.",
    project_type:
      "Full-stack ride-hailing mobile app (iOS & Android) with rider & driver apps",
    budget: "$120,000",
    deadline: "6 months",
    details:
      "React Native apps, Node.js backend, live GPS tracking, Stripe payments, driver matching, and an admin dashboard.",
  },
  {
    client: "Saffron Table",
    project_type: "Restaurant website with online ordering & table reservations",
    budget: "$6,000",
    deadline: "5 weeks",
    details:
      "Menu management, online ordering with payments, reservation system, and a simple CMS for the owner.",
  },
  {
    client: "Bloom & Co.",
    project_type: "Shopify store for a skincare brand (80 products)",
    budget: "$9,000",
    deadline: "7 weeks",
    details:
      "Custom theme, product import, subscriptions, email automation, and analytics setup.",
  },
  {
    client: "Perera Builders",
    project_type: "2-story 3-bedroom house, approx 2,200 sq ft",
    budget: "LKR 18,000,000",
    deadline: "10 months",
    details:
      "Architectural design, structural work, plumbing, electrical, and basic finishing. Client provides the land.",
  },
];

// Faint input placeholders use the first example.
const PLACEHOLDER = EXAMPLES[0];

const inputClass =
  "w-full rounded-md border border-rail-line bg-rail-soft/40 px-3 py-2 text-sm text-white placeholder:text-muted-soft/60 transition-colors focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";

function Field({
  label,
  optional,
  children,
}: {
  label: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="flex items-center gap-2">
        <span className="text-xs font-medium text-white/80">{label}</span>
        {optional && (
          <span className="text-[10px] uppercase tracking-wide text-muted-soft/60">
            optional
          </span>
        )}
      </span>
      {children}
    </label>
  );
}

export function ProposalForm({ onGenerate, disabled }: Props) {
  const [form, setForm] = useState<ProposalInput>({
    client: "",
    project_type: "",
    budget: "",
    deadline: "",
    details: "",
  });
  const nextExample = useRef(0);

  const fillExample = () => {
    setForm({ ...EXAMPLES[nextExample.current % EXAMPLES.length] });
    nextExample.current += 1;
  };

  const set =
    (k: keyof ProposalInput) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.client.trim() || !form.project_type.trim()) return;
    onGenerate(form);
  };

  const ready = form.client.trim() && form.project_type.trim();

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Client">
        <input className={inputClass} value={form.client} onChange={set("client")} placeholder={PLACEHOLDER.client} maxLength={120} required />
      </Field>
      <Field label="Project">
        <input className={inputClass} value={form.project_type} onChange={set("project_type")} placeholder={PLACEHOLDER.project_type} maxLength={400} required />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Budget" optional>
          <input className={inputClass} value={form.budget} onChange={set("budget")} placeholder={PLACEHOLDER.budget} maxLength={60} />
        </Field>
        <Field label="Deadline" optional>
          <input className={inputClass} value={form.deadline} onChange={set("deadline")} placeholder={PLACEHOLDER.deadline} maxLength={60} />
        </Field>
      </div>
      <Field label="Details" optional>
        <textarea className={`${inputClass} min-h-[72px] resize-y`} value={form.details} onChange={set("details")} placeholder="Anything else worth knowing" maxLength={1500} />
      </Field>

      <div className="space-y-3 pt-1">
        <button
          type="submit"
          disabled={disabled || !ready}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-accent text-sm font-semibold text-rail transition-colors hover:bg-accent-ink focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-rail disabled:cursor-not-allowed disabled:opacity-50"
        >
          {disabled ? (
            <>
              <Spinner /> Drafting…
            </>
          ) : (
            <>
              Draft proposal
              <span aria-hidden>→</span>
            </>
          )}
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={fillExample}
          className="w-full text-center text-xs text-muted-soft underline-offset-4 transition-colors hover:text-white hover:underline disabled:opacity-50"
        >
          Try another example
        </button>
      </div>
    </form>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
