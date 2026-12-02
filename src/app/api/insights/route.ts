import { handler, ok, requireUser } from "@/lib/api";
import { computeInsights } from "@/lib/insights";
import { Donation } from "@/models/Donation";

const WINDOWS = new Set([7, 14, 28, 90]);

/** Surplus insights for the signed-in donor (admins see platform-wide data). `?days=` picks the window. */
export const GET = handler(async (req: Request) => {
  const user = await requireUser(["donor", "admin"]);
  const daysParam = Number(new URL(req.url).searchParams.get("days"));
  const days = WINDOWS.has(daysParam) ? daysParam : 28;
  const since = new Date(Date.now() - (days + 1) * 86_400_000);
  const docs = await Donation.find({ createdAt: { $gte: since }, ...(user.role === "admin" ? {} : { donor: user.id }) }).select(
    "quantityMeals status createdAt",
  );
  return ok(computeInsights(docs.map((d) => ({ meals: d.quantityMeals, status: d.status, createdAt: d.createdAt })), Date.now(), days));
});
