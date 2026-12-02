import type { HydratedDocument, QueryFilter } from "mongoose";
import { handler, ok, requireUser } from "@/lib/api";
import { adminQuerySchema, escapeRegex, paginated, sortSpec, type AdminRequestRow } from "@/lib/admin";
import { REQUEST_STATUSES } from "@/lib/constants";
import { Donation, type DonationDoc } from "@/models/Donation";
import { RequestModel, type RequestDoc } from "@/models/Request";
import { User, type UserDoc } from "@/models/User";

export const GET = handler(async (req: Request) => {
  await requireUser(["admin"]);
  const query = adminQuerySchema.parse(Object.fromEntries(new URL(req.url).searchParams));

  const filter: QueryFilter<RequestDoc> = {};
  if (query.status && (REQUEST_STATUSES as readonly string[]).includes(query.status)) filter.status = query.status as RequestDoc["status"];

  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), "i");
    const [donationIds, ngoIds] = await Promise.all([
      Donation.find({ title: rx }).distinct("_id"),
      User.find({ role: "ngo", $or: [{ name: rx }, { organization: rx }] }).distinct("_id"),
    ]);
    filter.$or = [{ donation: { $in: donationIds } }, { ngo: { $in: ngoIds } }];
  }

  const [total, docs] = await Promise.all([
    RequestModel.countDocuments(filter),
    RequestModel.find(filter)
      .sort(sortSpec(query, ["status", "createdAt"], "createdAt"))
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .populate<{ donation: HydratedDocument<DonationDoc> }>("donation", "title")
      .populate<{ ngo: HydratedDocument<UserDoc> }>("ngo", "name organization"),
  ]);

  const items: AdminRequestRow[] = docs.map((r) => ({
    id: r.id,
    code: `REQ-${r.id.slice(-4).toUpperCase()}`,
    donation: r.donation?.title ?? "(deleted)",
    ngo: r.ngo?.organization ?? r.ngo?.name ?? "(deleted)",
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  }));
  return ok(paginated(items, total, query));
});
