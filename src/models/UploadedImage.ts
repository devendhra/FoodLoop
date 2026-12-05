import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const uploadedImageSchema = new Schema(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

export type UploadedImageDoc = InferSchemaType<typeof uploadedImageSchema>;
export const UploadedImage: Model<UploadedImageDoc> =
  (models.UploadedImage as Model<UploadedImageDoc>) || model<UploadedImageDoc>("UploadedImage", uploadedImageSchema);
