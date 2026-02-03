import { z } from "zod";
import { ActionSchema, LabelsSchema, LocationSchema, MetaSchema } from "./common.ts";

export const FloatingIPSchema = z.object({
	id: z.number(),
	name: z.string(),
	description: z.string(),
	ip: z.string(),
	type: z.enum(["ipv4", "ipv6"]),
	server: z.number().nullable(),
	dns_ptr: z.array(
		z.object({
			ip: z.string(),
			dns_ptr: z.string(),
		}),
	),
	home_location: LocationSchema,
	blocked: z.boolean(),
	protection: z.object({ delete: z.boolean() }),
	labels: LabelsSchema,
	created: z.string(),
});

export type FloatingIP = z.infer<typeof FloatingIPSchema>;

export const FloatingIPListResponseSchema = z.object({
	floating_ips: z.array(FloatingIPSchema),
	meta: MetaSchema.optional(),
});

export const FloatingIPGetResponseSchema = z.object({
	floating_ip: FloatingIPSchema,
});

export const FloatingIPCreateResponseSchema = z.object({
	floating_ip: FloatingIPSchema,
	action: ActionSchema.optional(),
});

export const FloatingIPActionResponseSchema = z.object({
	action: ActionSchema,
});
