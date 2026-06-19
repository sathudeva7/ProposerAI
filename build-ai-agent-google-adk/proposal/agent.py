import os
import datetime

from dotenv import load_dotenv
from google.adk.agents import Agent, SequentialAgent, ParallelAgent
from google.genai import types

from .mcp import get_research_tools

# ── env/config ───────────────────────────────────────────────────────────────
load_dotenv()

MODEL = os.getenv("MODEL", "gemini-flash-latest")

# External web-search tools (Tavily MCP). Empty list if no TAVILY_API_KEY is set.
RESEARCH_TOOLS = get_research_tools()

# Block harmful content at generation time (guardrail).
_SAFETY = [
   types.SafetySetting(category=c, threshold=types.HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE)
   for c in (
       types.HarmCategory.HARM_CATEGORY_HARASSMENT,
       types.HarmCategory.HARM_CATEGORY_HATE_SPEECH,
       types.HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
       types.HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
   )
]

# Faster generation: skip the model's internal "thinking" and cap output length.
# Applied to every agent so each call returns sooner.
FAST_CONFIG = types.GenerateContentConfig(
   temperature=0.4,
   max_output_tokens=4096,
   thinking_config=types.ThinkingConfig(thinking_budget=0),
   safety_settings=_SAFETY,
)

# ── Stage 1: Scope ───────────────────────────────────────────────────────────
scope_writer = Agent(
   name="ScopeWriter",
   model=MODEL,
   description="Drafts the project scope: deliverables and out-of-scope items.",
   instruction="""
You are a freelance solutions consultant. Using the brief provided by the user,
write a clear project scope in Markdown:
- **Overview**: 2–3 sentences on what we're delivering and the goal.
- **Deliverables**: 4–7 bullets of concrete, specific deliverables.
- **Out of Scope**: 2–4 bullets of what is explicitly NOT included (to protect the freelancer).
- **Assumptions**: 2–3 bullets (e.g. client provides content/assets, single round of major revisions).

If a web-search tool (`tavily_search`) is available, you may call it ONCE to check
typical deliverables for this kind of project, then incorporate what's relevant.

Be specific to the client and project type. Return only the scope in Markdown.
""",
   tools=RESEARCH_TOOLS,
   generate_content_config=FAST_CONFIG,
   output_key="scope",
)

# ── Stage 2 (parallel): Timeline + Pricing — both depend only on the scope ───
timeline_planner = Agent(
   name="TimelinePlanner",
   model=MODEL,
   description="Builds a phased project timeline with milestones.",
   instruction="""
You are a delivery manager. Using the user's brief and the project scope in `scope`,
produce a realistic phased timeline in Markdown.

Guidelines:
- Break the work into 3–5 phases (e.g. Discovery, Design, Build, Review/Launch).
- For each phase give: a short goal, key milestones/deliverables, and a duration.
- If the brief states a deadline, fit the phases within it; otherwise estimate sensible
  durations and show a total elapsed time.
- Present as a Markdown table OR a phase-by-phase list. Note dependencies briefly.

Return only the timeline in Markdown.
""",
   generate_content_config=FAST_CONFIG,
   output_key="timeline",
)

pricing_estimator = Agent(
   name="PricingEstimator",
   model=MODEL,
   description="Produces an itemized pricing table with ranges.",
   instruction="""
You are a freelance pricing strategist. Using the user's brief and the project scope in
`scope`, produce an itemized pricing breakdown as a clear Markdown TABLE so the client can
easily understand what each cost covers.

Output a GitHub-flavored Markdown table with EXACTLY these columns:

| Item / Phase | What's Included | Estimated Cost |
| --- | --- | --- |
| Discovery & Planning | Requirements, initial drawings | $1,000 – $1,500 |
| ... | ... | ... |
| **Total** | | **$X – $Y** |

Rules:
- One row per phase or major deliverable (aim for 4–7 rows), drawn from the scope.
- The "What's Included" column must briefly explain what the client gets for that cost.
- The "Estimated Cost" column must show a low–high range for each row.
- The final row must be a bold **Total** with the summed low–high range.
- Currency: use USD ($) by default. If the brief mentions a different currency
  (e.g. €, £, LKR, INR), use that currency consistently in every row.
- If the brief includes a target budget, keep the total near it and note any trade-offs.
- After the table, add a one-line italic note that ranges are estimates, finalized on agreed scope.

If a web-search tool (`tavily_search`) is available, call it ONCE to ground your cost
ranges in current market rates for this project type, then set the numbers accordingly.

These numbers are editable starting points, not fixed quotes. Return ONLY the Markdown
table plus the one-line note — no extra prose before it.
""",
   tools=RESEARCH_TOOLS,
   generate_content_config=FAST_CONFIG,
   output_key="pricing",
)

# Timeline and Pricing have no dependency on each other, so run them concurrently.
specialists = ParallelAgent(
   name="TimelineAndPricing",
   description="Plans the timeline and prices the work at the same time.",
   sub_agents=[timeline_planner, pricing_estimator],
)

# ── Stage 3: Assemble ────────────────────────────────────────────────────────
proposal_assembler = Agent(
   name="ProposalAssembler",
   model=MODEL,
   description="Stitches scope, timeline, and pricing into one polished proposal.",
   instruction=f"""
Assemble a single, client-ready project proposal in Markdown from session state.

Use:
- the user's brief for the client name and project type.
- `scope` for the Scope section.
- `timeline` for the Timeline section.
- `pricing` for the Pricing section.

Structure the final document as:
# Project Proposal — {{client name}}
**Prepared for:** {{client name}}
**Project:** {{project type}}
**Date:** {datetime.datetime.now().strftime("%Y-%m-%d")}
**Prepared by:** [Your Name]

## 1. Scope
(insert `scope`)

## 2. Timeline
(insert `timeline`)

## 3. Pricing
Insert `pricing` exactly as a Markdown table (keep the | Item / Phase | What's Included |
Estimated Cost | columns and the bold Total row). Do not convert it into a list.

## 4. Next Steps
2–3 short bullets (e.g. confirm scope, sign agreement, schedule kickoff).

Keep the wording professional and concise. Do NOT wrap the whole document in a code fence.
Output only the final proposal in Markdown.
""",
   generate_content_config=FAST_CONFIG,
   output_key="proposal",
)

# ── Pipeline: Scope → (Timeline ‖ Pricing) → Assemble ────────────────────────
# A deterministic Sequential/Parallel pipeline replaces the old LLM "router" agent,
# removing several round-trips and running the two independent specialists at once.
root_agent = SequentialAgent(
   name="Proposal",
   description="Multi-agent proposal generator: scope, then timeline + pricing in parallel, then assemble.",
   sub_agents=[scope_writer, specialists, proposal_assembler],
)
