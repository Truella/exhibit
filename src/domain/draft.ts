import { z } from "zod";
import { exhibitionSchema } from "./exhibition";

export const draftContentSchema = z.strictObject({
  description: z.string().max(500),
  config: exhibitionSchema,
  unplaced: z.array(exhibitionSchema.shape.items.element),
  rights: z.boolean(),
});
export const draftSchema = draftContentSchema.extend({ id: z.uuid(), updated: z.string() });
export type Draft = z.infer<typeof draftSchema>;
