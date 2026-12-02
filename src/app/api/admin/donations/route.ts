import type { HydratedDocument, QueryFilter } from "mongoose";
import { handler, ok, requireUser } from "@/lib/api";
import { adminQuerySchema, escapeRegex, paginated, sortSpec, type AdminDonationRow } from "@/lib/admin";
import { DONATION_STATUSES } from "@/lib/constants";
import { expireDonations } from "@/lib/expire";
import { Donation, type DonationDoc } from "@/models/Donation";
import type { UserDoc } from "@/models/User";

export const GET = handler(async (req: Request) => {
  await requireUser(["admin"]);
  const query = adminQuerySchema.parse(Object.fromEntries(new URL(req.url).searchParams));
  await expireDonations();

  const filter: QueryFilter<DonationDoc> = {};
  if (query.status && (DONATION_STATUSES as readonly string[]).includes(query.status)) filter.status = query.status as DonationDoc["status"];
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ title: rx }, { pickupAddress: rx }];
  }

  const [total, docs] = await Promise.all([
    Donation.countDocuments(filter),
    Donation.find(filter)
      .sort(sortSpec(query, ["title", "quantityMeals", "status", "expiresAt", "createdAt"], "createdAt"))
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .populate<{ donor: HydratedDocument<UserDoc> }>("donor", "name organization"),
  ]);

  const items: AdminDonationRow[] = docs.map((d) => ({
    id: d.id,
    title: d.title,
    donor: d.donor.organization ?? d.donor.name,
    quantityMeals: d.quantityMeals,
    status: d.status,
    expiresAt: d.expiresAt.toISOString(),
    createdAt: d.createdAt.toISOString(),
  }));
  return ok(paginated(items, total, query));
});
