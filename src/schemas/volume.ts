import { z } from "zod";
import {
	ActionSchema,
	LabelsSchema,
	LocationSchema,
	MetaSchema,
	ProtectionSchema,
} from "./common.ts";

export const VolumeSchema = z.object({
	id: z.number(),
	name: z.string(),
	server: z.number().nullable(),
	location: LocationSchema,
	size: z.number(),
	linux_device: z.string(),
	protection: z.object({ delete: z.boolean() }),
	labels: LabelsSchema,
	status: z.enum(["available", "creating"]),
	created: z.string(),
	format: z.string().nullable(),
});

export type Volume = z.infer<typeof VolumeSchema>;

export const VolumeListResponseSchema = z.object({
	volumes: z.array(VolumeSchema),
	meta: MetaSchema.optional(),
});

export const VolumeGetResponseSchema = z.object({
	volume: VolumeSchema,
});

export const VolumeCreateResponseSchema = z.object({
	volume: VolumeSchema,
	action: ActionSchema,
	next_actions: z.array(ActionSchema),
});

export const VolumeActionResponseSchema = z.object({
	action: ActionSchema,
});
