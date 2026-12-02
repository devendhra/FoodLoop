import { Types } from "mongoose";
import { IMPACT_ESTIMATES } from "@/lib/constants";
import { Donation } from "@/models/Donation";
import { RequestModel } from "@/models/Request";
import type { RequestStatus } from "@/types";

const DAY = 86_400_000;

export const growth = (cur: number, prev: number) => (prev === 0 ? (cur > 0 ? 100 : 0) : Math.round(((cur - prev) / prev) * 100));
export const kgFromMeals = (meals: number) => meals * IMPACT_ESTIMATES.KG_PER_MEAL;
export const co2FromKg = (kg: number) => kg * IMPACT_ESTIMATES.KG_CO2E_PER_KG_FOOD;

export const FOOD_HERO_LEVELS = [
  { level: 1, name: "Newcomer", min: 0 },
  { level: 2, name: "Community Supporter", min: 100 },
  { level: 3, name: "Food Hero", min: 500 },
  { level: 4, name: "Zero-Waste Champion", min: 2000 },
] as const;

export function heroLevel(meals: number) {
  const idx = FOOD_HERO_LEVELS.reduce((acc, l, i) => (meals >= l.min ? i : acc), 0);
  const current = FOOD_HERO_LEVELS[idx];
  const next = FOOD_HERO_LEVELS[idx + 1];
  return {
    level: current.level,
    name: current.name,
    nextTarget: next?.min ?? null,
    progress: next ? Math.min(100, Math.round(((meals - current.min) / (next.min - current.min)) * 100)) : 100,
  };
}

export async function donorDashboardStats(donorId: string) {
  const donor = new Types.ObjectId(donorId);
  const now = Date.now();
  const cur = new Date(now - 30 * DAY);
  const prev = new Date(now - 60 * DAY);
  const weeksStart = new Date(now - 28 * DAY);

  const [totals, recentCount, prevCount, recentMeals, prevMeals, weekly, myDonations] = await Promise.all([
    Donation.aggregate<{ _id: null; donations: number; meals: number; kg: number }>([
      { $match: { donor } },
      {
        $group: {
          _id: null,
          donations: { $sum: 1 },
          meals: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, "$quantityMeals", 0] } },
          kg: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, { $ifNull: ["$quantityKg", 0] }, 0] } },
        },
      },
    ]),
    Donation.countDocuments({ donor, createdAt: { $gte: cur } }),
    Donation.countDocuments({ donor, createdAt: { $gte: prev, $lt: cur } }),
    sumMeals(donor, cur, new Date(now)),
    sumMeals(donor, prev, cur),
    Donation.aggregate<{ _id: number; meals: number }>([
      { $match: { donor, createdAt: { $gte: weeksStart } } },
      {
        $group: {
          _id: { $floor: { $divide: [{ $subtract: [new Date(now), "$createdAt"] }, 7 * DAY] } },
          meals: { $sum: "$quantityMeals" },
        },
      },
    ]),
    Donation.find({ donor }).sort({ createdAt: -1 }).limit(5).select("title status createdAt quantityMeals"),
  ]);

  const t = totals[0] ?? { donations: 0, meals: 0, kg: 0 };
  const kg = t.kg > 0 ? t.kg : kgFromMeals(t.meals);
  const kgRecent = kgFromMeals(recentMeals);
  const kgPrev = kgFromMeals(prevMeals);

  const weekly4 = [3, 2, 1, 0].map((daysAgoBucket, i) => ({
    label: `Week ${i + 1}`,
    meals: weekly.find((w) => w._id === daysAgoBucket)?.meals ?? 0,
  }));

  const requests = await RequestModel.find({ donation: { $in: await Donation.find({ donor }).distinct("_id") } })
    .sort({ updatedAt: -1 })
    .limit(5)
    .populate<{ ngo: { name: string; organization?: string } }>("ngo", "name organization")
    .populate<{ donation: { title: string } }>("donation", "title");

  const activity = [
    ...myDonations.map((d) => ({
      id: `d-${d.id}`,
      kind: "donation" as const,
      text: `You listed "${d.title}"`,
      status: d.status as string,
      at: d.createdAt.toISOString(),
    })),
    ...requests.map((r) => ({
      id: `r-${r.id}`,
      kind: "request" as const,
      text: `${r.ngo.organization ?? r.ngo.name} — ${r.donation.title}`,
      status: r.status as RequestStatus,
      at: r.updatedAt.toISOString(),
    })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6);

  return {
    stats: {
      donationsMade: { value: t.donations, growth: growth(recentCount, prevCount) },
      mealsServed: { value: t.meals, growth: growth(recentMeals, prevMeals) },
      kgSaved: { value: Math.round(kg), growth: growth(kgRecent, kgPrev) },
      co2Reduced: { value: Math.round(co2FromKg(kg)), growth: growth(kgRecent, kgPrev) },
    },
    weekly: weekly4,
    hero: heroLevel(t.meals),
    activity,
  };
}

async function sumMeals(donor: Types.ObjectId, from: Date, to: Date) {
  const r = await Donation.aggregate<{ meals: number }>([
    { $match: { donor, createdAt: { $gte: from, $lt: to } } },
    { $group: { _id: null, meals: { $sum: "$quantityMeals" } } },
  ]);
  return r[0]?.meals ?? 0;
}

export type DonorDashboardStats = Awaited<ReturnType<typeof donorDashboardStats>>;
