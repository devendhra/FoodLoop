import { z } from "zod";
import { fail, handler, ok, parseBody } from "@/lib/api";
import { consumeAuthToken } from "@/lib/tokens";
import { User } from "@/models/User";

const schema = z.object({ token: z.string().min(10).max(200) });

/** Confirm an email-verification token. Public — the token itself is the credential. */
export const POST = handler(async (req: Request) => {
  const { token } = await parseBody(req, schema);
  const doc = await consumeAuthToken(token, "verify_email");
  if (!doc) return fail("This verification link is invalid or has expired", 400);

  await User.updateOne({ _id: doc.user }, { $set: { emailVerified: true } });
  return ok({ verified: true });
});
