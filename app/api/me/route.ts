import { apiUser, ok } from "@/lib/api";

export async function GET() {
  const a = await apiUser();
  if ("res" in a) return a.res;
  return ok({ user: a.user });
}
