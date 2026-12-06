import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { prisma } from "@/lib/prisma";
import { firstError, loginSchema, registerSchema } from "@/lib/validation";
import type { Role } from "@/auth.config";

type AuthUser = { id: string; name: string; email: string; role: Role };
export type AuthResult = { error: string; status: number } | { user: AuthUser };

const userSelect = { id: true, name: true, email: true, role: true } as const;

// Creates the account with a bcrypt hash. Never trusts a role from the client except
// the two self-service account types (USER / RECRUITER) - ADMIN can only be set by an admin.
export async function registerUser(input: unknown): Promise<AuthResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error), status: 400 };
  const { name, email, password, accountType } = parsed.data;

  const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) return { error: "An account with this email already exists", status: 409 };

  const passwordHash = await bcrypt.hash(password, 10);
  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash, role: accountType },
      select: userSelect,
    });
    return { user };
  } catch {
    return { error: "An account with this email already exists", status: 409 };
  }
}

// Logs in through the Auth.js Credentials provider (sets the session cookie).
export async function credentialsLogin(input: unknown): Promise<AuthResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error), status: 400 };
  const { email, password } = parsed.data;

  try {
    const url = await signIn("credentials", { email, password, redirect: false });
    if (typeof url === "string" && url.includes("error=")) {
      return { error: "Incorrect email or password", status: 401 };
    }
  } catch (e) {
    if (e instanceof AuthError) return { error: "Incorrect email or password", status: 401 };
    throw e;
  }

  const user = await prisma.user.findUnique({ where: { email }, select: userSelect });
  if (!user) return { error: "Incorrect email or password", status: 401 };
  return { user };
}

// only allow same-site relative paths as callbackUrl (prevents open redirects)
export function safeCallback(url: unknown, fallback: string) {
  if (typeof url === "string" && url.startsWith("/") && !url.startsWith("//") && !url.startsWith("/\\")) return url;
  return fallback;
}
