import { z } from "zod";
import { ActionSchema, MetaSchema } from "./common.ts";

export const ActionGetResponseSchema = z.object({
	action: ActionSchema,
});

export const ActionListResponseSchema = z.object({
	actions: z.array(ActionSchema),
	meta: MetaSchema.optional(),
});
