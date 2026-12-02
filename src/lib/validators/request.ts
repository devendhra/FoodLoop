import { z } from "zod";

export const createRequestSchema = z.object({
  donationId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid donation id"),
  note: z.string().trim().max(300).optional(),
  deliveryMode: z.enum(["pickup", "delivery"]).default("pickup"),
});

export type CreateRequestInput = z.input<typeof createRequestSchema>;
