import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { REQUEST_STATUSES } from "@/lib/constants";

const requestSchema = new Schema(
  {
    donation: { type: Schema.Types.ObjectId, ref: "Donation", required: true, index: true },
    ngo: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: REQUEST_STATUSES, default: "requested", index: true },
    note: String,
    deliveryMode: { type: String, enum: ["pickup", "delivery"], default: "pickup" },
    requestedAt: { type: Date, default: Date.now },
    acceptedAt: Date,
    /** 6-digit handover code generated on accept; shown to the NGO, required from whoever marks pickup. */
    pickupOtp: { type: String },
    pickedUpAt: Date,
    completedAt: Date,
    declinedAt: Date,
  },
  { timestamps: true },
);

requestSchema.index({ donation: 1, ngo: 1 }, { unique: true });

export type RequestDoc = InferSchemaType<typeof requestSchema>;
export const RequestModel: Model<RequestDoc> =
  (models.Request as Model<RequestDoc>) || model<RequestDoc>("Request", requestSchema);
