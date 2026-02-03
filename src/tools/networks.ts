import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HetznerClient } from "../client/hetzner.ts";
import {
	NetworkActionResponseSchema,
	NetworkCreateResponseSchema,
	NetworkGetResponseSchema,
	NetworkListResponseSchema,
} from "../schemas/network.ts";

export function registerNetworkTools(server: McpServer, hetzner: HetznerClient): void {
	server.tool(
		"network_list",
		"List all networks in the Hetzner Cloud project",
		{
			name: z.string().optional().describe("Filter by network name"),
			label_selector: z.string().optional().describe("Filter by label selector"),
		},
		async (args) => {
			const params = new URLSearchParams();
			if (args.name) params.set("name", args.name);
			if (args.label_selector) params.set("label_selector", args.label_selector);

			const query = params.toString();
			const path = query ? `/networks?${query}` : "/networks";
			const result = await hetzner.get(path, NetworkListResponseSchema);

			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"network_get",
		"Get details of a specific network",
		{
			id: z.number().describe("Network ID"),
		},
		async (args) => {
			const result = await hetzner.get(`/networks/${args.id}`, NetworkGetResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"network_create",
		"Create a new private network",
		{
			name: z.string().describe("Network name"),
			ip_range: z.string().describe("IP range in CIDR notation (e.g., 10.0.0.0/8)"),
			subnets: z
				.array(
					z.object({
						type: z.enum(["cloud", "server", "vswitch"]).describe("Subnet type"),
						ip_range: z.string().describe("Subnet IP range in CIDR notation"),
						network_zone: z.string().describe("Network zone (e.g., eu-central)"),
						vswitch_id: z.number().optional().describe("vSwitch ID (for vswitch type)"),
					}),
				)
				.optional()
				.describe("Subnets to create"),
			routes: z
				.array(
					z.object({
						destination: z.string().describe("Destination CIDR"),
						gateway: z.string().describe("Gateway IP"),
					}),
				)
				.optional()
				.describe("Routes to add"),
			labels: z.record(z.string(), z.string()).optional().describe("Labels for the network"),
			expose_routes_to_vswitch: z.boolean().optional().describe("Expose routes to vSwitch"),
		},
		async (args) => {
			const result = await hetzner.post("/networks", args, NetworkCreateResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"network_delete",
		"Delete a network",
		{
			id: z.number().describe("Network ID to delete"),
		},
		async (args) => {
			await hetzner.delete(`/networks/${args.id}`);
			return {
				content: [
					{
						type: "text",
						text: JSON.stringify({ success: true, message: `Network ${args.id} deleted` }),
					},
				],
			};
		},
	);

	server.tool(
		"network_add_subnet",
		"Add a subnet to a network",
		{
			id: z.number().describe("Network ID"),
			type: z.enum(["cloud", "server", "vswitch"]).describe("Subnet type"),
			ip_range: z.string().describe("Subnet IP range in CIDR notation"),
			network_zone: z.string().describe("Network zone (e.g., eu-central)"),
			vswitch_id: z.number().optional().describe("vSwitch ID (for vswitch type)"),
		},
		async (args) => {
			const { id, ...body } = args;
			const result = await hetzner.post(
				`/networks/${id}/actions/add_subnet`,
				body,
				NetworkActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"network_delete_subnet",
		"Delete a subnet from a network",
		{
			id: z.number().describe("Network ID"),
			ip_range: z.string().describe("Subnet IP range to delete"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/networks/${args.id}/actions/delete_subnet`,
				{ ip_range: args.ip_range },
				NetworkActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"network_add_route",
		"Add a route to a network",
		{
			id: z.number().describe("Network ID"),
			destination: z.string().describe("Destination CIDR"),
			gateway: z.string().describe("Gateway IP"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/networks/${args.id}/actions/add_route`,
				{ destination: args.destination, gateway: args.gateway },
				NetworkActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"network_delete_route",
		"Delete a route from a network",
		{
			id: z.number().describe("Network ID"),
			destination: z.string().describe("Destination CIDR"),
			gateway: z.string().describe("Gateway IP"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/networks/${args.id}/actions/delete_route`,
				{ destination: args.destination, gateway: args.gateway },
				NetworkActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);
}
