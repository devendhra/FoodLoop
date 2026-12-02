import type { QueryFilter } from "mongoose";
import { handler, ok, requireUser } from "@/lib/api";
import { adminQuerySchema, escapeRegex, paginated, sortSpec, type AdminUserRow } from "@/lib/admin";
import { NGOProfile } from "@/models/NGOProfile";
import { User, type UserDoc } from "@/models/User";

export const GET = handler(async (req: Request) => {
  await requireUser(["admin"]);
  const query = adminQuerySchema.parse(Object.fromEntries(new URL(req.url).searchParams));

  const filter: QueryFilter<UserDoc> = {};
  if (query.role) filter.role = query.role;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), "i");
    filter.$or = [{ name: rx }, { email: rx }, { organization: rx }];
  }

  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter)
      .sort(sortSpec(query, ["name", "email", "role", "createdAt", "isVerified"], "createdAt"))
      .skip((query.page - 1) * query.limit)
      .limit(query.limit),
  ]);
  const profiles = await NGOProfile.find({ user: { $in: users.map((u) => u._id) } }).select("user verificationStatus");

  const items: AdminUserRow[] = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    organization: u.organization ?? undefined,
    isVerified: u.isVerified,
    verification: profiles.find((p) => p.user.equals(u._id))?.verificationStatus,
    createdAt: u.createdAt.toISOString(),
  }));
  return ok(paginated(items, total, query));
});
