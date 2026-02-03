import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HetznerClient } from "../client/hetzner.ts";
import {
	FloatingIPActionResponseSchema,
	FloatingIPCreateResponseSchema,
	FloatingIPGetResponseSchema,
	FloatingIPListResponseSchema,
} from "../schemas/floating-ip.ts";

export function registerFloatingIPTools(server: McpServer, hetzner: HetznerClient): void {
	server.tool(
		"floating_ip_list",
		"List all floating IPs in the Hetzner Cloud project",
		{
			name: z.string().optional().describe("Filter by floating IP name"),
			label_selector: z.string().optional().describe("Filter by label selector"),
		},
		async (args) => {
			const params = new URLSearchParams();
			if (args.name) params.set("name", args.name);
			if (args.label_selector) params.set("label_selector", args.label_selector);

			const query = params.toString();
			const path = query ? `/floating_ips?${query}` : "/floating_ips";
			const result = await hetzner.get(path, FloatingIPListResponseSchema);

			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"floating_ip_get",
		"Get details of a specific floating IP",
		{
			id: z.number().describe("Floating IP ID"),
		},
		async (args) => {
			const result = await hetzner.get(`/floating_ips/${args.id}`, FloatingIPGetResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"floating_ip_create",
		"Create a new floating IP",
		{
			type: z.enum(["ipv4", "ipv6"]).describe("IP type"),
			name: z.string().optional().describe("Floating IP name"),
			description: z.string().optional().describe("Description"),
			home_location: z.string().describe("Home location (e.g., nbg1, fsn1, hel1)"),
			server: z.number().optional().describe("Server ID to assign to immediately"),
			labels: z.record(z.string(), z.string()).optional().describe("Labels for the floating IP"),
		},
		async (args) => {
			const result = await hetzner.post("/floating_ips", args, FloatingIPCreateResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"floating_ip_delete",
		"Delete a floating IP",
		{
			id: z.number().describe("Floating IP ID to delete"),
		},
		async (args) => {
			await hetzner.delete(`/floating_ips/${args.id}`);
			return {
				content: [
					{
						type: "text",
						text: JSON.stringify({ success: true, message: `Floating IP ${args.id} deleted` }),
					},
				],
			};
		},
	);

	server.tool(
		"floating_ip_assign",
		"Assign a floating IP to a server",
		{
			id: z.number().describe("Floating IP ID"),
			server: z.number().describe("Server ID to assign to"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/floating_ips/${args.id}/actions/assign`,
				{ server: args.server },
				FloatingIPActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"floating_ip_unassign",
		"Unassign a floating IP from its server",
		{
			id: z.number().describe("Floating IP ID"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/floating_ips/${args.id}/actions/unassign`,
				{},
				FloatingIPActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"floating_ip_update",
		"Update a floating IP's name, description, or labels",
		{
			id: z.number().describe("Floating IP ID"),
			name: z.string().optional().describe("New name"),
			description: z.string().optional().describe("New description"),
			labels: z.record(z.string(), z.string()).optional().describe("New labels"),
		},
		async (args) => {
			const { id, ...body } = args;
			const result = await hetzner.put(`/floating_ips/${id}`, body, FloatingIPGetResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);
}
