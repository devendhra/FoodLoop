import bcrypt from "bcryptjs";
import { z } from "zod";
import { clientKey, fail, handler, ok, parseBody, rateLimit } from "@/lib/api";
import { consumeAuthToken } from "@/lib/tokens";
import { User } from "@/models/User";

const schema = z.object({
  token: z.string().min(10).max(200),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

/** Complete a password reset with a valid token. Also marks the email verified — the link proves inbox access. */
export const POST = handler(async (req: Request) => {
  rateLimit(clientKey(req, "reset-password"), 10);
  const { token, password } = await parseBody(req, schema);

  const doc = await consumeAuthToken(token, "reset_password");
  if (!doc) return fail("This reset link is invalid or has expired", 400);

  await User.updateOne(
    { _id: doc.user },
    {
      $set: {
        passwordHash: await bcrypt.hash(password, 12),
        passwordChangedAt: new Date(),
        emailVerified: true,
      },
    },
  );
  return ok({ reset: true });
});
