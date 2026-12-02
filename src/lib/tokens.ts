import { createHash, randomBytes } from "node:crypto";
import type { Types } from "mongoose";
import { AuthToken } from "@/models/AuthToken";

export type TokenPurpose = "verify_email" | "reset_password";

const TTL_MS: Record<TokenPurpose, number> = {
  verify_email: 24 * 3_600_000, // 24h
  reset_password: 60 * 60_000, // 1h
};

export const hashToken = (raw: string) => createHash("sha256").update(raw).digest("hex");

/** Creates a single-use token, invalidating any previous tokens of the same purpose for the user. */
export async function createAuthToken(userId: Types.ObjectId | string, purpose: TokenPurpose) {
  const raw = randomBytes(32).toString("hex");
  await AuthToken.deleteMany({ user: userId, purpose });
  await AuthToken.create({
    user: userId,
    purpose,
    tokenHash: hashToken(raw),
    expiresAt: new Date(Date.now() + TTL_MS[purpose]),
  });
  return raw;
}

/** Returns the token doc when the raw token is valid (exists, unexpired — TTL index also cleans up). */
export async function consumeAuthToken(raw: string, purpose: TokenPurpose) {
  const doc = await AuthToken.findOneAndDelete({ tokenHash: hashToken(raw), purpose, expiresAt: { $gt: new Date() } });
  return doc;
}
