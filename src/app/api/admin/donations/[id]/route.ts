import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { ApiError, clientKey, handler, ok, parseBody, rateLimit, requireUser } from "@/lib/api";
import { DONATION_STATUSES } from "@/lib/constants";
import { notify } from "@/lib/notify";
import { Donation } from "@/models/Donation";

const schema = z.object({ status: z.enum(DONATION_STATUSES) });

/** Admin override of a donation's status. */
export const PATCH = handler(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const admin = await requireUser(["admin"]);
  rateLimit(clientKey(req, "admin:write", admin.id), 60);
  const { id } = await params;
  if (!isValidObjectId(id)) throw new ApiError("Donation not found", 404);
  const { status } = await parseBody(req, schema);

  const donation = await Donation.findByIdAndUpdate(id, { $set: { status } }, { new: true });
  if (!donation) throw new ApiError("Donation not found", 404);
  await notify({ user: donation.donor, type: "donation_status", message: `An admin set "${donation.title}" to ${status.replace("_", " ")}`, link: "/dashboard" });
  return ok({ id: donation.id, status: donation.status });
});
