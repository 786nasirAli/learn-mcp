/// <reference types="@cloudflare/vitest-plugin/types" />
import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

interface JsonRpcResponse {
  jsonrpc: string;
  id: number | string;
  result?: {
    tools?: Array<{ name: string; description?: string }>;
    content?: Array<{ type: string; text?: string }>;
    isError?: boolean;
  };
  error?: {
    code: number;
    message: string;
  };
}

async function callMcp(
  method: string,
  params: Record<string, unknown> = {},
  id: number = 1,
): Promise<JsonRpcResponse> {
  const response = await SELF.fetch("http://localhost/mcp", {
    method: "POST",
    headers: {
      Host: "localhost",
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method,
      params,
    }),
  });

  if (response.status !== 200) {
    throw new Error(`HTTP ${response.status}: ${await response.text()}`);
  }
  expect(response.status).toBe(200);
  const contentType = response.headers.get("content-type") ?? "";
  const raw = await response.text();

  if (contentType.includes("text/event-stream")) {
    const dataLines = raw
      .split(/\r?\n/)
      .filter((line: string) => line.startsWith("data:"))
      .map((line: string) => line.slice(5).trim())
      .filter((line: string) => line.length > 0 && line !== "[DONE]");

    const lastLine = dataLines[dataLines.length - 1];
    if (!lastLine) {
      throw new Error(`No JSON-RPC data line in SSE response: ${raw}`);
    }
    return JSON.parse(lastLine) as JsonRpcResponse;
  }

  return JSON.parse(raw) as JsonRpcResponse;
}

describe("learn-mcp-step-01", () => {
  it("responds to /health", async () => {
    const res = await SELF.fetch("http://localhost/health");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { ok: boolean; server: string };
    expect(body).toEqual({ ok: true, server: "learn-mcp-step-01" });
  });

  it("lists greet and get_time tools", async () => {
    const rpc = await callMcp("tools/list");
    expect(rpc.error).toBeUndefined();
    const names = rpc.result?.tools?.map((t) => t.name) ?? [];
    expect(names).toContain("greet");
    expect(names).toContain("get_time");
  });

  it("returns current time for valid timezone and error for invalid timezone", async () => {
    const valid = await callMcp("tools/call", {
      name: "get_time",
      arguments: { timezone: "Asia/Karachi" },
    });
    expect(valid.result?.isError).not.toBe(true);
    expect(valid.result?.content?.[0]?.text).toContain("Current time in Asia/Karachi:");

    const invalid = await callMcp("tools/call", {
      name: "get_time",
      arguments: { timezone: "Mars/Olympus" },
    });
    expect(invalid.result?.isError).toBe(true);
    expect(invalid.result?.content?.[0]?.text).toContain("Invalid IANA timezone");
  });

  it("handles 20 concurrent greet requests without cross-request state leaks", async () => {
    const names = Array.from({ length: 20 }, (_, i) => `TenantUser-${i + 100}`);

    const responses = await Promise.all(
      names.map((name, idx) =>
        callMcp(
          "tools/call",
          {
            name: "greet",
            arguments: { name },
          },
          idx + 1,
        ),
      ),
    );

    responses.forEach((rpc, idx) => {
      const expectedName = names[idx];
      expect(rpc.error).toBeUndefined();
      const text = rpc.result?.content?.[0]?.text ?? "";
      expect(text).toContain(`Hello, ${expectedName}!`);
    });
  });
});
