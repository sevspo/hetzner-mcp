import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HetznerClient } from "../client/hetzner.ts";
import {
	FirewallActionResponseSchema,
	FirewallCreateResponseSchema,
	FirewallGetResponseSchema,
	FirewallListResponseSchema,
} from "../schemas/firewall.ts";

const FirewallRuleInputSchema = z.object({
	direction: z.enum(["in", "out"]).describe("Traffic direction"),
	protocol: z.enum(["tcp", "udp", "icmp", "esp", "gre"]).describe("Protocol"),
	port: z.string().optional().describe("Port or port range (e.g., '80' or '1024-65535')"),
	source_ips: z
		.array(z.string())
		.optional()
		.describe("Source IPs/CIDRs for inbound rules (e.g., ['0.0.0.0/0', '::/0'])"),
	destination_ips: z
		.array(z.string())
		.optional()
		.describe("Destination IPs/CIDRs for outbound rules"),
	description: z.string().optional().describe("Rule description"),
});

export function registerFirewallTools(server: McpServer, hetzner: HetznerClient): void {
	server.tool(
		"firewall_list",
		"List all firewalls in the Hetzner Cloud project",
		{
			name: z.string().optional().describe("Filter by firewall name"),
			label_selector: z.string().optional().describe("Filter by label selector"),
		},
		async (args) => {
			const params = new URLSearchParams();
			if (args.name) params.set("name", args.name);
			if (args.label_selector) params.set("label_selector", args.label_selector);

			const query = params.toString();
			const path = query ? `/firewalls?${query}` : "/firewalls";
			const result = await hetzner.get(path, FirewallListResponseSchema);

			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"firewall_get",
		"Get details of a specific firewall",
		{
			id: z.number().describe("Firewall ID"),
		},
		async (args) => {
			const result = await hetzner.get(`/firewalls/${args.id}`, FirewallGetResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"firewall_create",
		"Create a new firewall",
		{
			name: z.string().describe("Firewall name"),
			rules: z.array(FirewallRuleInputSchema).optional().describe("Firewall rules"),
			apply_to: z
				.array(
					z.object({
						type: z.enum(["server", "label_selector"]).describe("Apply type"),
						server: z.object({ id: z.number() }).optional().describe("Server to apply to"),
						label_selector: z
							.object({ selector: z.string() })
							.optional()
							.describe("Label selector to match"),
					}),
				)
				.optional()
				.describe("Resources to apply firewall to"),
			labels: z.record(z.string(), z.string()).optional().describe("Labels for the firewall"),
		},
		async (args) => {
			const result = await hetzner.post("/firewalls", args, FirewallCreateResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"firewall_delete",
		"Delete a firewall",
		{
			id: z.number().describe("Firewall ID to delete"),
		},
		async (args) => {
			await hetzner.delete(`/firewalls/${args.id}`);
			return {
				content: [
					{
						type: "text",
						text: JSON.stringify({ success: true, message: `Firewall ${args.id} deleted` }),
					},
				],
			};
		},
	);

	server.tool(
		"firewall_set_rules",
		"Set all rules for a firewall (replaces existing rules)",
		{
			id: z.number().describe("Firewall ID"),
			rules: z.array(FirewallRuleInputSchema).describe("Complete list of firewall rules"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/firewalls/${args.id}/actions/set_rules`,
				{ rules: args.rules },
				FirewallActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"firewall_apply_to_resources",
		"Apply a firewall to servers or label selectors",
		{
			id: z.number().describe("Firewall ID"),
			apply_to: z
				.array(
					z.object({
						type: z.enum(["server", "label_selector"]).describe("Apply type"),
						server: z.object({ id: z.number() }).optional().describe("Server to apply to"),
						label_selector: z
							.object({ selector: z.string() })
							.optional()
							.describe("Label selector to match"),
					}),
				)
				.describe("Resources to apply firewall to"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/firewalls/${args.id}/actions/apply_to_resources`,
				{ apply_to: args.apply_to },
				FirewallActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"firewall_remove_from_resources",
		"Remove a firewall from servers or label selectors",
		{
			id: z.number().describe("Firewall ID"),
			remove_from: z
				.array(
					z.object({
						type: z.enum(["server", "label_selector"]).describe("Remove type"),
						server: z.object({ id: z.number() }).optional().describe("Server to remove from"),
						label_selector: z
							.object({ selector: z.string() })
							.optional()
							.describe("Label selector to unmatch"),
					}),
				)
				.describe("Resources to remove firewall from"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/firewalls/${args.id}/actions/remove_from_resources`,
				{ remove_from: args.remove_from },
				FirewallActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);
}
