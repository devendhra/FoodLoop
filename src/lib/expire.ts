import { Donation } from "@/models/Donation";

/** Lazy expiry check: marks unclaimed donations past their expiry as "expired". Call before reading donations. */
export async function expireDonations(): Promise<number> {
  const res = await Donation.updateMany(
    { status: { $in: ["available", "requested"] }, expiresAt: { $lt: new Date() } },
    { $set: { status: "expired" } },
  );
  return res.modifiedCount;
}
