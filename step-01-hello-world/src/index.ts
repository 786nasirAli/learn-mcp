import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

const greetInputSchema = z.object({
  name: z.string().trim().min(1).describe("The name of the person to greet"),
});

const getTimeInputSchema = z.object({
  timezone: z
    .string()
    .trim()
    .optional()
    .describe("Optional IANA timezone name (for example 'Asia/Karachi' or 'UTC')"),
});

/**
 * Builds a fresh stateless McpServer instance for a single request.
 * No request state is ever stored at module scope.
 */
function createServer(): McpServer {
  const server = new McpServer({
    name: "learn-mcp-step-01",
    version: "0.1.0",
  });

  server.registerTool(
    "greet",
    {
      title: "Greet",
      description: "Return a friendly greeting for the given name.",
      inputSchema: greetInputSchema,
    },
    async ({ name }) => ({
      content: [
        {
          type: "text",
          text: `Hello, ${name}! Welcome to Stockroom's MCP server.`,
        },
      ],
    }),
  );

  server.registerTool(
    "get_time",
    {
      title: "Get Time",
      description:
        "Return the current date and time, optionally formatted for an IANA timezone.",
      inputSchema: getTimeInputSchema,
    },
    async ({ timezone }) => {
      const tz = timezone && timezone.length > 0 ? timezone : "UTC";
      try {
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: tz,
          dateStyle: "full",
          timeStyle: "long",
        }).format(new Date());

        return {
          content: [
            {
              type: "text",
              text: `Current time in ${tz}: ${formatted}`,
            },
          ],
        };
      } catch {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Invalid IANA timezone: "${tz}". Please provide a valid timezone such as "UTC" or "Asia/Karachi".`,
            },
          ],
        };
      }
    },
  );

  return server;
}

const mcpHandler = createMcpHandler(createServer);

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return Response.json({ ok: true, server: "learn-mcp-step-01" });
    }
    return mcpHandler(request, env, ctx);
  },
};
