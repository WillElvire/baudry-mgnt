import { z } from "zod";

export const champagneCreateSchema = z.object({
  name: z.string().min(1).max(200),
  vintage: z.number().int().min(1900).max(2100).optional().nullable(),
  description: z.string().max(1000).optional().nullable(),
  quantity: z.number().int().min(0).optional().default(0),
  unitPrice: z.number().min(0),
});

export type ChampagneCreateInput = z.infer<typeof champagneCreateSchema>;

export const champagneUpdateSchema = champagneCreateSchema.partial();

export type ChampagneUpdateInput = z.infer<typeof champagneUpdateSchema>;

export const stockMovementSchema = z.object({
  quantity: z.number().int().positive(),
  reason: z.string().max(255).optional(),
  reference: z.string().max(255).optional(),
  type: z.enum(["IN", "OUT"]),
});

export type StockMovementInput = z.infer<typeof stockMovementSchema>;

