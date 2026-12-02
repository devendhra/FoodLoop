import { Types } from "mongoose";
import { handler, ok, requireUser } from "@/lib/api";
import { expireDonations } from "@/lib/expire";
import { co2FromKg, growth, kgFromMeals } from "@/lib/stats";
import { NGOProfile } from "@/models/NGOProfile";
import { RequestModel } from "@/models/Request";
import { User } from "@/models/User";

const DAY = 86_400_000;

interface Row {
  _id: string;
  count: number;
  meals: number;
  kg: number;
}

export const GET = handler(async () => {
  const user = await requireUser(["ngo"]);
  await expireDonations();
  const ngo = new Types.ObjectId(user.id);
  const now = Date.now();
  const cur = new Date(now - 30 * DAY);
  const prev = new Date(now - 60 * DAY);

  const byStatus = (match: object) =>
    RequestModel.aggregate<Row>([
      { $match: { ngo, ...match } },
      { $lookup: { from: "donations", localField: "donation", foreignField: "_id", as: "d" } },
      { $unwind: "$d" },
      { $group: { _id: "$status", count: { $sum: 1 }, meals: { $sum: "$d.quantityMeals" }, kg: { $sum: { $ifNull: ["$d.quantityKg", 0] } } } },
    ]);

  const [all, recent, previous, profile, me] = await Promise.all([
    byStatus({}),
    byStatus({ requestedAt: { $gte: cur } }),
    byStatus({ requestedAt: { $gte: prev, $lt: cur } }),
    NGOProfile.findOne({ user: ngo }),
    User.findById(ngo).select("location isVerified"),
  ]);

  const get = (rows: Row[], s: string) => rows.find((r) => r._id === s);
  const total = (rows: Row[]) => rows.reduce((n, r) => n + r.count, 0);
  const received = get(all, "completed");
  const kg = received && received.kg > 0 ? received.kg : kgFromMeals(received?.meals ?? 0);
  const [lng, lat] = me?.location?.coordinates ?? [];

  return ok({
    stats: {
      requestsMade: { value: total(all), growth: growth(total(recent), total(previous)) },
      pending: { value: get(all, "requested")?.count ?? 0 },
      inProgress: { value: (get(all, "accepted")?.count ?? 0) + (get(all, "picked_up")?.count ?? 0) },
      mealsReceived: {
        value: received?.meals ?? 0,
        growth: growth(get(recent, "completed")?.meals ?? 0, get(previous, "completed")?.meals ?? 0),
      },
      kgReceived: { value: Math.round(kg) },
      co2Avoided: { value: Math.round(co2FromKg(kg)) },
    },
    servesPeople: profile?.servesPeople ?? 0,
    verification: profile?.verificationStatus ?? (me?.isVerified ? "verified" : "pending"),
    location: lat !== undefined && lng !== undefined ? { lat, lng } : null,
  });
});
