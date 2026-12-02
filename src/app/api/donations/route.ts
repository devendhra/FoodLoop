import type { QueryFilter } from "mongoose";
import { clientKey, handler, ok, parseBody, rateLimit, requireUser } from "@/lib/api";
import { expireDonations } from "@/lib/expire";
import { toDonationDTO } from "@/lib/serializers";
import { donationFormSchema, donationQuerySchema } from "@/lib/validators/donation";
import { Donation, type DonationDoc } from "@/models/Donation";
import type { UserDoc } from "@/models/User";
import type { HydratedDocument } from "mongoose";

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const GET = handler(async (req: Request) => {
  const user = await requireUser();
  const query = donationQuerySchema.parse(Object.fromEntries(new URL(req.url).searchParams));
  await expireDonations();

  const filter: QueryFilter<DonationDoc> = {};
  if (query.mine === "1") filter.donor = user.id;
  else {
    filter.status = "available";
    filter.expiresAt = { $gt: new Date() };
  }
  if (query.foodType) filter.foodType = query.foodType;
  if (query.category) filter.category = query.category;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ title: rx }, { pickupAddress: rx }, { description: rx }];
  }
  if (query.expiringWithinHours && query.mine !== "1") {
    filter.expiresAt = { $gt: new Date(), $lt: new Date(Date.now() + query.expiringWithinHours * 3_600_000) };
  }
  const near = query.lat !== undefined && query.lng !== undefined;
  if (near) {
    filter.location = {
      $near: { $geometry: { type: "Point", coordinates: [query.lng!, query.lat!] }, $maxDistance: query.radiusKm * 1000 },
    };
  }

  // $near cannot be combined with countDocuments, so use $geoWithin-equivalent count via $centerSphere.
  const countFilter: QueryFilter<DonationDoc> = { ...filter };
  if (near) {
    countFilter.location = { $geoWithin: { $centerSphere: [[query.lng!, query.lat!], query.radiusKm / 6378.1] } };
  }

  const [total, docs] = await Promise.all([
    Donation.countDocuments(countFilter),
    Donation.find(filter)
      .sort(near ? {} : { createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .populate<{ donor: HydratedDocument<UserDoc> }>("donor", "name organization isVerified"),
  ]);

  return ok({
    items: docs.map((d) => toDonationDTO(d, d.donor)),
    total,
    page: query.page,
    pages: Math.max(1, Math.ceil(total / query.limit)),
  });
});

export const POST = handler(async (req: Request) => {
  const user = await requireUser(["donor", "admin"]);
  rateLimit(clientKey(req, "donation:create", user.id), 10);
  const input = await parseBody(req, donationFormSchema);

  const donation = await Donation.create({
    donor: user.id,
    title: input.title,
    foodType: input.foodType,
    category: input.category,
    quantityMeals: input.quantityMeals,
    quantityKg: input.quantityKg,
    images: input.images,
    description: input.description,
    pickupAddress: input.pickupAddress,
    location: { type: "Point", coordinates: [input.location.lng, input.location.lat] },
    pickupWindowStart: new Date(input.pickupWindowStart),
    pickupWindowEnd: new Date(input.pickupWindowEnd),
    expiresAt: new Date(input.expiresAt),
  });

  return ok({ id: donation.id }, 201);
});
