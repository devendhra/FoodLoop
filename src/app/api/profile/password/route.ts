import bcrypt from "bcryptjs";
import { z } from "zod";
import { ApiError, clientKey, handler, ok, parseBody, rateLimit, requireUser } from "@/lib/api";
import { User } from "@/models/User";

const schema = z
  .object({
    currentPassword: z.string().optional(),
    newPassword: z.string().min(8, "Password must be at least 8 characters").max(72),
  })
  .refine((v) => !v.currentPassword || v.currentPassword.length > 0, { message: "Current password is required" });

/** Change the signed-in user's password. OAuth-only accounts (no password yet) can set one without the current password. */
export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  rateLimit(clientKey(req, "password", user.id), 5);
  const { currentPassword, newPassword } = await parseBody(req, schema);

  const doc = await User.findById(user.id).select("+passwordHash");
  if (!doc) throw new ApiError("User not found", 404);

  if (doc.passwordHash) {
    if (!currentPassword) throw new ApiError("Enter your current password", 400);
    const match = await bcrypt.compare(currentPassword, doc.passwordHash);
    if (!match) throw new ApiError("Current password is incorrect", 400);
  }

  doc.passwordHash = await bcrypt.hash(newPassword, 12);
  doc.passwordChangedAt = new Date();
  await doc.save();
  return ok({ updated: true });
});
