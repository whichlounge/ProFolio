import type { NextAuthConfig } from "next-auth";

export type Role = "USER" | "RECRUITER" | "ADMIN";

// Where each role lands after login (and when a logged-in user opens /login or /register)
export function homeFor(role?: string) {
  if (role === "ADMIN") return "/admin";
  if (role === "RECRUITER") return "/recruiter";
  return "/dashboard";
}

// Shared Auth.js settings with NO database / bcrypt imports, so proxy.ts can use it cheaply.
// Providers that need the DB are added in auth.ts.
export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 }, // 7 days
  providers: [],
  callbacks: {
    // copy id + role from the JWT into the session object
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      session.user.role = (token.role as Role) ?? "USER";
      return session;
    },
  },
} satisfies NextAuthConfig;
