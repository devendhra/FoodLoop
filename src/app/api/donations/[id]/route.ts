import { isValidObjectId, type HydratedDocument } from "mongoose";
import { ApiError, clientKey, handler, ok, rateLimit, requireUser } from "@/lib/api";
import { expireDonations } from "@/lib/expire";
import { toDonationDTO } from "@/lib/serializers";
import { Donation } from "@/models/Donation";
import type { UserDoc } from "@/models/User";

interface Ctx {
  params: Promise<{ id: string }>;
}

async function load(id: string) {
  if (!isValidObjectId(id)) throw new ApiError("Donation not found", 404);
  await expireDonations();
  const donation = await Donation.findById(id).populate<{ donor: HydratedDocument<UserDoc> }>(
    "donor",
    "name organization isVerified",
  );
  if (!donation) throw new ApiError("Donation not found", 404);
  return donation;
}

export const GET = handler(async (_req: Request, { params }: Ctx) => {
  await requireUser();
  const d = await load((await params).id);
  return ok(toDonationDTO(d, d.donor));
});

/** Donors (or admins) can cancel a donation that is not yet picked up. */
export const DELETE = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser(["donor", "admin"]);
  rateLimit(clientKey(req, "donation:cancel", user.id), 20);
  const d = await load((await params).id);
  if (user.role !== "admin" && d.donor.id !== user.id) throw new ApiError("Forbidden", 403);
  if (!["available", "requested", "accepted"].includes(d.status)) throw new ApiError("This donation can no longer be cancelled", 409);
  d.status = "cancelled";
  await d.save();
  return ok({ id: d.id, status: d.status });
});
