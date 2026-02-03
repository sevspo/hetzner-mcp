import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HetznerClient } from "../client/hetzner.ts";
import { ImageGetResponseSchema, ImageListResponseSchema } from "../schemas/image.ts";

export function registerImageTools(server: McpServer, hetzner: HetznerClient): void {
	server.tool(
		"image_list",
		"List all images (system images, snapshots, backups) in Hetzner Cloud",
		{
			type: z
				.enum(["system", "app", "snapshot", "backup", "temporary"])
				.optional()
				.describe("Filter by image type"),
			status: z
				.enum(["available", "creating", "unavailable"])
				.optional()
				.describe("Filter by status"),
			name: z.string().optional().describe("Filter by image name"),
			label_selector: z.string().optional().describe("Filter by label selector"),
			architecture: z.enum(["x86", "arm"]).optional().describe("Filter by architecture"),
			include_deprecated: z.boolean().optional().describe("Include deprecated images"),
			bound_to: z.string().optional().describe("Filter by bound server ID"),
		},
		async (args) => {
			const params = new URLSearchParams();
			if (args.type) params.set("type", args.type);
			if (args.status) params.set("status", args.status);
			if (args.name) params.set("name", args.name);
			if (args.label_selector) params.set("label_selector", args.label_selector);
			if (args.architecture) params.set("architecture", args.architecture);
			if (args.include_deprecated) params.set("include_deprecated", "true");
			if (args.bound_to) params.set("bound_to", args.bound_to);

			const query = params.toString();
			const path = query ? `/images?${query}` : "/images";
			const result = await hetzner.get(path, ImageListResponseSchema);

			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"image_get",
		"Get details of a specific image",
		{
			id: z.number().describe("Image ID"),
		},
		async (args) => {
			const result = await hetzner.get(`/images/${args.id}`, ImageGetResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"image_update",
		"Update an image's description or labels",
		{
			id: z.number().describe("Image ID"),
			description: z.string().optional().describe("New description"),
			type: z.enum(["snapshot"]).optional().describe("Convert backup to snapshot"),
			labels: z.record(z.string(), z.string()).optional().describe("New labels"),
		},
		async (args) => {
			const { id, ...body } = args;
			const result = await hetzner.put(`/images/${id}`, body, ImageGetResponseSchema);
			return {
				content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
			};
		},
	);

	server.tool(
		"image_delete",
		"Delete an image (only snapshots and backups can be deleted)",
		{
			id: z.number().describe("Image ID to delete"),
		},
		async (args) => {
			await hetzner.delete(`/images/${args.id}`);
			return {
				content: [
					{
						type: "text",
						text: JSON.stringify({ success: true, message: `Image ${args.id} deleted` }),
					},
				],
			};
		},
	);
}
