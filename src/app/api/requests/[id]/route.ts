import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { ApiError, clientKey, handler, ok, parseBody, rateLimit, requireUser } from "@/lib/api";
import { notify } from "@/lib/notify";
import { POPULATE_REQUEST, toRequestDTO, type LeanRequest } from "@/lib/request-dto";
import { TIMESTAMP_FIELD, TRANSITIONS, type Party } from "@/lib/request-transitions";
import { Donation } from "@/models/Donation";
import { RequestModel } from "@/models/Request";
import type { SessionUser } from "@/types";

interface Ctx {
  params: Promise<{ id: string }>;
}

const actionSchema = z.object({
  action: z.enum(["accept", "decline", "withdraw", "pick_up", "complete"]),
  otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit pickup code").optional(),
});

async function loadFor(id: string, user: SessionUser) {
  if (!isValidObjectId(id)) throw new ApiError("Request not found", 404);
  const r = await RequestModel.findById(id).populate(POPULATE_REQUEST).lean<LeanRequest>();
  if (!r) throw new ApiError("Request not found", 404);
  let party: Party | null = null;
  if (user.role === "admin") party = "admin";
  else if (r.donation.donor._id.toString() === user.id) party = "donor";
  else if (r.ngo._id.toString() === user.id) party = "ngo";
  if (!party) throw new ApiError("Request not found", 404);
  return { r, party };
}

export const GET = handler(async (_req: Request, { params }: Ctx) => {
  const user = await requireUser();
  const { r } = await loadFor((await params).id, user);
  return ok(toRequestDTO(r, user.id, user.role === "admin"));
});

export const PATCH = handler(async (req: Request, { params }: Ctx) => {
  const user = await requireUser();
  rateLimit(clientKey(req, "request:update", user.id), 30);
  const { action, otp } = await parseBody(req, actionSchema);
  const { r, party } = await loadFor((await params).id, user);
  const t = TRANSITIONS[action];

  if (!t.by.includes(party)) throw new ApiError("You are not allowed to perform this action", 403);
  if (r.status !== t.from) throw new ApiError(`Cannot ${t.label.toLowerCase()} a request that is ${r.status.replace("_", " ")}`, 409);

  // Pickup proof: whoever marks picked_up must supply the handover code generated on acceptance
  // (shown to the NGO, shared with the donor in person). Admins may override without it.
  if (action === "pick_up" && party !== "admin" && r.pickupOtp && otp !== r.pickupOtp) {
    throw new ApiError("Incorrect pickup code — check the code shown by the other party", 400);
  }

  const update: Record<string, unknown> = {
    $set: { status: t.to, [TIMESTAMP_FIELD[t.to]]: new Date() },
  };
  if (action === "accept") {
    (update.$set as Record<string, unknown>).pickupOtp = String(Math.floor(100000 + Math.random() * 900000));
  }
  if (action === "pick_up") update.$unset = { pickupOtp: 1 };

  const updated = await RequestModel.findOneAndUpdate({ _id: r._id, status: t.from }, update, { new: true });
  if (!updated) throw new ApiError("This request was just updated by someone else. Refresh and try again.", 409);

  const donation = await Donation.findById(r.donation._id);
  if (donation) {
    donation.status = t.to === "declined" && donation.expiresAt < new Date() ? "expired" : t.donationStatus;
    await donation.save();
  }

  const title = r.donation.title;
  const ngoName = r.ngo.organization ?? r.ngo.name;
  const donorName = r.donation.donor.organization ?? r.donation.donor.name;
  const link = `/requests/${r._id.toString()}`;
  const messages: Record<typeof action, { to: "donor" | "ngo"; message: string }[]> = {
    accept: [{ to: "ngo", message: `${donorName} accepted your request for "${title}". Their contact details are now on the request page.` }],
    decline: [{ to: "ngo", message: `${donorName} declined your request for "${title}"` }],
    withdraw: [{ to: "donor", message: `${ngoName} withdrew their request for "${title}"` }],
    pick_up: [
      { to: "donor", message: `"${title}" was picked up by ${ngoName}` },
      { to: "ngo", message: `"${title}" is marked as picked up` },
    ],
    complete: [
      { to: "donor", message: `Your donation "${title}" was delivered. Thank you!` },
      { to: "ngo", message: `"${title}" is marked as completed` },
    ],
  };
  const actorParty = party === "admin" ? null : party;
  await notify(
    messages[action]
      .filter((m) => m.to !== actorParty)
      .map((m) => ({
        user: m.to === "donor" ? r.donation.donor._id : r.ngo._id,
        type: `request_${t.to}`,
        message: m.message,
        link,
      })),
  );

  const fresh = await RequestModel.findById(r._id).populate(POPULATE_REQUEST).lean<LeanRequest>();
  return ok(toRequestDTO(fresh ?? r, user.id, user.role === "admin"));
});
