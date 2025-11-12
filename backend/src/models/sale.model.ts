import { z } from "zod";

const saleItemSchema = z.object({
  champagneId: z.number().int().positive(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().nonnegative(),
  unitCost: z.number().nonnegative().optional(),
});

export const saleCreateSchema = z
  .object({
    clientId: z.number().int().positive().optional(),
    clientName: z.string().min(1).max(200).optional(),
    clientEmail: z.string().email().optional().nullable(),
    clientPhone: z.string().max(50).optional().nullable(),
    date: z.coerce.date().optional(),
    notes: z.string().max(1000).optional().nullable(),
    items: z.array(saleItemSchema).min(1),
  })
  .refine(
    (data) => Boolean(data.clientId) || Boolean(data.clientName && data.clientName.trim().length > 0),
    { path: ["clientName"], message: "Client name or clientId is required" },
  );

export type SaleCreateInput = z.infer<typeof saleCreateSchema>;

export const saleQuerySchema = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

