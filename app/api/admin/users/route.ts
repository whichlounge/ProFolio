import { prisma } from "@/lib/prisma";
import { apiAdmin, ok, serverError } from "@/lib/api";

export async function GET() {
  try {
    const a = await apiAdmin();
    if ("res" in a) return a.res;
    // passwordHash is never selected
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, email: true, role: true, createdAt: true, _count: { select: { resumes: true } } },
    });
    return ok(users);
  } catch (e) {
    return serverError(e);
  }
}
