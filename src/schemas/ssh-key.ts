import { z } from "zod";
import { LabelsSchema, MetaSchema } from "./common.ts";

export const SSHKeySchema = z.object({
	id: z.number(),
	name: z.string(),
	fingerprint: z.string(),
	public_key: z.string(),
	labels: LabelsSchema,
	created: z.string(),
});

export type SSHKey = z.infer<typeof SSHKeySchema>;

export const SSHKeyListResponseSchema = z.object({
	ssh_keys: z.array(SSHKeySchema),
	meta: MetaSchema.optional(),
});

export const SSHKeyGetResponseSchema = z.object({
	ssh_key: SSHKeySchema,
});

export const SSHKeyCreateResponseSchema = z.object({
	ssh_key: SSHKeySchema,
});
