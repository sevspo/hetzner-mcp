import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HetznerClient } from "../client/hetzner.ts";
import { DatacenterSchema, LocationSchema } from "../schemas/common.ts";
import { PricingResponseSchema } from "../schemas/pricing.ts";
import { ServerTypesResponseSchema } from "../schemas/server.ts";

const LocationsResponseSchema = z.object({
	locations: z.array(LocationSchema),
});

const DatacentersResponseSchema = z.object({
	datacenters: z.array(DatacenterSchema),
});

export function registerResources(server: McpServer, hetzner: HetznerClient): void {
	server.resource(
		"server-types",
		"hetzner://server-types",
		{
			description: "List of all available server types with specs and pricing",
			mimeType: "application/json",
		},
		async () => {
			const result = await hetzner.get("/server_types", ServerTypesResponseSchema);
			return {
				contents: [
					{
						uri: "hetzner://server-types",
						mimeType: "application/json",
						text: JSON.stringify(result, null, 2),
					},
				],
			};
		},
	);

	server.resource(
		"locations",
		"hetzner://locations",
		{
			description: "List of all Hetzner Cloud datacenter locations",
			mimeType: "application/json",
		},
		async () => {
			const result = await hetzner.get("/locations", LocationsResponseSchema);
			return {
				contents: [
					{
						uri: "hetzner://locations",
						mimeType: "application/json",
						text: JSON.stringify(result, null, 2),
					},
				],
			};
		},
	);

	server.resource(
		"datacenters",
		"hetzner://datacenters",
		{
			description: "List of all Hetzner Cloud datacenters with supported server types",
			mimeType: "application/json",
		},
		async () => {
			const result = await hetzner.get("/datacenters", DatacentersResponseSchema);
			return {
				contents: [
					{
						uri: "hetzner://datacenters",
						mimeType: "application/json",
						text: JSON.stringify(result, null, 2),
					},
				],
			};
		},
	);

	server.resource(
		"pricing",
		"hetzner://pricing",
		{
			description: "Current Hetzner Cloud pricing information",
			mimeType: "application/json",
		},
		async () => {
			const result = await hetzner.get("/pricing", PricingResponseSchema);
			return {
				contents: [
					{
						uri: "hetzner://pricing",
						mimeType: "application/json",
						text: JSON.stringify(result, null, 2),
					},
				],
			};
		},
	);
}
