import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    email: z.email("Enter a valid email").transform((v) => v.toLowerCase()),
    password: z.string().min(8, "Password must be at least 8 characters").max(72),
    role: z.enum(["donor", "ngo"]),
    organization: z.string().trim().max(120).optional(),
    registrationNumber: z.string().trim().max(60).optional(),
    serviceArea: z.string().trim().max(120).optional(),
  })
  .refine((d) => d.role !== "ngo" || (d.organization && d.registrationNumber && d.serviceArea), {
    message: "NGOs must provide organization, registration number and service area",
    path: ["organization"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
