import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { Role } from "@/auth.config";

export type { Role };
export type CurrentUser = { id: string; name: string; email: string; role: Role };

// Reads the Auth.js session AND re-reads the user from the DB, so a changed role
// or a deleted account takes effect immediately (the JWT alone is never trusted for the role).
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth();
  const id = session?.user?.id;
  if (!id || !/^[a-f\d]{24}$/i.test(id)) return null;
  try {
    return await prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, role: true },
    });
  } catch {
    return null;
  }
});

// For pages & server actions: redirect if not allowed
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(...roles: Role[]) {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect("/forbidden");
  return user;
}

export const requireAdmin = () => requireRole("ADMIN");
export const requireRecruiter = () => requireRole("RECRUITER", "ADMIN");
