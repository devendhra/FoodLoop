import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const ngoProfileSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    registrationNumber: { type: String, required: true },
    servesPeople: { type: Number, default: 0, min: 0 },
    serviceArea: { type: String, required: true },
    verificationStatus: { type: String, enum: ["pending", "verified", "rejected"], default: "pending", index: true },
  },
  { timestamps: true },
);

export type NGOProfileDoc = InferSchemaType<typeof ngoProfileSchema>;
export const NGOProfile: Model<NGOProfileDoc> =
  (models.NGOProfile as Model<NGOProfileDoc>) || model<NGOProfileDoc>("NGOProfile", ngoProfileSchema);
