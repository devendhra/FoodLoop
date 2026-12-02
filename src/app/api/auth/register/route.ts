import bcrypt from "bcryptjs";
import { clientKey, fail, handler, ok, parseBody, rateLimit } from "@/lib/api";
import { appUrl, sendEmail } from "@/lib/email";
import { createAuthToken } from "@/lib/tokens";
import { registerSchema } from "@/lib/validators/auth";
import { User } from "@/models/User";
import { NGOProfile } from "@/models/NGOProfile";

export const POST = handler(async (req: Request) => {
  rateLimit(clientKey(req, "register"), 5);
  const input = await parseBody(req, registerSchema);

  if (await User.exists({ email: input.email })) return fail("An account with this email already exists", 409);

  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash: await bcrypt.hash(input.password, 12),
    role: input.role,
    organization: input.organization,
    // Donors face no approval gate, so they start verified; NGOs stay pending until an admin reviews them.
    isVerified: input.role === "donor",
  });

  if (input.role === "ngo") {
    await NGOProfile.create({
      user: user._id,
      registrationNumber: input.registrationNumber,
      serviceArea: input.serviceArea,
    });
  }

  // Email/password signups start unverified; send the confirmation link (failure never blocks signup).
  try {
    const token = await createAuthToken(user._id, "verify_email");
    const link = appUrl(`/verify-email?token=${token}`);
    await sendEmail({
      to: user.email,
      subject: "Verify your FoodLoop email",
      text: `Hi ${user.name},\n\nWelcome to FoodLoop! Confirm your email address to finish setting up your account:\n${link}\n\nThis link expires in 24 hours.`,
      html: `<p>Hi ${user.name},</p><p>Welcome to FoodLoop! Confirm your email address to finish setting up your account:</p><p><a href="${link}">Verify my email</a></p><p>This link expires in 24 hours.</p>`,
    });
  } catch (err) {
    console.error("Verification email failed:", err);
  }

  return ok({ id: user.id, email: user.email, role: user.role }, 201);
});
