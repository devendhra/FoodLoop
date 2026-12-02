import { IMPACT_ESTIMATES } from "@/lib/constants";
import { co2FromKg } from "@/lib/stats";
import { Donation } from "@/models/Donation";
import { NGOProfile } from "@/models/NGOProfile";
import { User } from "@/models/User";

export interface PlatformImpact {
  mealsServed: number;
  kgSaved: number;
  co2Reduced: number;
  partnerNgos: number;
  donors: number;
  timeline: { label: string; kg: number }[];
  partners: { name: string; servesPeople: number }[];
  estimates: { kgPerMeal: number; kgCo2ePerKg: number };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const kgExpr = { $ifNull: ["$quantityKg", { $multiply: ["$quantityMeals", IMPACT_ESTIMATES.KG_PER_MEAL] }] };

export async function platformImpact(): Promise<PlatformImpact> {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));

  const [totals, monthly, partnerNgos, donors, ngoUsers] = await Promise.all([
    Donation.aggregate<{ meals: number; kg: number }>([
      { $match: { status: "completed" } },
      { $group: { _id: null, meals: { $sum: "$quantityMeals" }, kg: { $sum: kgExpr } } },
    ]),
    Donation.aggregate<{ _id: string; kg: number }>([
      { $match: { status: "completed", createdAt: { $gte: start } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, kg: { $sum: kgExpr } } },
    ]),
    User.countDocuments({ role: "ngo", isVerified: true }),
    User.countDocuments({ role: "donor" }),
    User.find({ role: "ngo", isVerified: true }).select("name organization").limit(6),
  ]);

  const profiles = await NGOProfile.find({ user: { $in: ngoUsers.map((u) => u._id) } }).select("user servesPeople");
  const kg = Math.round(totals[0]?.kg ?? 0);

  const timeline = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    return { label: MONTHS[d.getUTCMonth()], kg: Math.round(monthly.find((m) => m._id === key)?.kg ?? 0) };
  });

  return {
    mealsServed: totals[0]?.meals ?? 0,
    kgSaved: kg,
    co2Reduced: Math.round(co2FromKg(kg)),
    partnerNgos,
    donors,
    timeline,
    partners: ngoUsers.map((u) => ({
      name: u.organization ?? u.name,
      servesPeople: profiles.find((p) => p.user.equals(u._id))?.servesPeople ?? 0,
    })),
    estimates: { kgPerMeal: IMPACT_ESTIMATES.KG_PER_MEAL, kgCo2ePerKg: IMPACT_ESTIMATES.KG_CO2E_PER_KG_FOOD },
  };
}
