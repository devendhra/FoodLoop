import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { USER_ROLES } from "@/lib/constants";

export const pointSchema = new Schema(
  {
    type: { type: String, enum: ["Point"], default: "Point", required: true },
    coordinates: { type: [Number], required: true },
  },
  { _id: false },
);

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    passwordChangedAt: Date,
    image: String,
    emailVerified: { type: Boolean, default: false },
    role: { type: String, enum: USER_ROLES, default: "donor", index: true },
    organization: String,
    phone: String,
    address: String,
    location: { type: pointSchema },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: true } },
);

userSchema.index({ location: "2dsphere" }, { sparse: true });
userSchema.virtual("ngoProfile", {
  ref: "NGOProfile",
  localField: "_id",
  foreignField: "user",
  justOne: true,
});

export type UserDoc = InferSchemaType<typeof userSchema>;
export const User: Model<UserDoc> = (models.User as Model<UserDoc>) || model<UserDoc>("User", userSchema);
