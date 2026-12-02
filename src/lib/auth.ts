import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import type { Provider } from "next-auth/providers";
import bcrypt from "bcryptjs";
import { authConfig } from "./auth.config";
import { connectDB } from "./db";
import { loginSchema } from "./validators/auth";
import { User } from "@/models/User";

const providers: Provider[] = [
  Credentials({
    credentials: { email: {}, password: {} },
    async authorize(raw) {
      const parsed = loginSchema.safeParse(raw);
      if (!parsed.success) return null;
      await connectDB();
      const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).select("+passwordHash");
      if (!user?.passwordHash) return null;
      const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
      if (!valid) return null;
      return { id: user.id, name: user.name, email: user.email, image: user.image, role: user.role };
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(Google({ clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET }));
}
if (process.env.GITHUB_ID && process.env.GITHUB_SECRET) {
  providers.push(GitHub({ clientId: process.env.GITHUB_ID, clientSecret: process.env.GITHUB_SECRET }));
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === "credentials" || !user.email) return true;
      await connectDB();
      const existing = await User.findOne({ email: user.email.toLowerCase() });
      if (!existing) {
        await User.create({
          name: user.name ?? user.email.split("@")[0],
          email: user.email.toLowerCase(),
          image: user.image ?? undefined,
          role: "donor",
          // OAuth providers have already verified the email; donors need no admin review.
          isVerified: true,
          emailVerified: true,
        });
      } else if (!existing.emailVerified) {
        // Signing in with a verified provider proves inbox access for the matching email.
        await User.updateOne({ _id: existing._id }, { $set: { emailVerified: true } });
      }
      return true;
    },
    async jwt({ token, user, trigger }) {
      if (user || trigger === "update" || !token.id) {
        const email = (user?.email ?? token.email)?.toLowerCase();
        if (email) {
          await connectDB();
          const dbUser = await User.findOne({ email }).select("role image name");
          if (dbUser) {
            token.id = dbUser.id;
            token.role = dbUser.role;
            token.picture = dbUser.image ?? token.picture;
            token.name = dbUser.name;
          }
        }
      }
      return token;
    },
  },
});
