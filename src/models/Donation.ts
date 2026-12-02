import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { DONATION_CATEGORIES, DONATION_STATUSES, FOOD_TYPES } from "@/lib/constants";
import { pointSchema } from "./User";

const donationSchema = new Schema(
  {
    donor: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    foodType: { type: String, enum: FOOD_TYPES, required: true },
    category: { type: String, enum: DONATION_CATEGORIES, required: true },
    quantityMeals: { type: Number, required: true, min: 1 },
    quantityKg: { type: Number, min: 0 },
    images: { type: [String], default: [] },
    description: String,
    pickupAddress: { type: String, required: true },
    location: { type: pointSchema, required: true },
    pickupWindowStart: { type: Date, required: true },
    pickupWindowEnd: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
    status: { type: String, enum: DONATION_STATUSES, default: "available" },
  },
  { timestamps: true },
);

donationSchema.index({ status: 1 });
donationSchema.index({ expiresAt: 1 });
donationSchema.index({ location: "2dsphere" });
donationSchema.index({ status: 1, expiresAt: 1 });

export type DonationDoc = InferSchemaType<typeof donationSchema>;
export const Donation: Model<DonationDoc> =
  (models.Donation as Model<DonationDoc>) || model<DonationDoc>("Donation", donationSchema);
