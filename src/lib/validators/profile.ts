import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  organization: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(20).regex(/^[0-9+()\-\s]*$/, "Enter a valid phone number").optional(),
  address: z.string().trim().max(200).optional(),
  image: z.string().trim().max(500).regex(/^(\/uploads\/|\/api\/images\/|https?:\/\/)/, "Invalid image URL").optional(),
  location: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).optional(),
  servesPeople: z.number({ error: "Enter a number" }).int().min(0).max(10_000_000).optional(),
  serviceArea: z.string().trim().max(120).optional(),
  registrationNumber: z.string().trim().max(60).optional(),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export interface ProfileDTO extends ProfileInput {
  email: string;
  role: "donor" | "ngo" | "admin";
  isVerified: boolean;
  verification?: "pending" | "verified" | "rejected";
  emailVerified: boolean;
  hasPassword: boolean;
}
