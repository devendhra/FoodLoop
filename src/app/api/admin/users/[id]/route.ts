import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { ApiError, clientKey, handler, ok, parseBody, rateLimit, requireUser } from "@/lib/api";
import { notify } from "@/lib/notify";
import { NGOProfile } from "@/models/NGOProfile";
import { User } from "@/models/User";

const schema = z.object({ verification: z.enum(["pending", "verified", "rejected"]) });

/** Admin: set verification state for a user (updates NGO profile status for NGOs). */
export const PATCH = handler(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const admin = await requireUser(["admin"]);
  rateLimit(clientKey(req, "admin:write", admin.id), 60);
  const { id } = await params;
  if (!isValidObjectId(id)) throw new ApiError("User not found", 404);
  const { verification } = await parseBody(req, schema);

  const user = await User.findByIdAndUpdate(id, { $set: { isVerified: verification === "verified" } }, { new: true });
  if (!user) throw new ApiError("User not found", 404);
  if (user.role === "ngo") await NGOProfile.updateOne({ user: user._id }, { $set: { verificationStatus: verification } });

  if (verification !== "pending") {
    await notify({
      user: user._id,
      type: `verification_${verification}`,
      message: verification === "verified" ? "Your account has been verified. You can now request food." : "Your verification request was not approved.",
      link: "/profile",
    });
  }
  return ok({ id: user.id, verification });
});
