import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HetznerClient } from "../client/hetzner.ts";
import {
	VolumeActionResponseSchema,
	VolumeCreateResponseSchema,
	VolumeGetResponseSchema,
	VolumeListResponseSchema,
} from "../schemas/volume.ts";

export function registerVolumeTools(server: McpServer, hetzner: HetznerClient): void {
	server.tool(
		"volume_list",
		"List all volumes in the Hetzner Cloud project",
		{
			name: z.string().optional().describe("Filter by volume name"),
			label_selector: z.string().optional().describe("Filter by label selector"),
			status: z.enum(["available", "creating"]).optional().describe("Filter by status"),
		},
		async (args) => {
			const params = new URLSearchParams();
			if (args.name) params.set("name", args.name);
			if (args.label_selector) params.set("label_selector", args.label_selector);
			if (args.status) params.set("status", args.status);

			const query = params.toString();
			const path = query ? `/volumes?${query}` : "/volumes";
			const result = await hetzner.get(path, VolumeListResponseSchema);

			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"volume_get",
		"Get details of a specific volume",
		{
			id: z.number().describe("Volume ID"),
		},
		async (args) => {
			const result = await hetzner.get(`/volumes/${args.id}`, VolumeGetResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"volume_create",
		"Create a new volume",
		{
			name: z.string().describe("Volume name"),
			size: z.number().describe("Size in GB (min 10)"),
			location: z.string().optional().describe("Location (nbg1, fsn1, hel1, ash, hil, sin)"),
			server: z.number().optional().describe("Server ID to attach to"),
			automount: z.boolean().optional().describe("Auto-mount the volume"),
			format: z.string().optional().describe("Filesystem format (e.g., ext4, xfs)"),
			labels: z.record(z.string(), z.string()).optional().describe("Labels for the volume"),
		},
		async (args) => {
			const result = await hetzner.post("/volumes", args, VolumeCreateResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"volume_delete",
		"Delete a volume (must be detached first)",
		{
			id: z.number().describe("Volume ID to delete"),
		},
		async (args) => {
			await hetzner.delete(`/volumes/${args.id}`);
			return {
				content: [
					{
						type: "text",
						text: JSON.stringify({ success: true, message: `Volume ${args.id} deleted` }),
					},
				],
			};
		},
	);

	server.tool(
		"volume_attach",
		"Attach a volume to a server",
		{
			id: z.number().describe("Volume ID"),
			server: z.number().describe("Server ID to attach to"),
			automount: z.boolean().optional().describe("Auto-mount the volume"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/volumes/${args.id}/actions/attach`,
				{ server: args.server, automount: args.automount },
				VolumeActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"volume_detach",
		"Detach a volume from a server",
		{
			id: z.number().describe("Volume ID"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/volumes/${args.id}/actions/detach`,
				{},
				VolumeActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"volume_resize",
		"Resize a volume (can only increase size)",
		{
			id: z.number().describe("Volume ID"),
			size: z.number().describe("New size in GB (must be larger than current)"),
		},
		async (args) => {
			const result = await hetzner.post(
				`/volumes/${args.id}/actions/resize`,
				{ size: args.size },
				VolumeActionResponseSchema,
			);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);
}
