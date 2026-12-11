# https://learn-mcp-step-01.hackstep01.workers.dev/mcp
# Step 01 Notes — `learn-mcp-step-01`

## What Was Built
- **Worker:** `learn-mcp-step-01` (Cloudflare Workers, Streamable HTTP at `/mcp`, health check at `/health`).
- **Stateless MCP Server:** Uses `createMcpHandler(createServer)` from `agents/mcp/server` with `@modelcontextprotocol/server` (MCP SDK v2) and `zod` v4.
  - `createMcpHandler` is created once at module level.
  - `createServer()` builds a fresh `McpServer` and registers tools on every request, ensuring no request state is shared in module scope across concurrent callers.
- **Tools:**
  - `greet` — takes a required `name` string and returns a friendly greeting.
  - `get_time` — takes an optional IANA `timezone` (defaults to `UTC`) and returns the formatted current time (or `isError: true` if invalid).

## How to Run, Test, and Deploy
Run all commands from `step-01-hello-world/`:

1. **Typecheck (`wrangler types && tsc`):**
   ```bash
   npm run typecheck
   ```
2. **Run Vitest suite (Workers runtime via `@cloudflare/vitest-plugin`):**
   ```bash
   npm test
   ```
   *(Includes a 20-request concurrent `greet` test verifying zero cross-request state leaks.)*
3. **Run locally:**
   ```bash
   npm run dev
   ```
   Then inspect with MCP Inspector (`npx @modelcontextprotocol/inspector`) against `http://localhost:8787/mcp`.
4. **Deploy to Cloudflare Workers:**
   ```bash
   npx wrangler login
   npm run deploy
   ```
   Your remote MCP endpoint will be `https://learn-mcp-step-01.<your-subdomain>.workers.dev/mcp`.

## Reflection
- **What I learned:** How to build a stateless remote MCP server on Cloudflare Workers using `createMcpHandler` and MCP SDK v2 (`@modelcontextprotocol/server`), and why `McpServer` must be instantiated per request rather than at module scope.
- **What was hard & how I got past it:** In `@cloudflare/vitest-plugin`, `SELF.fetch("http://localhost/mcp")` returned `403 Missing Host header` until we explicitly passed `Host: "localhost"` in the test request headers.
- **What I will learn next on my own:** Designing clean, well-scoped tools backed by Cloudflare Workers KV in Step 02.
