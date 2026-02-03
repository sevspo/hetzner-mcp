import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HetznerClient } from "../client/hetzner.ts";
import {
	SSHKeyCreateResponseSchema,
	SSHKeyGetResponseSchema,
	SSHKeyListResponseSchema,
} from "../schemas/ssh-key.ts";

export function registerSSHKeyTools(server: McpServer, hetzner: HetznerClient): void {
	server.tool(
		"ssh_key_list",
		"List all SSH keys in the Hetzner Cloud project",
		{
			name: z.string().optional().describe("Filter by SSH key name"),
			fingerprint: z.string().optional().describe("Filter by fingerprint"),
			label_selector: z.string().optional().describe("Filter by label selector"),
		},
		async (args) => {
			const params = new URLSearchParams();
			if (args.name) params.set("name", args.name);
			if (args.fingerprint) params.set("fingerprint", args.fingerprint);
			if (args.label_selector) params.set("label_selector", args.label_selector);

			const query = params.toString();
			const path = query ? `/ssh_keys?${query}` : "/ssh_keys";
			const result = await hetzner.get(path, SSHKeyListResponseSchema);

			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"ssh_key_get",
		"Get details of a specific SSH key",
		{
			id: z.number().describe("SSH key ID"),
		},
		async (args) => {
			const result = await hetzner.get(`/ssh_keys/${args.id}`, SSHKeyGetResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"ssh_key_create",
		"Create a new SSH key",
		{
			name: z.string().describe("SSH key name"),
			public_key: z.string().describe("Public key in OpenSSH format"),
			labels: z.record(z.string(), z.string()).optional().describe("Labels for the SSH key"),
		},
		async (args) => {
			const result = await hetzner.post("/ssh_keys", args, SSHKeyCreateResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"ssh_key_delete",
		"Delete an SSH key",
		{
			id: z.number().describe("SSH key ID to delete"),
		},
		async (args) => {
			await hetzner.delete(`/ssh_keys/${args.id}`);
			return {
				content: [
					{
						type: "text",
						text: JSON.stringify({ success: true, message: `SSH key ${args.id} deleted` }),
					},
				],
			};
		},
	);

	server.tool(
		"ssh_key_update",
		"Update an SSH key's name or labels",
		{
			id: z.number().describe("SSH key ID"),
			name: z.string().optional().describe("New name"),
			labels: z.record(z.string(), z.string()).optional().describe("New labels"),
		},
		async (args) => {
			const { id, ...body } = args;
			const result = await hetzner.put(`/ssh_keys/${id}`, body, SSHKeyGetResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);
}
