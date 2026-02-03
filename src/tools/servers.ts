import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HetznerClient } from "../client/hetzner.ts";
import {
	ServerActionResponseSchema,
	ServerCreateResponseSchema,
	ServerGetResponseSchema,
	ServerListResponseSchema,
} from "../schemas/server.ts";

export function registerServerTools(server: McpServer, hetzner: HetznerClient): void {
	server.tool(
		"server_list",
		"List all servers in the Hetzner Cloud project",
		{
			name: z.string().optional().describe("Filter by server name"),
			label_selector: z.string().optional().describe("Filter by label selector (e.g., 'env=prod')"),
			status: z
				.enum([
					"running",
					"initializing",
					"starting",
					"stopping",
					"off",
					"deleting",
					"migrating",
					"rebuilding",
					"unknown",
				])
				.optional()
				.describe("Filter by server status"),
		},
		async (args) => {
			const params = new URLSearchParams();
			if (args.name) params.set("name", args.name);
			if (args.label_selector) params.set("label_selector", args.label_selector);
			if (args.status) params.set("status", args.status);

			const query = params.toString();
			const path = query ? `/servers?${query}` : "/servers";
			const result = await hetzner.get(path, ServerListResponseSchema);

			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"server_get",
		"Get details of a specific server",
		{
			id: z.number().describe("Server ID"),
		},
		async (args) => {
			const result = await hetzner.get(`/servers/${args.id}`, ServerGetResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"server_create",
		"Create a new Hetzner Cloud server",
		{
			name: z.string().describe("Server name"),
			server_type: z.string().describe("Server type (e.g., cx22, cpx11, cax11)"),
			image: z.string().describe("Image name or ID (e.g., ubuntu-24.04, debian-12)"),
			location: z.string().optional().describe("Location (nbg1, fsn1, hel1, ash, hil, sin)"),
			datacenter: z.string().optional().describe("Datacenter name (overrides location)"),
			ssh_keys: z
				.array(z.string())
				.optional()
				.describe("SSH key names or IDs to add to the server"),
			volumes: z.array(z.number()).optional().describe("Volume IDs to attach"),
			firewalls: z
				.array(z.object({ firewall: z.number() }))
				.optional()
				.describe("Firewalls to apply"),
			networks: z.array(z.number()).optional().describe("Network IDs to attach"),
			user_data: z.string().optional().describe("Cloud-init user data"),
			labels: z.record(z.string(), z.string()).optional().describe("Labels for the server"),
			automount: z.boolean().optional().describe("Auto-mount volumes after creation"),
			start_after_create: z
				.boolean()
				.optional()
				.describe("Start server after creation (default: true)"),
			public_net: z
				.object({
					enable_ipv4: z.boolean().optional(),
					enable_ipv6: z.boolean().optional(),
					ipv4: z.number().optional(),
					ipv6: z.number().optional(),
				})
				.optional()
				.describe("Public network configuration"),
		},
		async (args) => {
			const result = await hetzner.post("/servers", args, ServerCreateResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"server_delete",
		"Delete a server (this is irreversible)",
		{
			id: z.number().describe("Server ID to delete"),
		},
		async (args) => {
			const result = await hetzner.delete(`/servers/${args.id}`, ServerActionResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"server_power_on",
		"Power on a server",
		{
			id: z.number().describe("Server ID"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/servers/${args.id}/actions/poweron`,
				{},
				ServerActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"server_power_off",
		"Power off a server (forceful shutdown, like pulling the power cord)",
		{
			id: z.number().describe("Server ID"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/servers/${args.id}/actions/poweroff`,
				{},
				ServerActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"server_shutdown",
		"Gracefully shutdown a server (sends ACPI signal)",
		{
			id: z.number().describe("Server ID"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/servers/${args.id}/actions/shutdown`,
				{},
				ServerActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"server_reboot",
		"Reboot a server (graceful reboot via ACPI)",
		{
			id: z.number().describe("Server ID"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/servers/${args.id}/actions/reboot`,
				{},
				ServerActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"server_reset",
		"Reset a server (forceful reboot, like pressing reset button)",
		{
			id: z.number().describe("Server ID"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/servers/${args.id}/actions/reset`,
				{},
				ServerActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"server_rebuild",
		"Rebuild a server with a new image (all data will be lost)",
		{
			id: z.number().describe("Server ID"),
			image: z.string().describe("Image name or ID to rebuild with"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/servers/${args.id}/actions/rebuild`,
				{ image: args.image },
				ServerActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"server_change_type",
		"Change the server type (requires server to be off for most types)",
		{
			id: z.number().describe("Server ID"),
			server_type: z.string().describe("New server type (e.g., cx22, cpx21)"),
			upgrade_disk: z.boolean().optional().describe("Upgrade disk size (cannot be reversed)"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/servers/${args.id}/actions/change_type`,
				{ server_type: args.server_type, upgrade_disk: args.upgrade_disk ?? false },
				ServerActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"server_enable_rescue",
		"Enable rescue mode for a server",
		{
			id: z.number().describe("Server ID"),
			type: z.enum(["linux64"]).optional().describe("Rescue system type (default: linux64)"),
			ssh_keys: z.array(z.number()).optional().describe("SSH key IDs for rescue access"),
		},
		async (args) => {
			const body: { type?: string; ssh_keys?: number[] } = {};
			if (args.type) body.type = args.type;
			if (args.ssh_keys) body.ssh_keys = args.ssh_keys;

			const result = await hetzner.post(`/servers/${args.id}/actions/enable_rescue`, body);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"server_disable_rescue",
		"Disable rescue mode for a server",
		{
			id: z.number().describe("Server ID"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/servers/${args.id}/actions/disable_rescue`,
				{},
				ServerActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);
}
