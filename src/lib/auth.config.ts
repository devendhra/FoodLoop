import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/types";

/** Edge-safe base config (no database / Node-only imports). Used by proxy.ts. */
export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
  providers: [],
  callbacks: {
    session({ session, token }) {
      if (token.id) session.user.id = String(token.id);
      session.user.role = (token.role ?? "donor") as Role;
      return session;
    },
  },
} satisfies NextAuthConfig;
