import { z } from "zod";
import { clientKey, handler, ok, parseBody, rateLimit } from "@/lib/api";
import { appUrl, sendEmail } from "@/lib/email";
import { createAuthToken } from "@/lib/tokens";
import { User } from "@/models/User";

const schema = z.object({ email: z.email("Enter a valid email") });

/**
 * Start a password reset. Always returns success so the endpoint can't be used
 * to enumerate accounts; the email is only sent when the account exists.
 */
export const POST = handler(async (req: Request) => {
  rateLimit(clientKey(req, "forgot-password"), 5);
  const { email } = await parseBody(req, schema);

  const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
  if (user) {
    const token = await createAuthToken(user._id, "reset_password");
    const link = appUrl(`/reset-password?token=${token}`);
    await sendEmail({
      to: user.email,
      subject: "Reset your FoodLoop password",
      text: `Hi ${user.name},\n\nReset your FoodLoop password here:\n${link}\n\nThis link expires in 1 hour. If you didn't request this, ignore this email — your password stays unchanged.`,
      html: `<p>Hi ${user.name},</p><p>Reset your FoodLoop password:</p><p><a href="${link}">Reset password</a></p><p>This link expires in 1 hour. If you didn't request this, ignore this email — your password stays unchanged.</p>`,
    });
  }
  return ok({ sent: true });
});
