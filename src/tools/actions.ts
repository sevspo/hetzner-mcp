import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HetznerClient } from "../client/hetzner.ts";
import { ActionGetResponseSchema, ActionListResponseSchema } from "../schemas/action.ts";

export function registerActionTools(server: McpServer, hetzner: HetznerClient): void {
	server.tool(
		"action_get",
		"Get the status of a specific action",
		{
			id: z.number().describe("Action ID"),
		},
		async (args) => {
			const result = await hetzner.get(`/actions/${args.id}`, ActionGetResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"action_list",
		"List all actions (optionally filtered by status)",
		{
			status: z
				.enum(["running", "success", "error"])
				.optional()
				.describe("Filter by action status"),
			sort: z
				.enum([
					"id",
					"id:asc",
					"id:desc",
					"command",
					"command:asc",
					"command:desc",
					"status",
					"status:asc",
					"status:desc",
					"started",
					"started:asc",
					"started:desc",
					"finished",
					"finished:asc",
					"finished:desc",
				])
				.optional()
				.describe("Sort actions by field"),
		},
		async (args) => {
			const params = new URLSearchParams();
			if (args.status) params.set("status", args.status);
			if (args.sort) params.set("sort", args.sort);

			const query = params.toString();
			const path = query ? `/actions?${query}` : "/actions";
			const result = await hetzner.get(path, ActionListResponseSchema);

			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);
}
