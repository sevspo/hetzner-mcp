import { z } from "zod";
import { ActionSchema, LabelsSchema, MetaSchema } from "./common.ts";

export const RouteSchema = z.object({
	destination: z.string(),
	gateway: z.string(),
});

export const SubnetSchema = z.object({
	type: z.enum(["cloud", "server", "vswitch"]),
	ip_range: z.string(),
	network_zone: z.string(),
	gateway: z.string(),
	vswitch_id: z.number().nullable().optional(),
});

export const NetworkSchema = z.object({
	id: z.number(),
	name: z.string(),
	ip_range: z.string(),
	subnets: z.array(SubnetSchema),
	routes: z.array(RouteSchema),
	servers: z.array(z.number()),
	load_balancers: z.array(z.number()),
	protection: z.object({ delete: z.boolean() }),
	labels: LabelsSchema,
	created: z.string(),
	expose_routes_to_vswitch: z.boolean().optional(),
});

export type Network = z.infer<typeof NetworkSchema>;

export const NetworkListResponseSchema = z.object({
	networks: z.array(NetworkSchema),
	meta: MetaSchema.optional(),
});

export const NetworkGetResponseSchema = z.object({
	network: NetworkSchema,
});

export const NetworkCreateResponseSchema = z.object({
	network: NetworkSchema,
});

export const NetworkActionResponseSchema = z.object({
	action: ActionSchema,
});
