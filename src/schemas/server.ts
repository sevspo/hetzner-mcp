import { z } from "zod";
import {
	ActionSchema,
	DatacenterSchema,
	LabelsSchema,
	MetaSchema,
	ProtectionSchema,
} from "./common.ts";

export const ServerTypeSchema = z.object({
	id: z.number(),
	name: z.string(),
	description: z.string(),
	cores: z.number(),
	memory: z.number(),
	disk: z.number(),
	deprecated: z.boolean().nullable(),
	prices: z.array(
		z.object({
			location: z.string(),
			price_hourly: z.object({
				net: z.string(),
				gross: z.string(),
			}),
			price_monthly: z.object({
				net: z.string(),
				gross: z.string(),
			}),
			included_traffic: z.number(),
			price_per_tb_traffic: z.object({
				net: z.string(),
				gross: z.string(),
			}),
		}),
	),
	storage_type: z.enum(["local", "network"]),
	cpu_type: z.enum(["shared", "dedicated"]),
	architecture: z.enum(["x86", "arm"]),
});

export type ServerType = z.infer<typeof ServerTypeSchema>;

export const ImageSchema = z.object({
	id: z.number(),
	type: z.enum(["system", "app", "snapshot", "backup", "temporary"]),
	status: z.enum(["available", "creating", "unavailable"]),
	name: z.string().nullable(),
	description: z.string(),
	image_size: z.number().nullable(),
	disk_size: z.number(),
	created: z.string(),
	created_from: z
		.object({
			id: z.number(),
			name: z.string(),
		})
		.nullable(),
	bound_to: z.number().nullable(),
	os_flavor: z.string(),
	os_version: z.string().nullable(),
	rapid_deploy: z.boolean().optional(),
	protection: z.object({ delete: z.boolean() }),
	deprecated: z.string().nullable(),
	labels: LabelsSchema,
	deleted: z.string().nullable().optional(),
	architecture: z.enum(["x86", "arm"]),
});

export type Image = z.infer<typeof ImageSchema>;

export const PublicNetSchema = z.object({
	ipv4: z
		.object({
			ip: z.string(),
			blocked: z.boolean(),
			dns_ptr: z.string().nullable().optional(),
		})
		.nullable(),
	ipv6: z
		.object({
			ip: z.string(),
			blocked: z.boolean(),
			dns_ptr: z.array(z.object({ ip: z.string(), dns_ptr: z.string() })).optional(),
		})
		.nullable(),
	floating_ips: z.array(z.number()),
	firewalls: z
		.array(
			z.object({
				id: z.number(),
				status: z.enum(["applied", "pending"]),
			}),
		)
		.optional(),
});

export const ServerSchema = z.object({
	id: z.number(),
	name: z.string(),
	status: z.enum([
		"running",
		"initializing",
		"starting",
		"stopping",
		"off",
		"deleting",
		"migrating",
		"rebuilding",
		"unknown",
	]),
	created: z.string(),
	public_net: PublicNetSchema,
	private_net: z.array(
		z.object({
			network: z.number(),
			ip: z.string(),
			alias_ips: z.array(z.string()),
			mac_address: z.string(),
		}),
	),
	server_type: ServerTypeSchema,
	datacenter: DatacenterSchema,
	image: ImageSchema.nullable(),
	iso: z
		.object({
			id: z.number(),
			name: z.string(),
			description: z.string(),
			type: z.enum(["public", "private"]),
			deprecated: z.string().nullable(),
		})
		.nullable(),
	rescue_enabled: z.boolean(),
	locked: z.boolean(),
	backup_window: z.string().nullable(),
	outgoing_traffic: z.number().nullable(),
	ingoing_traffic: z.number().nullable(),
	included_traffic: z.number().nullable(),
	protection: ProtectionSchema,
	labels: LabelsSchema,
	volumes: z.array(z.number()),
	load_balancers: z.array(z.number()),
	primary_disk_size: z.number(),
});

export type Server = z.infer<typeof ServerSchema>;

export const ServerListResponseSchema = z.object({
	servers: z.array(ServerSchema),
	meta: MetaSchema.optional(),
});

export const ServerGetResponseSchema = z.object({
	server: ServerSchema,
});

export const ServerCreateResponseSchema = z.object({
	server: ServerSchema,
	action: ActionSchema,
	root_password: z.string().nullable(),
	next_actions: z.array(ActionSchema),
});

export const ServerActionResponseSchema = z.object({
	action: ActionSchema,
});

export const ServerTypesResponseSchema = z.object({
	server_types: z.array(ServerTypeSchema),
});
