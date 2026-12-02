import { ApiError, clientKey, handler, ok, parseBody, rateLimit, requireUser } from "@/lib/api";
import { expireDonations } from "@/lib/expire";
import { notify } from "@/lib/notify";
import { POPULATE_REQUEST, toRequestDTO, type LeanRequest } from "@/lib/request-dto";
import { createRequestSchema } from "@/lib/validators/request";
import { Donation } from "@/models/Donation";
import { RequestModel } from "@/models/Request";
import { User } from "@/models/User";

export const GET = handler(async () => {
  const user = await requireUser();
  const filter =
    user.role === "admin"
      ? {}
      : user.role === "ngo"
        ? { ngo: user.id }
        : { donation: { $in: await Donation.find({ donor: user.id }).distinct("_id") } };

  const docs = await RequestModel.find(filter)
    .sort({ updatedAt: -1 })
    .limit(100)
    .populate(POPULATE_REQUEST)
    .lean<LeanRequest[]>();
  return ok(docs.map((r) => toRequestDTO(r, user.id, user.role === "admin")));
});

export const POST = handler(async (req: Request) => {
  const user = await requireUser(["ngo"]);
  rateLimit(clientKey(req, "request:create", user.id), 15);
  const input = await parseBody(req, createRequestSchema);

  const ngo = await User.findById(user.id).select("name organization isVerified");
  if (!ngo?.isVerified) throw new ApiError("Your NGO is awaiting admin verification", 403);

  await expireDonations();
  const claimed = await Donation.findOneAndUpdate(
    { _id: input.donationId, status: "available", expiresAt: { $gt: new Date() } },
    { $set: { status: "requested" } },
    { new: true },
  );
  if (!claimed) throw new ApiError("This donation is no longer available", 409);

  try {
    const request = await RequestModel.create({
      donation: claimed._id,
      ngo: user.id,
      note: input.note,
      deliveryMode: input.deliveryMode,
    });
    await notify({
      user: claimed.donor,
      type: "request_received",
      message: `${ngo.organization ?? ngo.name} requested "${claimed.title}"`,
      link: `/requests/${request.id}`,
    });
    return ok({ id: request.id, status: request.status }, 201);
  } catch (err) {
    await Donation.updateOne({ _id: claimed._id }, { $set: { status: "available" } });
    if (typeof err === "object" && err && "code" in err && err.code === 11000) {
      throw new ApiError("You have already requested this donation", 409);
    }
    throw err;
  }
});
