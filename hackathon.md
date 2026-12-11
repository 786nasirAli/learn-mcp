# Pakistan's First FDE Hackathon: Build and Sell MCP Apps (CCDV-F Bootcamp Part I)

> **Reference:** `panaversity/learn-mcp` (Fork: `https://github.com/786nasirAli/learn-mcp`)  
> **Companion Book:** [The AI Agent Factory, Second Edition](https://agentfactory.panaversity.org/) (Chapters 12–20)

---

## 1. Hackathon Key Facts & Deadline
- **Event:** Pakistan's First FDE Hackathon — Build and Sell MCP Apps
- **Deadline:** **Sunday, 13 December 2026, 11:59 PM (PKT)**
- **Eligibility & Entry:** Open to everyone in Pakistan, free to enter
- **Opportunity:** Chance to work with Zia Khan and his team on Business MCP Apps for the international market
- **Scope for Hackathon:** **Steps 1 to 21** are judged (Steps 22–24 are exam prep and optional for the hackathon)
- **Submission:** Submit once via the [Submission Form](https://forms.gle/u1m8F7UjDJxk3J9M6) from your own GitHub fork (never open PRs to `panaversity/learn-mcp`)
- **Ranking:** Graded forks appear in `RANKING.md`

---

## 2. Client & Product Context
- **Fictional Client:** **Stockroom** (sells AI-native back-office software to small distributors and retailers)
- **Your Role:** Forward Deployed Engineer (FDE)
- **Steps 1–20:** Build Stockroom's first product — a multi-tenant sales assistant used from Claude and ChatGPT (starts as one tool → account notes in KV → sales data in Neon Postgres → intent-driven generative UI dashboard with Stripe billing)
- **Step 21 (Capstone):** Build Stockroom's next product (an inventory and purchasing app) from a brief, or bring a client of your own
- **Required Entrepreneurial Reading:** [Sell the work, not the software](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/) (Step 21 `NOTES.md` requires writing which service you would sell first, to whom, and at what price per result)

---

## 3. Tech Stack (Agent Factory Stack)
| Area | Choice |
| --- | --- |
| Language | TypeScript (strict mode, TypeScript 7 for `noEmit` typecheck) |
| Schemas & Validation | Zod 4 |
| Hosting | Cloudflare Workers (deployed via `wrangler deploy`) |
| MCP Transport & Server | Streamable HTTP at `/mcp`, Cloudflare stateless `createMcpHandler` (`agents/mcp/server`) + MCP SDK v2 (`@modelcontextprotocol/server`, never v1 `@modelcontextprotocol/sdk` or deprecated `McpAgent`) |
| Auth | Better Auth (OAuth) + `organization` plugin + `@better-auth/sso` |
| Notes Store (Steps 2–4) | Cloudflare Workers KV |
| Auth Database | Cloudflare D1 |
| Business Database (Steps 5+) | Neon serverless Postgres + Hyperdrive + forced Row-Level Security (RLS) |
| Semantic Search (Steps 8+) | `pgvector` on Neon + `bge-m3` embeddings on Workers AI |
| UI (Steps 9, 19, 21) | MCP Apps (`@modelcontextprotocol/ext-apps`) with React widgets |
| State / Background / Jobs | Durable Objects (Step 11), Queues (Step 12), Workflows (Step 13), Tasks (Step 14), Events (Step 15) |
| Testing & Evals | Vitest (`@cloudflare/vitest-plugin`), Claude API MCP connector evals (Step 17) |
| Payments (Step 20) | Stripe (test mode) |
| Target Clients | claude.ai, Claude Desktop (primary), and ChatGPT (custom MCP server) |

---

## 4. Roadmap (Steps 00 to 24)
- **Step 00:** Readiness Check (7 self-checks, not graded)
- **Milestone 1 (Steps 1–4 — Foundation, ~18–22 hrs):**
  - `step-01-hello-world`: Minimal remote MCP server on Cloudflare (`greet`, `get_time`)
  - `step-02-tool-design`: Designing good tools (KV notes)
  - `step-03-resources-and-prompts`: Resources & prompts
  - `step-04-auth`: Better Auth + D1, companies (tenants) and roles
- **Milestone 2 (Steps 5–8 — Multi-tenant Data & Retrieval, ~28–36 hrs):**
  - `step-05-relational-databases`: Neon Postgres + 3NF sales schema
  - `step-06-neon-production`: Hyperdrive, pagination, transactions, forced RLS
  - `step-07-multi-tenancy`: Tenant context, shared & dedicated DBs, cross-tenant tests
  - `step-08-semantic-search-pgvector`: `pgvector` + `bge-m3` cited search / abstaining
- **Milestone 3 (Steps 9–10 — Screens & Know-how, ~10–12 hrs):**
  - `step-09-generative-ui-mcp-apps`: Fixed React widgets via MCP Apps
  - `step-10-skills-over-mcp`: Shared + per-company skills over MCP
- **Milestone 4 (Steps 11–15 — State & Long Work, ~18–24 hrs):**
  - `step-11-durable-objects`: Per-user state (draft orders, rate limits)
  - `step-12-queues`: Background bulk imports
  - `step-13-cloudflare-workflows`: Multi-step durable jobs
  - `step-14-tasks`: Long-running work with Tasks
  - `step-15-events`: Events extension
- **Milestone 5 (Steps 16–18 — Production, ~16–20 hrs):**
  - `step-16-security-hardening`: Threat model, token audience, least-privilege, elicitation confirmations, prompt injection, audit
  - `step-17-testing-and-observability`: Vitest in Workers runtime, evals, logs & traces
  - `step-18-deploy-and-test`: Production deploy & cross-client testing
- **Milestone 6 (Steps 19–21 — Product, ~35–50 hrs):**
  - `step-19-generative-ui-dashboard`: Intent-driven dashboard from approved widgets
  - `step-20-billing-and-distribution`: Stripe plans, usage limits, directory listing
  - `step-21-capstone-mcp-app`: Complete client-ready MCP app
- **Milestone 7 (Steps 22–24 — Exam Prep, Optional for Hackathon):**
  - `step-22-know-the-exam`, `step-23-revise-weak-domains`, `step-24-timed-practice`

---

## 5. Working Rules & Checklist Per Step
1. **Sync Fork First:** Before starting a step, sync fork with `panaversity/learn-mcp` (`upstream`).
2. **Do Not Edit Bootcamp Files:** Never edit `README.md`, `AGENTS.md`, `SUBMITTING.md`, `.claude/skills/`, or step `README.md` files. Write your own notes in `NOTES.md` inside each step folder.
3. **Self-Contained Steps:** Each step (1–21) is self-contained, starts from a copy of the previous step, deploys as its own Worker (`learn-mcp-step-NN`), and uses its own KV/D1/Neon branch (`step-NN`).
4. **Secrets Safety:** Keep secrets in `.dev.vars` (git-ignored). Never commit secrets or keys to your public fork.
5. **Human in the Loop:** Review all diffs, commit, tag (`step-NN-done`), and push yourself (e.g., via GitHub Desktop).
6. **Screenshots:** Save `claude.png` and `chatgpt.png` in each step folder proving it works in both clients.
7. **Free-Tier Cleanup:** Neon allows 10 branches and Cloudflare allows 10 D1 databases on free plans — export/delete older step resources after grading.
