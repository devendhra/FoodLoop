import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { ApiError, clientKey, handler, ok, parseBody, rateLimit, requireUser } from "@/lib/api";
import { REQUEST_STATUSES } from "@/lib/constants";
import { notify } from "@/lib/notify";
import { TIMESTAMP_FIELD } from "@/lib/request-transitions";
import { Donation } from "@/models/Donation";
import { RequestModel } from "@/models/Request";
import type { DonationStatus, RequestStatus } from "@/types";

const schema = z.object({ status: z.enum(REQUEST_STATUSES) });

const DONATION_FOR: Record<RequestStatus, DonationStatus> = {
  requested: "requested",
  accepted: "accepted",
  picked_up: "picked_up",
  completed: "completed",
  declined: "available",
};

/** Admin override of a request's status; keeps the donation status and timestamps in sync. */
export const PATCH = handler(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const admin = await requireUser(["admin"]);
  rateLimit(clientKey(req, "admin:write", admin.id), 60);
  const { id } = await params;
  if (!isValidObjectId(id)) throw new ApiError("Request not found", 404);
  const { status } = await parseBody(req, schema);

  const request = await RequestModel.findByIdAndUpdate(id, { $set: { status, [TIMESTAMP_FIELD[status]]: new Date() } }, { new: true });
  if (!request) throw new ApiError("Request not found", 404);

  const donation = await Donation.findByIdAndUpdate(request.donation, { $set: { status: DONATION_FOR[status] } }, { new: true });
  const message = `An admin set your request${donation ? ` for "${donation.title}"` : ""} to ${status.replace("_", " ")}`;
  await notify([
    { user: request.ngo, type: `request_${status}`, message, link: `/requests/${request.id}` },
    ...(donation ? [{ user: donation.donor, type: `request_${status}`, message, link: `/requests/${request.id}` }] : []),
  ]);
  return ok({ id: request.id, status: request.status });
});
