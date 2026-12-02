import { ApiError, clientKey, handler, ok, rateLimit, requireUser } from "@/lib/api";
import { appUrl, sendEmail } from "@/lib/email";
import { createAuthToken } from "@/lib/tokens";
import { User } from "@/models/User";

/** Send (or resend) the email-verification link to the signed-in user. */
export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  rateLimit(clientKey(req, "verify-email", user.id), 5);

  const doc = await User.findById(user.id);
  if (!doc) throw new ApiError("User not found", 404);
  if (doc.emailVerified) return ok({ sent: true, alreadyVerified: true });

  const token = await createAuthToken(doc._id, "verify_email");
  const link = appUrl(`/verify-email?token=${token}`);
  await sendEmail({
    to: doc.email,
    subject: "Verify your FoodLoop email",
    text: `Hi ${doc.name},\n\nConfirm your email address to finish setting up your FoodLoop account:\n${link}\n\nThis link expires in 24 hours. If you didn't create this account, ignore this email.`,
    html: `<p>Hi ${doc.name},</p><p>Confirm your email address to finish setting up your FoodLoop account:</p><p><a href="${link}">Verify my email</a></p><p>This link expires in 24 hours. If you didn't create this account, ignore this email.</p>`,
  });
  return ok({ sent: true });
});
