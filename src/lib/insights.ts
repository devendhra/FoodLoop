import { INSIGHTS_TZ_OFFSET_MINUTES } from "@/lib/constants";

const DAY = 86_400_000;
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export interface SurplusRow {
  meals: number;
  status: string;
  createdAt: Date;
}

export interface Insights {
  hasData: boolean;
  totalMeals: number;
  windowDays: number;
  weekly: { label: string; meals: number }[];
  weekdayAverages: { day: string; avg: number; weekend: boolean }[];
  predictedWeekend: { meals: number; saturday: number; sunday: number; changePct: number | null };
  reductionPotential: { pct: number; expiredMeals: number; totalMeals: number };
  recommendation: { title: string; body: string };
  methodology: string;
}

/** Local (IST) day index: whole days since epoch after applying the timezone offset. */
const dayIndex = (ms: number) => Math.floor((ms + INSIGHTS_TZ_OFFSET_MINUTES * 60_000) / DAY);
const weekdayOf = (idx: number) => (idx + 4) % 7; // epoch day 0 was a Thursday

const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Moving average by weekday over the last occurrences of each weekday within the window
 * (one value per week of window, capped at 4). Days with no listed surplus count as 0.
 * Prediction for next weekend = avg(Sat) + avg(Sun).
 */
export function computeInsights(rows: SurplusRow[], now = Date.now(), windowDays = 28): Insights {
  const today = dayIndex(now);
  const perDay = new Map<number, number>();
  for (const r of rows) {
    const idx = dayIndex(r.createdAt.getTime());
    if (today - idx < 0 || today - idx >= windowDays) continue;
    perDay.set(idx, (perDay.get(idx) ?? 0) + r.meals);
  }

  const occurrences = Math.min(4, Math.max(1, Math.floor(windowDays / 7)));
  const byWeekday: number[][] = Array.from({ length: 7 }, () => []);
  for (let back = 0; back < windowDays; back++) {
    const idx = today - back;
    const list = byWeekday[weekdayOf(idx)];
    if (list.length < occurrences) list.push(perDay.get(idx) ?? 0);
  }
  const avg = byWeekday.map((v) => v.reduce((a, b) => a + b, 0) / v.length);

  const bucketCount = Math.ceil(windowDays / 7);
  const weekly = Array.from({ length: bucketCount }, (_, i) => {
    const bucket = bucketCount - 1 - i; // oldest first
    let meals = 0;
    for (const [idx, m] of perDay) if (Math.floor((today - idx) / 7) === bucket) meals += m;
    return { label: `Week ${i + 1}`, meals };
  });

  const inWindow = rows.filter((r) => today - dayIndex(r.createdAt.getTime()) < windowDays);
  const totalMeals = inWindow.reduce((n, r) => n + r.meals, 0);
  const expiredMeals = inWindow.filter((r) => r.status === "expired").reduce((n, r) => n + r.meals, 0);
  const reductionPct = totalMeals ? Math.round((expiredMeals / totalMeals) * 100) : 0;

  const saturday = Math.round(avg[6]);
  const sunday = Math.round(avg[0]);
  const predicted = saturday + sunday;

  // Last completed weekend: the most recent Sunday (on or before today) and the Saturday before it.
  const lastSun = [...Array(7).keys()].map((b) => today - b).find((i) => weekdayOf(i) === 0) ?? today;
  const lastWeekend = (perDay.get(lastSun) ?? 0) + (perDay.get(lastSun - 1) ?? 0);
  const changePct = lastWeekend > 0 ? Math.round(((predicted - lastWeekend) / lastWeekend) * 100) : null;

  const weekdayAverages = WEEKDAYS.map((day, i) => ({ day, avg: round1(avg[i]), weekend: i === 0 || i === 6 }));
  const ordered = [1, 2, 3, 4, 5, 6, 0].map((i) => weekdayAverages[i]);

  const weekendShare = totalMeals ? (avg[6] + avg[0]) / avg.reduce((a, b) => a + b, 0) : 0;
  const peak = [...weekdayAverages].sort((a, b) => b.avg - a.avg)[0];

  let recommendation: Insights["recommendation"];
  if (!totalMeals) {
    recommendation = {
      title: "Not enough data yet",
      body: "List a few surplus donations and we will start spotting patterns in when you have the most surplus.",
    };
  } else if (weekendShare >= 0.4) {
    recommendation = {
      title: "Weekend surplus pattern",
      body: `You usually have surplus on weekends (about ${Math.round(weekendShare * 100)}% of your listed meals). Consider reducing preparation by ~${Math.max(reductionPct, 10)}% and pre-arranging NGO pickups for Saturday and Sunday.`,
    };
  } else {
    recommendation = {
      title: `${peak.day} is your busiest surplus day`,
      body: `Your surplus peaks on ${peak.day} (about ${Math.round(peak.avg)} meals). Plan an NGO pickup window early that day so food is collected well before it expires.`,
    };
  }
  if (reductionPct >= 20) {
    recommendation.body += ` ${reductionPct}% of your listed meals expired unclaimed, so shorter pickup windows near your usual NGOs could help.`;
  }

  return {
    hasData: totalMeals > 0,
    totalMeals,
    windowDays,
    weekly,
    weekdayAverages: ordered,
    predictedWeekend: { meals: predicted, saturday, sunday, changePct },
    reductionPotential: { pct: reductionPct, expiredMeals, totalMeals },
    recommendation,
    methodology: `Beta. Predictions use a simple moving average: for each weekday we average the meals you listed on that weekday over its last ${occurrences} occurrence${occurrences === 1 ? "" : "s"} within the last ${windowDays} days (days without listings count as 0). Next weekend = average Saturday + average Sunday. Waste-reduction potential is the share of listed meals that expired unclaimed in the same window. No machine learning is involved.`,
  };
}
