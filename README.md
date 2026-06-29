# Proposer — AI Proposal Generator

Proposer is a multi-agent application that turns a short project brief into a
polished, client-ready proposal. Give it a client, a project type, and an
optional budget/deadline, and it drafts the **scope**, a phased **timeline**,
and an itemized **pricing** table — then assembles them into a single document
you can edit on the page and export as a clean PDF.

It is built on **Google's Agent Development Kit (ADK)**: a deterministic
pipeline of specialist agents, streamed to the browser token-by-token over
Server-Sent Events (SSE), and fronted by a Next.js studio.

> The repository also contains two smaller learning agents
> (`build-mcp-agent-google-adk`, and the blogger agent in
> `build-ai-agent-google-adk/blogger`). This README focuses on the proposal
> generator.

---

## Features

- **Multi-agent pipeline** — scope → (timeline ‖ pricing) → assemble, with the
  two independent stages running in parallel for speed.
- **Grounded estimates** — optional [Tavily](https://tavily.com) web search (via
  a hosted MCP server) lets the scope and pricing agents check real market
  rates; the app still works without it.
- **Guardrails** — input validation, a hybrid (rule-based + LLM) prompt-injection
  gate, and output validation, all enforced server-side before and after
  generation.
- **Live streaming UI** — watch each stage as it runs and see the proposal take
  shape in real time.
- **Edit & export** — a rich-text editor (Tiptap) for last-minute tweaks and
  one-click PDF export.

---

## Technology

**Backend** (`build-ai-agent-google-adk/`)
- Python + [Google ADK](https://google.github.io/adk-docs/) (`google-adk`)
- Gemini models via Google AI Studio (`gemini-flash-latest` by default)
- [FastAPI](https://fastapi.tiangolo.com/) + Uvicorn, streaming over SSE
- [Tavily](https://tavily.com) hosted **MCP** server for optional web research

**Frontend** (`proposal-frontend/`)
- [Next.js 16](https://nextjs.org/) (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- [Tiptap](https://tiptap.dev/) editor + `html2pdf.js` for PDF export

---

## Architecture

```
                         proposal-frontend (Next.js)
       Landing  ──▶  Studio: ProposalForm ──▶ useProposalStream
                                                     │  POST /api/proposal
                                                     ▼  (SSE stream)
 ┌─────────────────────────── FastAPI (main.py) ───────────────────────────┐
 │  guardrails: check_input → gate_brief (injection)                        │
 │                                                                          │
 │  root_agent  =  SequentialAgent                                          │
 │      ├─ 1. ScopeWriter            (Agent, + optional Tavily search)      │
 │      ├─ 2. TimelineAndPricing     (ParallelAgent)                        │
 │      │        ├─ TimelinePlanner  (Agent)                                │
 │      │        └─ PricingEstimator (Agent, + optional Tavily search)      │
 │      └─ 3. ProposalAssembler      (Agent → final Markdown)               │
 │                                                                          │
 │  guardrails: validate_output → emit "done" with proposal Markdown        │
 └──────────────────────────────────────────────────────────────────────────┘
```

**Pipeline.** The root is a `SequentialAgent` that runs three stages. Stage 1
(`ScopeWriter`) produces the scope. Stage 2 is a `ParallelAgent` that runs
`TimelinePlanner` and `PricingEstimator` concurrently — they each depend only on
the scope, not on each other. Stage 3 (`ProposalAssembler`) stitches the three
sections into one Markdown document. Each agent writes its result into shared
session state (`scope`, `timeline`, `pricing`, `proposal`) for the next stage to
read.

**Streaming.** `POST /api/proposal` returns a `text/event-stream`. The server
emits `status` frames as each agent starts, `token` frames as text is generated,
and a final `done` frame with the assembled proposal. The frontend hook
`useProposalStream` parses these frames and renders progress live.

**Guardrails** (`proposal/guardrails.py`) run in three layers:
1. **Input validation** — per-field length limits and required fields.
2. **Injection gate** — a fast regex pass (hard-block / soft-flag), with a small
   Gemini classifier consulted only for ambiguous "suspicious" briefs (it fails
   *open* so a classifier outage never blocks real users).
3. **Output validation** — confirms the result is a real proposal (expected
   sections present, not a refusal, no prompt leakage) before it reaches the UI.

**Key files**
| Path | Purpose |
| --- | --- |
| `build-ai-agent-google-adk/proposal/agent.py` | The multi-agent pipeline definition |
| `build-ai-agent-google-adk/proposal/mcp.py` | Optional Tavily web-search MCP toolset |
| `build-ai-agent-google-adk/proposal/guardrails.py` | Input/injection/output guardrails |
| `build-ai-agent-google-adk/main.py` | FastAPI app + SSE streaming endpoint |
| `proposal-frontend/lib/useProposalStream.ts` | SSE client hook |
| `proposal-frontend/app/studio/page.tsx` | The drafting studio UI |

---

## Setup

### Prerequisites
- Python 3.10+
- Node.js 18+ (for the frontend)
- A Google AI Studio API key — https://aistudio.google.com/apikey
- *(Optional)* A Tavily API key for grounded research — https://tavily.com

### 1. Backend

```bash
cd build-ai-agent-google-adk

# Create a virtual environment and install dependencies
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# then edit .env and set GOOGLE_API_KEY (and optionally TAVILY_API_KEY)
```

`.env` keys:

| Variable | Required | Description |
| --- | --- | --- |
| `GOOGLE_API_KEY` | ✅ | Google AI Studio key used by the agents |
| `MODEL` | — | Gemini model (default `gemini-flash-latest`) |
| `TAVILY_API_KEY` | — | Enables web research; leave blank to run without it |
| `GUARDRAIL_MODEL` | — | Model for the injection classifier (defaults to `MODEL`) |

Run the API server:

```bash
uvicorn main:app --reload --port 8000
```

- Health check: `GET http://127.0.0.1:8000/api/health`
- Proposal stream: `POST http://127.0.0.1:8000/api/proposal`

### 2. Frontend

In a second terminal:

```bash
cd proposal-frontend
npm install

# Point the frontend at the backend (defaults to http://127.0.0.1:8000).
# Set NEXT_PUBLIC_API_BASE in .env.local if your backend runs elsewhere.

npm run dev
```

Open http://localhost:3000, click **Draft a proposal**, fill in the brief, and
watch the proposal generate. Edit it in place, then export to PDF.

---

## License

See [LICENSE](LICENSE).
