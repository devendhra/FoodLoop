import { handler, ok, requireUser } from "@/lib/api";
import { expireDonations } from "@/lib/expire";
import { donorDashboardStats } from "@/lib/stats";

export const GET = handler(async () => {
  const user = await requireUser(["donor", "admin"]);
  await expireDonations();
  return ok({ name: user.name ?? "there", ...(await donorDashboardStats(user.id)) });
});
