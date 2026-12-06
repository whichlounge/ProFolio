import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";

export const ok = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
export const isObjectId = (id: string) => /^[a-f\d]{24}$/i.test(id);

export async function readJson(req: Request): Promise<unknown | null> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

// Returns user or a 401 response
export async function apiUser() {
  const user = await getCurrentUser();
  return user ? { user } : { res: fail("Not logged in", 401) };
}

// Returns admin user, or 401 / 403 response
export async function apiAdmin() {
  const user = await getCurrentUser();
  if (!user) return { res: fail("Not logged in", 401) };
  if (user.role !== "ADMIN") return { res: fail("Admin access required", 403) };
  return { user };
}

export const serverError = (e: unknown) => {
  console.error(e);
  return fail("Something went wrong on the server", 500);
};
