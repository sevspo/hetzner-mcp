import { z } from "zod";
import { LabelsSchema, MetaSchema } from "./common.ts";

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

export const ImageListResponseSchema = z.object({
	images: z.array(ImageSchema),
	meta: MetaSchema.optional(),
});

export const ImageGetResponseSchema = z.object({
	image: ImageSchema,
});
