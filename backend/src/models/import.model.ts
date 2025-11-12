import { z } from "zod";

const importItemSchema = z.object({
  champagneId: z.number().int().positive(),
  quantity: z.number().int().positive(),
  unitCost: z.number().nonnegative(),
});

export const importBatchCreateSchema = z.object({
  supplierId: z.number().int().positive(),
  invoiceRef: z.string().max(100).optional().nullable(),
  importDate: z.coerce.date().optional(),
  notes: z.string().max(1000).optional().nullable(),
  items: z.array(importItemSchema).min(1),
});

export type ImportBatchCreateInput = z.infer<typeof importBatchCreateSchema>;

