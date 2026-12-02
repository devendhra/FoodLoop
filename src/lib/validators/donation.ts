import { z } from "zod";
import { DONATION_CATEGORIES, FOOD_TYPES } from "@/lib/constants";

const dateString = (msg: string) =>
  z.string({ error: msg }).refine((v) => !Number.isNaN(Date.parse(v)), { error: msg });

export const donationFormSchema = z
  .object({
    title: z.string().trim().min(3, "Title must be at least 3 characters").max(100),
    foodType: z.enum(FOOD_TYPES, { error: "Select a food type" }),
    category: z.enum(DONATION_CATEGORIES, { error: "Select a category" }),
    quantityMeals: z.number({ error: "Enter number of meals" }).int("Whole meals only").min(1, "At least 1 meal").max(5000),
    quantityKg: z.number({ error: "Enter a valid weight" }).min(0).max(5000).optional(),
    description: z.string().trim().max(500).optional(),
    images: z.array(z.string().min(1)).max(4, "Up to 4 images"),
    pickupAddress: z.string().trim().min(5, "Enter the pickup address").max(200),
    location: z.object(
      { lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) },
      { error: "Pin the pickup location on the map" },
    ),
    pickupWindowStart: dateString("Select pickup start time"),
    pickupWindowEnd: dateString("Select pickup end time"),
    expiresAt: dateString("Select when the food expires"),
  })
  .refine((d) => Date.parse(d.pickupWindowEnd) > Date.parse(d.pickupWindowStart), {
    path: ["pickupWindowEnd"],
    error: "End must be after start",
  })
  .refine((d) => Date.parse(d.expiresAt) > Date.parse(d.pickupWindowStart), {
    path: ["expiresAt"],
    error: "Expiry must be after pickup start",
  })
  .refine((d) => Date.parse(d.expiresAt) > Date.now(), { path: ["expiresAt"], error: "Expiry must be in the future" });

export type DonationFormInput = z.infer<typeof donationFormSchema>;

export const donationQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  foodType: z.enum(FOOD_TYPES).optional(),
  category: z.enum(DONATION_CATEGORIES).optional(),
  expiringWithinHours: z.coerce.number().positive().max(720).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().positive().max(500).default(25),
  mine: z.enum(["1", "0"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export type DonationQuery = z.infer<typeof donationQuerySchema>;
