import { z } from "zod";
import { ActionSchema, LabelsSchema, MetaSchema } from "./common.ts";

export const FirewallRuleSchema = z.object({
	direction: z.enum(["in", "out"]),
	protocol: z.enum(["tcp", "udp", "icmp", "esp", "gre"]),
	port: z.string().nullable().optional(),
	source_ips: z.array(z.string()).optional(),
	destination_ips: z.array(z.string()).optional(),
	description: z.string().nullable().optional(),
});

export type FirewallRule = z.infer<typeof FirewallRuleSchema>;

export const AppliedToSchema = z.object({
	type: z.enum(["server", "label_selector"]),
	server: z
		.object({
			id: z.number(),
		})
		.optional(),
	label_selector: z
		.object({
			selector: z.string(),
		})
		.optional(),
	applied_to_resources: z
		.array(
			z.object({
				type: z.string(),
				server: z.object({ id: z.number() }).optional(),
			}),
		)
		.optional(),
});

export const FirewallSchema = z.object({
	id: z.number(),
	name: z.string(),
	labels: LabelsSchema,
	created: z.string(),
	rules: z.array(FirewallRuleSchema),
	applied_to: z.array(AppliedToSchema),
});

export type Firewall = z.infer<typeof FirewallSchema>;

export const FirewallListResponseSchema = z.object({
	firewalls: z.array(FirewallSchema),
	meta: MetaSchema.optional(),
});

export const FirewallGetResponseSchema = z.object({
	firewall: FirewallSchema,
});

export const FirewallCreateResponseSchema = z.object({
	firewall: FirewallSchema,
	actions: z.array(ActionSchema).optional(),
});

export const FirewallActionResponseSchema = z.object({
	actions: z.array(ActionSchema),
});
