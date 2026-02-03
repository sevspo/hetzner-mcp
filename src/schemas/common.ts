import { z } from "zod";

export const ActionSchema = z.object({
	id: z.number(),
	command: z.string(),
	status: z.enum(["running", "success", "error"]),
	progress: z.number(),
	started: z.string(),
	finished: z.string().nullable(),
	resources: z.array(
		z.object({
			id: z.number(),
			type: z.string(),
		}),
	),
	error: z
		.object({
			code: z.string(),
			message: z.string(),
		})
		.nullable(),
});

export type Action = z.infer<typeof ActionSchema>;

export const PaginationSchema = z.object({
	page: z.number(),
	per_page: z.number(),
	previous_page: z.number().nullable(),
	next_page: z.number().nullable(),
	last_page: z.number(),
	total_entries: z.number(),
});

export const MetaSchema = z.object({
	pagination: PaginationSchema,
});

export const LocationSchema = z.object({
	id: z.number(),
	name: z.string(),
	description: z.string(),
	country: z.string(),
	city: z.string(),
	latitude: z.number(),
	longitude: z.number(),
	network_zone: z.string(),
});

export type Location = z.infer<typeof LocationSchema>;

export const DatacenterSchema = z.object({
	id: z.number(),
	name: z.string(),
	description: z.string(),
	location: LocationSchema,
	server_types: z.object({
		supported: z.array(z.number()),
		available: z.array(z.number()),
		available_for_migration: z.array(z.number()),
	}),
});

export type Datacenter = z.infer<typeof DatacenterSchema>;

export const ProtectionSchema = z.object({
	delete: z.boolean(),
	rebuild: z.boolean().optional(),
});

export const LabelsSchema = z.record(z.string(), z.string());
