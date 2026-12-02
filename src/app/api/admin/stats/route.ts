import { handler, ok, requireUser } from "@/lib/api";
import type { AdminPendingNgo, AdminStats } from "@/lib/admin";
import { expireDonations } from "@/lib/expire";
import { Donation } from "@/models/Donation";
import { NGOProfile } from "@/models/NGOProfile";
import { RequestModel } from "@/models/Request";
import { User } from "@/models/User";
import type { DonationStatus } from "@/types";

const WEEK = 7 * 86_400_000;
const WEEKS = 8;

/** Admin: platform-wide counts, a donation status breakdown, weekly donation volume and the NGO verification queue. */
export const GET = handler(async () => {
  await requireUser(["admin"]);
  await expireDonations();

  const now = Date.now();
  const boundaries = Array.from({ length: WEEKS + 1 }, (_, i) => new Date(now - (WEEKS - i) * WEEK));
  boundaries[WEEKS] = new Date(now + 1000);

  const [users, ngos, verifiedNgos, donations, requests, pendingNgos, byStatus, buckets, pendingProfiles] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "ngo" }),
    User.countDocuments({ role: "ngo", isVerified: true }),
    Donation.countDocuments(),
    RequestModel.countDocuments(),
    NGOProfile.countDocuments({ verificationStatus: "pending" }),
    Donation.aggregate<{ _id: DonationStatus; count: number }>([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Donation.aggregate<{ _id: Date | "other"; count: number; meals: number }>([
      { $bucket: { groupBy: "$createdAt", boundaries, default: "other", output: { count: { $sum: 1 }, meals: { $sum: "$quantityMeals" } } } },
    ]),
    NGOProfile.find({ verificationStatus: "pending" }).sort({ createdAt: 1 }).limit(12).populate<{ user: { _id: unknown; id: string; name: string; email: string; organization?: string } | null }>("user", "name email organization"),
  ]);

  const weekly = boundaries.slice(0, WEEKS).map((start) => {
    const b = buckets.find((x) => x._id !== "other" && new Date(x._id).getTime() === start.getTime());
    return {
      label: start.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }),
      donations: b?.count ?? 0,
      meals: b?.meals ?? 0,
    };
  });

  const queue: AdminPendingNgo[] = pendingProfiles.flatMap((p) =>
    p.user
      ? [
          {
            id: p.user.id,
            name: p.user.name,
            organization: p.user.organization ?? undefined,
            email: p.user.email,
            registrationNumber: p.registrationNumber,
            serviceArea: p.serviceArea,
            servesPeople: p.servesPeople,
            createdAt: p.createdAt.toISOString(),
          },
        ]
      : [],
  );

  const data: AdminStats = {
    totals: { users, ngos, verifiedNgos, donations, requests, pendingNgos },
    donationsByStatus: byStatus.map((s) => ({ status: s._id, count: s.count })),
    weekly,
    pendingNgos: queue,
  };
  return ok(data);
});
