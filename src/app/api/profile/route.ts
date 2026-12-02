import { ApiError, clientKey, handler, ok, parseBody, rateLimit, requireUser } from "@/lib/api";
import { profileSchema, type ProfileDTO } from "@/lib/validators/profile";
import { NGOProfile } from "@/models/NGOProfile";
import { User } from "@/models/User";

async function load(userId: string): Promise<ProfileDTO> {
  const user = await User.findById(userId).select("+passwordHash");
  if (!user) throw new ApiError("User not found", 404);
  const ngo = user.role === "ngo" ? await NGOProfile.findOne({ user: user._id }) : null;
  const coords = user.location?.coordinates;
  return {
    name: user.name,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
    emailVerified: user.emailVerified,
    hasPassword: !!user.passwordHash,
    image: user.image ?? undefined,
    organization: user.organization ?? undefined,
    phone: user.phone ?? undefined,
    address: user.address ?? undefined,
    location: coords?.length === 2 ? { lng: coords[0], lat: coords[1] } : undefined,
    servesPeople: ngo?.servesPeople,
    serviceArea: ngo?.serviceArea,
    registrationNumber: ngo?.registrationNumber,
    verification: ngo?.verificationStatus,
  };
}

export const GET = handler(async () => {
  const user = await requireUser();
  return ok(await load(user.id));
});

export const PATCH = handler(async (req: Request) => {
  const user = await requireUser();
  rateLimit(clientKey(req, "profile", user.id), 20);
  const input = await parseBody(req, profileSchema);

  const set: Record<string, unknown> = {
    name: input.name,
    organization: input.organization,
    phone: input.phone,
    address: input.address,
    image: input.image ?? null,
  };
  if (input.location) set.location = { type: "Point", coordinates: [input.location.lng, input.location.lat] };
  await User.updateOne({ _id: user.id }, { $set: set });

  if (user.role === "ngo") {
    await NGOProfile.updateOne(
      { user: user.id },
      { $set: { servesPeople: input.servesPeople ?? 0, ...(input.serviceArea && { serviceArea: input.serviceArea }), ...(input.registrationNumber && { registrationNumber: input.registrationNumber }) } },
    );
  }
  return ok(await load(user.id));
});
