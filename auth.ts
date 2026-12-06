import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";
import { authConfig, type Role } from "@/auth.config";

// GitHub OAuth is optional: it is only switched on when both keys are in .env
export const githubEnabled = Boolean(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: { type: "email" }, password: { type: "password" } },
      // Runs on the server only. Returns the user, or null for a wrong email/password.
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) throw new CredentialsSignin();
        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({
          where: { email },
          select: { id: true, name: true, email: true, role: true, passwordHash: true },
        });
        // OAuth-only accounts have no password hash
        if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) return null;

        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
    ...(githubEnabled ? [GitHub] : []),
  ],
  callbacks: {
    ...authConfig.callbacks,

    // OAuth: create (or find) our own User row so the account has a role in the database
    async signIn({ user, account }) {
      if (account?.provider !== "github") return true;
      if (!user.email) return false;
      const email = user.email.toLowerCase();
      await prisma.user.upsert({
        where: { email },
        update: {},
        create: { email, name: user.name || email.split("@")[0], image: user.image ?? null, role: "USER" },
      });
      return true;
    },

    // Runs when the JWT is created (sign-in) - store our DB id and role in it
    async jwt({ token, user, account }) {
      if (account?.provider === "github" && user?.email) {
        const db = await prisma.user.findUnique({
          where: { email: user.email.toLowerCase() },
          select: { id: true, role: true },
        });
        if (db) {
          token.sub = db.id;
          token.role = db.role;
        }
      } else if (user) {
        token.sub = user.id;
        token.role = (user as { role?: Role }).role ?? "USER";
      }
      return token;
    },
  },
});
